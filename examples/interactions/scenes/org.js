import { t, $, all, icon } from '../ui.js'
import { panel, feedback } from '../form.js'
const teams = t(
  [
    ['Desain', 'Visual', 'Produk'],
    ['Teknik', 'Web', 'Seluler'],
  ],
  [
    ['Design', 'Visual', 'Product'],
    ['Engineering', 'Web', 'Mobile'],
  ],
)
panel(
  t('Tim studio', 'Studio team'),
  `<div class="tree">${teams.map(([name, ...people], i) => `<section><button aria-expanded="true" aria-controls="team${i}">${name} ${icon('down')}</button><div id="team${i}">${people.map((p) => '<span>' + p + '</span>').join('')}</div></section>`).join('')}</div>`,
  `.panel h2{color:var(--action);text-align:center;position:relative}.panel h2:after{content:'';width:2px;background:var(--line);height:18px;position:absolute;top:100%;left:50%}.tree{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:20px}.tree section{position:relative;min-width:0}.tree section:before{content:'';position:absolute;bottom:100%;height:16px;left:50%;width:calc(50% + 5px);border:2px solid var(--line);border-width:2px 0 0 2px}.tree section+section:before{left:-5px;border-width:2px 2px 0 0}.tree button{width:100%;padding:2px 4px;gap:3px;font-size:clamp(.85rem,3.3vw,1rem)}.tree button svg{transition:rotate .25s;color:var(--action);width:18px}.tree [aria-expanded=false] svg{rotate:-90deg}.tree span{display:block;margin-top:7px;background:var(--ground);border-radius:var(--sm);padding:9px;text-align:center;font-size:1rem}`,
)
all('button').forEach((b, i) => {
  b.onclick = () => {
    const group = $('#team' + i)
    group.hidden = !group.hidden
    b.ariaExpanded = String(!group.hidden)
    if (!group.hidden) feedback(group)
  }
})
