import { z } from 'astro/zod'
import { ensure, Problem } from './core'
import { origin, production } from './local.mjs'
import { routes } from '../lib/shared'

export const channel = () =>
  !production ? 'local' : process.env.XENDIT_MODE === 'test' ? 'xendit-test' : 'xendit-live'

function settings() {
  const {
    XENDIT_MODE: mode,
    XENDIT_SECRET_KEY: key,
    XENDIT_BUSINESS_ID: business,
    XENDIT_CALLBACK_TOKEN: callback,
  } = process.env
  ensure(
    production &&
      origin.startsWith('https://') &&
      (mode === 'test' || mode === 'live') &&
      key?.startsWith(mode === 'test' ? 'xnd_development_' : 'xnd_production_') &&
      business &&
      /^[a-f0-9]{24}$/.test(business) &&
      callback &&
      callback.length >= 24,
    503,
    'paused',
  )
  return { key, business, mode }
}

export function paymentMode() {
  if (process.env.GUIDE_ORDERS !== 'on') return 'off'
  try {
    return settings().mode
  } catch {
    return 'off'
  }
}

const sessionId = z.string().regex(/^ps-[a-f0-9]{24}$/)
const paymentId = z.string().regex(/^py-[a-zA-Z0-9-]{8,100}$/)
const identity = z.object({
  payment_session_id: sessionId,
  reference_id: z.uuid(),
  session_type: z.literal('PAY'),
  mode: z.literal('PAYMENT_LINK'),
  payment_id: paymentId.nullish(),
  amount: z.int().positive().optional(),
  currency: z.literal('IDR').optional(),
  country: z.literal('ID').optional(),
  business_id: z.string().optional(),
  status: z.enum(['ACTIVE', 'COMPLETED', 'CANCELED', 'EXPIRED']),
})
export function notification(input: unknown) {
  const event = z
    .object({
      event: z.enum(['payment_session.completed', 'payment_session.expired']),
      business_id: z.literal(settings().business),
      created: z.iso.datetime({ offset: true }),
      data: identity,
    })
    .parse(input)
  ensure(!event.data.business_id || event.data.business_id === event.business_id)
  ensure(
    event.event === 'payment_session.completed'
      ? event.data.status === 'COMPLETED' && event.data.payment_id
      : event.data.status === 'EXPIRED' && !event.data.payment_id,
  )
  return event.data
}

const response = identity.extend({
  business_id: z.string(),
  currency: z.literal('IDR'),
  country: z.literal('ID'),
  amount: z.int().positive(),
  metadata: z.object({ order_binding: z.string(), months: z.string() }),
  updated: z.iso.datetime({ offset: true }),
  expires_at: z.iso.datetime({ offset: true }),
  payment_link_url: z.string().max(1024).nullish(),
  recurring_plan_id: z.null().optional(),
  payment_token_id: z.null().optional(),
  capture_method: z.literal('AUTOMATIC').optional(),
  allow_save_payment_method: z.literal('DISABLED').optional(),
})
export type Session = z.infer<typeof response>
export type Order = {
  order_id: string
  owner_id: string
  amount: number
  months: number
  expires_at: Date
  request_hash: string
  language: 'id' | 'en'
  provider_session_id: string | null
}

export function checkSession(raw: unknown, order: Order, business: string, mode: string) {
  const result = response.safeParse(raw)
  ensure(result.success, 502, 'billing')
  const s = result.data
  ensure(
    s.business_id === business &&
      s.reference_id === order.order_id &&
      (!order.provider_session_id || s.payment_session_id === order.provider_session_id) &&
      s.amount === order.amount &&
      s.metadata.months === String(order.months) &&
      s.metadata.order_binding === order.request_hash &&
      Math.abs(+new Date(s.expires_at) - +order.expires_at) < 1000 &&
      (s.status === 'COMPLETED' ? !!s.payment_id : !s.payment_id),
    409,
    'billing',
  )
  if (s.status === 'ACTIVE') {
    ensure(s.payment_link_url && URL.canParse(s.payment_link_url), 502, 'billing')
    const link = new URL(s.payment_link_url)
    const hosts =
      mode === 'live' ? ['checkout.xendit.co', 'xen.to'] : ['checkout-staging.xendit.co', 'dev.xen.to']
    ensure(
      link.protocol === 'https:' &&
        !link.username &&
        !link.password &&
        hosts.includes(link.host) &&
        (link.host.endsWith('xen.to')
          ? /^\/[a-zA-Z0-9_-]+$/.test(link.pathname)
          : link.pathname === '/sessions/' + s.payment_session_id),
      502,
      'billing',
    )
  }
  return s
}

// Session creation has no documented retry key. Only a newly committed claim may POST it.
export async function providerSession(order: Order, action: 'create' | 'get' | 'cancel') {
  const { key, business, mode } = settings()
  let path = '/sessions'
  let body: string | undefined
  if (action === 'create') {
    ensure(!order.provider_session_id && paymentMode() !== 'off', 503, 'paused')
    const redirect = new URL(routes(order.language).status, origin)
    redirect.searchParams.set('order', order.order_id)
    body = JSON.stringify({
      reference_id: order.order_id,
      session_type: 'PAY',
      mode: 'PAYMENT_LINK',
      allow_save_payment_method: 'DISABLED',
      capture_method: 'AUTOMATIC',
      country: 'ID',
      currency: 'IDR',
      amount: order.amount,
      locale: order.language,
      metadata: { order_binding: order.request_hash, months: String(order.months) },
      description:
        'Hoverli Pro · ' +
        order.months +
        (order.language === 'id' ? ' bulan' : order.months === 1 ? ' month' : ' months'),
      expires_at: order.expires_at.toISOString(),
      success_return_url: redirect.href,
      cancel_return_url: redirect.href,
    })
  } else {
    path += '/' + sessionId.parse(order.provider_session_id) + (action === 'cancel' ? '/cancel' : '')
  }
  try {
    const res = await fetch('https://api.xendit.co' + path, {
      method: action === 'get' ? 'GET' : 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
      headers: {
        Authorization: 'Basic ' + Buffer.from(key + ':').toString('base64'),
        'Content-Type': 'application/json',
      },
      body,
    })
    if (!res.ok || !res.body) {
      await res.body?.cancel()
      throw new Problem(502, 'offline')
    }
    const chunks: Uint8Array[] = []
    let size = 0
    for await (const chunk of res.body) {
      size += chunk.length
      ensure(size <= 65536, 502, 'offline')
      chunks.push(chunk)
    }
    return checkSession(JSON.parse(Buffer.concat(chunks).toString('utf8')), order, business, mode)
  } catch (error) {
    if (error instanceof Problem) throw error
    throw new Problem(502, 'offline')
  }
}
