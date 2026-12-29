import { study } from './study.mjs'

const lineArt = (n) =>
  Array.from({ length: 14 }, (_, i) => {
    const a = i * 6
    const d =
      n === 0
        ? `M-20 ${88 + a} C 135 ${88 + a} 155 ${-56 + a * 1.4} 284 ${56 + a} S 440 ${100 - a} 540 ${45 + a} S 700 ${92 + a} 820 ${15 + a}`
        : n === 1
          ? `M-22 ${140 - a} L230 ${40 + a} L475 ${158 - a} L770 ${24 + a}`
          : `M-20 ${60 + a} Q 190 ${215 - a} 334 ${67 + a / 2} T770 ${58 + a}`
    return '<path d="' + d + '"/>'
  }).join('')

export const scrollStories = [
  // SC02
  study({
    id: 'a33a',
    component: 'path',
    topic: 'scroll',
    trigger: 'scroll',
    goal: 'explain',
    where: 'Cerita ekspedisi|Expedition story',
    title: 'Jejak rute mengikuti bacaan|Route Draw on Scroll',
    task: 'Gulir sampai akhir dan kembali ke bab pertama.|Scroll to the end and return to the first chapter.',
    benefit:
      'Garis menghubungkan posisi baca dengan lokasi di sepanjang rute.|The trace links reading position with places on a route.',
    risk: 'Garis jangan menjadi satu-satunya cara menemukan lokasi.|Readers should be able to find locations without the line.',
    alternative: 'Tampilkan seluruh rute disertai urutan titik.|Show the full route and numbered stops.',
    result:
      'Jalur terisi saat membaca dan terhapus ketika gulir dibalik.|The trace advances on scroll and reverses on return.',
    aliases: 'draw path scroll svg progress rute',
    make: (t) => ({
      html: `<main><figure><svg viewBox="0 0 400 160" role="img" aria-label="${t('Rute bukit menuju danau', 'Ridge to lake route')}">
        <defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="var(--contour-sky)"/><stop offset="1" stop-color="var(--canvas)" stop-opacity="0"/></linearGradient><path id="base" pathLength="1" d="M20 110C65 -21 130 163 194 70S303 155 380 31"/></defs>
        <path d="M20 110C65 -21 130 163 194 70S303 155 380 31V160H20Z" fill="url(#wash)" stroke="none"/>
        <path d="M20 110C65 -21 130 163 194 70S303 155 380 31" stroke="#7faac9" stroke-dasharray="3 10"/>
        <use href="#base"/><circle cx="20" cy="110" r="7"/><circle cx="194" cy="70" r="7"/><circle cx="380" cy="31" r="7"/>
        <g id="point"><circle r="17"/><circle r="10"/></g>
        </svg><figcaption><span>01 ${t('Bukit', 'Ridge')}</span><span>02 ${t('Sungai', 'River')}</span><span>03 ${t('Danau', 'Lake')}</span></figcaption></figure></main>`,
      css: `body{display:block}main{height:250svh;margin:auto}figure{margin:0;position:sticky;top:0;height:100svh;display:grid;align-content:center;gap:1rem}svg{width:100%;height:50svh;stroke-width:4;stroke-linecap:round;fill:none}use{stroke:var(--contour-blue);stroke-width:6;stroke-dasharray:1}circle{stroke:var(--accent);stroke-width:3;fill:white}#point circle{fill:var(--contour-blue);stroke:white}#point circle:first-child{opacity:.2;stroke:none}figcaption{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem;font-size:clamp(1rem,4vw,1.35rem);font-weight:750}span[aria-current]{color:var(--accent);text-decoration:underline;text-underline-offset:.35em}@media(prefers-reduced-motion:reduce){main{height:auto}}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const route=one('#base'),lengthOfRoute=route.getTotalLength()
const stops=[...document.querySelectorAll("figcaption span")]
function trace(){
 const distance=document.documentElement.scrollHeight-innerHeight
 const portion=Math.min(1,Math.max(0,scrollY/Math.max(1,distance)))
 one("use").style.strokeDashoffset=reduce.matches?0:1-portion
 const point=route.getPointAtLength((reduce.matches?1:portion)*lengthOfRoute)
 one('#point').setAttribute('transform','translate('+point.x+' '+point.y+')')
 stops.forEach((node,i)=>i===Math.round(portion*2)&&!reduce.matches?node.setAttribute('aria-current','step'):node.removeAttribute('aria-current'))
}
window.addEventListener("scroll",trace,{passive:true})
window.addEventListener("resize",trace)
reduce.onchange=trace
trace()`,
    }),
  }),
  // SC03
  study({
    id: 'a37a',
    component: 'image',
    topic: 'scroll',
    trigger: 'scroll',
    goal: 'explore',
    where: 'Peragaan produk|Product walkthrough',
    title: 'Putar kemasan lewat gulir|Product Frame Scrub',
    task: 'Gulir perlahan melewati label depan, samping, dan belakang.|Scroll past the front, side and back labels.',
    benefit:
      'Memilih bingkai menurut jarak gulir membantu pemeriksaan produk.|Selecting a frame by scroll distance supports product inspection.',
    risk: 'Memuat ratusan foto sekaligus bisa menguras memori ponsel.|Preloading hundreds of photos can exhaust mobile memory.',
    alternative:
      'Sediakan gambar utama dan keterangan semua sisi.|Provide a key view and descriptions of all sides.',
    result:
      'Gambar kaleng digambar ulang dalam 72 posisi dan berhenti pada label belakang.|The can is drawn in 72 poses and stops on its back label.',
    aliases: 'gsap scrolltrigger canvas sequence scrub product spin',
    make: (t) => ({
      html: `<main><figure><canvas width="480" height="320" role="img" aria-label="${t('Kemasan teh silinder', 'Cylindrical tea tin')}"></canvas><figcaption>01 / 72</figcaption></figure><div>01 · ${t('Depan · Teh gunung', 'Front · Mountain tea')}</div><div>02 · ${t('Sisi · 80 g', 'Side · 80 g')}</div><div>03 · ${t('Belakang · Seduh 3 menit', 'Back · Brew for 3 minutes')}</div></main>`,
      css: `body{display:block}figure{position:sticky;top:0;margin:0;text-align:center;font-variant-numeric:tabular-nums;background:var(--canvas) var(--texture) center top/100vw 100svh no-repeat}canvas{display:block;width:100%;height:59svh;object-fit:contain}figcaption{display:inline-block;background:var(--paper);color:var(--accent);font-size:.95rem;font-weight:750;padding:.38em 1em;border:1px solid var(--line);border-radius:999px}div{min-height:48svh;padding-top:10svh;font-weight:650;text-align:center}@media(prefers-reduced-motion:reduce){figure{position:static}}`,
      engine: 'gsap',
      plugins: ['ScrollTrigger'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
gsap.registerPlugin(ScrollTrigger)
const ctx=one("canvas").getContext("2d")
let current=-1
function frame(n){
 if(n===current)return
 current=n
 const turn=n/71*Math.PI
 ctx.clearRect(0,0,480,320)
 ctx.save()
 ctx.translate(240,160)
 ctx.beginPath()
 ctx.ellipse(0,112,90,18,0,0,Math.PI)
 ctx.lineTo(-90,-114)
 ctx.lineTo(90,-114)
 ctx.closePath()
 ctx.fillStyle="#bde2ff"
 ctx.fill()
 ctx.strokeStyle="#6caddc";ctx.lineWidth=1.6;ctx.stroke()
 ctx.clip()
 for(let i=0;i<36;i++){
  const angle=i*Math.PI/18-turn
  if(Math.cos(angle)<0)continue
  ctx.fillStyle="#ffffff17"
  ctx.fillRect(Math.sin(angle)*90,-120,2*Math.cos(angle),270)
 }
 for(let i=0;i<7;i++){
   ctx.beginPath()
   ctx.moveTo(-96,72+6*i)
   for(let x=-96;x<=96;x+=3)ctx.lineTo(x,72+6*i+12*Math.sin(x/31-turn*2+i*.12))
   ctx.strokeStyle="#3386ce";ctx.stroke()
 }
 const labels=["Nusa","80 g","3 min"]
 for(let i=0;i<labels.length;i++){
   const angle=i*Math.PI/2-turn
   if(Math.cos(angle)<.05)continue
   ctx.save()
   ctx.translate(Math.sin(angle)*90,14)
   ctx.scale(Math.cos(angle),1)
   ctx.fillStyle="#104575"
   ctx.textAlign="center"
   ctx.font='800 43px "Plus Jakarta Sans", sans-serif'
   ctx.fillText(labels[i],0,0)
   ctx.restore()
 }
 const shine=ctx.createLinearGradient(-90,0,90,0)
 shine.addColorStop(0,"#167de845");shine.addColorStop(.21,"#ffffff50");shine.addColorStop(.6,"#ffffff00");shine.addColorStop(1,"#167de845")
 ctx.fillStyle=shine;ctx.fillRect(-90,-120,180,260)
 ctx.restore()
 ctx.fillStyle="#edf8ff";ctx.strokeStyle="#69aadf";ctx.lineWidth=2
 ctx.beginPath();ctx.ellipse(240,46,90,18,0,0,2*Math.PI);ctx.fill();ctx.stroke()
 ctx.beginPath();ctx.ellipse(240,46,76,12,0,0,2*Math.PI);ctx.stroke()
 one("figcaption").textContent=String(n+1).padStart(2,"0")+" / 72"
}
frame(0)
document.fonts.ready.then(()=>{const n=current;current=-1;frame(n)})
const scroll=ScrollTrigger.create({start:0,end:"max",onUpdate:self=>frame(reduce.matches?0:Math.round(self.progress*71))})
reduce.onchange=()=>frame(reduce.matches?0:Math.round(scroll.progress*71))
window.addEventListener("pagehide",()=>scroll.kill(),{once:true})`,
    }),
  }),
  // SC04
  study({
    id: 'a43a',
    component: 'image',
    topic: 'scroll',
    trigger: 'scroll',
    goal: 'compare',
    where: 'Laporan restorasi|Restoration report',
    title: 'Batas restorasi mengikuti paragraf|Scroll Comparison Seam',
    task: 'Gulir dari catatan awal ke hasil koreksi warna.|Scroll from the first note to the color correction.',
    benefit:
      'Batas bergerak menghubungkan catatan dengan bagian yang berubah.|A moving seam ties the written notes to the edited area.',
    risk: 'Dua gambar berbeda ukuran membuat perbandingan meleset.|Misaligned image sizes prevent a fair comparison.',
    alternative:
      'Sediakan tampilan berdampingan saat gerak dikurangi.|Use a side-by-side comparison with reduced motion.',
    result:
      'Gambar yang sama berubah dari kusam menjadi berwarna mengikuti posisi baca.|The same image gains color with reading progress.',
    aliases: 'scroll before after compare seam restorasi',
    make: (t) => ({
      html: `<main><figure><img src="ridge.webp" alt="${t('Sebelum koreksi', 'Before correction')}"><img src="ridge.webp" alt="${t('Setelah koreksi', 'After correction')}"></figure><p>01 · ${t('Warna pudar', 'Faded colors')}</p><p>02 · ${t('Kontras dipulihkan', 'Contrast restored')}</p><p>03 · ${t('Warna akhir', 'Final colors')}</p></main>`,
      css: `body{display:block}figure{position:sticky;top:.5rem;display:grid;grid-template-areas:"scene";margin:0}img{grid-area:scene;width:100%;height:48svh;object-fit:cover;border-radius:.6rem}img:first-child{filter:grayscale(1) contrast(.65)}img+img{clip-path:inset(0 var(--edge,100%) 0 0)}p{height:52svh;padding-top:18svh;text-align:center;font-size:1.3rem}@media(prefers-reduced-motion:reduce){figure{position:static;display:flex}img{width:50%;height:auto}img+img{clip-path:none}}`,
      assets: ['ridge.webp'],
      js: `const one = selector => document.querySelector(selector);
function reveal(){
 const range=Math.max(1,document.documentElement.scrollHeight-innerHeight)
 one("figure").style.setProperty("--edge",Math.max(0,100-scrollY*100/range)+"%")
}
window.addEventListener("scroll",reveal,{passive:true})
window.addEventListener("resize",reveal)
reveal()`,
    }),
  }),
  // SC05
  study({
    id: 'a49a',
    component: 'section',
    topic: 'scroll',
    trigger: 'scroll',
    goal: 'explore',
    where: 'Indeks poster|Poster index',
    title: 'Poster condong sesuai laju gulir|Velocity Poster Lean',
    task: 'Bandingkan gulir pelan dan cepat lalu berhenti.|Compare slow and fast scrolling, then stop.',
    benefit:
      'Kemiringan kecil memberi petunjuk arah dan kecepatan.|A small tilt reflects direction and speed.',
    risk: 'Sudut besar saat gulir cepat bisa memicu pusing.|Large angles during a fast scroll can cause discomfort.',
    alternative:
      'Biarkan poster tegak tanpa efek pada mode minim gerak.|Keep posters upright when motion is reduced.',
    result:
      'Kemiringan dibatasi lima derajat. Poster kembali tegak saat gerak berakhir.|Tilt stays within five degrees. The posters settle upright at rest.',
    aliases: 'scrolltrigger velocity tilt skew gallery poster',
    make: (t) => ({
      html: `<main>${[t('Suara', 'Sound'), t('Garis', 'Line'), t('Ruang', 'Space')].map((name, i) => `<article><header><h2>${name}</h2><span>0${i + 1} / 03</span></header><svg aria-hidden="true" viewBox="0 0 740 220" preserveAspectRatio="xMidYMid slice" fill="none" stroke="var(--contour-blue)" stroke-width="1.8">${lineArt(i)}</svg></article>`).join('')}</main>`,
      css: `body{display:block;overflow-x:clip}main{width:min(82%,620px);margin:12svh auto}article{min-height:76svh;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;transform-origin:center;margin-bottom:12svh;background:var(--paper) var(--texture) center/100% 100% no-repeat;border:1px solid var(--line);border-radius:var(--radius);color:var(--ink)}
 header{display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;padding:clamp(20px,4.6vw,38px) clamp(18px,5vw,42px) 0}
 h2{font-size:clamp(2.25rem,8vw,4.5rem);line-height:1.08;letter-spacing:-.036em;margin:0}
 span{white-space:nowrap;align-self:center;border:1px solid var(--line);padding:.38rem .9rem;border-radius:99px;background:var(--canvas);color:var(--accent);font-size:.9rem;font-weight:700;font-variant-numeric:tabular-nums}
 path:nth-child(3n){stroke:var(--accent)}path:nth-child(3n+1){stroke:#81bff2}
 svg{width:100%;flex:1;min-height:130px;max-height:235px;margin:10px 0}`,
      engine: 'gsap',
      plugins: ['ScrollTrigger'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
gsap.registerPlugin(ScrollTrigger)
const tilt=gsap.quickTo("article","rotation",{duration:.22,ease:"power2.out"})
const settle=gsap.delayedCall(.105,()=>tilt(0)).pause()
const scroll=ScrollTrigger.create({start:0,end:"max",onUpdate:self=>{
 if(reduce.matches)return
 tilt(gsap.utils.clamp(-5,5,self.getVelocity()/470))
 settle.restart(true)
}})
reduce.onchange=()=>{settle.pause();tilt.tween.pause();gsap.set("article",{rotation:0})}
window.onpagehide=()=>{scroll.kill();settle.kill()}`,
    }),
  }),
]
