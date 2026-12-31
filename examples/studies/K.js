import {
  stage,
  t,
  el,
  div,
  btn,
  field,
  demo,
  seq,
  out,
  change,
  line,
  range,
  tabs,
  grid,
  drag,
  draw,
  dot,
  path,
  text,
  clamp,
} from './ui.js'
export function K17() {
  let tolerance = 1
  const input = field('Cari|Search', 'hovre', show),
    result = div('grid')
  function distance(a, b) {
    const d = seq(a.length + 1, (i) => seq(b.length + 1, (j) => i + j))
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(
          d[i - 1][j] + 1,
          d[i][j - 1] + 1,
          d[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]),
        )
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
          d[i][j] = Math.min(d[i][j], 1 + d[i - 2][j - 2])
      }
    return d.at(-1).at(-1)
  }
  function show() {
    result.replaceChildren()
    for (const word of ['hover', 'cover', 'lover', 'over']) {
      const n = distance(input.value.toLowerCase(), word)
      if (n <= tolerance) line(result, word, n + ' Δ', n === 0)
    }
    out(
      t('Toleransi|Tolerance') + ' ' + tolerance + ' · ' + result.children.length + t(' hasil| matches'),
    )
  }
  input.maxLength = 28
  demo(
    range('Δ', 3, 1, (v) => {
      tolerance = v
      show()
    }),
  )
  show()
}
export function K19() {
  const values = ['CSS', 'CSS + SVG', 'JS', 'JS + SVG', 'CSS + JS']
  const list = div('grid')
  let join = false,
    group = false
  function show() {
    list.replaceChildren()
    out(
      group
        ? '(CSS ' + (join ? 'AND' : 'OR') + ' JS) AND NOT SVG'
        : 'CSS ' + (join ? 'AND' : 'OR') + ' (JS AND NOT SVG)',
    )
    for (const s of values) {
      const a = s.includes('CSS'),
        b = s.includes('JS'),
        c = !s.includes('SVG')
      const match = group ? (join ? a && b : a || b) && c : join ? a && b && c : a || (b && c)
      line(list, s, match ? '✓' : '–', match)
    }
  }
  demo(
    btn('( )', () => {
      group = !group
      show()
    }),
  )
  demo(
    btn('AND / OR', () => {
      join = !join
      show()
    }),
  )
  show()
}
export function K20() {
  const input = field('Cari|Search', 'title:awan', show),
    list = div('grid')
  function show() {
    list.replaceChildren()
    for (const [title, by] of [
      ['Awan', 'Rani'],
      ['Danau', 'Awan'],
      ['Awan biru', 'Lia'],
    ]) {
      if (
        input.value
          .toLowerCase()
          .trim()
          .split(/\s+/)
          .every((part) => {
            const [key, q] = part.split(':')
            return (
              q === undefined ? title + ' ' + by : key === 'title' ? title : key === 'by' ? by : ''
            )
              .toLowerCase()
              .includes(q ?? key)
          })
      )
        line(list, title, by)
    }
    out(list.children.length + t(' hasil| matches'))
  }
  demo(
    btn('title: / by:', () => change(input, input.value.startsWith('by:') ? 'title:awan' : 'by:awan')),
  )
  show()
}
export function K22() {
  const pairs = [
    ['gulir', 'scroll'],
    ['geser', 'slide'],
    ['putar', 'rotate'],
    ['pantul', 'bounce'],
  ]
  const input = field('Cari|Search', 'gulir', show),
    list = div('grid')
  function show() {
    list.replaceChildren()
    for (const [a, b] of pairs)
      if ((a + ' ' + b).includes(input.value.toLowerCase().trim()))
        line(list, 'ID · ' + a, 'EN · ' + b, true)
    out(list.children.length + t(' pasangan| pairs'))
  }
  let i = 0
  demo(btn('Contoh|Sample', () => change(input, pairs[++i % 4][i % 2])))
  show()
}
export function K42() {
  let end = 9
  const g = grid(7)
  const cells = seq(21, (i) => div('tile', g, i + 1))
  function show() {
    cells.forEach((c, i) => {
      c.classList.toggle('chosen', i + 1 <= end && i + 1 > end - 7)
    })
    out(end - 6 + ' – ' + end + t(' Juni| June'))
  }
  demo(
    btn('+ 1 ' + t('hari|day'), () => {
      end = end === 21 ? 7 : end + 1
      show()
    }),
  )
  btn('− 1', () => {
    end = Math.max(7, end - 1)
    show()
  })
  show()
}
export function K44() {
  const items = [
    [0, 0],
    [0, 1],
    [0, 1],
    [1, 1],
    [1, 1],
    [1, 1],
  ]
  const selected = [-1, -1],
    groups = [
      ['Biru|Blue', 'Putih|White'],
      ['S', 'M'],
    ]
  const bars = groups.map((ls, i) =>
    tabs(
      ls,
      (j) => {
        selected[i] = selected[i] === j ? -1 : j
        show()
      },
      stage,
      -1,
    ),
  )
  function show() {
    bars.forEach(
      (bar, i) =>
        void [...bar.children].forEach((b, j) => {
          b.ariaPressed = String(selected[i] === j)
          b.textContent =
            t(groups[i][j]) +
            ' · ' +
            items.filter((x) => x[i] === j && (selected[1 - i] < 0 || x[1 - i] === selected[1 - i]))
              .length
        }),
    )
    out(
      items.filter((x) => selected.every((s, i) => s < 0 || x[i] === s)).length + t(' produk| products'),
    )
  }
  bars[0].lastChild.dataset.sample = ''
  bars[1].firstChild.dataset.sample = ''
  show()
}
export function K48() {
  const list = div('grid')
  const options = grid(2)
  let applied = [false, false]
  const toggles = ['CSS', 'SVG'].map((l) => {
    const box = el('label', options, 'well', l)
    box.style.minHeight = '44px'
    return field(l, '', () => {}, box, 'checkbox')
  })
  function show() {
    list.replaceChildren()
    for (const x of ['CSS', 'CSS + SVG', 'SVG'])
      if (applied.every((a, i) => !a || x.includes(toggles[i].ariaLabel))) div('tile', list, x)
  }
  toggles[0].dataset.sample = ''
  toggles[1].dataset.sample = ''
  demo(
    btn('Terapkan|Apply', () => {
      applied = toggles.map((x) => x.checked)
      show()
    }),
  )
  btn('Batal|Cancel', () =>
    toggles.forEach((x, i) => {
      x.checked = applied[i]
    }),
  )
  show()
}
export function K71() {
  let x = 0,
    anchor = 0,
    auto = true
  const pts = [32, 166, 240, 357, 408, 453, 489, 535, 565]
  const map = div()
  function query() {
    out(pts.filter((p) => p >= x && p < x + 360).length + t(' tempat| places'))
  }
  function show() {
    position.value = x
    draw(
      path('M' + -x + ' 105l140 -54 154 56 281 -90', 'var(--line)', 15) +
        pts
          .map(
            (p, i) =>
              dot(p - x, 70 + 34 * Math.sin(i * 2), 8) + text(p - x, 50 + 34 * Math.sin(i * 2), i + 1),
          )
          .join(''),
      map,
    )
    if (auto) query()
  }
  drag(map, (v, _y, start) => {
    if (start) anchor = x + v
    x = clamp(anchor - v, 0, 208)
    show()
  })
  const position = range('Posisi|Position', 208, 0, (v) => {
    x = v
    show()
  })
  demo(
    btn('Geser|Pan', () => {
      x = x ? 0 : 200
      show()
    }),
  )
  btn('Auto', (b) => {
    auto = !auto
    b.ariaPressed = String(auto)
    show()
  }).ariaPressed = 'true'
  btn('Cari|Search', query)
  show()
}
export function K75() {
  const list = div('grid'),
    seen = new Set()
  let following = false,
    i = 0
  function follow(b) {
    following = !following
    b.ariaPressed = String(following)
    out(following ? 'Aktif · UI|Following · UI' : 'Jeda|Paused')
  }
  demo(btn('Ikuti UI|Follow UI', follow))
  function add() {
    const title = ['UI · Nusa', 'QA · Sora', 'UI · Lago', 'UI · Nusa'][i++ % 4]
    const fresh = !seen.has(title)
    seen.add(title)
    if (following && fresh && title.startsWith('UI')) line(list, title, '✓', true)
    out(title + ' · ' + list.children.length + t(' pemberitahuan| alerts'))
  }
  for (let j = 0; j < 3; j++)
    btn(['Nusa', 'Sora', 'Lago'][j], () => {
      i = j
      add()
    }).dataset.sample = ''
  div('well', stage, 'UI · Nusa / QA · Sora / UI · Lago')
}
export function K970() {
  const active = [true, true, true, true],
    products = ['1101', '1011', '0111', '0011', '1001']
  const labels = ['S', 'Biru|Blue', 'Linen', 'Lokal|Local']
  function results(skip = -1) {
    return products.filter((s) => active.every((v, i) => i === skip || !v || s[i] === '1')).length
  }
  const buttons = labels.map((_, i) =>
    btn(
      '',
      () => {
        active[i] = !active[i]
        show()
      },
      stage,
    ),
  )
  function show() {
    buttons.forEach((b, i) => {
      b.textContent = (active[i] ? '− ' : '+ ') + t(labels[i]) + (active[i] ? ' · ' + results(i) : '')
      b.ariaPressed = String(active[i])
    })
    out(
      results()
        ? results() + t(' hasil| results')
        : 'Kosong · hapus satu filter|No results · remove a filter',
    )
  }
  buttons[1].dataset.sample = ''
  show()
}
