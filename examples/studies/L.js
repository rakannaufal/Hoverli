import {
  stage,
  t,
  el,
  div,
  btn,
  demo,
  seq,
  out,
  range,
  grid,
  field,
  draw,
  drag,
  path,
  dot,
  text,
  clamp,
  tabs,
} from './ui.js'
function table() {
  const table = el('table')
  table.style.tableLayout = 'fixed'
  return [
    ['Atlas', '2025', '12'],
    ['Lago · Bali', '2026', '24'],
    ['Sora', '2027', '08'],
  ].map((arr, i) => arr.map((v, _j) => el(i ? 'td' : 'th', table.rows[i] || table.insertRow(), ' ', v)))
}
export function L19() {
  const rows = table(),
    handle = rows[0][0]
  function resize(v) {
    handle.style.width = v + '%'
    out(Math.round(handle.getBoundingClientRect().width) + ' px')
  }
  const r = demo(range('Atlas', 62, 35, resize, 22))
  function fit() {
    const c = document.createElement('canvas').getContext('2d')
    c.font = getComputedStyle(rows[1][0]).font
    const n = clamp(
      Math.ceil(((c.measureText(rows[1][0].textContent).width + 18) * 100) / stage.clientWidth),
      22,
      62,
    )
    resize(n)
    r.value = n
  }
  handle.style.borderRight = '3px solid var(--action)'
  handle.ondblclick = fit
  btn('Pas|Fit', fit)
  drag(handle, (_x, _y, _start, e) => {
    const n = clamp(((e.clientX - stage.getBoundingClientRect().left) * 100) / stage.clientWidth, 22, 62)
    resize(n)
    r.value = n
  })
  resize(35)
}
export function L20() {
  const rows = table()
  ;['Tahun|Year', 'Stok|Stock'].forEach((l, i) => {
    rows[0][i + 1].textContent = t(l)
    const b = btn(l, (e) => {
      for (const r of rows) r[i + 1].hidden = !r[i + 1].hidden
      e.ariaPressed = String(!rows[0][i + 1].hidden)
    })
    b.ariaPressed = 'true'
    b.dataset.sample = ''
  })
}
export function L26() {
  const g = grid(4)
  let anchor = 0,
    tip = 5,
    waiting = false
  function choose(i, extend = false) {
    if (!waiting && !extend) anchor = i
    tip = i
    waiting = !waiting && !extend
    show()
  }
  const cells = seq(12, (i) => {
    const b = btn(
      i + 1,
      (_, ev) => {
        if (ev.detail === 0) choose(i, ev.shiftKey)
      },
      g,
    )
    b.onkeydown = (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[e.key]
      if (!d) return
      e.preventDefault()
      tip =
        Math.abs(d) === 1
          ? i - (i % 4) + clamp((i % 4) + d, 0, 3)
          : clamp((i >> 2) + d / 4, 0, 2) * 4 + (i % 4)
      waiting = false
      if (!e.shiftKey) anchor = tip
      cells[tip].focus()
      show()
    }
    return b
  })
  function show() {
    let n = 0
    cells.forEach((b, i) => {
      const inBox =
        ((i % 4) - (anchor % 4)) * ((i % 4) - (tip % 4)) <= 0 &&
        ((i >> 2) - (anchor >> 2)) * ((i >> 2) - (tip >> 2)) <= 0
      b.ariaPressed = String(inBox)
      if (inBox) n += i + 1
    })
    out((waiting ? t('Pilih sel akhir · |Pick last cell · ') : '') + 'Σ ' + n)
  }
  const cell = (x, y) => clamp(Math.floor(y / 52), 0, 2) * 4 + clamp(Math.floor(x / 90), 0, 3)
  let origin
  drag(
    g,
    (x, y, start) => {
      const pos = cell(x, y)
      if (start) {
        origin = pos
        return
      }
      if (pos === origin) return
      anchor = origin
      tip = pos
      waiting = false
      show()
    },
    (x, y, e) => {
      const pos = cell(x, y)
      if (pos === origin) return choose(pos, e.shiftKey)
      anchor = origin
      tip = pos
      waiting = false
      show()
    },
  )
  demo(
    btn('Perluas|Extend', () => {
      waiting = false
      tip = (tip + 3) % 12
      show()
    }),
  )
  show()
}
export function L27() {
  let target = 50
  const g = grid(3)
  const cells = [42, 50, 75].map((v, i) => {
    const l = div('tile', g)
    const n = field('ABC'[i], v, show, l, 'number')
    n.style.width = '100%'
    return [n, el('b', l)]
  })
  function show() {
    cells.forEach(([e, b]) => {
      b.textContent = +e.value < target ? '↓' : +e.value === target ? '=' : '↑'
      e.parentElement.classList.toggle('mark', +e.value >= target)
    })
    out('Target · ' + target)
  }
  demo(
    range(
      'Target',
      90,
      target,
      (v) => {
        target = v
        show()
      },
      20,
    ),
  )
  show()
}
export function L32() {
  const rows = table()
  const labels = ['Nama|Name', 'Tahun|Year', 'Stok|Stock'].map(t)
  rows[0].forEach((n, i) => {
    n.textContent = labels[i]
  })
  function size(n) {
    const s = n < 75
    rows[0][0].parentElement.hidden = s
    rows[0][0].closest('table').style.width = n + '%'
    for (const row of rows.slice(1)) {
      row[0].parentElement.style.display = s ? 'grid' : ''
      row.forEach((cell, i) => {
        cell.style.display = s ? 'flex' : ''
        cell.style.justifyContent = 'space-between'
        cell.style.gap = '8px'
        if (s && !cell.children.length) cell.prepend(el('b', cell, '', labels[i]))
        if (!s) cell.querySelector('b')?.remove()
      })
    }
  }
  demo(range('Lebar|Width', 100, 100, size, 62))
}
export function L99() {
  const pts = [
      [180, 16],
      [288, 116],
      [72, 116],
    ],
    flows = [
      [0, 9, 4],
      [3, 0, 6],
      [7, 2, 0],
    ]
  function show(i) {
    draw(
      pts
        .map(([x, y], j) =>
          pts
            .map(([a, b], k) =>
              k === j
                ? ''
                : path(
                    `M${x} ${y}Q${180 + (b - y) * 0.2} ${76 + (x - a) * 0.2} ${a} ${b}`,
                    i === j ? 'var(--action)' : i === k ? '#167de8' : 'var(--line)',
                    flows[j][k] * 1.6,
                  ),
            )
            .join(''),
        )
        .join('') + pts.map(([x, y], k) => dot(x, y, 15, '#a9d7fc') + text(x, y + 5, 'ABC'[k])).join(''),
    )
    out('↗ ' + flows[i].reduce((a, b) => a + b) + ' · ↙ ' + flows.reduce((s, r) => s + r[i], 0))
  }
  const group = tabs(['A', 'B', 'C'], show, stage.nextElementSibling, 2)
  for (const b of group.children) b.dataset.sample = ''
  show(2)
}
export function L107() {
  let mask = 7
  const data = [1, 2, 3, 5, 7, 7, 7, 9, 13, 17, 23, 31]
  const g = grid(5),
    boxes = seq(5, (i) =>
      btn(
        'ABCDE'[i],
        () => {
          mask ^= 1 << i
          show()
        },
        g,
      ),
    )
  const plot = div()
  function show() {
    boxes.forEach((b, i) => {
      b.ariaPressed = String(!!(mask & (1 << i)))
    })
    const counts = [...new Set(data.concat(mask))]
    draw(
      counts
        .map((m, i) => {
          const x = 20 + 31 * i
          return (
            path(
              'M' + x + ' 51v-' + data.filter((v) => v === m).length * 12,
              m === mask ? 'var(--action)' : 'var(--line)',
              12,
            ) +
            seq(5, (j) => dot(x, 68 + j * 18, 5, m & (1 << j) ? 'var(--action)' : 'var(--line)')).join(
              '',
            )
          )
        })
        .join(''),
      plot,
    )
    out('Σ ' + data.filter((v) => v === mask).length)
  }
  boxes[2].dataset.sample = ''
  show()
}
export function L119() {
  const points = [
    [80, 55],
    [87, 50],
    [101, 65],
    [96, 71],
    [207, 82],
    [218, 85],
    [222, 88],
    [270, 44],
  ]
  function zoom(k) {
    const groups = []
    for (const [x, y] of points) {
      const cx = x < 150 ? 90 : 220,
        X = cx + ((x - cx) * k) / 2,
        Y = 70 + ((y - 70) * k) / 2
      const old = groups.find((p) => Math.hypot(p.x - X, p.y - Y) < 25)
      if (old) old.n++
      else groups.push({ x: X, y: Y, n: 1 })
    }
    draw(
      path('M0 78L90 65L216 96L360 18', 'var(--line)', 8) +
        groups.map((g) => dot(g.x, g.y, 13, '#a9d7fc') + text(g.x, g.y + 5, g.n)).join(''),
    )
    out(groups.length + t(' grup · 8 lokasi| groups · 8 places'))
  }
  demo(range('Zoom', 5, 2, zoom, 1, undefined, 0.1))
  zoom(2)
}
export function L66() {
  const values = seq(40, (i) => Math.round(32 * Math.sin(i / 4) + 22 * Math.cos(i / 2)))
  let bands = 2,
    at = 6
  function show() {
    draw(
      values
        .map((v, i) =>
          seq(bands, (k) => {
            const h = clamp(Math.abs(v) - (k * 60) / bands, 0, 60 / bands)
            return `<rect x="${6 + i * 8.8}" y="${76 + (bands === 1 && v < 0 ? 0 : -h)}" width="9" height="${h}" fill="${v < 0 ? '#095f92' : '#167de8'}" opacity="${(k + 1) / bands}"/>`
          }).join(''),
        )
        .join('') + path('M4 77H356M' + (10 + at * 8.8) + ' 10v132', 'var(--ink)', 1),
    )
    out(bands + t(' pita · | bands · ') + 'T' + at + ' = ' + values[at])
  }
  demo(
    range(
      'Pita|Bands',
      4,
      2,
      (n) => {
        bands = n
        show()
      },
      1,
    ),
  )
  range('T', 39, at, (n) => {
    at = n
    show()
  })
  show()
}
export function L970() {
  let cost = 60
  const price = div('big tile')
  function show() {
    const v = +margin.value
    price.textContent =
      v >= 100 || v < 0
        ? t('Tidak valid|Invalid')
        : 'Rp ' + Math.round((cost * 1000) / (1 - v / 100)).toLocaleString('id-ID')
    out(v >= 100 || v < 0 ? 'Pilih 0–99%|Choose 0–99%' : t('Biaya |Cost ') + cost + 'k · ' + v + '%')
  }
  const margin = demo(range('Margin', 100, 25, show))
  range(
    'Biaya|Cost',
    95,
    60,
    (v) => {
      cost = v
      show()
    },
    10,
  )
  show()
}
export function L971() {
  function show(h) {
    draw(
      path('M0 135L60 20L126 82L180 38L240 135', 'var(--action)', 3, '#a9d7fc') +
        path('M0 ' + h + 'H240', '#167de8', 2) +
        path('M300 135V82L270 20M300 82L330 38') +
        (h >= 82
          ? dot(300, h)
          : dot(300 - ((82 - h) * 30) / 62, h) + (h >= 38 ? dot(300 + ((82 - h) * 30) / 44, h) : '')),
    )
    out((h < 38 || h >= 82 ? 1 : 2) + t(' wilayah| regions') + ' · ' + (135 - h) + ' m')
  }
  demo(range('Irisan|Level', 130, 62, show, 21))
  show(62)
}
