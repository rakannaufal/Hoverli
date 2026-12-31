import type { APIRoute } from 'astro'
import { catalog, requestWindow, RATE_LIMIT } from '../../../lib/catalog'
import { publicQuota } from '../../../server/public-services'
import { gallery } from '../../../lib/data'
import type { Locale } from '../../../lib/shared'

export const prerender = false
const rate = requestWindow()
const cache = new Map<Locale, Promise<ReturnType<typeof catalog>>>()
function read(lang: Locale) {
  const ready = cache.get(lang)
  if (ready && !import.meta.env.DEV) return ready
  const pending = gallery(lang)
    .then((data) => catalog(lang, data))
    .catch((error) => {
      cache.delete(lang)
      throw error
    })
  cache.set(lang, pending)
  return pending
}
export const ALL: APIRoute = async ({ request, params, url, clientAddress }) => {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Expose-Headers': 'Retry-After',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
  })
  const send = (status: number, body: unknown) => {
    if (status === 200) headers.set('Cache-Control', 'public, max-age=60')
    return new Response(request.method === 'HEAD' ? null : JSON.stringify(body), { status, headers })
  }
  let retry: number
  try {
    retry = await publicQuota(clientAddress, 'catalog', RATE_LIMIT, rate)
  } catch {
    headers.set('Retry-After', '15')
    return send(503, { error: 'unavailable' })
  }
  if (retry) {
    headers.set('Retry-After', String(retry))
    return send(429, { error: 'rate_limit' })
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    headers.set('Allow', 'GET, HEAD')
    return send(405, { error: 'method_not_allowed' })
  }
  if (url.search.length > 1024) return send(400, { error: 'invalid_parameter', field: 'query' })
  const lang = url.searchParams.get('lang') ?? 'id'
  if (lang !== 'id' && lang !== 'en') return send(400, { error: 'invalid_parameter', field: 'lang' })
  try {
    const get = await read(lang)
    const { status, body } = get(params.resource || '', url.searchParams)
    return send(status, body)
  } catch {
    return send(503, { error: 'unavailable' })
  }
}
