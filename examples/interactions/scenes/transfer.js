import { t, all, icon } from '../ui.js'
import { panel, feedback } from '../form.js'
panel(
  t('Berkas proyek', 'Project files'),
  `<div class="lists">${[t('Tersedia', 'Available'), t('Ekspor', 'Export')].map((s, i) => `<section><h3>${s}</h3><div id="list${i}"></div><button class="move" aria-label="${i ? t('Kembalikan pilihan', 'Return selected') : t('Pindahkan pilihan', 'Move selected')}">${icon('right')}</button></section>`).join('')}</div>`,
  `.lists{display:grid;grid-template-columns:1fr 1fr;gap:12px}h3{margin:0 0 6px;font-size:.95rem}.lists section{display:flex;flex-direction:column;gap:6px;min-width:0}.lists button{width:100%;padding:0 6px}section div{display:grid;gap:7px}.move{margin-top:auto;color:var(--action)}section+section svg{rotate:180deg}`,
)
const bins = all('section>div'),
  moves = all('.move')
function selected(bin) {
  return [...bin.querySelectorAll('[aria-pressed=true]')]
}
function update() {
  moves.forEach((m, i) => {
    m.disabled = !selected(bins[i]).length
  })
}
for (const [i, file] of ['Logo.svg', 'Hero.jpg', 'Icon.svg'].entries()) {
  const btn = document.createElement('button')
  btn.textContent = file
  btn.ariaPressed = String(i === 0)
  btn.onclick = () => {
    btn.ariaPressed = String(btn.ariaPressed !== 'true')
    update()
  }
  bins[i === 2 ? 1 : 0].append(btn)
}
moves.forEach((m, i) => {
  m.onclick = () => {
    const nodes = selected(bins[i])
    for (const el of nodes) {
      el.ariaPressed = 'false'
      bins[1 - i].append(el)
      feedback(el)
    }
    update()
    nodes[0]?.focus()
  }
})
update()
