import { t, $, all } from '../ui.js'
import { panel, feedback } from '../form.js'
panel(
  t('Nomor ponsel', 'Mobile number'),
  `<div class="row"><select aria-label="${t('Kode negara', 'Calling code')}"><option value="62">ID +62</option><option value="65">SG +65</option></select><input type="tel" autocomplete="off" maxlength="26" aria-label="${t('Nomor contoh', 'Sample number')}"></div><output></output><div class="buttons"><button>+62</button><button>+65</button></div>`,
  `.row{flex-wrap:nowrap}.row select{flex:none;width:104px;padding-inline:9px}output{font-size:1.15rem}`,
)
const input = $('input'),
  region = $('select')
function normalize() {
  const raw = input.value.trim(),
    prefixed = raw.startsWith('+')
  let local = raw.replace(/\D/g, '')
  const validPrefix = !prefixed || /^(62|65)/.test(local)
  if (prefixed && validPrefix && local.length >= 2) {
    region.value = local.slice(0, 2)
    local = local.slice(2)
    input.value = local
  }
  if (region.value === '62') local = local.replace(/^0/, '')
  const ok = validPrefix && (region.value === '62' ? /^8\d{8,11}$/ : /^[89]\d{7}$/).test(local)
  $('output').textContent = ok
    ? '+' +
      region.value +
      ' ' +
      local.replace(
        region.value === '62' ? /^(\d{3})(\d{4})(.+)$/ : /^(\d{4})(\d{4})$/,
        region.value === '62' ? '$1 $2 $3' : '$1 $2',
      )
    : t('Periksa format nomor', 'Check number format')
  input.setAttribute('aria-invalid', !ok)
}
region.onchange = input.oninput = normalize
all('button').forEach((btn, i) => {
  btn.onclick = () => {
    input.value = i ? '+65 8000 0000' : '+62 812 0000 0000'
    normalize()
    feedback($('output'))
  }
})
$('button').click()
