import { draw, path, dot, drag, range, btn, demo, t, seq, out, clamp } from './ui.js'
export function O22() {
  function look(x, y) {
    const a = (Math.atan2(y - 78, x - 180) * 180) / Math.PI
    draw(
      path('M180 78L' + x + ' ' + y, 'var(--line)', 2) +
        dot(x, y, 10) +
        `<g transform="rotate(${a} 180 78)">${dot(180, 78, 39, '#a9d7fc') + path('M158 62L225 78L158 94L175 78Z', 'var(--action)', 2, 'white') + dot(180, 78, 5)}</g>`,
    )
    const angle = (Math.round(a) + 360) % 360
    if (angle !== 0 || +r.value !== 360) r.value = angle
    out(angle + '°')
  }
  drag(document.querySelector('#stage'), look)
  const r = demo(
    range('Arah|Angle', 360, 0, (a) => {
      const x = Math.cos((a * Math.PI) / 180),
        y = Math.sin((a * Math.PI) / 180)
      const radius = 1 / Math.hypot(x / 114, y / 63)
      look(180 + radius * x, 78 + radius * y)
    }),
  )
  look(292, 30)
}
export function O70() {
  let side = 0,
    forward = -2
  function paint() {
    const width = forward >= 0 ? 900 : 212 / -forward,
      center = 180 - (side * width) / 2
    const proj = (x, y, z) => [180 + (110 * (x - side)) / (z - forward), 78 + (110 * y) / (z - forward)]
    const frame = (z) =>
      path(
        'M' +
          [
            [-3, -2],
            [3, -2],
            [3, 2],
            [-3, 2],
          ]
            .map(([x, y]) => proj(x, y, z))
            .join('L') +
          'Z',
        'var(--line)',
        1,
      )
    draw(
      `<defs><clipPath id="portal"><rect x="${center - width / 2}" y="${78 - width * 0.66}" width="${width}" height="${width * 1.32}" rx="9"/></clipPath></defs><g clip-path="url(#portal)"><rect width="360" height="156" fill="white"/>${seq(5, (i) => frame(i + 2)).join('')}${seq(4, (i) => path('M' + proj(i % 2 ? 3 : -3, i < 2 ? 2 : -2, 2) + 'L' + proj(i % 2 ? 3 : -3, i < 2 ? 2 : -2, 7), 'var(--line)', 2)).join('')}${dot(...proj(0.6, 0, 3), 45 / (3 - forward))}${dot(...proj(-1, 0.4, 4), 63 / (4 - forward), '#a9d7fc')}</g>`,
    )
    out(forward < 0 ? 'Di luar|Outside' : 'Di dalam|Inside')
  }
  demo(
    range(
      'Maju|Forward',
      1,
      -2,
      (n) => {
        forward = n
        paint()
      },
      -3,
      undefined,
      0.05,
    ),
  )
  range(
    'Samping|Side',
    0.7,
    0,
    (n) => {
      side = n
      paint()
    },
    -0.7,
    undefined,
    0.05,
  )
  paint()
}
export function O78() {
  let local = true,
    axis = 0,
    value = 34
  const angle = () => (axis * Math.PI) / 2 + (local ? 0.46 : 0)
  function paint() {
    const a = angle(),
      x = 180 + Math.cos(a) * value,
      y = 78 + Math.sin(a) * value
    draw(
      `<g transform="translate(${x} ${y}) rotate(26)">${path('M-25 -17H25V17H-25Z', 'var(--action)', 2, '#a9d7fc')}</g>` +
        path(
          'M' +
            (180 - 70 * Math.cos(a)) +
            ' ' +
            (78 - 70 * Math.sin(a)) +
            'L' +
            (180 + 70 * Math.cos(a)) +
            ' ' +
            (78 + 70 * Math.sin(a)),
        ) +
        dot(x, y, 8),
    )
    out(
      (local ? t('Lokal|Local') : 'Global') +
        ' · ' +
        (axis ? 'Y' : 'X') +
        ' · ' +
        Math.round(x) +
        ', ' +
        Math.round(y),
    )
  }
  drag(document.querySelector('#stage'), (x, y) => {
    value = clamp((x - 180) * Math.cos(angle()) + (y - 78) * Math.sin(angle()), -52, 52)
    position.value = value
    paint()
  })
  demo(
    btn('Lokal / global|Local / global', () => {
      local = !local
      paint()
    }),
  )
  demo(
    btn('X / Y', () => {
      axis = 1 - axis
      paint()
    }),
  )
  const position = range(
    'Posisi|Position',
    52,
    34,
    (v) => {
      value = v
      paint()
    },
    -52,
  )
  paint()
}
function surface(count, sweep, profile) {
  const ring = (j, a) => {
    const r = profile(j)
    return [180 + r * Math.cos(a), 28 + j * 10 + r * Math.sin(a) * 0.35]
  }
  const end = (sweep * Math.PI) / 180
  draw(
    seq(11, (j) =>
      path('M' + seq(count + 1, (i) => ring(j, (i * end) / count)).join('L'), '#167de8', 1.3),
    ).join('') +
      seq(count, (i) =>
        path('M' + seq(11, (j) => ring(j, (i * end) / count)).join('L'), 'var(--action)', 1.3),
      ).join(''),
  )
}
export function O92() {
  let angle = 273,
    belly = 63
  function paint() {
    surface(20, angle, (j) => 23 + belly * Math.sin((j * Math.PI) / 10) ** 2)
    out(angle + '°')
  }
  demo(
    range(
      'Putaran|Sweep',
      360,
      angle,
      (n) => {
        angle = n
        paint()
      },
      5,
    ),
  )
  range(
    'Profil|Profile',
    96,
    belly,
    (n) => {
      belly = n
      paint()
    },
    10,
  )
  paint()
}
export function O95() {
  let angle = -0.86,
    weight = 0.45
  function paint() {
    const bend = (x, y, w) => [
      172 + x * (1 - w) + (x * Math.cos(angle) - y * Math.sin(angle)) * w,
      101 + y * (1 - w) + (x * Math.sin(angle) + y * Math.cos(angle)) * w,
    ]
    const pts = seq(21, (i) =>
      [-18, 18].map((y) => bend(i * 9 - 90, y, clamp((i - 10) / 5 + weight, 0, 1))),
    )
    draw(
      pts.map(([a, b]) => path('M' + a + 'L' + b, '#a9d7fc', 7)).join('') +
        path('M82 101H172L' + bend(90, 0, 1), 'var(--action)', 5) +
        dot(172, 101, 7),
    )
    out(Math.round((1 - weight) * 100) + '% · ' + Math.round(weight * 100) + '%')
  }
  demo(
    range('Siku|Elbow', 90, 50, (v) => {
      angle = (-v * Math.PI) / 180
      paint()
    }),
  )
  range('Bobot|Weight', 100, 45, (v) => {
    weight = v / 100
    paint()
  })
  paint()
}
export function O970() {
  function paint(n) {
    const p = (i, j) => {
      const r = 68 * Math.sin((j * Math.PI) / 8),
        a = (i * Math.PI * 2) / n
      return [180 + r * Math.cos(a), 78 - 63 * Math.cos((j * Math.PI) / 8) + r * 0.29 * Math.sin(a)]
    }
    draw(
      dot(180, 78, 68, '#e2f0fb') +
        seq(n, (i) =>
          seq(8, (j) =>
            path(
              'M' + [p(i, j), p(i + 1, j), p(i, j + 1), p(i, j)].join('L'),
              j === 0 || j === 7 ? '#167de8' : 'var(--action)',
              1,
            ),
          ).join(''),
        ).join(''),
    )
    out(
      n * 14 +
        t(' segitiga · | triangles · ') +
        'Δ ' +
        (68 * (1 - Math.cos(Math.PI / n))).toFixed(1) +
        ' px',
    )
  }
  demo(range('Sisi|Sides', 30, 9, paint, 3))
  paint(9)
}
