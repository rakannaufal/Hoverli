import type { APIRoute } from 'astro'
import { origin, production } from '../../../../server/local.mjs'
import { googleCallback } from '../../../../server/identity'
import { privateHeaders, limit } from '../../../../server/core'

export const prerender = false
export const GET: APIRoute = async ({ request, clientAddress }) => {
  const headers = privateHeaders()
  if (
    !production ||
    new URL(request.url).origin !== origin ||
    request.headers.get('host') !== new URL(origin).host
  )
    return new Response(null, { status: 404, headers })
  try {
    await limit('oidc', clientAddress, 40)
    headers.set('Location', await googleCallback(request, headers))
  } catch {
    headers.delete('Set-Cookie')
    headers.set('Location', '/id/masuk?authError=google')
  }
  return new Response(null, { status: 303, headers })
}
