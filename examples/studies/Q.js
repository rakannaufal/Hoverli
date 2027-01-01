import { stage, div, btn, field, scroll, seq, out, el, t, demo, range, draw, scene, line } from './ui.js'
export function Q07() {
  const s = scroll()
  s.style.scrollPaddingBlock = '52px'
  const head = div('tile chosen', s, 'Dokumen|Document')
  head.style.cssText = 'position:sticky;top:0;z-index:1'
  const items = seq(9, (i) => {
    const b = btn('0' + (i + 1), () => out('✓ 0' + (i + 1)), s)
    b.onfocus = () => b.scrollIntoView({ block: 'nearest' })
    return b
  })
  const foot = div('tile chosen', s, 'Atlas')
  foot.style.cssText = 'position:sticky;bottom:0'
  let i = 0
  demo(btn('Fokus berikut|Next focus', () => items[++i % 9].focus()))
}
export function Q51() {
  const preference = matchMedia('(prefers-color-scheme: dark)')
  const page = el('article', stage, 'reading')
  el('small', page, '', 'Catatan perjalanan · 01|Travel journal · 01')
  el('h3', page, '', 'Di kaki gunung|At the foothills')
  el('p', page, '', 'Di ujung jalan, kabut tipis menggantung di atas danau.|Where the trail ends, a veil of mist hangs over the lake.')
  let selected = 2
  const buttons = ['Gelap|Dark', 'Terang|Light', 'Sistem|System'].map((label, index) => {
    const button = btn(label, () => {
      selected = index
      render()
    })
    button.dataset.sample = ''
    return button
  })
  function render() {
    const dark = selected === 0 || (selected === 2 && preference.matches)
    page.classList.toggle('night', dark)
    for (const [index, button] of buttons.entries()) {
      button.setAttribute('aria-pressed', String(index === selected))
    }
    const theme = dark ? t('Gelap|Dark') : t('Terang|Light')
    out(selected === 2 ? t('Tema perangkat|Device theme') + ' · ' + theme : t('Pilihanmu|Your choice') + ' · ' + theme)
  }
  preference.addEventListener('change', render)
  window.addEventListener('pagehide', () => preference.removeEventListener('change', render), { once: true })
  render()
}
export function Q53() {
  const p = div(
    'well',
    stage,
    'Garis pantai membentang di kaki bukit.|The coast winds along the foothills.',
  )
  const l = el('p', p, '', 'Angin pun reda.|The wind drops.')
  const b = btn('Baca|Read', () => (l.hidden = !l.hidden), p)
  demo(
    range('Jarak|Spacing', 100, 0, (v) => {
      p.style.letterSpacing = v * 0.0012 + 'em'
      p.style.wordSpacing = v * 0.0016 + 'em'
      p.style.lineHeight = String(1.15 + v * 0.006)
      l.style.marginBlock = v * 0.013 + 'em'
      out(
        p.scrollWidth > p.clientWidth || b.offsetWidth > p.clientWidth
          ? 'Terpotong|Clipped'
          : '✓ ' + p.clientHeight + ' px',
      )
    }),
  )
}
export function Q55() {
  const items = ['Menunggu|Waiting', 'Selesai|Done', 'Periksa|Review'].map((l, i) =>
    line(stage, '0' + (i + 1), l),
  )
  let color = true,
    hint = false
  function show() {
    items.forEach((x, i) => {
      const label = t(['Menunggu|Waiting', 'Selesai|Done', 'Periksa|Review'][i])
      x.ariaLabel = label
      x.lastChild.textContent = hint ? ['◷', '✓', '!'][i] + ' ' + label : '●'
      x.lastChild.style.color = color ? ['#095f92', '#096c51', '#9b4500'][i] : 'var(--ink)'
    })
  }
  demo(
    btn('Warna|Color', (b) => {
      color = !color
      b.ariaPressed = String(color)
      show()
    }),
  )
  demo(
    btn('Simbol|Symbols', (b) => {
      hint = !hint
      b.ariaPressed = String(hint)
      show()
    }),
  )
  show()
}
export function Q59() {
  const loaded = new Set(),
    box = div()
  let saving = true
  function paint() {
    draw(scene(loaded.size * 50), box)
    out(loaded.size + t(' klip simulasi · | sample clips · ') + (36 + loaded.size * 820) + ' KB')
  }
  demo(
    btn('Hemat data|Save data', (e) => {
      saving = !saving
      e.ariaPressed = String(saving)
      loaded.clear()
      if (!saving) seq(3, (i) => loaded.add(i))
      paint()
    }),
  ).ariaPressed = 'true'
  seq(3, (i) =>
    btn('0' + (i + 1), () => {
      loaded.add(i)
      paint()
    }),
  )
  paint()
}
export function Q60() {
  const f = field('Jawaban|Answer', 'Lago', () => {})
  let left = 12
  const clock = div('tile big')
  function show() {
    f.disabled = left === 0
    clock.textContent = left + ' s'
    out(left === 0 ? 'Waktu habis|Time expired' : 'Simulasi|Simulation')
  }
  demo(
    btn('+ 30 s', () => {
      left += 30
      show()
    }),
  )
  btn('− 10 s', () => {
    left = Math.max(0, left - 10)
    show()
  })
  show()
}
