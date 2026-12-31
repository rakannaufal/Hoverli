import assert from 'node:assert/strict'
import { createHmac, randomUUID } from 'node:crypto'
import { origin, sandbox, services } from '../src/server/local.mjs'

assert.ok(
  sandbox && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin),
  'Requires an isolated loopback sandbox',
)
const { pool, callback } = services()
const aliases = [0, 1].map(() => 'qa-' + randomUUID() + '@example.test')
const requestKey = randomUUID()

function checkRate(response) {
  const seconds = Number(response.headers.get('retry-after'))
  assert.ok(Number.isInteger(seconds) && seconds > 0 && seconds <= 60)
  assert.match(response.headers.get('cache-control'), /no-store/)
}

function client(device) {
  const cookies = new Map(device ? [['guide_device', device]] : [])
  async function send(path, body, expected = 200, extra = {}) {
    const response = await fetch(origin + '/api/' + path, {
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
      method: body ? 'POST' : 'GET',
      headers: {
        origin,
        'x-guide': '1',
        'content-type': 'application/json',
        cookie: [...cookies].map(([k, v]) => k + '=' + v).join('; '),
        ...extra,
      },
      body: body && JSON.stringify(body),
    })
    const data = await response.json()
    assert.equal(response.status, expected, path + ' ' + (data.error || ''))
    assert.match(response.headers.get('cache-control'), /no-store/)
    if (expected === 429) checkRate(response)
    for (const value of response.headers.getSetCookie()) {
      const first = value.split(';')[0]
      const name = first.slice(0, first.indexOf('='))
      if (/Max-Age=0/i.test(value)) cookies.delete(name)
      else cookies.set(name, first.slice(name.length + 1))
    }
    return data
  }
  return { cookies, send }
}

async function support() {
  const { send } = client()
  const ticket = {
    requestKey,
    language: 'id',
    topic: 'question',
    consent: true,
    email: 'support-qa@example.test',
    message: 'Synthetic sandbox question',
  }
  assert.deepEqual(await send('contact'), { enabled: true })
  await send('contact', ticket, 403, { origin: 'https://example.test' })
  await send('contact', { ...ticket, consent: false }, 400)
  await send('contact', { ...ticket, message: 'OTP 123456' }, 400)
  const [receipt, replay] = await Promise.all([
    send('contact', ticket, 201),
    send('contact', ticket, 201),
  ])
  assert.deepEqual(replay, receipt)
  assert.deepEqual(Object.keys(receipt), ['id'])
  assert.match(receipt.id, /^[a-f0-9-]{36}$/)
  assert.equal(
    (await send('contact', { ...ticket, message: 'Different question' }, 409)).error,
    'changed',
  )
  assert.equal((await send('contact', ticket, 429)).error, 'rate')
  const { rows } = await pool.query(
    'SELECT id,reply_to,message FROM support_tickets WHERE request_key=$1',
    [requestKey],
  )
  assert.deepEqual(rows, [{ id: receipt.id, reply_to: ticket.email, message: ticket.message }])
  console.log(
    'Support intake, origin, consent, sensitive text, concurrent retries, conflict and quota passed.',
  )
}

async function privacy() {
  const path = 'me/privacy'
  const backup = { action: 'export' }
  const erase = { action: 'erase-boards', confirmed: true }
  const primary = client()
  const other = client()
  await primary.send(path, backup, 401)
  await primary.send(path, erase, 401)
  await primary.send('auth/google', { alias: aliases[0], purpose: 'register', accepted: true })
  await other.send('auth/google', { alias: aliases[1], purpose: 'register', accepted: true })
  const second = client(primary.cookies.get('guide_device'))
  await second.send('auth/google', { alias: aliases[0], purpose: 'login' })
  const profile = await primary.send('auth/status')
  assert.ok(profile.signedIn && profile.owner)
  assert.equal((await second.send('auth/status')).owner, profile.owner)
  await other.send(path, backup, 409, { 'x-guide-owner': profile.owner })
  const id = randomUUID()
  const {
    rows: [{ owner_id: owner }],
  } = await pool.query('SELECT owner_id FROM local_identities WHERE alias=$1', [aliases[0]])
  await pool.query('INSERT INTO boards(id,owner_id,title) VALUES ($1,$2,$3)', [
    id,
    owner,
    'Private board',
  ])
  await pool.query(
    `INSERT INTO board_items(board_id,position,example_id,engine,revision,locale,note)
     VALUES ($1,0,'a01a','css','000000000000','id','Private note')`,
    [id],
  )
  assert.equal((await primary.send('boards', undefined, 403)).error, 'pro')
  const exported = await primary.send(path, backup)
  assert.equal(exported.version, 1)
  assert.equal(exported.boards.length, 1)
  assert.equal(exported.boards[0].id, id)
  assert.equal(exported.boards[0].items[0].note, 'Private note')
  assert.deepEqual(await other.send(path, backup), { version: 1, boards: [] })
  await primary.send(path, { ...erase, confirmed: false }, 400)
  assert.deepEqual(await primary.send(path), { pending: null })
  const queued = await primary.send(path, erase)
  assert.ok(
    queued.pending.id && Math.abs(Date.parse(queued.pending.dueAt) - Date.now() - 86400000) < 60000,
  )
  assert.deepEqual(await second.send(path, erase), queued)
  const cancel = { action: 'cancel', id: queued.pending.id }
  assert.equal((await other.send(path, cancel, 409)).error, 'changed')
  assert.deepEqual(await other.send(path), { pending: null })
  assert.deepEqual(await primary.send(path), queued)
  assert.deepEqual(await primary.send(path, cancel), { pending: null })
  assert.deepEqual(await second.send(path, backup), exported)
  const expired = await pool.query(
    `UPDATE "session" SET "createdAt"=now()-interval '16 minutes' WHERE "userId"=$1`,
    [owner],
  )
  assert.equal(expired.rowCount, 2)
  assert.equal((await second.send(path, erase, 403)).error, 'fresh')
  await primary.send('auth/logout-all', {})
  for (const account of [primary, second]) {
    assert.equal((await account.send('auth/status')).signedIn, false)
    await account.send(path, undefined, 401)
  }
  assert.ok((await other.send('auth/status')).signedIn)
  console.log(
    'Free export, owner isolation, erasure confirmation, delay, cancellation, session age and logout-all passed.',
  )
}

// Run separately on a fresh loopback rate window. Never reset a shared quota in a test.
async function catalogQuota() {
  const url = origin + '/api/v1/categories'
  for (let i = 0; i < 120; i++) {
    const response = await fetch(url, {
      method: 'HEAD',
      redirect: 'error',
      signal: AbortSignal.timeout(15000),
    })
    assert.equal(response.status, 200, 'Expected a fresh catalog window in the dedicated sandbox')
  }
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) })
  assert.equal(response.status, 429)
  assert.deepEqual(await response.json(), { error: 'rate_limit' })
  checkRate(response)
  const keys = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].map((ip) =>
    createHmac('sha256', callback)
      .update('catalog:' + ip)
      .digest('hex'),
  )
  const counter = await pool.query(
    'SELECT 1 FROM request_counts WHERE key_hash=ANY($1) AND count=121 AND reset_at>now()',
    [keys],
  )
  assert.ok(counter.rowCount, 'Enable GUIDE_SHARED_QUOTAS=1 on the sandbox server')
  console.log('Catalog shared quota passed after 120 reads.')
}

try {
  if (process.argv.includes('--quota')) await catalogQuota()
  else {
    try {
      await support()
      await privacy()
    } finally {
      await pool.query('DELETE FROM support_tickets WHERE request_key=$1', [requestKey])
      await pool.query(
        'DELETE FROM "user" WHERE id IN (SELECT owner_id FROM local_identities WHERE alias=ANY($1))',
        [aliases],
      )
    }
  }
} finally {
  await pool.end()
}
