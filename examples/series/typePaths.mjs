import { study } from './study.mjs'

export const typePaths = [
  // TX15
  study({
    id: 'd16a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'explain',
    where: 'Judul layanan|Service headline',
    title: 'Lebar frasa mengikuti isinya|Phrase Slot Resizing',
    task: 'Ganti satu kata dengan frasa panjang.|Replace a word with a longer phrase.',
    benefit:
      'Lebar terukur menggeser akhir kalimat mengikuti panjang frasa.|A measured slot lets the sentence ending follow the new phrase.',
    risk: 'Hindari memotong frasa pada dua baris.|Avoid clipping phrases that wrap.',
    alternative:
      'Biarkan teks membungkus normal bila ruang terbatas.|Use normal wrapping in tight spaces.',
    result:
      'Kata terakhir berpindah sesuai lebar teks baru.|The final word moves by the change in text width.',
    aliases: 'phrase slot width motion text',
    make: (t) => ({
      html: `<main class="stack"><h1 aria-live="polite">${t('Temukan', 'Find')} <span>${t('warna', 'color')}</span> ${t('baru.', 'today.')}</h1><button id="go">${t('Ganti frasa', 'Change phrase')}</button></main>`,
      css: `body{background:#f8f1df}h1{font:clamp(1.5rem,6vw,2.15rem)/1.5 Georgia,serif}span{color:#155247;display:inline-block;max-width:100%;overflow:clip;white-space:nowrap;vertical-align:bottom;font-style:italic}button{justify-self:start}`,
      engine: 'motion',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const phrase=one("span")
let long=false,motion
go.onclick=()=>{
 motion?.stop()
 const width=phrase.offsetWidth
 phrase.style.width=""
 long=!long
 phrase.textContent=long?"${t('gaya huruf', 'a typeface')}":"${t('warna', 'color')}"
 const next=phrase.offsetWidth
 if(reduce.matches)return
 motion=Motion.animate(phrase,{width:[width+"px",next+"px"]},{duration:.37,ease:"easeInOut",onComplete:()=>phrase.style.width=""})
}
window.onresize=reduce.onchange=()=>{motion?.stop();phrase.style.width=""}`,
    }),
  }),
  // TX16
  study({
    id: 'd21a',
    component: 'text',
    topic: 'type',
    trigger: 'drag',
    goal: 'explore',
    where: 'Peta perjalanan|Travel map',
    title: 'Kalimat menyusuri jalur peta|Path Text Scrubber',
    task: 'Geser posisi tulisan di sepanjang sungai.|Scrub the label along the river.',
    benefit:
      'Titik awal teks dapat bergerak tanpa memutar seluruh peta.|The label travels without rotating the entire map.',
    risk: 'Jalur yang pendek dapat memotong huruf terakhir.|A short path can cut off the last letter.',
    alternative: 'Tampilkan nama jalur dalam legenda.|Repeat the route name in a legend.',
    result:
      'Kalimat mengikuti kurva dengan sisa ruang di kedua ujung.|The phrase follows the curve with space at both ends.',
    aliases: 'motionpath gsap textpath scrub',
    make: (t) => ({
      html: `<main class="panel stack"><svg viewBox="0 0 420 215" aria-label="${t('Jalur Sungai Biru', 'Blue River route')}" role="img"><path id="river" d="M15 155C112 -30 191 259 290 127Q352 40 408 92" fill="none" stroke="#a3d6ec" stroke-width="13"/><text dy="-14"><textPath href="#river" startOffset="36%">${t('Sungai Biru', 'Blue River')}</textPath></text><circle r="7" fill="#154ab0"/></svg><label for="position">${t('Posisi label', 'Label position')}</label><input id="position" type="range" value="50"></main>`,
      css: `svg{width:100%;font:italic 21px Georgia,serif;fill:#103961}input{width:100%;margin:0}`,
      engine: 'gsap',
      plugins: ['MotionPathPlugin'],
      js: `const one = selector => document.querySelector(selector);
gsap.registerPlugin(MotionPathPlugin)
const field=one("input")
const marker=gsap.to("circle",{motionPath:{path:"#river",align:"#river",alignOrigin:[.5,.5]},ease:"none",paused:true})
function place(){
 const remaining=one("#river").getTotalLength()-one("text").getComputedTextLength()-8
 const distance=4+field.valueAsNumber/100*Math.max(0,remaining)
 one("textPath").setAttribute("startOffset",distance)
 marker.progress(distance/one("#river").getTotalLength())
}
field.oninput=place
place()`,
    }),
  }),
  // TX17
  study({
    id: 'd22a',
    component: 'text',
    topic: 'type',
    trigger: 'drag',
    goal: 'navigate',
    where: 'Pemilih bulan|Month selector',
    title: 'Pemilih bulan melingkar|Rotating Dial Caption',
    task: 'Geser bulan sampai label yang diinginkan sejajar dengan penunjuk.|Slide until a month aligns with the pointer.',
    benefit:
      'Sudut tetap memberi jeda yang jelas antarbulan.|Equal angles create distinct stops between months.',
    risk: 'Tulisan terbalik sulit dibaca pada separuh bawah lingkaran.|Upside-down labels are hard to read near the bottom.',
    alternative: 'Cantumkan pilihan sebagai teks terpisah.|Show the selection in plain text.',
    result:
      'Setiap langkah memutar lingkaran 30 derajat. Bulan aktif terbaca di tengah.|Each step turns the wheel 30 degrees. The selected month remains centered.',
    aliases: 'rotating dial circle text month',
    make: (t) => ({
      html: `<main class="panel stack"><svg viewBox="0 0 260 260" aria-hidden="true"><defs><path id="circle" d="M130 130m-98 0a98 98 0 1 1 196 0a98 98 0 1 1-196 0"/></defs><circle cx="130" cy="130" r="85" fill="#e4eefc"/><g/><path d="m123 7 7 8 7-8Z" fill="#1546b1"/><text x="130" y="139" id="month"></text></svg><label for="choice">${t('Bulan', 'Month')} · <output></output></label><input type="range" id="choice" min="1" max="12" value="1"></main>`,
      css: `svg{width:min(100%,15rem);margin:auto;text-anchor:middle;font:bold 14px system-ui;fill:#1a3553}#month{font-size:1.5rem}g{transform-origin:130px 130px;transition:rotate .32s ease-out}input{width:100%;margin:0}`,
      js: `const one = selector => document.querySelector(selector);
const field=one("input")
const names=Array.from({length:12},(_,i)=>new Date(2025,i,1).toLocaleString(document.documentElement.lang,{month:"short"}))
one("g").innerHTML=names.map((label,i)=>'<text transform="rotate('+(i*30)+' 130 130)"><textPath href="#circle" startOffset="25%">'+label+'</textPath></text>').join("")
function select(){
 const index=field.valueAsNumber-1
 one("g").style.rotate=-30*index+"deg"
 one("#month").textContent=one("output").textContent=names[index]
 field.setAttribute("aria-valuetext",names[index])
}
field.oninput=select
select()`,
    }),
  }),
  // TX18
  study({
    id: 'd23a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'explore',
    where: 'Daftar sesi|Session list',
    title: 'Satu putaran pita agenda|Measured Ticker Loop',
    task: 'Jalankan pita sekali dan amati titik sambung.|Run one pass and watch the seam.',
    benefit:
      'Dua salinan identik menghindari celah pada batas putaran.|Matched copies prevent a gap at the wrap point.',
    risk: 'Pita yang bergerak terus membuat jam sulit dibaca.|Continuous movement makes session times difficult to read.',
    alternative: 'Biarkan daftar lengkap bisa dibaca saat diam.|Keep the full list readable at rest.',
    result:
      'Pita berhenti tepat pada frasa pertama dan daftar tetap terlihat.|The strip stops on the first phrase and the static agenda stays visible.',
    aliases: 'marquee ticker seamless text loop',
    make: (t) => ({
      html: `<main class="stack"><div aria-hidden="true"><section><b>09.00 · ${t('Foto', 'Photo')} / 11.00 · ${t('Film', 'Film')} / 14.00 · ${t('Cetak', 'Print')} /</b></section></div><ol><li>09.00 · ${t('Foto', 'Photo')}</li><li>11.00 · ${t('Film', 'Film')}</li><li>14.00 · ${t('Cetak', 'Print')}</li></ol><button id="go">${t('Jalankan pita', 'Run ticker')}</button></main>`,
      css: `main{overflow:hidden}div{background:#154541;color:white;overflow:hidden}section{display:flex;width:max-content}b{font:italic 1.65rem Georgia,serif;padding:.75rem .8rem .75rem 0;min-width:32rem}ol{margin:0;line-height:1.8}button{justify-self:start}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const strip=one("section")
strip.append(one("b").cloneNode(true))
go.onclick=()=>{
 strip.getAnimations().forEach(a=>a.cancel())
 if(!reduce.matches)strip.animate([{transform:"translateX(0)"},{transform:"translateX(-50%)"}],{duration:3400,easing:"linear"})
}`,
    }),
  }),
  // TX19
  study({
    id: 'd28a',
    component: 'text',
    topic: 'type',
    trigger: 'view',
    goal: 'explain',
    where: 'Sampul buku|Book cover',
    title: 'Tinta menyebar di dalam judul|Ink Spread Lettering',
    task: 'Perhatikan kontur yang semula kasar menjadi tajam.|Watch rough ink edges become crisp.',
    benefit:
      'Tepi organik memperkuat kesan cetak pada sampul buku.|Organic edges evoke a printed book cover.',
    risk: 'Distorsi yang bertahan lama menghambat pembacaan.|Prolonged distortion delays reading.',
    alternative: 'Pertahankan judul akhir tanpa filter.|Keep the final title unfiltered.',
    result:
      'Tinta menutup huruf LARIK. Semua tepi kembali tajam.|Ink fills LARIK. All edges become sharp.',
    aliases: 'ink spread distortion text svg',
    make: (t) => ({
      html: `<main class="stack"><svg viewBox="0 0 370 220" role="img" aria-label="Larik"><defs><filter id="soak"><feTurbulence baseFrequency=".044" numOctaves="3" result="fiber"/><feDisplacementMap in="SourceGraphic" in2="fiber" scale="0"/></filter></defs><text x="185" y="142" text-anchor="middle">LARIK</text></svg><button id="go">${t('Cetak lagi', 'Print again')}</button></main>`,
      css: `body{background:#ece5d8}svg{width:100%;background:#f8efd7;font:bold 84px Georgia,serif;fill:#632411}button{justify-self:center}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const title=one("text"),map=one("feDisplacementMap")
let ticket=0
setupPlayback(async()=>{
 const turn=++ticket
 if(reduce.matches)return
 title.setAttribute("filter","url(#soak)")
 const start=performance.now()
 await new Promise(resolve=>{
   function draw(now){
    if(turn!==ticket)return resolve()
    const t=reduce.matches?1:Math.min(1,Math.max(0,(now-start)/1300))
    map.setAttribute("scale",52*(1-t)**2)
    title.style.fillOpacity=String(.25+.75*t)
    if(t===1){title.removeAttribute("filter");resolve()}
    else requestAnimationFrame(draw)
   }
   requestAnimationFrame(draw)
 })
})`,
    }),
  }),
  // TX20
  study({
    id: 'd31a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'explore',
    where: 'Poster konser|Concert poster',
    title: 'Pergeseran pelat cetak|Misregistered Type',
    task: 'Pisahkan dua lapisan tulisan lalu sejajarkan kembali.|Offset the two plates, then register them again.',
    benefit:
      'Selisih posisi menjelaskan kesan cetak dua tinta.|Small offsets explain a two-ink print effect.',
    risk: 'Hindari kedipan atau gerak berulang pada lapisan kontras tinggi.|Avoid flashing or looping high contrast layers.',
    alternative: 'Gunakan satu bayangan statis.|Use one static shadow.',
    result:
      'Dua warna terpisah beberapa piksel dan kembali tepat ke posisi huruf.|The two colors split by a few pixels and realign with the type.',
    aliases: 'misprint rgb split chromatic misregistration',
    make: (t) => ({
      html: `<main><p>${t('Konser malam', 'Night concert')}</p><h1>RIUH</h1><button id="go" aria-pressed="false">${t('Geser tinta', 'Offset plates')}</button></main>`,
      css: `body{background:#ffeabd}main{text-align:center}h1{color:#23201f;font:900 clamp(3rem,18vw,7rem)/1.2 system-ui;letter-spacing:-.08em;transition:text-shadow .38s}h1.offset{text-shadow:-.065em .035em #e74721,.065em -.035em #1491ad}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
go.onclick=()=>go.setAttribute("aria-pressed",String(one("h1").classList.toggle("offset")))`,
    }),
  }),
]
