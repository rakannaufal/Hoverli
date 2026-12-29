import { btn, demo, out, draw, seq, dot, path, text, range, reduced } from './ui.js'
export function T27() {
  draw(
    path('M35 78H325', 'var(--line)', 5) +
      dot(180, 78, 9) +
      text(180, 44, '?') +
      '<g id="head">' +
      dot(35, 78, 15, '#167de8') +
      '</g>',
  )
  const tl = window.gsap.timeline({ paused: true })
  function choose() {
    yes.disabled = no.disabled = false
    out('Pilih jalur|Choose path')
  }
  tl.to('#head', { x: 145, duration: 1 }).addPause(1, choose).to('#head', { x: 290, duration: 1 })
  demo(
    btn('Putar|Play', () => {
      yes.disabled = no.disabled = true
      out('')
      window.gsap.set('#head', { y: 0 })
      if (reduced.matches) {
        tl.pause(1)
        choose()
      } else tl.restart()
    }),
  )
  function go(d) {
    yes.disabled = no.disabled = true
    window.gsap.set('#head', { y: d })
    out(d < 0 ? 'A' : 'B')
    if (reduced.matches) tl.pause(2)
    else tl.resume()
  }
  const yes = demo(btn('A', () => go(-30))),
    no = btn('B', () => go(30))
  yes.disabled = no.disabled = true
  reduced.addEventListener('change', () => {
    if (!reduced.matches || tl.paused()) return
    if (tl.time() < 1) {
      tl.pause(1)
      choose()
    } else tl.pause(2)
  })
}
export function T42() {
  const points = [
      [82, 25],
      [141, 78],
      [82, 131],
      [23, 78],
    ],
    target = [
      [232, 24],
      [324, 24],
      [324, 132],
      [232, 132],
    ]
  let start = 0,
    v = 0.55
  function paint() {
    const end = seq(4, (i) => target[(i + start) % 4])
    const shape = window.gsap.utils.interpolate(points, end, v)
    draw(
      path('M' + points.join('L') + 'Z', 'var(--line)') +
        path('M' + end.join('L') + 'Z', 'var(--line)') +
        points.map((p, i) => path('M' + p + 'L' + end[i], '#a9d7fc', 2)).join('') +
        path('M' + shape.join('L') + 'Z', 'var(--action)', 3, '#a9d7fc99') +
        dot(...end[0]),
    )
    out('A1 · B' + (start + 1))
  }
  demo(
    btn('Geser titik|Shift index', () => {
      start = (start + 1) % 4
      paint()
    }),
  )
  range('Transisi|Transition', 100, 55, (n) => {
    v = n / 100
    paint()
  })
  paint()
}
