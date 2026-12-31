import { t, $, all, repeat } from '../ui.js'
import { panel } from '../form.js'
panel(
  t('Waktu berangkat', 'Departure time'),
  `<div class="row"><svg viewBox="0 0 120 120" width="42%" aria-hidden="true"><circle cx="60" cy="60" r="59" fill="var(--action)"/>${repeat(12, (i) => `<path transform="rotate(${i * 30} 60 60)" d="M60 8v6" stroke="var(--on)" stroke-width="3"/>`)}<g stroke="var(--on)" stroke-width="6" stroke-linecap="round"><line x1="60" y1="60" x2="60" y2="34"/><line x1="60" y1="60" x2="60" y2="21" stroke-width="4"/></g></svg><div class="row">${[24, 60].map((n, i) => `<label>${i ? t('Menit', 'Min') : t('Jam', 'Hour')}<select>${repeat(n, (v) => `<option ${v === (i ? 15 : 8) ? 'selected' : ''}>${String(v).padStart(2, '0')}</option>`)}</select></label>`).join('')}</div></div><button>+ 15 ${t('menit', 'minutes')}</button>`,
  `.panel>.row{justify-content:space-around}line{transform-origin:60px 60px;transition:rotate .55s var(--spring)}select{padding:8px}`,
)
const [hour, min] = all('select')
let prev = 0
function draw() {
  const m = hour.selectedIndex * 60 + min.selectedIndex
  prev = m + 1440 * Math.round((prev - m) / 1440)
  const [a, b] = all('line')
  a.style.rotate = prev * 0.5 + 'deg'
  b.style.rotate = prev * 6 + 'deg'
}
hour.onchange = min.onchange = draw
$('button').onclick = () => {
  const next = (hour.selectedIndex * 60 + min.selectedIndex + 15) % 1440
  hour.selectedIndex = Math.floor(next / 60)
  min.selectedIndex = next % 60
  draw()
}
draw()
