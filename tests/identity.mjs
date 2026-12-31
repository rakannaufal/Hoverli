import assert from 'node:assert/strict'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { writeFileSync, mkdirSync } from 'node:fs'
import { services, origin, enabled } from '../src/server/local.mjs'

assert.ok(enabled && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin))
const { pool, auth } = services()
const digest = (value) => createHash('sha256').update(value).digest('hex')
const emails = new Set()
const tests = []
function pass(text) {
  console.log(text)
  tests.push(text)
}
const alias = () => 'qa-' + randomUUID() + '@example.test'
const codePayload = (address, purpose = 'register') => ({
  purpose,
  alias: address,
  accepted: purpose === 'register',
})
function client(from) {
  const cookies = new Map(from?.cookies)
  const send = async (path, body, expected = 200, extra = {}) => {
    const response = await fetch(origin + '/api/' + path, {
      redirect: 'error',
      method: body ? 'POST' : 'GET',
      headers: {
        origin,
        'content-type': 'application/json',
        'x-guide': '1',
        cookie: [...cookies].map(([k, v]) => k + '=' + v).join('; '),
        ...extra,
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    const json = await response.json()
    if (expected !== null) assert.equal(response.status, expected, path + ' ' + (json.error || ''))
    assert.match(response.headers.get('cache-control'), /no-store/)
    for (const value of response.headers.getSetCookie()) {
      const first = value.split(';')[0]
      const name = first.slice(0, first.indexOf('='))
      if (['guide_device', 'guide_challenge'].includes(name)) {
        assert.match(value, /HttpOnly/i)
        assert.match(value, /SameSite=Strict/i)
      }
      if (/Max-Age=0/i.test(value)) cookies.delete(name)
      else cookies.set(name, first.slice(name.length + 1))
    }
    return expected === null ? response.status : json
  }
  const target = (address) => {
    const device = cookies.get('guide_device')
    assert.ok(device)
    const email = digest('mail:' + device + ':' + address).slice(0, 52) + '@example.test'
    emails.add(email)
    return email
  }
  const shift = async (seconds) => {
    const updated = await pool.query(
      "UPDATE login_challenges SET created_at=now()-$1*interval '1 second' WHERE fingerprint=$2 AND device_hash=$3",
      [seconds, digest(cookies.get('guide_challenge')), digest(cookies.get('guide_device'))],
    )
    assert.equal(updated.rowCount, 1)
  }
  const otp = async () => {
    const info = await send('auth/challenge')
    assert.ok(/^\d{6}$/.test(info.code))
    return info.code
  }
  const verify = async () => send('auth/verify', { otp: await otp() })
  return { cookies, send, target, shift, otp, verify }
}
const count = async (email) =>
  Number((await pool.query('SELECT count(*) AS n FROM "user" WHERE email=$1', [email])).rows[0].n)
const init = async () => {
  const a = client()
  assert.equal((await a.send('auth/status?flow=access')).signedIn, false)
  assert.ok(a.cookies.has('guide_device'))
  return a
}
try {
  const a = await init()
  const user = alias()
  const target = a.target(user)
  const signup = codePayload(user)
  await a.send('auth/code', { ...signup, accepted: false }, 400)
  await a.send('auth/code', { ...signup, alias: 'someone@example.org' }, 400)
  for (const destination of [
    { returnTo: 'https://example.org/' },
    { add: 'a01a', impl: 'swift' },
    { add: 'a01a', impl: 'guide' },
    { add: 'A01', impl: 'guide' },
    { add: 'G36', impl: 'gsap' },
    { add: '', impl: '' },
    { order: randomUUID(), months: 1 },
    { months: 25 },
    { bookmark: 'https://example.org/' },
    { bookmark: randomUUID(), months: 1 },
    { bookmark: randomUUID(), add: 'a01a', impl: 'gsap' },
  ]) {
    await a.send('auth/code', { ...signup, destination }, 400)
  }
  const login = codePayload(user, 'login')
  assert.deepEqual(await a.send('auth/code', login), { ok: true })
  await a.send('auth/verify', { otp: await a.otp() }, 409)
  assert.equal(await count(target), 0)
  await a.send('auth/google', login, 409)
  assert.equal(await count(target), 0)
  pass(
    'Login does not create an account. Only test identities, accepted terms and valid destinations are permitted.',
  )
  const b = await init(),
    second = alias(),
    email = b.target(second)
  const selection = { months: 12, add: 'a01a', impl: 'gsap' }
  await b.send('auth/code', { ...codePayload(second), destination: selection })
  assert.deepEqual((await b.send('auth/challenge')).destination, selection)
  const initial = await b.otp()
  const stale = client(b)
  const stranger = await init()
  stranger.cookies.set('guide_challenge', b.cookies.get('guide_challenge'))
  await stranger.send('auth/challenge', undefined, 410)
  await stranger.send('auth/verify', { otp: initial }, 410)
  await b.send('auth/resend', {}, 429)
  const wrong = initial === '112233' ? '778899' : '112233'
  for (let i = 0; i < 3; i++) await b.send('auth/verify', { otp: wrong }, 401)
  const lock = await b.send('auth/challenge')
  assert.ok(lock.locked && lock.code === null)
  await b.send('auth/verify', { otp: initial }, 410)
  await b.shift(61)
  await b.send('auth/resend', {})
  await stale.send('auth/verify', { otp: initial }, 410)
  const renewed = await b.otp()
  if (renewed !== initial) await b.send('auth/verify', { otp: initial }, 401)
  await b.shift(301)
  const expired = await b.send('auth/challenge')
  assert.ok(expired.seconds === 0 && expired.code === null)
  await b.send('auth/verify', { otp: renewed }, 410)
  await b.send('auth/resend', {})
  const final = await b.otp()
  const clone = client(b)
  const attempts = await Promise.all([b, clone].map((c) => c.send('auth/verify', { otp: final }, null)))
  assert.deepEqual([...attempts].sort(), [200, 410])
  assert.equal(await count(email), 1)
  const signed = attempts[0] === 200 ? b : clone
  const profile = await signed.send('auth/status')
  assert.ok(profile.signedIn && !profile.google)
  await signed.send('me/subscription', undefined, 409, { 'x-guide-owner': digest('not owner') })
  await signed.send('auth/logout', {}, 409, { 'x-guide-owner': digest('not owner') })
  assert.equal((await signed.send('auth/status')).owner, profile.owner)
  pass(
    'Resend, 5-minute expiry, three-attempt lock, browser binding, concurrent verification and stale-tab guard.',
  )
  await signed.send('auth/code', codePayload(alias(), 'link'), 401)
  const loggedOut = client(signed)
  await signed.send('auth/logout', {})
  assert.equal((await loggedOut.send('auth/status')).signedIn, false)
  const conflict = await signed.send('auth/google', codePayload(second, 'login'), 409)
  assert.equal(conflict.error, 'link')
  assert.equal(await count(email), 1)
  const c = await init(),
    third = alias()
  const linked = c.target(third)
  const guide = { add: 'G36', impl: 'guide', months: 6 }
  const google = { ...codePayload(third), destination: guide }
  const opened = await c.send('auth/google', google)
  assert.deepEqual(opened.destination, guide)
  const original = await c.send('auth/status')
  assert.ok(original.google && original.signedIn)
  assert.equal((await c.send('me/subscription')).state, 'free')
  await c.send('auth/google', google, 409)
  await c.send('auth/logout', {})
  const layout = { add: 'k06b', impl: 'autoanimate' }
  assert.deepEqual(
    (await c.send('auth/google', { ...codePayload(third, 'login'), destination: layout })).destination,
    layout,
  )
  assert.equal((await c.send('auth/status')).owner, original.owner)
  await c.send('auth/code', codePayload(third, 'unlink'))
  const lost = client(c),
    lostOtp = await c.otp()
  await c.send('auth/logout', {})
  await lost.send('auth/verify', { otp: lostOtp }, 410)
  const scroll = { add: 'a56b', impl: 'scrollmagic' }
  await c.send('auth/code', { ...codePayload(third, 'login'), destination: scroll })
  assert.deepEqual((await c.verify()).destination, scroll)
  pass('Text guides and long technology names survive verified sign-in. Invalid pairs are rejected.')
  assert.equal((await c.send('auth/status')).owner, original.owner)
  assert.equal(await count(linked), 1)
  pass(
    'Simulated Google and email use one account. Method changes need fresh verification. Sign-out invalidates pending changes.',
  )
  const d = await init(),
    fourth = alias()
  d.target(fourth)
  const other = client(d)
  const competing = await Promise.all(
    [d, other].map((c) => c.send('auth/code', codePayload(fourth), null)),
  )
  assert.deepEqual([...competing].sort(), [200, 429])
  const pending = competing[0] === 200 ? d : other
  const snapshot = client(pending),
    code = await pending.otp()
  await pending.send('auth/cancel', {})
  await snapshot.send('auth/verify', { otp: code }, 410)
  assert.equal(await count(d.target(fourth)), 0)
  pass('Double submission is bounded. Changing email invalidates the previous challenge.')
  const key = randomBytes(32).toString('base64url')
  const legacyEmail = digest(key).slice(0, 52) + '@example.test'
  emails.add(legacyEmail)
  await (
    await auth.$context
  ).internalAdapter.createUser({ name: '', email: legacyEmail, emailVerified: true })
  const legacy = await init()
  await legacy.send('auth/code', { purpose: 'legacy', key })
  await legacy.verify()
  assert.equal((await legacy.send('auth/status')).legacy, true)
  assert.equal(await count(legacyEmail), 1)
  pass('Legacy key recovery returns to the existing synthetic owner.')
  mkdirSync('test-results', { recursive: true })
  writeFileSync(
    'test-results/identity.json',
    JSON.stringify({ environment: 'loopback', tests }, null, 2) + '\n',
  )
} finally {
  for (const email of emails) {
    await pool.query('DELETE FROM login_challenges WHERE target=$1', [email])
    await pool.query('DELETE FROM "user" WHERE email=$1', [email])
    await pool.query('DELETE FROM "verification" WHERE identifier=$1', ['sign-in-otp-' + email])
  }
  await pool.end()
}
