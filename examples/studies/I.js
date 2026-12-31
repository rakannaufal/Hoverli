import { btn, demo, el, div, field, out, t } from './ui.js'
export function I11() {
  const txt = el('textarea')
  txt.value = t('Kota di tepi laut. Laut biru.|City by the sea. Blue sea.')
  txt.ariaLabel = t('Naskah|Draft')
  const dialog = el('dialog')
  dialog.style.cssText =
    'position:static;width:100%;padding:10px;border-radius:var(--field);border:1px solid var(--line)'
  dialog.ariaLabel = t('Cari|Search')
  const q = field('Cari|Search', t('laut|sea'), search, dialog)
  function search() {
    out(
      q.value
        ? txt.value.toLowerCase().split(q.value.toLowerCase()).length - 1 + t(' hasil| matches')
        : 'Ketik kata untuk mencari|Type a word to search',
    )
  }
  txt.oninput = () => {
    if (dialog.open) search()
  }
  demo(
    btn('Cari|Search', () => {
      if (dialog.open) {
        dialog.close()
        out('')
      } else {
        dialog.show()
        search()
      }
    }),
  )
}
export function I67() {
  const p = div('well big')
  p.append(t('Pada akhirnya, |In the end, '))
  const reveal = btn('', toggle, p)
  p.append(t(' menemukan peta itu.| found the map.'))
  let open = true
  function toggle() {
    open = !open
    reveal.textContent = open ? 'Laras' : t('Buka rahasia|Reveal spoiler')
    reveal.ariaExpanded = String(open)
    out(open ? 'Terungkap|Revealed' : 'Disembunyikan|Hidden')
  }
  demo(reveal)
  toggle()
}
