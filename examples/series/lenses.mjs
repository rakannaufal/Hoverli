import { study } from './study.mjs'

export const lenses = [
  // FX11
  study({
    id: 'e38a',
    component: 'image',
    topic: 'effects',
    trigger: 'input',
    goal: 'explore',
    where: 'Pratinjau cetak|Print proof',
    title: 'Titik raster mengikuti intensitas|Halftone Dot Growth',
    task: 'Atur kerapatan tinta dan bandingkan bidang gelap dengan terang.|Adjust ink density and compare dark and light regions.',
    benefit:
      'Perubahan ukuran titik memperlihatkan prinsip cetak raster.|Changing dot area demonstrates halftone printing.',
    risk: 'Pola terlalu kecil dapat memunculkan moiré.|Tight patterns can create moiré.',
    alternative: 'Tampilkan sampel besar pada skala tetap.|Offer a large sample at a fixed scale.',
    result:
      'Titik gelap tumbuh lebih besar daripada titik di bagian terang.|Darker samples grow larger dots than light areas.',
    aliases: 'halftone raster dots svg print',
    make: (t) => ({
      html: `<main class="panel stack"><svg viewBox="0 0 320 176" role="img" aria-label="${t('Pola gelombang dari titik raster', 'Wave made of halftone dots')}"></svg><label for="level">${t('Intensitas tinta', 'Ink intensity')} · <output></output></label><input type="range" id="level" min="10" max="100" value="80"></main>`,
      css: `svg{width:100%;background:var(--canvas);fill:var(--ink);border-radius:.35rem}input{width:100%;margin:0}`,
      js: `const one = selector => document.querySelector(selector);
const graphic=one("svg"),field=one("input")
const dots=Array.from({length:20*11},(_,i)=>{
 const x=i%20,y=Math.floor(i/20)
 const density=.12+.88*Math.exp(-((y-5-Math.sin(x*.34)*3)**2)/7)
 const node=document.createElementNS(graphic.namespaceURI,"circle")
 node.setAttribute("cx",8+x*16)
 node.setAttribute("cy",8+y*16)
 graphic.append(node)
 return {node,density}
})
function ink(){
 const value=field.valueAsNumber/100
 dots.forEach(({node,density})=>node.setAttribute("r",Math.sqrt(value*density)*7.8))
 one("output").textContent=field.value+"%"
}
field.oninput=ink
ink()`,
    }),
  }),
  // FX12
  study({
    id: 'e45a',
    component: 'image',
    topic: 'effects',
    trigger: 'drag',
    goal: 'explore',
    where: 'Peraga optik|Optics demonstration',
    title: 'Pemisahan kanal di dalam lensa|Channel Offset Lens',
    task: 'Seret lensa lalu lepaskan. Coba panah pada penggeser.|Drag the lens and release. Try arrow keys on the slider.',
    benefit:
      'Distorsi lokal membandingkan area normal dan area terpisah.|Local distortion contrasts separated channels with an unaffected area.',
    risk: 'Jangan menggeser semua teks pada halaman.|Keep the rest of the page steady.',
    alternative: 'Sediakan posisi lensa tetap.|Provide a static lens position.',
    result:
      'Bayangan warna hanya terlihat di dalam lingkaran dan merapat kembali saat dilepas.|Color fringes appear inside the circle and recombine on release.',
    aliases: 'rgb split chromatic aberration lens',
    make: (t) => ({
      html: `<main class="panel stack"><div class="stage" aria-hidden="true"><strong>BIAS</strong><div class="lens"><b>BIAS</b><b>BIAS</b></div></div><label for="lens">${t('Posisi lensa', 'Lens position')}</label><input id="lens" type="range" value="50"></main>`,
      css: `.stage{position:relative;background:var(--canvas);isolation:isolate;display:grid;place-items:center;min-height:10rem;font:800 clamp(2.25rem,13vw,4.9rem) var(--display);touch-action:none;cursor:ew-resize}strong,b{font-weight:900;color:var(--ink)}.lens{position:absolute;inset:0;clip-path:circle(3.5rem at var(--pos,50%) 50%);background:var(--line);display:grid;place-items:center;isolation:isolate}b{grid-area:1/1;color:var(--ink);mix-blend-mode:multiply;transition:translate .19s}b+b{color:var(--ink)}.split b{translate:-.055em 0}.split b+b{translate:.055em 0}input{width:100%;margin:0}`,
      js: `const one = selector => document.querySelector(selector);
const stage = document.querySelector(".stage");
const field=one("input")
function split(){
 stage.style.setProperty("--pos",field.value+"%")
 stage.classList.add("split")
}
function settle(){stage.classList.remove("split")}
function move(e){
 field.value=(e.clientX-stage.getBoundingClientRect().left)/stage.clientWidth*100
 split()
}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);move(e)}
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))move(e)}
stage.onpointerup=stage.onpointercancel=field.onkeyup=field.onpointerup=field.onblur=settle
field.oninput=split`,
    }),
  }),
  // FX13
  study({
    id: 'e46a',
    component: 'image',
    topic: 'effects',
    trigger: 'input',
    goal: 'compare',
    where: 'Editor kolase|Collage editor',
    title: 'Dua lanskap dalam satu siluet|Double Exposure Balance',
    task: 'Geser campuran antara danau dan bukit.|Adjust the balance between lake and ridge.',
    benefit:
      'Masker tetap memisahkan perubahan campuran dari perubahan komposisi.|A fixed mask isolates blending from changes to composition.',
    risk: 'Detail gelap mudah hilang jika dua gambar menumpuk penuh.|Dark detail can disappear when both layers are opaque.',
    alternative: 'Bandingkan gambar dengan opasitas biasa.|Use a plain opacity crossfade.',
    result:
      'Hanya bobot lanskap yang berubah. Lingkar luar tidak berpindah.|Only the landscape balance changes. The outer circle stays put.',
    aliases: 'double exposure blend photo collage',
    make: (t) => ({
      html: `<main class="panel stack"><figure><img src="valley.webp" alt="${t('Danau', 'Lake')}"><img src="ridge.webp" alt="${t('Bukit', 'Ridge')}"></figure><label for="blend">${t('Intensitas bukit', 'Ridge intensity')} · <output>50%</output></label><input id="blend" type="range" value="50"></main>`,
      css: `figure{width:min(100%,15rem);margin:auto;isolation:isolate;position:relative;aspect-ratio:1;clip-path:circle(49%);background:var(--canvas) var(--texture) center/100% 100% no-repeat}img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}img+img{mix-blend-mode:screen;opacity:.5}input{width:100%;margin:0}`,
      assets: ['ridge.webp', 'valley.webp'],
      js: `const one = selector => document.querySelector(selector);
const field=one("input")
field.oninput=()=>{
 one("img+img").style.opacity=field.valueAsNumber/100
 one("img").style.opacity=1-field.valueAsNumber/145
 one("output").textContent=field.value+"%"
}
field.oninput()`,
    }),
  }),
  // FX14
  study({
    id: 'e53a',
    component: 'image',
    topic: 'effects',
    trigger: 'drag',
    goal: 'explore',
    where: 'Pratinjau tekstil|Textile mockup',
    title: 'Motif mengikuti lipatan kain|Fabric Displacement',
    task: 'Geser posisi cetak dan amati lengkungan garis pada kain.|Shift the print and watch lines bend around the folds.',
    benefit:
      'Medan perpindahan tetap membuat motif mengikuti lipatan yang sama.|A fixed displacement field keeps the print fitted to the same folds.',
    risk: 'Distorsi acak berulang tampak seperti gangguan tekstur.|Regenerating the distortion can make fabric look noisy.',
    alternative: 'Gunakan bayangan lipatan tanpa distorsi.|Use fold shadows alone.',
    result:
      'Pola berpindah sementara lekuk kain tetap berada di tempat semula.|The print moves while the folds remain stationary.',
    aliases: 'fabric displacement svg textile mockup',
    make: (t) => ({
      html: `<main class="stack"><svg role="img" aria-label="${t('Kain bermotif garis', 'Striped fabric')}" viewBox="0 0 360 208"><defs><pattern id="print" width="45" height="42" patternUnits="userSpaceOnUse"><rect width="45" height="42" fill="#f4c779"/><path d="M-4 22Q11 0 22 20T49 20" fill="none" stroke="#214453" stroke-width="8"/></pattern><filter id="fold"><feTurbulence type="fractalNoise" baseFrequency=".018 .003" numOctaves="2" result="cloth"/><feDisplacementMap in="SourceGraphic" in2="cloth" scale="58" xChannelSelector="R" yChannelSelector="G"/></filter><linearGradient id="light" x2="33%" spreadMethod="reflect"><stop stop-color="#192837" stop-opacity=".44"/><stop offset="1" stop-color="#fff5ce" stop-opacity=".14"/></linearGradient></defs><rect x="-35" y="-35" width="430" height="280" fill="url(#print)" filter="url(#fold)"/><rect width="360" height="208" fill="url(#light)"/></svg><label for="offset">${t('Geser pola', 'Move pattern')}</label><input type="range" id="offset" value="0"></main>`,
      css: `svg{width:100%;border-radius:.7rem;overflow:hidden}input{width:100%;margin:0}`,
      js: `const one = selector => document.querySelector(selector);
one("input").oninput=e=>one("pattern").setAttribute("patternTransform","translate("+e.target.value+" 0)")`,
    }),
  }),
  // FX15
  study({
    id: 'e55a',
    component: 'image',
    topic: 'effects',
    trigger: 'drag',
    goal: 'explore',
    where: 'Pembuat motif|Pattern maker',
    title: 'Cermin berputar di pusat pola|Kaleidoscope Rotation',
    task: 'Geser sudut untuk membandingkan sambungan tiap bagian.|Scrub the angle to inspect joins between mirrored slices.',
    benefit:
      'Potongan bercermin membuat pola simetris dari satu ilustrasi.|Mirrored sectors turn one illustration into a symmetric motif.',
    risk: 'Terlalu banyak potongan memberi detail yang sulit dibaca.|Excessive slices crowd the center.',
    alternative:
      'Batasi jumlah sektor dan tampilkan nilai sudut.|Limit the sector count and show the angle.',
    result:
      'Dua belas sektor berputar berpasangan di pusat yang sama.|Twelve sectors turn in mirrored pairs around one center.',
    aliases: 'kaleidoscope canvas mirror angle',
    make: (t) => ({
      html: `<main class="panel stack"><img hidden alt="" src="valley.webp"><canvas width="420" height="420" role="img" aria-label="${t('Kaleidoskop dua belas bagian', 'Twelve-slice kaleidoscope')}"></canvas><label for="angle">${t('Sudut', 'Angle')} · <output>0°</output></label><input type="range" id="angle" min="0" max="180" value="0"></main>`,
      css: `canvas{width:min(100%,16rem);margin:auto;border-radius:50%;background:var(--canvas)}input{width:100%;margin:0}`,
      assets: ['valley.webp'],
      js: `const one = selector => document.querySelector(selector);
const ctx=one("canvas").getContext("2d"),field=one("input"),source=one("img")
function render(){
 ctx.clearRect(0,0,420,420)
 for(let i=0;i<12;i++){
   ctx.save()
   ctx.translate(210,210)
   ctx.rotate(Math.PI/6*(i+i%2))
   ctx.scale(1,i%2?-1:1)
   ctx.beginPath()
   ctx.moveTo(0,0)
   ctx.arc(0,0,211,-.003,Math.PI/6+.003)
   ctx.clip()
   ctx.rotate(field.valueAsNumber*Math.PI/180)
   ctx.drawImage(source,-360,-220,720,440)
   ctx.restore()
 }
 one("output").textContent=field.value+"°"
}
field.oninput=render
window.addEventListener("load",render)`,
    }),
  }),
]
