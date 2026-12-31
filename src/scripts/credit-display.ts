import { allowances, type Balance, type CreditHistory } from '../lib/credits'
import { lang, node, t } from './dom'

const dateFormat = new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', {
  timeZone: 'Asia/Jakarta',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
export function balanceLine(host: HTMLElement, data: Balance) {
  const limits = allowances[data.tier]
  const line = node('div', '', 'credit-summary')
  for (const kind of ['image', 'video'] as const) {
    const label = node('span', kind === 'image' ? t('Gambar ', 'Images ') : t('Rekaman ', 'Recordings '))
    label.append(node('strong', data.remaining[kind] + ' / ' + limits[kind]))
    line.append(label)
  }
  line.append(
    node(
      'small',
      t('Periode berakhir ', 'Period ends ') + dateFormat.format(new Date(data.resetAt)) + ' WIB',
    ),
  )
  host.replaceChildren(line)
}
export const issues = {
  duplicate: t('Debit ganda', 'Duplicate charge'),
  unavailable: t('Hasil tidak tersedia', 'Result unavailable'),
  incorrect: t('Saran keliru', 'Incorrect match'),
}
export const caseState: Record<string, string> = {
  open: t('Diterima', 'Received'),
  checked: t('Diperiksa', 'Checked'),
  proposed: t('Menunggu persetujuan', 'Awaiting approval'),
  approved: t('Disetujui', 'Approved'),
  declined: t('Ditolak', 'Declined'),
}
export function creditActivity(
  host: HTMLElement,
  data: CreditHistory,
  report: (id: string, reason: string) => void,
) {
  host.replaceChildren()
  if (!data.history.length)
    host.append(node('li', t('Belum ada kredit terpakai.', 'No credits used yet.')))
  for (const row of data.history) {
    const item = node('li')
    item.append(
      node(
        'span',
        (row.kind === 'image' ? t('Gambar', 'Image') : t('Rekaman', 'Recording')) +
          ' · ' +
          (row.tier === 'pro' ? 'Pro' : t('Gratis', 'Free')),
      ),
      node('time', dateFormat.format(new Date(row.date))),
      node('strong', row.reversed ? t('Dikembalikan', 'Restored') : '−1'),
    )
    if (row.reversed) item.append(node('small', dateFormat.format(new Date(row.reversed))))
    item.append(node('small', t('Referensi ', 'Reference ') + row.id))
    if (row.report) item.append(node('small', t('Laporan · ', 'Report · ') + caseState[row.report]))
    else if (!row.reversed) {
      const details = node('details')
      details.append(node('summary', t('Laporkan masalah', 'Report a problem')))
      const reason = node('select')
      reason.ariaLabel = t('Alasan laporan', 'Report reason')
      for (const [key, label] of Object.entries(issues)) reason.add(new Option(label, key))
      const send = node('button', t('Kirim laporan', 'Submit report'), 'plain')
      send.type = 'button'
      send.onclick = () => report(row.id, reason.value)
      details.append(reason, send)
      item.append(details)
    }
    host.append(item)
  }
}
