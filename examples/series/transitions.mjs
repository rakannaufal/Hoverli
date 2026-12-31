import { lab, pair } from './lab.mjs'
import { specimen, limits, palette, pick } from './studio.mjs'
import { plates, diagram } from './illustrations.mjs'

const views = [
  [
    'Koleksi|Collection',
    'Dari daftar ke halaman karya|From collection to work detail',
    [0, 1, 2, 3],
    [1],
  ],
  ['Album|Album', 'Membuka pasangan foto|Opening a photo pair', [5], [8, 2]],
  ['Bab|Chapter', 'Berpindah ke bab berikutnya|Moving to the next chapter', [11], [6]],
  [
    'Perbandingan|Comparison',
    'Dari pilihan ke perbandingan|From selection to comparison',
    [10, 7, 4],
    [10, 4],
  ],
  ['Indeks|Index', 'Kembali ke indeks perjalanan|Returning to a travel index', [9], [0, 1, 9, 3, 10, 7]],
]
const effects = [
  [
    'b06b',
    'Geser|Slide',
    'Halaman baru masuk dari tepi kiri.|The next page slides in from the left.',
    { transform: 'translateX(-100%)' },
  ],
  [
    'b13b',
    'Dorong|Push',
    'Panel berikutnya mendorong yang lama ke kiri.|The next panel pushes the previous one left.',
    { transform: 'translateX(100%)' },
    { transform: 'translateX(-100%)' },
  ],
  [
    'b15b',
    'Singkap|Uncover',
    'Lapisan atas bergeser dan membuka tampilan di bawah.|The upper layer slides away to expose the view beneath.',
    {},
    { transform: 'translateY(-105%)' },
    true,
  ],
  [
    'b16a',
    'Zoom|Zoom through',
    'Tampilan mendekat lalu halaman baru mengisi ruang.|The view moves closer before the new page fills the space.',
    { transform: 'scale(.28)', opacity: 0 },
    { transform: 'scale(2.2)', opacity: 0 },
  ],
  [
    'b17a',
    'Portal|Portal',
    'Bukaan melingkar berasal dari sudut gambar.|A circular aperture starts near the corner.',
    { clipPath: 'circle(0% at 20% 28%)' },
  ],
  [
    'b18a',
    'Tirai|Curtain',
    'Tirai membuka halaman dari garis tengah.|An opening curtain reveals the page from its center line.',
    { clipPath: 'inset(0 50%)' },
  ],
  [
    'b19a',
    'Pertukaran panel|Panel swap',
    'Kedua panel berputar pada sisi yang berbeda.|The two panels turn on opposite edges.',
    { transform: 'translateX(56%) rotateY(-95deg)' },
    { transform: 'translateX(-56%) rotateY(95deg)' },
  ],
  [
    'b21b',
    'Lapisan geser|Slide over',
    'Panel baru menutupi halaman dari bawah.|A new panel slides over the page from below.',
    { transform: 'translateY(100%)' },
    { transform: 'scale(.86)' },
  ],
  [
    'b23b',
    'Perubahan skala|Scale through',
    'Halaman lama mengecil saat penggantinya turun ke ukuran normal.|The old page shrinks while its replacement scales down to normal size.',
    { transform: 'scale(1.6)', opacity: 0 },
    { transform: 'scale(.54)' },
  ],
  [
    'b32a',
    'Pintu|Perspective door',
    'Panel depan berputar pada engsel di kiri.|The front panel pivots around a left hinge.',
    {},
    { transform: 'rotateY(-90deg)', transformOrigin: 'left' },
    true,
  ],
  [
    'b36a',
    'Sapuan linear|Linear wipe',
    'Batas lurus melintas tanpa memindahkan gambar.|A straight edge travels without moving the images.',
    { clipPath: 'inset(0 100% 0 0)' },
  ],
  [
    'b37b',
    'Sapuan diagonal|Diagonal wipe',
    'Batas miring melintas dari pojok kiri bawah.|An angled edge crosses from the lower left corner.',
    { clipPath: 'polygon(0 100%,0 100%,0 100%)' },
  ],
  [
    'b46a',
    'Belah ketupat|Diamond wipe',
    'Empat sudut membuka tampilan secara serentak.|Four corners open the new view together.',
    { clipPath: 'polygon(50% 50%,50% 50%,50% 50%,50% 50%)' },
  ],
]
export const transitions = lab(
  effects,
  views,
  (id, [effect, why, enter, leave = {}, over = false], [name, where, from, to]) => {
    const end = enter.clipPath?.startsWith('circle')
      ? 'circle(130% at 20% 28%)'
      : id.startsWith('b37')
        ? 'polygon(0 -110%,210% 100%,0 100%)'
        : id.startsWith('b46')
          ? 'polygon(50% -51%,151% 50%,50% 151%,-51% 50%)'
          : 'inset(0)'
    return specimen({
      id,
      trigger: 'press',
      topic: 'navigation',
      component: 'panel',
      goal: 'navigate',
      title: pair(effect, name),
      where,
      reason: why,
      result: why,
      task: 'Buka halaman berikutnya lalu kembali ke awal.|Open the next view and return to the first.',
      advice: limits.spatial,
      make(t) {
        const layout = (ids) =>
          '<section data-barba="container" style="--columns:' +
          Math.ceil(Math.sqrt(ids.length)) +
          '">' +
          ids
            .map(
              (i) =>
                '<div>' +
                diagram(plates[i].slice(2)) +
                '<strong>' +
                pick(t, plates[i][0]) +
                '</strong></div>',
            )
            .join('') +
          '</section>'
        return {
          engine: 'barba',
          technique: 'Barba.js · hooks.leave / hooks.enter',
          html:
            '<main><div class="stage" aria-live="polite" data-barba="wrapper">' +
            layout(from) +
            '</div><template>' +
            layout(to) +
            '</template><button id="go">' +
            t('Berikutnya', 'Next') +
            '</button></main>',
          css:
            palette +
            `.stage{padding:0;perspective:740px}
            section{position:absolute;inset:0;display:grid;grid-template-columns:repeat(var(--columns),minmax(0,1fr));gap:5px;padding:9px;background:var(--paper)}
            section[data-next]{background:var(--canvas)}
            section div{display:grid;place-content:center;justify-items:center;text-align:center;background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:var(--field);min-width:0}
            section div:only-child{background:var(--canvas)}
            section svg{width:100%;max-height:calc(155px / var(--columns))}
            section strong{font-size:clamp(.875rem,3vw,1rem);overflow-wrap:anywhere}
            .stage::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:2;background:var(--texture) center/100% 100% no-repeat;mask-image:linear-gradient(45deg,black 12%,transparent 26% 74%,black 88%)}`,
          js: `
 const {hooks}=Studio.barba
 const stage=document.querySelector('.stage'),button=document.querySelector('#go')
 const pages=[stage.firstElementChild,document.querySelector('template').content.firstElementChild]
 pages[1].dataset.next=''
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const enter=${JSON.stringify(enter)},leave=${JSON.stringify(leave)}
 function transition(node,pose,incoming){
   if(reduced.matches||!Object.keys(pose).length)return
   const rest={transform:'none',clipPath:'${end}',opacity:1,transformOrigin:pose.transformOrigin||'center'}
   const animation=node.animate(incoming?[pose,rest]:[rest,pose],{duration:670,easing:'cubic-bezier(.25,.75,.22,1)',fill:'both'})
   return animation.finished.catch(()=>{})
 }
 hooks.leave(({current,back})=>transition(current.container,back?enter:leave,false))
 hooks.enter(({next,back})=>transition(next.container,back?leave:enter,true))
 function finish(){for(const a of stage.getAnimations({subtree:true}))a.finish()}
 reduced.addEventListener('change',finish)
 addEventListener('pagehide',()=>{finish();hooks.clear();reduced.removeEventListener('change',finish)},{once:true})
 button.onclick=async()=>{
   if(button.getAttribute('aria-disabled')==='true')return
   button.setAttribute('aria-disabled','true')
   const current=stage.firstElementChild,back=current===pages[1],next=pages[Number(!back)]
   const data={current:{container:current},next:{container:next},back}
   current.setAttribute('aria-hidden','true')
   if(back!==${over})stage.prepend(next)
   else stage.append(next)
   try{await Promise.all([hooks.do('leave',data),hooks.do('enter',data)])}
   finally{
    current.remove()
    current.removeAttribute('aria-hidden')
    for(const node of pages)for(const animation of node.getAnimations())animation.cancel()
    button.textContent=back?'${t('Berikutnya', 'Next')}':'${t('Kembali', 'Back')}'
    button.removeAttribute('aria-disabled')
   }
 }`,
        }
      },
    })
  },
)
