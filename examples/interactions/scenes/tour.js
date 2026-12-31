import { t, $, all, icon } from '../ui.js'
import { panel, feedback } from '../form.js'
const steps = t(
  ['Cari berkas berdasarkan nama.', 'Urutkan hasil menurut tanggal.', 'Buka pratinjau gambar.'],
  ['Find files by name.', 'Sort results by date.', 'Preview an image.'],
)
panel(
  t('Tur pustaka', 'Library tour'),
  `<div class="icons" aria-hidden="true">${['search', 'sort', 'image'].map((k) => '<span>' + icon(k) + '</span>').join('')}<i></i></div><output></output><div class="buttons"><button id="prev">${t('Kembali', 'Back')}</button><button class="primary"></button></div>`,
  `.icons{display:grid;grid-template-columns:repeat(3,1fr);position:relative;margin:4px 0}.icons span{height:70px;display:grid;place-items:center;color:var(--muted);transition:color .25s;z-index:1}.icons .active{color:var(--on)}i{position:absolute;width:33.333%;height:100%;background:var(--action);border-radius:var(--md);transition:translate .45s var(--spring)}.icons svg{width:34px;height:34px}`,
)
let index = 0
function move() {
  $('i').style.translate = index * 100 + '% 0'
  all('.icons span').forEach((s, i) => {
    s.classList.toggle('active', index === i)
  })
  $('output').textContent = index + 1 + '/3 · ' + steps[index]
  $('#prev').disabled = index === 0
  $('.primary').textContent = index === 2 ? t('Ulangi tur', 'Replay tour') : t('Berikutnya', 'Next')
  feedback($('output'))
}
$('.primary').onclick = () => {
  index = (index + 1) % steps.length
  move()
}
$('#prev').onclick = () => {
  index--
  move()
  if (!index) $('.primary').focus()
}
move()
