import { t, $, all, repeat, icon } from '../ui.js'
import { panel, feedback } from '../form.js'
panel(
  t('Kode contoh · 2468', 'Demo code · 2468'),
  `<div class="digits">${repeat(4, () => '<i></i>')}</div><output></output><div class="pad">${repeat(9, (i) => '<button>' + (i + 1) + '</button>')}<button aria-label="${t('Ulangi', 'Reset')}">${icon('replay')}</button><button>0</button><button aria-label="${t('Hapus', 'Backspace')}">⌫</button></div>`,
  `.panel{max-width:318px;padding:16px;gap:7px;text-align:center}@media(max-height:360px){main{padding:4px}.panel{padding:8px;gap:3px}.pad{gap:3px}.digits{padding:2px}}.panel h2{font-size:1.3rem}.pad{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.digits{display:flex;justify-content:center;gap:16px;padding:6px}.digits i{width:17px;height:17px;border:2px solid var(--muted);border-radius:50%;transition:scale .25s var(--spring),background .25s}.digits .on{background:var(--action);border-color:var(--action);scale:1.22}`,
)
let code = ''
function enter(key) {
  if (key === 'reset') code = ''
  else if (key === 'Backspace') code = code.slice(0, -1)
  else code = (code.length === 4 ? '' : code) + key
  all('i').forEach((el, i) => {
    el.classList.toggle('on', i < code.length)
  })
  $('output').textContent =
    code.length === 4
      ? code === '2468'
        ? t('Kode cocok', 'Correct code')
        : t('Coba lagi', 'Try again')
      : code.length + ' / 4'
  if (code.length === 4) feedback($('output'))
}
all('button').forEach((b, i) => {
  b.onclick = () => enter(i === 9 ? 'reset' : i === 11 ? 'Backspace' : b.textContent)
})
$('.panel').onkeydown = (e) => {
  if (/^\d$|^Backspace$/.test(e.key) && !e.ctrlKey && !e.metaKey) {
    e.preventDefault()
    enter(e.key)
  }
}
enter('reset')
