import { t, seq, out, btn, demo, range, draw, path, dot, text, animate } from './ui.js'
function pose(x, y, step, angle = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">${dot(0, -44, 8) + path(`M0 -33V-12M${-step} 8L0 -12L${step} 8M${-step * 0.9} -18L0 -30L${step * 0.9} -18`, 'var(--action)', 6)}</g>`
}
export function B970() {
  const poses = seq(12, (i) => ({ speed: i % 4, angle: Math.floor(i / 4) * 35 - 35 }))
  let speed = 1,
    heading = 0
  function show() {
    const score = (p) => (p.speed - speed) ** 2 + ((p.angle - heading) / 30) ** 2
    const best = poses.reduce((a, b) => (score(a) < score(b) ? a : b))
    draw(
      path('M6 122H354', 'var(--line)') +
        pose(87, 105, 5 + 6 * best.speed, best.angle * 0.5) +
        seq(
          4,
          (i) =>
            pose(176 + i * 47, 105, 4 + i * 5, best.angle * 0.5) +
            dot(176 + i * 47, 133, 5, i === best.speed ? 'var(--action)' : 'var(--line)'),
        ).join('') +
        text(88, 30, best.angle + '°'),
    )
    out(t('Pose|Pose') + ' ' + (poses.indexOf(best) + 1) + ' / 12')
  }
  demo(
    range(
      'Arah|Heading',
      45,
      0,
      (v) => {
        heading = v
        show()
      },
      -45,
    ),
  )
  range('Laju|Speed', 3, 1, (v) => {
    speed = v
    show()
  })
  show()
}
export function B971() {
  let target = 280,
    stop
  function show(p) {
    const pos = (i) => [
      32 + 200 * i + (target - 232) * Math.max(0, 2 * i - 1) ** 2,
      132 - 270 * i * (1 - i),
    ]
    draw(
      path('M32 132Q132 -3 232 132', 'var(--line)', 4) +
        path('M' + seq(33, (i) => pos(i / 32)).join('L'), '#167de8', 2) +
        dot(target, 140, 10, '#a9d7fc') +
        pose(...pos(p), 6 + 12 * Math.sin(Math.PI * p), 8 * (0.5 - p)),
    )
  }
  range(
    'Tujuan|Target',
    328,
    280,
    (v) => {
      target = v
      show(1)
    },
    160,
  )
  demo(
    btn('Lompat|Jump', () => {
      stop?.()
      stop = animate(1050, show)
    }),
  )
  show(0)
}
