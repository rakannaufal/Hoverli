import { node, t } from './dom'

export type Run = (op: string, target?: string, choice?: string, evidence?: string) => Promise<unknown>

export function button(op: string, label: string, primary = false) {
  const control = node('button', label, primary ? 'action primary' : 'action')
  control.type = 'button'
  control.dataset.op = op
  return control
}
export function field(id: string, label: string, input: HTMLInputElement | HTMLSelectElement) {
  input.id = id
  input.autocomplete = 'off'
  const wrapper = node('label', label)
  wrapper.append(input)
  if (!demoMode() || !(input instanceof HTMLInputElement)) return wrapper
  const candidate =
    id === 'staff-target' ? document.getElementById('staff-workspace')?.dataset.candidate : undefined
  if (candidate || id === 'staff-transaction' || input.pattern === '[a-f0-9]{64}') {
    const fill = button(
      'sample-' + id,
      candidate ? t('Isi ID calon staf', 'Use candidate ID') : t('Isi contoh uji', 'Use sample value'),
    )
    fill.className = 'text-link sample-value'
    fill.onclick = () => {
      const bytes = crypto.getRandomValues(new Uint8Array(32))
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
      input.value = candidate ?? (id === 'staff-transaction' ? 'txn_demo_' + hex.slice(0, 12) : hex)
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.focus()
    }
    const container = node('div', '', 'sample-field')
    container.append(wrapper, fill)
    return container
  }
  return wrapper
}
export function notice(id: string) {
  const status = node('p', '', 'staff-muted')
  status.id = id
  status.setAttribute('role', 'status')
  return status
}
export function link(text: string, href: string) {
  const anchor = node('a', text, 'text-link')
  anchor.href = href
  anchor.target = '_blank'
  anchor.rel = 'noopener noreferrer'
  return anchor
}
export function table(title: string, labels: string[]) {
  const view = node('table', '', 'staff-table')
  view.setAttribute('aria-label', title)
  const header = view.createTHead().insertRow()
  for (const label of labels) {
    const th = node('th', label)
    th.scope = 'col'
    header.append(th)
  }
  const body = view.createTBody()
  const add = (...values: (string | HTMLElement)[]) => {
    const row = body.insertRow()
    values.forEach((value, i) => {
      const cell = row.insertCell()
      cell.dataset.label = labels[i] ?? ''
      cell.append(value)
    })
    return row
  }
  return { view, body, add }
}

export function demoMode() {
  return (
    !!import.meta.env?.DEV && !!document.querySelector('#staff-workspace[data-preview]:not([hidden])')
  )
}

export function actorName(value: string) {
  if (!demoMode()) return value
  const demo = /^demo_(.+)_[a-f0-9]{12}$/.exec(value)
  if (demo?.[1] === 'helpdesk') return t('Calon staf dukungan', 'Support candidate')
  if (demo?.[1] === 'content') return t('Calon editor', 'Editor candidate')
  if (demo?.[1] === 'trainee') return t('Calon staf', 'Staff candidate')
  if (demo?.[1]) return demo[1].replace('_', '-') + '@example.test'
  if (/^fixture_[a-f0-9]{32}$/.test(value))
    return t('Sesi uji', 'Test session') + ' · ' + value.slice(-6)
  return value
}

export function reference(value: string, label = actorName(value)) {
  if (label === value && value.length <= 20) return value
  const details = node('details', '', 'record-id')
  const name = label === value ? value.slice(0, 8) + '…' + value.slice(-4) : label
  const toggle = node('summary', name)
  toggle.title = t('Tampilkan ID lengkap', 'Show full ID')
  details.append(toggle, node('code', value))
  return details
}
