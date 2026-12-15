import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'

// Each diagram maps its own spring values to a different moving part.
const instruments = [
  [
    'Ekualiser|Equalizer',
    'Panel audio|Audio mixer',
    'M-8 0H8V-70Q0 -79 -8 -70Z',
    'move(x,134,0,1,.23+t*1.14)',
  ],
  [
    'Tumpukan foto|Photo stack',
    'Pemilih album|Album pickers',
    'M-37 -89H37V0H-37ZM-23 -75V-39H23V-75Z',
    'move(180,136,(i-3)*19*t)',
  ],
  [
    'Gelombang sinyal|Signal wave',
    'Indikator suara|Voice indicators',
    'M0 -13A13 13 0 1 1 0 13A13 13 0 1 1 0 -13',
    'move(x,90+43*Math.sin(5*t+i*.79))',
  ],
  [
    'Bilah kisi|Louvers',
    'Kontrol pencahayaan|Lighting controls',
    'M-16 -42H16V42H-16Z',
    'move(x,88,0,Math.max(.05,1-.93*t),1)',
  ],
  [
    'Sinar|Sun rays',
    'Ilustrasi cuaca|Weather illustration',
    'M-5 -25L0 -68L5 -25Z',
    'move(180,88,i*360/7+100*t,.6+t,.44+.72*t)',
  ],
  [
    'Indikator halaman|Page dots',
    'Galeri foto|Photo gallery',
    'M-14 -8H14V8H-14Z',
    'move(x,90,0,.32+.82*Math.exp(-((i-6*t)**2)),1)',
  ],
  [
    'Tumpukan lapisan|Layer stack',
    'Pratinjau struktur|Structure previews',
    'M0 -17L88 0L0 17L-88 0Z',
    'move(180,83+(i-3)*(4+14*t))',
  ],
  [
    'Kipas|Folding fan',
    'Ilustrasi produk|Product illustration',
    'M-4 0L-17 -90L17 -90L4 0Z',
    'move(180,138,(i-3)*22*t)',
  ],
  [
    'Jalur nada|Pitch contour',
    'Pembelajaran musik|Music lessons',
    'M-14 -5H14V5H-14Z',
    'move(x,90+(i-3)*34*(t-.5),-25+50*t)',
  ],
  [
    'Roda warna|Color wheel',
    'Pemilih palet|Palette selection',
    'M-16 -44Q0 -56 16 -44L24 -70Q0 -83 -24 -70Z',
    'move(180,88,i*360/7+(i%2?1:-1)*22*t,1,.6+.4*t)',
  ],
]
const setups = [
  [
    'b118b',
    'Pegas tertambat|Anchored springs',
    'Simpangan bertambah seiring jarak dari tambatan.|Displacement increases with distance from the anchor.',
    'p*(i+1)/7',
    'tension:156,friction:15',
  ],
  [
    'b119i',
    'Redaman kritis|Critical damping',
    'Elemen mengikuti sasaran tanpa melampauinya.|Each part tracks its target without overshooting.',
    'p',
    'mass:1,tension:121,friction:22',
  ],
  [
    'b120i',
    'Osilasi pegas|Spring oscillation',
    'Pegas berosilasi sebelum mencapai titik diam.|The springs oscillate before settling.',
    'p',
    'tension:208,friction:9',
  ],
  [
    'b121i',
    'Redaman kental|Viscous damping',
    'Hambatan meningkat dari elemen pertama ke terakhir.|Resistance increases from the first to the last part.',
    'p',
    'tension:167,friction:29+4*i',
  ],
  [
    'b148b',
    'Gerak mengikuti|Follow the leader',
    'Setiap pegas mengejar posisi pegas di depannya.|Each spring follows the position of its predecessor.',
    'i?drivers[i-1]:p',
    'tension:251,friction:21',
  ],
  [
    'b149l',
    'Urutan dari pusat|Center-out stagger',
    'Bagian tengah merespons lebih dahulu daripada tepi.|The center responds before the edges.',
    'p',
    'tension:209,friction:18',
    'Math.abs(i-3)*90',
  ],
  [
    'b164l',
    'Gerak berlawanan fase|Opposite phases',
    'Dua kelompok bergerak menuju sasaran yang bertolak belakang.|Two groups travel toward opposing targets.',
    'i%2?p:1-p',
    'tension:187,friction:13',
  ],
  [
    'b151b',
    'Urutan bertingkat|Staggered rows',
    'Setiap baris dari tiga bagian mulai bergerak bersama.|Each row of three starts moving together.',
    'p',
    'tension:186,friction:16',
    'Math.floor(i/3)*160',
  ],
  [
    'b159a',
    'Perubahan arah|Direction reversal',
    'Saat posisi melewati tengah, sasaran gerak berbalik arah.|The target reverses as the control passes its midpoint.',
    '1-Math.abs(2*p-1)',
    'tension:195,friction:18',
  ],
  [
    'b116b',
    'Posisi bertahap|Stepped positions',
    'Setiap langkah memilih satu dari lima posisi pegas.|Each step selects one of five spring positions.',
    'Math.round(p*4)/4',
    'tension:160,friction:13',
  ],
]
export const springs = lab(
  setups,
  instruments,
  (id, [technique, why, target, config, delay = '0'], [name, where, shape, draw]) => {
    const graphic =
      '<svg viewBox="0 0 360 178"><path d="M30 90H330M180 18V160" stroke="#344b60" stroke-dasharray="2 6"/>' +
      Array.from(
        { length: 7 },
        (_, i) =>
          '<path class="piece" fill-rule="evenodd" d="' +
          shape +
          '" stroke="var(--navy)" stroke-width="2" fill="var(--' +
          ['sky', 'aqua', 'butter', 'coral', 'butter', 'aqua', 'sky'][i] +
          ')"/>',
      ).join('') +
      '</svg>'
    return scrubber(
      id,
      'spring',
      'React Spring · SpringValue',
      pair(technique, name),
      where,
      'Posisi sasaran|Target position',
      why,
      graphic,
      `
 const parts=[...stage.querySelectorAll('.piece')]
 const drivers=parts.map(()=>new Studio.SpringValue(0))
 function paint(i,t){
  const x=45+45*i
  function move(x,y,angle=0,sx=1,sy=1){
   parts[i].setAttribute('transform','translate('+x+' '+y+') rotate('+angle+') scale('+sx+' '+sy+')')
  }
  ${draw}
 }
 let initial=true
 function render(p){
  drivers.forEach((driver,i)=>{
    const target=${target}
    if(initial||media.matches){
      const value=typeof target==='number'?target:target.get()
      driver.stop(true)
      driver.set(value)
      paint(i,value)
      return
    }
    driver.start({to:target,delay:${delay},config:{${config}},onChange:({value})=>paint(i,value)})
  })
  initial=false
 }
 destroy=()=>drivers.forEach(driver=>driver.stop(true))
 `,
      {
        topic: 'motion',
        component: 'timeline',
        css: '.stage svg{width:94%}',
        start: [36, 65, 81, 47, 72, 89, 58, 29, 42, 54][setups.findIndex((row) => row[1] === technique)],
      },
    )
  },
)
