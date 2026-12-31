import { encodeLabel } from '../qr.js'
import { t, $, all, motion } from '../ui.js'
import { panel } from '../form.js'
panel(
  t('Label QR', 'QR label'),
  `<div class="row"><svg viewBox="-4 -4 29 29" width="174" height="174" role="img" aria-label="${t('Kode QR', 'QR code')}" shape-rendering="crispEdges"><rect x="-4" y="-4" width="29" height="29" fill="var(--paper)"/><path fill="var(--ink)"/></svg><div class="stack"><label>${t('Isi label', 'Label text')}<input maxlength="17" spellcheck="false" autocomplete="off" value="Hoverli"></label><output></output></div></div><div class="buttons"><button>KOPI-05</button><button>PIXEL 17</button></div>`,
  `.panel{width:min(100%,490px)}.row{flex-wrap:nowrap}.panel svg{flex:none;border-radius:var(--sm)}@media(max-width:435px){.row svg{width:116px;height:116px}}@media(max-width:435px) and (min-height:400px), (max-width:335px){.row{flex-direction:column}.row .stack{width:100%;gap:6px}.row svg{width:145px;height:145px}.panel{gap:8px}}`,
)
const input = $('input'),
  code = $('svg'),
  path = $('path')
function update() {
  const rows = encodeLabel(input.value)
  $('output').textContent = rows
    ? input.value.length + ' / 17'
    : t('Gunakan teks ASCII.', 'Use ASCII text.')
  input.setAttribute('aria-invalid', !rows)
  code.style.visibility = rows ? 'visible' : 'hidden'
  if (!rows) {
    path.removeAttribute('d')
    return
  }
  const modules = []
  rows.forEach((row, y) => {
    row.forEach((filled, x) => {
      if (filled) modules.push(`M${x} ${y}h1v1h-1Z`)
    })
  })
  path.setAttribute('d', modules.join(''))
  if (!motion.matches) {
    for (const a of path.getAnimations()) a.cancel()
    path.animate([{ clipPath: 'circle(10% at center)' }, { clipPath: 'circle(75% at center)' }], {
      duration: 300,
      easing: 'ease-out',
    })
  }
}
input.oninput = update
all('button').forEach((b) => {
  b.onclick = () => {
    input.value = b.textContent
    update()
  }
})
update()
