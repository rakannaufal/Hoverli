import { readFileSync, lstatSync } from 'node:fs'
import { z } from 'astro/zod'
import pg from 'pg'
import { databaseOptions } from '../src/server/local.mjs'

const amount = z.int().positive().max(1_000_000_000)
const ref = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]{2,119}$/)
const instant = z.iso.datetime({ offset: true })
const entry = z.strictObject({
  ref,
  at: instant,
  order: z.uuid(),
  payment: ref,
  amount,
  kind: z.enum(['payment', 'fee', 'tax', 'refund', 'refund_failed', 'chargeback', 'payout']),
  refund: z.uuid().optional(),
  bank: ref.optional(),
})
const statement = z
  .strictObject({
    provider: z.enum(['doku-test', 'doku-live']),
    currency: z.literal('IDR'),
    from: instant,
    to: instant,
    opening: z.int().min(-1e12).max(1e12),
    closing: z.int().min(-1e12).max(1e12),
    events: z.array(entry).max(10000),
    bank: z.array(z.strictObject({ ref, amount, at: instant })).max(10000),
  })
  .refine(
    (s) =>
      Date.parse(s.to) > Date.parse(s.from) && Date.parse(s.to) - Date.parse(s.from) <= 31 * 86400000,
  )

// The source is a private, normalized provider statement plus independent bank credits.
// Never alter invoices, refund decisions or access based on an imported file.
export function compareStatement(input, orders, refunds) {
  const s = statement.parse(input)
  const issues = new Set()
  const receipts = new Map(orders.map((o) => [o.order_id, o]))
  const approvals = new Map(refunds.map((r) => [r.id, r]))
  const references = new Set(),
    paid = new Set(),
    settled = new Set(),
    transfers = new Map()
  const total = {
    payment: 0,
    fee: 0,
    tax: 0,
    refund: 0,
    refund_failed: 0,
    chargeback: 0,
    payout: 0,
    bank: 0,
  }
  const inPeriod = (at) => Date.parse(at) >= Date.parse(s.from) && Date.parse(at) < Date.parse(s.to)
  for (const e of s.events) {
    if (references.has(e.ref) || !inPeriod(e.at)) throw Error('Duplicate reference or invalid date')
    references.add(e.ref)
    const o = receipts.get(e.order)
    if (
      !o ||
      o.provider !== s.provider ||
      o.status !== 'paid' ||
      e.payment !== o.payment_id ||
      e.amount > o.amount
    )
      throw Error('Payment mismatch')
    if (e.kind === 'payment') {
      if (e.amount !== o.amount || paid.has(e.order)) throw Error('Duplicate or incorrect gross amount')
      paid.add(e.order)
    }
    if (e.kind === 'refund' || e.kind === 'refund_failed') {
      const a = approvals.get(e.refund)
      if (
        !a ||
        a.order_id !== e.order ||
        a.status !== 'approved' ||
        a.amount !== e.amount ||
        Date.parse(e.at) < +new Date(a.decided_at) ||
        settled.has(e.refund)
      )
        throw Error('Unmatched or duplicate refund')
      if (e.kind === 'refund') settled.add(e.refund)
      else issues.add('failed-refund')
    } else if (e.refund) throw Error('Unexpected refund')
    if (e.kind === 'payout') {
      if (!e.bank) throw Error('Bank reference required')
      transfers.set(e.bank, (transfers.get(e.bank) || 0) + e.amount)
      if (!o.settlement_id || o.settlement_id !== e.ref) issues.add('settlement-reference')
    } else if (e.bank) throw Error('Unexpected bank reference')
    total[e.kind] += e.amount
  }
  const bankRefs = new Set()
  for (const b of s.bank) {
    if (bankRefs.has(b.ref) || !inPeriod(b.at)) throw Error('Duplicate bank credit or invalid date')
    bankRefs.add(b.ref)
    if (transfers.get(b.ref) !== b.amount) issues.add('bank-credit')
    transfers.delete(b.ref)
    total.bank += b.amount
  }
  if (transfers.size) issues.add('missing-bank-credit')
  for (const o of orders)
    if (
      o.provider === s.provider &&
      o.status === 'paid' &&
      inPeriod(o.completed_at) &&
      !paid.has(o.order_id)
    )
      issues.add('missing-payment')
  const reserved = refunds
    .filter((r) => r.status === 'approved' && inPeriod(r.decided_at) && !settled.has(r.id))
    .reduce((n, r) => n + r.amount, 0)
  if (reserved) issues.add('unmatched-approval')
  const net = total.payment - total.fee - total.tax - total.refund - total.chargeback
  const difference = s.opening + net - total.payout - s.closing
  if (difference) issues.add('closing-balance')
  return {
    provider: s.provider,
    from: s.from,
    to: s.to,
    currency: s.currency,
    ...total,
    net,
    reserved,
    difference,
    issues: [...issues].sort(),
  }
}

async function main() {
  const file = process.argv[2]
  const stats = lstatSync(file)
  if (!stats.isFile() || stats.size > 8_000_000 || stats.mode & 0o077 || stats.uid !== process.getuid())
    throw Error('private file required')
  const input = statement.parse(JSON.parse(readFileSync(file, 'utf8')))
  const cfg = databaseOptions(process.env.GUIDE_REPORT_DATABASE_URL || '')
  if (!cfg.ssl || process.env.DATABASE_URL || process.env.DATABASE_MIGRATION_URL)
    throw Error('reporting role only')
  const db = new pg.Client({ ...cfg, connectionTimeoutMillis: 5000, statement_timeout: 8000 })
  await db.connect()
  try {
    await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
    if (
      !(await db.query("SELECT 1 WHERE current_user='hoverli_report' AND session_user=current_user"))
        .rowCount
    )
      throw Error('reporting role only')
    const args = [input.provider, input.from, input.to, input.events.map((e) => e.order)]
    const orders = await db.query(
      `SELECT c.order_id,c.payment_id,c.settlement_id,c.status,c.completed_at,s.amount,s.provider
      FROM cycles c JOIN subscriptions s ON s.id=c.subscription_id WHERE s.provider=$1
      AND ((c.completed_at >= $2 AND c.completed_at < $3) OR c.order_id=ANY($4::uuid[])) LIMIT 20001`,
      args,
    )
    const refunds = await db.query(
      `SELECT r.id,r.order_id,r.status,r.amount,r.decided_at FROM refund_requests r
      JOIN cycles c ON c.order_id=r.order_id JOIN subscriptions s ON s.id=c.subscription_id WHERE s.provider=$1
      AND ((r.decided_at >= $2 AND r.decided_at < $3) OR r.order_id=ANY($4::uuid[])) LIMIT 20001`,
      args,
    )
    if (orders.rowCount > 20000 || refunds.rowCount > 20000) throw Error('narrow date range')
    await db.query('COMMIT')
    const report = compareStatement(input, orders.rows, refunds.rows)
    console.log(JSON.stringify(report))
    if (report.issues.length) process.exitCode = 2
  } finally {
    await db.end()
  }
}
if (import.meta.main)
  await main().catch(() => {
    console.error('Statement rejected. Verify private file, dates, role, references and amounts.')
    process.exitCode = 1
  })
