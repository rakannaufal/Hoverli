import { organize } from './gallery-list'
import { deviceGuides } from './demo-devices'
import { getCollection } from 'astro:content'
import config from '../../.generated/config.json'
import { readFileSync } from 'node:fs'
import { choose, reading, routes, type Locale, type TermEntry } from './shared'
export { config }
export const deviceAdvice = { id: deviceGuides(choose('id')), en: deviceGuides(choose('en')) }
export const galleryOnly = process.env.GUIDE_RELEASE === 'gallery'
export const indexable =
  import.meta.env.PUBLIC_INDEXABLE === '1' &&
  import.meta.env.PUBLIC_SITE_URL?.startsWith('https://') === true &&
  !['localhost', '127.0.0.1', '[::1]'].includes(new URL(import.meta.env.PUBLIC_SITE_URL).hostname)
const cache = new Map<Locale, ReturnType<typeof readGallery>>()
export function gallery(lang: Locale) {
  if (import.meta.env.DEV) return readGallery(lang)
  let pending = cache.get(lang)
  if (!pending) {
    pending = readGallery(lang)
    cache.set(lang, pending)
    pending.catch(() => cache.delete(lang))
  }
  return pending
}
async function readGallery(lang: Locale) {
  const t = choose(lang),
    urls = routes(lang)
  const entries = (await getCollection('examples'))
    .map((e) => e.data)
    .filter((d) => d.detail.locale === lang)
    .sort((a, b) => a.detail.rank - b.detail.rank)
  const categories = config.categories
    .map((c) => ({
      letter: c.code,
      name: t(c.name, c.en),
      url: urls.category(c.code),
      count: entries.filter((s) => s.detail.letter === c.code).length,
    }))
    .filter((c) => c.count)
  const listing = organize(entries, (entry) => entry.detail.letter, true)
  const positions = new Map(listing.items.map((entry, index) => [entry.exampleId, index]))
  return { entries, categories, listing, positions }
}
export const locales = ['id', 'en'] as const

export function readings(lang: Locale) {
  const terms: TermEntry[] = JSON.parse(readFileSync('public' + config.termFiles[lang], 'utf8'))
  return terms.map(reading).filter((term) => term !== undefined)
}
