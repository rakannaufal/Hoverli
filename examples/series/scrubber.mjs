import { specimen, pick, palette } from './studio.mjs'

export function scrubber(
  id,
  engine,
  technique,
  title,
  where,
  control,
  why,
  content,
  code,
  options = {},
) {
  return specimen({
    id,
    topic: options.topic || 'effects',
    component: options.component || 'image',
    trigger: 'drag',
    goal: 'compare',
    title,
    where,
    task: 'Geser pengatur atau gunakan tombol panah untuk membandingkan hasil.|Drag the slider or use the arrow keys to compare results.',
    reason: why,
    result: why,
    advice: [
      'Hindari jika pembaca memerlukan ukuran yang presisi dari ilustrasi.|Avoid this when readers need exact measurements from an illustration.',
      'Sediakan diagram tetap dan nilai secara tertulis.|Offer a stationary diagram and written values.',
    ],
    make(t) {
      return {
        engine,
        technique,
        html:
          '<main><div role="img" aria-label="' +
          pick(t, why) +
          '" class="stage">' +
          content +
          '</div><div class="scrubber"><div><label for="amount">' +
          pick(t, control) +
          '</label><output for="amount"></output></div><input type="range" id="amount" min="0" max="100" value="' +
          (options.start ?? 57) +
          '"></div></main>',
        css:
          palette +
          '.stage{background:var(--navy);padding:0;height:var(--scene-height);color:white}.stage>canvas,.stage>svg{width:100%;height:auto;max-height:100%;object-fit:contain}.stage>p{padding:16px}' +
          (options.css || ''),
        js: `const slider=document.querySelector('#amount')
 const meter=document.querySelector('output')
 const stage=document.querySelector('.stage')
 const media=matchMedia('(prefers-reduced-motion:reduce)')
 let destroy=()=>{}
 ${typeof code === 'function' ? code(t) : code}
 let raf=0
 function update(){
  raf=0
  meter.value=slider.value+'%'
  render(slider.valueAsNumber/100)
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(update)}
 slider.addEventListener('input',schedule)
 media.addEventListener('change',schedule)
 addEventListener('pagehide',()=>{cancelAnimationFrame(raf);destroy()},{once:true})
 update()
 document.fonts.ready.then(schedule)`,
      }
    },
  })
}
