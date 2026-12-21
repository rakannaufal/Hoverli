import { choiceFiles } from '../../.generated/config.json'
import { money, moment } from '../lib/pro'
import { routes } from '../lib/shared'
import { loadChoices } from './choices'
import { lang, node, t } from './dom'
import { button, field, link, notice, table, type Run } from './staff-ui'

type Summary = {
  from: string
  to: string
  provider: string
  mrr: number
  customers: {
    users: number
    pro: number
    starting: number
    starting_free: number
    joined: number
    converted: number
    lost: number
  }
  payments: { gross: number; manual: number; previous: number; last: string | null }
  months: { month: string; gross: number }[]
  refunds: { open: number; approved: number; paid: null }
  tickets: { open: number; closed: number; hours: number | null }
  activity: { action: string; total: number }[]
  popular: { demo: string; hits: number }[]
  searches: number | null
  empty: number | null
}
const unavailable = t('Belum tersedia', 'Unavailable')
const price = (value: number) => money(value, lang)
const count = (value: number) => value.toLocaleString(lang)
const percent = (value: number, total: number) =>
  total
    ? (value / total).toLocaleString(lang, { style: 'percent', maximumFractionDigits: 1 })
    : unavailable
const delta = (value: number) => (value > 0 ? '+' : '') + count(value)
const actions: Record<string, string> = {
  'voucher-create': t('Voucher diajukan', 'Vouchers proposed'),
  'voucher-approve': t('Voucher disetujui', 'Vouchers approved'),
  'voucher-reject': t('Voucher ditolak', 'Vouchers rejected'),
  'voucher-pause': t('Voucher dijeda', 'Vouchers paused'),
  'voucher-resume': t('Voucher diaktifkan lagi', 'Vouchers resumed'),
  claim: t('Tiket diambil', 'Tickets claimed'),
  close: t('Tiket ditutup', 'Tickets closed'),
  reopen: t('Tiket dibuka kembali', 'Tickets reopened'),
  escalate: t('Eskalasi dikirim', 'Escalations sent'),
  'resolve-escalation': t('Eskalasi selesai', 'Escalations resolved'),
  approve: t('Usulan disetujui', 'Proposals approved'),
  decline: t('Usulan ditolak', 'Proposals declined'),
  release: t('Rilis diajukan', 'Releases proposed'),
  'refund-approve': t('Refund disetujui', 'Refunds approved'),
  'refund-reject': t('Refund ditolak', 'Refunds rejected'),
  'refund-propose': t('Refund diajukan', 'Refunds proposed'),
  settlement: t('Pencocokan diajukan', 'Matches proposed'),
  review: t('Kasus diajukan', 'Cases submitted'),
  grant: t('Akses diajukan', 'Grants proposed'),
  revoke: t('Akses dicabut', 'Access revoked'),
  'customer-suspend': t('Akun ditangguhkan', 'Accounts suspended'),
  'customer-resume': t('Akun dipulihkan', 'Accounts restored'),
}
function ledger(title: string, rows: [string, string][], heading = t('Nilai', 'Value')) {
  const section = node('section', '', 'business-ledger')
  const data = table(title, [t('Ukuran', 'Metric'), heading])
  section.append(node('h3', title))
  for (const row of rows) data.add(...row)
  if (rows.length) section.append(data.view)
  else
    section.append(
      node('p', t('Belum ada aktivitas tercatat.', 'No activity recorded yet.'), 'staff-muted'),
    )
  return section
}
async function render(data: Summary) {
  const { customers: c, payments: p, tickets, refunds } = data
  const report = node('div', '', 'column business-report')
  const headline = node('div', '', 'business-totals')
  const free = c.users - c.pro
  for (const [label, value, caption] of [
    [
      t('Pembayaran bruto', 'Gross payments'),
      price(p.gross),
      t('Periode sebelumnya ', 'Previous period ') + price(p.previous),
    ],
    [
      t('Pendapatan berulang bulanan', 'Monthly recurring revenue'),
      price(data.mrr),
      t('MRR dari perpanjangan otomatis aktif', 'MRR from active auto-renewals'),
    ],
    [
      t('Pro aktif', 'Active Pro'),
      count(c.pro),
      delta(c.pro - c.starting) + t(' sejak awal periode', ' since period start'),
    ],
  ]) {
    const metric = node('div')
    metric.append(node('span', label), node('strong', value), node('span', caption, 'staff-muted'))
    headline.append(metric)
  }
  const chart = node('section', '', 'business-chart')
  chart.append(node('h3', t('Pembayaran enam bulan terakhir', 'Payments over six months')))
  const high = Math.max(1, ...data.months.map((m) => m.gross))
  for (const { month, gross } of data.months) {
    const bar = node('div')
    const label = new Date(month + 'T00:00:00Z').toLocaleDateString(lang, {
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    })
    const meter = node('meter')
    meter.max = high
    meter.value = gross
    meter.setAttribute('aria-hidden', 'true')
    bar.append(node('span', label), meter, node('strong', price(gross)))
    chart.append(bar)
  }
  chart.append(
    node(
      'p',
      t(
        'Bulan berjalan dihitung sampai waktu laporan.',
        'The current month runs through the report time.',
      ),
      'staff-muted',
    ),
  )
  const ledgers = node('div', '', 'business-ledgers')
  ledgers.append(
    ledger(t('Pelanggan', 'Customers'), [
      [t('Akun baru', 'New accounts'), count(c.joined)],
      [
        t('Tanpa Pro aktif', 'Without active Pro'),
        count(free) + ' (' + delta(free - c.starting_free) + ')',
      ],
      [
        t('Akun baru yang membayar', 'New accounts that paid'),
        count(c.converted) + ' · ' + percent(c.converted, c.joined),
      ],
      [
        t('Pro yang tidak lagi aktif', 'Pro customers lost'),
        count(c.lost) + ' · ' + percent(c.lost, c.starting),
      ],
    ]),
    ledger(t('Pembayaran dan refund', 'Payments and refunds'), [
      [t('Pembayaran manual', 'Manual payments'), price(p.manual)],
      [t('Refund terbuka saat ini', 'Currently open refunds'), count(refunds.open)],
      [t('Nilai disetujui', 'Amount approved'), price(refunds.approved)],
      [t('Dana sudah dikembalikan', 'Refunds paid'), unavailable],
    ]),
    ledger(t('Bantuan', 'Support'), [
      [t('Tiket terbuka saat ini', 'Currently open tickets'), count(tickets.open)],
      [t('Tiket ditutup', 'Tickets closed'), count(tickets.closed)],
      [
        t('Rata-rata waktu penutupan', 'Mean time to close'),
        tickets.hours === null ? unavailable : count(tickets.hours) + t(' jam', ' hours'),
      ],
    ]),
    ledger(
      t('Aktivitas tim', 'Team activity'),
      data.activity.map((row) => [actions[row.action] ?? row.action, count(row.total)]),
      t('Jumlah', 'Count'),
    ),
  )
  const usage = node('section', '', 'column')
  usage.append(node('h3', t('Penggunaan galeri', 'Gallery activity')))
  if (data.searches === null)
    usage.append(node('p', t('Belum ada data pencarian.', 'No search data yet.'), 'staff-muted'))
  else
    usage.append(
      node(
        'p',
        count(data.empty ?? 0) +
          t(' dari ', ' of ') +
          count(data.searches) +
          t(' pencarian tanpa hasil', ' searches returned no results') +
          ' · ' +
          percent(data.empty ?? 0, data.searches),
      ),
    )
  if (data.popular.length) {
    const popular = table(t('Demo populer', 'Popular demos'), [t('Demo', 'Demo'), t('Dibuka', 'Opens')])
    popular.view.dataset.choices = choiceFiles[lang]
    const choices = await loadChoices(popular.view).catch(() => [])
    for (const { demo, hits } of data.popular) {
      const choice = choices.find(([id]) => id === demo)
      popular.add(
        choice ? link(choice[1], routes(lang).detail(demo, 'preview', choice[3][0] ?? '')) : demo,
        count(hits),
      )
    }
    usage.append(popular.view)
  } else
    usage.append(
      node('p', t('Belum ada data demo yang dibuka.', 'No demo opens recorded yet.'), 'staff-muted'),
    )
  const health = ledger(t('Status layanan', 'Service status'), [
    [
      t('Basis data dan sesi staf', 'Database and staff session'),
      t('Terhubung saat laporan dimuat', 'Connected at report time'),
    ],
    [t('Pembayaran terakhir', 'Last confirmed payment'), p.last ? moment(p.last, lang) : unavailable],
    [
      t('Ketersediaan penyedia pembayaran dan email', 'Payment and email uptime'),
      t('Belum dipantau di sini', 'Not monitored here'),
    ],
  ])
  const notes = node('details')
  notes.append(
    node('summary', t('Cara membaca laporan', 'Reading this report')),
    node(
      'p',
      t(
        'Angka pembayaran mengikuti waktu konfirmasi pada kanal terpilih. Persetujuan refund belum memastikan transfer. Konversi menghitung pendaftar periode ini yang sudah membayar. Churn membandingkan pelanggan dengan masa berbayar pada awal periode yang kini tidak aktif. Masa tenggang hanya dihitung pada status saat ini. Akun tanpa Pro termasuk mantan pelanggan. Aktivitas tim dan galeri mencakup seluruh situs.',
        'Payments use confirmation time on this channel. Refund approvals do not confirm payout. Conversion counts new accounts that paid in this period. Churn counts customers in a paid period at the start who are now inactive. Grace is included only in current status. Non-Pro accounts include former subscribers. Team and gallery activity is site-wide.',
      ),
      'staff-muted',
    ),
  )
  report.append(headline, chart, ledgers, usage, health, notes)
  return report
}
export async function renderBusiness(root: HTMLElement, run: Run) {
  const controls = node('div', '', 'report-period')
  const period = node('select')
  for (const days of ['7', '30', '90'])
    period.add(new Option(days + t(' hari terakhir', ' days ending today'), days))
  period.value = '30'
  const refresh = button('business', t('Muat ulang', 'Reload'))
  const status = notice('business-status'),
    content = node('div')
  controls.append(field('business-days', t('Periode', 'Period'), period), refresh)
  root.className = 'column'
  root.replaceChildren(controls, status, content)
  async function load() {
    if (refresh.disabled) return
    period.disabled = refresh.disabled = true
    content.replaceChildren()
    status.textContent = t('Menyiapkan laporan…', 'Preparing report…')
    try {
      const data = (await run('business', period.value)) as Summary
      if (!root.isConnected) return
      content.append(await render(data))
      const provider =
        data.provider === 'local' ? t('Simulasi lokal', 'Local simulation') : data.provider.toUpperCase()
      status.textContent = [provider, moment(data.from, lang), moment(data.to, lang)].join(' / ')
    } catch (e) {
      status.textContent =
        e instanceof Error ? e.message : t('Gagal memuat laporan.', 'Report unavailable.')
    } finally {
      period.disabled = refresh.disabled = false
    }
  }
  period.onchange = refresh.onclick = () => void load()
  await load()
}
