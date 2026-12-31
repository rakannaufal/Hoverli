import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { boundary } from '../src/server/period.ts'
import { randomUUID, createHash } from 'node:crypto'
import { services, enabled, origin } from '../src/server/local.mjs'
import { reading } from '../src/lib/shared.ts'
assert.ok(enabled && /^http:\/\/(?:localhost|127\.0\.0\.1):\d+$/.test(origin), 'Local sandbox required')
const { pool, callback } = services()
const data = JSON.parse(readFileSync('.generated/examples.json', 'utf8'))
const digest = (s) => createHash('sha256').update(s).digest('hex')
async function call(cookie, path, method = 'GET', data, status = 200, extra = {}) {
  const headers = { 'x-guide': '1', origin, 'content-type': 'application/json', cookie, ...extra }
  const res = await fetch(origin + '/api/' + path, {
    method,
    body: data ? JSON.stringify(data) : undefined,
    headers,
    redirect: 'error',
  })
  if (res.status !== status)
    throw Error(
      [
        method,
        path,
        'expected',
        status,
        'got',
        res.status,
        (await res.json().catch(() => null))?.error,
      ].join(' '),
    )
  assert.match(res.headers.get('cache-control') || '', /no-store/)
  return {
    session: res.headers
      .getSetCookie()
      .map((s) => s.split(';')[0])
      .join('; '),
    body: await res.json(),
    headers: res.headers,
  }
}
const created = new Set()
async function login() {
  const alias = 'test-' + randomUUID() + '@example.test'
  const intent = {
    purpose: 'register',
    accepted: true,
    alias,
    destination: { months: 6, add: 'b01a', impl: 'gsap' },
  }
  const { session: cookies } = await call('', 'auth/code', 'POST', intent)
  const delivery = await call(cookies, 'auth/challenge')
  assert.match(delivery.body.code, /^\d{6}$/)
  const invalid = { otp: delivery.body.code === '654321' ? '987654' : '654321' }
  await call(cookies, 'auth/verify', 'POST', invalid, 401)
  await call(cookies, 'auth/resend', 'POST', {}, 429)
  const user = await call(cookies, 'auth/verify', 'POST', { otp: delivery.body.code })
  assert.deepEqual(user.body.destination, intent.destination)
  assert.ok(user.session.length > 10)
  assert.match(user.headers.get('set-cookie') || '', /httponly/i)
  assert.match(user.headers.get('set-cookie') || '', /samesite=lax/i)
  const device = cookies.match(/guide_device=([^;]+)/)[1]
  created.add(digest('mail:' + device + ':' + alias).slice(0, 52) + '@example.test')
  await call(cookies, 'auth/verify', 'POST', { otp: delivery.body.code }, 410)
  const api = async (...args) =>
    (await call('guide_device=' + device + '; ' + user.session, ...args)).body
  return api
}
async function buy(
  api,
  months = 1,
  renewal = 'automatic',
  method = renewal === 'automatic' ? 'recurring' : 'single',
) {
  const q = await api('billing/quote?months=' + months)
  return {
    offer: q.offer,
    version: q.version,
    terms: q.terms,
    accepted: true,
    locale: 'id',
    requestKey: randomUUID(),
    validUntil: q.validUntil,
    token: q.token,
    method,
    renewal,
    renewalConsent: renewal === 'automatic',
  }
}
const sim = (api, s, action, status) =>
  api(
    'billing/simulate',
    'POST',
    { id: s.id, cycle: s.cycle, orderId: s.pendingOrder || undefined, action },
    status,
  )
const start = async (api) => api('billing/checkout', 'POST', await buy(api))
const item = (id, lang = 'id') => {
  const { engine, revision } = data.find((e) => e.id === lang + '-' + id).detail.implementations[0]
  return {
    id,
    engine,
    revision,
    locale: lang,
    note: 'LOCAL-NOTE-NOT-SHARED',
    reason: "A test reason <svg onload='bad()'>",
  }
}
const share = async (token, status = 200) => {
  const res = await fetch(origin + '/share/' + token, { redirect: 'error' })
  assert.equal(res.status, status, 'share status')
  assert.ok(res.headers.get('cache-control')?.includes('no-store'))
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer')
  const html = await res.text()
  assert.ok(!html.includes('LOCAL-NOTE') && !html.includes('<svg onload='))
  return html
}
async function payment(id) {
  const row = (
    await pool.query(
      `SELECT s.owner_id,c.id,c.due_at,c.number FROM subscriptions s JOIN cycles c ON c.subscription_id=s.id WHERE s.id=$1 ORDER BY c.number DESC LIMIT 1`,
      [id],
    )
  ).rows[0]
  return {
    event: 'recurring.cycle.succeeded',
    business_id: 'guide-local-test',
    created: new Date().toISOString(),
    data: {
      id: row.id,
      reference_id: id,
      plan_id: 'repl_' + id,
      cycle_number: row.number,
      customer_id: 'test_' + digest(row.owner_id),
      scheduled_timestamp: row.due_at.toISOString(),
      currency: 'IDR',
      amount: 19000,
      status: 'SUCCEEDED',
      attempt_details: [{ payment_id: 'test_' + randomUUID(), status: 'SUCCEEDED' }],
    },
  }
}
const callbackRequest = (e, status = 200, token = callback) =>
  call('', 'webhooks/xendit', 'POST', e, status, { 'x-callback-token': token })
try {
  const initial = await call('', 'auth/status')
  assert.equal(initial.body.mode, 'local')
  await call('', 'boards', 'GET', null, 401)
  const keys = () => ({ requestKey: randomUUID(), mediaKey: randomUUID() })
  const motion = { ...keys(), duration: 1000, samples: ['horizontal', 'horizontal', 'still', 'split'] }
  await call('', 'me/credits', 'GET', null, 401)
  await call('', 'me/image', 'POST', { ...keys(), observation: 'aligned' }, 401)
  await call('', 'me/motion', 'POST', motion, 401)
  await call('', 'billing/checkout', 'POST', {}, 401)
  await call('', 'auth/code', 'POST', {}, 403, { origin: 'http://other.invalid' })
  await call('', 'auth/code', 'POST', {}, 403, { 'x-guide': '0' })
  await call('', 'auth/code', 'POST', { key: 'x'.repeat(530) }, 413)
  const a = await login(),
    b = await login()
  const info = () => a('me/subscription')
  assert.equal((await info()).state, 'free')
  const receipt = () => a('me/credits?history=1')
  assert.deepEqual((await receipt()).remaining, { image: 20, video: 2 })
  const image = { ...keys(), observation: 'aligned' }
  await a('me/image', 'POST', { ...image, filename: 'private.png' }, 400)
  assert.equal((await a('me/image', 'POST', { ...keys(), observation: 'plain' })).charged, false)
  assert.equal(
    (await a('me/motion', 'POST', { ...motion, ...keys(), samples: Array(4).fill('still') })).charged,
    false,
  )
  const duplicates = await Promise.all([1, 2].map(() => a('me/image', 'POST', image)))
  assert.equal(duplicates.filter((r) => r.charged).length, 1)
  assert.equal(duplicates.filter((r) => r.replay).length, 1)
  assert.deepEqual(duplicates[0].result, duplicates[1].result)
  await a('me/image', 'POST', { ...image, observation: 'soft' }, 409)
  await a('me/image', 'POST', { ...image, requestKey: randomUUID() }, 403)
  assert.equal((await receipt()).history.length, 1)
  assert.equal((await b('me/credits?history=1')).history.length, 0)
  const report = { id: image.requestKey, reason: 'duplicate' }
  await b('me/credits/report', 'POST', report, 404)
  await a('me/credits/report', 'POST', { ...report, owner: 'other' }, 400)
  const ticket = await a('me/credits/report', 'POST', report)
  assert.ok(ticket.id)
  assert.deepEqual(await a('me/credits/report', 'POST', report), ticket)
  assert.equal((await receipt()).history[0].report, 'open')
  // Simulate a catalogue change between a lost response and a retry.
  const lost = { ...keys(), observation: 'contrast' }
  assert.equal((await b('me/image', 'POST', lost)).charged, true)
  const updated = await pool.query(
    'UPDATE recognition_usage SET result_hash=$1 WHERE request_key=$2 AND media_key=$3',
    [digest('previous result'), lost.requestKey, lost.mediaKey],
  )
  assert.equal(updated.rowCount, 1)
  for (let retry = 0; retry < 2; retry++) {
    const recovery = await b('me/image', 'POST', lost)
    assert.ok(recovery.reversed && recovery.replay && !recovery.charged)
    assert.equal(recovery.remaining.image, 20)
  }
  const restored = (await b('me/credits?history=1')).history
  assert.equal(restored.length, 1)
  assert.ok(restored[0].reversed)
  await a('me/motion', 'POST', { ...motion, ...keys() })
  const race = await Promise.all(
    [1, 2].map(async () => {
      try {
        return (await a('me/motion', 'POST', { ...motion, ...keys() })).charged
      } catch (error) {
        assert.match(error.message, /got 409 credits/)
        return false
      }
    }),
  )
  assert.equal(race.filter(Boolean).length, 1)
  assert.deepEqual((await receipt()).remaining, { image: 19, video: 0 })
  await a('boards', 'GET', null, 403)
  await a('billing/checkout', 'POST', { ...(await buy(a)), amount: 1 }, 400)
  await a('billing/checkout', 'POST', { ...(await buy(a)), renewalConsent: false }, 400)
  const first = await start(a)
  assert.equal(first.state, 'pending')
  assert.equal((await receipt()).tier, 'free')
  assert.ok(!first.active)
  await a('boards', 'GET', null, 403)
  const fail = await sim(a, first, 'failed')
  assert.ok(!fail.active && fail.state === 'failed')
  await sim(a, fail, 'success', 409)
  console.log('Origin, body limits, OTP reuse, unpaid and failed checkout OK')
  const order = await buy(a)
  const [s1, s2] = await Promise.all([1, 2].map(() => a('billing/checkout', 'POST', order)))
  assert.ok(s1.id && s1.id === s2.id)
  await a('billing/checkout', 'POST', { ...order, requestKey: randomUUID() }, 409)
  await b('billing/cancel', 'POST', { id: s1.id }, 404)
  const event = await payment(s1.id)
  await callbackRequest(event, 401, 'wrong')
  for (const data of [
    { amount: 1 },
    { currency: 'USD' },
    { customer_id: 'wrong' },
    { reference_id: randomUUID() },
    { cycle_number: 99 },
    { scheduled_timestamp: new Date(0).toISOString() },
  ]) {
    await callbackRequest(
      { ...event, data: { ...event.data, ...data } },
      data.amount || data.currency ? 400 : data.reference_id ? 404 : 409,
    )
  }
  await callbackRequest({ ...event, event: 'recurring.plan.activated' }, 400)
  assert.equal((await info()).state, 'pending')
  await Promise.all([1, 2].map(() => callbackRequest(event)))
  const active = await info()
  assert.equal(active.state, 'paid')
  assert.deepEqual((await receipt()).remaining, { image: 100, video: 20 })
  assert.deepEqual((await a('me/motion', 'POST', motion)).result.scenes, [
    { from: 0, to: 500, signal: 'horizontal', patterns: ['E11', 'D23', 'B06'] },
    { from: 750, to: 1000, signal: 'split', patterns: ['A01', 'G72', 'A24'] },
  ])
  assert.equal((await a('me/motion', 'POST', motion)).replay, true)
  for (let i = 0; i < 2; i++) await a('me/image', 'POST', { ...image, requestKey: randomUUID() })
  assert.deepEqual((await receipt()).remaining, { image: 98, video: 19 })
  for (const bad of [
    { duration: 20000 },
    { duration: 1500 },
    { samples: ['bad'] },
    { filename: 'private.png' },
    { owner: 'wrong' },
    { pixels: [1, 2] },
  ])
    await a('me/motion', 'POST', { ...motion, ...bad }, 400)
  await a('me/motion', 'POST', { ...motion, samples: ['horizontal'.repeat(200)] }, 413)
  await a('me/motion', 'POST', motion, 403, { origin: 'http://other.invalid' })
  assert.equal(active.cycle, 2)
  await callbackRequest({
    ...event,
    event: 'recurring.cycle.failed',
    data: { ...event.data, status: 'FAILED', attempt_details: [{ status: 'FAILED', payment_id: null }] },
  })
  assert.equal((await info()).paidThrough, active.paidThrough)
  const renewed = await sim(a, active, 'renew')
  assert.ok(new Date(renewed.paidThrough) > new Date(active.paidThrough))
  await sim(a, active, 'renew', 409)
  console.log('Concurrent checkout, forged, duplicate and late callbacks, one renewal OK')
  const other = await sim(b, await start(b), 'success')
  const request = { title: 'Test project', items: [item('a01a'), item('b01a', 'en')] }
  const createRequest = { ...request, requestKey: randomUUID() }
  const [board, repeated] = await Promise.all([1, 2].map(() => a('boards', 'POST', createRequest))),
    path = 'boards/' + board.id
  assert.equal(board.id, repeated.id)
  assert.equal((await a('boards', 'POST', createRequest)).id, board.id)
  await a('boards', 'POST', { ...createRequest, title: 'Different intent' }, 409)
  await call('', path + '/brief', 'POST', { version: 1, locale: 'id' }, 401)
  await a(path + '/brief', 'POST', { version: 1, locale: 'de' }, 400)
  await a(path + '/brief', 'POST', { version: 1, locale: 'id', includePrivate: true }, 400)
  await a('boards', 'POST', { title: 'Invalid', items: [{ ...item('a01a'), engine: 'guide' }] }, 409)
  await a(
    'boards',
    'POST',
    { title: 'Invalid', items: [{ ...item('a01a'), id: 'G36', engine: 'guide' }] },
    409,
  )
  const config = JSON.parse(readFileSync('.generated/config.json'))
  const guideItem = (id, locale) => {
    const row = JSON.parse(readFileSync('public' + config.termFiles[locale])).find(([key]) => key === id)
    const guide = reading(row)
    assert.ok(guide)
    return {
      ...item('a01a', locale),
      id,
      engine: 'guide',
      revision: digest(JSON.stringify(guide)).slice(0, 12),
    }
  }
  // Exercise all comparison groups, recording suggestions and the pricing sample at the board limit.
  const patterns =
    'A01 A02 A05 B01 B02 B03 B06 B86 C02 C11 C26 C51 C52 D13 D15 D23 E01 E11 G03 G72 L02 N01 N03 N06 N08 O02 P02'
  const items = [
    ...['G36', 'A24', 'N51'].map((id) => guideItem(id, 'id')),
    ...patterns.split(' ').map((id) => item(id.toLowerCase() + 'a')),
  ]
  assert.equal(items.length, 30)
  await a('boards', 'POST', { title: 'Too many', items: [...items, item('a01b')] }, 400)
  const mixed = await a('boards', 'POST', { title: 'Mixed', items })
  const largeRequest = {
    title: 'Multibyte',
    items: items.map((row) => ({ ...row, note: '漢'.repeat(1500), reason: '🌊'.repeat(250) })),
    requestKey: randomUUID(),
  }
  assert.ok(Buffer.byteLength(JSON.stringify(largeRequest)) > 128 * 1024)
  const largeBoard = await a('boards', 'POST', largeRequest)
  assert.deepEqual(largeBoard.items, largeRequest.items)
  const largePath = 'boards/' + largeBoard.id
  let version = largeBoard.version
  for (const bytes of [79999, 80000, 80001]) {
    const update = {
      version,
      title: 'Boundary',
      items: items.map((row) => ({ ...row, note: 'a'.repeat(1500), reason: '"'.repeat(500) })),
    }
    let extra = bytes - Buffer.byteLength(JSON.stringify(update))
    for (const row of update.items) {
      const add = Math.min(extra, 1500)
      row.note = 'é'.repeat(add) + 'a'.repeat(1500 - add)
      extra -= add
    }
    assert.equal(Buffer.byteLength(JSON.stringify(update)), bytes)
    const saved = await a(largePath, 'PUT', update)
    assert.equal(saved.version, ++version)
    assert.deepEqual(saved.items, update.items)
  }
  await a(largePath, 'PUT', { version, title: 'Bad\0text', items: [] }, 400)
  await a(largePath, 'PUT', { version, title: 'Bad\ud800text', items: [] }, 400)
  assert.equal((await a(largePath)).version, version)
  await a(largePath, 'DELETE', { version })
  await a('boards', 'POST', largeRequest, 404)
  const exportPath = 'boards/' + mixed.id + '/brief'
  for (const locale of ['id', 'en']) {
    const { text } = await a(exportPath, 'POST', { version: 1, locale })
    assert.ok(
      text.includes('Bento Grid') && text.includes('Pinned Section') && text.includes('A test reason'),
    )
    assert.ok(text.includes(locale === 'id' ? '/id/galeri#G36' : '/en/gallery#G36'))
    assert.ok(text.includes(locale === 'id' ? '/id/contoh/a01a' : '/en/examples/a01a'))
    assert.ok(text.includes(locale === 'id' ? 'Pada layar pendek' : 'On short screens'))
    assert.ok(text.includes(locale === 'id' ? 'tombol panah' : 'arrow keys'))
    assert.ok(text.includes(locale === 'id' ? 'tim dan klien' : 'team and clients'))
    assert.equal(text.match(/^(Penyesuaian|Adaptation) · /gm)?.length, 30)
    for (const selected of items) {
      const ref =
        selected.engine === 'guide' ? guideItem(selected.id, locale) : item(selected.id, locale)
      assert.ok(text.includes(ref.id + ' / ' + ref.revision), ref.id + ' ' + locale)
    }
    assert.ok(!text.includes('LOCAL-NOTE'))
  }
  console.log(
    'Both briefs include 30 localized revisions, device guidance and sharing terms. Entry 31 rejected.',
  )
  const mixedLink = await a('boards/' + mixed.id + '/shares', 'POST', { version: 1, positions: [0] })
  const guideHtml = await share(mixedLink.token)
  assert.ok(
    guideHtml.includes('Bento Grid') &&
      guideHtml.includes('/id/galeri#G36') &&
      !guideHtml.includes('Pinned Section'),
  )
  await a('boards/' + mixed.id, 'DELETE', { version: 1 })
  const longEngines = ['scrollmagic', 'autoanimate'].map((engine) => {
    const entry = data.find(
      ({ detail }) =>
        detail.locale === 'id' && detail.implementations.some((impl) => impl.engine === engine),
    ).detail
    const revision = entry.implementations.find((impl) => impl.engine === engine).revision
    return { ...item(entry.id), engine, revision }
  })
  const longBoard = await a('boards', 'POST', { title: 'Library choices', items: longEngines })
  assert.deepEqual(longBoard.items, longEngines)
  await a('boards/' + longBoard.id, 'DELETE', { version: 1 })
  await a('boards', 'POST', { ...request, items: [request.items[0], request.items[0]] }, 409)
  await a('boards', 'POST', { ...request, items: [{ ...item('a01a'), revision: 'deadbeefbeef' }] }, 409)
  await a('boards', 'POST', { ...request, owner: 'fake' }, 400)
  const edited = await a(path, 'PUT', {
    ...request,
    title: 'Board B',
    version: board.version,
    items: [...request.items].reverse(),
  })
  assert.equal(edited.items[0].id, 'b01a')
  await a(path + '/brief', 'POST', { version: 1, locale: 'id' }, 409)
  await a(path, 'PUT', { ...request, version: board.version }, 409)
  const copyRequest = { version: edited.version, title: 'A duplicate', requestKey: randomUUID() }
  const copy = await a(path + '/duplicate', 'POST', copyRequest)
  assert.equal((await a(path + '/duplicate', 'POST', copyRequest)).id, copy.id)
  assert.deepEqual(copy.items, edited.items)
  const download = await a('downloads/' + board.id)
  assert.equal(download.items[0].note, request.items[1].note)
  const grant = () => a(path + '/shares', 'POST', { version: edited.version, positions: [1] })
  const linkRequest = { version: edited.version, positions: [1], requestKey: randomUUID() }
  const link = await a(path + '/shares', 'POST', linkRequest)
  assert.deepEqual(await a(path + '/shares', 'POST', linkRequest), link)
  await a(path + '/shares', 'POST', { ...linkRequest, positions: [0] }, 409)
  const html = await share(link.token)
  assert.ok(
    html.includes('A test reason') &&
      html.includes('Pinned Section') &&
      !html.includes('SVG Path Morph'),
  )
  for (const [url, verb, body] of [
    [path, 'GET'],
    [path, 'PUT', { ...request, version: 2 }],
    [path, 'DELETE', { version: 2 }],
    [path + '/duplicate', 'POST', { version: 2, title: 'Wrong' }],
    [path + '/brief', 'POST', { version: 2, locale: 'id' }],
    [path + '/shares', 'POST', { version: 2, positions: [1] }],
    [path + '/shares/' + link.id, 'DELETE', {}],
    ['downloads/' + board.id, 'GET'],
  ])
    await b(url, verb, body, 404)
  assert.deepEqual(await b('boards'), [])
  await a(path + '/shares/' + link.id, 'DELETE', {})
  await a(path + '/shares', 'POST', linkRequest, 409)
  await share(link.token, 404)
  await share(randomUUID(), 404)
  const old = await grant()
  await pool.query("UPDATE shares SET expires_at=now()-interval '1 minute' WHERE id=$1", [old.id])
  await share(old.token, 404)
  const pending = await grant()
  console.log(
    'Object ownership, revision pins, version conflicts, private notes, expiry and revocation OK',
  )
  const retry = await sim(a, renewed, 'decline')
  assert.ok(retry.state === 'retrying' && retry.active && retry.graceUntil)
  const recovered = await sim(a, retry, 'success')
  assert.ok(recovered.state === 'paid' && recovered.cycle === retry.cycle + 1)
  const cancel = await a('billing/cancel', 'POST', { id: recovered.id })
  assert.ok(cancel.active && !cancel.autoRenew && cancel.paidThrough === recovered.paidThrough)
  await a('billing/cancel', 'POST', { id: recovered.id })
  await sim(a, cancel, 'renew', 409)
  const ended = await sim(a, cancel, 'expire')
  assert.equal(Date.parse(ended.readUntil) - Date.parse(ended.paidThrough), 30 * 86400000)
  assert.ok(ended.readable && !ended.active)
  assert.equal((await receipt()).tier, 'free')
  assert.ok((await receipt()).remaining.video <= 2)
  await a(path + '/brief', 'POST', { version: edited.version, locale: 'id' }, 403)
  await a('downloads/' + board.id)
  await a(path, 'PUT', { ...request, version: 2 }, 403)
  await share(pending.token, 404)
  await sim(a, await start(a), 'success')
  await share(pending.token, 404)
  const delayed = await sim(b, other, 'decline')
  const expired = await sim(b, delayed, 'expire')
  assert.equal(expired.state, 'expired')
  assert.equal(Date.parse(expired.readUntil) - Date.parse(delayed.graceUntil), 30 * 86400000)
  assert.equal(expired.graceUntil, null)
  await sim(b, expired, 'success', 409)
  await pool.query('UPDATE subscriptions SET clock_offset=clock_offset+40 WHERE id=$1', [expired.id])
  assert.equal((await b('me/subscription')).readable, false)
  await a(path, 'DELETE', { version: edited.version })
  await a(path, 'GET', null, 404)
  await a('auth/logout', 'POST', {})
  await a('boards', 'GET', null, 401)
  await pool.query(
    'UPDATE "session" SET "expiresAt"=now()-interval \'10 seconds\' WHERE "userId"=(SELECT owner_id FROM subscriptions WHERE id=$1)',
    [other.id],
  )
  await b('boards', 'GET', null, 401)
  console.log(
    'Grace recovery, cancellation, private export window, resubscription, session revocation OK',
  )
  const periods = []
  for (const months of [1, 6, 12])
    for (const renewal of ['manual', 'automatic']) {
      const manual = renewal === 'manual'
      const user = await login()
      const plan = await buy(
        user,
        months,
        renewal,
        months === 6 ? 'flex' : manual ? 'single' : 'recurring',
      )
      assert.equal(plan.version, 4)
      await user(
        'billing/checkout',
        'POST',
        { ...plan, version: 3, offer: 'pro-' + months + 'm-v3' },
        400,
      )
      await user('billing/checkout', 'POST', { ...plan, renewalConsent: !plan.renewalConsent }, 400)
      await user('billing/checkout', 'POST', { ...plan, method: manual ? 'recurring' : 'single' }, 400)
      await user('billing/checkout', 'POST', { ...plan, validUntil: Date.now() - 1 }, 409)
      await user('billing/checkout', 'POST', { ...plan, token: 'a'.repeat(43) }, 409)
      const [one, two] = await Promise.all([1, 2].map(() => user('billing/checkout', 'POST', plan)))
      assert.equal(one.orderId, two.orderId)
      assert.equal(one.pendingOrder, one.orderId)
      assert.equal(one.next === null, manual)
      assert.equal(one.amount, { 1: 19000, 6: 102000, 12: 192000 }[months])
      await user('billing/checkout', 'POST', { ...plan, locale: 'en' }, 409)
      await user('billing/checkout', 'POST', { ...plan, requestKey: randomUUID() }, 409)
      await b('billing/orders/' + one.orderId, 'GET', null, 401)
      const outsider = months === 1 && manual ? await login() : null
      if (outsider) await outsider('billing/orders/' + one.orderId, 'GET', null, 404)
      await user('billing/void', 'POST', { orderId: randomUUID() }, 404)
      const paid = await sim(user, one, 'success')
      assert.ok(paid.active && paid.autoRenew === !manual && !paid.pendingOrder)
      assert.equal(paid.renewal, renewal)
      assert.equal(paid.months, months)
      const proof = await user('billing/orders/' + one.orderId)
      assert.equal(proof.status, 'paid')
      assert.equal(proof.paidAt, proof.start)
      assert.equal(proof.end, paid.paidThrough)
      assert.equal(proof.method, plan.method)
      assert.equal(paid.paidThrough, boundary(new Date(proof.paidAt), months).toISOString())
      await sim(user, one, 'success', 409)
      assert.equal((await user('billing/orders')).length, 1)
      await user('billing/quote?months=' + months, 'GET', null, 409)
      if (manual) {
        assert.equal(paid.next, null)
        await user('billing/cancel', 'POST', { id: paid.id }, 409)
        await sim(user, paid, 'renew', 409)
        const near = await sim(user, paid, 'window')
        assert.ok(near.canExtend)
        const extend = await buy(user, months, 'manual')
        const order = await user('billing/checkout', 'POST', extend)
        assert.ok(order.active && order.pendingOrder && order.paidThrough === paid.paidThrough)
        const failed = await sim(user, order, 'failed')
        assert.ok(failed.active && failed.canExtend)
        assert.equal(failed.paidThrough, paid.paidThrough)
        const next = await user('billing/checkout', 'POST', await buy(user, months, 'manual'))
        assert.notEqual(order.orderId, next.orderId)
        await user(
          'billing/simulate',
          'POST',
          { id: next.id, cycle: next.cycle, action: 'success' },
          409,
        )
        assert.equal((await user('me/subscription')).pendingOrder, next.orderId)
        await user(
          'billing/simulate',
          'POST',
          { id: order.id, orderId: order.orderId, cycle: order.cycle, action: 'success' },
          409,
        )
        const extended = await sim(user, next, 'success')
        assert.equal(extended.paidThrough, boundary(new Date(proof.paidAt), months * 2).toISOString())
        assert.equal(extended.next, null)
        const expired = await sim(user, extended, 'expire')
        assert.ok(!expired.active && expired.readable && !expired.graceUntil && !expired.autoRenew)
        assert.equal((await user('billing/orders')).length, 3)
      } else {
        assert.equal(paid.next, paid.paidThrough)
        const renewed = await sim(user, paid, 'renew')
        assert.equal(renewed.paidThrough, boundary(new Date(proof.paidAt), months * 2).toISOString())
        const declined = await sim(user, renewed, 'decline')
        assert.equal(Date.parse(declined.graceUntil) - Date.parse(declined.paidThrough), 7 * 86400000)
        assert.ok(declined.active && declined.autoRenew && declined.pendingOrder)
        const recovered = await sim(user, declined, 'success')
        assert.equal(recovered.paidThrough, boundary(new Date(proof.paidAt), months * 3).toISOString())
        const stop = await user('billing/cancel', 'POST', { id: paid.id })
        assert.ok(stop.active && !stop.next && !stop.autoRenew)
        assert.equal(stop.paidThrough, recovered.paidThrough)
        await sim(user, stop, 'renew', 409)
      }
      periods.push({ months, renewal, amount: one.amount, method: proof.method })
      console.log('Verified plan', months, renewal)
    }
  const spare = await login()
  const failedManual = await spare('billing/checkout', 'POST', await buy(spare, 1, 'manual'))
  await sim(spare, failedManual, 'timeout')
  assert.equal((await spare('billing/orders/' + failedManual.orderId)).status, 'expired')
  await sim(spare, failedManual, 'success', 409)
  const voided = await spare('billing/checkout', 'POST', await buy(spare, 6, 'manual'))
  const cancelled = await spare('billing/void', 'POST', { orderId: voided.orderId })
  assert.ok(!cancelled.active && !cancelled.pendingOrder)
  const manualFirst = await spare('billing/checkout', 'POST', await buy(spare, 1, 'manual'))
  const real = await sim(spare, manualFirst, 'success')
  await sim(spare, real, 'window')
  const delayedOrder = await spare('billing/checkout', 'POST', await buy(spare, 1, 'manual'))
  // Keep a pending order valid a few minutes beyond the original access boundary.
  await pool.query("UPDATE cycles SET expires_at=expires_at+interval '5 minutes' WHERE order_id=$1", [
    delayedOrder.orderId,
  ])
  const crossing = await sim(spare, delayedOrder, 'cross')
  assert.ok(!crossing.active && crossing.readable && crossing.pendingOrder && !crossing.autoRenew)
  const delayedPaid = await sim(spare, crossing, 'success')
  const actual = await spare('billing/orders/' + delayedOrder.orderId)
  assert.equal(actual.start, actual.paidAt)
  assert.equal(delayedPaid.paidThrough, boundary(new Date(actual.paidAt), 1).toISOString())
  const lateOrder = await login()
  const late = await start(lateOrder)
  const lateProof = await payment(late.id)
  await sim(lateOrder, late, 'timeout')
  await callbackRequest(lateProof, 409)
  const held = await lateOrder('me/subscription')
  assert.ok(held.review && !held.active)
  await lateOrder('billing/quote?months=1', 'GET', null, 409)
  writeFileSync(
    'test-results/subscriptions.json',
    JSON.stringify({ periods, expired: true, lateReview: true, earlyAndLateManual: true }, null, 2) +
      '\n',
  )
} finally {
  for (const email of created) await pool.query('DELETE FROM "user" WHERE email=$1', [email])
  await pool.end()
}
