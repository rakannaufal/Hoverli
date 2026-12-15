import { lab, pair } from './lab.mjs'
import { pick, palette, specimen, replay, limits } from './studio.mjs'
const travel = [
  [
    'Indikator tab|Tab indicator',
    'Navigasi tab|Tab navigation',
    '<rect x="20" y="53" width="320" height="65" rx="19" fill="#25405a"/><path d="M76 65v37M170 65v37M276 65v37" stroke="var(--sky)" stroke-width="25" stroke-linecap="round"/>',
    '<rect x="-32" y="121" width="64" height="6" rx="3"/>',
    'translate(276 0)',
    'move(76+200*p,0)',
  ],
  [
    'Kenop putar|Rotary dial',
    'Panel audio|Audio panels',
    '<circle cx="180" cy="86" r="71" fill="#234764"/><circle cx="180" cy="86" r="54" fill="var(--navy)"/>',
    '<path d="M-4 4V-54L0 -65L4 -54V4Z"/><circle r="10"/>',
    'translate(180 86) rotate(85)',
    'move(180,86,-85+170*p)',
  ],
  [
    'Meter vertikal|Level meter',
    'Pemantau ketinggian|Level monitors',
    '<path d="M145 27H215M145 65H215M145 103H215M145 141H215" stroke="var(--sky)" stroke-linecap="round" stroke-width="4"/>',
    '<rect x="-15" y="0" width="30" height="105" rx="8"/>',
    'translate(180 38)',
    'move(180,143-105*p,0,1,p)',
  ],
  [
    'Tutup kotak|Box lid',
    'Pemberitahuan hadiah|Reward notifications',
    '<path d="M121 94H239V154H121Z" fill="var(--sky)"/><path d="M173 94H187V154H173Z" fill="var(--coral)"/>',
    '<rect y="-16" width="133" height="16" rx="6"/>',
    'translate(113 94) rotate(-26)',
    'move(113,94,-26*p)',
  ],
  [
    'Kartu bertumpuk|Stacked cards',
    'Pemilih foto|Photo pickers',
    '<rect x="134" y="23" width="92" height="126" rx="10" fill="var(--aqua)"/><rect x="134" y="23" width="92" height="126" rx="10" fill="var(--coral)" transform="rotate(-26 180 150)"/>',
    '<rect x="-46" y="-127" width="92" height="126" rx="10"/><circle cx="-15" cy="-91" r="11" fill="var(--navy)"/>',
    'translate(180 150) rotate(28)',
    'move(180,150,28*p)',
  ],
  [
    'Tirai|Curtain',
    'Perbandingan citra|Image comparison',
    '<path fill="var(--aqua)" d="M50 143L148 31L205 98L260 42L310 143Z"/><circle fill="var(--coral)" cx="199" cy="40" r="22"/>',
    '<rect width="270" height="138" rx="8"/>',
    'translate(45 17) scale(.14 1)',
    'move(45,17,0,1-.86*p,1)',
  ],
  [
    'Jalur melengkung|Curved path',
    'Pemindahan berkas|File transfers',
    '<path d="M57 126Q180 -52 303 126" fill="none" stroke="var(--aqua)" stroke-width="4" stroke-dasharray="6 8"/>',
    '<rect width="33" height="40" x="-16" y="-20" rx="5"/><path d="M-9 -7H9M-9 2H9" stroke="var(--navy)" stroke-width="3"/>',
    'translate(303 126)',
    'move(57+246*p,126-356*p*(1-p),18*Math.sin(2*Math.PI*p))',
  ],
]
const springs = [
  [
    'b120b',
    'Redaman rendah|Underdamping',
    'Posisi melewati tujuan dan berbalik sebelum berhenti.|The value overshoots and reverses before it settles.',
    'stiffness:145,damping:13',
  ],
  [
    'b119b',
    'Redaman kritis|Critical damping',
    'Redaman kritis menghentikan gerak tanpa osilasi.|Critical damping stops movement without oscillation.',
    'stiffness:100,damping:20',
  ],
  [
    'b121b',
    'Redaman berlebih|Overdamping',
    'Redaman besar memperlambat pendekatan ke tujuan.|Extra damping slows the approach to the target.',
    'stiffness:130,damping:32',
  ],
  [
    'b136b',
    'Gerak antisipasi|Anticipation',
    'Kecepatan awal membawa elemen ke arah berlawanan sebelum pegas menariknya.|Initial velocity moves the element backward before the spring pulls it forward.',
    'stiffness:130,damping:16,velocity:-5',
  ],
  [
    'b122b',
    'Inersia dan batas|Bounded inertia',
    'Luncuran melambat dan memantul dari batas akhir.|A glide slows down and springs back from the end stop.',
    'inertia',
  ],
]
function lesson(engine, id, title, why, [subject, where, track, piece, final, render], expression) {
  return specimen({
    id,
    title: pair(title, subject),
    topic: 'motion',
    component: 'timeline',
    where,
    reason: why,
    result: why,
    advice: limits.spatial,
    task: 'Amati cara gerak berhenti di tujuan.|Watch how motion settles at the target.',
    make(t) {
      return {
        engine,
        technique: engine === 'popmotion' ? 'Popmotion · animate' : 'Velocity · tween',
        html:
          '<main><div class="stage" role="img" aria-label="' +
          pick(t, why) +
          '"><svg viewBox="0 0 360 172">' +
          track +
          '<g id="part" fill="var(--butter)" transform="' +
          final +
          '">' +
          piece +
          '</g></svg></div>' +
          replay(t) +
          '</main>',
        css: palette + '.stage{background:var(--navy)}svg{width:98%}',
        js: `
const part=document.querySelector('#part')
const media=matchMedia('(prefers-reduced-motion:reduce)')
function move(x,y,angle=0,w=1,h=1){
 part.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+') scale('+w+' '+h+')')
}
function draw(p){${render}}
if(location.hash==='#poster')draw(${{ b119: 0.5, b120: 1.1, b121: 0.35, b136: -0.058, b122: 0.86, b128: 0.69, b126: 0.15 }[id.slice(0, -1)]})
let cancel
setupPlayback(()=>new Promise(resolve=>{
 cancel?.()
 if(media.matches){resolve();return}
 draw(0)
 function finish(){draw(1);cancel=undefined;resolve()}
 ${
   engine === 'velocity'
     ? `
 Velocity(part,{tween:[1,0]},{duration:1240,easing:'${expression}',progress:(elements,progress,remaining,start,value)=>draw(Number(value)),complete:finish})
 cancel=()=>{Velocity(part,'stop',true);finish()}
 `
     : expression === 'inertia'
       ? `
 const driver=popmotion.inertia({from:0,min:0,max:1,velocity:2.6,power:.67,timeConstant:380,bounceStiffness:160,bounceDamping:16,restDelta:.003,onUpdate:draw,onComplete:finish})
 cancel=()=>{driver.stop();finish()}
 `
       : `
 const driver=popmotion.animate({from:0,to:1,type:'spring',mass:1,${expression},restDelta:.003,restSpeed:.02,onUpdate:draw,onComplete:finish})
 cancel=()=>{driver.stop();finish()}
 `
 }
}))
media.addEventListener('change',()=>cancel?.())
addEventListener('pagehide',()=>cancel?.(),{once:true})`,
      }
    },
  })
}
export const kinetics = lab(springs, travel, (id, [title, why, options], shape) =>
  lesson('popmotion', id, title, why, shape, options),
)
kinetics.push(
  ...lab(
    [
      [
        'b128b',
        'Perlambatan melingkar|Circular ease out',
        'Perubahan awal yang cepat melandai mengikuti busur lingkaran.|An initial rush tapers off along a circular arc.',
        'easeOutCirc',
      ],
      [
        'b126b',
        'Percepatan eksponensial|Exponential ease in',
        'Gerak berjalan pelan sebelum melesat menuju tujuan.|Movement begins slowly before accelerating toward the end.',
        'easeInExpo',
      ],
    ],
    travel.slice(0, 5),
    (id, [title, why, options], shape) => lesson('velocity', id, title, why, shape, options),
  ),
)
