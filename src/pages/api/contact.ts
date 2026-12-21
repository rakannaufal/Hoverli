import type { APIRoute } from 'astro'
import { z } from 'astro/zod'
import { privateHeaders, boundedJSON, ensure, Problem } from '../../server/core'
import { origin } from '../../server/local.mjs'
import { createTicket, publicDB, publicQuota, supportEnabled } from '../../server/public-services'
export const prerender = false
export const ALL: APIRoute = async ({ request, clientAddress }) => {
  const headers = privateHeaders()
  const send = (data: unknown, status = 200) => Response.json(data, { headers, status })
  try {
    ensure(
      new URL(request.url).origin === origin && request.headers.get('host') === new URL(origin).host,
      403,
      'origin',
    )
    if (request.method === 'GET') return send({ enabled: supportEnabled() })
    ensure(request.method === 'POST', 405)
    ensure(supportEnabled(), 503, 'offline')
    ensure(
      request.headers.get('origin') === origin && request.headers.get('x-guide') === '1',
      403,
      'origin',
    )
    const retry = await publicQuota(clientAddress, 'support', 5)
    if (retry) {
      headers.set('Retry-After', String(retry))
      return send({ error: 'rate' }, 429)
    }
    return send(await createTicket(publicDB(), await boundedJSON(request, 12000)), 201)
  } catch (e) {
    if (e instanceof Problem) return send({ error: e.code }, e.status)
    if (e instanceof z.ZodError) return send({ error: 'invalid' }, 400)
    console.error('Ticket intake unavailable', headers.get('X-Request-ID'))
    return send({ error: 'offline' }, 503)
  }
}
