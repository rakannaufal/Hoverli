import { el, lang, node, t } from './dom'
import { type api, message } from './service'
import { date, money, moment } from '../lib/pro'
import type { ask, task, announce } from './account'

const reasons = {
  duplicate: t('Pembayaran ganda', 'Duplicate charge'),
  mistake: t('Salah membeli paket', 'Bought the wrong plan'),
  service: t('Masalah layanan', 'Service issue'),
  other: t('Alasan lain', 'Other'),
}
export const refundStatus = {
  requested: t('Pengajuan diterima', 'Request received'),
  proposed: t('Sedang ditinjau', 'Under review'),
  approved: t('Disetujui, pencairan belum terkonfirmasi', 'Approved, payout not yet confirmed'),
  rejected: t('Ditolak', 'Rejected'),
}
const rejection = {
  policy: t('Tidak memenuhi kebijakan pengembalian dana.', 'Outside the refund policy.'),
  duplicate: t('Sudah ada pengajuan yang sama.', 'Duplicate request.'),
  evidence: t('Bukti belum memadai.', 'Insufficient evidence.'),
}
type Order = { orderId: string; remaining: number; paidAt: string; blocked: boolean; amount: number }
type Case = {
  id: string
  orderId: string
  amount: number
  reason: keyof typeof reasons
  status: keyof typeof refundStatus
  createdAt: string
  decidedAt: string | null
  rejection: keyof typeof rejection | null
}
export type Refunds = { orders: Order[]; requests: Case[] }

export function refundControls(actions: {
  task: typeof task
  api: typeof api
  ask: typeof ask
  announce: typeof announce
  openPanel: (hash: string, focus?: boolean) => void
  afterTask: (control: HTMLElement) => void
  update: (data: Refunds) => void
}) {
  const form = el<HTMLFormElement>('#refund-form')
  const amount = el<HTMLInputElement>('#refund-amount')
  const reason = el<HTMLSelectElement>('#refund-reason')
  const note = el('#refund-status')
  const list = el('#refund-list')
  let selected: Order | undefined
  let trigger: HTMLButtonElement | undefined
  let attempt: { payload: string; key: string } | undefined

  function close() {
    selected = undefined
    trigger = undefined
    form.reset()
    amount.setCustomValidity('')
    form.hidden = true
    el('#refund-order').textContent = el('#refund-limit').textContent = ''
  }
  function clear() {
    close()
    attempt = undefined
    list.replaceChildren()
    note.textContent = ''
  }
  function render(data?: Refunds) {
    list.replaceChildren()
    if (!data) {
      note.textContent = t(
        'Pengajuan belum bisa dimuat. Pilih Periksa pengajuan.',
        'Requests unavailable. Select Check requests.',
      )
      return
    }
    note.textContent = data.requests.length
      ? t(
          'Hingga 50 pengajuan terbaru. Simpan nomor kasus untuk tindak lanjut.',
          'Up to 50 recent requests. Keep your case number for follow-up.',
        )
      : data.orders.length
        ? t(
            'Belum ada pengajuan. Pilih pesanan lunas di riwayat pembayaran.',
            'No requests yet. Choose a paid order in payment history.',
          )
        : t('Belum ada pengajuan pengembalian dana.', 'No refund requests yet.')
    list.replaceChildren(
      ...data.requests.map((item) => {
        const row = node('li')
        const line = node('div', '', 'line')
        line.append(node('strong', refundStatus[item.status]), node('strong', money(item.amount, lang)))
        row.append(
          line,
          node('p', t('Kasus ', 'Case ') + item.id),
          node('p', t('Pesanan #', 'Order #') + item.orderId.slice(0, 8) + ' · ' + reasons[item.reason]),
          node('p', moment(item.createdAt, lang), 'notice'),
        )
        if (item.decidedAt)
          row.append(
            node('p', t('Keputusan · ', 'Decision · ') + moment(item.decidedAt, lang), 'notice'),
          )
        if (item.rejection) row.append(node('p', rejection[item.rejection]))
        return row
      }),
    )
  }
  function append(row: HTMLElement, order: Order) {
    if (order.blocked || order.remaining <= 0) {
      row.append(
        node(
          'p',
          order.blocked
            ? t('Dalam pemeriksaan. Pengajuan baru ditunda.', 'Under review. New requests are on hold.')
            : t(
                'Seluruh nilai pembayaran sudah diajukan.',
                'The full payment has already been claimed.',
              ),
          'notice',
        ),
      )
      return
    }
    const button = node('button', t('Ajukan pengembalian dana', 'Request refund'), 'plain')
    button.setAttribute('aria-label', button.textContent + ' · #' + order.orderId.slice(0, 8))
    button.setAttribute('aria-controls', 'refund-form')
    button.dataset.refund = order.orderId
    button.onclick = () => {
      if (selected?.orderId !== order.orderId) {
        close()
        selected = order
        trigger = button
        el('#refund-order').textContent =
          t('Pesanan #', 'Order #') + order.orderId.slice(0, 8) + ' · ' + date(order.paidAt, lang)
        el('#refund-limit').textContent =
          t('Dapat diajukan hingga ', 'Request up to ') +
          money(order.remaining, lang) +
          t(' dari pembayaran ', ' of the original ') +
          money(order.amount, lang) +
          '.'
        amount.value = String(order.remaining)
      }
      form.hidden = false
      actions.openPanel('#refunds', false)
      amount.focus({ preventScroll: true })
      amount.scrollIntoView({ block: 'center' })
      amount.select()
    }
    row.append(button)
  }
  el('#cancel-refund').onclick = () => {
    const previous = trigger
    close()
    actions.openPanel('#history', false)
    previous?.focus()
  }
  el('#check-refunds').onclick = () =>
    actions.task(async () => {
      const data = await actions.api<Refunds>('me/refunds')
      let changed = false
      if (selected) {
        const latest = data.orders.find((o) => o.orderId === selected?.orderId)
        if (!latest || latest.blocked || latest.remaining !== selected.remaining) {
          close()
          changed = true
        }
      }
      actions.update(data)
      if (selected)
        trigger =
          document.querySelector<HTMLButtonElement>(
            '[data-refund="' + CSS.escape(selected.orderId) + '"]',
          ) ?? undefined
      actions.announce(
        changed
          ? message(Error('billing'))
          : t('Status pengajuan diperbarui.', 'Request status updated.'),
      )
    })
  amount.oninput = () => amount.setCustomValidity('')
  form.onsubmit = (event) => {
    event.preventDefault()
    const order = selected
    const value = Number(amount.value)
    if (!order) return
    if (!Number.isSafeInteger(value) || value < 1 || value > order.remaining) {
      amount.setCustomValidity(
        t('Masukkan jumlah dari Rp1 hingga ', 'Enter an amount from IDR 1 to ') +
          money(order.remaining, lang) +
          '.',
      )
      amount.reportValidity()
      return
    }
    const choice = reason.value as keyof typeof reasons
    if (!Object.hasOwn(reasons, choice)) return
    void actions.task(async () => {
      const title = t('Ajukan ', 'Request ') + money(value, lang) + '?'
      const description =
        t('Pesanan #', 'Order #') +
        order.orderId.slice(0, 8) +
        ' · ' +
        reasons[choice] +
        t(
          '. Lanjutkan untuk mengirim pengajuan ke tim peninjau.',
          '. Continue to send this request for review.',
        )
      if (!(await actions.ask(title, description)) || selected !== order) return
      const payload = { orderId: order.orderId, amount: value, reason: choice }
      const signature = JSON.stringify(payload)
      if (attempt?.payload !== signature) attempt = { payload: signature, key: crypto.randomUUID() }
      try {
        const data = await actions.api<Refunds>('me/refunds', 'POST', {
          ...payload,
          requestKey: attempt.key,
        })
        if (selected !== order) return
        attempt = undefined
        close()
        actions.update(data)
        actions.announce(
          t(
            'Pengajuan terkirim. Pantau status di Pengembalian dana.',
            'Request submitted. Track its status under Refunds.',
          ),
        )
        actions.afterTask(el('#refunds'))
      } catch (error) {
        if (selected !== order) return
        if (error instanceof Error && ['session', 'changed'].includes(error.message)) throw error
        note.textContent =
          message(error) +
          ' ' +
          t('Periksa pengajuan sebelum mencoba lagi.', 'Check requests before trying again.')
        actions.announce(note.textContent, true)
      }
    })
  }
  return { append, render, clear, close }
}
