import type { APIRoute } from 'astro'
import { z } from 'astro/zod'
import entries from '../../../.generated/examples.json'
import { privateHeaders, boundedJSON, ensure, Problem } from '../../server/core'
import { origin, sandbox } from '../../server/local.mjs'
import { publicDB, publicQuota } from '../../server/public-services'

export const prerender = false
const demos = new Set(entries.map((entry) => entry.exampleId))
const input = z.strictObject({ event: z.string().max(69) })
export const ALL: APIRoute = async ({ request, clientAddress }) => {
  const headers = privateHeaders()
  try {
    ensure(request.method === 'POST', 405)
    ensure(process.env.PUBLIC_USAGE_METRICS === '1' && (sandbox || !import.meta.env.DEV), 404)
    ensure(
      new URL(request.url).origin === origin &&
        request.headers.get('host') === new URL(origin).host &&
        request.headers.get('origin') === origin &&
        request.headers.get('x-guide') === '1',
      403,
    )
    if (request.headers.get('dnt') !== '1' && request.headers.get('sec-gpc') !== '1') {
      const retry = await publicQuota(clientAddress, 'gallery-usage', 60)
      if (retry) headers.set('Retry-After', String(retry))
      ensure(!retry, 429)
      const { event } = input.parse(await boundedJSON(request, 128))
      ensure(
        ['search_found', 'search_empty'].includes(event) ||
          (event.startsWith('demo:') && demos.has(event.slice(5))),
      )
      await publicDB().query('SELECT public.count_gallery($1)', [event])
    }
    return new Response(null, { status: 204, headers })
  } catch (e) {
    return new Response(null, {
      status: e instanceof Problem ? e.status : e instanceof z.ZodError ? 400 : 503,
      headers,
    })
  }
}
