import { z } from 'astro/zod'
import { type DB, ensure, Problem } from './core'
import { channel } from './gateway'

const request = z.strictObject({
  requestKey: z.uuid(),
  orderId: z.uuid(),
  amount: z.int().positive().max(2147483647),
  reason: z.enum(['duplicate', 'mistake', 'service', 'other']),
})

// The caller holds the owner's transaction lock. The database also serializes by order
// against independent staff decisions and enforces the remaining balance on INSERT.
export async function refunds(db: DB, owner: string, input?: unknown) {
  const provider = channel()
  if (input !== undefined) {
    const { orderId, requestKey, amount, reason } = request.parse(input)
    const order = await db.query(
      `SELECT c.status FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
       WHERE c.order_id=$1 AND c.owner_id=$2 AND s.provider=$3 FOR UPDATE OF c`,
      [orderId, owner, provider],
    )
    ensure(order.rowCount, 404, 'missing')
    ensure(order.rows[0].status === 'paid', 409, 'billing')
    const previous = await db.query<{ matches: boolean }>(
      `SELECT f.order_id=$3 AND f.amount=$4 AND f.reason=$5 AS matches
       FROM refund_requests f JOIN cycles c ON c.order_id=f.order_id
       WHERE c.owner_id=$1 AND f.request_key=$2`,
      [owner, requestKey, orderId, amount, reason],
    )
    if (previous.rowCount) ensure(previous.rows[0]?.matches, 409, 'billing')
    else {
      try {
        await db.query(
          'INSERT INTO refund_requests(order_id,request_key,amount,reason) VALUES($1,$2,$3,$4)',
          [orderId, requestKey, amount, reason],
        )
      } catch (error) {
        if (error instanceof Error && 'code' in error && ['P1201', '23505'].includes(String(error.code)))
          throw new Problem(409, 'billing')
        throw error
      }
    }
  }

  // One snapshot for the balance and history. Do not expose internal evidence or operator IDs.
  const result = await db.query(
    `SELECT
       (SELECT coalesce(jsonb_agg(o),'[]') FROM (
         SELECT c.order_id AS "orderId",s.amount,c.completed_at AS "paidAt",
           s.amount-f.reserved AS remaining,
           (f.pending OR EXISTS (SELECT FROM payment_reviews v WHERE v.subscription_id=c.subscription_id
             AND (v.order_id=c.order_id OR v.order_id IS NULL) AND v.resolved_at IS NULL)) AS blocked
         FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id
         CROSS JOIN LATERAL (
           SELECT coalesce(sum(amount),0) AS reserved,count(*) FILTER (WHERE status<>'approved')>0 AS pending
           FROM refund_requests WHERE order_id=c.order_id AND status<>'rejected'
         ) f
         WHERE c.owner_id=$1 AND s.provider=$2 AND c.status='paid'
           AND c.payment_id IS NOT NULL AND c.completed_at IS NOT NULL
         ORDER BY c.opened_at DESC,c.order_id LIMIT 24
       ) o) AS orders,
       (SELECT coalesce(jsonb_agg(h),'[]') FROM (
         SELECT f.id,f.order_id AS "orderId",f.amount,f.reason,f.status,f.created_at AS "createdAt",
           f.decided_at AS "decidedAt",f.rejection
         FROM refund_requests f JOIN cycles c ON c.order_id=f.order_id
         JOIN subscriptions s ON s.id=c.subscription_id
         WHERE c.owner_id=$1 AND s.provider=$2 ORDER BY f.created_at DESC,f.id LIMIT 50
       ) h) AS requests`,
    [owner, provider],
  )
  return result.rows[0]
}
