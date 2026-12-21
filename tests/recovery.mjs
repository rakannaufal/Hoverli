import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createHash, randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { sandbox, services, origin } from '../src/server/local.mjs'
assert.ok(sandbox && new URL(origin).hostname === 'localhost', 'Only run against the loopback database')
const { pool } = services()
const alias = 'rollback-' + randomUUID().slice(0, 24) + '@example.test'
let target
const cookies = new Map()
const results = []
const pass = (label) => {
  results.push(label)
  console.log(label)
}
// Isolate traffic from the normal browser. Wait for this process to bind before sending anything.
async function withServer(orders, run) {
  // Astro's standalone handler pins the build port. Run this test with preview stopped.
  const port = new URL(origin).port
  const child = spawn(process.execPath, ['scripts/serve.mjs'], {
    stdio: ['ignore', 'pipe', 'inherit'],
    env: {
      ...process.env,
      GUIDE_ORDERS: orders,
      HOST: 'localhost',
      PORT: port,
      PUBLIC_SITE_URL: origin,
    },
  })
  const exit = once(child, 'exit')
  const timeout = setTimeout(() => child.kill(), 12000)
  try {
    const [ready] = await Promise.race([once(child.stdout, 'data'), exit])
    assert.equal(String(ready).trim(), 'Hoverli listening on localhost ' + port)
    clearTimeout(timeout)
    async function send(path, body, expected = 200) {
      const r = await fetch(origin + '/api/' + path, {
        method: body ? 'POST' : 'GET',
        headers: {
          origin,
          'x-guide': '1',
          'content-type': 'application/json',
          cookie: [...cookies].map(([k, v]) => k + '=' + v).join('; '),
        },
        body: body ? JSON.stringify(body) : undefined,
        redirect: 'error',
        signal: AbortSignal.timeout(7000),
      })
      assert.equal(r.status, expected, path)
      for (const field of r.headers.getSetCookie()) {
        const [name, value] = field.split(';')[0].split('=')
        if (value) cookies.set(name, value)
        else cookies.delete(name)
      }
      return r.json()
    }
    await run(send, origin)
  } finally {
    clearTimeout(timeout)
    child.kill()
    await exit
  }
}
try {
  let initial, choice
  await withServer('on', async (send) => {
    assert.equal((await send('auth/status?flow=access')).mode, 'local')
    const device = cookies.get('guide_device')
    assert.ok(device)
    target =
      createHash('sha256')
        .update('mail:' + device + ':' + alias)
        .digest('hex')
        .slice(0, 52) + '@example.test'
    await send('auth/google', { purpose: 'register', alias, accepted: true })
    const { offer, version, terms, validUntil, token } = await send('billing/quote?months=6')
    choice = {
      offer,
      version,
      terms,
      validUntil,
      token,
      requestKey: randomUUID(),
      renewal: 'automatic',
      method: 'recurring',
      renewalConsent: true,
      accepted: true,
      locale: 'id',
    }
    initial = await send('billing/checkout', choice)
    assert.equal(initial.state, 'pending')
  })
  await withServer('off', async (send, origin) => {
    const pending = await send('me/subscription')
    assert.equal(pending.pendingOrder, initial.orderId)
    assert.equal((await send('billing/quote?months=6', undefined, 503)).error, 'paused')
    assert.equal(
      (await send('billing/checkout', { ...choice, requestKey: randomUUID() }, 503)).error,
      'paused',
    )
    const same = await send('billing/checkout', choice)
    assert.equal(same.orderId, pending.pendingOrder)
    const paid = await send('billing/simulate', {
      id: pending.id,
      cycle: pending.cycle,
      orderId: pending.pendingOrder,
      action: 'success',
    })
    assert.ok(paid.active && paid.autoRenew)
    assert.equal((await send('billing/orders')).length, 1)
    const stopped = await send('billing/cancel', { id: paid.id })
    assert.ok(stopped.active && !stopped.autoRenew)
    assert.equal(stopped.paidThrough, paid.paidThrough)
    assert.equal((await fetch(origin + '/id/galeri')).status, 200)
    pass(
      'Paused orders reject new checkouts, recover the original order, allow settlement and cancellation, and preserve paid access.',
    )
    for (let i = 0; i < 121; i++) {
      const result = await fetch(origin + '/api/v1/categories', { method: 'HEAD' })
      if (i === 120) {
        assert.equal(result.status, 429)
        assert.ok(Number(result.headers.get('retry-after')) > 0)
        assert.match(result.headers.get('cache-control'), /no-store/)
      } else assert.equal(result.status, 200)
    }
    assert.equal((await send('me/subscription')).active, true)
    pass('Read-only catalog quota returns a timed 429 without interrupting the account service.')
  })
  mkdirSync('test-results', { recursive: true })
  writeFileSync('test-results/recovery.json', JSON.stringify(results, null, 2) + '\n')
} finally {
  if (target) await pool.query('DELETE FROM "user" WHERE email=$1', [target])
  await pool.end()
}
