import type { APIRoute } from 'astro'
import { indexable } from '../lib/data'
export const GET: APIRoute = ({ site }) =>
  new Response(
    indexable
      ? `User-agent: *\nDisallow: /api/\nDisallow: /share/\nDisallow: /id/akun\nDisallow: /en/account\nDisallow: /id/masuk\nDisallow: /id/daftar\nDisallow: /id/verifikasi\nDisallow: /id/pembayaran\nDisallow: /en/login\nDisallow: /en/register\nDisallow: /en/verify\nDisallow: /en/checkout\nDisallow: /library/\nSitemap: ${new URL('/sitemap.xml', site)}\n`
      : 'User-agent: *\nDisallow: /\n',
    { headers: { 'Content-Type': 'text/plain' } },
  )
