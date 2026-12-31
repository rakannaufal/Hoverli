import { routes, choose, type Locale } from '../../src/lib/shared'
import type { demos } from '../demos.mjs'

export type Example = ReturnType<typeof demos>[number]
export function picks(entries: Example[], ids: string[]) {
  return ids.map((id) => {
    const entry = entries.find((item) => item.id === id)
    if (!entry) throw Error('Missing featured example ' + id)
    return entry
  })
}
export function pages(lang: Locale) {
  const u = routes(lang)
  const t = choose(lang)
  return {
    home: [u.root, t('Beranda', 'Home')],
    about: [u.about, t('Tentang', 'About')],
    gallery: [u.gallery, t('Galeri', 'Gallery')],
    docs: [u.docs, t('Dokumentasi', 'Docs')],
    donate: [u.donate, t('Dukung','Support')],
    pro: [u.pro, 'Pro'],
    faq: [u.faq, 'FAQ'],
    contact: [u.contact, t('Kontak', 'Contact')],
    privacy: [u.privacy, t('Privasi', 'Privacy')],
    terms: [u.terms, t('Ketentuan', 'Terms')],
    license: [u.license, t('Lisensi', 'License')],
    refund: [u.root + t('/pengembalian-dana', '/refunds'), t('Pengembalian dana', 'Refunds')],
  } as const
}
export type Page = keyof ReturnType<typeof pages>
export function categories(lang: Locale) {
  const t = choose(lang)
  return {
    buttons: t('Tombol', 'Buttons'),
    loading: t('Pemuatan', 'Loading'),
    layout: t('Tata letak', 'Layout'),
    text: t('Teks', 'Text'),
  } as Record<string, string>
}
export function escapeHtml(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
