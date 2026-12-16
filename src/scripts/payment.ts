import { el, all, node, t, lang } from './dom'
import { routes, other } from '../lib/shared'
import { siteName } from '../lib/brand.mjs'
import {
  duration,
  cadence,
  money,
  moment,
  methodLabel,
  type Quote,
  type Method,
  type Renewal,
  type AuthStatus,
  type Membership,
  type Payment,
} from '../lib/pro'
import { api, message, withIntent, destination, accountPath, onSessionChange } from './service'

const u = routes(lang),
  alt = routes(other(lang)),
  intent = destination(),
  pick = { add: intent.add, impl: intent.impl }
const checkout = el('#content').dataset.step === 'checkout'
const purchase = el('#purchase'),
  issue = el('#issue'),
  guard = el('#guard'),
  progress = el('#progress')
const url = el<HTMLAnchorElement>('[data-lang]'),
  redirect = el<HTMLAnchorElement>('#resume')
const params = new URLSearchParams(location.search)
let method = params.get('method') as Method | null
let renewal = params.get('renewal') as Renewal | null
let offer: Quote, payment: Payment, sub: Membership
let busy = false,
  requestKey = crypto.randomUUID(),
  timer = 0,
  checks = 0,
  uncertain = false
const price = (n: number) => money(n, lang)
const stamp = (date: string | null) => moment(date, lang)
const statusPath = (id: string) => withIntent(u.status, { ...pick, order: id })
const manage = withIntent(u.account, pick) + '#subscription'
const revise = withIntent(u.pro, pick) + '#plans'
el<HTMLAnchorElement>('#manage').href = manage
redirect.href = withIntent(u.login, intent)
url.href = withIntent(checkout ? alt.checkout : alt.status, intent)

function showGuard(title: string, body: string, href: string, label: string) {
  purchase.hidden = true
  guard.hidden = false
  el('#guard-title').textContent = title
  el('#guard-reason').textContent = body
  const link = el<HTMLAnchorElement>('#proceed')
  link.href = href
  link.textContent = label
}

async function work(fn: () => Promise<void>, background = false) {
  if (busy) return
  busy = true
  clearTimeout(timer)
  issue.hidden = true
  if (!background) {
    purchase.inert = true
    progress.textContent = t('Memeriksa status…', 'Checking status…')
  }
  try {
    await fn()
  } catch (error) {
    const code = error instanceof Error ? error.message : ''
    if (code === 'session' || code === 'changed' || code === 'missing') purchase.hidden = true
    if (code === 'session') window.dispatchEvent(new Event('identitychange'))
    guard.hidden = true
    issue.hidden = false
    redirect.hidden = code !== 'session'
    el('#message').textContent = uncertain
      ? t(
          'Hasil belum diketahui. Periksa pesanan ini sebelum membayar lagi.',
          'Outcome unknown. Check this order before paying again.',
        )
      : message(error)
    if (!background) el('#message').focus()
  } finally {
    busy = false
    purchase.inert = false
    progress.textContent = ''
    if (
      !checkout &&
      !purchase.hidden &&
      !document.hidden &&
      issue.hidden &&
      payment &&
      ['pending', 'retrying'].includes(payment.status) &&
      checks < 5
    ) {
      timer = window.setTimeout(
        () => {
          checks++
          void work(refresh, true)
        },
        Math.min(30000, 3000 * 2 ** checks),
      )
    }
  }
}
function summary(plan: Quote | Payment, start: string, end: string) {
  el('#plan').textContent = 'Pro · ' + duration(plan.months, lang)
  el('#period').textContent = stamp(start) + '\n' + t('sampai ', 'until ') + stamp(end)
  el('#price').textContent = price(plan.amount)
  el('#tax').textContent = price('tax' in plan ? plan.tax : 0)
  el('#fee').textContent = price('fee' in plan ? plan.fee : 0)
  el('#total').textContent = price(plan.amount + ('tax' in plan ? plan.tax + plan.fee : 0))
}
function option(
  name: string,
  value: string,
  label: string,
  text: string,
  checked: boolean,
  select: () => void,
) {
  const field = node('label')
  const radio = node('input')
  radio.type = 'radio'
  radio.name = name
  radio.value = value
  radio.required = true
  radio.checked = checked
  radio.onchange = select
  const title = node('span', label)
  if (text) title.append(node('small', text))
  field.append(radio, title)
  return field
}
const renewalLabel = (type: Renewal) =>
  type === 'automatic' ? t('Otomatis', 'Automatic') : t('Manual', 'Manual')
function review() {
  requestKey = crypto.randomUUID()
  el<HTMLInputElement>('#terms').checked = false
  const consent = el<HTMLInputElement>('#consent')
  consent.checked = false
  const recurring = renewal === 'automatic'
  consent.disabled = !recurring
  el('#consent-field').hidden = !recurring
  el('#consent-text').textContent =
    t('Saya menyetujui pembayaran simulasi ', 'I agree to a simulated payment of ') +
    price(offer.amount) +
    t(' hari ini dan ', ' today and ') +
    cadence(offer.months, lang) +
    t(' sampai saya membatalkan. Berikutnya ', ' until cancelled. Next payment on ') +
    stamp(offer.endsAt) +
    '.'
  el('#policy').textContent = !renewal
    ? ''
    : recurring
      ? t(
          'Hentikan perpanjangan melalui Langganan sebelum tagihan berikut. Masa lunas tetap berlaku.',
          'Stop renewal under Subscription before the next payment. Paid time remains available.',
        )
      : t(
          'Bayar satu kali. Tanpa tagihan otomatis. Akses sampai ',
          'Pay once. No automatic charges. Access ends ',
        ) +
        stamp(offer.endsAt) +
        '.'
  const target = new URL(withIntent(alt.checkout, intent), location.origin)
  if (method) target.searchParams.set('method', method)
  if (renewal) target.searchParams.set('renewal', renewal)
  url.href = target.href
}
function chooseMethod(value: Method | null, preferred: Renewal | null = null) {
  method = value
  const allowed = value ? offer.methods[value] || [] : []
  renewal =
    allowed.length === 1
      ? allowed[0] || null
      : preferred && allowed.includes(preferred)
        ? preferred
        : null
  el('#renewal').hidden = allowed.length !== 2
  el('#ways').replaceChildren(
    ...(allowed.length === 2
      ? allowed.map((r) =>
          option(
            'renewal',
            r,
            renewalLabel(r),
            r === 'manual'
              ? t('Satu periode. Perpanjang sendiri.', 'One period. Renew it yourself.')
              : cadence(offer.months, lang),
            r === renewal,
            () => {
              renewal = r
              review()
            },
          ),
        )
      : []),
  )
  review()
}
function drawQuote() {
  summary(offer, offer.startsAt, offer.endsAt)
  el('#submit').textContent = t('Simulasikan pembayaran ', 'Simulate payment of ') + price(offer.amount)
  el('#timing').textContent =
    t(
      'Perkiraan jika dibayar sekarang. Tanggal mengikuti waktu pelunasan. Harga ini berlaku hingga ',
      'Estimate for payment now. Dates depend on confirmation time. This quote expires at ',
    ) +
    stamp(new Date(offer.validUntil).toISOString()) +
    '.'
  const change = el<HTMLAnchorElement>('#revise')
  change.hidden = offer.extending
  change.href = revise
  const methods = Object.keys(offer.methods) as Method[]
  if (!methods.length)
    return showGuard(
      t('Metode tidak tersedia', 'No methods available'),
      t('Pilih periode lain atau lihat bantuan.', 'Choose another period or view help.'),
      revise,
      t('Ubah periode', 'Change period'),
    )
  if (!method || !methods.includes(method)) method = null
  el('#methods').replaceChildren(
    ...methods.map((m) =>
      option(
        'method',
        m,
        methodLabel(m, lang),
        (offer.methods[m] || []).map(renewalLabel).join(t(' atau ', ' or ')),
        method === m,
        () => chooseMethod(m),
      ),
    ),
  )
  chooseMethod(method, renewal)
  guard.hidden = true
  purchase.hidden = false
}
async function submit() {
  if (!method || !renewal || uncertain) return
  if (Date.now() >= offer.validUntil) {
    purchase.hidden = true
    throw Error('quote')
  }
  const data = {
    requestKey,
    offer: offer.offer,
    terms: offer.terms,
    version: offer.version,
    validUntil: offer.validUntil,
    token: offer.token,
    accepted: el<HTMLInputElement>('#terms').checked,
    locale: lang,
    method,
    renewal,
    renewalConsent: el<HTMLInputElement>('#consent').checked,
  }
  uncertain = true
  try {
    const result = await api<{ orderId: string }>('billing/checkout', 'POST', data)
    location.assign(statusPath(result.orderId))
  } catch (error) {
    purchase.hidden = true
    if (error instanceof Error && ['session', 'quote', 'billing', 'invalid'].includes(error.message))
      uncertain = false
    throw error
  }
}
const labels: Record<Payment['status'], [string, string]> = {
  pending: [
    t('Menunggu pembayaran', 'Awaiting payment'),
    t('Periksa pesanan ini sebelum membayar lagi.', 'Check this order before paying again.'),
  ],
  retrying: [
    t('Perpanjangan tertunda', 'Renewal pending'),
    t(
      'Pulihkan pembayaran sebelum masa tenggang berakhir.',
      'Recover payment before the grace period ends.',
    ),
  ],
  paid: [
    t('Pembayaran lunas', 'Payment confirmed'),
    t('Bukti simulasi dapat diunduh di bawah.', 'Download your simulated receipt below.'),
  ],
  failed: [
    t('Pembayaran gagal', 'Payment failed'),
    t(
      'Periode ini belum dibayar. Galeri gratis tetap tersedia.',
      'This period is unpaid. The free gallery is still available.',
    ),
  ],
  cancelled: [
    t('Pesanan dibatalkan', 'Order cancelled'),
    t('Pesanan ini tidak menambah masa aktif.', 'This order did not add any paid time.'),
  ],
  expired: [
    t('Pesanan kedaluwarsa', 'Order expired'),
    t('Batas waktu pesanan telah lewat.', 'The payment window has closed.'),
  ],
  review: [
    t('Sedang diperiksa', 'Under review'),
    t(
      'Simpan referensi pesanan. Hubungi pengelola sebelum mencoba lagi.',
      'Keep the order reference. Contact the operator before trying again.',
    ),
  ],
}
function drawPayment() {
  const current = sub.pendingOrder === payment.id
  const open = current && ['pending', 'retrying'].includes(payment.status)
  summary(payment, payment.start, payment.end)
  el('#reference').textContent = payment.id
  el('#order-method').textContent = methodLabel(payment.method, lang)
  el('#order-renewal').textContent = renewalLabel(payment.renewal)
  const [title, body] = labels[payment.status]
  el('#status-title').textContent = title
  el('#status-note').textContent = body
  el('#timing').textContent = payment.paidAt
    ? t('Lunas pada ', 'Paid on ') + stamp(payment.paidAt)
    : open && payment.expires
      ? t('Bayar sebelum ', 'Pay by ') + stamp(payment.expires)
      : t('Dibuat pada ', 'Created on ') + stamp(payment.created)
  el('#entitlement').textContent = sub.graceUntil
    ? t('Tenggang sampai ', 'Grace until ') + stamp(sub.graceUntil)
    : sub.active
      ? (sub.autoRenew
          ? t('Tagihan berikutnya ', 'Next payment ')
          : t('Pro aktif sampai ', 'Pro active until ')) + stamp(sub.paidThrough)
      : sub.readable
        ? t('Baca dan ekspor sampai ', 'Read and export until ') + stamp(sub.readUntil)
        : t('Akun Gratis', 'Free account')
  el('#simulation').hidden = !open || sub.review
  el('#void').hidden = payment.status !== 'pending'
  el('#receipt').hidden = payment.status !== 'paid'
  const boards = el<HTMLAnchorElement>('#boards')
  boards.hidden = !sub.readable
  boards.href = accountPath(pick)
  const again = el<HTMLAnchorElement>('#again')
  again.hidden =
    !['failed', 'cancelled', 'expired'].includes(payment.status) ||
    !!sub.pendingOrder ||
    sub.review ||
    (sub.active && !sub.canExtend)
  again.href = withIntent(u.checkout, { ...pick, months: payment.months })
  purchase.hidden = false
  guard.hidden = true
}
async function refresh() {
  if (!intent.order) throw Error('missing')
  const result = await api<Payment>('billing/orders/' + intent.order)
  sub = await api<Membership>('me/subscription')
  payment = result
  uncertain = false
  drawPayment()
}
async function boot() {
  checks = 0
  const info = await api<AuthStatus>('auth/status')
  if (info.mode !== 'local')
    return showGuard(
      t('Layanan uji belum aktif', 'Test service unavailable'),
      t(
        'Galeri gratis dan contoh papan tetap tersedia.',
        'The free gallery and sample board are still available.',
      ),
      u.pro + '#sample',
      t('Buka contoh papan', 'View sample board'),
    )
  if (!info.signedIn) {
    location.replace(redirect.href)
    return
  }
  if (!checkout) return refresh()
  sub = await api<Membership>('me/subscription')
  uncertain = false
  if (sub.pendingOrder) {
    location.replace(statusPath(sub.pendingOrder))
    return
  }
  if (sub.review || (sub.active && (!sub.canExtend || sub.months !== intent.months)))
    return showGuard(
      sub.review
        ? t('Tagihan perlu diperiksa', 'Billing review needed')
        : t('Pro sudah aktif', 'Pro is active'),
      t(
        'Periksa langganan yang ada sebelum membeli periode lain.',
        'Check your existing subscription before buying another term.',
      ),
      manage,
      t('Kelola langganan', 'Manage subscription'),
    )
  if (!intent.months)
    return showGuard(
      t('Pilih durasi Pro', 'Select a Pro term'),
      t('Periksa harga lengkap dari setiap periode.', 'Review the full price for each period.'),
      revise,
      t('Lihat harga', 'View prices'),
    )
  offer = await api<Quote>('billing/quote?months=' + intent.months)
  drawQuote()
}
async function simulate(action: string) {
  uncertain = true
  try {
    if (action === 'void') await api('billing/void', 'POST', { orderId: payment.id })
    else
      await api('billing/simulate', 'POST', {
        id: payment.subscriptionId,
        orderId: payment.id,
        cycle: payment.number,
        action,
      })
    await refresh()
    el('#status-title').focus()
  } catch (error) {
    el('#simulation').hidden = true
    throw error
  }
}
function download() {
  if (payment.status !== 'paid') return
  const text = [
    siteName + ' · ' + t('Bukti simulasi lokal', 'Local simulation receipt'),
    payment.id,
    'Pro · ' + duration(payment.months, lang),
    stamp(payment.paidAt),
    methodLabel(payment.method, lang),
    renewalLabel(payment.renewal),
    price(payment.amount),
    stamp(payment.start) + ' / ' + stamp(payment.end),
    t('Tagihan nyata ', 'Actual charge ') + price(0),
  ].join('\n')
  const link = node('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  link.download = 'guide-' + payment.id + '.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 15000)
}
if (checkout) {
  el<HTMLFormElement>('#checkout').onsubmit = (e) => {
    e.preventDefault()
    void work(submit)
  }
} else {
  el('#receipt').onclick = download
  for (const btn of all('[data-action]'))
    btn.onclick = () => work(() => simulate(btn.dataset.action || ''))
  el('#void').onclick = () => work(() => simulate('void'))
  el('#refresh').onclick = () => work(refresh)
  document.addEventListener('visibilitychange', () => {
    clearTimeout(timer)
    if (!document.hidden && !purchase.hidden && checks < 5) void work(refresh, true)
  })
}
onSessionChange(() => {
  clearTimeout(timer)
  purchase.hidden = true
  issue.hidden = false
  guard.hidden = true
  redirect.hidden = true
  el('#message').textContent = message(new Error('changed'))
  window.dispatchEvent(new Event('identitychange'))
})
el('#check').onclick = () => work(boot)
addEventListener('pagehide', () => {
  clearTimeout(timer)
  purchase.hidden = true
})
addEventListener('pageshow', (e) => {
  if (e.persisted) void work(boot)
})
void work(boot)
