import { study } from './study.mjs'

export const imageEffects = [
  // FX21
  study({
    id: 'e54a',
    component: 'image',
    topic: 'effects',
    trigger: 'drag',
    goal: 'explore',
    where: 'Desain pola|Pattern design',
    title: 'Geser sumbu pantulan|Mirror Seam Drag',
    task: 'Pindahkan sumbu untuk memantulkan bukit dan bayangannya.|Move the axis to mirror the hills and their reflection.',
    benefit:
      'Pantulan langsung memperlihatkan sambungan pola di sepanjang sumbu.|A live reflection exposes pattern seams across the axis.',
    risk: 'Memantulkan teks atau wajah dapat mengubah maknanya.|Mirroring text or faces may change their meaning.',
    alternative: 'Tampilkan satu motif simetris yang tetap.|Show a single fixed symmetric motif.',
    result:
      'Dua sisi memakai koordinat sumber yang sama pada titik temu.|Both sides sample the same source coordinate along the seam.',
    aliases: 'mirror reflection seam symmetry sumbu simetri cermin',
    make: (t) => ({
      html: `<main class="stack"><svg viewBox="0 0 360 210" role="img" aria-label="${t('Bukit yang dipantulkan di tengah', 'Hills reflected along a moving axis')}"><defs><clipPath id="edge"><rect x="180" width="360" height="210"/></clipPath><image id="hills" href="valley.webp" x="-130" width="620" height="210" preserveAspectRatio="xMidYMid slice"/></defs><use href="#hills"/><g clip-path="url(#edge)"><use id="mirror" href="#hills" transform="translate(360 0) scale(-1 1)"/></g><path d="M180 0v12M180 198v12" stroke="#fff" stroke-width="3"/></svg><label for="axis">${t('Letak sumbu', 'Axis position')} · <output></output></label><input type="range" id="axis" min="32" max="68" value="50"></main>`,
      css: `svg{width:100%;background:var(--canvas) var(--texture) center/100% 100% no-repeat;border-radius:var(--radius)}input{width:100%;margin:0}`,
      assets: ['valley.webp'],
      js: `const one = selector => document.querySelector(selector);
const field=one("input"),mirror=one("#mirror"),clip=one("rect")
function reflect(){
 const x=field.valueAsNumber*3.6
 clip.setAttribute("x",x)
 mirror.setAttribute("transform","translate("+(2*x)+" 0) scale(-1 1)")
 one("path").setAttribute("transform","translate("+(x-180)+" 0)")
 one("output").textContent=field.value+"%"
}
field.oninput=reflect
reflect()`,
    }),
  }),
  // FX22
  study({
    id: 'e49a',
    component: 'image',
    topic: 'effects',
    trigger: 'input',
    goal: 'explain',
    where: 'Peraga pengolahan citra|Image processing lesson',
    title: 'Batas bentuk dari kontras|Edge Map Overlay',
    task: 'Ubah ambang deteksi untuk membandingkan kontur matahari, bukit, dan laut.|Change the threshold to compare contours of the sun, hills and sea.',
    benefit:
      'Garis tepi memperlihatkan perbedaan intensitas antarwilayah.|Edges show intensity changes between adjacent areas.',
    risk: 'Ambang terlalu rendah dapat menganggap detail kecil sebagai garis utama.|A low threshold can mistake small details for primary edges.',
    alternative:
      'Tampilkan gambar asli dan garis luar yang digambar manual.|Offer the original with a hand-drawn outline.',
    result:
      'Ambang rendah menampilkan lebih banyak tepi. Ambang tinggi mempertahankan tepi kuat.|A low threshold shows more edges. A high threshold retains strong ones.',
    aliases: 'sobel kernel edge detection canvas deteksi tepi kontur',
    make: (t) => ({
      html: `<main class="panel stack"><canvas role="img" width="360" height="212" aria-label="${t('Tepi pemandangan pesisir', 'Edges of a coastal landscape')}"></canvas><label for="threshold">${t('Ambang tepi', 'Edge threshold')} · <output></output></label><input id="threshold" type="range" min="10" max="900" value="105"></main>`,
      css: `canvas{display:block;width:100%;border-radius:.5rem}input{width:100%;margin:0}`,
      js: `const one = selector => document.querySelector(selector);
const field=one("input"),canvas=one("canvas"),ctx=canvas.getContext("2d")
const {width:w,height:h}=canvas
ctx.fillStyle="#f7bb8d";ctx.fillRect(0,0,w,h)
ctx.fillStyle="#fff6bf";ctx.beginPath();ctx.arc(230,78,54,0,Math.PI*2);ctx.fill()
ctx.fillStyle="#876779";ctx.fill(new Path2D("M0 60L148 104L264 74L360 110V154H0Z"))
ctx.fillStyle="#2d4050";ctx.fill(new Path2D("M0 98L68 66L158 120L245 123L360 71V148H0Z"))
ctx.fillStyle="#61a4a5";ctx.fillRect(0,143,w,69)
ctx.fillStyle="#76b9ba"
for(let i=0;i<23;i++)ctx.fillRect((i*43)%w,147+(i*19)%62,28,3)
const source=ctx.getImageData(0,0,w,h)
const light=Float32Array.from({length:w*h},(_,i)=>{
 const p=i*4,d=source.data
 return .2126*d[p]+.7152*d[p+1]+.0722*d[p+2]
})
const gradient=new Float32Array(w*h)
for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
 const p=y*w+x
 const dx=light[p-w+1]+2*light[p+1]+light[p+w+1]-light[p-w-1]-2*light[p-1]-light[p+w-1]
 const dy=light[p+w-1]+2*light[p+w]+light[p+w+1]-light[p-w-1]-2*light[p-w]-light[p-w+1]
 gradient[p]=Math.hypot(dx,dy)
}
const frame=ctx.createImageData(w,h)
function render(){
 frame.data.set(source.data)
 const threshold=field.valueAsNumber
 gradient.forEach((value,i)=>{
  if(value>threshold){const p=4*i;frame.data[p]=25;frame.data[p+1]=28;frame.data[p+2]=47}
 })
 ctx.putImageData(frame,0,0)
 one("output").textContent=field.value
}
field.oninput=render
render()`,
    }),
  }),
  // FX23
  study({
    id: 'e09a',
    component: 'image',
    topic: 'effects',
    trigger: 'press',
    goal: 'compare',
    where: 'Cetak dua tinta|Two-ink print',
    title: 'Ganti dua tinta bergiliran|Duotone Ink Handoff',
    task: 'Ganti pasangan tinta dan amati bagian gelap sebelum langit berubah.|Switch ink pairs and watch the shadows change ahead of the sky.',
    benefit:
      'Pemisahan dua rentang membantu membandingkan hasil cetak.|Separating tonal ranges makes print treatments easier to compare.',
    risk: 'Palet yang terlalu dekat dapat menyembunyikan batas terang dan gelap.|Similar tones may obscure light and dark boundaries.',
    alternative:
      'Gunakan satu versi monokrom dengan kontras yang cukup.|Use a high-contrast monochrome version.',
    result:
      'Bayangan menyelesaikan peralihan lebih dahulu, disusul sorotan. Tekan lagi untuk membalik.|The shadows finish shifting before the highlights. Press again to reverse.',
    aliases: 'duotone ink two color SVG filter tinta bayangan',
    make: (t) => ({
      html: `<main class="stack"><svg viewBox="0 0 360 210" role="img" aria-label="${t('Bukit dalam cetak dua warna', 'Hills in a two-ink print')}"><defs><filter id="ink" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="table" tableValues=".09 1"/><feFuncG type="table" tableValues=".16 .82"/><feFuncB type="table" tableValues=".32 .48"/></feComponentTransfer></filter></defs><image href="ridge.webp" width="360" height="210" preserveAspectRatio="xMidYMid slice" filter="url(#ink)"/></svg><div class="row"><button id="go">${t('Ganti tinta', 'Swap inks')}</button><span role="status">${t('Nila dan madu', 'Indigo and honey')}</span></div></main>`,
      css: `svg{border-radius:.6rem;width:100%}span{font-size:.95rem}`,
      assets: ['ridge.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const channels=all("feComponentTransfer > *")
const palettes=[[.09,.16,.32,1,.82,.48],[.35,.04,.18,.69,1,.96]]
let ink=palettes[0],target=0,frame
function draw(colors){
 ink=colors
 channels.forEach((channel,i)=>channel.setAttribute("tableValues",colors[i]+" "+colors[i+3]))
}
go.onclick=()=>{
 cancelAnimationFrame(frame)
 target=1-target
 const start=performance.now(),from=ink,to=palettes[target]
 statusLine.textContent=target?"${t('Beri dan mint', 'Berry and mint')}":"${t('Nila dan madu', 'Indigo and honey')}"
 function animate(now){
  if(reduce.matches||now-start>=720){draw(to);return}
  draw(from.map((value,i)=>{
   const t=Math.min(1,Math.max(0,(now-start-(i<3?0:230))/490))
   return value+(to[i]-value)*t*t*(3-2*t)
  }))
  frame=requestAnimationFrame(animate)
 }
 animate(start)
}
window.onpagehide=()=>cancelAnimationFrame(frame)`,
    }),
  }),
  // FX24
  study({
    id: 'e42a',
    component: 'image',
    topic: 'effects',
    trigger: 'drag',
    goal: 'explore',
    where: 'Foto kota miniatur|Miniature city photo',
    title: 'Pita fokus kota miniatur|Miniature Focus Strip',
    task: 'Geser fokus dari atap ke trem lalu ke deretan pohon.|Shift focus from the roofs to the tram and then to the trees.',
    benefit:
      'Pita tajam yang sempit memberi ilusi kedalaman pada ilustrasi datar.|A narrow sharp band implies depth in a flat illustration.',
    risk: 'Mengaburkan informasi yang harus dibaca mengurangi keterpakaian.|Blurring essential information reduces usability.',
    alternative:
      'Batasi efek pada ilustrasi pelengkap dan sediakan versi tajam.|Reserve the effect for supporting artwork and offer a sharp version.',
    result:
      'Pita berpindah di antara dua ilustrasi yang sama. Area luar memakai versi yang telah diburamkan.|The strip moves between matching images. The outside uses a preblurred copy.',
    aliases: 'tilt shift miniature city mask blur kota miniatur fokus',
    make: (t) => ({
      html: `<main class="stack"><div class="stage"><img src="district-soft.webp" alt=""><img src="district.webp" alt="${t('Ilustrasi distrik dengan trem merah dan pepohonan', 'Illustrated district with a red tram and trees')}"></div><label for="strip">${t('Pita tajam', 'Focus strip')}</label><input id="strip" type="range" value="49"><button id="go" aria-pressed="false">${t('Tajam seluruhnya', 'All in focus')}</button></main>`,
      css: `.stage{display:grid;aspect-ratio:88/50;overflow:hidden;border-radius:.85rem}img{grid-area:1/1;width:100%;height:100%;object-fit:cover}.stage:not(.sharp) img+img{mask-image:linear-gradient(175deg,transparent calc(var(--y,49%) - 25%),black calc(var(--y,49%) - 6%),black calc(var(--y,49%) + 6%),transparent calc(var(--y,49%) + 25%))}input{margin:0;width:100%}button[aria-pressed=true]{background:var(--accent);text-decoration:underline;color:white}`,
      assets: ['district.webp', 'district-soft.webp'],
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
const position=one("input")
position.oninput=()=>{
 stage.classList.remove("sharp")
 go.setAttribute("aria-pressed",false)
 stage.style.setProperty("--y",position.value+"%")
}
go.onclick=()=>go.setAttribute("aria-pressed",stage.classList.toggle("sharp"))`,
    }),
  }),
  // FX25
  study({
    id: 'e38b',
    component: 'image',
    topic: 'effects',
    trigger: 'drag',
    goal: 'compare',
    where: 'Pemeriksaan cetak|Print inspection',
    title: 'Selaraskan titik cetak|Ink Registration Proof',
    task: 'Temukan posisi ketika dua tanda silang dan titik tinta bertemu.|Find the position where both crosshairs and the ink dots meet.',
    benefit:
      'Pergeseran kecil memperlihatkan dampak ketidaktepatan cetak.|Small offsets expose print registration problems.',
    risk: 'Perbedaan warna saja dapat menyulitkan pemeriksaan.|Color differences alone can hinder inspection.',
    alternative:
      'Tampilkan simpangan dalam piksel dan status keselarasan.|Provide the offset in pixels and an alignment status.',
    result:
      'Dua tanda menjadi satu saat selisih nol dan status berubah menjadi selaras.|The crosshairs merge at zero offset and the status confirms alignment.',
    aliases: 'print registration offset halftone cetak tinta titik',
    make: (t) => ({
      html: `<main class="panel stack"><canvas width="364" height="215" role="img" aria-label="${t('Cetakan titik dua lapisan dengan tanda silang', 'Two dot layers with registration marks')}"></canvas><label for="offset">${t('Selisih tinta', 'Ink offset')} · <output></output></label><input type="range" id="offset" min="-15" max="15" value="7"></main>`,
      css: `canvas{display:block;width:100%;background:var(--canvas)}input{width:100%;margin:0}`,
      js: `const one = selector => document.querySelector(selector);
const ctx=one("canvas").getContext("2d"),field=one("input")
function printLayer(color,x){
 ctx.save()
 ctx.translate(x,0)
 ctx.fillStyle=ctx.strokeStyle=color
 ctx.lineWidth=2.5
 for(const [cx,cy] of [[32,25],[332,190]]){
  ctx.beginPath()
  ctx.moveTo(cx-11,cy);ctx.lineTo(cx+11,cy)
  ctx.moveTo(cx,cy-11);ctx.lineTo(cx,cy+11);ctx.stroke()
 }
 for(let y=28;y<195;y+=10)for(let u=58;u<316;u+=10){
  const distance=Math.hypot(u-182,y-108)
  const r=Math.max(.65,4.65-Math.abs(distance-56)*.09)
  ctx.beginPath();ctx.arc(u,y,r,0,2*Math.PI);ctx.fill()
 }
 ctx.restore()
}
function draw(){
 ctx.clearRect(0,0,364,215)
 ctx.globalCompositeOperation="multiply"
 printLayer("#068ca2",0)
 printLayer("#c52e55",field.valueAsNumber)
 one("output").textContent=field.valueAsNumber?field.value+" px":"${t('Selaras', 'Aligned')}"
}
field.oninput=draw
draw()`,
    }),
  }),
]
