import { proEnabled } from '../lib/features.mjs'
import { lang, t, safeID } from './dom'
import { engines, isTerm, routes, type Locale } from '../lib/shared'
import { plans, type Destination } from '../lib/pro'
import { boardRequest, boardAttempts, BOARD_BYTES } from '../lib/requests'
import { pendingBookmark } from './bookmark-intent'

const messages = {
  reversed: t(
    'Kredit dikembalikan karena hasil sebelumnya tidak tersedia. Coba lagi.',
    'Credit restored because the previous result is unavailable. Try again.',
  ),
  credits: t(
    'Kredit ini habis. Pilih ciri atau gunakan jenis media lain.',
    'Out of credits for this media. Try clues or another media type.',
  ),
  suspended: t(
    'Akses masuk ditangguhkan. Hubungi dukungan Hoverli untuk peninjauan.',
    'Sign-in is suspended. Contact Hoverli support to request a review.',
  ),
  fresh: t(
    'Keluar lalu masuk kembali untuk mengelola data pribadi.',
    'Sign out and back in to manage private data.',
  ),
  erasing: t(
    'Penghapusan papan terjadwal. Batalkan dahulu di Data proyek.',
    'Board deletion is scheduled. Cancel it first in Project data.',
  ),
  changed: t(
    'Akun di browser berubah. Periksa lagi sebelum melanjutkan.',
    'The account in this browser changed. Check again before continuing.',
  ),
  paused: t(
    'Pesanan baru sedang ditutup. Langganan aktif tetap bisa dikelola.',
    'New orders are paused. You can still manage an active subscription.',
  ),
  voucher: t(
    'Voucher tidak berlaku untuk paket atau akun ini, sudah habis, atau sudah berakhir.',
    'This voucher is unavailable for this plan or account, fully claimed, or expired.',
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
  tester: t('Gunakan alamat email penguji yang diizinkan.', 'Use the approved test email address.'),
  signed: t(
    'Sesi sudah aktif. Buka akun untuk melanjutkan.',
    'You are signed in. Open your account to continue.',
  ),
  signup: t(
    'Akun belum tersedia. Daftar untuk memulai.',
    'Account unavailable. Register to get started.',
  ),
  google: t(
    'Verifikasi Google belum selesai. Coba lagi atau gunakan email.',
    'Google verification did not finish. Retry or use email.',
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
    'Batas tercapai. Maksimal 24 papan, 30 contoh per papan, dan 5 tautan aktif per papan.',
    'Limit reached. Up to 24 boards, 30 examples per board and 5 active links per board.',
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
const attempts = boardAttempts()
const changes =
  typeof BroadcastChannel === 'function' ? new BroadcastChannel('guide-session') : undefined
changes?.addEventListener('message', () => attempts.clear())
export function onSessionChange(listener: () => void) {
  changes?.addEventListener('message', listener)
  return () => changes?.removeEventListener('message', listener)
}
export async function api<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const headers = new Headers({
    'X-Guide': '1',
    'Content-Type': 'application/json',
  })
  if (owner && path !== 'auth/status') headers.set('X-Guide-Owner', owner)
  const actor = owner ?? ''
  let payload = data === undefined ? undefined : JSON.stringify(data)
  let requestKey: string | undefined
  if (payload && boardRequest(path, method)) {
    requestKey = attempts.create(actor, path, payload)
    payload = JSON.stringify({ ...(data as object), requestKey })
  }
  if (payload && path.startsWith('boards') && new TextEncoder().encode(payload).byteLength > BOARD_BYTES)
    throw Error('size')
  const result = await fetch('/api/' + path, {
    method,
    headers,
    cache: 'no-store',
    redirect: 'error',
    body: payload,
    signal: AbortSignal.timeout(10000),
  })
  const body = await result.json()
  if (!result.ok) throw Error(body.error || 'invalid')
  if (requestKey) attempts.finish(actor, path, requestKey)
  if (path === 'auth/status' || path === 'auth/status?flow=access') {
    if (owner !== body.owner) attempts.clear()
    owner = body.owner
  }
  if (path.startsWith('auth/logout')) attempts.clear()
  if (path === 'auth/logout' || path === 'auth/logout-all') owner = undefined
  if (!body.redirect && ['auth/google', 'auth/verify', 'auth/logout', 'auth/logout-all'].includes(path))
    notifySession()
  return body
}
export function notifySession() {
  changes?.postMessage('session')
}

export function message(err: unknown) {
  const code = err instanceof Error ? err.message : ''
  return Object.hasOwn(messages, code) ? messages[code as keyof typeof messages] : messages.offline
}
export function destination(): Destination {
  const params = new URLSearchParams(location.search),
    dest: Destination = {}
  const bookmark = params.get('bookmark')
  const identify = params.get('identify')
  if (proEnabled && (identify === 'image' || identify === 'video')) return { identify }
  if (bookmark && pendingBookmark(bookmark)) return { bookmark }
  if (!proEnabled)
    return location.hash === '#methods' || params.get('section') === 'methods'
      ? { section: 'methods' }
      : {}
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
  if (proEnabled && intent.identify) return u.gallery + '?identify=' + intent.identify + '#identify'
  if (intent.bookmark) {
    const pending = pendingBookmark(intent.bookmark)
    if (pending) return u.detail(pending.id, pending.tab, pending.engine) + '#bookmark=' + pending.token
  }
  if (!proEnabled) return u.account + (intent.section === 'methods' ? '#methods' : '')
  if (intent.order) return withIntent(u.status, intent)
  if (intent.months) return withIntent(u.checkout, intent)
  return (
    withIntent(u.account, { add: intent.add, impl: intent.impl }) +
    (intent.section ? '#' + intent.section : '')
  )
}
