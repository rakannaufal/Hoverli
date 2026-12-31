import { lab, pair } from './lab.mjs'
import { emblems } from './emblems.mjs'
import { pick, palette, specimen, replay, limits } from './studio.mjs'

// A layer owns one stroke. All keyframe times are in the composition's 30 fps timebase.
const tracks = [
  [
    'b103l',
    'Goresan bertahap|Staggered strokes',
    'Setiap garis mulai tergambar sebelum garis sebelumnya selesai.|Each stroke begins before the preceding one finishes.',
    'trim.e=keys([[i*5,0],[i*5+26,100]])',
  ],
  [
    'b153b',
    'Perakitan berurutan|Sequential assembly',
    'Bagian ikon berpindah ke tempatnya satu per satu.|Pieces slide into place one at a time.',
    'ks.p=keys([[i*9,[170,88,0]],[i*9+9,[125,88,0]]]);ks.o=keys([[i*9,0],[i*9+6,100]])',
  ],
  [
    'b154b',
    'Perakitan serentak|Parallel assembly',
    'Bagian terpisah bergerak masuk serempak dari beberapa arah.|Separated pieces converge from multiple directions at once.',
    'const angle=i*2*Math.PI/count;ks.p=keys([[0,[125+84*Math.cos(angle),88+72*Math.sin(angle),0]],[38,[125,88,0]]])',
  ],
  [
    'b155b',
    'Tumpang tindih|Overlapping timelines',
    'Gerak putar dimulai ketika lapisan sebelumnya masih bergerak.|Rotation begins while the previous layer is still in motion.',
    'ks.r=keys([[i*4,-104],[i*4+20,11],[i*4+32,0]]);ks.o=keys([[i*4,20],[i*4+16,100]])',
  ],
  [
    'b104b',
    'Garis menjadi bidang|Stroke to fill',
    'Bidang dasar terisi setelah kontur selesai.|The base fills in after the outline is complete.',
    'trim.e=keys([[0,0],[21,100]]);if(fill)fill.o=keys([[20,0],[47,100]])',
  ],
  [
    'b138b',
    'Gerak susulan|Follow through',
    'Detail kecil masih bergeser ketika bingkai utama berhenti.|Fine details continue moving after the frame stops.',
    'ks.p=keys([[0,[43,88,0]],[23,[125,88,0]],[30,[125+4*i,88,0]],[44,[125,88,0]]])',
  ],
  [
    'b137b',
    'Tekan dan regang|Squash and stretch',
    'Ikon memipih saat menyentuh alas sebelum mengembang.|The icon squashes on contact and springs back.',
    'ks.s=keys([[0,[79,125,100]],[16,[137,71,100]],[25,[94,109,100]],[43,[100,100,100]]]);ks.p=keys([[0,[125,43,0]],[16,[125,126,0]],[25,[125,69,0]],[43,[125,88,0]]])',
  ],
  [
    'b146b',
    'Lewat sasaran|Overshoot',
    'Skala membesar melewati sasaran lalu mengoreksi ukuran.|The scale overshoots and corrects toward its target.',
    'ks.s=keys([[0,[14,14,100]],[22,[141,141,100]],[34,[92,92,100]],[47,[100,100,100]]])',
  ],
  [
    'b129b',
    'Bingkai tahan|Hold keyframes',
    'Setiap pose tetap diam hingga bingkai kunci berikutnya.|A pose holds until the next keyframe.',
    'ks.r=keys([[0,-27],[9,21],[19,-16],[29,10],[39,0]],true);ks.p=keys([[0,[55,88,0]],[9,[90,76,0]],[19,[114,72,0]],[29,[125,78,0]],[39,[125,88,0]]],true)',
  ],
  [
    'b141b',
    'Gerak melengkung|Arc motion',
    'Ikon bergerak naik mengikuti busur sebelum turun ke sasaran.|The icon rises along an arc before dropping to its destination.',
    'ks.p=keys([[0,[54,123,0]],[15,[110,58,0]],[29,[173,111,0]],[43,[125,88,0]]]);ks.r=keys([[0,-35],[29,32],[43,0]])',
  ],
  [
    'b156b',
    'Transformasi induk|Parent transform',
    'Lapisan anak membuka garis sambil mengikuti rotasi induk.|Child strokes draw while following their rotating parent.',
    'if(i){layer.parent=1;ks.p=fixed([50,50,0]);trim.e=keys([[i*3,0],[i*3+28,100]])}else ks.r=keys([[0,166],[46,0]])',
  ],
  [
    'b139b',
    'Gerak berselang|Overlapping action',
    'Lapisan bergerak pada ketinggian berbeda dengan jeda pendek.|Layers bob to different heights with short delays.',
    'ks.p=keys([[i*4,[125,88,0]],[i*4+12,[125,60+i*5,0]],[i*4+22,[125,98,0]],[i*4+31,[125,88,0]]])',
  ],
]

export const animationData = lab(tracks, emblems, (id, [title, why, build], [name, where, paths]) =>
  specimen({
    id,
    title: pair(title, name),
    topic: 'vector',
    component: 'path',
    where,
    reason: why,
    result: why,
    task: 'Amati susunan lapisan dan urutan geraknya.|Notice the layering and timing of the strokes.',
    advice: limits.attention,
    make(t) {
      return {
        engine: 'lottie',
        technique: 'Lottie SVG · animationData · keyframes',
        html:
          '<main><div role="img" aria-label="' +
          pick(t, why) +
          '" class="stage"></div>' +
          replay(t) +
          '</main>',
        css:
          palette +
          `.stage{background:var(--canvas) var(--texture) center / 100% 100%;padding:0;height:var(--scene-height);outline:0}
          .stage:before{content:"";height:75%;aspect-ratio:1;border-radius:50%;background:white;border:1px solid var(--line)}
          .stage svg{display:block;position:absolute;inset:0;width:100%;height:100%}`,
        js: `
const paths=${JSON.stringify(paths)}
const count=paths.length
const fixed=k=>({a:0,k})
function keys(steps,hold=false){
 return {a:1,k:steps.map(([t,v],i)=>({t,s:Array.isArray(v)?v:[v],...(i===steps.length-1?{}:hold?{h:1}:{i:{x:.44,y:1},o:{x:.22,y:0}})}))}
}
const ink=[9/255,95/255,146/255,1], sky=[22/255,125/255,232/255,1]
const faces=${
          name.startsWith('Paket|')
            ? `[
  [paths[0],0,[1,1,1,1]],
  [[paths[0][5],paths[0][0],paths[1][1],paths[0][4]],0,[.875,.94,.99,1]],
  [[paths[0][4],paths[1][1],paths[0][2],paths[0][3]],0,[.63,.83,1,1]],
  [paths[1],1], [paths[2],2],
  [[[24,19.5],[36,13.6],[78,34.5],[78,55],[71,54],[65,61],[65,41]],3,sky],
  [[[18,61],[29,66.5]],2], [[[18,67],[34,75]],2]
]`
            : 'paths.map((points,i)=>[points,i,i===0?[.63,.83,1,1]:null])'
        }
function stroke([points,i,color],index){
 // The SVG renderer converts relative tangents to absolute coordinates in place.
 const tangents=()=>points.map(()=>[0,0])
 const ks={p:fixed([125,88,0]),a:fixed([50,50,0]),s:fixed([100,100,100]),r:fixed(0),o:fixed(100)}
 const trim={ty:'tm',s:fixed(0),e:fixed(100),o:fixed(0),m:1}
 const shapes=[
 {ty:'sh',ks:fixed({i:tangents(),o:tangents(),v:points.map(p=>p.slice()),c:!!color})},
 {ty:'st',c:fixed(ink),o:fixed(100),w:fixed(i===3?1.5:2.6),lc:2,lj:2}]
 const fill=color&&{ty:'fl',c:fixed(color),o:fixed(100),r:1}
 if(fill)shapes.push(fill)
 shapes.push(trim)
 const layer={ty:4,ind:index+1,ip:0,op:52,st:0,sr:1,ks,shapes}
 ${build}
 return layer
}
const animationData={v:'5.13.0',fr:30,ip:0,op:52,w:250,h:176,assets:[],layers:faces.map(stroke).reverse()}
const media=matchMedia('(prefers-reduced-motion:reduce)')
const clip=lottie.loadAnimation({container:document.querySelector('.stage'),renderer:'svg',loop:false,autoplay:false,animationData})
clip.goToAndStop(location.hash==='#poster'?${{ b155b: 17, b104b: 17, b138b: 29 }[id] ?? 23}:51,true)
let finish
setupPlayback(()=>new Promise(resolve=>{
 finish?.()
 function end(){
 clip.removeEventListener('complete',end)
 clip.goToAndStop(51,true)
 finish=undefined
 resolve()
 }
 if(media.matches){end();return}
 finish=end
 clip.addEventListener('complete',end)
 clip.goToAndPlay(0,true)
}))
media.addEventListener('change',()=>finish?.())
addEventListener('pagehide',()=>{finish?.();clip.destroy()},{once:true})`,
      }
    },
  }),
)
