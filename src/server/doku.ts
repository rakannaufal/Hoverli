import { createHash, createHmac, randomUUID } from 'node:crypto'
import { z } from 'astro/zod'
import { boundedBody, ensure, Problem, verifyToken } from './core'
import { origin, production } from './local.mjs'
import { routes } from '../lib/shared'
import type { Order } from './xendit'

export const webhookPath = '/api/webhooks/doku'
// Extend only after checkout, notification and recovery are verified for a channel.
const mandiriVA = 'VIRTUAL_ACCOUNT_BANK_MANDIRI'
export const usesDoku = () => !!process.env.DOKU_MODE
function settings() {
  const { DOKU_CLIENT_ID: id, DOKU_SECRET_KEY: secret, DOKU_MODE: mode } = process.env
  ensure(
    production &&
      !process.env.XENDIT_MODE &&
      origin.startsWith('https://') &&
      (mode === 'test' || mode === 'live') &&
      id &&
      /^(MCH|BRN)-[\w-]{5,80}$/.test(id) &&
      secret &&
      /^[!-~]{16,256}$/.test(secret),
    503,
    'paused',
  )
  return {
    id,
    secret,
    mode,
    api: mode === 'test' ? 'https://api-sandbox.doku.com' : 'https://api.doku.com',
    checkout: mode === 'test' ? 'https://staging.doku.com' : 'https://pay.doku.com',
  }
}
export function dokuMode() {
  if (process.env.GUIDE_ORDERS !== 'on') return 'off'
  try {
    return settings().mode
  } catch {
    return 'off'
  }
}

// Non-SNAP signs the exact bytes sent over the wire. GET requests omit Digest.
export function signature(
  id: string,
  key: string,
  requestId: string,
  timestamp: string,
  target: string,
  bytes?: Uint8Array,
  response = false,
) {
  const parts = [
    'Client-Id:' + id,
    'Request-Id:' + requestId,
    (response ? 'Response' : 'Request') + '-Timestamp:' + timestamp,
    'Request-Target:' + target,
  ]
  if (bytes) parts.push('Digest:' + createHash('sha256').update(bytes).digest('base64'))
  return 'HMACSHA256=' + createHmac('sha256', key).update(parts.join('\n')).digest('base64')
}

// A reversible 25-digit UUID keeps invoice numbers alphanumeric and under 30 characters.
export function invoice(orderId: string) {
  return (
    'HV' +
    BigInt('0x' + z.uuid().parse(orderId).replaceAll('-', ''))
      .toString(36)
      .padStart(25, '0')
      .toUpperCase()
  )
}
function decodeInvoice(value: string) {
  ensure(/^HV[A-Z0-9]{25}$/.test(value))
  let num = 0n
  for (const ch of value.slice(2)) num = num * 36n + BigInt(parseInt(ch, 36))
  const hex = num.toString(16).padStart(32, '0')
  ensure(hex.length === 32)
  return z.uuid().parse(hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5'))
}
const amount = z.union([
  z.int().positive(),
  z
    .string()
    .regex(/^[1-9]\d{0,11}$/)
    .transform(Number),
])
const reference = z.object({ invoice_number: z.string(), amount, currency: z.literal('IDR').optional() })
const report = z.object({
  order: reference.extend({ status: z.string().optional() }),
  channel: z.object({ id: z.string().nullish() }).nullish(),
  transaction: z.object({
    status: z.enum([
      'SUCCESS',
      'PENDING',
      'FAILED',
      'EXPIRED',
      'TIMEOUT',
      'REDIRECT',
      'REFUNDED',
      'CANCELLED',
    ]),
    date: z.iso.datetime({ offset: true }).optional(),
    original_request_id: z
      .string()
      .regex(/^[a-zA-Z0-9_-]{1,100}$/)
      .optional(),
  }),
})
type Report = z.infer<typeof report>
const token = z.string().regex(/^[a-zA-Z0-9_-]{16,256}$/)
const createResult = z.object({
  message: z.tuple([z.literal('SUCCESS')]),
  response: z.object({
    order: reference,
    payment: z.object({
      payment_method_types: z.tuple([z.literal(mandiriVA)]),
      url: z.string().max(512),
      token_id: token,
      expired_date: z.string().regex(/^\d{14}$/),
    }),
  }),
})
export type DokuOrder = Order & { doku_token: string | null; provider_requested_at: Date | null }
export type PaymentResult = {
  payment_session_id: string
  amount: number
  status: 'COMPLETED' | 'EXPIRED' | 'CANCELED' | 'ACTIVE' | 'REFUNDED'
  payment_id?: string | null
  payment_link_url?: string | null
  updated: string
  checkoutToken?: string
  checkoutExpiresAt?: Date
}
function json(bytes: Uint8Array) {
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch {
    throw new Problem(400, 'invalid')
  }
}
function recent(ts: string | null): ts is string {
  return (
    !!ts &&
    /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(ts) &&
    Math.abs(Date.now() - Date.parse(ts)) <= 300000
  )
}
export async function verifiedNotice(request: Request) {
  const { id, secret } = settings()
  const url = new URL(request.url)
  const headers = request.headers
  const rid = headers.get('request-id'),
    stamp = headers.get('request-timestamp')
  ensure(
    request.method === 'POST' &&
      url.pathname === webhookPath &&
      !url.search &&
      headers.get('client-id') === id &&
      rid &&
      /^[a-zA-Z0-9_-]{1,128}$/.test(rid) &&
      recent(stamp),
    401,
    'invalid',
  )
  const bytes = await boundedBody(request, 32768)
  ensure(
    verifyToken(headers.get('signature'), signature(id, secret, rid, stamp, webhookPath, bytes)),
    401,
    'invalid',
  )
  const data = report.parse(json(bytes))
  return { orderId: decodeInvoice(data.order.invoice_number), data }
}

function checkoutUrl(value: string) {
  return settings().checkout + '/checkout-link-v2/' + token.parse(value)
}
function currentCheckoutUrl(order: DokuOrder) {
  return order.doku_token && Date.now() < +order.expires_at ? checkoutUrl(order.doku_token) : null
}
export function fromReport(order: DokuOrder, data: Report): PaymentResult {
  const ref = invoice(order.order_id)
  ensure(
    order.provider_requested_at &&
      data.order.invoice_number === ref &&
      data.order.amount === order.amount &&
      (!order.provider_session_id || order.provider_session_id === ref),
    409,
    'billing',
  )
  const tx = data.transaction
  const common = {
    payment_session_id: ref,
    amount: order.amount,
    updated: tx.date ?? order.provider_requested_at.toISOString(),
  }
  if (tx.status === 'SUCCESS') {
    ensure(data.channel?.id === mandiriVA && tx.date && tx.original_request_id, 409, 'billing')
    return { ...common, status: 'COMPLETED', payment_id: 'doku_' + tx.original_request_id }
  }
  if (tx.status === 'REFUNDED')
    return {
      ...common,
      status: 'REFUNDED',
      payment_id: tx.original_request_id ? 'doku_' + tx.original_request_id : null,
    }
  if (tx.status === 'CANCELLED' || data.order.status === 'ORDER_CANCELLED')
    return { ...common, status: 'CANCELED' }
  // A failed channel attempt can still be retried on the same checkout page.
  if (
    data.order.status === 'ORDER_EXPIRED' ||
    (tx.status === 'EXPIRED' && Date.now() >= +order.expires_at)
  )
    return { ...common, status: 'EXPIRED' }
  return {
    ...common,
    status: 'ACTIVE',
    payment_link_url: currentCheckoutUrl(order),
  }
}
async function call(path: string, rid: string, body?: object) {
  const cfg = settings()
  const stamp = new Date().toISOString().slice(0, 19) + 'Z'
  const raw = body ? Buffer.from(JSON.stringify(body)) : undefined
  try {
    const res = await fetch(cfg.api + path, {
      method: body ? 'POST' : 'GET',
      signal: AbortSignal.timeout(6000),
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        'Client-Id': cfg.id,
        'Request-Id': rid,
        'Request-Timestamp': stamp,
        Signature: signature(cfg.id, cfg.secret, rid, stamp, path, raw),
      },
      body: raw,
    })
    if (!res.ok || !res.body) {
      await res.body?.cancel()
      throw new Problem(502, 'offline')
    }
    const parts: Uint8Array[] = []
    let size = 0
    for await (const part of res.body) {
      size += part.length
      ensure(size <= 65536, 502, 'offline')
      parts.push(part)
    }
    const bytes = Buffer.concat(parts)
    const ts = res.headers.get('response-timestamp')
    ensure(
      recent(ts) &&
        res.headers.get('client-id') === cfg.id &&
        res.headers.get('request-id') === rid &&
        verifyToken(
          res.headers.get('signature'),
          signature(cfg.id, cfg.secret, rid, ts, path, body ? bytes : undefined, true),
        ),
      502,
      'billing',
    )
    return json(bytes)
  } catch (error) {
    if (error instanceof Problem && error.status === 502) throw error
    throw new Problem(502, 'offline')
  }
}
export async function dokuSession(
  order: DokuOrder,
  action: 'create' | 'get' | 'cancel',
): Promise<PaymentResult> {
  const ref = invoice(order.order_id)
  ensure(
    order.provider_requested_at && (!order.provider_session_id || order.provider_session_id === ref),
    409,
    'billing',
  )
  const active = {
    payment_session_id: ref,
    amount: order.amount,
    updated: new Date().toISOString(),
    status: 'ACTIVE' as const,
  }
  if (action === 'create') {
    ensure(!order.provider_session_id && dokuMode() !== 'off', 503, 'paused')
    const back = new URL(routes(order.language).status, origin)
    back.searchParams.set('order', order.order_id)
    const minutes = Math.floor((+order.expires_at - Date.now()) / 60000)
    ensure(minutes > 0 && minutes <= 30, 409, 'billing')
    const raw = await call('/checkout/v1/payment', order.order_id, {
      order: {
        invoice_number: ref,
        amount: order.amount,
        callback_url: back.href,
        callback_url_result: back.href,
        auto_redirect: true,
        line_items: [{ name: 'Hoverli Pro ' + order.months + 'M', quantity: 1, price: order.amount }],
      },
      payment: { payment_due_date: minutes, payment_method_types: [mandiriVA] },
    })
    const result = createResult.safeParse(raw)
    ensure(result.success, 502, 'billing')
    const { order: detail, payment } = result.data.response
    const expiry = Date.parse(
      payment.expired_date.replace(/^(.{4})(..)(..)(..)(..)(..)$/, '$1-$2-$3T$4:$5:$6+07:00'),
    )
    ensure(
      detail.invoice_number === ref &&
        detail.amount === order.amount &&
        payment.url === checkoutUrl(payment.token_id) &&
        expiry > Date.now() &&
        Math.abs(expiry - +order.expires_at) <= 90000,
      502,
      'billing',
    )
    return {
      ...active,
      checkoutToken: payment.token_id,
      checkoutExpiresAt: new Date(expiry),
      payment_link_url: payment.url,
    }
  }
  if (action === 'cancel') {
    ensure(process.env.DOKU_CANCELLATION === 'on' && order.provider_session_id, 409, 'billing')
    await call('/checkout/v3/cancellations', randomUUID(), {
      order: { invoice_number: ref },
      payment: { original_request_id: order.order_id },
      note: 'Cancelled by customer',
    })
    // Acknowledgement alone cannot cancel an order locally. Confirm via status.
  } else if (Date.now() - +order.provider_requested_at < 60000) {
    return { ...active, payment_link_url: currentCheckoutUrl(order) }
  }
  const status = report.safeParse(await call('/orders/v1/status/' + ref, randomUUID()))
  ensure(status.success, 502, 'billing')
  return fromReport(order, status.data)
}
