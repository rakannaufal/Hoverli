import { t, $, icon } from '../ui.js'
import { panel } from '../form.js'
panel(
  t('Arsipkan draf', 'Archive draft'),
  `<div class="track"><strong role="status">${t('Geser ke kanan', 'Slide right')}</strong><input aria-label="${t('Konfirmasi', 'Confirm')}" type="range" min="0" max="100" value="0"></div><button>${icon('replay')}${t('Ulangi', 'Reset')}</button>`,
  `.track{position:relative;display:grid;place-items:center;background:var(--ground);border-radius:22px;height:66px}.track strong{font-size:.95rem;padding-left:28px;pointer-events:none}.track input{appearance:none;position:absolute;inset:0;width:100%;height:100%;padding:6px;background:none;touch-action:pan-y}.track input::-webkit-slider-runnable-track{height:52px;background:none}.track input::-webkit-slider-thumb{appearance:none;width:52px;height:52px;margin:0;border:none;border-radius:17px;background:var(--action);box-shadow:none}.track input::-moz-range-track{background:none}.track input::-moz-range-progress{background:none}.track input::-moz-range-thumb{width:52px;height:52px;border:none;border-radius:17px;background:var(--action)}.track:focus-within{outline:3px solid var(--accent);outline-offset:3px}.track input:focus-visible{outline:0}.track.done{background:var(--action);color:var(--on)}.done strong{padding:0}.done input{opacity:0}.track{transition:background .25s}`,
)
const range = $('input')
range.oninput = () => {
  $('strong').style.opacity = String(Math.max(0, 1 - range.valueAsNumber / 32))
}
function set(done) {
  $('strong').style.opacity = '1'
  range.value = done ? '100' : '0'
  range.disabled = done
  $('.track').classList.toggle('done', done)
  $('strong').textContent = done ? t('Diarsipkan', 'Archived') : t('Geser ke kanan', 'Slide right')
}
range.onchange = () => {
  if (range.valueAsNumber >= 90) set(true)
}
range.onpointerup = () => {
  set(range.valueAsNumber >= 90)
}
range.onpointercancel = () => set(false)
range.onblur = () => set(range.disabled || range.valueAsNumber >= 90)
$('button').onclick = () => set(false)
