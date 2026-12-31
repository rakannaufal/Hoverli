import { voucherField } from './voucher'
import { el, all, node, t, lang } from './dom'
import { routes, other } from '../lib/shared'
import { siteName } from '../lib/brand.mjs'
import {
  duration,
  plans,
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
import { api, message, withIntent, destination, onSessionChange } from './service'
import { startDemo } from './payment-demo'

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
let stopDemo: (() => void) | undefined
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
const defaultMode = el('#payment-mode').textContent
const isLive = (provider: string) => provider === 'doku-live' || provider === 'xendit-live'
const gateway = (provider: string) => (provider.startsWith('doku-') ? 'DOKU' : 'Xendit')
// A missing checkout response enters review before DOKU allows the first status lookup.
const canRecheck = (order: Payment) =>
  order.status === 'pending' || (order.status === 'review' && order.provider.startsWith('doku-'))
function displayMode(provider: string) {
  const live = isLive(provider)
  const name = gateway(provider)
  const method = provider.startsWith('doku-') ? 'DOKU (VA Mandiri)' : name
  el('#zero-charge').hidden = live
  el('#payment-mode').textContent = live
    ? t(
        `Bayar satu kali melalui ${method}. Masukkan data pembayaran hanya di halaman ${name}.`,
        `Pay once through ${method}. Enter payment details only on the ${name} checkout page.`,
      )
    : provider === 'xendit-test' || provider === 'doku-test'
      ? t(
          `Uji ${method}. Gunakan data uji saja. Tidak ada tagihan nyata.`,
          `${method} test mode. Use test details only. No real charges.`,
        )
      : t(
          'Simulasi lokal. Tidak ada uang yang berpindah. Jangan masukkan data kartu atau rekening.',
          'Local simulation. No money changes hands. Never enter card or bank details.',
        )
}
el<HTMLAnchorElement>('#manage').href = manage
if (checkout) el<HTMLAnchorElement>('#leave-payment').href = revise
redirect.href = withIntent(u.login, intent)
url.href = withIntent(checkout ? alt.checkout : alt.status, intent)

function showGuard(title: string, body: string, href: string, label: string) {
  purchase.hidden = true
  guard.removeAttribute('data-preview')
  if (checkout) el('#terms-preview').hidden = true
  el('#guard-title').textContent = title
  el('#guard-reason').textContent = body
  const link = el<HTMLAnchorElement>('#proceed')
  link.href = href
  link.textContent = label
  guard.hidden = false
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
    if (!checkout) {
      const pay = el<HTMLAnchorElement>('#pay-provider')
      pay.hidden = true
      pay.removeAttribute('href')
      el('#void').hidden = true
    }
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
      (canRecheck(payment) || payment.status === 'retrying') &&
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
  const discount = plan.discount || 0
  el('#price').textContent = price(plan.amount + discount)
  el('#discount-caption').hidden = el('#discount').hidden = !discount
  el('#discount').textContent = price(-discount)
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
function requestQuote(months: Quote['months'], code?: string) {
  return code
    ? api<Quote>('billing/quote', 'POST', { months, voucher: code })
    : api<Quote>('billing/quote?months=' + months)
}
const voucher = checkout
  ? voucherField('#voucher', async (code) => {
      if (busy || uncertain) throw Error('billing')
      const submit = el<HTMLButtonElement>('#submit')
      submit.disabled = true
      const current = offer
      try {
        const next = await requestQuote(current.months, code)
        if (current !== offer || purchase.hidden || busy) throw Error('changed')
        offer = next
        drawQuote()
        return next.discount || 0
      } finally {
        submit.disabled = false
      }
    })
  : null
function markTerm() {
  const picker = el('#account-plan')
  el('fieldset', picker).hidden = offer.extending
  for (const radio of all<HTMLInputElement>('input', picker))
    radio.checked = Number(radio.value) === offer.months
  all('.term-track i', picker).forEach((mark, i) => {
    mark.classList.toggle('filled', i < offer.months)
  })
}
function drawQuote() {
  markTerm()
  el('#voucher').hidden = offer.extending
  voucher?.display(offer.discount || 0)
  if (offer.voucher) method = 'single'
  displayMode(offer.provider)
  summary(offer, offer.startsAt, offer.endsAt)
  el('#submit').textContent =
    (offer.provider === 'local'
      ? t('Simulasikan pembayaran ', 'Simulate payment of ')
      : t('Buat pesanan ', 'Place order for ')) + price(offer.amount)
  el('#total-consent').textContent = isLive(offer.provider)
    ? t(
        'Saya menyetujui syarat penggunaan dan total pembayaran ini.',
        'I accept the terms of use and this payment total.',
      )
    : t(
        'Saya menyetujui syarat penggunaan dan total pembayaran simulasi ini.',
        'I accept the terms of use and this simulated total.',
      )
  el('#timing').textContent =
    t(
      'Perkiraan jika dibayar sekarang. Tanggal mengikuti waktu pelunasan. Harga ini berlaku hingga ',
      'Estimate for payment now. Dates depend on confirmation time. This quote expires at ',
    ) +
    stamp(new Date(offer.validUntil).toISOString()) +
    (offer.voucher
      ? t(
          '. Kuota ditahan saat pesanan dibuat. Beli lagi setelah masa aktif berakhir.',
          '. A spot is reserved when the order is created. Buy again after access ends.',
        )
      : '.')
  const change = el<HTMLAnchorElement>('#revise')
  change.hidden = offer.extending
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
    voucher: offer.voucher,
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
    if (
      error instanceof Error &&
      ['session', 'quote', 'billing', 'invalid', 'voucher'].includes(error.message)
    )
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
function drawPayment(checkoutUrl: string | null, canCancel = true) {
  const name = gateway(payment.provider)
  displayMode(payment.provider)
  const current = sub.pendingOrder === payment.id
  const open = current && ['pending', 'retrying'].includes(payment.status)
  summary(payment, payment.start, payment.end)
  el('#reference').textContent = payment.id
  el('#order-method').textContent = methodLabel(payment.method, lang)
  el('#order-renewal').textContent = renewalLabel(payment.renewal)
  const [title, body] = labels[payment.status]
  el('#status-title').textContent = title
  const local = payment.provider === 'local'
  el('#status-note').textContent =
    !local && payment.status === 'paid'
      ? t('Bukti pembayaran tersedia di bawah.', 'Your receipt is available below.')
      : !local && open && !checkoutUrl
        ? t(
            `Menunggu konfirmasi ${name}. Simpan referensi ini dan periksa lagi.`,
            `Waiting for ${name}. Keep this reference and check again.`,
          )
        : body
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
  el('#simulation').hidden = !local || !open || sub.review
  const pay = el<HTMLAnchorElement>('#pay-provider')
  pay.hidden = local || !open || sub.review || !checkoutUrl
  pay.textContent = t('Bayar di ', 'Pay on ') + name
  if (!pay.hidden && checkoutUrl) pay.href = checkoutUrl
  else pay.removeAttribute('href')
  el('#void').hidden =
    !canCancel || !open || sub.review || payment.status !== 'pending' || (!local && !checkoutUrl)
  el('#receipt').hidden = payment.status !== 'paid'
  const boards = el<HTMLAnchorElement>('#boards')
  boards.hidden = !sub.readable
  boards.href = withIntent(u.account, pick) + '#boards'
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
  let result = await api<Payment>('billing/orders/' + intent.order)
  let checkoutUrl: string | null = null
  let canCancel = true
  if (result.provider !== 'local' && canRecheck(result)) {
    const provider = await api<{
      checkoutUrl: string | null
      canCancel?: boolean
    }>('billing/refresh', 'POST', {
      orderId: intent.order,
    })
    checkoutUrl = provider.checkoutUrl
    canCancel = provider.canCancel !== false
    result = await api<Payment>('billing/orders/' + intent.order)
  }
  sub = await api<Membership>('me/subscription')
  payment = result
  uncertain = false
  drawPayment(checkoutUrl, canCancel)
}
async function boot() {
  stopDemo?.()
  stopDemo = undefined
  checks = 0
  guard.hidden = true
  el('#payment-mode').textContent = defaultMode
  const info = await api<AuthStatus>('auth/status')
  el('#manage').hidden = info.mode === 'disabled'
  if (!checkout) el<HTMLAnchorElement>('#leave-payment').href = info.mode === 'disabled' ? u.pro : manage
  const closed =
    info.mode === 'disabled' ||
    (info.mode === 'production' && info.payments !== 'live' && info.payments !== 'test')
  if (checkout && closed && !params.has('months') && !params.has('order') && !intent.months)
    intent.months = plans[0].months
  const preview = checkout && plans.find((plan) => plan.months === intent.months)
  if (preview && closed && !info.signedIn) return previewTerm(preview)
  if (info.mode === 'disabled')
    return showGuard(
      t('Pembayaran belum dibuka', 'Payments are not available yet'),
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
  if (preview && closed) return previewTerm(preview)
  offer = await requestQuote(intent.months)
  drawQuote()
}
function previewTerm(plan: (typeof plans)[number]) {
  showGuard('', '', revise, t('Kembali ke pilihan paket', 'Back to plans'))
  el('#payment-mode').textContent = t(
    'Pembayaran belum dibuka. Demo ini tidak menagih atau mengaktifkan Pro.',
    'Payments are closed. This demo won’t charge you or activate Pro.',
  )
  guard.dataset.preview = ''
  stopDemo = startDemo(plan, (selected) => {
    intent.months = selected.months
    url.href = withIntent(alt.checkout, intent)
    redirect.href = withIntent(u.login, intent)
    history.replaceState(history.state, '', withIntent(u.checkout, intent))
  })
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
    siteName +
      ' · ' +
      (isLive(payment.provider)
        ? t('Bukti pembayaran', 'Payment receipt')
        : t('Bukti simulasi', 'Simulation receipt')),
    payment.id,
    'Pro · ' + duration(payment.months, lang),
    stamp(payment.paidAt),
    methodLabel(payment.method, lang),
    renewalLabel(payment.renewal),
    ...(payment.discount
      ? [
          t('Harga Pro ', 'Pro price ') + price(payment.amount + payment.discount),
          t('Diskon voucher ', 'Voucher discount ') + price(-payment.discount),
        ]
      : []),
    price(payment.amount),
    stamp(payment.start) + ' / ' + stamp(payment.end),
    t('Tagihan nyata ', 'Actual charge ') + price(isLive(payment.provider) ? payment.amount : 0),
  ].join('\n')
  const link = node('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  link.download = 'guide-' + payment.id + '.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 15000)
}
if (checkout) {
  el('#account-plan').onchange = (event) => {
    const input = event.target
    if (!(input instanceof HTMLInputElement)) return
    const next = plans.find((plan) => plan.months === Number(input.value))
    if (!next || busy || uncertain || offer.extending || !voucher?.ready()) return markTerm()
    // A term change requires a fresh signed quote. Never drop a discount silently.
    void work(async () => {
      review()
      try {
        const updated = await requestQuote(next.months, offer.voucher)
        if (purchase.hidden) return
        offer = updated
        intent.months = updated.months
        redirect.href = withIntent(u.login, intent)
        history.replaceState(history.state, '', withIntent(u.checkout, intent))
        drawQuote()
      } catch (error) {
        markTerm()
        throw error
      }
    }).then(() => {
      if (issue.hidden && !purchase.hidden) input.focus({ preventScroll: true })
    })
  }
  el<HTMLFormElement>('#checkout').onsubmit = (e) => {
    e.preventDefault()
    if (voucher?.ready()) void work(submit)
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
  stopDemo?.()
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
  stopDemo?.()
  guard.hidden = true
  purchase.hidden = true
})
addEventListener('pageshow', (e) => {
  if (e.persisted) void work(boot)
})
void work(boot)
