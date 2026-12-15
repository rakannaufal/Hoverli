import { study } from './study.mjs'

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
      html: `<main><figure><svg viewBox="0 0 400 140" role="img" aria-label="${t('Rute bukit menuju danau', 'Ridge to lake route')}"><path id="base" pathLength="1" d="M20 110C65 -21 130 163 194 70S303 155 380 31"/><use href="#base"/><circle cx="20" cy="110" r="9"/><circle cx="380" cy="31" r="9"/></svg></figure><section>01 · ${t('Bukit', 'Ridge')}</section><section>02 · ${t('Sungai', 'River')}</section><section>03 · ${t('Danau', 'Lake')}</section></main>`,
      css: `body{display:block}figure{margin:0;position:sticky;top:0;background:#fff;border-radius:.7rem}svg{width:100%;height:38svh;stroke:#ccd9e9;stroke-width:8;stroke-linecap:round;fill:none}use{stroke:#104bb6;stroke-dasharray:1}circle{stroke:white;stroke-width:3;fill:#194ba5}section{display:grid;align-items:center;height:62svh;font:italic 2rem Georgia,serif}@media(prefers-reduced-motion:reduce){figure{position:static}}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
function trace(){
 const distance=document.documentElement.scrollHeight-innerHeight
 const portion=Math.min(1,Math.max(0,scrollY/Math.max(1,distance)))
 one("use").style.strokeDashoffset=reduce.matches?0:1-portion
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
      css: `body{display:block;background:#f3eadb}figure{position:sticky;top:0;background:#f3eadb;margin:0;text-align:center;font-variant-numeric:tabular-nums}canvas{max-width:100%;height:50svh;object-fit:contain}div{min-height:48svh;padding-top:14svh;font-weight:650;text-align:center}@media(prefers-reduced-motion:reduce){figure{position:static}}`,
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
 ctx.fillStyle="#164b3a"
 ctx.fill()
 ctx.clip()
 for(let i=0;i<36;i++){
  const angle=i*Math.PI/18-turn
  if(Math.cos(angle)<0)continue
  ctx.fillStyle="#ffffff17"
  ctx.fillRect(Math.sin(angle)*90,-120,2*Math.cos(angle),270)
 }
 const labels=["Nusa","80 g","3 min"]
 for(let i=0;i<labels.length;i++){
   const angle=i*Math.PI/2-turn
   if(Math.cos(angle)<.05)continue
   ctx.save()
   ctx.translate(Math.sin(angle)*90,14)
   ctx.scale(Math.cos(angle),1)
   ctx.fillStyle="#fff3c9"
   ctx.textAlign="center"
   ctx.font="italic 42px Georgia"
   ctx.fillText(labels[i],0,0)
   ctx.restore()
 }
 const shine=ctx.createLinearGradient(-90,0,90,0)
 shine.addColorStop(0,"#07160aa0");shine.addColorStop(.42,"#ffffff21");shine.addColorStop(1,"#07160aa0")
 ctx.fillStyle=shine;ctx.fillRect(-90,-120,180,260)
 ctx.restore()
 ctx.fillStyle="#cba665"
 ctx.beginPath();ctx.ellipse(240,46,90,18,0,0,2*Math.PI);ctx.fill()
 one("figcaption").textContent=String(n+1).padStart(2,"0")+" / 72"
}
frame(0)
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
      html: `<main><article>01<br>${t('Suara', 'Sound')}</article><article>02<br>${t('Garis', 'Line')}</article><article>03<br>${t('Ruang', 'Space')}</article></main>`,
      css: `body{display:block;background:#eeeae3;overflow-x:clip}article{width:86%;min-height:65svh;margin:12svh auto;padding:1.3rem;font:italic clamp(2.2rem,10vw,5rem)/1.1 Georgia,serif;background:repeating-radial-gradient(circle at 100% 110%,transparent 0 14px,#ffffff20 15px 18px),#163e9e;color:white}article:nth-child(2){background-color:#802e21}article:last-child{background-color:#225748}`,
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
