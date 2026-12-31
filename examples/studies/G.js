import { stage, t, div, btn, demo, seq, range, el, out, grid } from './ui.js'
export function G41() {
  const g = div('grid')
  let fit = true,
    n = 2
  function paint() {
    g.style.gridTemplateColumns = 'repeat(' + (fit ? 'auto-fit' : 'auto-fill') + ',minmax(78px,1fr))'
    g.replaceChildren()
    seq(n, (i) => div('tile mark big', g, '0' + (i + 1)))
    out(
      g.style.gridTemplateColumns.split(',')[0].slice(7) +
        ' · ' +
        getComputedStyle(g).gridTemplateColumns,
    )
  }
  demo(
    btn('auto-fit / auto-fill', () => {
      fit = !fit
      paint()
    }),
  )
  btn('± ' + t('Kartu|Cards'), () => {
    n = (n % 4) + 1
    paint()
  })
  paint()
}
export function G53() {
  const g = grid(3)
  seq(5, (i) => {
    const b = btn('0' + (i + 1), (e) => out('Tab · ' + e.textContent), g)
    if (i < 2) b.style.gridColumn = 'span 2'
  })
  demo(
    btn('Padatkan|Pack gaps', (e) => {
      const dense = g.style.gridAutoFlow !== 'dense'
      g.style.gridAutoFlow = dense ? 'dense' : 'row'
      e.ariaPressed = String(dense)
      out(dense ? '01 · 03 · 02 · 04 · 05' : '01 · 02 · 03 · 04 · 05')
    }),
  )
}
export function G54() {
  const article = div('well')
  article.style.cssText =
    'columns: 116px;column-rule:1px solid var(--line);font-size:.9rem;max-height:184px;overflow:auto'
  const copy = [
    'Jalur ke pesisir melewati kebun kopi. |The coastal path runs past a coffee farm. ',
    'Sore hari, angin membawa aroma laut. |In the evening the breeze smells of salt. ',
    'Perahu kecil kembali ke dermaga. |Small boats return to the pier. ',
  ].map(t)
  article.textContent = copy.slice(0, 2).join('')
  demo(range('Lebar|Width', 100, 100, (v) => (article.style.width = v + '%'), 52))
  btn('± ' + t('Paragraf|Paragraph'), () => {
    if (article.childElementCount) article.lastChild.remove()
    else el('p', article, '', copy[2])
  })
}
export function G31() {
  const box = div('well')
  box.tabIndex = 0
  box.style.cssText = 'display:flex;flex-direction:column;height:198px;overflow:auto;gap:8px'
  div('line', box, 'Nusa · Atlas')
  const content = div('grid', box)
  const foot = div('tile chosen', box, 'Akhir halaman|End of page')
  foot.style.marginTop = 'auto'
  demo(
    btn('Ubah isi|Change content', () => {
      if (content.childElementCount) content.replaceChildren()
      else
        seq(6, (i) => div('entry', content, '0' + (i + 1) + ' · ' + ['Flores', 'Bali', 'Sumba'][i % 3]))
      out(box.scrollHeight + ' px')
    }),
  )
}
export function G970() {
  const group = div('flex')
  group.style.flexWrap = 'nowrap'
  const panes = ['A', 'B'].map((l) => div('tile mark', group, l))
  let priority = 0
  function arrange(v) {
    group.style.width = v + '%'
    const space = group.clientWidth - 7
    const main = Math.min(155, space - 44)
    panes[priority].style.width = main + 'px'
    panes[1 - priority].style.width = space - main + 'px'
    out(
      space >= 310
        ? t('Keduanya ≥ 155 px|Both ≥ 155 px')
        : t('Prioritas|Priority') + ' ' + panes[priority].textContent + ' · ' + main + ' px',
    )
  }
  const input = demo(range('Lebar|Width', 100, 85, arrange, 66))
  btn('Tukar prioritas|Swap priority', () => {
    priority = 1 - priority
    arrange(+input.value)
  })
  new ResizeObserver(() => arrange(+input.value)).observe(stage)
  arrange(85)
}
