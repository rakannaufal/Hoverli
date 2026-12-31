import { proEnabled } from '../../lib/features.mjs'
import type { APIRoute } from 'astro'
import { request as http } from 'node:http'
import { z } from 'astro/zod'
import {
  boundedJSON,
  digest,
  ensure,
  limit,
  privateHeaders,
  Problem,
  verifyToken,
} from '../../server/core'
import { origin, production, sandbox, staffSocket } from '../../server/local.mjs'
import { channel } from '../../server/gateway'

export const prerender = false
const secret = z.string().regex(/^[A-Za-z0-9_-]{43}$/)
const hash = z.string().regex(/^[a-f0-9]{64}$/)
const clean = z.string().refine((s) => s.isWellFormed() && !/[\p{Cc}\p{Cf}]/u.test(s))
const identity = z.object({
  principal: z.string().min(1).max(63),
  duty: z.enum(['access', 'finance', 'support', 'editor', 'reviewer', 'auditor', 'owner']),
  scope: z.enum(['release', 'finance']).nullable(),
  expires: z.iso.datetime({ offset: true }),
  since: z.iso.datetime({ offset: true }),
})
const input = z.union([
  z.strictObject({ action: z.literal('login'), code: secret }),
  z.strictObject({ action: z.enum(['session', 'logout']) }),
  z
    .strictObject({
      action: z.literal('customers'),
      target: z.union([z.uuid(), z.literal('')]).default(''),
      decision: clean.max(264).default('all:'),
      binding: hash,
    })
    .transform((data) => ({ ...data, evidence: undefined })),
  z
    .strictObject({
      action: z.literal('customer'),
      target: z.uuid(),
      binding: hash,
    })
    .transform((data) => ({ ...data, decision: '', evidence: undefined })),
  z.strictObject({
    action: z.enum(['customer-signout', 'customer-suspend', 'customer-resume']),
    target: z.uuid(),
    decision: z.string().regex(/^(0|[1-9][0-9]{0,9}):(request|security|policy|resolved)$/),
    evidence: hash,
    binding: hash,
  }),
  z.strictObject({
    action: z.enum([
      'vouchers',
      'credit-list',
      'credit-check',
      'credit-propose',
      'credit-approve',
      'credit-decline',
      'voucher-create',
      'voucher-approve',
      'voucher-reject',
      'voucher-pause',
      'voucher-resume',
      'business',
      'access-summary',
      'catalog-checks',
      'finance-work',
      'escalate',
      'escalations',
      'resolve-escalation',
      'tickets',
      'support-report',
      'tickets-closed',
      'ticket',
      'claim',
      'close',
      'reopen',
      'staff',
      'audit',
      'pending',
      'reviews',
      'unsettled',
      'finance-report',
      'finance-export',
      'refund-list',
      'refund-propose',
      'refund-approve',
      'refund-reject',
      'grant',
      'revoke',
      'approve',
      'decline',
      'review',
      'settlement',
      'release',
    ]),
    target: clean.max(80).default(''),
    decision: clean.max(128).default(''),
    evidence: hash.optional(),
    binding: hash,
  }),
])
const proofRequired = new Set([
  'refund-propose',
  'refund-approve',
  'refund-reject',
  'grant',
  'revoke',
  'approve',
  'decline',
  'review',
  'settlement',
  'release',
])

// A fixed, private socket. No database credentials, identities or destination supplied by the browser.
function operate(payload: object) {
  return new Promise<unknown>((accept, reject) => {
    const req = http(
      {
        socketPath: staffSocket,
        agent: false,
        method: 'POST',
        path: '/operate',
        headers: { 'content-type': 'application/json' },
        signal: AbortSignal.timeout(sandbox ? 10000 : 95000),
      },
      (res) => {
        const status = res.statusCode ?? 503
        res.on('error', reject)
        if (status !== 200) {
          res.destroy()
          reject(new Problem([400, 401, 403, 409, 429].includes(status) ? status : 503, 'staff'))
          return
        }
        const chunks: Buffer[] = []
        let size = 0
        res.on('data', (chunk: Buffer) => {
          size += chunk.length
          if (size > 512 * 1024) {
            reject(new Error('size'))
            res.destroy()
          } else chunks.push(chunk)
        })
        res.on('end', () => {
          try {
            accept(JSON.parse(Buffer.concat(chunks).toString('utf8')))
          } catch {
            reject(new Error('broker'))
          }
        })
      },
    )
    req.on('error', reject)
    req.end(JSON.stringify(payload))
  })
}

export const ALL: APIRoute = async ({ request, clientAddress, cookies }) => {
  const headers = privateHeaders()
  const send = (body: unknown, status = 200) => Response.json(body, { headers, status })
  const cookie = sandbox ? 'guide_staff_local' : '__Host-guide_staff'
  function setCookie(value: string) {
    headers.set(
      'Set-Cookie',
      cookie +
        '=' +
        value +
        '; HttpOnly; SameSite=Strict; Max-Age=' +
        (value ? 900 : 0) +
        (sandbox ? '; Path=/api/staff' : '; Path=/; Secure'),
    )
  }
  try {
    const mode = process.env.GUIDE_STAFF_PORTAL
    ensure(
      (sandbox && mode === 'sandbox') ||
        (production &&
          mode === 'on' &&
          ['accounts', 'manual-test', 'manual-live'].includes(process.env.GUIDE_RELEASE ?? '')),
      503,
    )
    ensure(request.method === 'POST', 405)
    const site = request.headers.get('sec-fetch-site')
    ensure(
      new URL(request.url).origin === origin &&
        request.headers.get('host') === new URL(origin).host &&
        request.headers.get('origin') === origin &&
        request.headers.get('x-guide') === '1' &&
        (!site || site === 'same-origin'),
      403,
    )
    const parsed = input.safeParse(await boundedJSON(request, 2048))
    ensure(parsed.success)
    const data = parsed.data
    const token = cookies.get(cookie)?.value
    const modeInfo = sandbox ? 'sandbox' : 'production'
    if (data.action === 'login') {
      await limit('staff-login', clientAddress, sandbox ? 60 : 12)
      const response = z
        .object({ token: secret, identity, expiresAt: z.int().positive() })
        .parse(await operate(data))
      setCookie(response.token)
      return send({
        identity: response.identity,
        binding: digest(response.token),
        mode: modeInfo,
        expiresAt: response.expiresAt,
      })
    }
    ensure(token && secret.safeParse(token).success, 401)
    await limit('staff-origin', clientAddress, 300)
    if (data.action === 'logout') {
      setCookie('')
      await operate({ action: 'logout', token })
      return send({ ok: true })
    }
    await limit('staff', token, 90)
    const binding = digest(token)
    const currentSession = async () =>
      z
        .object({ identity, expiresAt: z.int().positive() })
        .parse(await operate({ action: 'session', token }))
    if (data.action === 'session') return send({ ...(await currentSession()), binding, mode: modeInfo })
    ensure('binding' in data && verifyToken(data.binding, binding), 401)
    // Pending decisions share one endpoint across release, access and finance reviewers.
    if (
      !proEnabled &&
      ['approve', 'decline', 'pending', 'escalations', 'resolve-escalation'].includes(data.action)
    ) {
      const { identity: actor } = await currentSession()
      ensure(actor.scope !== 'finance' && actor.duty !== 'finance', 404)
    }
    const { action, target } = data
    if (!proEnabled)
      ensure(
        !/^(credit-|voucher|finance-|refund-)/.test(action) &&
          !['business', 'reviews', 'unsettled', 'review', 'settlement'].includes(action),
        404,
      )
    if (!proEnabled && action === 'escalate') ensure(data.decision !== 'finance', 404)
    let decision = data.decision
    if (action.startsWith('credit-')) {
      ensure(!decision && (action === 'credit-list' ? !target : z.uuid().safeParse(target).success))
    } else if (action === 'vouchers' || action.startsWith('voucher-')) {
      const valid = /^[A-Z0-9][A-Z0-9-]{3,23}$/.test(target)
      if (action === 'vouchers') ensure((!target || valid) && /^\d{1,5}$/.test(decision))
      else if (action === 'voucher-create')
        ensure(
          valid &&
            /^(fixed|percent)\|[1-9]\d{0,5}\|(0|1|6|12)\|[1-9]\d{0,5}\|\d{10}\|\d{10}$/.test(decision),
        )
      else ensure(z.uuid().safeParse(target).success && !decision)
      decision = channel() + (decision ? '|' + decision : '')
    } else if (action === 'business') {
      ensure(['7', '30', '90'].includes(target) && !decision)
      decision = channel()
    } else if (action === 'finance-work') {
      ensure(
        ['refund', 'unsettled', 'review'].includes(target) &&
          /^(all|local|(?:xendit|doku)-(?:live|test))\|[0-9T:+.Z-]{20,36}\|\d{1,5}$/.test(decision),
      )
    } else if (action === 'customers') {
      const parts = /^(all|free|pro|expired|suspended):(.*)$/.exec(decision)
      ensure(parts && (proEnabled || ['all', 'suspended'].includes(parts[1] || '')))
      const query = (parts[2] ?? '').trim()
      ensure(query.includes('@') ? query.length <= 254 : query.length <= 80)
      // Never forward a customer's full address to the staff proof service.
      const term = query.includes('@') ? 'mail:' + digest(query.toLowerCase()) : query
      decision = channel() + ':' + parts[1] + ':' + term
    } else if (action === 'customer') decision = channel() + ':all:'
    ensure(!proofRequired.has(action) || data.evidence)
    const evidence =
      data.evidence ?? digest(JSON.stringify([headers.get('X-Request-ID'), action, target, decision]))
    const response = await operate({
      action,
      target,
      decision,
      evidence,
      token,
    })
    ensure(response && typeof response === 'object' && 'result' in response, 503)
    return send({ result: response.result })
  } catch (error) {
    const status = error instanceof Problem ? error.status : 503
    if (status === 429) headers.set('Retry-After', '60')
    return send({ error: 'staff' }, status)
  }
}
