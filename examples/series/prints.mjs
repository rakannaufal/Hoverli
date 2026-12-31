import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'
const paths = [
  ['Kurva sinus|Sine wave', 'Ilustrasi gelombang|Wave illustrations', '[330*u-165,59*sin(3*a)]'],
  ['Kurva kupu-kupu|Butterfly curve', 'Simetri sayap|Wing symmetry', '[sin(a)*r*39,-cos(a)*r*28]'],
  [
    'Spiral logaritmik|Logarithmic spiral',
    'Pertumbuhan cangkang|Shell growth',
    '[1.4*exp(.31*a)*cos(2*a)*10,exp(.31*a)*sin(2*a)*10]',
  ],
  ['Sikloid|Cycloid', 'Lintasan roda|Rolling wheels', '[17*(3*a-sin(3*a))-159,56*cos(3*a)]'],
  [
    'Gelombang berdiri|Standing wave',
    'Simpul getaran|Vibration nodes',
    '[320*u-160,72*sin(5*a)*sin(.5*a)]',
  ],
  ['Gelombang segitiga|Triangle wave', 'Bentuk sinyal|Signal shapes', '[320*u-160,44*asin(sin(4*a))]'],
  ['Kubah|Dome', 'Penampang arsitektur|Architectural profiles', '[-139*cos(.5*a),52-124*sin(.5*a)]'],
  ['Astroid|Astroid', 'Selubung garis|Line envelopes', '[133*cos(a)**3,70*sin(a)**3]'],
  [
    'Kurva hati|Heart curve',
    'Ikon favorit|Favorite icons',
    '[7*16*sin(a)**3,-4*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]',
  ],
  [
    'Bintang|Star polygon',
    'Pola bordir|Embroidery patterns',
    '[118*(cos(q)*(1-f)+cos(q+step)*f),71*(sin(q)*(1-f)+sin(q+step)*f)]',
  ],
]
const brushes = [
  [
    'b196l',
    'Gerak di jalur|Motion path',
    'Penanda bergerak mengikuti jalur gambar.|The marker follows the drawn path.',
    'if(i===Math.round(500*p)){ctx.moveTo(x+8,y);ctx.arc(x,y,8,0,6.283)}',
  ],
  [
    'b105l',
    'Garis putus-putus|Dashed outline',
    'Segmen bergeser di sepanjang kontur.|Dashes advance along the outline.',
    'ctx.setLineDash([11,8]);ctx.lineDashOffset=-p*98;ctx.lineTo(x,y)',
  ],
  [
    'b206k',
    'Gema garis|Line echoes',
    'Beberapa salinan tertinggal mengikuti pergeseran garis.|Several delayed copies follow the shifting line.',
    'ctx.lineTo(x+4*j*sin(p*4-j*.3),y+3*j*cos(p*4-j*.3))',
    7,
  ],
  [
    'b171b',
    'Osilasi Lissajous|Lissajous oscillation',
    'Dua frekuensi menciptakan lintasan kecil di sekitar garis.|Two frequencies trace small paths around the line.',
    'ctx.lineTo(x+13*cos(a*39+p*7),y+18*sin(a*26+p*5))',
  ],
  [
    'b109l',
    'Kisi lentur|Flexible lattice',
    'Garis penghubung mengikuti lengkungan kisi.|Crossbars track the flexing lattice.',
    'if(i%5===0){ctx.moveTo(x,y);ctx.lineTo(x*.65+24*sin(p*7),y*.57+49*cos(a+p*9))}',
  ],
  [
    'b205a',
    'Sapuan gerak|Smear frame',
    'Garis memanjang di sekitar titik yang bergerak.|The outline stretches around a moving point.',
    'const f=exp(-(((x+120-p*240)/52)**2));ctx.lineTo(x+f*j*5,y+f*y*.21)',
    8,
  ],
  [
    'b108l',
    'Pembengkokan|Bending',
    'Jari-jari tekukan mengikuti posisi pada sumbu mendatar.|Horizontal position controls the bend radius.',
    'ctx.lineTo(x*cos(p*1.2)-y*sin(p*x*.01),y*.7+37*sin(x*p*.02))',
  ],
  [
    'b204a',
    'Kabur gerak|Motion blur',
    'Kontur memanjang searah kecepatan.|The contour blurs along the direction of travel.',
    'ctx.globalAlpha=.2;ctx.lineTo(x+(j-6)*p*5,y+2*p*j)',
    13,
  ],
  [
    'b99l',
    'Kerapatan sampel|Sample density',
    'Titik rapat memperlihatkan bagian jalur yang terlewat.|Closer samples reveal missing path sections.',
    'if(i%Math.max(1,Math.round(46-44*p))===0){ctx.moveTo(x+2.8,y);ctx.arc(x,y,2.8,0,6.283)}',
  ],
  [
    'b98b',
    'Interpolasi bentuk|Shape interpolation',
    'Tiap titik beralih dari garis dasar menuju kontur.|Every point moves from the baseline to the contour.',
    'ctx.lineTo((330*u-165)*(1-p)+x*p,y*p)',
  ],
  [
    'e68a',
    'Potongan vektor|Vector clipping',
    'Bidang miring membuka hanya bagian di dalam batas.|A diagonal window reveals only the enclosed portion.',
    'if(x+y*.59<440*p-220)ctx.lineTo(x,y);else ctx.moveTo(x,y)',
  ],
]
export const prints = lab(brushes, paths, (id, [title, why, draw, repeats = 1], [name, where, path]) =>
  scrubber(
    id,
    'canvas',
    'Canvas 2D · parametric curves',
    pair(title, name),
    where,
    'Progres|Progress',
    why,
    '<canvas width="840" height="448"></canvas>',
    `
 const ctx=stage.querySelector('canvas').getContext('2d')
 const {sin,cos,exp,asin}=Math
 const dots=Array.from({length:501},(_,i)=>{
   const u=i/500,a=2*Math.PI*u,q=2*Math.PI*Math.floor(11*u)*5/11
   const f=(11*u)%1,step=10*Math.PI/11,r=exp(cos(a))-2*cos(4*a)
   return ${path}
 })
 function render(p){
  ctx.setTransform(2,0,0,2,420,224)
  ctx.globalAlpha=1;ctx.setLineDash([]);ctx.clearRect(-210,-112,420,224)
  ctx.strokeStyle='#355066'
  ctx.lineWidth=1
  ctx.beginPath()
  for(const [x,y] of dots)ctx.lineTo(x,y)
  ctx.stroke()
  ctx.lineCap='round'
  ctx.lineJoin='round'
  ctx.lineWidth=${repeats === 1 ? 3.5 : 1.8}
  for(let j=0;j<${repeats};j++){
    ctx.strokeStyle=['#a8e6ff','#71bcff','#e3f1fa','#89aaff'][j%4]
    ctx.beginPath()
    for(const [i,[x,y]] of dots.entries()){
     const u=i/500,a=6.283*u
     ${draw}
    }
    ctx.stroke()
  }
 }
`,
    { component: 'path', topic: 'vector' },
  ),
)
