import { t, $, all, icon } from '../ui.js'
import { panel, feedback } from '../form.js'
const menu = t(['Kopi', 'Teh', 'Roti'], ['Coffee', 'Tea', 'Toast']),
  prices = [18000, 12000, 15000]
const price = (n) => 'Rp' + n.toLocaleString('id-ID')
panel(
  t('Kasir simulasi', 'Practice register'),
  `<div id="menu">${menu.map((name, i) => `<button>${name}<small>${price(prices[i])}</small><strong></strong></button>`).join('')}</div><output></output><div class="buttons"><button id="undo">${t('Urungkan', 'Undo')}</button><button class="primary"></button></div>`,
  `#menu{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#menu button{border-radius:var(--md);flex-direction:column;padding:9px 0;font-size:.95rem}#menu small{font-size:clamp(.7rem,2.8vw,.85rem);color:var(--text)}#menu strong{color:var(--action)}output{display:flex;align-items:center;justify-content:space-between;font-size:clamp(1.1rem,4vw,1.6rem)}`,
)
let basket = [0],
  done = false
function update() {
  all('#menu button').forEach((b, i) => {
    b.querySelector('strong').textContent = '× ' + basket.filter((k) => k === i).length
    b.disabled = done || basket.length >= 20
  })
  $('#undo').hidden = done
  $('#undo').disabled = !basket.length
  $('.primary').disabled = !done && !basket.length
  $('.primary').textContent = done ? t('Pesanan baru', 'New order') : t('Selesaikan', 'Finish')
  $('output').innerHTML =
    (done ? icon('check') + t('Lunas', 'Paid') : 'Total') +
    '<strong>' +
    price(basket.reduce((a, i) => a + prices[i], 0)) +
    '</strong>'
  feedback($('output'))
}
all('#menu button').forEach((b, i) => {
  b.onclick = () => {
    basket.push(i)
    update()
  }
})
$('#undo').onclick = () => {
  basket.pop()
  update()
}
$('.primary').onclick = () => {
  if (done) basket = []
  done = !done
  update()
  if (!done) $('#menu button').focus()
}
update()
