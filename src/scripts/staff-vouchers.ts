import { duration, money, moment, plans, type Months } from '../lib/pro'
import { lang, node, t } from './dom'
import { actorName, button, field, notice, table, type Run } from './staff-ui'

const statuses = {
  pending: t('Menunggu pemeriksaan', 'Pending review'),
  scheduled: t('Terjadwal', 'Scheduled'),
  active: t('Aktif', 'Active'),
  expired: t('Berakhir', 'Expired'),
  full: t('Kuota habis', 'Fully claimed'),
  rejected: t('Ditolak', 'Rejected'),
  paused: t('Dijeda', 'Paused'),
}
const commands = {
  'voucher-approve': t('Setujui', 'Approve'),
  'voucher-reject': t('Tolak', 'Reject'),
  'voucher-pause': t('Jeda', 'Pause'),
  'voucher-resume': t('Aktifkan lagi', 'Resume'),
}
type Campaign = {
  id: string
  code: string
  provider: string
  kind: 'percent' | 'fixed'
  value: number
  months: 0 | Months
  starts_at: string
  ends_at: string
  creator: string
  reviewer: string | null
  status: keyof typeof statuses
  quota: number
  reserved: number
  paid: number
  sales: number
  discount: number
}
const rupiah = (value: number) => money(value, lang)
const stamp = (iso: string) => moment(iso, lang)
const term = (months: Campaign['months']) =>
  months ? duration(months, lang) : t('Semua durasi', 'All terms')
function codeField() {
  const input = node('input')
  input.maxLength = 24
  input.pattern = '[a-zA-Z0-9][a-zA-Z0-9\\-]{3,23}'
  input.placeholder = 'PRO2026'
  input.spellcheck = false
  input.oninput = () => {
    input.value = input.value.toUpperCase()
  }
  return input
}
function lines(...values: string[]) {
  const div = node('div', '', 'voucher-lines')
  values.forEach((value, i) => {
    div.append(i ? node('span', value) : node('strong', value))
  })
  return div
}

export async function renderVouchers(panel: HTMLElement, duty: string, run: Run) {
  const support = duty === 'support'
  const workspace = node('div', '', 'column voucher-panel')
  const feedback = notice('voucher-feedback')
  const results = node('div')
  const search = node('form', '', 'staff-form voucher-search')
  const query = codeField()
  query.required = support
  const find = button('vouchers', t('Cari', 'Search'))
  find.type = 'submit'
  const reset = button('voucher-reset', t('Tampilkan semua', 'Show all'))
  reset.hidden = support
  const tools = node('div', '', 'group')
  tools.append(find, reset)
  search.append(field('voucher-query', t('Cari kode lengkap', 'Find exact code'), query), tools)
  workspace.append(
    node(
      'p',
      support
        ? t(
            'Masukkan kode dari pelanggan untuk mengecek syarat dan statusnya.',
            'Enter the customer’s code to check eligibility and status.',
          )
        : t(
            'Satu voucher per pesanan, sekali per akun. Hanya untuk pembelian baru dengan metode sekali bayar.',
            'One voucher per order, once per account. New one-time purchases only.',
          ),
    ),
  )
  const create = node('details', '', 'voucher-create')
  if (duty === 'finance') {
    const toggle = node('summary', t('Buat voucher', 'Create voucher'))
    create.append(
      toggle,
      createForm(async (code, config) => {
        await run('voucher-create', code, config)
        create.open = false
        query.value = code
        toggle.focus()
        await list(0, t('Diajukan ke Pemeriksa Keuangan.', 'Sent for finance review.'))
      }),
    )
    workspace.append(create)
  }
  workspace.append(search, feedback, results)
  panel.replaceChildren(workspace)
  let busy = false
  let page = 0
  let filter = ''
  search.onsubmit = (e) => {
    e.preventDefault()
    void list(0)
  }
  reset.onclick = () => {
    query.value = ''
    void list(0)
  }
  async function execute(task: () => Promise<void>) {
    if (busy || !panel.isConnected) return
    busy = true
    workspace.inert = true
    feedback.textContent = t('Memeriksa…', 'Checking…')
    try {
      await task()
    } catch (error) {
      feedback.textContent = error instanceof Error ? error.message : t('Coba lagi.', 'Try again.')
    } finally {
      busy = false
      workspace.inert = false
    }
  }
  async function list(next: number, success = '', action?: () => Promise<unknown>, paging = false) {
    const code = action || paging ? filter : query.value.toUpperCase()
    await execute(async () => {
      if (action) await action()
      const rows = (await run('vouchers', code, String(next))) as Campaign[]
      page = next
      filter = code
      const labels = [
        t('Kode dan status', 'Code and status'),
        t('Diskon', 'Discount'),
        t('Masa berlaku', 'Validity'),
      ]
      if (!support) labels.push(t('Penggunaan', 'Redemptions'), t('Pengelolaan', 'Management'))
      const grid = table(t('Daftar voucher', 'Vouchers'), labels)
      for (const item of rows.slice(0, 20)) {
        const offer = item.kind === 'fixed' ? rupiah(item.value) : item.value + '%'
        const cells = [
          lines(item.code, statuses[item.status], item.provider),
          lines(offer, term(item.months)),
          lines(stamp(item.starts_at), t('hingga ', 'until ') + stamp(item.ends_at)),
        ]
        if (!support) {
          const actions = node('div', '', 'group')
          const details = node('details')
          details.append(
            node('summary', t('Rincian', 'Details')),
            lines(
              t('Diajukan oleh ', 'Created by ') + actorName(item.creator),
              ...(item.reviewer
                ? [t('Diperiksa oleh ', 'Reviewed by ') + actorName(item.reviewer)]
                : []),
              t('Total diskon ', 'Total discounts ') + rupiah(item.discount),
              t('Pembayaran sebelum refund ', 'Paid before refunds ') + rupiah(item.sales),
              item.id,
            ),
          )
          const management = node('div', '', 'voucher-lines')
          management.append(details, actions)
          function add(op: keyof typeof commands) {
            const control = button(op, commands[op], op === 'voucher-approve')
            control.onclick = () => {
              const yes = button('confirm-voucher', t('Konfirmasi', 'Confirm'), true)
              const no = button('cancel-voucher', t('Batal', 'Cancel'))
              const prompt = node('div', '', 'group')
              prompt.append(
                node('strong', commands[op] + ' ' + item.code + ' · ' + offer + '?'),
                yes,
                no,
              )
              actions.replaceWith(prompt)
              no.onclick = () => {
                prompt.replaceWith(actions)
                control.focus()
              }
              yes.onclick = () =>
                void list(page, t('Status voucher diperbarui.', 'Voucher updated.'), () =>
                  run(op, item.id),
                )
              no.focus()
            }
            actions.append(control)
          }
          if (duty === 'reviewer' && item.status === 'pending') {
            add('voucher-approve')
            add('voucher-reject')
          }
          if (duty === 'finance') {
            if (['scheduled', 'active', 'full'].includes(item.status)) add('voucher-pause')
            if (item.status === 'paused') add('voucher-resume')
          }
          cells.push(
            lines(
              item.paid + ' / ' + item.quota + t(' lunas', ' paid'),
              item.reserved + t(' menunggu', ' pending'),
            ),
            management,
          )
        }
        grid.add(...cells)
      }
      const pager = node('div', '', 'group')
      for (const step of [-1, 1]) {
        if (step < 0 ? !page : rows.length <= 20) continue
        const move = button(
          step > 0 ? 'voucher-next' : 'voucher-prev',
          step > 0 ? t('Berikutnya', 'Next') : t('Sebelumnya', 'Previous'),
        )
        move.onclick = () => void list(page + step, '', undefined, true)
        pager.append(move)
      }
      results.replaceChildren(...(rows.length ? [grid.view, pager] : []))
      feedback.textContent =
        success ||
        (!rows.length
          ? t('Tidak ada voucher yang cocok.', 'No matching vouchers.')
          : t('Halaman ', 'Page ') + (page + 1) + ' · ' + rows[0]?.provider)
    })
    if (action || paging) {
      feedback.tabIndex = -1
      feedback.focus()
    }
  }
  if (!support) await list(0)
}

function createForm(send: (code: string, config: string) => Promise<void>) {
  const form = node('form', '', 'staff-form')
  const code = codeField()
  code.required = true
  const kind = node('select')
  kind.add(new Option(t('Persentase', 'Percentage'), 'percent'))
  kind.add(new Option(t('Nominal rupiah', 'Fixed amount in IDR'), 'fixed'))
  const months = node('select')
  for (const m of [0, 1, 6, 12] as const) months.add(new Option(term(m), String(m)))
  function amount(value: string, max: string) {
    const input = node('input')
    input.type = 'number'
    input.min = '1'
    input.max = max
    input.value = value
    input.required = true
    return input
  }
  const value = amount('20', '90'),
    quota = amount('50', '100000')
  function time(days: number) {
    const date = node('input')
    date.type = 'datetime-local'
    date.required = true
    date.value = new Date(Date.now() + (days * 24 + 7) * 3600000).toISOString().slice(0, 16)
    return date
  }
  const start = time(0),
    end = time(7)
  const preview = node('p')
  const issue = notice('voucher-form-issue')
  const submit = button('voucher-create', t('Ajukan untuk diperiksa', 'Submit for review'), true)
  submit.type = 'submit'
  form.append(
    field('voucher-code', t('Kode unik · 4–24 karakter', 'Unique code · 4–24 characters'), code),
    field('voucher-months', t('Paket Pro', 'Pro term'), months),
    field('voucher-kind', t('Jenis diskon', 'Discount type'), kind),
    field('voucher-value', t('Nilai diskon', 'Discount value'), value),
    field('voucher-quota', t('Kuota', 'Redemption limit'), quota),
    field('voucher-start', t('Mulai (WIB)', 'Starts (WIB)'), start),
    field('voucher-end', t('Berakhir (WIB)', 'Ends (WIB)'), end),
    node(
      'p',
      t(
        'Gunakan huruf, angka, atau tanda hubung. Harga akhir minimal Rp10.000. Durasi maksimal 366 hari.',
        'Use letters, numbers or hyphens. Minimum payable IDR 10,000. Valid for up to 366 days.',
      ),
    ),
    preview,
    issue,
    submit,
  )
  const seconds = (input: HTMLInputElement) => Date.parse(input.value + ':00+07:00') / 1000
  function check() {
    const selected = plans.filter((p) => !Number(months.value) || p.months === Number(months.value))
    const fixed = kind.value === 'fixed'
    value.max = String(
      fixed
        ? Math.min(...selected.map((p) => p.amount)) - 10000
        : Math.min(90, ...selected.map((p) => Math.floor(((p.amount - 10000) * 100) / p.amount))),
    )
    const now = seconds(start),
      until = seconds(end)
    end.setCustomValidity(
      until <= now || until * 1000 <= Date.now() || until - now > 366 * 86400
        ? t('Periksa tanggal berakhir.', 'Check the end date.')
        : '',
    )
    preview.textContent = value.validity.valid
      ? t('Harga akhir · ', 'Final price · ') +
        selected
          .map(
            (p) =>
              term(p.months) +
              ' ' +
              rupiah(p.amount - (fixed ? +value.value : Math.floor((p.amount * +value.value) / 100))),
          )
          .join(' · ')
      : t('Diskon maksimal ', 'Maximum discount ') + (fixed ? rupiah(+value.max) : value.max + '%')
  }
  form.oninput = check
  check()
  form.onsubmit = async (event) => {
    event.preventDefault()
    check()
    if (submit.disabled || !form.reportValidity()) return
    submit.disabled = true
    issue.textContent = t('Mengajukan…', 'Submitting…')
    try {
      await send(
        code.value.toUpperCase(),
        [kind.value, value.value, months.value, quota.value, seconds(start), seconds(end)].join('|'),
      )
      issue.textContent = ''
      code.value = ''
    } catch (error) {
      issue.textContent =
        error instanceof Error ? error.message : t('Periksa data voucher.', 'Check the voucher details.')
    } finally {
      submit.disabled = false
    }
  }
  return form
}
