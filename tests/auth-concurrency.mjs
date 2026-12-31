import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { origin, sandbox, services } from '../src/server/local.mjs'

assert.ok(
  sandbox && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin),
  'Requires an isolated loopback sandbox',
)
const { pool } = services()
const aliases = []
const results = []
let samples = 0,
  peakIdle = 0,
  peakStalled = 0,
  peakWaiting = 0,
  sampling = true
async function monitor() {
  while (sampling) {
    const {
      rows: [activity],
    } = await pool.query(`SELECT
      count(*) FILTER (WHERE state='idle in transaction')::int AS idle,
      count(*) FILTER (WHERE state='idle in transaction' AND state_change<clock_timestamp()-interval '250 milliseconds')::int AS stalled,
      count(*) FILTER (WHERE wait_event_type='Lock')::int AS waiting
      FROM pg_stat_activity WHERE datname=current_database() AND usename=current_user`)
    samples++
    peakIdle = Math.max(peakIdle, activity.idle)
    peakStalled = Math.max(peakStalled, activity.stalled)
    peakWaiting = Math.max(peakWaiting, activity.waiting)
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
}
const sample = monitor()
async function call(path, cookie, body) {
  const start = performance.now()
  const response = await fetch(origin + '/api/auth/' + path, {
    method: body ? 'POST' : 'GET',
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
    headers: { cookie, origin, 'x-guide': '1', 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  const data = await response.json()
  results.push({ path, status: response.status, ms: Math.round(performance.now() - start) })
  assert.equal(response.status, 200, path + ' ' + (data.error ?? ''))
  return {
    data,
    cookie: response.headers
      .getSetCookie()
      .map((s) => s.split(';')[0])
      .join('; '),
  }
}
try {
  for (const path of ['google', 'google', 'google', 'code']) {
    const wave = Array.from({ length: 8 }, async () => {
      const alias = 'qa-' + randomUUID() + '@example.test'
      aliases.push(alias)
      const begin = await call(path, '', { alias, purpose: 'register', accepted: true })
      let cookie = begin.cookie
      if (path === 'code') {
        const { data } = await call('challenge', cookie)
        const verified = await call('verify', cookie, { otp: data.code })
        cookie = verified.cookie
      }
      const { data } = await call('status', cookie)
      assert.ok(data.signedIn && data.email === alias)
      return data.owner
    })
    const finished = await Promise.allSettled(wave)
    const failure = finished.find((r) => r.status === 'rejected')
    if (failure) throw failure.reason
    assert.equal(new Set(finished.map((r) => r.value)).size, 8)
  }
  const { rows } = await pool.query(
    `SELECT i.alias,count(DISTINCT u.id)::int AS owners,count(DISTINCT s.id)::int AS sessions
    FROM local_identities i JOIN "user" u ON i.owner_id=u.id LEFT JOIN "session" s ON s."userId"=u.id
    WHERE i.alias=ANY($1) GROUP BY i.alias`,
    [aliases],
  )
  assert.equal(rows.length, aliases.length)
  assert.ok(rows.every((row) => row.owners === 1 && row.sessions === 1))
  assert.ok(samples > 0 && peakStalled < 8)
} finally {
  sampling = false
  await sample
  console.log(
    JSON.stringify({
      registrations: aliases.length,
      samples,
      peakIdle,
      peakStalled,
      peakWaiting,
      maxMs: Math.max(...results.map((r) => r.ms)),
      responses: results.length,
      failures: results.filter((r) => r.status !== 200),
    }),
  )
  await pool.query('DELETE FROM login_challenges WHERE alias=ANY($1)', [aliases])
  await pool.query(
    'DELETE FROM "user" WHERE id IN (SELECT owner_id FROM local_identities WHERE alias=ANY($1))',
    [aliases],
  )
  await pool.end()
}
