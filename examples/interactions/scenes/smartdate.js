import { t, $, all } from '../ui.js'
import { panel, feedback } from '../form.js'
const examples = t(['besok', 'pekan depan'], ['tomorrow', 'next week'])
panel(
  t('Tanggal kirim', 'Send date'),
  `<input value="25/12/2026" aria-label="${t('Tanggal', 'Date')}"><output></output><div class="buttons">${examples.map((s) => '<button>' + s + '</button>').join('')}</div>`,
)
const input = $('input')
function read() {
  const value = input.value.trim().toLowerCase()
  const d = new Date()
  const index = examples.indexOf(value)
  let valid = true
  if (index >= 0) d.setDate(d.getDate() + (index === 0 ? 1 : 7))
  else {
    const parts = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
    if (!parts) valid = false
    else {
      const [, day, month, year] = parts.map(Number)
      d.setFullYear(year, month - 1, day)
      valid = d.getFullYear() === year && d.getDate() === day && d.getMonth() === month - 1
    }
  }
  $('output').textContent = valid
    ? d.toLocaleDateString(t('id-ID', 'en-GB'), { dateStyle: 'full' })
    : t('Coba format 25/12/2026.', 'Try the format 25/12/2026.')
  input.setAttribute('aria-invalid', !valid)
}
all('button').forEach((b, i) => {
  b.onclick = () => {
    input.value = examples[i]
    read()
    feedback($('output'))
  }
})
input.oninput = read
read()
