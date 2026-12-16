import type { APIRoute } from 'astro'
import {
  begin,
  challenge,
  cancelChallenge,
  status,
  navigationCookie,
  checkOwner,
} from '../../server/identity'
import { z } from 'astro/zod'
import { enabled, origin, services } from '../../server/local.mjs'
import { billing, membership, webhook, quote, orders } from '../../server/billing'
import { boards } from '../../server/boards'
import { signals, maxDuration, motionStep, segments } from '../../lib/motion-review'
import {
  boundedJSON,
  privateHeaders,
  ensure,
  Problem,
  limit,
  transaction,
  verifyToken,
} from '../../server/core'
export const prerender = false
export const ALL: APIRoute = async ({ request, params, clientAddress }) => {
  const path = params.path || ''
  const method = request.method,
    headers = privateHeaders()
  const send = (value: unknown, status = 200) => Response.json(value, { status, headers })
  try {
    if (path === 'auth/status' && method === 'GET' && !enabled)
      return send({ mode: 'disabled', signedIn: false })
    ensure(
      enabled &&
        new URL(request.url).origin === origin &&
        request.headers.get('host') === new URL(origin).host,
      503,
      'offline',
    )
    const service = services()
    if (path === 'webhooks/xendit' && method === 'POST') {
      ensure(verifyToken(request.headers.get('x-callback-token'), service.callback), 401, 'invalid')
      await limit('webhook', clientAddress, 100)
      return send(await webhook(await boundedJSON(request, 16384)))
    }
    const read = method === 'GET'
    ensure(read || ['POST', 'PUT', 'DELETE'].includes(method), 405)
    if (!read)
      ensure(
        request.headers.get('origin') === origin && request.headers.get('x-guide') === '1',
        403,
        'origin',
      )
    const source = request.headers.get('sec-fetch-site')
    ensure(source === null || source === 'same-origin' || source === 'none', 403, 'origin')
    if (path === 'auth/status' && read) return send(await status(request, headers))
    if (path === 'auth/challenge' && read) return send(await challenge(request, headers, 'view'))
    if ((path === 'auth/code' || path === 'auth/google') && method === 'POST') {
      await limit('login', clientAddress, 40)
      return send(await begin(request, headers, path === 'auth/google', await boundedJSON(request, 512)))
    }
    if ((path === 'auth/verify' || path === 'auth/resend') && method === 'POST') {
      await limit('verify', clientAddress, 60)
      return send(
        await challenge(
          request,
          headers,
          path === 'auth/verify' ? 'verify' : 'resend',
          await boundedJSON(request, 512),
        ),
      )
    }
    if (path === 'auth/cancel' && method === 'POST') return send(await cancelChallenge(request, headers))
    const session = await service.auth.api.getSession({ headers: request.headers })
    ensure(session?.user.emailVerified && session.user.email.endsWith('@example.test'), 401, 'session')
    const owner = session.user.id
    checkOwner(request, owner)
    if (path === 'auth/logout' && method === 'POST') {
      const result = await service.auth.api.signOut({ headers: request.headers, asResponse: true })
      ensure(result.ok, 401, 'session')
      for (const cookie of result.headers.getSetCookie()) headers.append('Set-Cookie', cookie)
      navigationCookie(headers, false)
      await cancelChallenge(request, headers)
      return send({ ok: true })
    }
    await limit('user', owner, 180)
    if (path === 'me/subscription' && read)
      return send(await transaction(owner, (db) => membership(db, owner)))
    if (path === 'me/motion' && method === 'POST') {
      const input = z
        .strictObject({
          duration: z.int().min(500).max(maxDuration),
          samples: z
            .array(z.enum(signals))
            .min(2)
            .max(maxDuration / motionStep),
        })
        .parse(await boundedJSON(request, 1536))
      ensure(input.samples.length === Math.ceil(input.duration / motionStep))
      return send(
        await transaction(owner, async (db) => {
          ensure((await membership(db, owner)).active, 403, 'pro')
          return segments(input.duration, input.samples)
        }),
      )
    }
    if (path === 'billing/quote' && read)
      return send(
        await transaction(owner, (db) =>
          quote(db, owner, new URL(request.url).searchParams.get('months')),
        ),
      )
    if (read && (path === 'billing/orders' || /^billing\/orders\/[^/]+$/.test(path))) {
      const id = path.split('/')[2]
      const payments = await transaction(owner, (db) => orders(db, owner, id))
      return send(id ? payments[0] : payments)
    }
    const data = read ? null : await boundedJSON(request)
    if (path.startsWith('billing/') && method === 'POST')
      return send(await transaction(owner, (db) => billing(db, owner, path, data)))
    if (path.startsWith('downloads/'))
      headers.set('Content-Disposition', 'attachment; filename="guide-board.json"')
    return send(await transaction(owner, (db) => boards(db, owner, path, method, data)))
  } catch (e) {
    headers.delete('Content-Disposition')
    headers.delete('Set-Cookie')
    if (e instanceof Problem && e.code === 'session') navigationCookie(headers, false)
    if (e instanceof Problem && e.status === 429) headers.set('Retry-After', '60')
    if (e instanceof Problem) return send({ error: e.code }, e.status)
    if (e instanceof z.ZodError) return send({ error: 'invalid' }, 400)
    if (e instanceof Error && 'code' in e && e.code === '23505') return send({ error: 'conflict' }, 409)
    console.error('Private service failure', headers.get('X-Request-ID'))
    return send({ error: 'offline' }, 503)
  }
}
