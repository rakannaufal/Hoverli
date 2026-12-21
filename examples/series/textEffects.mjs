import { study } from './study.mjs'

export const textEffects = [
  // TX21
  study({
    id: 'd32a',
    component: 'text',
    topic: 'type',
    trigger: 'drag',
    goal: 'explore',
    where: 'Kanvas tipografi|Type canvas',
    title: 'Jejak kata yang memudar|Dragged Word Echo',
    task: 'Seret kata atau gunakan penggeser di bawahnya.|Drag the word or use the slider below.',
    benefit: 'Jejak sesaat memperlihatkan arah perpindahan.|A brief echo shows the direction of travel.',
    risk: 'Salinan yang terus bertambah membebani gambar dan pembaca layar.|Accumulating copies burden rendering and assistive technology.',
    alternative: 'Tampilkan posisi saat ini tanpa jejak.|Show only the current position.',
    result:
      'Maksimal enam bayangan tertinggal lalu hilang saat kata diam.|At most six echoes remain and fade at rest.',
    aliases: 'word trail echo drag typography',
    make: (t) => ({
      html: `<main class="panel stack"><div class="stage"><strong>${t('Arah', 'Flow')}</strong></div><label for="position">${t('Posisi', 'Position')}</label><input type="range" id="position" value="50"></main>`,
      css: `.stage{position:relative;height:9rem;display:flex;align-items:center;touch-action:none;overflow:hidden;cursor:ew-resize;user-select:none}strong{position:absolute;font:650 clamp(2rem,9vw,3rem) var(--display);z-index:2}strong[aria-hidden]{color:var(--ink);z-index:1}input{width:100%;margin:0}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const stage = document.querySelector(".stage");
const word=one("strong"),field=one("input")
function set(e){
 const width=stage.clientWidth-word.offsetWidth
 const x=field.valueAsNumber*width/100
 if(e&&!reduce.matches){
   const echo=word.cloneNode(true)
   echo.setAttribute("aria-hidden","true")
   const previous=stage.querySelectorAll("[aria-hidden]")
   if(previous.length>=6)previous[0].remove()
   stage.append(echo)
   echo.animate([{opacity:.4},{opacity:0}],{duration:380}).finished.then(()=>echo.remove(),()=>echo.remove())
 }
 word.style.left=x+"px"
}
function move(e){
 field.value=(e.clientX-stage.getBoundingClientRect().left)/stage.clientWidth*100
 set(e)
}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);move(e)}
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))move(e)}
field.oninput=set
new ResizeObserver(()=>set()).observe(stage)
set()`,
    }),
  }),
  // TX22
  study({
    id: 'd33a',
    component: 'text',
    topic: 'type',
    trigger: 'view',
    goal: 'explain',
    where: 'Judul bab|Chapter title',
    title: 'Huruf dilepas dari atas|Hanging Glyph Release',
    task: 'Amati tiap huruf mendarat pada garis yang sama.|Watch the letters land on one baseline.',
    benefit:
      'Jeda pendek memberi urutan baca pada judul satu kata.|Short delays suggest reading order in a single-word heading.',
    risk: 'Penundaan panjang menghambat pembacaan kalimat.|Long delays make full sentences slow to read.',
    alternative: 'Biarkan teks datar saat gerak dikurangi.|Keep letters level with reduced motion.',
    result:
      'Lima huruf berhenti di garis yang sama tanpa berayun lagi.|Five letters settle on one line without further swinging.',
    aliases: 'hanging letters anime stagger drop',
    make: (t) => ({
      html: `<main><h1 aria-label="Ruang"><span>R</span><span>u</span><span>a</span><span>n</span><span>g</span></h1><button id="go">${t('Ulangi', 'Replay')}</button></main>`,
      css: `main{text-align:center}h1{display:flex;justify-content:center;margin:3rem 0 1rem;font:650 clamp(3rem,14vw,6rem) var(--display);border-bottom:1px solid var(--ink)}span{transform-origin:top}`,
      engine: 'animejs',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
let run
setupPlayback(async()=>{
 run?.revert()
 if(reduce.matches)return
 run=anime.animate("h1 span",{y:[-48,4,0],rotate:[12,-4,0],duration:730,delay:anime.stagger(115),ease:"outCubic"})
 await run
})
reduce.onchange=()=>run?.revert()`,
    }),
  }),
  // TX23
  study({
    id: 'd34a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'explore',
    where: 'Identitas pameran|Exhibition identity',
    title: 'Huruf larut menjadi butiran|Glyph Sand Dissolve',
    task: 'Ganti judul dan lihat butiran berasal dari huruf lama.|Change titles and follow particles from the previous word.',
    benefit:
      'Sampel piksel membentuk awan partikel sesuai bentuk huruf.|Sampling pixels preserves the original glyph silhouette in the particles.',
    risk: 'Terlalu banyak titik menghambat interaksi pada ponsel.|Excessive particles slow down mobile interactions.',
    alternative:
      'Batasi jumlah butir dan sediakan judul teks.|Limit particle count and provide a text heading.',
    result:
      'Butiran bergerak ke kanan dan judul baru mengambil tempatnya.|Particles drift right and the next word takes their place.',
    aliases: 'sand dissolve text canvas particles',
    make: (t) => ({
      html: `<main class="stack"><canvas width="480" height="180" aria-hidden="true"></canvas><p role="status">${t('PASIR', 'SAND')}</p><button id="go">${t('Ganti judul', 'Change title')}</button></main>`,
      css: `canvas{width:100%}p{font:600 .95rem var(--display);text-align:center;letter-spacing:.18em}button{justify-self:center}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const ctx=one("canvas").getContext("2d",{willReadFrequently:true})
let frame,title=statusLine.textContent
function show(){
 ctx.clearRect(0,0,480,180)
 ctx.font='700 100px "Plus Jakarta Sans", sans-serif'
 ctx.textAlign="center"
 ctx.fillStyle="#095f92"
 ctx.fillText(title,240,122)
}
go.onclick=()=>{
 cancelAnimationFrame(frame)
 show()
 const pixels=ctx.getImageData(0,0,480,180).data
 const points=[]
 for(let y=0;y<180;y+=4)for(let x=0;x<480;x+=4){
  if(pixels[(y*480+x)*4+3]>95)points.push([x,y,Math.sin(x*17+y*31)])
 }
 title=title==="${t('PASIR', 'SAND')}"?"${t('ANGIN', 'WIND')}":"${t('PASIR', 'SAND')}"
 statusLine.textContent=title
 if(reduce.matches)return show()
 const start=performance.now()
 function paint(now){
   const t=Math.max(0,Math.min(1,(now-start)/950))
   ctx.globalAlpha=t
   show()
   ctx.globalAlpha=1-t
   for(const [x,y,v] of points)ctx.fillRect(x+t*t*(146+93*v),y+v*t*57,3,3)
   ctx.globalAlpha=1
   if(t<1)frame=requestAnimationFrame(paint)
 }
 frame=requestAnimationFrame(paint)
}
show()
document.fonts.ready.then(show)`,
    }),
  }),
  // TX24
  study({
    id: 'd36a',
    component: 'text',
    topic: 'type',
    trigger: 'focus',
    goal: 'explain',
    where: 'Kartu latihan bahasa|Language flashcards',
    title: 'Penekanan berpindah saat fokus|Phrase Stress Marker',
    task: 'Gunakan Tab untuk berpindah frasa dan buka catatannya.|Tab between phrases and open their notes.',
    benefit:
      'Penanda mengikuti bagian kalimat yang sedang dipelajari.|The highlight follows the phrase being studied.',
    risk: 'Warna saja kurang jelas bagi sebagian pembaca.|Color alone may be hard to distinguish.',
    alternative: 'Gunakan garis fokus dan judul frasa.|Keep a visible focus outline and phrase labels.',
    result:
      'Garis hanya terisi pada frasa yang mendapat fokus.|Only the focused phrase gains an underline.',
    aliases: 'focus stress marker highlight text',
    make: (t) => ({
      html: `<main class="panel"><p>${t('Bagian kalimat', 'Sentence parts')}</p><details><summary>${t('Burung itu', 'The bird')}</summary><p>${t('Subjek', 'Subject')}</p></details><details><summary>${t('terbang', 'flies')}</summary><p>${t('Predikat', 'Predicate')}</p></details><details><summary>${t('ke utara.', 'north.')}</summary><p>${t('Keterangan arah', 'Direction')}</p></details></main>`,
      css: `details{display:inline-grid;vertical-align:top;margin-right:.25rem;max-width:100%}summary{font:650 1.5rem/2 var(--display);cursor:pointer;list-style:none;background:linear-gradient(var(--ink),var(--ink)) left bottom/0 3px no-repeat;transition:background-size .27s}details:focus-within summary{background-size:100% 3px}details p{margin-top:.75rem;font-size:.9rem;overflow-wrap:anywhere}`,
    }),
  }),
  // TX25
  study({
    id: 'd39a',
    component: 'text',
    topic: 'type',
    trigger: 'view',
    goal: 'explain',
    where: 'Kutipan editorial|Editorial quote',
    title: 'Stabilo mengikuti panjang baris|Multi-Line Marker Stroke',
    task: 'Ikuti sapuan warna dari baris pertama sampai akhir kutipan.|Follow the marker to the end of the quote.',
    benefit:
      'Mengukur baris nyata menjaga sapuan sesuai panjang teks.|Measuring real lines keeps the stroke aligned to the quote.',
    risk: 'Jangan menggunakan koordinat tetap saat teks membungkus ulang.|Avoid fixed coordinates when text reflows.',
    alternative: 'Gunakan latar pada elemen mark.|Apply a background to a mark element.',
    result:
      'Sapuan berhenti di ujung teks pada tiap baris.|The stroke stops at each line’s last character.',
    aliases: 'svg highlight multiline marker stroke quotation',
    make: (t) => ({
      html: `<main class="stack"><blockquote><svg aria-hidden="true"></svg><span>${t('Setiap halaman menyisakan ruang untuk satu catatan lagi.', 'Every page leaves room for one more note in the margin.')}</span></blockquote><button id="go">${t('Tandai ulang', 'Mark again')}</button></main>`,
      css: `blockquote{margin:0;position:relative;font:650 clamp(1.6rem,6vw,2.25rem)/1.5 var(--display)}svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;stroke:var(--line);stroke-width:15px;stroke-linecap:round}span{position:relative}button{justify-self:start}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const ink=one("svg"),text=one("span")
const range=document.createRange()
range.selectNodeContents(text)
function mark(play=false){
 const origin=ink.getBoundingClientRect()
 ink.replaceChildren()
 const effects=[]
 let delay=0
 for(const r of range.getClientRects()){
  if(!r.width)continue
  const line=document.createElementNS(ink.namespaceURI,"path")
  line.setAttribute("d","M"+(r.left-origin.left)+" "+(r.bottom-origin.top-6)+"h"+r.width)
  line.setAttribute("pathLength",1)
  ink.append(line)
  if(play&&!reduce.matches){
   line.style.strokeDasharray=1
   const duration=190+r.width*.65
   effects.push(line.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration,delay,fill:"backwards"}).finished)
   delay+=duration+42
  }
 }
 return Promise.allSettled(effects)
}
mark()
window.onresize=()=>mark()
setupPlayback(()=>mark(true))`,
    }),
  }),
]
