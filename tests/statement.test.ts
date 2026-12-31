import { randomUUID } from 'node:crypto'
import { expect, it } from 'vitest'
import { compareStatement } from '../scripts/statement.mjs'

const order = randomUUID(),
  refund = randomUUID(),
  payment = 'doku_' + order
const at = '2026-12-10T01:00:00Z',
  provider = 'doku-test'
const orders = [
  {
    order_id: order,
    payment_id: payment,
    settlement_id: 'out',
    status: 'paid',
    amount: 29000,
    completed_at: at,
    provider,
  },
]
const approvals = [{ id: refund, order_id: order, status: 'approved', amount: 10000, decided_at: at }]
const event = { order, payment, at }
const statement = {
  from: '2026-12-01T00:00:00Z',
  to: '2027-01-01T00:00:00Z',
  currency: 'IDR',
  provider,
  opening: 0,
  closing: 0,
  events: [
    { ...event, ref: 'gross', kind: 'payment', amount: 29000 },
    { ...event, ref: 'fee', kind: 'fee', amount: 4000 },
    { ...event, ref: 'partial', kind: 'refund', refund, amount: 10000 },
    { ...event, ref: 'out', kind: 'payout', bank: 'bank', amount: 15000 },
  ],
  bank: [{ ref: 'bank', amount: 15000, at }],
}
const compare = (patch: object = {}) => compareStatement({ ...statement, ...patch }, orders, approvals)
it('reconciles partial refunds, fees and bank receipts, including later periods', () => {
  expect(compare()).toMatchObject({ net: 15000, bank: 15000, difference: 0, issues: [] })
  expect(compare({ bank: [] }).issues).toContain('missing-bank-credit')
  expect(compare({ closing: 1 }).difference).toBe(-1)
  const later = '2027-01-02T00:00:00Z'
  expect(
    compare({
      opening: 15000,
      from: statement.to,
      to: '2027-01-04T00:00:00Z',
      events: [{ ...statement.events[3], at: later }],
      bank: [{ ref: 'bank', amount: 15000, at: later }],
    }),
  ).toMatchObject({ net: 0, issues: [] })
})
it('keeps failed refunds separate and never counts the same payment or refund twice', () => {
  const events = statement.events
  expect(
    compare({ events: events.map((e) => (e.kind === 'refund' ? { ...e, kind: 'refund_failed' } : e)) }),
  ).toMatchObject({ refund: 0, refund_failed: 10000, reserved: 10000, difference: 10000 })
  for (const e of [events[0], events[2]])
    expect(() => compare({ events: [...events, { ...e, ref: 'extra' }] })).toThrow()
  for (const patch of [
    { provider: 'doku-live' },
    { currency: 'USD' },
    { events: [...events, events[1]] },
    { events: [{ ...events[1], at: statement.to }] },
  ])
    expect(() => compare(patch)).toThrow()
  expect(() => compareStatement(statement, orders, [{ ...approvals[0], status: 'requested' }])).toThrow()
})
it('reports full refunds without creating payouts', () => {
  const full = { ...statement.events[2], amount: 29000 }
  expect(
    compareStatement({ ...statement, events: [statement.events[0], full], bank: [] }, orders, [
      { ...approvals[0], amount: 29000 },
    ]),
  ).toMatchObject({ net: 0, refund: 29000, payout: 0, issues: [] })
})
