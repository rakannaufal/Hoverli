import { stage, t, div, btn, demo, seq, out, row, field, scroll, clamp, line } from './ui.js'
export function H54() {
  const strip = row(),
    panel = div('well big')
  let tabs = ['Nusa', 'Atlas', 'Lago'],
    active = 0
  function draw(focus = false) {
    strip.replaceChildren()
    panel.textContent = tabs[active] ?? t('Tanpa tab|No tabs')
    tabs.forEach((l, i) => {
      const pair = row(strip)
      btn(
        l,
        () => {
          active = i
          draw(true)
        },
        pair,
      ).ariaPressed = String(i === active)
      const close = btn(
        '×',
        () => {
          tabs.splice(i, 1)
          active = Math.max(0, Math.min(active - Number(i < active), tabs.length - 1))
          draw(true)
        },
        pair,
      )
      close.ariaLabel = t('Tutup |Close ') + l
    })
    if (focus) (strip.children[active]?.firstChild ?? reset).focus()
  }
  demo(
    btn('Tutup aktif|Close current', () => {
      if (tabs.length) strip.children[active].lastChild.click()
      else reset.click()
    }),
  )
  const reset = btn('Buka lagi|Reopen', () => {
    tabs = ['Nusa', 'Atlas', 'Lago']
    active = 0
    draw(true)
  })
  draw()
}
export function H61() {
  const result = div('grid'),
    address = field('URL', '', () => {})
  address.readOnly = true
  const history = []
  let current = 0,
    order = 0
  function show() {
    result.replaceChildren()
    const values = ['Atlas', 'Lago', 'Aurora']
    for (const v of order ? values.reverse() : values)
      if (!current || v.startsWith('A')) div('entry', result, v)
    address.value = '?a=' + current + '&reverse=' + order
  }
  function apply(q) {
    const params = new URLSearchParams(q)
    current = +params.get('a')
    order = +params.get('reverse')
    show()
  }
  demo(
    btn('A–Z / A', () => {
      history.push(address.value)
      current = 1 - current
      show()
    }),
  )
  btn('⇅ ' + t('Urut|Sort'), () => {
    history.push(address.value)
    order = 1 - order
    show()
  })
  btn('Buka salinan|Open copy', () => {
    apply(address.value)
    out(address.value)
  })
  btn('Kembali|Back', () => apply(history.pop() || '?a=0&reverse=0'))
  show()
}
// Keep the containing gallery still, including when the demo runs inside a frame.
function revealRow(list, item, center = false) {
  const bounds = item.getBoundingClientRect()
  const top = list.getBoundingClientRect().top + list.clientTop
  list.scrollTop += bounds.top - top - (center ? (list.clientHeight - bounds.height) / 2 : 0)
}
export function H69() {
  const s = scroll()
  seq(42, (i) => div('tile', s, i + 1 + ' · ' + ['.card {', 'display: grid', '}'][i % 3]))
  const num = field('Baris|Line', 16, () => {}, stage, 'number')
  demo(
    btn('Tuju baris|Go to line', () => {
      const item = s.children[+num.value - 1]
      for (const e of s.children) e.classList.toggle('chosen', e === item)
      if (item) revealRow(s, item, true)
      out(item ? item.textContent : 'Pilih 1–42|Choose 1–42')
    }),
  )
}
export function H71() {
  const wrap = div('line'),
    list = scroll(wrap),
    rail = div('grid', wrap)
  list.style.flex = '1'
  const groups = ['Ayu Ardi Alma', 'Bima Bayu Beni', 'Citra Chika Caca', 'Danu Dian Dara']
  function go(i) {
    revealRow(list, list.children[i * 3])
    out('ABCD'[i])
    Array.from(rail.children).forEach((b, j) => {
      b.ariaPressed = String(j === i)
    })
  }
  groups.forEach((g, i) => {
    for (const name of g.split(' ')) line(list, name, g[0])
    const b = btn(g[0], () => go(i), rail)
    if (i > 0) demo(b)
  })
  rail.style.touchAction = 'none'
  function selectAt(e) {
    const offset = e.clientY - rail.getBoundingClientRect().top
    go(clamp(Math.floor((offset * groups.length) / rail.clientHeight), 0, groups.length - 1))
  }
  rail.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    rail.setPointerCapture(e.pointerId)
    selectAt(e)
  }
  rail.onpointermove = (e) => {
    if (rail.hasPointerCapture(e.pointerId)) selectAt(e)
  }
  go(0)
}
export function H96() {
  const done = [false, true, false, false]
  let current = 0
  function paint() {
    stage.replaceChildren()
    done.forEach(
      (v, i) =>
        void line(
          stage,
          ['Lago', 'Nusa', 'Sora', 'Batu'][i],
          v ? '✓' : i === current ? '●' : '○',
          current === i,
        ),
    )
    out(done.every(Boolean) ? 'Selesai|All done' : done.filter((v) => !v).length + t(' tersisa| left'))
  }
  function next() {
    current = seq(4, (i) => (current + i + 1) % 4).find((i) => !done[i]) ?? -1
    paint()
  }
  demo(
    btn('Selesaikan|Resolve', () => {
      if (current === -1) done.fill(false)
      else done[current] = true
      next()
    }),
  )
  btn('Berikut|Next', next)
  paint()
}
