import { t, $, all } from '../ui.js'
import { panel, feedback } from '../form.js'
panel(
  t('Tombol terakhir', 'Last key'),
  `<output>—</output><div class="buttons"><button>A</button><button>S</button><button>D</button></div>`,
  `.panel{text-align:center;width:min(340px,100%)}.panel output{font-size:4rem;line-height:1.1;min-height:1.2em}.panel button{border-radius:var(--md);height:78px;font-size:1.45rem;border-bottom:6px solid var(--line);transition:translate .16s,background-color .16s}.panel .pressed{background:var(--action);color:var(--on);translate:0 4px;border-color:var(--soft)}`,
)
const keys = all('button')
function press(b) {
  b.classList.add('pressed')
  $('output').textContent = b.textContent
  feedback($('output'))
}
for (const b of keys) {
  b.onpointerdown = () => press(b)
  b.onpointerleave = b.onpointerup = b.onpointercancel = () => b.classList.remove('pressed')
  b.onclick = (e) => {
    if (!e.detail) press(b)
    b.classList.remove('pressed')
  }
}
function key(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  return keys.find((b) => b.textContent === e.key.toUpperCase())
}
$('.panel').onkeydown = (e) => {
  const b = key(e)
  if (b && !e.repeat) press(b)
}
$('.panel').onkeyup = (e) => key(e)?.classList.remove('pressed')
$('.panel').onfocusout = () => {
  for (const b of keys) b.classList.remove('pressed')
}
