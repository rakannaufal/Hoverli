import { lab, pair } from './lab.mjs'
import { emblems, outline } from './emblems.mjs'
import { scrubber } from './scrubber.mjs'

// Show the artwork before a staggered exit and after the panel has lifted.
const initialPosition = { b20a: 72, b152b: 14 }

const shots = [
  [
    'b20a',
    'Panel naik|Rising panel',
    'Batas panel membuka ikon sambil mendorong bidang atas.|The panel edge unveils the icon and displaces the top region.',
    [0, 0.19, 0.82, 1],
    'frame.setAttribute("transform","translate(0 "+(-150*p)+")")',
    '<rect id="frame" x="-180" y="-120" width="360" height="240" rx="24" fill="#d4eafa" stroke="#95bedc"/><path d="M-16 0H16" stroke="#095f92" stroke-linecap="round" stroke-width="4"/>',
  ],
  [
    'b22b',
    'Pemisahan kedalaman|Depth separation',
    'Ikon depan membesar saat bidang belakang bergerak menjauh.|The foreground icon grows as the background recedes.',
    [0.08, 0.24, 0.92, 1],
    'move(0,0,0,.3+p);back.setAttribute("transform","scale("+(1.55-.87*p)+")")',
  ],
  [
    'b24a',
    'Potongan sepadan|Match cut',
    'Dua simbol bertukar pada posisi dan skala yang sama.|Two symbols swap at the same position and scale.',
    [0, 0.12, 0.88, 1],
    'move(0,0,0,.6+p*.5);for(let i=0;i<2;i++)icons[i].style.opacity=Number(i===Number(p>.49))',
  ],
  [
    'b26b',
    'Pan cepat|Whip pan',
    'Percepatan singkat mengganti subjek di tengah bidikan.|Brief acceleration swaps the subject at mid-shot.',
    [0, 0.05, 0.94, 1],
    'icons[0].setAttribute("transform","translate("+(-p*185)+" 0)");icons[1].style.opacity=1;icons[1].setAttribute("transform","translate("+((1-p)*185)+" 0)")',
  ],
  [
    'b132b',
    'Perubahan kecepatan|Speed ramp',
    'Ikon mempercepat putaran lalu berhenti perlahan.|The icon spins rapidly before easing to a stop.',
    [0, 0.06, 0.86, 1],
    'move(0,0,-210*p,.72+.3*p)',
  ],
  [
    'b133b',
    'Bingkai beku|Freeze frame',
    'Objek tertahan di tengah sebelum melanjutkan lintasannya.|The object pauses at the midpoint before moving on.',
    [0, 0.5, 0.5, 1],
    'move(220*p-110,0,22*p)',
  ],
  [
    'b131b',
    'Pemetaan ulang waktu|Time remapping',
    'Gerakan berbalik sesaat sebelum maju kembali.|Motion briefly reverses before moving forward again.',
    [0, 0.71, 0.3, 1],
    'move(0,44-88*p,145*p,.7)',
  ],
  [
    'b129l',
    'Perubahan pose|Pose change',
    'Sudut berubah langsung tepat pada tanda waktu.|The angle jumps at each time marker.',
    [0, 0.24, 0.68, 1],
    'move(0,0,-48+96*p,1.1)',
  ],
  [
    'b145b',
    'Gerak berlebihan|Exaggeration',
    'Perubahan skala memperbesar penekanan sebelum kembali normal.|A large scale change emphasizes the beat before settling.',
    [0.15, 1.42, 0.65, 1],
    'move(0,0,0,p)',
  ],
  [
    'b123b',
    'Tarikan mundur|Back easing',
    'Ikon mundur sejenak sebelum memasuki bingkai.|The icon winds back before entering the frame.',
    [0, -0.16, 0.87, 1],
    'move(-103*(1-p),0,18-18*p,.86)',
  ],
  [
    'b152b',
    'Keluar berurutan|Staggered exit',
    'Garis ikon menjauh menurut urutan lapisan.|Icon strokes move away in layer order.',
    [0, 0.35, 0.8, 1],
    'icons[0].querySelectorAll("path").forEach((el,i)=>el.setAttribute("transform","translate(0 "+(124*Math.max(0,1.7*p-i*.17))+")"))',
  ],
  [
    'b90b',
    'Kapsul ke lingkaran|Pill to circle',
    'Bingkai oval menyempit hingga menjadi lingkaran.|The pill frame narrows into a circle.',
    [0, 0.38, 0.91, 1],
    'back.setAttribute("transform","scale("+(1.92-.92*p)+" 1)")',
  ],
  [
    'b08b',
    'Sapuan radial|Radial wipe',
    'Bidang kedua terbuka dari pusat ikon.|The second layer opens from the center.',
    [0, 0.15, 0.7, 1],
    'icons[1].style.opacity=1;icons[1].style.clipPath="circle("+(75*p)+"% at center)";icons[0].style.opacity=1-p',
  ],
]
const symbol = ([, , paths], i) =>
  '<g class="symbol" opacity="' +
  (1 - i) +
  '"><g transform="translate(-50 -50)" fill="none" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">' +
  paths
    .map(
      (part, k) => '<path stroke="var(--' + (k ? 'contour-blue' : 'accent') + ')" d="' + outline(part) + '"/>',
    )
    .join('') +
  '</g></g>'
export const timelines = lab(
  shots,
  emblems.slice(0, 5),
  (id, [technique, why, values, motion, cover = ''], icon, i) =>
    scrubber(
      id,
      'theatre',
      'Theatre.js · sheet.sequence.position',
      pair(technique, icon[0]),
      icon[1],
      'Posisi waktu|Playhead position',
      why,
      '<svg viewBox="-180 -90 360 180"><circle id="back" r="70" fill="#e2f0fb" stroke="#9cbfd9"/><g id="actor">' +
        symbol(icon, 0) +
        symbol(emblems[5 + i], 1) +
        '</g>' +
        cover +
        '<path d="M-157 78H157" stroke="#628297" stroke-width="2"/><circle id="cursor" cy="78" r="5" fill="var(--accent)"/></svg>',
      `
 const keyframes=${JSON.stringify(values)}.map((value,i)=>({
  id:'pose'+i,value,position:i,handles:[.58,1,.42,0],connectedRight:true,type:'${id.startsWith('b129') ? 'hold' : 'bezier'}'
 }))
 const track={type:'BasicKeyframedTrack',keyframes}
 const sequence={type:'PositionalSequence',length:3,subUnitsPerUnit:30,
 tracksByObject:{Icon:{trackIdByPropPath:{'["phase"]':'motion'},trackData:{motion:track}}}}
 const state={definitionVersion:'0.4.0',revisionHistory:[],sheetsById:{Scene:{staticOverrides:{byObject:{}},sequence}}}
 const project=Studio.getProject('Icon timing',{state})
 const sheet=project.sheet('Scene')
 const actor=sheet.object('Icon',{phase:0})
 const icons=stage.querySelectorAll('.symbol')
 const back=stage.querySelector('#back')
 const frame=stage.querySelector('#frame')
 function move(x,y,a=0,s=1){
   stage.querySelector('#actor').setAttribute('transform','translate('+x+' '+y+') rotate('+a+') scale('+s+')')
 }
 function render(value){
  sheet.sequence.position=value*3
  const p=actor.value.phase
  stage.querySelector('#cursor').setAttribute('cx',314*value-157)
  ${motion}
 }
 destroy=()=>sheet.sequence.pause()
 `,
      {
        topic: 'motion',
        component: 'timeline',
        start: initialPosition[id] ?? (id.startsWith('b24') ? 41 : 54),
      },
    ),
)
