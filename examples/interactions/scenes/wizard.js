import { t, $, all, icon } from '../ui.js'
import { panel, feedback } from '../form.js'
const options = [
    ['1:1', '4:5', '16:9'],
    ['PNG', 'WebP', 'SVG'],
  ],
  picked = [0, 1]
const names = t(['Ukuran', 'Format', 'Periksa', 'Selesai'], ['Size', 'Format', 'Review', 'Finished'])
panel(
  t('Ekspor gambar', 'Export image'),
  `<div class="steps"><i></i><i></i><i></i></div><output></output><div id="options" class="buttons"></div><div class="buttons"><button id="back">${t('Kembali', 'Back')}</button><button class="primary"></button></div>`,
  `.steps{display:flex;gap:6px}.steps i{border-radius:12px;height:6px;flex:1;background:var(--line);transition:background .3s}.steps .done{background:var(--action)}#options{min-height:46px;align-items:center}`,
)
let step = 0
function update() {
  all('i').forEach((el, i) => {
    el.classList.toggle('done', i <= step)
  })
  $('output').textContent = names[step]
  $('#options').replaceChildren()
  if (step < 2)
    options[step].forEach((text, i) => {
      const b = document.createElement('button')
      b.textContent = text
      b.ariaPressed = String(i === picked[step])
      b.onclick = () => {
        picked[step] = i
        all('#options button').forEach((el) => {
          el.ariaPressed = String(el === b)
        })
      }
      $('#options').append(b)
    })
  else
    $('#options').textContent =
      options.map((row, i) => row[picked[i]]).join(' · ') + (step === 3 ? ' ✓' : '')
  $('#back').hidden = step === 0 || step === 3
  $('.primary').innerHTML =
    step === 3
      ? icon('replay') + t('Ulangi', 'Restart')
      : step === 2
        ? t('Konfirmasi', 'Confirm')
        : t('Lanjut', 'Next') + icon('right')
  feedback($('#options'))
}
$('.primary').onclick = () => {
  step = (step + 1) % 4
  update()
}
$('#back').onclick = () => {
  step--
  update()
  if (!step) $('.primary').focus()
}
update()
