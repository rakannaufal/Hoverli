import { lab, pair } from './lab.mjs'
import { plots, bars } from './plots.mjs'
import { specimen, limits, pick, palette } from './studio.mjs'

const motions = {
  lenis: [
    [
      'a03b',
      'Pemindaian|Scan',
      'Sorotan bergerak satu titik demi satu titik.|A highlight passes from mark to mark.',
      'node.style.opacity=.56+.44*Math.max(0,1-Math.abs(i-8*p))',
    ],
    [
      'a30b',
      'Pertumbuhan|Growth',
      'Ukuran setiap tanda mengikuti kemajuan pembacaan.|Each mark grows with reading progress.',
      'node.style.transform="scale("+(.16+.84*p)+")"',
    ],
    [
      'a48b',
      'Pemisahan horizontal|Horizontal separation',
      'Kelompok yang bertumpuk berpisah ke arah samping.|Overlapping groups fan out horizontally.',
      'node.style.transform="translateX("+((4-i)*29*(1-p))+"px)"',
    ],
    [
      'a60n',
      'Urutan dari tengah|Center stagger',
      'Tanda tengah muncul sebelum tanda terluar.|The center marks arrive before the outer ones.',
      'node.style.transform="translateY("+(116*(1-clamp(3*p-Math.abs(i-4)*.5)))+"px)"',
    ],
    [
      'a35n',
      'Penanda ambang|Threshold marker',
      'Warna berubah ketika ambang melintasi nilai tiap tanda.|Color changes when a threshold passes the value of a mark.',
      'node.style.color=p*100>=v?"var(--aqua)":"var(--coral)"',
    ],
  ],
  locomotive: [
    [
      'a31n',
      'Pembesaran setempat|Local zoom',
      'Satu tanda membesar saat melewati pusat perhatian.|Each mark expands when the focus reaches it.',
      'node.style.transform="scale("+(.61+.65*Math.exp(-Math.pow(i-p*8,2)))+")"',
    ],
    [
      'a41n',
      'Gelombang|Wave',
      'Puncak gelombang melewati semua tanda secara berurutan.|A wave crest passes through each mark in order.',
      'node.style.transform="translateY("+20*Math.sin(i*.77-p*5)+ "px)"',
    ],
    [
      'a32n',
      'Rotasi pada poros|Pivot rotation',
      'Setiap bagian mengayun pada ujung bawahnya.|Each mark swings around its lower edge.',
      'node.style.transformOrigin="bottom";node.style.transform="rotate("+((1-p)*(i-4)*19)+"deg)"',
    ],
    [
      'a36n',
      'Bukaan melingkar|Circular reveal',
      'Lingkaran yang membesar membuka pusat tiap tanda.|Growing circles reveal the center of each mark.',
      'node.style.clipPath="circle("+(4+p*71)+"% at center)"',
    ],
    [
      'a46n',
      'Pergeseran silang|Crossing layers',
      'Dua kelompok bergerak naik dan turun melewati posisi acuan.|Two sets move in opposite directions across their reference positions.',
      'node.style.transform="translateY("+((i%2?-1:1)*(p-.5)*90)+"px)"',
    ],
    [
      'a40n',
      'Fokus berurutan|Progressive focus',
      'Ketajaman bergerak dari nilai kecil menuju nilai besar.|Focus moves from lower to higher values.',
      'node.style.filter="blur("+(Math.abs(p*100-v)*.043)+"px)"',
    ],
  ],
  scrollmagic: [
    [
      'a56b',
      'Tiga tahap|Three stages',
      'Tiap sepertiga lintasan membuka satu kelompok tambahan.|Each third of the scroll reveals another group.',
      'node.style.opacity=Math.floor(i/3)<=Math.floor(p*3)?1:.13',
    ],
  ],
}
const drivers = {
  lenis: `const driver=new Lenis({autoRaf:true,lerp:.12,overscroll:true})
 driver.on('scroll',({progress})=>render(progress))
 stop=()=>driver.destroy()`,
  locomotive: `const driver=new LocomotiveScroll({lenisOptions:{lerp:.14},scrollCallback:({progress})=>render(progress)})
 stop=()=>driver.destroy()`,
  scrollmagic: `const driver=new ScrollMagic.Controller()
 const scene=new ScrollMagic.Scene({duration:()=>document.documentElement.scrollHeight-innerHeight,offset:0})
 scene.on('progress',({progress})=>render(progress)).addTo(driver)
 stop=()=>driver.destroy(true)`,
}
const task =
  'Gulir di dalam grafik, lalu balik arah untuk mengulang.|Scroll inside the chart, then reverse to replay.'
const style =
  palette +
  `
body{display:block;min-height:240svh}
main{position:sticky;top:max(8px,50svh - var(--scene-height)/2 - 26px);margin:auto;gap:12px}
.stage{padding:0;background:var(--canvas) var(--texture) center/100% 100% no-repeat;--sky:var(--accent);--aqua:var(--contour-blue);--butter:var(--ink);--coral:var(--contour-edge)}
.stage svg{width:90%}
.mark{transform-box:fill-box;transform-origin:center}
small{font-weight:600}
@media(prefers-reduced-motion:reduce){body{min-height:100svh}}
`
function chart(id, engine, title, why, [name, where, draw], make) {
  return specimen({
    id,
    trigger: 'scroll',
    goal: 'explore',
    topic: 'scroll',
    component: 'chart',
    title: pair(title, name),
    where,
    reason: why,
    result: why,
    task,
    advice: limits.scroll,
    make(t) {
      const { content, code, css = '', prefix = '', technique } = make(draw)
      return {
        engine,
        technique,
        html:
          prefix +
          '<main><div class="stage" role="img" aria-label="' +
          pick(t, why) +
          '">' +
          content +
          '</div><small>' +
          pick(t, name) +
          '</small></main>',
        css: style + css,
        js: `
const marks=[...document.querySelectorAll('.mark')]
const media=matchMedia('(prefers-reduced-motion:reduce)')
const poster=location.hash==='#poster'
let stop
function start(){
 stop?.()
 stop=undefined
 for(const node of marks)node.removeAttribute('style')
 if(media.matches)return
 ${code}
}
media.addEventListener('change',start)
addEventListener('pagehide',()=>stop?.(),{once:true})
start()`,
      }
    },
  })
}
export const scrollCharts = Object.entries(motions).flatMap(([engine, rows]) =>
  lab(rows, plots, (id, [title, why, formula], plot) =>
    chart(id, engine, title, why, plot, (draw) => ({
      technique:
        engine === 'lenis'
          ? 'Lenis.on · progress'
          : engine === 'locomotive'
            ? 'LocomotiveScroll · scrollCallback'
            : 'ScrollMagic.Scene · progress',
      content: bars(draw, (_, v) => 'data-value="' + v + '"'),
      code: `
 const clamp=x=>Math.max(0,Math.min(1,x))
 function render(value){
   const p=clamp(value)
   marks.forEach((node,i)=>{
     const v=Number(node.dataset.value)
     ${formula}
   })
 }
 if(poster){render(.58);return}
 render(0)
 ${drivers[engine]}`,
    })),
  ),
)
const entrances = [
  [
    'a04b',
    'aos',
    'Dari bawah|Rise',
    'Tanda muncul dari batas bawah.|Marks rise into view from below.',
    'translateY(57px)',
  ],
  [
    'a59a',
    'aos',
    'Dari dua sisi|Two-sided entry',
    'Dua sisi masuk berselang-seling.|Marks enter from alternating sides.',
    'translateX(var(--travel))',
  ],
  [
    'a39n',
    'aos',
    'Lipatan vertikal|Vertical fold',
    'Lebar tanda terbuka dari sumbu tegak.|Marks unfold around a vertical axis.',
    'perspective(130px) rotateY(89deg)',
  ],
  [
    'a53a',
    'sal',
    'Pemudaran|Fade in',
    'Tanda yang redup menjadi jelas satu per satu.|Dimmed marks brighten one after another.',
    'none',
  ],
  [
    'a54a',
    'sal',
    'Penyusutan|Scale out',
    'Tanda mengecil bergantian saat melewati ambang.|Marks shrink as their thresholds pass.',
    'scale(.24)',
  ],
]
function reveal(id, [engine, title, why, transform], plot) {
  const aos = engine === 'aos'
  const active = aos ? '.aos-animate' : '.sal-animate'
  const exit = id.startsWith('a54')
  return chart(id, engine, title, why, plot, (draw) => ({
    technique: aos ? 'AOS.init · data-aos' : 'sal · IntersectionObserver',
    content: bars(draw),
    prefix: Array.from(
      { length: 9 },
      (_, i) =>
        '<i aria-hidden="true" id="step' +
        i +
        '" data-' +
        engine +
        '="step" style="top:' +
        (108 + 14 * i) +
        'svh;height:' +
        (131 - 14 * i) +
        'svh"></i>',
    ).join(''),
    css:
      'i{position:absolute;left:0;width:2px;pointer-events:none}' +
      '.moving .mark{transition:opacity .28s, transform .34s var(--ease-out)}' +
      Array.from(
        { length: 9 },
        (_, i) =>
          '.moving #step' +
          i +
          (exit ? active : ':not(' + active + ')') +
          ' ~ main .mark:nth-child(' +
          (i + 1) +
          '){opacity:.16;--travel:' +
          (i % 2 ? -65 : 65) +
          'px;transform:' +
          transform +
          '}',
      ).join(''),
    code: `
   if(poster){
    marks.forEach((node,i)=>{if(i>5){node.style.opacity=.16;node.style.setProperty('--travel',i%2?'-65px':'65px');node.style.transform='${transform}'}})
    return
   }
   document.body.classList.add('moving')
   ${
     aos
       ? `if(!document.body.hasAttribute('data-aos-easing')) AOS.init({once:${id.startsWith('a57')},startEvent:'charts:ready',offset:0,disableMutationObserver:true,throttleDelay:20})
   else AOS.refresh()
   document.dispatchEvent(new Event('charts:ready'))`
       : `const observe=sal({once:false,threshold:.01})`
   }
   stop=()=>{document.body.classList.remove('moving');${aos ? '' : 'observe.disable()'}}`,
  }))
}
scrollCharts.push(
  ...lab(entrances.slice(0, 3), plots, reveal),
  ...lab(entrances.slice(3), plots.slice(0, 5), reveal),
)
scrollCharts.push(
  ...lab(
    [
      [
        'a57a',
        'aos',
        'Sekali masuk|One-time entry',
        'Tanda bertahan setelah muncul ketika gulir dibalik.|Marks stay visible after the first reveal.',
        'scale(.4)',
      ],
      [
        'a58a',
        'sal',
        'Kemunculan ulang|Reentry',
        'Setiap tanda terangkat kembali setelah keluar dari area pandang.|Each mark rises back into place on reentry.',
        'translateY(-41px) scale(.71)',
      ],
    ],
    plots.slice(5),
    reveal,
  ),
)
const depth = [
  [
    'a47n',
    'Kedalaman bertingkat|Stepped depth',
    'Tanda di belakang bergeser lebih lambat daripada tanda di depan.|Rear marks travel more slowly than foreground marks.',
    (i) => -0.1 - (i % 3) * 0.19,
  ],
  [
    'a05b',
    'Lengkung paralaks|Parallax arc',
    'Tepi bergeser lebih jauh daripada pusat.|Edges move farther than the center.',
    (i) => Math.abs(i - 4) * 0.134,
  ],
  [
    'a48l',
    'Paralaks mendatar|Horizontal parallax',
    'Gerak mendatar mengikuti jarak tiap tanda dari pusat.|Horizontal motion follows the distance from center.',
    (i) => (i - 4) * 0.11,
  ],
]
function parallax(id, [title, why, speed], plot) {
  const horizontal = id.startsWith('a48')
  return chart(id, 'rellax', title, why, plot, (draw) => ({
    technique: 'Rellax · data-rellax-speed',
    content: bars(
      draw,
      (i) => 'data-rellax-speed="' + speed(i) + '" data-rellax-min="-65" data-rellax-max="65"',
    ),
    code: `if(poster){for(const node of marks)node.style.transform='translate${horizontal ? 'X' : 'Y'}('+(-74*Number(node.dataset.rellaxSpeed))+'px)';return}
    const driver=new Rellax('.mark',{round:false,horizontal:${horizontal},vertical:true,verticalScrollAxis:'${horizontal ? 'x' : 'y'}'})
    stop=()=>driver.destroy()`,
  }))
}
scrollCharts.push(
  ...lab(depth.slice(0, 2), plots, parallax),
  ...lab(depth.slice(2), plots.slice(0, 5), parallax),
)
