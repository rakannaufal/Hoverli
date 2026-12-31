import { t, $, all, accent, icon, motion, cleanup, color } from '../ui.js'
import { panel } from '../form.js'
panel(
  t('Sketsa paraf', 'Signature sketch'),
  `<canvas width="800" height="300" aria-label="${t('Area gambar', 'Drawing area')}"></canvas><div class="buttons"><button class="primary">${t('Contoh', 'Sample')}</button><button>${icon('replay')}${t('Urungkan', 'Undo')}</button></div>`,
  `canvas{display:block;width:100%;background:var(--ground);border-radius:var(--md);touch-action:none;cursor:crosshair}`,
)
const canvas = $('canvas'),
  ctx = canvas.getContext('2d'),
  strokes = []
const sample = Array.from({ length: 220 }, (_, i) => {
  const u = i / 219
  return [
    100 + u * 570 + Math.sin(u * 10 * Math.PI) * 45,
    170 + Math.cos(u * 10 * Math.PI) * (1 - u) * 112 - u * 46,
  ]
})
let raf,
  pen = null
function paint() {
  ctx.clearRect(0, 0, 800, 300)
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.lineWidth = 2
  ctx.strokeStyle = color('field-line')
  ctx.beginPath()
  ctx.moveTo(52, 228)
  ctx.lineTo(748, 228)
  ctx.stroke()
  ctx.lineWidth = 7
  ctx.strokeStyle = accent
  for (const stroke of strokes) {
    ctx.beginPath()
    for (const p of stroke) ctx.lineTo(...p)
    ctx.stroke()
  }
  $('button:last-child').disabled = !strokes.length
}
function add(p) {
  if (strokes.length === 20) strokes.shift()
  strokes.push(p)
  paint()
}
function draw(e) {
  if (e.pointerId !== pen) return
  const r = canvas.getBoundingClientRect(),
    points = strokes.at(-1)
  if (points.length < 2000)
    points.push([((e.clientX - r.x) * 800) / r.width, ((e.clientY - r.y) * 300) / r.height])
  paint()
}
canvas.onpointerdown = (e) => {
  if (pen !== null) return
  cancelAnimationFrame(raf)
  pen = e.pointerId
  canvas.setPointerCapture(pen)
  add([])
  draw(e)
}
canvas.onpointermove = draw
canvas.onlostpointercapture = () => {
  pen = null
}
const [demo, undo] = all('button')
demo.onclick = () => {
  if (pen !== null) return
  cancelAnimationFrame(raf)
  const start = performance.now()
  const path = []
  add(path)
  function step(time) {
    const n = motion.matches ? sample.length : Math.floor((time - start) / 5)
    path.push(...sample.slice(path.length, n))
    paint()
    if (path.length < sample.length) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
}
undo.onclick = () => {
  if (pen === null) {
    cancelAnimationFrame(raf)
    strokes.pop()
    paint()
  }
}
if (location.hash === '#poster') add(sample)
cleanup(() => cancelAnimationFrame(raf))
paint()
