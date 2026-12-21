import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'

const emitters = [
  ['Garis pancar|Line source', 'Pemetaan arah angin|Wind direction maps', '[1.72*u-.86,0]'],
  ['Cincin ganda|Double ring', 'Visualisasi gema|Echo visualizations', '[r*cos(a),r*sin(a)]'],
  ['Kolom|Columns', 'Pemisahan saluran|Channel separation', '[(i%5-2)*.35,1.35*u-.68]'],
  [
    'Kisi segitiga|Triangular grid',
    'Layar difusi|Diffusion screens',
    '[(i%17-8+.5*(j%2))*.091,(j-6)*.096]',
  ],
  ['Lengkungan|Arch', 'Pemetaan tekanan|Pressure maps', '[.8*cos(a/2),.45-1.1*sin(a/2)]'],
  ['Jalinan|Braid', 'Pola interferensi|Interference patterns', '[1.65*u-.83,.49*sin(2*a+i%3*2.094)]'],
  ['Kerucut|Cone', 'Semburan nosel|Nozzle sprays', '[1.5*u-.76,(rand(i)-.5)*1.46*u]'],
  ['Dua celah|Two slits', 'Perambatan gelombang|Wave propagation', '[.28*(i%2?1:-1),1.3*u-.65]'],
  [
    'Massa gas|Gas cloud',
    'Peta konsentrasi|Concentration maps',
    '[.44*sin(i*68)+.4*cos(i*2),.38*cos(i*97)+.28*sin(i*7)]',
  ],
  ['Pola silang|Cross pattern', 'Pembagi aliran|Flow dividers', '[.78*cos(a),(i%2?1:-1)*.71*cos(a)]'],
  [
    'Ruang persegi|Square enclosure',
    'Batas simulasi|Simulation boundaries',
    '[.65*cos(a)/m,.65*sin(a)/m]',
  ],
  [
    'Lingkaran satelit|Satellite rings',
    'Kelompok orbit|Orbital clusters',
    '[.59*cos(k)+.21*cos(a),.57*sin(k)+.25*sin(a)]',
  ],
  ['Sisir|Comb', 'Arah serat|Fiber orientation', '[1.53*u-.78,(i%10)*.13-.6]'],
  ['Kipas|Fan', 'Sebaran cahaya|Light distribution', '[r*cos(a*.4+.97),r*sin(a*.4+.97)-.21]'],
  [
    'Pusaran ganda|Double spiral',
    'Pencampuran fluida|Fluid mixing',
    '[.68*u*cos(3*a+i%2*Math.PI),.68*u*sin(3*a+i%2*Math.PI)]',
  ],
]
const phenomena = [
  [
    'b173a',
    'Gerak tak beraturan|Chaotic drift',
    'Waktu|Time',
    'Arus yang saling memengaruhi mengubah lintasan tiap titik.|Coupled currents change each particle trajectory.',
    'for(let n=0;n<32;n++){x+=.021*p*sin(5*y+n*.11);y+=.024*p*cos(7*x+n*.08)}',
  ],
  [
    'b174a',
    'Gerak Brown|Brownian motion',
    'Waktu|Time',
    'Langkah acak kecil menambah sebaran dari sumber.|Small random steps widen the distribution around the source.',
    'for(let n=0;n<36*p;n++){const step=.051*Math.min(1,36*p-n);x+=step*cos(71*rand(91*i+n));y+=step*sin(71*rand(91*i+n))}',
  ],
  [
    'b182a',
    'Aliran laminar|Laminar flow',
    'Kecepatan|Speed',
    'Bagian tengah saluran bergerak lebih cepat dari tepinya.|The middle of the channel travels faster than its edges.',
    'x=((x+1+(1-y*y)*1.7*p)%2)-1',
  ],
  [
    'b169l',
    'Orbit diferensial|Differential rotation',
    'Sudut orbit|Orbit angle',
    'Partikel di dekat pusat berputar lebih cepat daripada bagian luar.|Particles near the center orbit faster than the outer layers.',
    'const phase=p*5/(.43+Math.hypot(x,y));[x,y]=[x*cos(phase)-y*sin(phase),y*cos(phase)+x*sin(phase)]',
  ],
  [
    'b170b',
    'Lintasan angka delapan|Figure eight',
    'Fase|Phase',
    'Pusat partikel mengikuti lintasan yang berpotongan di tengah.|The source follows a trajectory that crosses at the center.',
    'const t=p*5.6+u*1.3;x=x*.43+.56*sin(t);y=y*.41+.52*sin(2*t)',
  ],
]
export const particles = lab(
  phenomena,
  emitters,
  (id, [title, control, why, move], [name, where, position]) =>
    scrubber(
      id,
      'particles',
      'tsParticles · ParticlesManager',
      pair(title, name),
      where,
      control,
      why,
      '<div id="particles"></div>',
      `
const {sin,cos}=Math
const rand=n=>Math.abs(sin(n*76.532+14.45)*6534)%1
let scene,disposed=false
async function init(){
 await Studio.loadBasic(Studio.tsParticles)
 if(disposed)return
 scene=await Studio.tsParticles.load({element:stage.querySelector('#particles'),id:'particles',options:{
   fullScreen:false,autoPlay:false,detectRetina:false,
   particles:{number:{value:221,density:{enable:false}},paint:{color:{value:'#a8e6ff'}},shape:{type:'circle'},size:{value:2.8},move:{enable:false}}
 }})
 if(disposed){scene.destroy();return}
 update()
}
function render(p){
 if(!scene)return
 const {width,height}=scene.canvas.size
 for(let i=0;i<scene.particles.count;i++){
  const dot=scene.particles.get(i)
  const j=Math.floor(i/17),u=i/220,a=u*2*Math.PI,r=i%2?.71:.45,m=Math.max(Math.abs(cos(a)),Math.abs(sin(a))),k=i%6*Math.PI/3
  let [x,y]=${position}
  ${move}
  dot.position.x=width*(.5+.39*x)
  dot.position.y=height*(.5+.415*y)
  dot.size.value=1.3+2.5*(i%7)/6
 }
 scene.canvas.render.drawParticles({value:0,factor:0})
}
destroy=()=>{disposed=true;scene?.destroy()}
init()
`,
      { component: 'path', topic: 'motion', css: '#particles{position:absolute;inset:0}' },
    ),
)
