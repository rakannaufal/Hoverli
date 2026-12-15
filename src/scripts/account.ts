import { el, all, t, lang, node, copyText } from './dom'
import { routes, other } from '../lib/shared'
import {
  date,
  moment,
  money,
  duration,
  type Membership,
  type Payment,
  type AuthStatus,
} from '../lib/pro'
import { api, message, destination, withIntent, onSessionChange } from './service'
import { editor } from './editor'
const u = routes(lang),
  alt = routes(other(lang)),
  intent = destination()
const login = el('#login'),
  workspace = el('#workspace'),
  logout = el('#logout')
const notice = el('#message'),
  recovery = el('#recover'),
  review = el<HTMLDialogElement>('#review'),
  confirm = el<HTMLDialogElement>('#confirm')
const langLink = el<HTMLAnchorElement>('[data-lang]'),
  signin = el<HTMLAnchorElement>('#new-login')
let sub: Membership | undefined,
  identity: AuthStatus | undefined,
  busy = false
let focusAfter: HTMLElement | undefined
function afterTask(control: HTMLElement) {
  focusAfter = control
}
export function announce(message: string, error = false) {
  const area = review.open ? el('#share-message') : notice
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
  const host = review.open ? review : el('#content')
  const previous = document.activeElement as HTMLElement | null
  const controls = review.open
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
      if (review.open) review.close()
      suspend()
    }
    announce(message(err), true)
  } finally {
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
  const result = await copyText(button, value, () => value === field.value && review.open)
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
const projects = editor({ task, api, announce, ask, copy, afterTask })
let draft: ReturnType<typeof projects.suspend> = null,
  previousOwner: string | undefined
const pending = projects.pending ? { add: projects.pending.id, impl: projects.pending.engine } : {}
const access = { ...pending, section: intent.section }
signin.href = withIntent(u.login, access)
el<HTMLAnchorElement>('#new-register').href = withIntent(u.register, access)
langLink.href =
  withIntent(alt.account, pending) +
  (['#subscription', '#methods', '#boards'].includes(location.hash) ? location.hash : '')
if (projects.pending)
  el<HTMLAnchorElement>('#gallery-return').href = u.detail(
    projects.pending.id,
    'preview',
    projects.pending.engine,
  )
function reset() {
  sub = identity = undefined
  projects.clear()
  el('#orders').replaceChildren()
  for (const id of ['#email-status', '#google-status', '#plan-info', '#plan', '#plan-time'])
    el(id).textContent = ''
  for (const elem of [login, workspace, logout, el('#offline'), el('#session-note')]) elem.hidden = true
  signin.removeAttribute('target')
  signin.removeAttribute('rel')
}
function suspend() {
  if (identity?.owner) {
    draft = projects.suspend()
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
function receiptList(data: Payment[]) {
  el('#history').hidden = !data.length
  el('#orders').replaceChildren(
    ...data.map((p) => {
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
      return row
    }),
  )
}
function render(data: Membership) {
  sub = data
  workspace.hidden = logout.hidden = false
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
  el('#plan-time').textContent = t('Waktu uji · ', 'Test time · ') + moment(data.currentTime, lang)
  el('#checkout-area').hidden = data.active
  el('#plans').hidden = !!data.pendingOrder || data.review
  el<HTMLAnchorElement>('#plans').href = withIntent(u.pro, pending)
  el('#projects').hidden = !data.readable
  el('#clock-controls').hidden = !data.active || data.review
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
async function refresh(data?: Membership) {
  const current = data || (await api<Membership>('me/subscription'))
  render(current)
  receiptList(await api<Payment[]>('billing/orders'))
  await projects.load(current)
  if (draft && previousOwner === identity?.owner && current.active) {
    projects.recover(draft)
    announce(t('Draf dipulihkan. Periksa lalu simpan.', 'Draft restored. Review and save it.'))
  }
  draft = null
  previousOwner = undefined
}
async function boot() {
  const info = await api<AuthStatus & { legacy?: boolean }>('auth/status')
  window.dispatchEvent(new Event('identitychange'))
  if (info.mode !== 'local') {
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
  el('#email-status').textContent =
    t('Email uji terverifikasi · ', 'Verified test email · ') + info.email
  el('#google-status').textContent = info.legacy
    ? t('Akun lama menggunakan kunci uji.', 'Legacy accounts use a test key.')
    : info.google
      ? t('Google simulasi tertaut.', 'Simulated Google is linked.')
      : t('Google simulasi belum tertaut.', 'Simulated Google is not linked.')
  el('#toggle-google').hidden = !!info.legacy
  el('#toggle-google').textContent = info.google
    ? t('Lepas Google', 'Unlink Google')
    : t('Tautkan Google', 'Link Google')
  await refresh()
  if (['#subscription', '#methods', '#boards'].includes(location.hash))
    document.getElementById(location.hash.slice(1))?.scrollIntoView()
}
el('#toggle-google').onclick = () =>
  task(async () => {
    if (!identity || !(await projects.discard())) return
    if (
      !(await ask(
        el('#toggle-google').textContent || '',
        t(
          'Konfirmasi melalui kode baru di kotak masuk uji. Metode email tetap aktif.',
          'Confirm with a new code in the test inbox. Email stays active.',
        ),
      ))
    )
      return
    await api('auth/code', 'POST', {
      alias: identity.email,
      purpose: identity.google ? 'unlink' : 'link',
      destination: { ...pending, section: 'methods' },
    })
    location.assign(u.verify)
  })
logout.onclick = () =>
  task(async () => {
    if (!(await projects.discard())) return
    await api('auth/logout', 'POST', {})
    reset()
    previousOwner = undefined
    draft = null
    window.dispatchEvent(new Event('identitychange'))
    login.hidden = false
    announce(t('Sesi uji berakhir.', 'Signed out.'))
    afterTask(signin)
  })
recovery.onclick = el('#refresh').onclick = () =>
  task(async () => {
    if (!(await projects.discard())) return
    reset()
    await boot()
  })
for (const button of all('[data-operation]')) {
  button.onclick = () =>
    task(async () => {
      if (!sub || !(await projects.discard())) return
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
el('#cancel-plan').onclick = () =>
  task(async () => {
    if (!sub || !(await projects.discard())) return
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
