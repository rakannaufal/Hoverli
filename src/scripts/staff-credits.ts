import { lang, node, t } from './dom'
import { moment } from '../lib/pro'
import { caseState, issues } from './credit-display'
import { button, notice, table, type Run } from './staff-ui'

type Ticket = {
  id: string
  used_at: string
  created_at: string
  reason: keyof typeof issues
  kind: 'image' | 'video'
  tier: 'pro' | 'free'
  state: string
  reversed_at: string | null
}
export async function renderCreditCases(panel: HTMLElement, duty: string, run: Run) {
  const feedback = notice('credit-feedback')
  const list = node('div')
  const retry = button('refresh-credits', t('Muat ulang', 'Refresh'))
  panel.replaceChildren(
    node(
      'p',
      t(
        'Koreksi mengembalikan satu kredit ke periode asal. Saldo periode yang sudah berakhir tidak dipindahkan. Dana pembayaran tidak berubah.',
        'A reversal returns one credit to its original period. Expired credits do not carry over. Payment amounts stay unchanged.',
      ),
      'staff-muted',
    ),
    retry,
    feedback,
    list,
  )
  const actions: Record<string, string> = {
    'credit-check': t('Teruskan ke keuangan', 'Send to finance'),
    'credit-propose': t('Ajukan koreksi', 'Propose reversal'),
    'credit-approve': t('Kembalikan satu kredit', 'Return one credit'),
    'credit-decline': t('Tolak', 'Decline'),
  }
  async function load(op?: string, id?: string) {
    if (panel.inert) return
    panel.inert = true
    feedback.textContent = t('Memeriksa…', 'Checking…')
    try {
      if (op) await run(op, id)
      const tickets = (await run('credit-list')) as Ticket[]
      const { view, add } = table(t('Laporan kredit', 'Credit reports'), [
        t('Tiket', 'Case'),
        t('Pemakaian', 'Usage'),
        t('Alasan', 'Reason'),
        t('Status', 'Status'),
        t('Tindakan', 'Action'),
      ])
      for (const item of tickets) {
        const controls = node('div', '', 'group')
        const ops =
          duty === 'support'
            ? ['credit-check']
            : duty === 'finance'
              ? ['credit-propose']
              : duty === 'reviewer'
                ? ['credit-approve', 'credit-decline']
                : []
        for (const key of ops) {
          const ctrl = button(key, actions[key] ?? '')
          ctrl.onclick = () => {
            if (duty === 'reviewer' && !window.confirm(ctrl.textContent + ' · ' + item.id + '?')) return
            void load(key, item.id)
          }
          controls.append(ctrl)
        }
        add(
          item.id.slice(0, 8) + ' · ' + moment(item.created_at, lang),
          (item.kind === 'image' ? t('Gambar', 'Image') : t('Rekaman', 'Recording')) +
            ' · ' +
            item.tier +
            ' · ' +
            moment(item.used_at, lang),
          issues[item.reason],
          item.reversed_at ? t('Dikembalikan', 'Restored') : (caseState[item.state] ?? ''),
          ops.length ? controls : '—',
        )
      }
      list.replaceChildren(...(tickets.length ? [view] : []))
      feedback.textContent = tickets.length
        ? t('Menampilkan hingga 50 tiket.', 'Showing up to 50 cases.')
        : t('Tidak ada tiket dalam antrean ini.', 'No cases in this queue.')
    } catch {
      list.replaceChildren()
      feedback.textContent = t(
        'Status belum dapat dipastikan. Muat ulang sebelum melanjutkan.',
        'Could not verify the status. Refresh before proceeding.',
      )
    } finally {
      panel.inert = false
      if (op) retry.focus()
    }
  }
  retry.onclick = () => void load()
  await load()
}
