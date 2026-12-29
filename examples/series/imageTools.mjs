import { study } from './study.mjs'

export const imageTools = [
  // FX06
  study({
    id: 'b55a',
    component: 'image',
    topic: 'effects',
    trigger: 'hover',
    goal: 'explore',
    where: 'Denah pameran|Exhibition map',
    title: 'Sorot anotasi di denah|Spotlight Caption Reveal',
    task: 'Gerakkan kursor pada denah. Gunakan Tab atau ketuk untuk melihat semua label.|Point at the map. Use Tab or tap to read all labels.',
    benefit:
      'Sorotan lokal menjaga keterangan lain tetap tenang.|A local spotlight reduces visual competition from nearby notes.',
    risk: 'Pengguna layar sentuh tidak bisa mengandalkan hover.|Touch users cannot rely on hover.',
    alternative: 'Tampilkan legenda lengkap di bawah denah.|Provide a full legend below the map.',
    result:
      'Sorotan mengikuti kursor dan semua label muncul saat fokus atau setelah ketukan.|The spotlight follows the pointer. Focus or a tap reveals all annotations.',
    aliases: 'spotlight cursor reveal mask caption',
    make: (t) => ({
      html: `<main class="stack"><button class="stage" id="go" aria-pressed="false" aria-labelledby="key" aria-describedby="hint"><span id="key"><b>${t('Foto', 'Photo')}</b><b>${t('Poster', 'Posters')}</b><b>${t('Film', 'Film')}</b></span></button><p id="hint">${t('Denah lantai 1 · Ketuk untuk melihat semua ruang', 'Floor 1 · Tap to reveal all rooms')}</p></main>`,
      css: `button.stage{position:relative;isolation:isolate;padding:0;min-height:190px;border-radius:var(--radius);background:white;color:var(--ink);overflow:hidden}.stage:after{content:"";position:absolute;inset:0 52% 0 0;background:var(--line);z-index:-1}.stage:before{content:"";position:absolute;inset:52% 0 0 51%;background:var(--canvas);border-top:6px solid white}span{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;align-items:center;mask-image:radial-gradient(circle at var(--x,25%) var(--y,50%),black 3rem,transparent 5rem)}b:first-child{grid-row:span 2}button:focus-visible span,button[aria-pressed=true] span{mask:none}@media(prefers-reduced-motion:reduce){span{mask:none}button[aria-pressed=true] span{outline:3px solid var(--ink);outline-offset:-4px}}`,
      js: `const go = document.getElementById("go");
go.onpointermove=e=>{
 const box=go.getBoundingClientRect()
 go.style.setProperty("--x",e.clientX-box.left+"px")
 go.style.setProperty("--y",e.clientY-box.top+"px")
}
go.onclick=()=>go.setAttribute("aria-pressed",String(go.getAttribute("aria-pressed")==="false"))`,
    }),
  }),
  // FX07
  study({
    id: 'b56a',
    component: 'image',
    topic: 'effects',
    trigger: 'drag',
    goal: 'compare',
    where: 'Kartu cetak interaktif|Interactive print card',
    title: 'Cetakan bergaris dua gambar|Lenticular Poster Swipe',
    task: 'Geser dari satu sisi ke sisi lain untuk menukar lapisan cetak.|Slide from side to side to alternate the print layers.',
    benefit:
      'Garis tipis berulang meniru kartu yang berubah menurut sudut pandang.|Repeated strips approximate an angle-sensitive print.',
    risk: 'Pola rapat dapat mengganggu pembaca yang peka terhadap kedipan.|Dense stripes can bother people sensitive to flicker.',
    alternative:
      'Gunakan dua gambar terpisah atau satu batas lebar.|Use separate images or one wide seam.',
    result:
      'Posisi awal memperlihatkan danau, posisi akhir bukit. Di antaranya kedua gambar berselang.|The slider starts on the lake and ends on the ridge. Both interleave in between.',
    aliases: 'lenticular stripe mask swipe garis',
    make: (t) => ({
      html: `<main class="stack"><section><img src="valley.webp" alt="${t('Danau', 'Lake')}"><img src="ridge.webp" alt="${t('Bukit', 'Ridge')}"></section><label for="angle">${t('Sudut cetakan', 'Print angle')}</label><input type="range" id="angle" value="32"></main>`,
      css: `section{position:relative;aspect-ratio:1.8;border-radius:.6rem;overflow:hidden}img{position:absolute;width:100%;height:100%;object-fit:cover}img+img{mask-image:repeating-linear-gradient(90deg,black 0 var(--slice,7px),transparent var(--slice,7px) 22px)}input{width:100%;margin:0}@media(prefers-reduced-motion:reduce){img+img{mask:none;clip-path:inset(0 var(--cut,68%) 0 0)}}`,
      assets: ['ridge.webp', 'valley.webp'],
      js: `const one = selector => document.querySelector(selector);
const field=one("input"),topLayer=one("img+img")
field.oninput=()=>{
 topLayer.style.setProperty("--slice",field.valueAsNumber*.22+"px")
 topLayer.style.setProperty("--cut",100-field.valueAsNumber+"%")
 field.setAttribute("aria-valuetext","${t('Bukit', 'Ridge')} "+field.value+"%")
}
field.oninput()`,
    }),
  }),
  // FX08
  study({
    id: 'b58a',
    component: 'image',
    topic: 'effects',
    trigger: 'press',
    goal: 'explore',
    where: 'Pembuka album|Album cover intro',
    title: 'Sampul terbuka lewat kepingan kaca|Voronoi Glass Reveal',
    task: 'Buka sampul lalu kembalikan ke warna awal.|Reveal the cover and return it to its original color.',
    benefit:
      'Setiap bidang tumbuh dari pusat sehingga arah buka berbeda.|Each region grows from its own center for a fractured reveal.',
    risk: 'Terlalu banyak potongan gambar membebani perangkat kecil.|Many image layers can overwhelm small devices.',
    alternative: 'Pakai satu gambar dengan potongan sederhana.|Use one simple crop.',
    result:
      'Lima keping menutup seluruh bidang dan membentuk satu ilustrasi.|Five cells meet to form a single illustration.',
    aliases: 'voronoi glass polygon reveal shards',
    make: (t) => ({
      html: `<main class="stack"><section class="stage" role="img" aria-label="${t('Sampul album Bukit', 'Ridge album cover')}"><img src="ridge.webp" alt=""><b>01<br>${t('Bukit', 'Ridge')}</b></section><button id="go" aria-pressed="false">${t('Tampilkan ilustrasi', 'Show artwork')}</button></main>`,
      css: `section{position:relative;isolation:isolate;overflow:hidden;aspect-ratio:1.7;border-radius:.7rem;background:var(--canvas) var(--texture) center/100% 100% no-repeat}img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}b{position:absolute;bottom:.75rem;left:.75rem;background:white;padding:.65rem 1.1rem;font:650 1.5rem var(--display);z-index:2}button{justify-self:start}section>img{visibility:hidden}.open>img{visibility:visible}section.open i{display:none}i{position:absolute;inset:0}`,
      assets: ['ridge.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
const image=one("img")
const cells=[
 [[0,0],[40,0],[30,51],[0,60]],
 [[40,0],[78,0],[65,54],[30,51]],
 [[78,0],[100,0],[100,72],[65,54]],
 [[0,60],[30,51],[49,100],[0,100]],
 [[30,51],[65,54],[100,72],[100,100],[49,100]]
]
const masks=cells.map(points=>{
 const el=document.createElement("i")
 el.append(image.cloneNode())
 stage.append(el)
 const center=[0,1].map(axis=>points.reduce((sum,p)=>sum+p[axis],0)/points.length)
 const polygon=shape=>"polygon("+shape.map(([x,y])=>x+"% "+y+"%").join(",")+")"
 const frames=[{clipPath:polygon(points.map(()=>center))},{clipPath:polygon(points)}]
 el.style.clipPath=frames[0].clipPath
 return {el,frames}
})
let turn=0
go.onclick=async()=>{
 const id=++turn
 const open=go.getAttribute("aria-pressed")==="false"
 go.setAttribute("aria-pressed",String(open))
 stage.classList.remove("open")
 const jobs=masks.map(({el,frames},i)=>{
   el.getAnimations().forEach(a=>a.cancel())
   el.style.clipPath=frames[Number(open)].clipPath
   return el.animate(frames,{duration:reduce.matches?0:580,delay:reduce.matches?0:i*50,direction:open?"normal":"reverse",easing:"ease-in-out",fill:"backwards"}).finished
 })
 await Promise.allSettled(jobs)
 if(turn===id)stage.classList.toggle("open",open)
}`,
    }),
  }),
  // FX09
  study({
    id: 'b60a',
    component: 'image',
    topic: 'effects',
    trigger: 'drag',
    goal: 'explore',
    where: 'Pratinjau potongan|Crop preview',
    title: 'Jendela potong tertahan di tepi|Tracked Cutout Window',
    task: 'Seret bingkai. Tombol panah juga bisa mengatur kedua sumbu.|Drag the crop. Arrow keys adjust both axes too.',
    benefit:
      'Pembatas posisi mencegah potongan kosong di tepi foto.|Clamping prevents empty areas at the photo edges.',
    risk: 'Jangan menghitung koordinat dari layar penuh saat foto berada di panel.|Use the photo bounds instead of screen coordinates.',
    alternative: 'Sediakan penggeser horizontal dan vertikal.|Provide horizontal and vertical sliders.',
    result:
      'Bingkai berhenti di batas gambar walaupun kursor keluar.|The crop stops at the image bounds even when the pointer leaves.',
    aliases: 'crop window drag tracking clip',
    make: (t) => ({
      html: `<main class="stack"><div class="stage"><img src="valley.webp" alt="${t('Pemandangan danau', 'Lake landscape')}"><img src="valley.webp" alt=""></div><label>X <input type="range" value="50"></label><label>Y <input type="range" value="50"></label></main>`,
      css: `.stage{aspect-ratio:1.8;position:relative;touch-action:none;cursor:crosshair}img{width:100%;height:100%;position:absolute;object-fit:cover;pointer-events:none}img:first-child{filter:brightness(.43)}img+img{clip-path:inset(var(--y,25%) calc(60% - var(--x,30%)) calc(50% - var(--y,25%)) var(--x,30%))}label{display:flex;gap:.8rem;align-items:center}input{flex:1}`,
      assets: ['valley.webp'],
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
const stage = document.querySelector(".stage");
const [x,y]=all("input")
function paint(){
 stage.style.setProperty("--x",x.value*.6+"%")
 stage.style.setProperty("--y",y.value*.5+"%")
}
function track(e){
 const r=stage.getBoundingClientRect()
 x.value=((e.clientX-r.left)/r.width-.2)*100/.6
 y.value=((e.clientY-r.top)/r.height-.25)*200
 paint()
}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);track(e)}
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))track(e)}
x.oninput=y.oninput=paint`,
    }),
  }),
  // FX10
  study({
    id: 'e31a',
    component: 'image',
    topic: 'effects',
    trigger: 'hover',
    goal: 'explore',
    where: 'Daftar fotografer|Photographer directory',
    title: 'Warna kembali pada foto aktif|Selective Photo Wake',
    task: 'Sorot foto, tekan Tab atau buka keterangannya.|Hover a photo, use Tab or open its caption.',
    benefit:
      'Mengurangi warna di sekeliling objek membantu membandingkan dua fokus.|Muted surroundings help readers compare two focal points.',
    risk: 'Jangan memudarkan informasi yang hanya dibedakan oleh warna.|Keep essential color-coded information intact.',
    alternative: 'Tandai foto terpilih dengan garis tepi.|Outline the current image.',
    result:
      'Foto aktif berwarna dan label kedua foto tetap terbaca.|The active image regains color and both captions stay readable.',
    aliases: 'grayscale selective color hover photo focus',
    make: (t) => ({
      html: `<main><details class="stage" name="photo"><summary><img src="valley.webp" alt="">${t('Danau', 'Lake')}</summary><p>${t('Cahaya pagi', 'Morning light')}</p></details><details name="photo"><summary><img src="ridge.webp" alt="">${t('Bukit', 'Ridge')}</summary><p>${t('Cahaya senja', 'Dusk light')}</p></details></main>`,
      css: `main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}summary{cursor:pointer;min-height:44px}img{aspect-ratio:1;width:100%;object-fit:cover;filter:grayscale(1);transition:filter .32s;border-radius:.6rem;margin-bottom:.5rem}main:has(details:is(:focus-within,:hover)) details:not(:focus-within,:hover) img{filter:grayscale(1)}details:is([open],:focus-within,:hover) img{filter:none}p{font-size:.9rem}`,
      assets: ['valley.webp', 'ridge.webp'],
    }),
  }),
]
