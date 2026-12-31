import type { CollectionEntry } from 'astro:content'
import { engines as engineLabels } from '../../examples/engines.mjs'
import { siteName } from './brand.mjs'
import { patternKey } from './pattern-key.mjs'
export type Locale = 'id' | 'en'
export type Detail = CollectionEntry<'examples'>['data']['detail']
export type Implementation = Detail['implementations'][number]
export type Tab = 'preview' | 'code' | 'usage'
export type PickText = (id: string, en: string) => string
export type Reading = {
  id: string
  letter: string
  name: string
  alias: string
  description: string
  application: string
  technique: string
}
export type TermEntry = [string, string, string, string, string, string] | [string, string, string]
export function reading(entry: TermEntry): Reading | undefined {
  if (entry.length !== 6) return
  const [id, name, alias, description, application, technique] = entry
  return { id, letter: id.charAt(0), name, alias, description, application, technique }
}
export const isTerm = (id: string) => /^[A-T]\d{2,3}$/.test(id)
export type Row = {
  id: string
  name: string
  letter: string
  topic: string
  glyph: string
  component: string
  componentOrder: number
  aliases: string
  tags: string
  goal: string
  trigger: string
  engines: string[]
  copy: Record<
    Locale,
    {
      title: string
      description: string
      alias: string
      where: string
      version: string
      revisions: string[]
    }
  >
}
export const choose =
  (lang: Locale): PickText =>
  (id, en) =>
    lang === 'id' ? id : en
export const other = (lang: Locale): Locale => (lang === 'id' ? 'en' : 'id')
export const pageTitle = (subject: string) => subject + ' | ' + siteName
// Names such as Dolly Zoom and Torus are shared by both languages.
export function exampleTitle(lang: Locale, name: string, scenario: string) {
  const prefix = name + ' · '
  const subject = scenario.toLowerCase().startsWith(prefix.toLowerCase())
    ? scenario.slice(prefix.length)
    : scenario
  return prefix + subject + ' (' + lang.toUpperCase() + ')'
}
export const slugs: Record<string, [string, string]> = {
  A: ['gulir', 'scroll'],
  B: ['animasi', 'animation'],
  C: ['umpan-balik', 'feedback'],
  D: ['tipografi', 'typography'],
  E: ['media', 'media'],
  F: ['gestur', 'gestures'],
  G: ['tata-letak', 'layout'],
  H: ['navigasi', 'navigation'],
  I: ['lapisan', 'overlays'],
  J: ['formulir', 'forms'],
  K: ['pencarian', 'search'],
  L: ['data', 'data'],
  M: ['alur', 'flows'],
  N: ['gaya', 'style'],
  O: ['ruang', 'depth'],
  P: ['interaksi', 'microinteractions'],
  Q: ['aksesibilitas', 'accessibility'],
  R: ['belanja', 'commerce'],
  S: ['kolaborasi', 'collaboration'],
  T: ['gsap', 'gsap'],
}
export function routes(lang: Locale) {
  const t = choose(lang),
    root = '/' + lang,
    gallery = root + t('/galeri', '/gallery')
  const term = (id: string) => gallery + '#' + id
  const detail = (id: string, tab: Tab = 'preview', impl = '') => {
    const params = new URLSearchParams()
    if (tab !== 'preview') params.set('tab', tab)
    if (impl) params.set('impl', impl)
    return root + t('/contoh/', '/examples/') + id + (params.size ? '?' + params.toString() : '')
  }
  return {
    root,
    gallery,
    docs: root + '/docs',
    term,
    detail,
    pattern: (id: string, engine = '') => (isTerm(id) ? term(id) : detail(id, 'preview', engine)),
    about: root + t('/tentang', '/about'),
    faq: root + '/faq',
    contact: root + t('/kontak', '/contact'),
    privacy: root + t('/privasi', '/privacy'),
    terms: root + t('/ketentuan', '/terms'),
    license: root + t('/lisensi', '/license'),
    help: root + t('/bantuan/langganan', '/help/subscription'),
    login: root + t('/masuk', '/login'),
    register: root + t('/daftar', '/register'),
    verify: root + t('/verifikasi', '/verify'),
    checkout: root + t('/pembayaran', '/checkout'),
    status: root + t('/pembayaran/status', '/checkout/status'),
    donate: root + t('/dukung', '/support'),
    pro: root + '/pro',
    account: root + t('/akun', '/account'),
    admin: root + '/admin',
    staffLogin: root + t('/admin/masuk', '/admin/login'),
    category: (letter: string, page = 1) =>
      root +
      t('/kategori/', '/categories/') +
      slugs[letter]?.[lang === 'id' ? 0 : 1] +
      (page > 1 ? '/' + page : ''),
    list: (page: number) => (page === 1 ? gallery : root + t('/halaman/', '/page/') + page),
  }
}
export const engines: Record<string, string> = engineLabels
export function engineNames(values: string[]) {
  return values.map((value) => (value === 'css' ? 'CSS' : engines[value])).join(' / ')
}
export function facets(t: PickText) {
  return {
    trigger: {
      scroll: t('Gulir', 'Scroll'),
      press: t('Tekan', 'Press'),
      hover: t('Sorot', 'Hover'),
      input: t('Input', 'Input'),
      drag: t('Seret', 'Drag'),
      view: t('Saat dilihat', 'On view'),
      focus: t('Fokus', 'Focus'),
    },
    goal: {
      explain: t('Menjelaskan', 'Explain'),
      feedback: t('Memberi umpan balik', 'Give feedback'),
      navigate: t('Bernavigasi', 'Navigate'),
      prevent: t('Mencegah kesalahan', 'Prevent errors'),
      recover: t('Memulihkan', 'Recover'),
      compare: t('Membandingkan', 'Compare'),
      explore: t('Menjelajahi', 'Explore'),
      organize: t('Mengatur', 'Organize'),
    },
    engines,
  }
}
export const PAGE_SIZE = 40
export function pageNumbers(current: number, total: number): (number | null)[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
  if (current <= 3) return [1, 2, 3, 4, null, total]
  if (current >= total - 2) return [1, null, total - 3, total - 2, total - 1, total]
  return [1, null, current - 1, current, current + 1, null, total]
}
export const folder = (d: Detail, impl: Implementation) => `/${d.locale}/${d.id}/${impl.revision}`
export const imageFor = (d: Detail, impl: Implementation, mobile = false) =>
  '/library' + folder(d, impl) + (mobile ? '/poster-mobile.webp' : '/poster.webp')
export const zipFor = (d: Detail, impl: Implementation) =>
  '/library' + folder(d, impl) + '/' + d.id + '.zip'
const categoryShapes: Record<string, string> = {
  a: 'scroll',
  b: 'morph',
  c: 'check',
  d: 'letter',
  e: 'parallax',
  f: 'drag',
  g: 'grid',
  h: 'nav',
  i: 'swap',
  j: 'input',
  k: 'search',
  l: 'scrub',
  m: 'flow',
  n: 'glass',
  o: 'flip',
  p: 'cursor',
  q: 'focus',
  r: 'bag',
  s: 'chat',
  t: 'scrub',
}
const patternShapes: Record<string, string> = {
  a01: 'pin',
  a03: 'trace',
  a05: 'parallax',
  a06: 'swap',
  a29: 'swap',
  b02: 'swap',
  b03: 'compare',
  b05: 'grid',
  b09: 'scrub',
  b105: 'trace',
  b118: 'spring',
  b153: 'flow',
  b154: 'flow',
  b196: 'trace',
  c03: 'scroll',
  c13: 'focus',
  c53: 'cursor',
  e01: 'compare',
  e03: 'search',
  e11: 'swap',
  g06: 'compare',
  h06: 'search',
  i01: 'scroll',
  j02: 'search',
  l03: 'scroll',
  m02: 'swap',
  n05: 'letter',
  o04: 'pin',
  q08: 'drag',
  r12: 'compare',
  t01: 'pin',
  t31: 'letter',
  t39: 'trace',
}
export const shapeFor = (id: string) =>
  patternShapes[patternKey(id)] || categoryShapes[patternKey(id).charAt(0)] || 'grid'
export function simpleText(value: string) {
  return value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}
export function relevance(query: string, name: string, aliases: string, title: string, text: string) {
  return !query
    ? 0
    : name === query
      ? 100
      : aliases === query || (name.endsWith(' ' + query) && aliases.startsWith(query + ' '))
        ? 95
        : name.startsWith(query)
          ? 90
          : name.includes(query)
            ? 80
            : aliases.includes(query)
              ? 70
              : title.includes(query)
                ? 60
                : text.includes(query)
                  ? 50
                  : 10
}
export const bookmarkKey = (owner: string) => 'saved:' + owner
export function getSaved(key: string, redirects: Record<string, string> = {}): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]') as unknown
    if (!Array.isArray(parsed)) return []
    const saved = new Set<string>()
    for (const id of parsed) {
      if (typeof id === 'string' && /^[a-t]\d{2,3}[a-z]$/.test(id)) saved.add(redirects[id] ?? id)
      // Bound untrusted storage without dropping the tail of the current catalog.
      if (saved.size === 10_000) break
    }
    return [...saved]
  } catch {
    return []
  }
}
