import { money, moment } from '../lib/pro'
import { lang, node, t } from './dom'
import { button, demoMode, field, notice, reference, table, type Run } from './staff-ui'

const providers = {
  local: t('Simulasi', 'Simulation'),
  'doku-test': t('DOKU uji', 'DOKU test'),
  'doku-live': t('DOKU nyata', 'DOKU live'),
  'xendit-test': t('Xendit uji', 'Xendit test'),
  'xendit-live': t('Xendit nyata', 'Xendit live'),
}
type Provider = keyof typeof providers
const metrics = {
  orders: t('Pesanan', 'Orders'),
  paid: t('Lunas', 'Paid'),
  pending: t('Menunggu', 'Pending'),
  cancelled: t('Batal', 'Cancelled'),
  failed: t('Gagal', 'Failed'),
  settled: t('Settlement tercatat', 'Settlements recorded'),
  unresolved: t('Kasus terbuka, semua periode', 'Open cases, all periods'),
  gross: t('Pembayaran bruto', 'Gross payments'),
  approved: t('Pengembalian disetujui', 'Refunds approved'),
  refunded: t('Dana dikembalikan', 'Refunds paid'),
  fees: t('Biaya', 'Fees'),
  tax: t('Pajak', 'Tax'),
  chargebacks: t('Sanggahan transaksi', 'Chargebacks'),
  payout: t('Pencairan bank', 'Bank payout'),
  net: t('Nilai bersih', 'Net amount'),
  first_payments: t('Pembelian pertama', 'First purchases'),
  renewals: t('Perpanjangan dan pembelian ulang', 'Renewals and repeat purchases'),
  active_customers: t('Pelanggan Pro aktif saat ini', 'Current Pro customers'),
  active_manual: t('Aktif dengan paket manual', 'Active on manual plans'),
  active_automatic: t('Aktif dengan paket otomatis', 'Active on automatic plans'),
}
type Metric = keyof typeof metrics
type Channel = { provider: Provider } & Record<Metric, number | null>
const workLabels = {
  refund: t('Refund baru', 'New refunds'),
  review: t('Selisih pembayaran', 'Payment discrepancies'),
  unsettled: t('Belum dicocokkan', 'Unmatched payments'),
}
type Job = keyof typeof workLabels
type Report = {
  work?: { provider: Provider; kind: Job; total: number }[]
  from: string
  to: string
  currency: 'IDR'
  channels: Channel[]
}
const amounts = new Set<Metric>([
  'gross',
  'approved',
  'refunded',
  'fees',
  'tax',
  'chargebacks',
  'payout',
  'net',
])
const unavailable = t('Belum tersedia', 'Unavailable')
const invalid = t('Data tidak lengkap. Muat ulang untuk memeriksa.', 'Incomplete data. Reload to check.')
const time = (v: string) => moment(v, lang)
const price = (n: number) => money(n, lang)

// CSV uses fixed headings, allow-listed providers, canonical timestamps and integer cells only.
// Null represents an unavailable figure, distinct from a measured zero.
function report(
  data: Report,
  download: boolean,
  open: (kind: Job, channel: string, control: HTMLButtonElement, total: number) => void,
  selected?: string,
) {
  if (
    data.currency !== 'IDR' ||
    !Array.isArray(data.channels) ||
    data.channels.length !== Object.keys(providers).length ||
    !Number.isFinite(Date.parse(data.from)) ||
    !Number.isFinite(Date.parse(data.to)) ||
    Date.parse(data.from) >= Date.parse(data.to)
  )
    throw Error(invalid)
  const fields = Object.keys(metrics) as Metric[]
  const channels = (Object.keys(providers) as Provider[]).map((provider) => {
    const channel = data.channels.find((x) => x.provider === provider)
    if (!channel || fields.some((key) => channel[key] !== null && !Number.isSafeInteger(channel[key])))
      throw Error(invalid)
    return channel
  })
  const title = t(
    'Pesanan 30 hari terakhir dan pelanggan aktif',
    'Orders in the last 30 days and active customers',
  )
  const output = node('div', '', 'column')
  const { view, add } = table(title, [
    t('Ukuran', 'Metric'),
    ...channels.map((c) => providers[c.provider]),
  ])
  view.classList.add('financials')
  const filter = node('select')
  filter.add(new Option(t('Semua kanal', 'All channels'), 'all'))
  for (const channel of channels) filter.add(new Option(providers[channel.provider], channel.provider))
  const summary = node('div', '', 'group finance-work')
  const showChannel = () => {
    summary.replaceChildren()
    if (data.work) {
      for (const key of Object.keys(workLabels) as Job[]) {
        const total = data.work
          .filter((row) => row.kind === key && (filter.value === 'all' || row.provider === filter.value))
          .reduce((sum, row) => sum + row.total, 0)
        const action = button('work-' + key, workLabels[key] + ' · ' + total)
        action.onclick = () => open(key, filter.value, action, total)
        summary.append(action)
      }
    }
    for (const row of view.rows)
      for (const cell of row.cells)
        cell.hidden =
          cell.cellIndex > 0 &&
          filter.value !== 'all' &&
          channels[cell.cellIndex - 1]?.provider !== filter.value
  }
  filter.onchange = showChannel
  for (const key of fields) {
    const row = add(
      metrics[key],
      ...channels.map((c) => {
        const value = c[key]
        return value === null
          ? unavailable
          : amounts.has(key)
            ? price(value)
            : value.toLocaleString(lang)
      }),
    )
    if (['gross', 'active_customers'].includes(key)) row.className = 'total'
  }
  filter.value = selected ?? (demoMode() ? 'local' : 'all')
  showChannel()
  const period = node('div', '', 'report-period')
  period.append(node('strong', title), field('report-provider', t('Kanal', 'Channel'), filter))
  output.append(
    period,
    node(
      'p',
      time(data.from) + t(' hingga sebelum ', ' up to but excluding ') + time(data.to) + ' · IDR',
    ),
    summary,
    node(
      'p',
      t(
        'Antrean menggunakan tanggal permintaan, pembukaan kasus, atau konfirmasi pembayaran pada periode ini.',
        'Queues use request, case opening, or payment confirmation dates within this period.',
      ),
      'staff-muted',
    ),
    view,
    node(
      'p',
      t(
        'Periode mengikuti tanggal pembukaan pesanan. Setiap pelanggan aktif dihitung sekali saat laporan dibuat. Kasus terbuka mencakup semua periode. Persetujuan pengembalian belum membuktikan pencairan. Sel CSV kosong berarti data belum tersedia.',
        'Dates refer to order creation. Each active customer counts once at report time. Open cases cover all periods. Refund approval does not confirm a payout. Empty CSV cells indicate unavailable data.',
      ),
      'staff-muted',
    ),
  )
  if (download) {
    const from = new Date(data.from).toISOString(),
      to = new Date(data.to).toISOString()
    const csv =
      [
        [
          'from_utc_inclusive',
          'to_utc_exclusive',
          'currency',
          'provider',
          ...fields.map((f) => (f === 'unresolved' ? 'unresolved_all_periods' : f)),
        ],
        ...channels.map((c) => [from, to, 'IDR', c.provider, ...fields.map((key) => c[key] ?? '')]),
      ]
        .map((row) => row.join(','))
        .join('\r\n') + '\r\n'
    const href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = node('a')
    anchor.download = 'hoverli-' + to.slice(0, 10) + '.csv'
    anchor.href = href
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(href), 1000)
  }
  return output
}

const reasons = {
  duplicate: t('Pembayaran ganda', 'Duplicate charge'),
  mistake: t('Salah membeli paket', 'Bought the wrong plan'),
  service: t('Masalah layanan', 'Service issue'),
  other: t('Alasan lain', 'Other'),
}
const states = {
  requested: t('Diajukan', 'Requested'),
  proposed: t('Menunggu tinjauan', 'Awaiting review'),
  approved: t('Disetujui, pencairan belum terkonfirmasi', 'Approved, payout unconfirmed'),
  rejected: t('Ditolak', 'Rejected'),
}
const rejections = {
  policy: t('Di luar kebijakan', 'Outside policy'),
  duplicate: t('Pengajuan ganda', 'Duplicate request'),
  evidence: t('Bukti belum memadai', 'Insufficient evidence'),
}
const resolutions = {
  reconciled: t('Pembayaran dan settlement cocok', 'Payment and settlement match'),
  refunded: t('Pengembalian terkonfirmasi', 'Refund confirmed'),
  'no-charge': t('Tidak ada tagihan', 'No charge'),
}
const conflicts: Record<string, string> = {
  'duplicate-payment': t('Pembayaran ganda', 'Duplicate payment'),
  'provider-conflict': t('Selisih data penyedia', 'Provider discrepancy'),
  'late-or-conflicting': t('Pembayaran terlambat atau bertentangan', 'Late or conflicting payment'),
  'unknown-session': t('Sesi pembayaran belum diketahui', 'Unknown payment session'),
}
type Refund = {
  id: string
  order_id: string
  provider: Provider
  amount: number
  paid: number
  remaining: number
  reason: keyof typeof reasons
  status: keyof typeof states
  created_at: string
  start: string
  end: string
  terms_version: string
  proposer: string | null
  proposed_at: string | null
  evidence: string | null
  proposal_id: string | null
  blocked: boolean
  rejection: keyof typeof rejections | null
  decided_at: string | null
}
type Review = {
  case_id: string
  reason: string
  order_id: string | null
  payment_id: string | null
  created_at: string
}
type Unsettled = {
  order_id: string
  payment_id: string
  provider: Provider
  amount: number
  completed_at: string
  pending: boolean
}
const settlementStatus = (item: Unsettled) =>
  item.pending ? t('Menunggu tinjauan', 'Awaiting review') : t('Belum diusulkan', 'No proposal')
const actions = {
  'refund-propose': t('Usulkan pengembalian', 'Propose refund'),
  'refund-approve': t('Setujui pengembalian', 'Approve refund'),
  'refund-reject': t('Tolak pengembalian', 'Reject refund'),
  review: t('Usulkan penyelesaian kasus', 'Propose case resolution'),
  settlement: t('Usulkan settlement', 'Propose settlement'),
}
type Action = keyof typeof actions
const idLabel = t('ID pesanan', 'Order ID')
const evidenceLabel = t('SHA-256 bukti', 'Evidence SHA-256')
function line(name: string, value: string) {
  const row = node('p')
  row.append(node('strong', name + ' · '), value)
  return row
}
function options(choices: Record<string, string>) {
  const select = node('select')
  select.required = true
  select.add(new Option(t('Pilih alasan atau keputusan', 'Choose a reason or decision'), ''))
  for (const [key, label] of Object.entries(choices)) select.add(new Option(label, key))
  return select
}

export async function renderFinance(
  root: HTMLElement,
  duty: 'finance' | 'reviewer',
  view: 'report' | 'refunds' | 'reviews',
  run: Run,
  initial = demoMode(),
): Promise<void> {
  const panel = node('div', '', 'column')
  const controls = node('div', '', 'group')
  const status = notice('staff-finance-status')
  const op = { report: 'finance-report', refunds: 'refund-list', reviews: 'reviews' }[view]
  const load = button(
    op,
    {
      report: t('Muat laporan', 'Load report'),
      refunds: t('Muat pengajuan', 'Load requests'),
      reviews: t('Muat kasus', 'Load cases'),
    }[view],
  )
  const exportButton = button(
    'finance-export',
    t('Unduh CSV semua kanal', 'Download CSV for all channels'),
  )
  const unsettled = button('unsettled', t('Belum ada settlement', 'Unsettled payments'))
  const content = node('div', '', 'column')
  const detail = node('section', '', 'column')
  detail.id = 'staff-finance-detail'
  detail.hidden = true
  exportButton.hidden = true
  controls.append(load)
  if (view === 'report') controls.append(exportButton)
  if (view === 'reviews') controls.append(unsettled)
  panel.append(controls, status, content, detail)
  root.replaceChildren(panel)
  let busy = false
  async function request(work: () => Promise<void>) {
    if (busy || !panel.isConnected) return
    busy = true
    const active = document.activeElement
    const enabled = panel.querySelectorAll<HTMLButtonElement | HTMLInputElement | HTMLSelectElement>(
      'button:enabled,input:enabled,select:enabled',
    )
    for (const el of enabled) el.disabled = true
    panel.setAttribute('aria-busy', 'true')
    status.textContent = t('Memeriksa permintaan…', 'Checking request…')
    try {
      await work()
    } catch (error) {
      status.textContent =
        error instanceof Error ? error.message : t('Permintaan gagal.', 'Request failed.')
    } finally {
      busy = false
      panel.removeAttribute('aria-busy')
      for (const el of enabled) el.disabled = false
      if (panel.isConnected && document.activeElement === document.body) {
        if (active instanceof HTMLElement && panel.contains(active) && !active.closest('[hidden]'))
          active.focus()
        else if (active !== document.body && unsettled.getAttribute('aria-pressed') === 'true')
          unsettled.focus()
        else if (active !== document.body) load.focus()
      }
    }
  }
  function show(action: Action, target: string, amount?: number, prior?: string | null) {
    const prompt = button(action, actions[action])
    prompt.onclick = () => {
      const decisions = prompt.parentElement
      if (!decisions) return
      decisions.hidden = true
      const form = node('form', '', 'staff-form')
      form.append(
        node('strong', actions[action] + (amount === undefined ? '' : ' · ' + price(amount))),
        line(t('ID tujuan', 'Target ID'), target),
      )
      let choice: HTMLInputElement | HTMLSelectElement | undefined
      if (action === 'refund-reject' || action === 'review') {
        const rejection = action === 'refund-reject'
        choice = options(rejection ? rejections : resolutions)
        form.append(
          field(
            rejection ? 'staff-rejection' : 'staff-resolution',
            rejection ? t('Alasan penolakan', 'Reason for rejection') : t('Keputusan', 'Decision'),
            choice,
          ),
        )
      } else if (action === 'settlement') {
        choice = node('input')
        choice.required = true
        choice.pattern = 'txn_[a-zA-Z0-9_\\-]{8,100}'
        choice.maxLength = 104
        choice.spellcheck = false
        choice.autocapitalize = 'off'
        form.append(
          field(
            'staff-transaction',
            t('Referensi settlement (awali dengan txn_)', 'Settlement reference (prefix with txn_)'),
            choice,
          ),
        )
      }
      const evidence = node('input')
      evidence.required = true
      evidence.pattern = '[a-f0-9]{64}'
      evidence.spellcheck = false
      evidence.autocapitalize = 'off'
      evidence.oninput = () => evidence.setCustomValidity('')
      const send = button('finance-confirm', t('Konfirmasi', 'Confirm'), true)
      send.type = 'submit'
      const cancel = button('finance-cancel', t('Batal', 'Cancel'))
      cancel.onclick = () => {
        form.remove()
        decisions.hidden = false
        status.textContent = ''
        prompt.focus()
      }
      const group = node('div', '', 'group')
      group.append(send, cancel)
      form.append(
        field(
          'staff-finance-evidence',
          evidenceLabel +
            t(' · 64 karakter heksadesimal huruf kecil', ' · 64 lowercase hexadecimal characters'),
          evidence,
        ),
        group,
      )
      detail.append(form)
      const first = choice ?? evidence
      first.focus()
      form.onsubmit = (event) => {
        event.preventDefault()
        const proof = evidence.value
        if (prior === proof) {
          evidence.setCustomValidity(
            t(
              'Masukkan bukti independen yang berbeda dari pengusul.',
              'Use independent evidence distinct from the proposer’s.',
            ),
          )
          evidence.reportValidity()
          return
        }
        const decision = choice?.value ?? String(amount)
        void request(async () => {
          const response = await run(action, target, decision, proof)
          if (!panel.isConnected) return
          if (action.startsWith('refund-')) {
            const expected =
              action === 'refund-approve'
                ? 'approved'
                : action === 'refund-reject'
                  ? 'rejected'
                  : 'proposed'
            const result = response as { id: string; proposal_id: string; status: string } | null
            if (
              !result ||
              result.status !== expected ||
              (expected === 'proposed' ? result.id : result.proposal_id) !== target
            )
              throw Error(
                t(
                  'Hasil belum terkonfirmasi. Periksa antrean sebelum mengulangi tindakan.',
                  'Unconfirmed result. Check the queue before trying again.',
                ),
              )
          } else if (typeof response !== 'string' || !response) throw Error(invalid)
          const id =
            typeof response === 'string' ? response : (response as { proposal_id?: string })?.proposal_id
          const result =
            action === 'refund-approve'
              ? states.approved
              : action === 'refund-reject'
                ? states.rejected
                : t('Usulan menunggu peninjau lain', 'Proposal awaiting another reviewer')
          detail.replaceChildren()
          detail.hidden = true
          content.replaceChildren()
          content.hidden = controls.hidden = false
          status.textContent =
            result +
            (id ? ' · ' + id : '') +
            t('. Muat ulang untuk melihat data terbaru.', '. Reload to see the latest data.')
        })
      }
    }
    return prompt
  }

  function inspect(item: Refund | Review | Unsettled) {
    const refund = 'id' in item
    const payment = 'completed_at' in item
    const id = payment ? item.order_id : refund ? item.id : item.case_id
    const read = button(
      payment ? 'unsettled-detail' : refund ? 'refund-detail' : 'review-detail',
      t('Periksa', 'Inspect'),
    )
    read.setAttribute('aria-label', read.textContent + ' ' + id)
    read.onclick = () => {
      controls.hidden = content.hidden = true
      status.textContent = ''
      const back = button('finance-back', t('Kembali ke daftar', 'Back to list'))
      back.onclick = () => {
        detail.replaceChildren()
        detail.hidden = true
        controls.hidden = content.hidden = false
        status.textContent = ''
        read.focus()
      }
      const title = node(
        'h3',
        payment
          ? t('Pembayaran lunas', 'Paid order')
          : (refund ? t('Pengembalian', 'Refund') : t('Kasus', 'Case')) + ' · ' + id,
      )
      title.tabIndex = -1
      detail.replaceChildren(
        back,
        title,
        line(idLabel, item.order_id ?? unavailable),
        payment
          ? line(t('Lunas pada', 'Paid at'), time(item.completed_at))
          : line(t('Dibuat', 'Created'), time(item.created_at)),
      )
      const group = node('div', '', 'group')
      if (payment) {
        detail.append(
          line(t('Penyedia', 'Provider'), providers[item.provider]),
          line(t('ID pembayaran', 'Payment ID'), item.payment_id),
          line(t('Dibayar', 'Paid'), price(item.amount)),
          line(t('Status usulan', 'Proposal status'), settlementStatus(item)),
          node(
            'p',
            t(
              'Cocokkan ID pesanan, ID pembayaran, lingkungan dan jumlah IDR dengan transaksi yang berstatus SETTLED di laporan penyedia. Pencairan bank perlu diperiksa terpisah.',
              'Match the order ID, payment ID, environment and IDR amount to a SETTLED transaction in the provider report. Verify bank payout separately.',
            ),
            'staff-muted',
          ),
        )
        if (duty === 'finance' && !item.pending)
          group.append(show('settlement', item.order_id, item.amount))
      } else if (refund) {
        detail.append(
          line(t('Penyedia', 'Provider'), providers[item.provider]),
          line(t('Alasan', 'Reason'), reasons[item.reason]),
          line(t('Status', 'Status'), states[item.status]),
          line(t('Periode', 'Period'), time(item.start) + ' – ' + time(item.end)),
          line(t('Versi ketentuan', 'Terms version'), item.terms_version),
          line(t('Dibayar', 'Paid'), price(item.paid)),
          line(t('Jumlah diajukan', 'Requested amount'), price(item.amount)),
          line(t('Sisa setelah reservasi', 'Remaining after reservations'), price(item.remaining)),
        )
        if (item.proposal_id) detail.append(line(t('ID usulan', 'Proposal ID'), item.proposal_id))
        if (item.proposer) detail.append(line(t('Pengusul', 'Proposer'), item.proposer))
        if (item.proposed_at) detail.append(line(t('Diusulkan', 'Proposed'), time(item.proposed_at)))
        if (item.evidence) detail.append(line(evidenceLabel, item.evidence))
        if (item.decided_at) detail.append(line(t('Diputuskan', 'Decided'), time(item.decided_at)))
        if (item.rejection)
          detail.append(line(t('Alasan penolakan', 'Reason for rejection'), rejections[item.rejection]))
        if (item.blocked)
          detail.append(
            node(
              'p',
              t(
                'Tindakan ditahan. Periksa kesesuaian pembayaran dan kasus terbuka.',
                'Actions on hold. Check payment details and open cases.',
              ),
            ),
          )
        else if (duty === 'finance' && item.status === 'requested')
          group.append(show('refund-propose', item.id, item.amount))
        else if (
          duty === 'reviewer' &&
          item.status === 'proposed' &&
          item.proposal_id &&
          item.evidence
        ) {
          group.append(
            show('refund-approve', item.proposal_id, item.amount, item.evidence),
            show('refund-reject', item.proposal_id, item.amount, item.evidence),
          )
        }
        if (group.childElementCount)
          detail.append(
            node(
              'p',
              t(
                'Usulan berlaku 24 jam. Persetujuan mencadangkan jumlah ini. Pencairan memerlukan konfirmasi penyedia.',
                'Proposals expire after 24 hours. Approval reserves this amount. Payout requires provider confirmation.',
              ),
              'staff-muted',
            ),
          )
      } else {
        detail.append(
          line(t('ID pembayaran', 'Payment ID'), item.payment_id ?? unavailable),
          line(t('Alasan', 'Reason'), conflicts[item.reason] ?? item.reason),
        )
        if (duty === 'finance') {
          detail.append(
            node(
              'p',
              t(
                'Periksa lingkungan dan cocokkan laporan penyedia dengan bukti bank. Peninjau lain harus memeriksa usulan. Tindakan ini tidak mengubah masa aktif pelanggan.',
                'Verify the environment and match the provider report with bank evidence. Another reviewer must check the proposal. This action does not change the customer’s access period.',
              ),
              'staff-muted',
            ),
          )
          group.append(show('review', item.case_id))
          if (item.order_id) group.append(show('settlement', item.order_id))
        }
      }
      detail.append(group)
      detail.hidden = false
      title.focus()
    }
    return read
  }
  function payments(rows: Unsettled[]) {
    if (rows.length > 50) throw Error(invalid)
    const { view: grid, add } = table(t('Pembayaran tanpa settlement', 'Unsettled payments'), [
      idLabel,
      t('Lunas pada', 'Paid at'),
      t('Dibayar', 'Paid'),
      t('Status usulan', 'Proposal status'),
      t('Detail', 'Details'),
    ])
    for (const item of rows) {
      if (
        !Object.hasOwn(providers, item.provider) ||
        !Number.isSafeInteger(item.amount) ||
        item.amount <= 0 ||
        !Number.isFinite(Date.parse(item.completed_at)) ||
        typeof item.pending !== 'boolean' ||
        typeof item.payment_id !== 'string' ||
        !item.payment_id.trim() ||
        typeof item.order_id !== 'string' ||
        !item.order_id.trim()
      )
        throw Error(invalid)
      add(
        reference(item.order_id, '#' + item.order_id.slice(0, 8) + ' · ' + providers[item.provider]),
        time(item.completed_at),
        price(item.amount),
        settlementStatus(item),
        inspect(item),
      )
    }
    status.textContent = rows.length
      ? t('Pembayaran lunas tanpa settlement · ', 'Unsettled payments · ') +
        rows.length +
        t(' (maksimal 50)', ' (up to 50)')
      : t('Tidak ada pembayaran yang menunggu settlement.', 'No unsettled payments.')
    if (rows.length) content.append(grid)
  }
  function list(rows: (Refund | Review)[], refunds = view === 'refunds') {
    const { view: grid, add } = table(
      refunds ? t('Pengembalian dana', 'Refund requests') : t('Kasus terbuka', 'Open cases'),
      [
        refunds ? t('Permintaan', 'Request') : t('Kasus', 'Case'),
        t('Dibuat', 'Created'),
        refunds ? t('Jumlah', 'Amount') : idLabel,
        refunds ? t('Status', 'Status') : t('Alasan', 'Reason'),
        t('Detail', 'Details'),
      ],
    )
    for (const item of rows) {
      if ('amount' in item) {
        if (
          !Object.hasOwn(providers, item.provider) ||
          !Object.hasOwn(states, item.status) ||
          !Number.isSafeInteger(item.amount) ||
          item.amount <= 0 ||
          item.amount > item.paid ||
          item.remaining < 0
        )
          throw Error(invalid)
        add(
          reference(item.id, '#' + item.id.slice(0, 8) + ' · ' + providers[item.provider]),
          time(item.created_at),
          price(item.amount),
          states[item.status] + (item.blocked ? t(' · Ditahan', ' · On hold') : ''),
          inspect(item),
        )
      } else
        add(
          reference(item.case_id),
          time(item.created_at),
          item.order_id ? reference(item.order_id) : unavailable,
          conflicts[item.reason] ?? item.reason,
          inspect(item),
        )
    }
    status.textContent = rows.length
      ? t('Entri ditampilkan · ', 'Entries shown · ') + rows.length + t(' (maksimal 50)', ' (up to 50)')
      : t('Antrean kosong.', 'Queue empty.')
    content.replaceChildren(...(rows.length ? [grid] : []))
  }
  function drill(
    reportView: HTMLElement,
    period: Report,
    kind: Job,
    channel: string,
    trigger: HTMLButtonElement,
    total: number,
    page = 0,
  ) {
    void request(async () => {
      const rows = await run('finance-work', kind, [channel, period.to, page].join('|'))
      if (!Array.isArray(rows) || rows.length > 50) throw Error(invalid)
      if (!panel.isConnected) return
      exportButton.hidden = true
      const label = node(
        'h3',
        workLabels[kind] + ' · ' + (providers[channel as Provider] ?? t('Semua kanal', 'All channels')),
      )
      label.tabIndex = -1
      const back = button('work-back', t('Kembali ke laporan', 'Back to report'))
      back.onclick = () => {
        content.replaceChildren(reportView)
        status.textContent = ''
        exportButton.hidden = false
        trigger.focus()
      }
      const buttons = node('div', '', 'group')
      buttons.append(back)
      for (const [offset, text] of [
        [-1, t('Sebelumnya', 'Previous')],
        [1, t('Berikutnya', 'Next')],
      ] as const) {
        if (offset < 0 ? page === 0 : rows.length < 50 || (page + 1) * 50 >= total) continue
        const move = button('work-page', text)
        move.onclick = () => drill(reportView, period, kind, channel, trigger, total, page + offset)
        buttons.append(move)
      }
      content.replaceChildren()
      if (kind === 'unsettled') payments(rows)
      else list(rows, kind === 'refund')
      content.prepend(
        buttons,
        label,
        node(
          'p',
          time(period.from) + ' / ' + time(period.to) + ' · ' + t('Halaman ', 'Page ') + (page + 1),
          'staff-muted',
        ),
      )
      label.focus()
    })
  }
  function refresh(action: string) {
    return request(async () => {
      const download = action === 'finance-export'
      const previous = content.querySelector<HTMLSelectElement>('#report-provider')?.value
      if (!download) {
        content.replaceChildren()
        exportButton.hidden = true
      }
      if (view === 'reviews') {
        load.setAttribute('aria-pressed', String(action === 'reviews'))
        unsettled.setAttribute('aria-pressed', String(action === 'unsettled'))
      }
      const data = await run(action)
      if (!panel.isConnected) return
      if (view === 'report') {
        const period = data as Report
        const reportView = report(
          period,
          download,
          (kind, channel, trigger, total) => drill(reportView, period, kind, channel, trigger, total),
          previous,
        )
        content.replaceChildren(reportView)
        exportButton.hidden = false
        status.textContent = download ? t('CSV terbaru disiapkan.', 'Latest CSV prepared.') : ''
      } else if (Array.isArray(data)) {
        if (action === 'unsettled') payments(data)
        else list(data)
      } else throw Error(invalid)
    })
  }
  load.onclick = () => void refresh(op)
  exportButton.onclick = () => void refresh('finance-export')
  unsettled.onclick = () => void refresh('unsettled')
  if (initial) {
    load.textContent = view === 'reviews' ? t('Kasus terbuka', 'Open cases') : t('Muat ulang', 'Reload')
    await refresh(op)
  } else {
    status.textContent = {
      report: t(
        'Lihat pesanan 30 hari terakhir dan pelanggan aktif per kanal.',
        'View 30 days of orders and active customers by channel.',
      ),
      refunds: t(
        'Periksa nominal, alasan, dan status pengajuan terbaru.',
        'Check amounts, reasons and recent request status.',
      ),
      reviews: t(
        'Pilih kasus terbuka atau pembayaran yang belum dicocokkan.',
        'Choose open cases or unmatched payments.',
      ),
    }[view]
  }
}
