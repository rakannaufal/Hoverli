import { el, lang, t } from './dom'
import { money } from '../lib/pro'
import { message } from './service'

export function voucherField(id: string, update: (code: string) => Promise<number>) {
  const root = el(id)
  const input = el<HTMLInputElement>('input', root)
  const apply = el<HTMLButtonElement>('button', root)
  const example = root.querySelector<HTMLButtonElement>('[data-example]')
  const note = el('[role=status]', root)
  let applied = false
  let pending = false
  function display(discount: number) {
    applied = discount > 0
    input.readOnly = applied
    input.removeAttribute('aria-invalid')
    if (!applied) input.value = ''
    if (example) example.hidden = applied
    apply.textContent = applied ? t('Hapus', 'Remove') : t('Terapkan', 'Apply')
    note.textContent = applied
      ? t('Hemat ', 'You save ') + money(discount, lang) + t(' untuk satu periode.', ' on this term.')
      : ''
  }
  async function change() {
    if (pending) return
    const code = applied ? '' : input.value.trim().toUpperCase()
    if (!applied && !/^[A-Z0-9][A-Z0-9-]{3,23}$/.test(code)) {
      input.setAttribute('aria-invalid', 'true')
      note.textContent = t(
        'Masukkan 4–24 huruf, angka, atau tanda hubung.',
        'Enter 4–24 letters, numbers or hyphens.',
      )
      input.focus()
      return
    }
    pending = true
    input.readOnly = true
    apply.setAttribute('aria-disabled', 'true')
    note.textContent = t('Memeriksa harga…', 'Checking price…')
    try {
      input.value = code || input.value
      display(await update(code))
      if (!applied) input.focus()
    } catch (error) {
      input.readOnly = applied
      input.setAttribute('aria-invalid', String(!applied))
      note.textContent = message(error)
      if (!applied) input.focus()
    } finally {
      pending = false
      apply.removeAttribute('aria-disabled')
    }
  }
  input.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (!applied) void change()
    }
  }
  apply.onclick = () => void change()
  if (example)
    example.onclick = () => {
      if (!pending) {
        input.value = 'HOVERLI20'
        apply.focus()
        void change()
      }
    }
  display(0)
  input.oninput = () => {
    if (!applied) {
      input.removeAttribute('aria-invalid')
      note.textContent = ''
    }
  }
  function ready() {
    if (pending) return false
    if (applied || !input.value.trim()) return true
    note.textContent = t(
      'Terapkan kode atau kosongkan untuk melanjutkan tanpa diskon.',
      'Apply the code or clear it to continue without a discount.',
    )
    input.setAttribute('aria-invalid', 'true')
    input.focus()
    return false
  }
  return { display, ready }
}
