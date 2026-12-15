import { randomUUID, createHmac } from 'node:crypto'
import { z } from 'astro/zod'
import {
  plans,
  methods,
  priceVersion,
  termsVersion,
  type Payment,
  type Membership,
  type Quote,
  type Renewal,
  type Method,
  type Months,
  type Plan,
} from '../lib/pro'
import { ensure, digest, type DB, transaction, verifyToken, Problem } from './core'
import { services } from './local.mjs'
import { boundary, daysAfter, simulatedTime } from './period'

type Subscription = {
  id: string
  owner_id: string
  consent_at: Date
  anchor_at: Date | null
  anchor_cycle: number
  status: 'pending' | 'paid' | 'retrying' | 'ended' | 'failed'
  paid_through: Date | null
  grace_until: Date | null
  cancelled_at: Date | null
  last_cycle: number
  clock_offset: number
  amount: number
  months: Months
  offer: string
  renewal: Renewal
}
type Cycle = {
  id: string
  order_id: string
  number: number
  due_at: Date
  scheduled_at: Date
  ends_at: Date
  opened_at: Date
  expires_at: Date | null
  status: 'pending' | 'retrying' | 'failed' | 'cancelled' | 'paid'
  payment_id: string | null
  method: Method
}
const recurring = [
  'recurring.cycle.succeeded',
  'recurring.cycle.retrying',
  'recurring.cycle.failed',
] as const
const single = ['payment.succeeded', 'payment.failed'] as const
const callbackSchema = z.strictObject({
  business_id: z.literal('guide-local-test'),
  event: z.enum([...recurring, ...single]),
  created: z.iso.datetime(),
  data: z.strictObject({
    id: z.string().min(8).max(90),
    plan_id: z.string().max(90),
    reference_id: z.uuid(),
    cycle_number: z.number().int().positive(),
    customer_id: z.string().max(120),
    status: z.enum(['SUCCEEDED', 'RETRYING', 'FAILED']),
    scheduled_timestamp: z.iso.datetime(),
    currency: z.literal('IDR'),
    amount: z
      .number()
      .int()
      .refine((n) => plans.some((p) => p.amount === n)),
    attempt_details: z
      .array(
        z.strictObject({
          payment_id: z.string().min(5).max(120).nullable(),
          status: z.enum(['SUCCEEDED', 'FAILED', 'PENDING']),
        }),
      )
      .min(1)
      .max(12),
  }),
})
const checkout = z.strictObject({
  requestKey: z.uuid(),
  offer: z.string().max(40),
  version: z.literal(priceVersion),
  terms: z.literal(termsVersion),
  accepted: z.literal(true),
  locale: z.enum(['id', 'en']),
  method: z.enum(['single', 'recurring', 'flex']),
  renewal: z.enum(['manual', 'automatic']),
  renewalConsent: z.boolean(),
  validUntil: z.int().positive(),
  token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
})
type RequestData = z.infer<typeof checkout>
const simulation = z.strictObject({
  id: z.uuid(),
  cycle: z.number().int().min(1).max(121),
  orderId: z.uuid().optional(),
  action: z.enum([
    'success',
    'retry',
    'failed',
    'expire',
    'renew',
    'decline',
    'window',
    'timeout',
    'cross',
  ]),
})
const time = (sub: Subscription) => simulatedTime(sub.clock_offset)
async function latest(db: DB, owner: string) {
  return (
    await db.query<Subscription>(
      `SELECT * FROM subscriptions WHERE owner_id=$1
   ORDER BY (status IN ('pending','paid','retrying')) DESC,consent_at DESC LIMIT 1 FOR UPDATE`,
      [owner],
    )
  ).rows[0]
}
async function latestCycle(db: DB, sub: Subscription) {
  return (
    await db.query<Cycle>(
      'SELECT * FROM cycles WHERE subscription_id=$1 ORDER BY opened_at DESC,number DESC LIMIT 1 FOR UPDATE',
      [sub.id],
    )
  ).rows[0]
}
function period(sub: Subscription, anchor = sub.anchor_at || sub.consent_at) {
  const n = sub.last_cycle - sub.anchor_cycle
  return { start: boundary(anchor, n * sub.months), end: boundary(anchor, (n + 1) * sub.months) }
}
async function openOrder(db: DB, sub: Subscription, method: Method, input?: RequestData) {
  const { start, end } = period(sub)
  const now = time(sub)
  const order = (
    await db.query<Cycle>(
      `INSERT INTO cycles(id,subscription_id,owner_id,number,due_at,ends_at,status,method,
    request_key,request_hash,opened_at,expires_at,terms_version,language,scheduled_at)
   VALUES ($1,$2,$3,$4,$5,$6,'pending',$7,$8,$9,$10,$11,$12,$13,$5) RETURNING *`,
      [
        (sub.renewal === 'manual' ? 'once_' : 'recy_') + randomUUID(),
        sub.id,
        sub.owner_id,
        sub.last_cycle + 1,
        start,
        end,
        method,
        input?.requestKey || null,
        input ? digest(JSON.stringify(input)) : null,
        now,
        input ? daysAfter(now, 1) : null,
        termsVersion,
        input?.locale || null,
      ],
    )
  ).rows[0]
  ensure(order, 409, 'billing')
  return order
}
async function revoke(db: DB, id: string) {
  await db.query('UPDATE shares SET revoked_at=now() WHERE subscription_id=$1 AND revoked_at IS NULL', [
    id,
  ])
}
async function end(
  db: DB,
  sub: Subscription,
  graceEnd: Date | null = sub.grace_until ? time(sub) : null,
) {
  await db.query("UPDATE subscriptions SET status='ended',grace_until=$2 WHERE id=$1", [
    sub.id,
    graceEnd,
  ])
  await db.query(
    "UPDATE cycles SET status='cancelled' WHERE subscription_id=$1 AND status IN ('pending','retrying')",
    [sub.id],
  )
  await revoke(db, sub.id)
}
async function reconcile(db: DB, owner: string) {
  const sub = await latest(db, owner)
  if (!sub || sub.status === 'ended' || sub.status === 'failed') return sub
  const now = time(sub)
  const last = await latestCycle(db, sub)
  ensure(last, 409, 'billing')
  const waiting = ['pending', 'retrying'].includes(last.status)
  const expired = !!(waiting && last.expires_at && last.expires_at <= now)
  if (expired) {
    await db.query("UPDATE cycles SET status='failed' WHERE id=$1", [last.id])
    if (!sub.paid_through)
      await db.query("UPDATE subscriptions SET status='failed' WHERE id=$1", [sub.id])
  }
  if (sub.paid_through && sub.paid_through <= now) {
    if (sub.renewal === 'manual') {
      if (waiting && !expired) {
        // A pending order does not extend the previous entitlement.
        await revoke(db, sub.id)
        await db.query("UPDATE subscriptions SET status='pending' WHERE id=$1", [sub.id])
      } else await end(db, sub, null)
    } else {
      const limit = daysAfter(sub.paid_through, 7)
      if (sub.cancelled_at || now >= limit) await end(db, sub, sub.cancelled_at ? null : limit)
      else if (sub.status === 'paid') {
        const cycle = await openOrder(db, sub, last.method)
        await db.query("UPDATE cycles SET status='retrying' WHERE id=$1", [cycle.id])
        await db.query("UPDATE subscriptions SET status='retrying',grace_until=$2 WHERE id=$1", [
          sub.id,
          limit,
        ])
      }
    }
  }
  return latest(db, owner)
}
export async function membership(db: DB, owner: string): Promise<Membership> {
  const sub = await reconcile(db, owner)
  const now = sub ? time(sub) : new Date()
  const paid = sub?.paid_through || null
  const active = !!sub && (sub.status === 'paid' || sub.status === 'retrying')
  const last = sub && (await latestCycle(db, sub))
  const waiting = last && ['pending', 'retrying'].includes(last.status) ? last.order_id : null
  const cutoff = (
    await db.query<{ cutoff: Date }>(
      `SELECT MAX(coalesce(grace_until,paid_through)+interval '30 days'-clock_offset*interval '1 day') AS cutoff
 FROM subscriptions WHERE owner_id=$1 AND paid_through IS NOT NULL`,
      [owner],
    )
  ).rows[0]?.cutoff
  const until = cutoff ? daysAfter(cutoff, sub?.clock_offset || 0) : null
  const review = !!(
    await db.query(
      'SELECT 1 FROM payment_reviews r JOIN subscriptions s ON s.id=r.subscription_id WHERE s.owner_id=$1 LIMIT 1',
      [owner],
    )
  ).rowCount
  const autoRenew =
    !!sub && sub.renewal === 'automatic' && !sub.cancelled_at && (active || sub.status === 'pending')
  return {
    id: sub?.id || null,
    state: !sub
      ? 'free'
      : sub.status === 'ended'
        ? 'expired'
        : sub.cancelled_at
          ? 'cancelled'
          : sub.status,
    active,
    readable: active || !!(until && until > now),
    autoRenew,
    currentTime: now.toISOString(),
    cycle: (sub?.last_cycle ?? 0) + 1,
    paidThrough: paid?.toISOString() || null,
    graceUntil: sub?.status === 'retrying' ? sub.grace_until?.toISOString() || null : null,
    readUntil: until?.toISOString() || null,
    amount: sub?.amount || 0,
    months: sub?.months || 1,
    renewal: sub?.renewal || null,
    next: autoRenew ? (paid || last?.ends_at)?.toISOString() || null : null,
    pendingOrder: waiting,
    lastOrder: last?.order_id || null,
    review,
    canExtend: !!(
      active &&
      sub?.renewal === 'manual' &&
      paid &&
      !waiting &&
      !review &&
      daysAfter(paid, -7) <= now
    ),
  }
}
export async function orders(db: DB, owner: string, orderId?: string): Promise<Payment[]> {
  await reconcile(db, owner)
  if (orderId) z.uuid().parse(orderId)
  const rows = (
    await db.query<Payment>(
      `SELECT c.order_id AS id,s.id AS "subscriptionId",s.renewal,s.amount,s.months,c.number,c.method,
 CASE WHEN EXISTS(SELECT 1 FROM payment_reviews r WHERE r.subscription_id=s.id) AND c.status<>'paid' THEN 'review'
  WHEN c.status='failed' AND c.expires_at<=now()+s.clock_offset*interval '1 day' AND
   NOT EXISTS (SELECT 1 FROM receipts r WHERE r.cycle_id=c.id) THEN 'expired' ELSE c.status END AS status,
 c.opened_at AS created,c.completed_at AS "paidAt",c.expires_at AS expires,c.due_at AS start,c.ends_at AS "end"
 FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
 WHERE s.owner_id=$1 AND ($2::uuid IS NULL OR c.order_id=$2)
 ORDER BY c.opened_at DESC LIMIT 24`,
      [owner, orderId || null],
    )
  ).rows
  ensure(!orderId || rows.length, 404, 'missing')
  return rows
}
function sign(owner: string, plan: Plan, until: number, sub: Membership) {
  return createHmac('sha256', services().callback)
    .update(
      JSON.stringify([
        'quote',
        owner,
        plan,
        priceVersion,
        termsVersion,
        until,
        sub.id,
        sub.cycle,
        sub.canExtend,
      ]),
    )
    .digest('base64url')
}
export async function quote(db: DB, owner: string, months: string | null): Promise<Quote> {
  ensure(process.env.GUIDE_ORDERS !== 'off', 503, 'paused')
  const plan = plans.find((p) => String(p.months) === months)
  ensure(plan)
  const sub = await membership(db, owner)
  ensure(
    !sub.review && !sub.pendingOrder && (!sub.active || (sub.canExtend && sub.months === plan.months)),
    409,
    'billing',
  )
  const until = Date.now() + 15 * 60000
  const next = sub.canExtend ? await latest(db, owner) : undefined
  const start = next?.paid_through || new Date()
  const end = next ? period(next).end : boundary(start, plan.months)
  return {
    ...plan,
    version: priceVersion,
    terms: termsVersion,
    tax: 0,
    fee: 0,
    currency: 'IDR',
    validUntil: until,
    token: sign(owner, plan, until, sub),
    startsAt: start.toISOString(),
    endsAt: end.toISOString(),
    methods: next ? { single: ['manual'], flex: ['manual'] } : methods,
    extending: !!next,
  }
}
async function record(db: DB, sub: Subscription, event: z.infer<typeof callbackSchema>) {
  const d = event.data
  const manual = sub.renewal === 'manual'
  ensure(
    d.reference_id === sub.id &&
      d.plan_id === (manual ? 'single_' : 'repl_') + sub.id &&
      d.customer_id === 'test_' + digest(sub.owner_id) &&
      d.amount === sub.amount &&
      (manual ? event.event.startsWith('payment.') : event.event.startsWith('recurring.')),
    409,
    'billing',
  )
  const cycle = (
    await db.query<Cycle>(
      'SELECT * FROM cycles WHERE id=$1 AND subscription_id=$2 AND number=$3 FOR UPDATE',
      [d.id, sub.id, d.cycle_number],
    )
  ).rows[0]
  ensure(
    cycle && cycle.scheduled_at.toISOString() === new Date(d.scheduled_timestamp).toISOString(),
    409,
    'billing',
  )
  const ok = event.event === recurring[0] || event.event === single[0]
  const retry = event.event === recurring[1]
  ensure(d.status === (ok ? 'SUCCEEDED' : retry ? 'RETRYING' : 'FAILED'), 409, 'billing')
  const paid = d.attempt_details.filter((a) => a.status === 'SUCCEEDED')
  const payment = paid[0]?.payment_id
  ensure(ok ? paid.length === 1 && payment : !paid.length, 409, 'billing')
  const key = digest(JSON.stringify([event.event, d.id, d.attempt_details]))
  const receipt = await db.query(
    'INSERT INTO receipts(fingerprint,cycle_id,event) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',
    [key, d.id, event.event],
  )
  if (!receipt.rowCount) return
  if (cycle.status === 'paid') {
    ensure(!ok || cycle.payment_id === payment, 409, 'review')
    return
  }
  const effective = new Date(event.created)
  ensure(+effective <= +time(sub) + 30000 && effective >= cycle.opened_at, 409, 'billing')
  ensure(
    !sub.cancelled_at &&
      ['pending', 'retrying'].includes(cycle.status) &&
      (['pending', 'retrying'].includes(sub.status) || (manual && sub.status === 'paid')) &&
      cycle.number === sub.last_cycle + 1 &&
      (manual || cycle.due_at <= effective) &&
      (!cycle.expires_at || cycle.expires_at > effective) &&
      cycle.ends_at > effective,
    409,
    ok ? 'review' : 'billing',
  )
  if (ok) {
    // First payment and a manual payment after expiry start at the confirmed effective time.
    const reset = !sub.last_cycle || (manual && sub.paid_through && effective > sub.paid_through)
    const anchor = reset ? effective : sub.anchor_at || sub.consent_at
    const { start, end } = reset
      ? { start: effective, end: boundary(effective, sub.months) }
      : period(sub, anchor)
    await db.query(
      "UPDATE cycles SET status='paid',payment_id=$2,due_at=$3,ends_at=$4,completed_at=$5 WHERE id=$1",
      [cycle.id, payment, start, end, effective],
    )
    await db.query(
      `UPDATE subscriptions SET status='paid',paid_through=$2,last_cycle=$3,grace_until=NULL,anchor_at=$4,anchor_cycle=$5 WHERE id=$1`,
      [sub.id, end, cycle.number, anchor, reset ? sub.last_cycle : sub.anchor_cycle],
    )
  } else if (retry) {
    ensure(sub.last_cycle > 0, 409, 'billing')
    await db.query("UPDATE cycles SET status='retrying' WHERE id=$1", [cycle.id])
  } else {
    await db.query("UPDATE cycles SET status='failed' WHERE id=$1", [cycle.id])
    if (!sub.last_cycle) await db.query("UPDATE subscriptions SET status='failed' WHERE id=$1", [sub.id])
    else if (!manual || !sub.paid_through || sub.paid_through <= time(sub)) await end(db, sub)
  }
}
export async function webhook(input: unknown) {
  const event = callbackSchema.parse(input)
  const { pool } = services()
  const owner = (
    await pool.query<{ owner_id: string }>('SELECT owner_id FROM subscriptions WHERE id=$1', [
      event.data.reference_id,
    ])
  ).rows[0]?.owner_id
  ensure(owner, 404, 'missing')
  try {
    return await transaction(owner, async (db) => {
      await reconcile(db, owner)
      const sub = (
        await db.query<Subscription>(
          'SELECT * FROM subscriptions WHERE id=$1 AND owner_id=$2 FOR UPDATE',
          [event.data.reference_id, owner],
        )
      ).rows[0]
      ensure(sub, 404, 'missing')
      await record(db, sub, event)
      return { ok: true }
    })
  } catch (error) {
    const conflictingPayment = error instanceof Error && 'code' in error && error.code === '23505'
    if (conflictingPayment || (error instanceof Problem && error.code === 'review')) {
      await pool.query(
        'INSERT INTO payment_reviews(fingerprint,subscription_id,reason) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',
        [
          digest(JSON.stringify(event)),
          event.data.reference_id,
          conflictingPayment ? 'duplicate-payment' : 'late-or-conflicting',
        ],
      )
      throw new Problem(409, 'review')
    }
    throw error
  }
}
async function simulate(db: DB, initial: Subscription, input: unknown) {
  const { action, id, cycle, orderId } = simulation.parse(input)
  ensure(initial.id === id && initial.last_cycle + 1 === cycle, 409, 'billing')
  let sub = initial
  let current = await latestCycle(db, sub)
  ensure(current && (!orderId || orderId === current.order_id), 409, 'billing')
  if (['success', 'retry', 'failed', 'timeout', 'cross'].includes(action))
    ensure(orderId === current.order_id, 409, 'billing')
  if (['window', 'expire', 'renew', 'decline', 'timeout', 'cross'].includes(action)) {
    let target: Date
    if (action === 'timeout') {
      ensure(current.expires_at && current.status === 'pending', 409, 'billing')
      target = current.expires_at
    } else {
      ensure(
        sub.paid_through &&
          (sub.status === 'paid' || (action === 'expire' && sub.status === 'retrying')),
        409,
        'billing',
      )
      if (action === 'window' || action === 'cross') {
        ensure(
          sub.renewal === 'manual' &&
            (action === 'window' ? current.status !== 'pending' : current.status === 'pending'),
          409,
          'billing',
        )
      } else if (action !== 'expire')
        ensure(sub.renewal === 'automatic' && !sub.cancelled_at, 409, 'billing')
      target = daysAfter(sub.paid_through, action === 'expire' ? 8 : action === 'window' ? -1 : 0)
    }
    const offset = Math.ceil((+target - Date.now()) / 86400000)
    ensure(offset > sub.clock_offset && offset <= 3660, 409, 'billing')
    await db.query('UPDATE subscriptions SET clock_offset=$2 WHERE id=$1', [id, offset])
    const next = await reconcile(db, initial.owner_id)
    ensure(next && next.id === id, 409, 'billing')
    if (!['renew', 'decline'].includes(action)) return
    sub = next
    current = await latestCycle(db, sub)
  }
  ensure(
    current && current.number === cycle && ['pending', 'retrying'].includes(current.status),
    409,
    'billing',
  )
  const manual = sub.renewal === 'manual'
  const ok = action === 'success' || action === 'renew'
  const retry = action === 'retry' || action === 'decline'
  ensure(!retry || !manual, 409, 'billing')
  const event = {
    event: manual ? single[ok ? 0 : 1] : recurring[ok ? 0 : retry ? 1 : 2],
    created: time(sub).toISOString(),
    business_id: 'guide-local-test',
    data: {
      id: current.id,
      reference_id: id,
      cycle_number: current.number,
      plan_id: (manual ? 'single_' : 'repl_') + id,
      customer_id: 'test_' + digest(sub.owner_id),
      status: ok ? 'SUCCEEDED' : retry ? 'RETRYING' : 'FAILED',
      scheduled_timestamp: current.scheduled_at.toISOString(),
      amount: sub.amount,
      currency: 'IDR',
      attempt_details: [{ payment_id: 'test_' + randomUUID(), status: ok ? 'SUCCEEDED' : 'FAILED' }],
    },
  }
  await record(db, sub, callbackSchema.parse(event))
}
async function order(db: DB, owner: string, current: Subscription | undefined, input: unknown) {
  const value = checkout.parse(input)
  const plan = plans.find((p) => p.offer === value.offer)
  const automatic = value.renewal === 'automatic'
  ensure(plan && methods[value.method].includes(value.renewal) && value.renewalConsent === automatic)
  const existing = (
    await db.query<{ order_id: string; request_hash: string }>(
      'SELECT order_id,request_hash FROM cycles WHERE owner_id=$1 AND request_key=$2',
      [owner, value.requestKey],
    )
  ).rows[0]
  if (existing) {
    ensure(existing.request_hash === digest(JSON.stringify(value)), 409, 'billing')
    return existing.order_id
  }
  ensure(process.env.GUIDE_ORDERS !== 'off', 503, 'paused')
  const info = await membership(db, owner)
  ensure(!info.review && !info.pendingOrder, 409, 'billing')
  ensure(
    value.validUntil > Date.now() && verifyToken(value.token, sign(owner, plan, value.validUntil, info)),
    409,
    'quote',
  )
  let sub: Subscription
  if (current && info.active) {
    ensure(info.canExtend && !automatic && current.offer === plan.offer, 409, 'billing')
    sub = current
  } else {
    ensure(!current || ['ended', 'failed'].includes(current.status), 409, 'billing')
    const created = (
      await db.query<Subscription>(
        `INSERT INTO subscriptions(owner_id,request_key,offer,amount,currency,status,consent_at,months,
    price_version,renewal,renewal_consent_at,mandate_id,terms_version)
    VALUES ($1,$2,$3,$4,'IDR','pending',clock_timestamp(),$5,$6,$7,
      CASE WHEN $7='automatic' THEN clock_timestamp() END,$8,$9) RETURNING *`,
        [
          owner,
          value.requestKey,
          plan.offer,
          plan.amount,
          plan.months,
          priceVersion,
          value.renewal,
          automatic ? 'test_' + randomUUID() : null,
          termsVersion,
        ],
      )
    ).rows[0]
    ensure(created, 409, 'billing')
    sub = created
  }
  return (await openOrder(db, sub, value.method, value)).order_id
}
export async function billing(db: DB, owner: string, path: string, input: unknown) {
  const current = await reconcile(db, owner)
  if (path === 'billing/checkout') {
    const orderId = await order(db, owner, current, input)
    return { ...(await membership(db, owner)), orderId }
  }
  if (path === 'billing/cancel') {
    const { id } = z.strictObject({ id: z.uuid() }).parse(input)
    ensure(current?.id === id, 404, 'missing')
    ensure(current.renewal === 'automatic', 409, 'billing')
    if (current.cancelled_at) return membership(db, owner)
    ensure(['paid', 'retrying'].includes(current.status), 409, 'billing')
    await db.query('UPDATE subscriptions SET cancelled_at=$2 WHERE id=$1', [id, time(current)])
    if (current.status === 'retrying') await end(db, current)
  } else if (path === 'billing/void') {
    const { orderId } = z.strictObject({ orderId: z.uuid() }).parse(input)
    ensure(current, 404, 'missing')
    const last = await latestCycle(db, current)
    ensure(last?.order_id === orderId, 404, 'missing')
    if (last.status === 'cancelled') return membership(db, owner)
    ensure(last.status === 'pending', 409, 'billing')
    await db.query("UPDATE cycles SET status='cancelled' WHERE id=$1", [last.id])
    if (current.status === 'pending') await end(db, current)
  } else if (path === 'billing/simulate') {
    ensure(current, 404, 'missing')
    await simulate(db, current, input)
  } else ensure(false, 404, 'missing')
  return membership(db, owner)
}
