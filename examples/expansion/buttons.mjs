import { fieldMotion } from './form-feedback.mjs'
import { automatic, repeat, esc } from './kit.mjs'
import { buttonAction } from './button-actions.mjs'
import { buttonShape, buttonText, linkArt } from './button-art.mjs'
import { buttonIcon } from './button-icons.mjs'

export function buttons(r) {
  const { n, g, name, t } = r
  const head = '<span class="legend">' + esc(name) + '</span>'
  if (g === 7 || g === 8) return buttonAction(r, head)
  if (g === 9 && n === 4) {
    const html =
      head +
      '<section aria-label="' +
      t('Contoh lima karakter tersamarkan', 'Five masked sample characters') +
      '"><strong aria-hidden="true">' +
      repeat(5, () => '<span>•</span>') +
      '</strong></section>'
    const skin =
      'section{display:grid;place-items:center;min-height:210px}strong{display:flex;gap:.35rem;padding:.65rem;border:1px solid var(--line);border-radius:var(--radius);background:var(--paper)}strong span{display:grid;place-items:center;background:var(--canvas);color:var(--ink);width:clamp(1.8rem,11vw,3.15rem);height:3.5rem;border-radius:.55rem;font-size:1.4rem}strong .current{background:var(--accent);color:var(--paper)}@media(max-height:380px){.subject{margin-block:.55rem;gap:.65rem}section{min-height:158px}}'
    const script = `const slots=document.querySelectorAll('strong span')
function paint(p){
 const step=Math.floor(p*6)
 slots.forEach((slot,index)=>{
  const visible=index===step
  slot.classList.toggle('current',visible)
  slot.textContent=visible?'Atlas'[index]:'•'
 })
}`
    return {
      ...automatic(r, html, skin, script),
      simulation: true,
      task: t(
        'Perhatikan satu karakter contoh yang muncul sesaat sebelum tersamarkan lagi.',
        'Watch a single sample character appear before it is masked again.',
      ),
      caution: t(
        'Jangan tampilkan semua karakter sekaligus pada layar bersama.',
        'Avoid showing every character at once on a shared screen.',
      ),
      alt: t('Samarkan tiap karakter sejak awal.', 'Mask every character from the start.'),
    }
  }
  if (g === 9) return fieldMotion(r, head)
  if (g === 0) return buttonShape(r, head)
  if (g === 1) return buttonText(r, head)
  if (g === 6) return linkArt(r, head)
  return buttonIcon(r, head)
}
