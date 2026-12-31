import { study } from './study.mjs'

export const printAndLight = [
  // FX26
  study({
    id: 'b103a',
    component: 'path',
    topic: 'effects',
    trigger: 'drag',
    goal: 'compare',
    where: 'Pola jahit|Sewing pattern',
    title: 'Jarak tetap pada dua jalur jahit|Seam Allowance Trace',
    task: 'Geser jarak untuk mengikuti garis potong dan garis jahit secara bersamaan.|Slide the distance to trace the cutting line and seam together.',
    benefit:
      'Jarak absolut memperlihatkan mengapa jalur dalam selesai lebih cepat.|Absolute distance shows why the inner path finishes first.',
    risk: 'Menyamakan persentase dapat menyamarkan perbedaan panjang.|Equal percentages can conceal a length difference.',
    alternative:
      'Tampilkan panjang setiap jalur dalam satuan yang sama.|Show each path length in the same units.',
    result:
      'Kedua garis bergerak sejauh nilai yang dipilih. Jalur pendek berhenti di ujung lebih awal.|Both strokes travel the chosen distance. The shorter path reaches its end first.',
    aliases: 'svg path length drawing seam allowance trim stroke jahit',
    make: (t) => ({
      html: `<main class="panel stack"><svg viewBox="0 0 340 221" role="img" aria-label="${t('Garis potong luar dan garis jahit dalam', 'Cutting line outside and sewing line inside')}"><defs><path id="outer" d="M53 173V63Q54 21 95 21H253Q288 22 288 61V179L171 205Z"/><path id="inner" d="M68 161V63Q68 36 95 36H253Q273 36 273 61V167L171 190Z"/></defs><g stroke="#c4cbce" stroke-dasharray="3 5"><use href="#outer"/><use href="#inner"/></g><g id="trace"><use href="#outer" stroke="#93421f"/><use href="#inner" stroke="#135796"/></g><circle fill="#93421f" r="5"/><circle fill="#135796" r="5"/></svg><label for="distance">${t('Jarak tempuh', 'Travel distance')}</label><input type="range" id="distance"><output></output></main>`,
      css: `svg{width:100%;background:var(--canvas);border-radius:.65rem}g{fill:none;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}input{width:100%;margin:0}output{font-variant-numeric:tabular-nums}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const distance=one("input"),paths=all("path"),inks=all("#trace use"),points=all("circle")
const lengths=paths.map(p=>p.getTotalLength())
distance.max=Math.ceil(Math.max(...lengths))
distance.value=Math.round(lengths[1]*.71)
inks.forEach((ink,i)=>ink.style.strokeDasharray=lengths[i])
function plot(){
 const values=paths.map((p,i)=>{
  const travel=Math.min(lengths[i],distance.valueAsNumber)
  inks[i].style.strokeDashoffset=lengths[i]-travel
  const point=p.getPointAtLength(travel)
  points[i].setAttribute("cx",point.x)
  points[i].setAttribute("cy",point.y)
  return Math.round(travel)
 })
 one("output").textContent="${t('Potong', 'Cut')} "+values[0]+" · ${t('Jahit', 'Sew')} "+values[1]
}
distance.oninput=plot
plot()`,
    }),
  }),
  // FX27
  study({
    id: 'b106a',
    component: 'path',
    topic: 'effects',
    trigger: 'scroll',
    goal: 'explain',
    where: 'Riwayat karya|Project chronology',
    title: 'Pita melintas depan dan belakang|Ribbon Front Back Swap',
    task: 'Gulir perlahan dan perhatikan pita yang bergantian melintasi tiang.|Scroll slowly and watch the ribbon alternate around the post.',
    benefit:
      'Tumpukan jalur menyampaikan kedalaman tanpa mesin tiga dimensi.|Layered paths imply depth without a 3D runtime.',
    risk: 'Menyembunyikan penjelasan di balik kedalaman bisa mengganggu urutan baca.|Burying captions behind depth effects can disrupt reading order.',
    alternative: 'Biarkan label terlihat sepanjang lintasan.|Keep labels visible along the entire path.',
    result:
      'Pita depan menutup tiang dan pita belakang tertutup tiang. Menggulir balik membalik jejak.|The front band covers the post and the rear band passes behind. Reverse scrolling retraces it.',
    aliases: 'GSAP ScrollTrigger ribbon depth scroll svg pita gulir',
    make: (t) => ({
      html: `<main><div class="stage"><h1>${t('Lini waktu studio', 'Studio timeline')}</h1><svg viewBox="0 0 300 330" role="img" aria-label="${t('Pita melingkari tiang dari atas ke bawah', 'A ribbon wrapping a post from top to bottom')}"><g class="back"><path data-order="1" d="M239 87C282 133 18 101 61 158"/><path data-order="3" d="M239 224C280 267 20 260 61 306"/></g><rect x="122" y="9" width="56" height="312" rx="26" fill="#c1d7eb"/><rect x="135" y="15" width="8" height="295" rx="4" fill="#dcefff"/><g class="front"><path data-order="0" d="M61 18C16 72 282 40 239 87"/><path data-order="2" d="M61 158C20 203 280 180 239 224"/></g><text x="7" y="24">2024</text><text x="7" y="163">2025</text><text x="7" y="311">2026</text></svg></div></main>`,
      css: `body{display:block}main{height:265svh;margin-block:0}.stage{position:sticky;top:0;height:100svh;display:grid;place-items:center;align-content:center;gap:.6rem;padding:1rem 0}svg{height:min(73svh,23rem);width:100%}path{stroke-width:26;fill:none;stroke-linecap:round}.back{stroke:var(--stage)}.front{stroke:var(--line)}h1{font-size:1.35rem;margin:0}text{font:600 14px var(--display);fill:var(--ink)}`,
      engine: 'gsap',
      plugins: ['ScrollTrigger'],
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
gsap.registerPlugin(ScrollTrigger)
const media=gsap.matchMedia()
const segments=all("path").sort((a,b)=>a.dataset.order-b.dataset.order)
media.add("(prefers-reduced-motion:no-preference)",()=>{
 const timeline=gsap.timeline({scrollTrigger:{trigger:"main",start:"top top",end:"bottom bottom",scrub:true}})
 for(const [i,line] of segments.entries()){
  const length=line.getTotalLength()
  gsap.set(line,{strokeDasharray:length,strokeDashoffset:i===0?length*.34:length})
  timeline.to(line,{strokeDashoffset:0,duration:i===0?.34:1,ease:"none"})
 }
})
window.onpagehide=()=>media.revert()`,
    }),
  }),
  // FX28
  study({
    id: 'b57a',
    component: 'image',
    topic: 'effects',
    trigger: 'press',
    goal: 'explore',
    where: 'Presentasi foto|Photo presentation',
    title: 'Buka gambar dari titik sentuh|Ripple Origin Reveal',
    task: 'Ketuk dekat tepi foto atau tekan Enter untuk memulai dari tengah.|Tap near an edge or press Enter to start from the center.',
    benefit:
      'Asal sentuhan membuat perpindahan terasa terkait dengan aksi pengguna.|The touch origin ties the transition to the user’s action.',
    risk: 'Animasi lingkaran yang terlalu besar bisa mengganggu orientasi.|A large expanding circle may be disorienting.',
    alternative:
      'Ganti gambar seketika dalam mode minim gerak.|Swap images instantly with reduced motion.',
    result:
      'Lingkaran mencapai sudut terjauh tanpa melewati bingkai. Gambar baru bertahan sampai ketukan berikutnya.|The circle reaches the farthest corner without leaving the frame. The new image stays until the next tap.',
    aliases: 'ripple reveal origin image tap radial click gelombang sentuh',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-label="${t('Buka gambar berikutnya', 'Reveal next image')}"><img src="ridge.webp" alt=""><img src="valley.webp" alt="" hidden></button><p role="status">${t('Bukit', 'Ridge')} · 1 / 2</p></main>`,
      css: `button{display:grid;padding:0;border-radius:1rem;overflow:hidden;cursor:crosshair;isolation:isolate}button:enabled:hover{filter:none}img{grid-area:1/1;width:100%;aspect-ratio:1.75;object-fit:cover;pointer-events:none}p{text-align:center}`,
      assets: ['ridge.webp', 'valley.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const images=all("img")
let active=0,wave
go.onclick=e=>{
 wave?.finish()
 const rect=go.getBoundingClientRect()
 const x=e.detail?e.clientX-rect.left:rect.width/2,y=e.detail?e.clientY-rect.top:rect.height/2
 const radius=Math.ceil(Math.hypot(Math.max(x,rect.width-x),Math.max(y,rect.height-y)))
 const old=images[active]
 active=1-active
 const next=images[active]
 old.style.zIndex=0
 next.hidden=false
 next.style.zIndex=1
 statusLine.textContent=active?"${t('Danau', 'Lake')} · 2 / 2":"${t('Bukit', 'Ridge')} · 1 / 2"
 if(reduce.matches){old.hidden=true;return}
 const center=" at "+x+"px "+y+"px)"
 const run=next.animate({clipPath:["circle(0px"+center,"circle("+radius+"px"+center]},{duration:510,easing:"cubic-bezier(.24,.8,.35,1)"})
 wave=run
 run.onfinish=()=>{if(wave===run){old.hidden=true;wave=null}}
}
reduce.onchange=()=>wave?.finish()`,
    }),
  }),
  // FX29
  study({
    id: 'e46b',
    component: 'image',
    topic: 'effects',
    trigger: 'drag',
    goal: 'compare',
    where: 'Arsip sejarah|Historical archive',
    title: 'Selaraskan dua lapis arsip|Shadow Alignment Blend',
    task: 'Geser ilustrasi lama hingga penanda cocok. Temukan perubahan di dekat perlintasan.|Slide the earlier illustration until the marks agree. Find the changes near the crossing.',
    benefit:
      'Menjajarkan titik tetap membantu membedakan perubahan isi dari salah posisi.|Aligning landmarks distinguishes scene changes from a positioning error.',
    risk: 'Perbedaan perspektif tidak bisa diperbaiki hanya dengan menggeser gambar.|Translation alone cannot correct a perspective change.',
    alternative:
      'Bandingkan kedua versi berdampingan jika sudut pandang berbeda.|Compare side by side when viewpoints differ.',
    result:
      'Tepi ganda menyatu saat penanda bertemu. Trem baru dan perubahan taman tetap tampak.|Double edges merge when the markers meet. The new tram and changed garden remain visible.',
    aliases: 'alignment ghost blend archive overlay arsip dua lapis',
    make: (t) => ({
      html: `<main class="stack"><div class="stage"><img src="district.webp" alt="${t('Distrik ilustrasi dengan trem', 'Illustrated district with a tram')}"><img src="district-past.webp" alt="${t('Versi awal dengan taman tanpa trem', 'Earlier version with a garden and no tram')}"><i aria-hidden="true"></i><b aria-hidden="true"></b></div><label for="shift">${t('Geser lapisan lama', 'Shift older layer')} · <output></output></label><input type="range" id="shift" min="-42" max="42" value="18"></main>`,
      css: `.stage{display:grid;position:relative;overflow:hidden;border-radius:.75rem;isolation:isolate}img{grid-area:1/1;width:100%;aspect-ratio:88/50}img+img{opacity:.55;mix-blend-mode:luminosity;translate:var(--x,18px) 0}i,b{position:absolute;top:53%;left:46%;width:24px;height:24px;translate:-50% -50%;border:2px solid white;border-radius:50%;box-shadow:0 0 0 2px var(--ink)}b{transform:translateX(var(--x,18px));border-radius:0;border-color:var(--paper)}input{margin:0;width:100%}`,
      assets: ['district.webp', 'district-past.webp'],
      js: `const one = selector => document.querySelector(selector);
const stage = document.querySelector(".stage");
const slider=one("input")
function align(){
 stage.style.setProperty("--x",slider.value+"px")
 one("output").textContent=slider.valueAsNumber?slider.value+" px":"${t('Selaras', 'Aligned')}"
}
slider.oninput=align
align()`,
    }),
  }),
  // FX30
  study({
    id: 'b43a',
    component: 'image',
    topic: 'effects',
    trigger: 'input',
    goal: 'explore',
    where: 'Studio pencahayaan|Lighting studio',
    title: 'Kontur cahaya bertahap|Luminance Contour Reveal',
    task: 'Geser ambang untuk membuka bagian paling terang, lalu balik arahnya.|Move the threshold to reveal the brightest regions, then invert the order.',
    benefit:
      'Urutan luminans memperlihatkan struktur terang dan gelap tanpa mengubah komposisi.|Luminance order reveals the tonal structure without moving the composition.',
    risk: 'Efek ambang dapat menghilangkan informasi penting di area gelap.|Thresholds may hide important detail in shadows.',
    alternative:
      'Tawarkan gambar utuh pada ujung penggeser.|Provide the full image at the end of the range.',
    result:
      'Batas yang sama mengikuti kontur bola dari titik terang atau dari bayangan.|The same threshold follows the sphere’s contours from the highlight or shadow.',
    aliases: 'luma wipe luminance threshold lighting contour reveal cahaya',
    make: (t) => ({
      html: `<main class="stack"><canvas role="img" width="400" height="238" aria-label="${t('Bola dan bayangan dengan sorotan samping', 'Sphere and shadow lit from one side')}"></canvas><label for="level">${t('Bagian terbuka', 'Reveal level')} · <output></output></label><input id="level" type="range" value="64"><label class="row"><input id="invert" type="checkbox">${t('Bayangan lebih dulu', 'Shadows first')}</label></main>`,
      css: `canvas{display:block;width:100%;background:var(--canvas) var(--texture) center/100% 100% no-repeat;border-radius:var(--radius)}input[type=range]{width:100%;margin:0}input[type=checkbox]{width:1.25rem;margin:0}`,
      js: `const one = selector => document.querySelector(selector);
const canvas=one("canvas"),ctx=canvas.getContext("2d")
const field=one("#level"),invert=one("#invert")
const bg=ctx.createLinearGradient(0,0,400,190)
bg.addColorStop(0,"#e3d2b1");bg.addColorStop(1,"#534053")
ctx.fillStyle=bg;ctx.fillRect(0,0,400,238)
ctx.fillStyle="#1b21344d"
ctx.beginPath();ctx.ellipse(249,190,120,23,0,0,Math.PI*2);ctx.fill()
const glow=ctx.createRadialGradient(143,58,0,180,116,91)
glow.addColorStop(0,"#fff7c5");glow.addColorStop(.3,"#f8b767");glow.addColorStop(.81,"#b5412f");glow.addColorStop(1,"#513449")
ctx.fillStyle=glow
ctx.beginPath();ctx.arc(180,116,91,0,Math.PI*2);ctx.fill()
const original=ctx.getImageData(0,0,400,238),data=original.data
const values=Uint8Array.from({length:data.length/4},(_,i)=>.2126*data[i*4]+.7152*data[i*4+1]+.0722*data[i*4+2])
function reveal(){
 const ratio=field.valueAsNumber/100
 for(let i=0;i<values.length;i++){
  const value=invert.checked?values[i]:255-values[i]
  data[4*i+3]=ratio===1?255:ratio===0?0:Math.max(0,Math.min(255,(ratio*255-value)*16))
 }
 ctx.putImageData(original,0,0)
 one("output").textContent=field.value+"%"
}
field.oninput=invert.onchange=reveal
reveal()`,
    }),
  }),
]
