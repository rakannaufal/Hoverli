import { lab, pair } from './lab.mjs'
import { emblems, outline } from './emblems.mjs'
import { pick, palette, specimen, replay, limits, diagramGround } from './studio.mjs'

const effects = [
  [
    'p69a',
    'Konfeti|Confetti',
    'Keping berputar keluar dari tepi ikon dan jatuh.|Spinning pieces shoot off the edges and fall.',
    'place(v.x+Math.cos(a)*p*56,v.y-p*(42+i%4*15)+p*p*101,460*p+19*i,1-.6*p)',
  ],
  [
    'b184a',
    'Jejak partikel|Particle trail',
    'Kumpulan titik mengikuti ujung garis seperti ekor komet.|Dots follow the end of a line like a comet tail.',
    'const q=at(Math.max(0,p-i*.015));place(q.x,q.y,0,1.65-i*.069)',
  ],
  [
    'b185a',
    'Pembentukan partikel|Particle morph',
    'Titik dari cincin luar bergerak ke titik sampel ikon.|A ring of dots converges on samples of the outline.',
    'place(50+Math.cos(a)*70*(1-p)+(v.x-50)*p,50+Math.sin(a)*70*(1-p)+(v.y-50)*p,a*57,1)',
  ],
  [
    'b169b',
    'Orbit elips|Elliptical orbit',
    'Partikel mengitari ikon pada tiga lintasan miring.|Particles circle the icon in three tilted orbits.',
    'const r=a+6*p,k=i%3*Math.PI/3;place(50+Math.cos(r)*Math.cos(k)*81-20*Math.sin(r)*Math.sin(k),50+Math.cos(r)*Math.sin(k)*81+20*Math.sin(r)*Math.cos(k),a*57,1+Math.sin(r)*.38)',
  ],
  [
    'b172b',
    'Gelombang menyebar|Traveling wave',
    'Riak menekan dan meregangkan kelompok titik di sepanjang tepi.|A ripple compresses and stretches dots along the perimeter.',
    'const w=Math.sin(3*a-10*p)*14;place(v.x+w*Math.cos(a),v.y+w*Math.sin(a),0,1.1+w*.046)',
  ],
  [
    'b164b',
    'Selisih fase|Phase shift',
    'Denyut bergilir di sepanjang garis luar.|A pulse moves from point to point around the outline.',
    'place(v.x,v.y,a*57,.35+.86*(1+Math.sin(a-p*10)))',
  ],
  [
    'b83b',
    'Pecahan menyebar|Fragment dispersal',
    'Pecahan tepi keluar secara tangensial dan menyusut.|Edge fragments scatter along the tangent and shrink.',
    'const q=at(Math.min(1,i/20+.007));const r=Math.atan2(q.y-v.y,q.x-v.x);place(v.x+p*80*Math.cos(r),v.y+p*80*Math.sin(r),r*57,1.5-p)',
  ],
  [
    'b149b',
    'Pancaran bertahap|Staggered burst',
    'Garis memancar dari tengah dalam beberapa gelombang.|Lines radiate outward from the center in waves.',
    'const r=Math.max(0,p-i%4*.11);place(50+Math.cos(a)*(52+r*50),50+Math.sin(a)*(52+r*50),a*57.2958,Math.sin(r*3.14)*1.7)',
  ],
]
export const accents = lab(effects, emblems, (id, [title, why, position], [name, where, layers]) =>
  specimen({
    id,
    topic: 'vector',
    component: 'path',
    title: pair(title, name),
    where,
    reason: why,
    result: why,
    task: 'Ikuti arah dan kecepatan partikel di sekitar ikon.|Follow the particle direction and speed around the icon.',
    advice: limits.attention,
    make(t) {
      const dash = /^(p69|b83|b149)/.test(id)
      const paths = layers
        .map(
          (points, i) =>
            '<path d="' + outline(points) + '" stroke="var(--' + (i ? 'aqua' : 'sky') + ')"/>',
        )
        .join('')
      return {
        engine: 'mojs',
        technique: 'mojs.Tween · SVG',
        html:
          '<main><div class="stage" role="img" aria-label="' +
          pick(t, why) +
          '"><svg viewBox="-75 -38 250 176"><g stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">' +
          paths +
          '</g><g id="particles"></g></svg></div>' +
          replay(t) +
          '</main>',
        css:
          palette +
          'body>div{position:absolute}.stage{background:' +
          diagramGround +
          ';padding:0}.stage svg{width:100%;height:232px}',
        js: `
const outline=document.querySelector('path')
const at=f=>outline.getPointAtLength(outline.getTotalLength()*f)
const particles=document.querySelector('#particles')
const dots=Array.from({length:20},(_,i)=>{
 const node=document.createElementNS('http://www.w3.org/2000/svg','path')
 node.setAttribute('d','${dash ? 'M-5 -1.5H5V1.5H-5Z' : 'M-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0'}')
 node.setAttribute('fill',i%2?'var(--butter)':'var(--coral)')
 particles.append(node)
 return node
})
function draw(p){
 particles.style.opacity=Math.min(1,p*12,(1-p)*8)
 dots.forEach((node,i)=>{
 const v=at(i/20)
 const a=i*Math.PI/10
 function place(x,y,angle,size){node.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+') scale('+size+')')}
 ${position}
 })
}
const media=matchMedia('(prefers-reduced-motion:reduce)')
let stop
draw(location.hash==='#poster'?.46:1)
setupPlayback(()=>new Promise(resolve=>{
 stop?.()
 if(media.matches){resolve();return}
 function end(){draw(1);stop=undefined;resolve()}
 const effect=new mojs.Tween({duration:1540,easing:'sin.out',onUpdate:draw,onComplete:end})
 stop=()=>{effect.stop();end()}
 effect.play()
}))
media.addEventListener('change',()=>stop?.())
addEventListener('pagehide',()=>stop?.(),{once:true})`,
      }
    },
  }),
)
