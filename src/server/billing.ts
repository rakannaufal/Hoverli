import { proEnabled } from '../lib/features.mjs'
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
import { credentials, production, localPreview, services } from './local.mjs'
import { notification, providerSession, type Order } from './xendit'
import { channel, paymentMode } from './gateway'
import {
  usesDoku,
  dokuSession,
  fromReport,
  verifiedNotice,
  type PaymentResult,
  type DokuOrder,
} from './doku'
import { boundary, daysAfter, simulatedTime } from './period'

type Subscription = {
  id: string
  provider: string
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
  provider_session_id: string | null
  provider_requested_at: Date | null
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
    // record() matches the exact, immutable order amount, including discounted prices.
    amount: z.number().int().min(10000).max(690000),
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
const voucherCode = z
  .string()
  .max(24)
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9][A-Z0-9-]{3,23}$/)
export const promoInput = z.strictObject({
  months: z.union([z.literal(1), z.literal(6), z.literal(12)]),
  voucher: voucherCode,
})
const checkout = z.strictObject({
  requestKey: z.uuid(),
  offer: z.string().max(40),
  voucher: voucherCode.optional(),
  version: z.literal(priceVersion),
  terms: z.string().max(80),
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
const terms = () => (production ? credentials().GUIDE_TERMS_VERSION : termsVersion)
const acceptingOrders = () =>
  proEnabled && (production ? paymentMode() !== 'off' : process.env.GUIDE_ORDERS !== 'off')
async function latest(db: DB, owner: string) {
  return (
    await db.query<Subscription>(
      `SELECT * FROM subscriptions WHERE owner_id=$1 AND provider=$2
   ORDER BY (status IN ('pending','paid','retrying')) DESC,consent_at DESC LIMIT 1 FOR UPDATE`,
      [owner, channel()],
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
  return {
    start: boundary(anchor, n * sub.months),
    end: boundary(anchor, (n + 1) * sub.months),
  }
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
        input ? (production ? new Date(+now + 30 * 60000) : daysAfter(now, 1)) : null,
        terms(),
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
async function recordUnknownSession(db: DB, owner: string, orderId: string) {
  await db.query(
    `INSERT INTO payment_reviews(fingerprint,subscription_id,reason,order_id)
     SELECT $1,subscription_id,'unknown-session',order_id FROM cycles
     WHERE order_id=$2 AND owner_id=$3 AND provider_session_id IS NULL AND status='pending'
     FOR UPDATE
     ON CONFLICT DO NOTHING`,
    [digest('unknown-session:' + orderId), orderId, owner],
  )
}
async function reconcile(db: DB, owner: string) {
  const sub = await latest(db, owner)
  if (!sub || sub.status === 'ended' || sub.status === 'failed') return sub
  const now = time(sub)
  const last = await latestCycle(db, sub)
  ensure(last, 409, 'billing')
  const waiting = ['pending', 'retrying'].includes(last.status)
  // A session may have been paid just before expiry while its callback is delayed.
  let expired = !!(
    waiting &&
    last.expires_at &&
    last.expires_at <= now &&
    (!production || !last.provider_session_id)
  )
  if (expired && production && usesDoku() && last.provider_requested_at) {
    // DOKU can confirm a paid invoice even if its checkout response never arrived.
    // Hold the order until a signed outcome or an independent finance decision.
    await recordUnknownSession(db, owner, last.order_id)
    expired = !!(
      await db.query(
        `SELECT 1 FROM payment_reviews WHERE subscription_id=$1 AND order_id=$2
         AND reason='unknown-session' AND resolved_at IS NOT NULL AND decision IN ('no-charge','refunded')`,
        [sub.id, last.order_id],
      )
    ).rowCount
  }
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
 FROM subscriptions WHERE owner_id=$1 AND paid_through IS NOT NULL AND provider=$2`,
      [owner, channel()],
    )
  ).rows[0]?.cutoff
  const until = cutoff ? daysAfter(cutoff, sub?.clock_offset || 0) : null
  const review = !!(
    await db.query(
      `SELECT 1 FROM payment_reviews r JOIN subscriptions s ON s.id=r.subscription_id
       WHERE s.owner_id=$1 AND s.provider=$2 AND r.resolved_at IS NULL
         AND (s.id=$3 OR s.status IN ('pending','paid','retrying')) LIMIT 1`,
      [owner, channel(), sub?.id || null],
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
    ...(sub?.offer.startsWith('v-') ? { discounted: true } : {}),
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
      plans.some((p) => p.offer === sub.offer) &&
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
 s.provider, coalesce(b.amount-s.amount,0) AS discount,
 CASE WHEN EXISTS(SELECT 1 FROM payment_reviews r WHERE r.subscription_id=s.id AND r.resolved_at IS NULL
   AND (r.order_id IS NULL OR r.order_id=c.order_id)) AND c.status<>'paid' THEN 'review'
  WHEN c.status='failed' AND (EXISTS(SELECT 1 FROM receipts r WHERE r.cycle_id=c.id AND r.event='payment_session.expired')
    OR (c.expires_at<=now()+s.clock_offset*interval '1 day' AND
      NOT EXISTS (SELECT 1 FROM receipts r WHERE r.cycle_id=c.id))) THEN 'expired' ELSE c.status END AS status,
 c.opened_at AS created,c.completed_at AS "paidAt",c.expires_at AS expires,c.due_at AS start,c.ends_at AS "end"
 FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
 JOIN price_catalog p ON p.offer=s.offer LEFT JOIN price_catalog b ON b.offer=p.base_offer
 WHERE s.owner_id=$1 AND ($2::uuid IS NULL OR c.order_id=$2) AND s.provider=$3
 ORDER BY c.opened_at DESC LIMIT 24`,
      [owner, orderId || null, channel()],
    )
  ).rows
  ensure(!orderId || rows.length, 404, 'missing')
  return rows
}
async function priceFor(db: DB, owner: string, plan: Plan, code: string | undefined, reserve: boolean) {
  if (!code) return { ...plan, sku: plan.offer, voucher: undefined, discount: 0 }
  const result = await db.query<{ sku: string; payable: number }>(
    'SELECT * FROM voucher_price($1,$2,$3,$4,$5)',
    [code, owner, plan.offer, channel(), reserve],
  )
  const row = result.rows[0]
  ensure(row && row.payable >= 10000 && row.payable < plan.amount, 409, 'voucher')
  return {
    ...plan,
    sku: row.sku,
    voucher: code,
    amount: row.payable,
    discount: plan.amount - row.payable,
  }
}
function sign(
  owner: string,
  plan: Plan | Awaited<ReturnType<typeof priceFor>>,
  until: number,
  sub: Membership,
) {
  return createHmac('sha256', services().callback)
    .update(
      JSON.stringify([
        'quote',
        owner,
        plan,
        priceVersion,
        channel(),
        terms(),
        until,
        sub.id,
        sub.cycle,
        sub.canExtend,
      ]),
    )
    .digest('base64url')
}
export async function quote(
  db: DB,
  owner: string,
  months: string | null,
  code?: string,
): Promise<Quote> {
  ensure(acceptingOrders(), 503, 'paused')
  const plan = plans.find((p) => String(p.months) === months)
  ensure(plan)
  const sub = await membership(db, owner)
  ensure(
    !sub.review && !sub.pendingOrder && (!sub.active || (sub.canExtend && sub.months === plan.months)),
    409,
    'billing',
  )
  ensure(!code || !sub.active, 409, 'voucher')
  const price = await priceFor(db, owner, plan, code, false)
  const until = Date.now() + 15 * 60000
  const next = sub.canExtend ? await latest(db, owner) : undefined
  const start = next?.paid_through || new Date()
  const end = next ? period(next).end : boundary(start, plan.months)
  return {
    ...plan,
    ...(code ? { voucher: code, amount: price.amount, discount: price.discount } : {}),
    version: priceVersion,
    terms: terms(),
    provider: channel(),
    tax: 0,
    fee: 0,
    currency: 'IDR',
    validUntil: until,
    token: sign(owner, code ? price : plan, until, sub),
    startsAt: start.toISOString(),
    endsAt: end.toISOString(),
    methods:
      production || code
        ? { single: ['manual'] }
        : next
          ? { single: ['manual'], flex: ['manual'] }
          : methods,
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
  await applyEvent(db, sub, cycle, key, event.event, new Date(event.created), payment || null, retry)
}
async function applyEvent(
  db: DB,
  sub: Subscription,
  cycle: Cycle,
  key: string,
  event: string,
  effective: Date,
  payment: string | null,
  retry = false,
) {
  const ok = !!payment
  const manual = sub.renewal === 'manual'
  const receipt = await db.query(
    'INSERT INTO receipts(fingerprint,cycle_id,event) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',
    [key, cycle.id, event],
  )
  if (!receipt.rowCount) return
  if (cycle.status === 'paid') {
    ensure(!ok || cycle.payment_id === payment, 409, 'review')
    return
  }
  ensure(
    +effective <= +time(sub) + 30000 && effective >= cycle.opened_at,
    409,
    ok ? 'review' : 'billing',
  )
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
    if (reset && sub.last_cycle) await revoke(db, sub.id)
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
async function findOrder(id: string, owner?: string) {
  const order = (
    await services().pool.query<DokuOrder & { status: string }>(
      `SELECT c.order_id,c.owner_id,c.request_hash,c.language,c.expires_at,c.provider_session_id,
       c.provider_requested_at,c.doku_token,c.status,s.amount,s.months
     FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
     WHERE c.order_id=$1 AND ($2::text IS NULL OR c.owner_id=$2) AND s.provider=$3
       AND s.renewal='manual' AND c.method='single'`,
      [id, owner ?? null, channel()],
    )
  ).rows[0]
  ensure(order, 404, 'missing')
  return order
}
async function receive(order: Order, session: PaymentResult) {
  const key = digest(
    JSON.stringify([session.payment_session_id, session.status, session.payment_id ?? null]),
  )
  try {
    await transaction(order.owner_id, async (db) => {
      const cycle = (
        await db.query<Cycle & { subscription_id: string }>(
          'SELECT * FROM cycles WHERE owner_id=$1 AND order_id=$2 FOR UPDATE',
          [order.owner_id, order.order_id],
        )
      ).rows[0]
      ensure(cycle, 404, 'missing')
      const sub = (
        await db.query<Subscription>(
          'SELECT * FROM subscriptions WHERE id=$1 AND owner_id=$2 AND provider=$3 FOR UPDATE',
          [cycle.subscription_id, order.owner_id, channel()],
        )
      ).rows[0]
      ensure(sub && sub.amount === session.amount && sub.months === order.months, 409, 'billing')
      ensure(
        !cycle.provider_session_id || cycle.provider_session_id === session.payment_session_id,
        409,
        'review',
      )
      // A refund notification requires reconciliation by finance, never an automatic extension.
      if (session.status === 'REFUNDED') throw new Problem(409, 'review')
      if (!cycle.provider_session_id)
        await db.query('UPDATE cycles SET provider_session_id=$2 WHERE id=$1', [
          cycle.id,
          session.payment_session_id,
        ])
      if (session.status === 'ACTIVE') {
        if (session.checkoutToken && cycle.status === 'pending')
          await db.query(
            'UPDATE cycles SET doku_token=$2,expires_at=least(expires_at,$3::timestamptz) WHERE id=$1',
            [cycle.id, session.checkoutToken, session.checkoutExpiresAt],
          )
        return
      }
      if (usesDoku()) await db.query('UPDATE cycles SET doku_token=NULL WHERE id=$1', [cycle.id])
      if (session.status === 'COMPLETED') {
        ensure(session.payment_id, 409, 'billing')
        await applyEvent(
          db,
          sub,
          cycle,
          key,
          'payment_session.completed',
          new Date(session.updated),
          session.payment_id,
        )
        return
      }
      await db.query(
        'INSERT INTO receipts(fingerprint,cycle_id,event) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',
        [
          key,
          cycle.id,
          session.status === 'CANCELED' ? 'payment_session.canceled' : 'payment_session.expired',
        ],
      )
      if (cycle.status !== 'pending') return
      await db.query('UPDATE cycles SET status=$2 WHERE id=$1', [
        cycle.id,
        session.status === 'CANCELED' ? 'cancelled' : 'failed',
      ])
      if (sub.status === 'pending') await end(db, sub)
    })
  } catch (error) {
    if (
      !(error instanceof Problem && error.code === 'review') &&
      !(error instanceof Error && 'code' in error && error.code === '23505')
    )
      throw error
    await services().pool.query(
      `INSERT INTO payment_reviews(fingerprint,subscription_id,reason,order_id,payment_id)
       SELECT $1,subscription_id,'provider-conflict',order_id,$2 FROM cycles
       WHERE order_id=$3 AND owner_id=$4 ON CONFLICT DO NOTHING`,
      [key, session.payment_id ?? null, order.order_id, order.owner_id],
    )
  }
}
// A committed lease keeps network calls outside the database transaction.
// Only query status. Never recreate, charge or cancel an invoice on a retry.
export async function sweepDoku() {
  const mode = process.env.DOKU_MODE
  ensure(
    production &&
      !localPreview &&
      !process.env.XENDIT_MODE &&
      (mode === 'test' || mode === 'live') &&
      process.env.GUIDE_RELEASE === 'manual-' + mode,
    503,
    'paused',
  )
  const { pool } = services()
  const summary = { checked: 0, failed: 0, escalated: 0 }
  const deadline = Date.now() + 40000
  const review = await pool.query(
    `INSERT INTO payment_reviews(fingerprint,subscription_id,reason,order_id)
     SELECT encode(sha256(convert_to('doku-check:'||c.order_id::text,'UTF8')),'hex'),c.subscription_id,
        CASE WHEN c.provider_session_id IS NULL THEN 'unknown-session' ELSE 'provider-conflict' END,c.order_id
     FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
     WHERE c.status='pending' AND s.provider=$1 AND c.check_attempts=10 AND c.check_after<=now()
       AND NOT EXISTS (SELECT 1 FROM payment_reviews r WHERE r.order_id=c.order_id)
     ORDER BY c.check_after LIMIT 50 FOR UPDATE OF c SKIP LOCKED
     ON CONFLICT DO NOTHING`,
    [channel()],
  )
  summary.escalated = review.rowCount || 0
  while (summary.checked < 20 && Date.now() < deadline) {
    const job = (
      await pool.query<{ order_id: string }>(
        `WITH due AS (
        SELECT c.order_id FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
        WHERE c.status='pending' AND c.method='single' AND s.provider=$1 AND s.renewal='manual'
        AND c.provider_requested_at <= now()-interval '60 seconds'
        AND coalesce(c.check_after,c.provider_requested_at)<=now() AND c.check_attempts<10
        AND NOT EXISTS (SELECT 1 FROM payment_reviews r WHERE r.order_id=c.order_id
          AND r.resolved_at IS NOT NULL AND r.decision IN ('no-charge','refunded'))
        ORDER BY coalesce(c.check_after,c.provider_requested_at),c.order_id
        LIMIT 1 FOR UPDATE OF c SKIP LOCKED
      ) UPDATE cycles c SET check_attempts=check_attempts+1,
        check_after=now()+interval '1 minute' * (CASE WHEN check_attempts=9 THEN 1 ELSE least(30,2 << check_attempts) END)
        FROM due WHERE c.order_id=due.order_id RETURNING c.order_id`,
        [channel()],
      )
    ).rows[0]
    if (!job) break
    summary.checked++
    try {
      const order = await findOrder(job.order_id)
      if (order.status !== 'pending') continue
      const result = await dokuSession(order, 'get')
      if (result.status !== 'ACTIVE') await receive(order, result)
    } catch {
      summary.failed++
    }
  }
  return summary
}
export async function dokuWebhook(request: Request) {
  const { orderId, data } = await verifiedNotice(request)
  const order = await findOrder(orderId)
  const payment = fromReport(order, data)
  if (payment.status !== 'ACTIVE') await receive(order, payment)
  return { ok: true }
}
export async function webhook(input: unknown) {
  if (production) {
    const notice = notification(input)
    const order = await findOrder(notice.reference_id)
    ensure(
      (notice.amount === undefined || notice.amount === order.amount) &&
        (!order.provider_session_id || order.provider_session_id === notice.payment_session_id),
      409,
      'billing',
    )
    const session = await providerSession(
      { ...order, provider_session_id: notice.payment_session_id },
      'get',
    )
    ensure(
      session.status === notice.status && (session.payment_id ?? null) === (notice.payment_id ?? null),
      409,
      'billing',
    )
    await receive(order, session)
    return { ok: true }
  }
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
          "SELECT * FROM subscriptions WHERE id=$1 AND owner_id=$2 AND provider='local' FOR UPDATE",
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
        `INSERT INTO payment_reviews(fingerprint,subscription_id,reason,order_id,payment_id)
         SELECT $1,subscription_id,$3,order_id,$5 FROM cycles
         WHERE subscription_id=$2 AND id=$4 ON CONFLICT DO NOTHING`,
        [
          digest(JSON.stringify([event.event, event.data.id, event.data.attempt_details])),
          event.data.reference_id,
          conflictingPayment ? 'duplicate-payment' : 'late-or-conflicting',
          event.data.id,
          event.data.attempt_details.find((a) => a.status === 'SUCCEEDED')?.payment_id || null,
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
      attempt_details: [
        {
          payment_id: 'test_' + randomUUID(),
          status: ok ? 'SUCCEEDED' : 'FAILED',
        },
      ],
    },
  }
  await record(db, sub, callbackSchema.parse(event))
}
async function order(db: DB, owner: string, current: Subscription | undefined, input: unknown) {
  const value = checkout.parse(input)
  const plan = plans.find((p) => p.offer === value.offer)
  const automatic = value.renewal === 'automatic'
  ensure(value.terms === terms() && (!production || (!automatic && value.method === 'single')))
  ensure(plan && methods[value.method].includes(value.renewal) && value.renewalConsent === automatic)
  const existing = (
    await db.query<{ order_id: string; request_hash: string }>(
      'SELECT c.order_id,c.request_hash FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id WHERE c.owner_id=$1 AND c.request_key=$2 AND s.provider=$3',
      [owner, value.requestKey, channel()],
    )
  ).rows[0]
  if (existing) {
    ensure(existing.request_hash === digest(JSON.stringify(value)), 409, 'billing')
    return existing.order_id
  }
  ensure(acceptingOrders(), 503, 'paused')
  const info = await membership(db, owner)
  ensure(!info.review && !info.pendingOrder, 409, 'billing')
  ensure(!value.voucher || (!info.active && !automatic && value.method === 'single'), 409, 'voucher')
  const price = await priceFor(db, owner, plan, value.voucher, true)
  ensure(
    value.validUntil > Date.now() &&
      verifyToken(value.token, sign(owner, value.voucher ? price : plan, value.validUntil, info)),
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
    price_version,renewal,renewal_consent_at,mandate_id,terms_version,provider)
    VALUES ($1,$2,$3,$4,'IDR','pending',clock_timestamp(),$5,$6,$7,
      CASE WHEN $7='automatic' THEN clock_timestamp() END,$8,$9,$10) RETURNING *`,
        [
          owner,
          value.requestKey,
          price.sku,
          price.amount,
          plan.months,
          priceVersion,
          value.renewal,
          automatic ? 'test_' + randomUUID() : null,
          terms(),
          channel(),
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
    ensure(!production, 409, 'billing')
    const { id } = z.strictObject({ id: z.uuid() }).parse(input)
    ensure(current?.id === id, 404, 'missing')
    ensure(current.renewal === 'automatic', 409, 'billing')
    if (current.cancelled_at) return membership(db, owner)
    ensure(['paid', 'retrying'].includes(current.status), 409, 'billing')
    await db.query('UPDATE subscriptions SET cancelled_at=$2 WHERE id=$1', [id, time(current)])
    if (current.status === 'retrying') await end(db, current)
  } else if (path === 'billing/void') {
    ensure(!production, 409, 'billing')
    const { orderId } = z.strictObject({ orderId: z.uuid() }).parse(input)
    ensure(current, 404, 'missing')
    const last = await latestCycle(db, current)
    ensure(last?.order_id === orderId, 404, 'missing')
    if (last.status === 'cancelled') return membership(db, owner)
    ensure(last.status === 'pending', 409, 'billing')
    await db.query("UPDATE cycles SET status='cancelled' WHERE id=$1", [last.id])
    if (current.status === 'pending') await end(db, current)
  } else if (path === 'billing/simulate') {
    ensure(!production, 404, 'missing')
    ensure(current, 404, 'missing')
    await simulate(db, current, input)
  } else ensure(false, 404, 'missing')
  return membership(db, owner)
}

export async function billingRequest(owner: string, path: string, input: unknown) {
  if (!production) return transaction(owner, (db) => billing(db, owner, path, input))
  if (path === 'billing/checkout') {
    const { result, claimed } = await transaction(owner, async (db) => {
      const result = await billing(db, owner, path, input)
      ensure('orderId' in result, 409, 'billing')
      const claim = await db.query(
        `UPDATE cycles SET provider_requested_at=clock_timestamp()
         WHERE owner_id=$1 AND order_id=$2 AND status='pending' AND provider_requested_at IS NULL`,
        [owner, result.orderId],
      )
      return { result, claimed: claim.rowCount === 1 }
    })
    if (claimed) {
      const order = await findOrder(result.orderId, owner)
      const session = await (usesDoku() ? dokuSession : providerSession)(order, 'create')
      await receive(order, session)
    }
    return result
  }
  ensure(path === 'billing/refresh' || path === 'billing/void', 404, 'missing')
  const { orderId } = z.strictObject({ orderId: z.uuid() }).parse(input)
  const order = await findOrder(orderId, owner)
  if (order.status !== 'pending') return { checkoutUrl: null }
  if (!order.provider_session_id) {
    // Do not submit another charge if the first response was lost. A verified webhook
    // can still recover this order by its original reference and signed-quote binding.
    if (order.provider_requested_at && Date.now() - +order.provider_requested_at > 30000)
      await recordUnknownSession(services().pool, owner, orderId)
    if (
      usesDoku() &&
      path === 'billing/refresh' &&
      order.provider_requested_at &&
      Date.now() - +order.provider_requested_at >= 60000
    ) {
      const recovery = await dokuSession(order, 'get')
      if (recovery.status !== 'ACTIVE') await receive(order, recovery)
    }
    return { checkoutUrl: null }
  }
  const session = await (usesDoku() ? dokuSession : providerSession)(
    order,
    path === 'billing/void' ? 'cancel' : 'get',
  )
  await receive(order, session)
  if (path === 'billing/void')
    ensure(session.status === 'CANCELED' || session.status === 'COMPLETED', 409, 'billing')
  return {
    checkoutUrl: session.status === 'ACTIVE' ? session.payment_link_url : null,
    canCancel: !usesDoku() || process.env.DOKU_CANCELLATION === 'on',
  }
}
