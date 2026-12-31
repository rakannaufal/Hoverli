import { t, $ } from '../ui.js'
import { panel } from '../form.js'
panel(
  t('Ukuran kolom', 'Column size'),
  `<div class="between"><label for="width">${t('Lebar', 'Width')} (%)</label><input id="width" type="number" min="10" max="100" value="64"></div><div class="track"><i></i></div>`,
  `label{cursor:ew-resize;touch-action:none;user-select:none;padding:14px 0;color:var(--action)}#width{width:100px}.track{background:var(--ground);border-radius:14px}i{display:block;background:var(--action);height:76px;border-radius:14px;transform-origin:left}`,
)
const field = $('input'),
  label = $('label')
let x, value
const clamp = (n) => Math.min(100, Math.max(10, n))
function draw() {
  $('i').style.transform = 'scaleX(' + clamp(Number(field.value)) / 100 + ')'
}
label.onpointerdown = (e) => {
  x = e.clientX
  value = Number(field.value)
  label.setPointerCapture(e.pointerId)
}
label.onpointermove = (e) => {
  if (label.hasPointerCapture(e.pointerId)) {
    field.value = clamp(value + Math.round((e.clientX - x) / 2))
    draw()
  }
}
field.oninput = draw
field.onchange = () => {
  field.value = Math.round(clamp(Number(field.value)))
  draw()
}
draw()
