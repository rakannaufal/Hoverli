import { t, $, motion, cleanup } from '../ui.js'
import { panel } from '../form.js'
panel(
  t('Daftar putar', 'Playlist'),
  `<div class="between"><b>01 · ${t('Pagi', 'Morning')}</b><small>03:12</small></div><button aria-label="${t('Petik garis', 'Pluck the line')}"><svg viewBox="0 0 360 108" aria-hidden="true"><path d="M4 54H356" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3"/><circle cx="180" cy="54" r="8" fill="currentColor"/></svg></button><div class="between"><b>02 · ${t('Senja', 'Dusk')}</b><small>04:21</small></div>`,
  `.panel button{border:0;border-radius:var(--md);touch-action:none;background:transparent;cursor:ns-resize;color:var(--action);padding:0;width:100%}.panel svg{width:100%;overflow:visible}`,
)
const line = $('button')
let height = 0,
  raf
function draw(y) {
  height = y
  $('path').setAttribute('d', 'M4 54 Q180 ' + (54 + 2 * y) + ' 356 54')
  $('circle').setAttribute('cy', 54 + y)
}
function release() {
  cancelAnimationFrame(raf)
  const start = performance.now(),
    value = height
  if (motion.matches) {
    draw(0)
    return
  }
  function step(time) {
    const elapsed = (time - start) / 1000
    if (elapsed > 1.1 || motion.matches) {
      draw(0)
      return
    }
    draw(value * Math.exp(-4.7 * elapsed) * Math.cos(25 * elapsed))
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
function drag(e) {
  const box = $('svg').getBoundingClientRect()
  draw(Math.min(46, Math.max(-46, (108 * (e.clientY - box.top)) / box.height - 54)))
}
line.onpointerdown = (e) => {
  cancelAnimationFrame(raf)
  line.setPointerCapture(e.pointerId)
  drag(e)
}
line.onpointermove = (e) => {
  if (line.hasPointerCapture(e.pointerId)) drag(e)
}
line.onlostpointercapture = release
line.onclick = (e) => {
  if (e.detail === 0 || Math.abs(height) < 4) {
    draw(42)
    release()
  }
}
cleanup(() => cancelAnimationFrame(raf))
