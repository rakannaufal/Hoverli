import { getCollection } from 'astro:content'
import config from '../../.generated/config.json'
import { readFileSync } from 'node:fs'
import { choose, reading, routes, type Locale, type TermEntry } from './shared'
export { config }
export const indexable =
  import.meta.env.PUBLIC_INDEXABLE === '1' &&
  import.meta.env.PUBLIC_SITE_URL?.startsWith('https://') === true &&
  !['localhost', '127.0.0.1', '[::1]'].includes(new URL(import.meta.env.PUBLIC_SITE_URL).hostname)
export async function gallery(lang: Locale) {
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
  return { entries, categories }
}
export const locales = ['id', 'en'] as const

export function readings(lang: Locale) {
  const terms: TermEntry[] = JSON.parse(readFileSync('public' + config.termFiles[lang], 'utf8'))
  return terms.map(reading).filter((term) => term !== undefined)
}
