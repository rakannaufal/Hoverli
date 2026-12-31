import { proEnabled } from '../lib/features.mjs'
import { retired } from '../../.generated/config.json'
import { el, all, t, lang, node, copyText, plainClick } from './dom'
import { routes, other, getSaved, bookmarkKey } from '../lib/shared'
import {
  date,
  moment,
  money,
  duration,
  type Membership,
  type Payment,
  type AuthStatus,
} from '../lib/pro'
import { api as request, message, destination, withIntent, onSessionChange } from './service'
import { focusPanel } from './workspace'
import { balanceLine, creditActivity } from './credit-display'
import type { CreditHistory } from '../lib/credits'
import { editor } from './editor'
import { refundControls, refundStatus, type Refunds } from './account-refunds'
const u = routes(lang),
  alt = routes(other(lang)),
  intent = destination()
const login = el('#login'),
  workspace = el('#workspace'),
  logout = el('#logout')
const notice = el('#message'),
  recovery = el('#recover'),
  review = document.querySelector<HTMLDialogElement>('#review'),
  confirm = el<HTMLDialogElement>('#confirm')
const langLink = el<HTMLAnchorElement>('[data-lang]'),
  signin = el<HTMLAnchorElement>('#new-login')
let sub: Membership | undefined,
  identity: AuthStatus | undefined,
  busy = false
let focusAfter: HTMLElement | undefined
let sessionVersion = 0
async function api<T>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const version = sessionVersion
  const result = await request<T>(path, method, data)
  if (version !== sessionVersion) throw Error('changed')
  return result
}
function afterTask(control: HTMLElement) {
  focusAfter = control
}
export function announce(message: string, error = false) {
  const area = review?.open ? el('#share-message') : notice
  area.classList.toggle('error', error)
  area.textContent = message
  if (area === notice) {
    recovery.hidden = !error
    el('#notice-area').toggleAttribute('hidden', !message)
  }
}
export async function task(action: () => Promise<void>) {
  if (busy) return
  busy = true
  const host = review?.open ? review : el('#content')
  const previous = document.activeElement as HTMLElement | null
  const controls = review?.open
    ? [el('#selection'), el('#create-link'), el('#close-review')]
    : [workspace, login, logout, recovery]
  for (const control of controls) control.inert = true
  host.setAttribute('aria-busy', 'true')
  announce('')
  try {
    await action()
  } catch (err) {
    const code = err instanceof Error ? err.message : ''
    if (code === 'session' || code === 'changed') {
      if (review?.open) review.close()
      suspend()
    }
    announce(message(err), true)
  } finally {
    el('#account-loading').hidden = true
    for (const control of controls) control.inert = false
    host.removeAttribute('aria-busy')
    busy = false
    const next = focusAfter
    focusAfter = undefined
    if (next?.isConnected && next.getClientRects().length) next.focus()
    else if (
      document.activeElement === document.body &&
      previous?.isConnected &&
      previous !== document.body
    ) {
      if (!login.hidden) el('#new-login').focus()
      else if (previous.getClientRects().length) previous.focus({ preventScroll: true })
      else el('#notice-area').focus({ preventScroll: true })
    }
  }
}
export function ask(title: string, description: string): Promise<boolean> {
  el('#confirm-title').textContent = title
  el('#confirm-description').textContent = description
  confirm.returnValue = ''
  return new Promise((resolve) => {
    confirm.addEventListener('close', () => resolve(confirm.returnValue === 'yes'), { once: true })
    confirm.showModal()
  })
}
export async function copy(field: HTMLInputElement) {
  const button = el('#copy-share')
  const value = field.value
  if (!value) return
  const result = await copyText(button, value, () => value === field.value && !!review?.open)
  if (result === 'copied') {
    announce(t('Tersalin.', 'Copied.'))
  } else if (result === 'manual') {
    field.type = 'text'
    field.focus()
    field.select()
    announce(
      t(
        'Teks dipilih. Gunakan perintah salin perangkat.',
        'Text selected. Use your device’s copy command.',
      ),
    )
  }
}
const projects = proEnabled ? editor({ task, api, announce, ask, copy, afterTask }) : null
const refunds = proEnabled
  ? refundControls({
      task,
      api,
      announce,
      ask,
      afterTask,
      update: showRefunds,
      openPanel,
    })
  : null
const jump = el<HTMLSelectElement>('#jump')
const sections = all<HTMLAnchorElement>('.account-links a')
const profileName = el<HTMLInputElement>('#profile-name')
const saveName = el<HTMLButtonElement>('#save-name')
const profileNote = el('#profile-note')
type PrivacyState = {
  retained?: boolean
  pending: { id: string; dueAt: string } | null
}
let payments: Payment[] | undefined, privacy: PrivacyState | undefined
let currentName = ''
function savedCount() {
  if (!workspace.hidden && identity?.owner)
    el('#saved-count').textContent = String(getSaved(bookmarkKey(identity.owner), retired).length)
}
addEventListener('storage', (event) => {
  if (!event.key || (identity?.owner && event.key === bookmarkKey(identity.owner))) savedCount()
})
let draft: ReturnType<ReturnType<typeof editor>['suspend']> = null,
  previousOwner: string | undefined
const pending = projects?.pending ? { add: projects.pending.id, impl: projects.pending.engine } : {}
const access = { ...pending, section: intent.section }
signin.href = withIntent(u.login, access)
el<HTMLAnchorElement>('#new-register').href = withIntent(u.register, access)
const panels = all('.account-panels > section')
function navigate(focus = false) {
  const editing = proEnabled && location.hash === '#board-name'
  const hash = editing ? '#boards' : location.hash
  const selected = sections.find((item) => item.hash === hash)
  const active = selected?.hash ?? (intent.add ? '#boards' : '#overview')
  for (const item of sections) {
    if (item.hash === active) item.setAttribute('aria-current', 'page')
    else item.removeAttribute('aria-current')
  }
  for (const panel of panels) panel.hidden = '#' + panel.id !== active
  jump.value = active.slice(1)
  langLink.href = withIntent(alt.account, pending) + (selected?.hash ?? '')
  if (!workspace.hidden && focus) {
    const target = editing && !el('#editor').hidden ? el('#board-name') : el(active)
    if (editing) {
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'start' })
    } else focusPanel(target)
  }
}
function openPanel(hash: string, focus = true) {
  if (hash !== location.hash) history.pushState(null, '', hash)
  navigate(focus)
}
workspace.addEventListener('click', (event) => {
  if (!plainClick(event) || !(event.target instanceof Element)) return
  const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
  if (!link || !(link.hash === '#board-name' || sections.some((item) => item.hash === link.hash))) return
  event.preventDefault()
  openPanel(link.hash)
})
el('#jump-go').onclick = () => openPanel('#' + jump.value)
addEventListener('hashchange', () => navigate(true))
navigate()
if (projects?.pending)
  el<HTMLAnchorElement>('#gallery-return').href = u.pattern(projects.pending.id, projects.pending.engine)
function reset() {
  if (proEnabled) {
    creditVersion++
    el('#account-balance').replaceChildren()
    el('#credit-history').replaceChildren()
    el<HTMLDetailsElement>('#credit-activity').open = false
    el('#credit-activity').hidden = true
  }
  sessionVersion++
  sub = identity = undefined
  payments = privacy = undefined
  currentName = profileName.value = ''
  saveName.disabled = profileName.disabled = true
  profileName.setCustomValidity('')
  if (proEnabled) {
    refunds?.clear()
    projects?.clear()
    el('#orders').replaceChildren()
    el('#account-alerts').replaceChildren()
    el('#alerts').hidden = true
    el('#order-link').removeAttribute('href')
  }
  for (const id of [
    '#email-status',
    '#google-status',
    '#plan-info',
    '#plan',
    '#plan-time',
    '#display-name',
    '.account-initial',
    '#saved-count',
    '#account-email',
    '#profile-email',
    '#profile-note',
    '#summary-plan',
    '#summary-detail',
    '#privacy-state',
    '#orders-info',
  ]) {
    const element = document.querySelector(id)
    if (element) element.textContent = ''
  }
  for (const elem of [login, workspace, logout, el('#offline'), el('#session-note')]) elem.hidden = true
  signin.removeAttribute('target')
  signin.removeAttribute('rel')
}
function suspend() {
  if (identity?.owner) {
    draft = projects?.suspend() ?? null
    previousOwner = identity.owner
  }
  reset()
  el('#session-note').hidden = !draft
  if (draft) {
    signin.target = '_blank'
    signin.rel = 'noopener'
  }
  login.hidden = false
  window.dispatchEvent(new Event('identitychange'))
}
const labels = {
  pending: t('Menunggu', 'Pending'),
  paid: t('Lunas', 'Paid'),
  retrying: t('Tenggang', 'Grace'),
  cancelled: t('Dibatalkan', 'Cancelled'),
  failed: t('Gagal', 'Failed'),
  expired: t('Kedaluwarsa', 'Expired'),
  review: t('Diperiksa', 'In review'),
}
function showRefunds(data?: Refunds) {
  refunds?.render(data)
  receiptList(data)
  const news = el('#account-alerts')
  news.replaceChildren()
  const add = (text: string, href: string) => {
    const item = node('li'),
      link = node('a', text, 'text-link')
    link.href = href
    item.append(link)
    news.append(item)
  }
  if (privacy?.pending) add(el('#privacy-state').textContent || '', '#privacy-tools')
  if (sub?.pendingOrder)
    add(t('Periksa pesanan yang belum lunas', 'Check your unpaid order'), '#subscription')
  if (sub?.review) add(t('Pembayaran sedang diperiksa', 'Your payment is being reviewed'), '#history')
  if (sub?.canExtend)
    add(t('Perpanjangan manual sudah tersedia', 'Manual renewal is available'), '#subscription')
  if (sub?.state === 'expired' && sub.readable)
    add(
      t('Unduh papan sebelum masa baca berakhir', 'Download boards before read access ends'),
      '#privacy-tools',
    )
  const latest = data?.requests[0]
  if (latest)
    add(
      t('Pengembalian dana · ', 'Refund · ') +
        money(latest.amount, lang) +
        ' · ' +
        refundStatus[latest.status],
      '#refunds',
    )
  el('#alerts').hidden = !news.childElementCount
}
function receiptList(data?: Refunds) {
  el('#orders-info').textContent = !payments
    ? t(
        'Gagal memuat riwayat. Periksa status langganan untuk mencoba lagi.',
        'Could not load payment history. Check subscription status to retry.',
      )
    : payments.length
      ? t(
          'Maksimal 24 pesanan terbaru. Buka nomor pesanan untuk melihat detail dan bukti.',
          'Up to 24 recent orders. Open an order for details and receipts.',
        )
      : t('Belum ada pesanan.', 'No orders yet.')
  el('#orders').replaceChildren(
    ...(payments ?? []).map((p) => {
      const row = node('li'),
        a = node('a')
      a.href = withIntent(u.status, { order: p.id, ...pending })
      a.append(
        node('strong', '#' + p.id.slice(0, 8)),
        node('span', date(p.created, lang)),
        node('span', duration(p.months, lang)),
        node('span', money(p.amount, lang)),
        node('span', labels[p.status]),
      )
      row.append(a)
      const order = data?.orders.find((order) => order.orderId === p.id)
      if (order && p.status === 'paid') refunds?.append(row, order)
      return row
    }),
  )
}
function render(data: Membership) {
  sub = data
  workspace.hidden = logout.hidden = false
  savedCount()
  login.hidden = true
  const paid = moment(data.paidThrough, lang)
  const descriptions = {
    free: t(
      'Galeri dan kode gratis. Pilih Pro untuk membuat papan proyek.',
      'Gallery and code are free. Choose Pro to create boards.',
    ),
    pending: t(
      'Menunggu pembayaran. Periksa pesanan sebelum membayar lagi.',
      'Payment pending. Check the order before paying again.',
    ),
    failed: t('Pembayaran gagal. Galeri tetap terbuka.', 'Payment failed. The gallery stays open.'),
    paid: data.autoRenew
      ? t('Tagihan berikutnya ', 'Next payment ') +
        money(data.amount, lang) +
        t(' pada ', ' on ') +
        paid +
        '.'
      : t('Manual. Akses sampai ', 'Manual. Access until ') +
        paid +
        '. ' +
        (data.pendingOrder
          ? t('Perpanjangan menunggu pembayaran.', 'Renewal payment pending.')
          : data.discounted
            ? t(
                'Diskon berlaku satu periode. Beli lagi setelah akses berakhir.',
                'The discount applies to one term. Buy again after access ends.',
              )
            : t('Perpanjang pada tujuh hari terakhir.', 'Renew in the last seven days.')),
    cancelled:
      t('Perpanjangan dihentikan. Pro aktif sampai ', 'Renewal off. Pro active until ') + paid + '.',
    retrying:
      t('Pembayaran tertunda. Pulihkan sebelum ', 'Payment pending. Recover before ') +
      moment(data.graceUntil, lang) +
      '.',
    expired: data.readable
      ? t('Akses berakhir. Baca dan ekspor sampai ', 'Access ended. Read and export until ') +
        moment(data.readUntil, lang) +
        '.'
      : t('Masa akses berakhir.', 'Access ended.'),
  }
  el('#plan').textContent = data.active ? 'Pro · ' + duration(data.months, lang) : t('Gratis', 'Free')
  el('#plan-info').textContent =
    descriptions[data.state] +
    (data.review ? ' ' + t('Pembayaran dalam pemeriksaan.', 'Payment under review.') : '')
  el('#summary-plan').textContent = data.active
    ? 'Pro'
    : data.state === 'expired'
      ? t('Pro berakhir', 'Pro expired')
      : t('Gratis', 'Free')
  el('#summary-detail').textContent = data.active
    ? data.state === 'retrying'
      ? descriptions.retrying
      : t('Paket ', 'Plan · ') +
        duration(data.months, lang) +
        t(', aktif hingga ', ', active until ') +
        paid +
        '.'
    : data.state === 'free'
      ? t(
          'Cari contoh dan unduh kode dari galeri tanpa biaya.',
          'Explore examples and download code from the gallery for free.',
        )
      : descriptions[data.state]
  const local = identity?.mode === 'local'
  el('#plan-time').textContent = local
    ? t('Waktu uji · ', 'Test time · ') + moment(data.currentTime, lang)
    : ''
  el('#upgrade-plan').hidden = data.active || !!data.pendingOrder || data.review
  el<HTMLAnchorElement>('#upgrade-plan').href = withIntent(u.pro, pending)
  el('#checkout-area').hidden = data.active
  el('#plans').hidden = !!data.pendingOrder || data.review
  el<HTMLAnchorElement>('#plans').href = withIntent(u.pro, pending)
  el('#projects').hidden = !data.readable
  el('#clock-controls').hidden = !local || !data.active || data.review
  for (const btn of all('[data-operation]')) {
    const action = btn.dataset.operation
    btn.hidden =
      action === 'window'
        ? data.renewal !== 'manual' || !!data.pendingOrder || data.canExtend
        : action !== 'expire' && (!data.autoRenew || data.state !== 'paid')
  }
  el('#cancel-plan').hidden = !data.autoRenew || data.state === 'pending'
  const extend = el<HTMLAnchorElement>('#extend')
  extend.hidden = !data.canExtend
  extend.href = withIntent(u.checkout, { ...pending, months: data.months })
  const order = el<HTMLAnchorElement>('#order-link')
  order.hidden = !data.pendingOrder
  if (data.pendingOrder) order.href = withIntent(u.status, { ...pending, order: data.pendingOrder })
}
async function optional<T>(path: string) {
  try {
    return await api<T>(path)
  } catch (error) {
    if (error instanceof Error && ['session', 'changed'].includes(error.message)) throw error
    return undefined
  }
}
function showProfile(profile?: { name: string }) {
  profileName.disabled = !profile
  saveName.disabled = true
  currentName = profileName.value = profile?.name ?? ''
  el('#display-name').textContent = currentName || t('Profil saya', 'My profile')
  el('.account-initial').textContent =
    Array.from(currentName || identity?.email || '')[0]?.toUpperCase() || 'H'
  profileNote.textContent = profile
    ? t(
        'Nama ini hanya tampil di akun Anda. Maksimal 80 karakter.',
        'Only shown in your account. Up to 80 characters.',
      )
    : t(
        'Gagal memuat nama. Pilih Periksa status untuk mencoba lagi.',
        'Could not load your name. Select Check status to retry.',
      )
}
profileName.oninput = () => {
  profileName.setCustomValidity('')
  saveName.disabled = profileName.value.trim() === currentName
}
el<HTMLFormElement>('#profile-form').onsubmit = (e) => {
  e.preventDefault()
  const name = profileName.value.trim()
  if (!name || name.length > 80 || /[\p{Cc}\p{Cf}]/u.test(name) || !name.isWellFormed()) {
    profileName.setCustomValidity(
      t(
        'Gunakan nama yang dapat dibaca, hingga 80 karakter.',
        'Enter a readable name of up to 80 characters.',
      ),
    )
    profileName.reportValidity()
    return
  }
  if (saveName.disabled || !identity) return
  void task(async () => {
    showProfile(await api<{ name: string }>('me/profile', 'POST', { name }))
    profileNote.textContent = t('Nama disimpan.', 'Name saved.')
    afterTask(profileName)
  })
}
let creditVersion = 0
async function refreshCredits() {
  const version = ++creditVersion
  const owner = identity?.owner
  if (!owner) return
  const container = el('#account-balance')
  const history = el('#credit-history')
  container.textContent = t('Memeriksa kredit…', 'Checking credits…')
  history.replaceChildren()
  el('#credit-activity').hidden = true
  const result = await optional<CreditHistory>('me/credits?history=1').catch(() => undefined)
  if (version !== creditVersion || identity?.owner !== owner) return
  if (result) {
    balanceLine(container, result)
    creditActivity(
      history,
      result,
      (id, reason) =>
        void task(async () => {
          await api('me/credits/report', 'POST', { id, reason })
          await refreshCredits()
          announce(
            t(
              'Laporan kredit diterima. Lihat status di riwayat.',
              'Report received. Track it in credit history.',
            ),
          )
        }),
    )
    el('#credit-activity').hidden = false
  } else {
    const retry = node('button', t('Coba lagi', 'Retry'), 'text-link')
    retry.onclick = refreshCredits
    container.replaceChildren(t('Saldo belum tersedia. ', 'Balance unavailable. '), retry)
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !workspace.hidden) void refreshCredits()
})
function showPrivacy(state?: PrivacyState) {
  privacy = state
  if (!proEnabled) {
    const archived = !!(state?.retained || state?.pending)
    el('#data-export').hidden = el('#data-delete').hidden = !archived
  }
}
async function refresh(data?: Membership) {
  const version = sessionVersion
  if (!projects) {
    const [profile, state] = await Promise.all([
      optional<{ name: string }>('me/profile'),
      optional<PrivacyState>('me/privacy'),
    ])
    if (version !== sessionVersion) throw Error('changed')
    showProfile(profile)
    showPrivacy(state)
    workspace.hidden = logout.hidden = false
    login.hidden = true
    savedCount()
    return
  }
  const [current, orders, requests, state, profile] = await Promise.all([
    data ?? api<Membership>('me/subscription'),
    optional<Payment[]>('billing/orders'),
    optional<Refunds>('me/refunds'),
    optional<PrivacyState>('me/privacy'),
    data ? undefined : optional<{ name: string }>('me/profile'),
  ])
  if (version !== sessionVersion) throw Error('changed')
  if (!data) showProfile(profile)
  showPrivacy(state)
  payments = orders
  render(current)
  void refreshCredits()
  refunds?.close()
  showRefunds(requests)
  await projects.load(state?.pending ? { ...current, active: false, readable: false } : current)
  if (state?.pending) {
    el('#projects').hidden = true
    el('#checkout-area').hidden = true
  }
  el('#board-pause').hidden = !state?.pending
  if (draft && previousOwner === identity?.owner && current.active && !state?.pending) {
    projects.recover(draft)
    announce(t('Draf dipulihkan. Periksa lalu simpan.', 'Draft restored. Review and save it.'))
  }
  draft = null
  previousOwner = undefined
}
async function boot() {
  el('#account-loading').hidden = false
  const info = await api<AuthStatus & { legacy?: boolean }>('auth/status')
  window.dispatchEvent(new Event('identitychange'))
  const local = info.mode === 'local'
  el('.test-notice').hidden = !local
  if (!info.signedIn && projects?.pending) {
    try {
      await projects.loadPicker()
    } catch {
      announce(message(new Error('offline')), true)
    }
  }
  if (info.mode === 'disabled') {
    el('#offline').hidden = false
    return
  }
  if (!info.signedIn) {
    if (draft) {
      suspend()
      announce(message(new Error('session')), true)
      return
    }
    login.hidden = false
    return
  }
  identity = info
  el('#account-email').textContent = el('#profile-email').textContent = info.email ?? ''
  el('#email-status').textContent =
    (local
      ? t('Email uji terverifikasi · ', 'Verified test email · ')
      : t('Email terverifikasi · ', 'Verified email · ')) + info.email
  el('#google-status').textContent = info.legacy
    ? t('Akun lama menggunakan kunci uji.', 'Legacy accounts use a test key.')
    : !local
      ? info.google
        ? t('Google tertaut.', 'Google is linked.')
        : t('Google belum tertaut.', 'Google is not linked.')
      : info.google
        ? t('Google simulasi tertaut.', 'Simulated Google is linked.')
        : t('Google simulasi belum tertaut.', 'Simulated Google is not linked.')
  el('#toggle-google').hidden =
    !!info.legacy ||
    !!info.googleOnly ||
    (import.meta.env.DEV && el('#toggle-google').hasAttribute('data-managed'))
  el('#toggle-google span').textContent = info.google
    ? t('Lepas Google', 'Unlink Google')
    : t('Tautkan Google', 'Link Google')
  await refresh()
  if (new URLSearchParams(location.search).has('authError')) announce(message(new Error('google')), true)
  navigate(!!location.hash)
  if (location.hash && !workspace.hidden)
    afterTask(
      el(
        proEnabled && location.hash === '#board-name' && !el('#editor').hidden
          ? '#board-name'
          : '#' + jump.value,
      ),
    )
}
el('#data-export').onclick = () =>
  task(async () => {
    const data = await api('me/privacy', 'POST', { action: 'export' })
    const file = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = file
    link.download = 'hoverli-boards.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(file), 15000)
    announce(
      t(
        'Unduhan pribadi dimulai. Simpan berkas di tempat aman.',
        'Private download started. Keep this file safe.',
      ),
    )
  })
el('#data-delete').onclick = () =>
  task(async () => {
    if (!identity || (projects && !(await projects.discard()))) return
    const { pending } = await api<PrivacyState>('me/privacy')
    const ok = pending
      ? await ask(
          t('Batalkan penghapusan?', 'Cancel deletion?'),
          t('Dijadwalkan setelah ', 'Scheduled after ') +
            moment(pending.dueAt, lang) +
            t('. Tautan lama tetap dicabut.', '. Previously revoked links stay revoked.'),
        )
      : await ask(
          t('Hapus semua papan setelah 24 jam?', 'Delete all boards after 24 hours?'),
          t(
            'Semua tautan segera dicabut. Unduh data sebelum melanjutkan. Batalkan melalui menu ini sebelum tenggat.',
            'All links will be revoked now. Download your data first. Return here to cancel before the deadline.',
          ),
        )
    if (!ok) return
    const result = await api<PrivacyState>(
      'me/privacy',
      'POST',
      pending ? { action: 'cancel', id: pending.id } : { action: 'erase-boards', confirmed: true },
    )
    await refresh()
    announce(
      result.pending
        ? t('Penghapusan dijadwalkan setelah ', 'Deletion scheduled after ') +
            moment(result.pending.dueAt, lang)
        : t('Penghapusan dibatalkan.', 'Deletion cancelled.'),
    )
  })
el('#toggle-google').onclick = () =>
  task(async () => {
    if (!identity || (projects && !(await projects.discard()))) return
    if (
      !(await ask(
        el('#toggle-google').textContent || '',
        identity.mode === 'production'
          ? t(
              'Masukkan kode baru dari email Anda. Untuk menautkan Google, pilih akun dengan alamat email yang sama.',
              'Enter a new code from your email. To link Google, choose an account with the same email address.',
            )
          : t(
              'Konfirmasi melalui kode baru di kotak masuk uji. Metode email tetap aktif.',
              'Confirm with a new code in the test inbox. Email stays active.',
            ),
      ))
    )
      return
    await api('auth/code', 'POST', {
      alias: identity.email,
      language: lang,
      purpose: identity.google ? 'unlink' : 'link',
      destination: { ...pending, section: 'methods' },
    })
    location.assign(u.verify)
  })
function signOut(allDevices: boolean) {
  task(async () => {
    if (projects && !(await projects.discard())) return
    if (
      allDevices &&
      !(await ask(
        t('Keluar dari semua perangkat?', 'Sign out on all devices?'),
        t(
          'Anda perlu masuk lagi, termasuk di perangkat ini.',
          'You will need to sign in again, including on this device.',
        ),
      ))
    )
      return
    await api(allDevices ? 'auth/logout-all' : 'auth/logout', 'POST', {})
    reset()
    previousOwner = undefined
    draft = null
    window.dispatchEvent(new Event('identitychange'))
    login.hidden = false
    announce(t('Anda sudah keluar.', 'Signed out.'))
    afterTask(signin)
  })
}
logout.onclick = () => signOut(false)
el('#logout-all').onclick = () => signOut(true)
recovery.onclick = () =>
  task(async () => {
    if (projects && !(await projects.discard())) return
    reset()
    await boot()
  })
if (proEnabled) el('#refresh').onclick = recovery.onclick
for (const button of all('[data-operation]')) {
  button.onclick = () =>
    task(async () => {
      if (!sub || (projects && !(await projects.discard()))) return
      const action = button.dataset.operation
      if (
        action === 'expire' &&
        !(await ask(
          t('Lewati masa aktif uji?', 'Advance beyond expiry?'),
          t('Semua tautan proyek ini akan ditutup.', 'This closes all project links.'),
        ))
      )
        return
      const next = await api<Membership>('billing/simulate', 'POST', {
        id: sub.id,
        orderId: sub.pendingOrder || undefined,
        cycle: sub.cycle,
        action,
      })
      await refresh(next)
      announce(el('#plan-info').textContent || '')
    })
}
if (proEnabled) {
  el('#cancel-plan').onclick = () =>
    task(async () => {
      if (!sub || (projects && !(await projects.discard()))) return
      const explanation =
        sub.state === 'paid'
          ? t(
              'Tagihan berikutnya dibatalkan. Akses tetap aktif sampai ',
              'The next charge stops. Access remains active until ',
            ) +
            moment(sub.paidThrough, lang) +
            '.'
          : t(
              'Percobaan ulang dan masa tenggang akan berakhir sekarang.',
              'Retries and the grace period will end now.',
            )
      if (
        !(await ask(
          t('Hentikan perpanjangan ', 'Stop renewal of ') + money(sub.amount, lang) + '?',
          explanation,
        ))
      )
        return
      await refresh(await api<Membership>('billing/cancel', 'POST', { id: sub.id }))
      announce(el('#plan-info').textContent || '')
    })
}
onSessionChange(() => {
  if (!identity) return
  if (confirm.open) confirm.close()
  suspend()
  announce(message(new Error('changed')), true)
})
addEventListener('pagehide', () => {
  workspace.hidden = true
})
addEventListener('pageshow', (e) => {
  if (e.persisted) {
    reset()
    void task(boot)
  }
})
void task(boot)
