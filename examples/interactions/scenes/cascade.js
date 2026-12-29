import { t, $, all } from '../ui.js'
import { panel, feedback } from '../form.js'
const sets = {
  'Jawa Barat': ['Bandung', 'Bogor', 'Bekasi'],
  'Jawa Timur': ['Surabaya', 'Malang', 'Kediri'],
  Bali: ['Denpasar', 'Gianyar', 'Tabanan'],
}
panel(
  t('Tujuan kirim', 'Destination'),
  `<label>${t('Provinsi', 'Province')}<select>${Object.keys(sets)
    .map((x) => '<option>' + x + '</option>')
    .join(
      '',
    )}</select></label><label>${t('Kota atau kabupaten', 'City or regency')}<select></select></label><output></output>`,
)
const [region, city] = all('select')
function summary() {
  $('output').textContent = city.value + ', ' + region.value
}
function update() {
  city.replaceChildren(...sets[region.value].map((n) => new Option(n, n)))
  summary()
  feedback(city)
}
region.onchange = update
city.onchange = summary
update()
