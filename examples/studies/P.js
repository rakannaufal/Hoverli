import {
  stage,
  btn,
  demo,
  draw,
  seq,
  point,
  scroll,
  out,
  line,
  tabs,
  path,
  t,
  trace,
  dot,
} from './ui.js'
export function P20() {
  let raw = [],
    dense = [],
    simulated = false,
    building = false
  function show() {
    draw(
      (dense.length > 1 ? path('M' + dense.join('L'), '#167de8', 5) : '') +
        (raw.length > 1 ? path('M' + raw.join('L'), 'var(--ink)', 1.7) : '') +
        (simulated ? raw.map(([x, y]) => dot(x, y, 4)).join('') : ''),
    )
    out(
      (simulated ? t('Simulasi · |Simulation · ') : '') +
        t('Utama|Main') +
        ' ' +
        raw.length +
        ' · ' +
        t('Gabungan|Coalesced') +
        ' ' +
        dense.length,
    )
  }
  function append(x, y) {
    if (!building) {
      raw = []
      dense = []
      simulated = building = true
    }
    raw.push([x, y])
    if (raw.length === 1) dense = [[x, y]]
    else {
      const [a, b] = raw.at(-2)
      for (let i = 1; i <= 8; i++) {
        const u = i / 8
        dense.push([a + (x - a) * u, b + (y - b) * u - 16 * Math.sin(Math.PI * u)])
      }
    }
    show()
  }
  function sampleInput(e) {
    const [x, y] = point(stage, e)
    const samples = e.getCoalescedEvents?.() || []
    raw.push([x, y])
    if (samples.length) for (const p of samples) dense.push(point(stage, p))
    else dense.push([x, y])
    show()
  }
  trace(
    'Panah lalu Enter untuk menambah titik|Arrows then Enter to add a point',
    append,
    (x, y, start, last, e) => {
      if (start) {
        simulated = building = false
        raw = [[x, y]]
        dense = [[x, y]]
        return
      }
      if (!last) sampleInput(e)
    },
  )
  let step = 12
  function sample() {
    simulated = true
    building = false
    dense = seq(60, (i) => [6 + i * 5.8, 78 + Math.sin(i * 0.22) * 55])
    raw = dense.filter((_, i) => i % step === 0 || i === 59)
    step = step === 12 ? 5 : 12
    show()
  }
  demo(btn('Contoh titik|Sample points', sample))
  btn('Hapus|Clear', () => {
    building = false
    raw = []
    dense = []
    show()
  })
  sample()
}
export function P67() {
  const views = ['Atlas', 'Lago'].map((l, j) => {
    const s = scroll()
    seq(12, (i) => line(s, l, i + 1))
    s.scrollTop = 105 + j * 100
    s.hidden = !!j
    return s
  })
  let active = 0
  const bar = tabs(['Atlas', 'Lago'], (n) => {
    if (n === active) views[n].scrollTop = 0
    views[active].hidden = true
    views[n].hidden = false
    active = n
    out(views[n].scrollTop + ' px')
  })
  bar.firstChild.dataset.sample = ''
  bar.lastChild.dataset.sample = ''
  btn('Gulir|Scroll', () => {
    views[active].scrollTop += 110
    out(views[active].scrollTop + ' px')
  })
}
