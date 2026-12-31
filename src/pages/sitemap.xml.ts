import { proEnabled } from '../lib/features.mjs'
import { gallery, locales } from '../lib/data'
import { routes } from '../lib/shared'
import type { APIRoute } from 'astro'
export const GET: APIRoute = async ({ site }) => {
  const links: string[] = []
  for (const lang of locales) {
    const { categories, entries } = await gallery(lang),
      u = routes(lang)
    links.push(
      u.root,
      u.docs,
      ...(entries.length ? [u.gallery] : []),
      u.donate,
      ...(proEnabled ? [u.pro, u.help] : []),
      u.about,
      u.faq,
      u.contact,
      u.privacy,
      u.terms,
      u.license,
      ...categories.map((c) => c.url),
      ...entries.map((e) => u.detail(e.exampleId)),
    )
  }
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${links.map((path) => '<url><loc>' + new URL(path, site).href + '</loc></url>').join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml' } },
  )
}
