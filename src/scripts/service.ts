import { lang, t, safeID } from './dom'
import { engines, isTerm, routes, type Locale } from '../lib/shared'
import { plans, type Destination } from '../lib/pro'

const messages = {
  changed: t(
    'Akun di browser berubah. Periksa lagi sebelum melanjutkan.',
    'The account in this browser changed. Check again before continuing.',
  ),
  paused: t(
    'Pesanan baru sedang ditutup. Langganan aktif tetap bisa dikelola.',
    'New orders are paused. You can still manage an active subscription.',
  ),
  quote: t(
    'Penawaran kedaluwarsa. Periksa harga terbaru sebelum melanjutkan.',
    'Your quote expired. Review the latest price before continuing.',
  ),
  expired: t(
    'Kode ini sudah tidak berlaku. Minta kode baru.',
    'This code is no longer valid. Request a fresh code.',
  ),
  method: t('Periksa metode masuk yang masih tertaut di akun.', 'Check your linked sign-in methods.'),
  signed: t(
    'Sesi sudah aktif. Buka akun untuk melanjutkan.',
    'You are signed in. Open your account to continue.',
  ),
  signup: t(
    'Akun ini belum tersedia di browser ini. Daftar untuk memulai.',
    'This account is unavailable in this browser. Register to get started.',
  ),
  link: t(
    'Masuk lewat email, lalu tautkan Google di Metode masuk.',
    'Sign in by email, then link Google under Sign-in methods.',
  ),
  review: t(
    'Pembayaran memerlukan pemeriksaan. Simpan nomor referensi sebelum menghubungi pengelola.',
    'This payment requires review. Keep the reference for the operator.',
  ),
  offline: t(
    'Layanan belum terhubung. Periksa koneksi lalu coba lagi.',
    'Service unavailable. Check your connection and retry.',
  ),
  code: t(
    'Kode salah atau kedaluwarsa. Periksa enam angka atau minta kode baru.',
    'This code is invalid or expired. Check the six digits or request a new code.',
  ),
  session: t(
    'Sesi berakhir. Masuk kembali untuk melanjutkan.',
    'Session expired. Sign in again to continue.',
  ),
  pro: t(
    'Fitur ini memerlukan Pro aktif. Periksa status langganan.',
    'This requires active Pro access. Check your subscription.',
  ),
  duplicate: t(
    'Contoh dan teknologi ini sudah ada di papan.',
    'This example and technology are already on this board.',
  ),
  revision: t(
    'Versi berubah. Periksa revisi sebelum membagikan.',
    'A version changed. Review the revision before sharing.',
  ),
  version: t(
    'Papan berubah di sesi lain. Salin perubahanmu sebelum memuat ulang.',
    'Board changed in another session. Copy your edits before refreshing.',
  ),
  billing: t(
    'Status tagihan sudah berubah. Periksa status sebelum mencoba lagi.',
    'Billing status changed. Check the current status before retrying.',
  ),
  invalid: t('Periksa isian dan coba lagi.', 'Check the details and try again.'),
  missing: t(
    'Pilihan ini tidak tersedia. Muat ulang untuk memperbarui daftar.',
    'This selection is unavailable. Refresh to update the list.',
  ),
  limit: t(
    'Batas uji tercapai. Maksimal 24 papan, 30 contoh per papan, dan 5 tautan aktif per papan.',
    'Test limits reached. Up to 24 boards, 30 examples per board and 5 active links per board.',
  ),
  rate: t(
    'Terlalu banyak permintaan. Coba lagi dalam satu menit.',
    'Too many requests. Try again in a minute.',
  ),
  size: t(
    'Data terlalu besar. Pendekkan catatan lalu coba lagi.',
    'Data too large. Shorten the notes and retry.',
  ),
} satisfies Record<string, string>
let owner: string | undefined
const changes =
  typeof BroadcastChannel === 'function' ? new BroadcastChannel('guide-session') : undefined
export function onSessionChange(listener: () => void) {
  changes?.addEventListener('message', listener)
  return () => changes?.removeEventListener('message', listener)
}
export async function api<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const headers = new Headers({ 'X-Guide': '1', 'Content-Type': 'application/json' })
  if (owner && path !== 'auth/status') headers.set('X-Guide-Owner', owner)
  const result = await fetch('/api/' + path, {
    method,
    headers,
    cache: 'no-store',
    redirect: 'error',
    body: data === undefined ? undefined : JSON.stringify(data),
    signal: AbortSignal.timeout(10000),
  })
  const body = await result.json()
  if (!result.ok) throw Error(body.error || 'invalid')
  if (path.split('?')[0] === 'auth/status') owner = body.owner
  if (path === 'auth/logout') owner = undefined
  if (['auth/google', 'auth/verify', 'auth/logout'].includes(path)) changes?.postMessage('session')
  return body
}

export function message(err: unknown) {
  const code = err instanceof Error ? err.message : ''
  return Object.hasOwn(messages, code) ? messages[code as keyof typeof messages] : messages.offline
}
export function destination() {
  const params = new URLSearchParams(location.search),
    dest: Destination = {}
  const plan = plans.find((p) => String(p.months) === params.get('months'))
  const add = params.get('add'),
    impl = params.get('impl'),
    order = params.get('order')
  if (order && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/.test(order)) dest.order = order
  else if (plan) dest.months = plan.months
  if (add && impl && (impl === 'guide' ? isTerm(add) : safeID(add) && Object.hasOwn(engines, impl))) {
    dest.add = add
    dest.impl = impl
  }
  if (location.hash === '#subscription' || params.get('section') === 'subscription')
    dest.section = 'subscription'
  if (location.hash === '#methods' || params.get('section') === 'methods') dest.section = 'methods'
  return dest
}
export function withIntent(path: string, intent: Destination) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(intent))
    if (value !== undefined) params.set(key, String(value))
  return path + (params.size ? '?' + params.toString() : '')
}
export function nextPath(intent: Destination, locale: Locale = lang) {
  const u = routes(locale)
  if (intent.order) return withIntent(u.status, intent)
  if (intent.months) return withIntent(u.checkout, intent)
  return (
    withIntent(u.account, { add: intent.add, impl: intent.impl }) +
    (intent.section ? '#' + intent.section : '')
  )
}
export function accountPath(dest: Destination) {
  return nextPath({ add: dest.add, impl: dest.impl, section: dest.section })
}
