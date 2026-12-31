import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { verifySettlement } from '../scripts/check-xendit.mjs'
import { checkSession, notification, paymentMode, providerSession } from '../src/server/xendit'

vi.mock('../src/server/local.mjs', () => ({
  origin: 'https://hoverli.example.org',
  production: true,
}))

const business = 'a'.repeat(24)
const order = {
  order_id: crypto.randomUUID(),
  owner_id: crypto.randomUUID(),
  amount: 372000,
  expires_at: new Date(Date.now() + 1800000),
  request_hash: 'a'.repeat(64),
  months: 6,
  language: 'id' as const,
  provider_session_id: null,
}
const session = {
  business_id: business,
  amount: order.amount,
  country: 'ID',
  currency: 'IDR',
  session_type: 'PAY',
  mode: 'PAYMENT_LINK',
  status: 'ACTIVE',
  reference_id: order.order_id,
  payment_session_id: 'ps-' + 'b'.repeat(24),
  payment_link_url: 'https://dev.xen.to/abc',
  updated: new Date().toISOString(),
  expires_at: order.expires_at.toISOString(),
  metadata: { order_binding: order.request_hash, months: '6' },
}
const completed = { ...session, status: 'COMPLETED', payment_id: 'py-' + crypto.randomUUID() }
const event = {
  business_id: business,
  event: 'payment_session.completed',
  created: session.updated,
  data: completed,
}
const mockFetch = vi.fn()
beforeEach(() => {
  vi.stubGlobal('fetch', mockFetch)
  vi.stubEnv('GUIDE_ORDERS', 'on')
  vi.stubEnv('XENDIT_MODE', 'test')
  vi.stubEnv('XENDIT_SECRET_KEY', 'xnd_development_' + 'x'.repeat(32))
  vi.stubEnv('XENDIT_CALLBACK_TOKEN', 'x'.repeat(32))
  vi.stubEnv('XENDIT_BUSINESS_ID', business)
})
afterEach(() => {
  mockFetch.mockReset()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

test('a one-time hosted order binds the signed quote without disclosing the account', async () => {
  mockFetch.mockResolvedValueOnce(Response.json(session))
  expect((await providerSession(order, 'create')).status).toBe('ACTIVE')
  const [url, options] = mockFetch.mock.calls[0] ?? []
  expect(url).toBe('https://api.xendit.co/sessions')
  expect(options.redirect).toBe('error')
  const body = JSON.parse(options.body)
  expect(body).toMatchObject({
    amount: order.amount,
    currency: 'IDR',
    session_type: 'PAY',
    mode: 'PAYMENT_LINK',
    allow_save_payment_method: 'DISABLED',
    reference_id: order.order_id,
    metadata: session.metadata,
  })
  expect(options.body).not.toContain(order.owner_id)
  expect(body.success_return_url).toBe(body.cancel_return_url)
  expect(body.success_return_url).toBe(
    'https://hoverli.example.org/id/pembayaran/status?order=' + order.order_id,
  )
})
test('a missing callback token, wrong environment, or paused sales disable creation', async () => {
  expect(paymentMode()).toBe('test')
  vi.stubEnv('GUIDE_ORDERS', 'off')
  await expect(providerSession(order, 'create')).rejects.toThrow('paused')
  vi.stubEnv('GUIDE_ORDERS', 'on')
  vi.stubEnv('XENDIT_MODE', 'live')
  expect(paymentMode()).toBe('off')
  vi.stubEnv('XENDIT_MODE', 'test')
  vi.stubEnv('XENDIT_CALLBACK_TOKEN', '')
  expect(paymentMode()).toBe('off')
  expect(mockFetch).not.toHaveBeenCalled()
})
test('paused sales still reconcile and cancel existing sessions', async () => {
  vi.stubEnv('GUIDE_ORDERS', 'off')
  const known = { ...order, provider_session_id: session.payment_session_id }
  mockFetch.mockResolvedValueOnce(Response.json(completed))
  expect((await providerSession(known, 'get')).payment_id).toBe(completed.payment_id)
  mockFetch.mockResolvedValueOnce(Response.json({ ...session, status: 'CANCELED' }))
  expect((await providerSession(known, 'cancel')).status).toBe('CANCELED')
  expect(mockFetch.mock.calls.map(([url, options]) => [url, options.method])).toEqual([
    ['https://api.xendit.co/sessions/' + session.payment_session_id, 'GET'],
    ['https://api.xendit.co/sessions/' + session.payment_session_id + '/cancel', 'POST'],
  ])
})
test('ambiguous creation failures are never retried', async () => {
  mockFetch.mockRejectedValueOnce(new Error('timeout'))
  await expect(providerSession(order, 'create')).rejects.toThrow('offline')
  expect(mockFetch).toHaveBeenCalledTimes(1)
})
test('callback requires the merchant, session type, event and captured payment', () => {
  expect(notification(event).reference_id).toBe(order.order_id)
  for (const invalid of [
    { business_id: 'other' },
    { event: 'payment_session.expired' },
    { data: session },
    { data: { ...completed, payment_id: null } },
    { data: { ...completed, currency: 'USD' } },
    { data: { ...completed, business_id: 'other' } },
    { data: { ...completed, session_type: 'SUBSCRIPTION' } },
  ])
    expect(() => notification({ ...event, ...invalid })).toThrow()
})
test('provider response cannot substitute another order, currency, amount, identity, mandate, or URL', () => {
  for (const invalid of [
    { reference_id: crypto.randomUUID() },
    { business_id: 'other' },
    { country: 'PH' },
    { currency: 'USD' },
    { amount: 10 },
    { metadata: { ...session.metadata, months: '1' } },
    { metadata: { ...session.metadata, order_binding: 'other' } },
    { status: 'COMPLETED' },
    { payment_token_id: 'token' },
    { capture_method: 'MANUAL' },
    { allow_save_payment_method: 'OPTIONAL' },
    { recurring_plan_id: 'plan' },
    { expires_at: new Date(0).toISOString() },
    { payment_link_url: 'https://dev.xen.to.evil.example/pay' },
    { payment_link_url: 'https://dev.xen.to@evil.example/pay' },
    { payment_link_url: 'https://xen.to/pay' },
    { payment_link_url: 'javascript:alert(1)' },
  ])
    expect(() => checkSession({ ...session, ...invalid }, order, business, 'test')).toThrow()
})
test('settlement requires one matching incoming payment in the official report', () => {
  const row = {
    id: 'txn_' + crypto.randomUUID(),
    product_id: completed.payment_id,
    business_id: business,
    reference_id: order.order_id,
    type: 'PAYMENT',
    status: 'SUCCESS',
    cashflow: 'MONEY_IN',
    settlement_status: 'SETTLED',
    currency: 'IDR',
    amount: order.amount,
  }
  const paid = { ...order, payment_id: completed.payment_id }
  const report = { has_more: false, data: [row] }
  expect(verifySettlement(report, paid, business)).toBe(row.id)
  for (const invalid of [
    { amount: 1 },
    { currency: 'USD' },
    { product_id: 'other' },
    { reference_id: 'other' },
    { settlement_status: 'PENDING' },
    { status: 'REVERSED' },
    { cashflow: 'MONEY_OUT' },
    { business_id: 'other' },
  ])
    expect(() =>
      verifySettlement({ ...report, data: [{ ...row, ...invalid }] }, paid, business),
    ).toThrow()
  expect(() => verifySettlement({ ...report, data: [row, row] }, paid, business)).toThrow()
})
