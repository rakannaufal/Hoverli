import { t, $, all, repeat } from '../ui.js'
import { panel } from '../form.js'
panel(
  t('Kekuatan sandi', 'Password strength'),
  `<input aria-label="${t('Contoh sandi', 'Sample password')}" type="text" autocomplete="off" value="buku" maxlength="36" spellcheck="false"><div class="row">${repeat(4, () => '<i></i>')}</div><output></output><button>${t('Ganti contoh', 'Change sample')}</button>`,
  `i{height:10px;flex:1;border-radius:6px;background:var(--high);transition:background .3s}i.filled{background:var(--action)}`,
)
const field = $('input')
function score() {
  const s = field.value
  const n = [
    s.length >= 8,
    /[a-z]/.test(s) && /[A-Z]/.test(s),
    /\d/.test(s),
    /[^a-zA-Z0-9]/.test(s),
  ].filter(Boolean).length
  all('i').forEach((b, i) => {
    b.classList.toggle('filled', i < n)
  })
  $('output').textContent = n + ' / 4 · ' + t('kriteria terpenuhi', 'conditions met')
}
field.oninput = score
$('button').onclick = () => {
  field.value = field.value === 'buku' ? 'BukuPagi!84' : 'buku'
  score()
}
score()
