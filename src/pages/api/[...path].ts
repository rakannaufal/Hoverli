import { proEnabled } from '../../lib/features.mjs'
import type { APIRoute } from 'astro'
import {
  begin,
  challenge,
  cancelChallenge,
  status,
  navigationCookie,
  checkOwner,
  verifiedSession,
} from '../../server/identity'
import { z } from 'astro/zod'
import { enabled, origin, production, services, googleOnly, localPreview } from '../../server/local.mjs'
import {
  billingRequest,
  membership,
  webhook,
  dokuWebhook,
  quote,
  orders,
  promoInput,
} from '../../server/billing'
import { paymentMode } from '../../server/gateway'
import { usesDoku } from '../../server/doku'
import { BOARD_BYTES } from '../../lib/requests'
import { privacy } from '../../server/privacy'
import { refunds } from '../../server/refunds'
import { boards } from '../../server/boards'
import { credits, recognize, reportUsage } from '../../server/credits'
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
    if (!proEnabled && !path.startsWith('auth/') && !['me/profile', 'me/privacy'].includes(path))
      return send({ error: 'unavailable' }, 404)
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
    if (localPreview)
      ensure(
        !(googleOnly && ['auth/code', 'auth/challenge', 'auth/verify', 'auth/resend'].includes(path)) &&
          !path.startsWith('webhooks/') &&
          !(method !== 'GET' && (path.startsWith('billing/') || path === 'me/refunds')),
        403,
        'method',
      )
    if (path === 'webhooks/doku' && method === 'POST' && production && usesDoku()) {
      await limit('doku-webhook', clientAddress, 180)
      return send(await dokuWebhook(request))
    }
    if (path === 'webhooks/xendit' && method === 'POST' && !usesDoku()) {
      const key = production ? process.env.XENDIT_CALLBACK_TOKEN : service.callback
      ensure(
        key && key.length >= 24 && verifyToken(request.headers.get('x-callback-token'), key),
        401,
        'invalid',
      )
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
    if (path === 'auth/status' && read) {
      const info = await status(request, headers)
      if (!proEnabled) return send({ ...info, payments: 'off', recognitionPaused: true })
      const statusData = production ? { ...info, payments: paymentMode() } : info
      return send(
        process.env.GUIDE_RECOGNITION === 'off'
          ? { ...statusData, recognitionPaused: true }
          : statusData,
      )
    }
    if (path === 'auth/challenge' && read) return send(await challenge(request, headers, 'view'))
    if ((path === 'auth/code' || path === 'auth/google') && method === 'POST') {
      await limit('login', clientAddress, 40)
      return send(
        await begin(
          request,
          headers,
          path === 'auth/google',
          await boundedJSON(request, production ? 1024 : 512),
        ),
      )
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
    const session = await verifiedSession(request)
    ensure(session, 401, 'session')
    const owner = session.user.id
    checkOwner(request, owner)
    if ((path === 'auth/logout' || path === 'auth/logout-all') && method === 'POST') {
      if (path === 'auth/logout-all') {
        await service.pool.query('DELETE FROM "session" WHERE "userId"=$1', [owner])
      } else
        await service.pool.query('DELETE FROM "session" WHERE id=$1 AND "userId"=$2', [
          session.session.id,
          owner,
        ])
      const result = await service.auth.api.signOut({
        headers: request.headers,
        asResponse: true,
      })
      ensure(result.ok, 401, 'session')
      for (const cookie of result.headers.getSetCookie()) headers.append('Set-Cookie', cookie)
      navigationCookie(headers, false)
      await cancelChallenge(request, headers)
      return send({ ok: true })
    }
    await limit('user', owner, 180)
    if (path === 'me/profile') {
      ensure(read || method === 'POST', 405)
      if (!read) await limit('profile', owner, 10)
      const input = read
        ? null
        : z
            .strictObject({
              name: z
                .string()
                .trim()
                .min(1)
                .max(80)
                .refine((v) => v.isWellFormed() && !/[\p{Cc}\p{Cf}]/u.test(v)),
            })
            .parse(await boundedJSON(request, 1024))
      return send(
        await transaction(owner, async (db) => {
          const result = input
            ? await db.query('UPDATE "user" SET name=$2 WHERE id=$1 RETURNING name', [owner, input.name])
            : await db.query('SELECT name FROM "user" WHERE id=$1', [owner])
          ensure(result.rowCount, 401, 'session')
          return result.rows[0]
        }),
      )
    }
    if (path === 'me/refunds') {
      ensure(read || method === 'POST', 405)
      if (!read) {
        ensure(Date.now() - new Date(session.session.createdAt).getTime() < 900000, 403, 'fresh')
        await limit('refund', owner, 15)
      }
      const input = read ? undefined : await boundedJSON(request, 1024)
      return send(await transaction(owner, (db) => refunds(db, owner, input)))
    }
    if (path === 'me/privacy') {
      ensure(read || method === 'POST', 405)
      if (!read) {
        ensure(Date.now() - new Date(session.session.createdAt).getTime() < 900000, 403, 'fresh')
        await limit('privacy', owner, 6)
      }
      const input = read ? undefined : await boundedJSON(request, 512)
      return send(await transaction(owner, (db) => privacy(db, owner, input)))
    }
    if (path === 'me/subscription' && read)
      return send(await transaction(owner, (db) => membership(db, owner)))
    if (path === 'me/credits/report' && method === 'POST') {
      await limit('credit-report', owner, 8)
      const value = await boundedJSON(request, 240)
      return send(await transaction(owner, (db) => reportUsage(db, owner, value)))
    }
    if (path === 'me/credits' && read)
      return send(
        await transaction(owner, (db) =>
          credits(db, owner, new URL(request.url).searchParams.get('history') === '1'),
        ),
      )
    if (['me/image', 'me/motion'].includes(path) && method === 'POST') {
      ensure(process.env.GUIDE_RECOGNITION !== 'off', 503, 'offline')
      await limit('recognition', owner, 40)
      const input = await boundedJSON(request, path === 'me/image' ? 384 : 1536)
      return send(
        await transaction(owner, (db) =>
          recognize(db, owner, path === 'me/image' ? 'image' : 'video', input),
        ),
      )
    }
    if (path === 'billing/quote' && method === 'POST') {
      await limit('voucher', owner, 15)
      const { months, voucher } = promoInput.parse(await boundedJSON(request, 256))
      return send(await transaction(owner, (db) => quote(db, owner, String(months), voucher)))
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
    const writingBoard =
      (path === 'boards' && method === 'POST') ||
      (/^boards\/[\da-f-]{36}$/.test(path) && method === 'PUT')
    const data = read ? null : await boundedJSON(request, writingBoard ? BOARD_BYTES : 80000)
    if (path.startsWith('billing/') && method === 'POST') {
      if (path === 'billing/checkout' && data && typeof data === 'object' && 'voucher' in data)
        await limit('voucher-order', owner, 15)
      if (path === 'billing/refresh') await limit('refresh', owner, 10)
      return send(await billingRequest(owner, path, data))
    }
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
