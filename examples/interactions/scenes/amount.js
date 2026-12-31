import { t, $, all } from '../ui.js'
import { panel, feedback } from '../form.js'
panel(
  t('Nominal pembayaran', 'Payment amount'),
  `<label>Rupiah<input inputmode="numeric" autocomplete="off" value="50.000"></label><div class="buttons"><button>+10.000</button><button>+50.000</button><button>${t('Hapus', 'Clear')}</button></div>`,
  `input{font-size:clamp(1.5rem,5vw,2rem)!important;font-weight:800!important;color:var(--action)!important}`,
)
const field = $('input')
const digits = (s) => s.replace(/\D/g, '')
function format(value) {
  return Number(value.slice(0, 11)).toLocaleString('id-ID')
}
field.oninput = () => {
  const n = digits(field.value.slice(field.selectionStart)).length
  field.value = format(digits(field.value))
  let pos = field.value.length,
    count = 0
  while (pos && count < n) {
    if (field.value[--pos] !== '.') count++
  }
  field.setSelectionRange(pos, pos)
}
all('button').forEach((b, i) => {
  b.onclick = () => {
    field.value =
      i === 2
        ? '0'
        : format(String(Math.min(99999999999, Number(digits(field.value)) + [10000, 50000][i])))
    feedback(field)
  }
})
