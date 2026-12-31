import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import pg from 'pg'
import { origin, sandbox } from '../src/server/local.mjs'
import { startStaffSandbox } from '../scripts/staff-sandbox.mjs'

assert.ok(sandbox && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin), 'Local sandbox required')
const admin = new pg.Client({
  host: resolve('.local/socket'),
  port: 55432,
  database: 'guide_test',
  user: 'guide_init',
  password: readFileSync('.local/cluster-key', 'utf8').trim(),
})
const q = (sql, args) => admin.query(sql, args)
const aliases = []
function customer() {
  const cookies = new Map()
  return async (path, data, expected = 200) => {
    const response = await fetch(origin + '/api/' + path, {
      method: data ? 'POST' : 'GET',
      headers: {
        origin,
        'content-type': 'application/json',
        'x-guide': '1',
        cookie: [...cookies.values()].join('; '),
      },
      body: data ? JSON.stringify(data) : undefined,
      redirect: 'error',
    })
    for (const cookie of response.headers.getSetCookie())
      cookies.set(cookie.split('=')[0], cookie.split(';')[0])
    const result = await response.json()
    assert.equal(response.status, expected, [path, expected, response.status, result.error].join(' '))
    assert.match(response.headers.get('cache-control'), /no-store/)
    return result
  }
}
async function login() {
  const api = customer()
  const alias = 'refund-' + randomBytes(16).toString('hex') + '@example.test'
  aliases.push(alias)
  await api('auth/code', { alias, purpose: 'register', accepted: true, destination: { months: 1 } })
  await api('auth/verify', { otp: (await api('auth/challenge')).code })
  return api
}

const prefix = 'refund_' + randomBytes(8).toString('hex') + '_'
const proof = () => randomBytes(32).toString('hex')
// Staff roles and all their writes are rollback-only. Emulate a trusted broker's binding.
async function act(duty, action, target = '', decision = '', digest = proof()) {
  const role = prefix + duty
  await q(
    `INSERT INTO operations_mfa(principal,backend_pid,transaction_id,action,target,decision,evidence)
     VALUES($1,pg_backend_pid(),pg_current_xact_id(),$2,$3,$4,$5)`,
    [role, action, target, decision, digest],
  )
  await q('SET LOCAL SESSION AUTHORIZATION ' + role)
  const { rows } = await q('SELECT public.operate($1,$2,$3,$4) AS result', [
    action,
    target,
    decision,
    digest,
  ])
  await q('RESET SESSION AUTHORIZATION')
  return rows[0].result
}
async function denied(task, codes = ['42501', 'P0001', 'P0002']) {
  await q('SAVEPOINT invalid')
  await assert.rejects(task, (e) => codes.includes(e.code))
  await q('ROLLBACK TO SAVEPOINT invalid')
}

await admin.connect()
try {
  assert.deepEqual((await q('SELECT current_database() AS db,inet_server_addr() AS host')).rows[0], {
    db: 'guide_test',
    host: null,
  })
  const path = 'me/refunds'
  await customer()(path, undefined, 401)
  const a = await login()
  const b = await login()
  await customer()('me/profile', undefined, 401)
  const other = await b('me/profile')
  for (const input of [
    { name: '   ' },
    { name: 'x'.repeat(81) },
    { name: 'bad\u202ename' },
    { name: 'Test', role: 'access' },
    { name: 'Test', owner: 'someone' },
  ]) {
    await a('me/profile', input, 400)
  }
  assert.deepEqual(await a('me/profile', { name: '  Test account  ' }), { name: 'Test account' })
  assert.deepEqual(await a('me/profile'), { name: 'Test account' })
  assert.deepEqual(await b('me/profile'), other)
  if (process.env.GUIDE_STAFF_PORTAL === 'sandbox') await a('staff', { action: 'session' }, 401)
  const { offer, version, terms, validUntil, token } = await a('billing/quote?months=1')
  const pending = await a('billing/checkout', {
    offer,
    version,
    terms,
    validUntil,
    token,
    requestKey: randomUUID(),
    accepted: true,
    locale: 'id',
    method: 'single',
    renewal: 'manual',
    renewalConsent: false,
  })
  const orderId = pending.orderId
  const input = { orderId, amount: 10000, reason: 'mistake', requestKey: randomUUID() }
  assert.deepEqual(await a(path), { orders: [], requests: [] })
  await a(path, input, 409)
  const active = await a('billing/simulate', {
    id: pending.id,
    cycle: pending.cycle,
    orderId,
    action: 'success',
  })
  assert.equal(active.active, true)
  await b(path, input, 404)
  await a(path, { ...input, amount: 0.5 }, 400)
  await a(path, { ...input, status: 'approved' }, 400)
  await a(path, { ...input, amount: 19001 }, 409)
  const [one, replay] = await Promise.all([a(path, input), a(path, input)])
  assert.deepEqual(one, replay)
  assert.equal(one.requests.length, 1)
  assert.equal(one.orders[0].remaining, 9000)
  assert.equal(one.orders[0].blocked, true)
  assert.equal(one.requests[0].status, 'requested')
  assert.ok(!('evidence' in one.requests[0]) && !('payment_id' in one.requests[0]))
  assert.deepEqual(await b(path), { orders: [], requests: [] })
  await a(path, { ...input, amount: 9000 }, 409)
  await a(path, { ...input, requestKey: randomUUID() }, 409)
  const { id } = one.requests[0]
  const order = (await q('SELECT * FROM cycles WHERE order_id=$1', [orderId])).rows[0]
  await q(`UPDATE "session" SET "createdAt"=now()-interval '20 minutes' WHERE "userId"=$1`, [
    order.owner_id,
  ])
  await a(path, input, 403)
  assert.equal((await a(path)).requests[0].id, id)

  await q('BEGIN')
  for (const duty of ['finance', 'reviewer', 'support']) {
    const principal = prefix + duty
    await q('CREATE ROLE ' + principal + ' LOGIN NOINHERIT')
    await q('GRANT EXECUTE ON FUNCTION public.operate(text,text,text,text) TO ' + principal)
    await q(
      `INSERT INTO operations_staff(principal,duty,expires_at,review_scope)
      VALUES($1,$2,now()+interval '1 day',$3)`,
      [principal, duty, duty === 'reviewer' ? 'finance' : null],
    )
  }
  await denied(async () => {
    await q('SET LOCAL SESSION AUTHORIZATION ' + prefix + 'finance')
    await q("SELECT public.refund_operation('refund-list','','',$1)", [proof()])
  }, ['42501'])
  await denied(() => act('support', 'refund-list'))
  await denied(() => act('support', 'finance-report'))
  await denied(() => act('support', 'unsettled'))
  await q('SAVEPOINT release_scope')
  await q("UPDATE operations_staff SET review_scope='release' WHERE principal=$1", [prefix + 'reviewer'])
  await denied(() => act('reviewer', 'refund-list'))
  await denied(() => act('reviewer', 'finance-report'))
  await denied(() => act('reviewer', 'unsettled'))
  await q('ROLLBACK TO SAVEPOINT release_scope')
  await denied(() => act('reviewer', 'refund-propose', id, '10000'))
  await denied(() => act('finance', 'refund-propose', id, '11000'))
  const baseline = await act('finance', 'finance-report')
  const channel = (report, name = 'local') => report.channels.find((c) => c.provider === name)
  assert.equal(baseline.channels.length, 5)
  assert.equal(Date.parse(baseline.to) - Date.parse(baseline.from), 30 * 86400000)
  assert.equal(channel(baseline).payout, null)
  assert.equal(channel(baseline).refunded, null)
  for (const row of baseline.channels) {
    assert.equal(row.first_payments + row.renewals, row.paid)
    assert.equal(row.active_manual + row.active_automatic, row.active_customers)
  }
  const current = channel(baseline)
  const snapshot = async () => channel(await act('finance', 'finance-report'))
  await q('SAVEPOINT subscription_metrics')
  // A prior paid order on an ended plan, outside the window, makes this a repeat purchase.
  await q(
    `WITH history AS (
      INSERT INTO subscriptions(owner_id,request_key,offer,amount,currency,status,renewal,paid_through)
      VALUES($1,gen_random_uuid(),'local-monthly-1',69000,'IDR','ended','manual',now()-interval '10 days')
      RETURNING id,owner_id
    )
    INSERT INTO cycles(id,subscription_id,owner_id,number,due_at,ends_at,scheduled_at,status,
      payment_id,opened_at,completed_at)
    SELECT $2,id,owner_id,1,now()-interval '40 days',now()-interval '10 days',now()-interval '40 days',
      'paid',$3,now()-interval '40 days',now()-interval '40 days' FROM history`,
    [order.owner_id, randomUUID(), randomUUID()],
  )
  const repeat = await snapshot()
  assert.equal(repeat.first_payments, current.first_payments - 1)
  assert.equal(repeat.renewals, current.renewals + 1)
  assert.equal(repeat.active_customers, current.active_customers)
  assert.equal(repeat.gross, current.gross)
  // A stale paid flag after the paid period must not grant manual or cancelled grace.
  await q("UPDATE subscriptions SET clock_offset=2,paid_through=now()+interval '1 day' WHERE id=$1", [
    order.subscription_id,
  ])
  assert.equal((await snapshot()).active_manual, current.active_manual - 1)
  await q(
    `UPDATE subscriptions SET renewal='automatic',renewal_consent_at=now(),mandate_id=$2
      WHERE id=$1`,
    [order.subscription_id, randomUUID()],
  )
  const grace = await snapshot()
  assert.equal(grace.active_customers, current.active_customers)
  assert.equal(grace.active_automatic, current.active_automatic + 1)
  await q("UPDATE subscriptions SET status='retrying',clock_offset=8 WHERE id=$1", [
    order.subscription_id,
  ])
  assert.equal((await snapshot()).active_customers, current.active_customers - 1)
  await q("UPDATE subscriptions SET status='paid',clock_offset=2,cancelled_at=now() WHERE id=$1", [
    order.subscription_id,
  ])
  assert.equal((await snapshot()).active_customers, current.active_customers - 1)
  await q('UPDATE subscriptions SET clock_offset=0 WHERE id=$1', [order.subscription_id])
  assert.equal((await snapshot()).active_customers, current.active_customers)
  await q('ROLLBACK TO SAVEPOINT subscription_metrics')
  const { proposal_id: expired } = await act('finance', 'refund-propose', id, '10000')
  await q("UPDATE refund_requests SET proposed_at=now()-interval '25 hours' WHERE id=$1", [id])
  await denied(() => act('reviewer', 'refund-approve', expired, '10000'))
  const evidence = proof()
  const { proposal_id: proposal } = await act('finance', 'refund-propose', id, '10000', evidence)
  assert.notEqual(proposal, expired)
  const listed = (await act('reviewer', 'refund-list')).find((r) => r.id === id)
  assert.equal(listed.evidence, evidence)
  assert.equal(listed.remaining, 9000)
  await denied(() => act('finance', 'refund-approve', proposal, '10000'))
  await denied(() => act('reviewer', 'refund-approve', proposal, '10000', evidence))
  await denied(() => act('reviewer', 'refund-approve', proposal, '10001'))
  await q('SAVEPOINT risk')
  await q('UPDATE operations_staff SET revoked_at=clock_timestamp() WHERE principal=$1', [
    prefix + 'finance',
  ])
  await denied(() => act('reviewer', 'refund-approve', proposal, '10000'))
  await q(
    'UPDATE operations_staff SET revoked_at=NULL,duty_since=clock_timestamp() WHERE principal=$1',
    [prefix + 'finance'],
  )
  await denied(() => act('reviewer', 'refund-approve', proposal, '10000'))
  assert.equal((await act('finance', 'refund-list')).find((r) => r.id === id).status, 'requested')
  await q('ROLLBACK TO SAVEPOINT risk')
  await q(
    `INSERT INTO payment_reviews(fingerprint,subscription_id,reason,order_id)
    VALUES($1,$2,'provider-conflict',$3)`,
    [proof(), order.subscription_id, orderId],
  )
  await denied(() => act('reviewer', 'refund-approve', proposal, '10000'))
  await q('ROLLBACK TO SAVEPOINT risk')
  assert.equal((await act('reviewer', 'refund-reject', proposal, 'policy')).status, 'rejected')
  await q('ROLLBACK TO SAVEPOINT risk')
  assert.equal((await act('reviewer', 'refund-approve', proposal, '10000')).status, 'approved')
  await denied(() => act('reviewer', 'refund-approve', proposal, '10000'))
  const more = (amount) =>
    q(
      `INSERT INTO refund_requests(order_id,request_key,amount,reason)
    VALUES($1,gen_random_uuid(),$2,'other')`,
      [orderId, amount],
    )
  await denied(() => more(9001), ['P1201'])
  await more(9000)
  const report = await act('finance', 'finance-report')
  assert.equal(channel(report).approved, channel(baseline).approved + 10000)
  for (const mode of ['xendit-live', 'xendit-test', 'doku-live', 'doku-test'])
    assert.equal(channel(report, mode).approved, channel(baseline, mode).approved)
  assert.equal(
    (
      await q('SELECT paid_through FROM subscriptions WHERE id=$1', [order.subscription_id])
    ).rows[0].paid_through.toISOString(),
    active.paidThrough,
  )

  // Simulate the verified receipt and paid cycle update that follow a lost session response.
  const sub = (
    await q(
      `INSERT INTO subscriptions(owner_id,request_key,offer,amount,currency,status,renewal,provider)
    VALUES($1,gen_random_uuid(),'local-monthly-1',69000,'IDR','ended','manual','xendit-test') RETURNING id`,
      [order.owner_id],
    )
  ).rows[0].id
  const late = (
    await q(
      `INSERT INTO cycles(id,subscription_id,owner_id,number,due_at,ends_at,scheduled_at,status)
    VALUES($1,$2,$3,1,now(),now()+interval '1 month',now(),'pending') RETURNING id,order_id`,
      [randomUUID(), sub, order.owner_id],
    )
  ).rows[0]
  const review = (
    await q(
      `INSERT INTO payment_reviews(fingerprint,subscription_id,reason,order_id)
    VALUES($1,$2,'unknown-session',$3) RETURNING case_id`,
      [proof(), sub, late.order_id],
    )
  ).rows[0].case_id
  await q("INSERT INTO receipts(fingerprint,cycle_id,event) VALUES($1,$2,'payment_session.completed')", [
    proof(),
    late.id,
  ])
  const payment = 'py-' + randomUUID()
  await q(
    `UPDATE cycles SET status='paid',payment_id=$2,provider_session_id=$3,completed_at=now() WHERE id=$1`,
    [late.id, payment, 'ps-' + randomBytes(12).toString('hex')],
  )
  assert.deepEqual(
    (await q('SELECT payment_id,resolved_at FROM payment_reviews WHERE case_id=$1', [review])).rows[0],
    { payment_id: payment, resolved_at: null },
  )
  const reconcile = await act('finance', 'review', review, 'reconciled')
  await denied(() => act('reviewer', 'approve', reconcile))
  const outstanding = async () =>
    (await act('reviewer', 'unsettled')).find((r) => r.order_id === late.order_id)
  assert.equal((await outstanding()).pending, false)
  assert.equal((await outstanding()).payment_id, payment)
  await denied(() => act('reviewer', 'settlement', late.order_id, 'txn_' + randomUUID()))
  const wrong = await act('finance', 'settlement', late.order_id, 'txn_' + randomUUID())
  await denied(() => act('finance', 'settlement', late.order_id, 'txn_' + randomUUID()))
  await act('reviewer', 'decline', wrong)
  await denied(() => act('reviewer', 'approve', wrong))
  const settlement = await act('finance', 'settlement', late.order_id, 'txn_' + randomUUID())
  assert.equal((await outstanding()).pending, true)
  await act('reviewer', 'approve', settlement)
  assert.equal(await outstanding(), undefined)
  await act('reviewer', 'approve', reconcile)
  const otherChannel = channel(await act('finance', 'finance-report'), 'xendit-test')
  assert.equal(otherChannel.first_payments, channel(baseline, 'xendit-test').first_payments + 1)
  assert.equal(otherChannel.renewals, channel(baseline, 'xendit-test').renewals)
  assert.equal(
    (await q('SELECT decision FROM payment_reviews WHERE case_id=$1', [review])).rows[0].decision,
    'reconciled',
  )
  if (process.env.GUIDE_STAFF_PORTAL === 'sandbox') {
    await q('ROLLBACK')
    const broker = await startStaffSandbox()
    async function operator(duty) {
      const send = customer()
      const { binding } = await send('staff', { action: 'login', code: await broker.issue(duty) })
      return async (action, target = '', decision = '', expected = 200) => {
        const data = await send(
          'staff',
          { action, target, decision, binding, evidence: proof() },
          expected,
        )
        return data.result
      }
    }
    try {
      const finance = await operator('finance')
      const reviewer = await operator('reviewer-finance')
      const release = await operator('reviewer')
      await release('refund-list', '', '', 403)
      const { proposal_id: decision } = await finance('refund-propose', id, '10000')
      assert.equal((await a(path)).requests[0].status, 'proposed')
      assert.equal((await b(path)).requests.length, 0)
      await finance('refund-approve', decision, '10000', 403)
      await release('refund-approve', decision, '10000', 403)
      await reviewer('refund-approve', decision, '10000')
      await reviewer('refund-approve', decision, '10000', 409)
      const final = await a(path)
      assert.equal(final.requests[0].status, 'approved')
      assert.equal(final.orders[0].remaining, 9000)
      assert.equal(final.orders[0].blocked, false)
      const aggregate = channel(await finance('finance-export'))
      assert.equal(aggregate.approved, current.approved + 10000)
      assert.equal(aggregate.refunded, null)
      assert.equal(aggregate.gross, current.gross)
      console.log(
        'Customer, independent staff sessions, protected partial refund and aggregate export OK',
      )
    } finally {
      await broker.close()
    }
  }
  console.log(
    'Refund ownership, freshness, replay, amount caps, staff decisions, reports and late receipts OK',
  )
} finally {
  try {
    await q('ROLLBACK')
    await q(
      `DELETE FROM refund_requests f USING cycles c,local_identities i
      WHERE c.order_id=f.order_id AND c.owner_id=i.owner_id AND i.alias=ANY($1::text[])`,
      [aliases],
    )
    await q(
      'DELETE FROM "user" WHERE id IN (SELECT owner_id FROM local_identities WHERE alias=ANY($1::text[]))',
      [aliases],
    )
  } finally {
    await admin.end()
  }
}
