import { t, $, all, icon } from '../ui.js'
import { panel, feedback } from '../form.js'
const names = t(['Penulis', 'Editor', 'Penerbit'], ['Author', 'Editor', 'Publisher'])
panel(
  t('Persetujuan artikel', 'Article review'),
  `<div class="path">${names.map((n) => `<div><span></span>${n}</div>`).join('')}</div><output></output><div class="buttons"><button id="revise">${t('Revisi', 'Revise')}</button><button class="primary"></button></div>`,
  `.path{display:flex;position:relative;justify-content:space-around;margin-block:12px}.path:before{content:'';height:2px;position:absolute;background:var(--line);top:24px;left:17%;right:17%}.path div{width:33%;display:grid;gap:8px;justify-items:center;font-size:.91rem}.path span{width:48px;height:48px;position:relative;background:var(--ground);display:grid;place-items:center;border-radius:50%;font-weight:800;transition:scale .32s var(--spring),background .25s}.path .active{outline:2px solid var(--action);scale:1.1}.path .accent{background:var(--action)}`,
)
let turn = 1
function render() {
  all('span').forEach((s, i) => {
    s.className = turn === i ? 'active' : turn > i ? 'accent' : ''
    s.innerHTML = turn > i ? icon('check') : String(i + 1)
  })
  $('output').textContent =
    turn === 3
      ? t('Siap terbit', 'Ready to publish')
      : turn === 0
        ? t('Dikembalikan untuk revisi', 'Returned for revision')
        : t('Menunggu ', 'Awaiting ') + names[turn]
  $('#revise').hidden = turn === 3 || !turn
  $('.primary').textContent =
    turn === 3 ? t('Ulangi', 'Restart') : !turn ? t('Kirim ulang', 'Resubmit') : t('Setujui', 'Approve')
  feedback($('output'))
}
$('#revise').onclick = () => {
  turn = 0
  render()
  $('.primary').focus()
}
$('.primary').onclick = () => {
  turn = turn === 3 ? 1 : turn + 1
  render()
}
render()
