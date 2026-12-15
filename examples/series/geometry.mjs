import { study } from './study.mjs'

export const geometry = [
  // SV07
  study({
    id: 't43a',
    component: 'path',
    topic: 'vector',
    trigger: 'press',
    goal: 'explain',
    where: 'Prakiraan harian|Daily forecast',
    title: 'Dari cerah menjadi berawan|Multi-Part Weather Symbol',
    task: 'Ubah prakiraan dan amati ukuran awan serta sinar.|Change the forecast and watch the cloud and rays.',
    benefit:
      'Beberapa bagian berubah bersama untuk menjelaskan keadaan baru.|Coordinated parts describe a change in conditions.',
    risk: 'Jangan memaksa pembaca menebak prakiraan dari simbol.|Do not rely on the symbol alone to convey the forecast.',
    alternative: 'Sertakan teks kondisi saat ini.|Include a written weather condition.',
    result:
      'Sinar ditarik masuk ketika kontur awan melebar dan menutupi matahari.|Rays retract as the cloud contour expands over the sun.',
    aliases: 'morphsvg weather icon cloud sun gsap',
    make: (t) => ({
      html: `<main class="stack"><svg viewBox="0 0 260 170" aria-hidden="true"><g id="rays" stroke="#b55b1c" stroke-width="6" stroke-linecap="round"><path d="M100 12V25M100 120V133M39 73H52M148 73H161M57 30L67 40M133 106L143 116M57 116L67 106M133 40L143 30"/></g><circle cx="100" cy="73" r="35" fill="#ffc051"/><path id="cloud" fill="white" stroke="#1b4979" stroke-width="4" d="M136 143C110 143 110 110 138 109C142 78 189 73 197 109C225 108 229 143 202 143Z"/></svg><strong role="status">${t('Cerah', 'Sunny')}</strong><button id="go">${t('Ubah prakiraan', 'Change forecast')}</button></main>`,
      css: `body{background:#dceeff}main{text-align:center;max-width:17rem}svg{width:100%}`,
      engine: 'gsap',
      plugins: ['MorphSVGPlugin'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
gsap.registerPlugin(MorphSVGPlugin)
const cloud=one("#cloud")
const small=cloud.getAttribute("d")
const large="M62 143C12 143 16 86 62 85C68 27 165 18 180 79C247 78 248 143 193 143Z"
let cloudy=false
go.onclick=()=>{
 cloudy=!cloudy
 const duration=reduce.matches?0:.64
 gsap.to(cloud,{morphSVG:cloudy?large:small,duration,overwrite:true})
 gsap.to("#rays",{scale:cloudy ? .48 : 1,svgOrigin:"100 73",duration,overwrite:true})
 statusLine.textContent=cloudy?"${t('Berawan', 'Cloudy')}":"${t('Cerah', 'Sunny')}"
}
reduce.onchange=()=>gsap.getTweensOf("#cloud,#rays").forEach(tween=>tween.progress(1))`,
    }),
  }),
  // SV08
  study({
    id: 't45a',
    component: 'path',
    topic: 'vector',
    trigger: 'drag',
    goal: 'explore',
    where: 'Diagram rute|Route diagram',
    title: 'Garis bertemu dari dua ujung|Dual-Ended Route Trace',
    task: 'Geser sampai penuh dan perhatikan titik temu jalur.|Slide to the end and watch where the traces meet.',
    benefit:
      'Gerak dari dua arah menunjukkan dua tim yang mendekat.|Two trace directions show two approaching teams.',
    risk: 'Perhitungan dari lebar gambar tidak mengikuti panjang kurva.|Image width cannot represent curved distance.',
    alternative:
      'Sediakan jalur utuh dengan titik temu tetap.|Provide a full route with a fixed meeting point.',
    result:
      'Pada nilai maksimum masing-masing sisi mencapai setengah panjang jalur tanpa celah.|At the maximum each trace covers half the path without a gap.',
    aliases: 'drawsvg gsap dual route path trim dua ujung',
    make: (t) => ({
      html: `<main class="panel stack"><svg viewBox="0 0 360 150" role="img" aria-label="${t('Jalur dua tim', 'Two-team route')}"><path id="road" d="M20 112C68 4 96 142 171 72S252 138 340 35" stroke="#bdcfe0"/><path id="left" stroke="#0e50b3"/><path id="right" stroke="#ba5016"/></svg><label for="trace">${t('Jarak gabungan', 'Combined distance')} · <output>68%</output></label><input id="trace" type="range" value="68" min="0" max="100"></main>`,
      css: `svg{width:100%;fill:none;stroke-width:12;stroke-linecap:round}input{width:100%;margin:0}`,
      engine: 'gsap',
      plugins: ['DrawSVGPlugin'],
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
gsap.registerPlugin(DrawSVGPlugin)
const slider=one("input")
all("#left,#right").forEach(path=>path.setAttribute("d",one("#road").getAttribute("d")))
function paint(){
 const half=slider.valueAsNumber/2
 gsap.set("#left",{drawSVG:"0% "+half+"%"})
 gsap.set("#right",{drawSVG:(100-half)+"% 100%"})
 one("output").textContent=slider.value+"%"
}
slider.oninput=paint
paint()`,
    }),
  }),
  // SV09
  study({
    id: 'b100a',
    component: 'path',
    topic: 'vector',
    trigger: 'drag',
    goal: 'explore',
    where: 'Editor simpul|Node editor',
    title: 'Dua simpul menyatu di jarak dekat|Joining Connector Beads',
    task: 'Kurangi jarak simpul lalu jauhkan kembali.|Bring the nodes together, then separate them.',
    benefit:
      'Jembatan yang mengecil menunjukkan batas antara dekat dan terpisah.|A narrowing bridge illustrates the proximity threshold.',
    risk: 'Kontur menyatu belum tentu berarti koneksi data permanen.|Touching outlines need not mean a lasting data connection.',
    alternative:
      'Tulis status sambungan di bawah diagram.|Write the connection state below the diagram.',
    result:
      'Jembatan lengkung muncul pada jarak kurang dari 110 unit dan menghilang saat melampauinya.|A curved bridge appears below 110 units and vanishes beyond the threshold.',
    aliases: 'metaballs gooey merge svg bezier',
    make: (t) => ({
      html: `<main class="panel stack"><svg viewBox="0 0 320 140" aria-hidden="true"><path/><circle cx="122" cy="70" r="28"/><circle cx="198" cy="70" r="28"/></svg><label for="gap">${t('Jarak pusat', 'Center distance')} · <output></output></label><input type="range" id="gap" min="0" max="230" value="76"></main>`,
      css: `svg{width:100%;fill:#154abc}input{width:100%;margin:0}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const gap=one("input")
function merge(){
 const distance=gap.valueAsNumber
 const a=160-distance/2,b=160+distance/2
 const neck=Math.min(28,Math.max(0,(110-distance)*.38))
 const y=70-neck
 all("circle").forEach((node,i)=>node.setAttribute("cx",i?b:a))
 const join=one("path")
 join.setAttribute("d",neck===0?"":"M"+a+" 46 C160 "+y+" 160 "+y+" "+b+" 46V94 C160 "+(140-y)+" 160 "+(140-y)+" "+a+" 94Z")
 one("output").textContent=distance+(neck?" · ${t('Tersambung', 'Joined')}":" · ${t('Terpisah', 'Apart')}")
}
gap.oninput=merge
merge()`,
    }),
  }),
  // SV10
  study({
    id: 't49a',
    component: 'path',
    topic: 'vector',
    trigger: 'press',
    goal: 'navigate',
    where: 'Penentu arah|Bearing indicator',
    title: 'Dua penanda dengan pusat kompas sama|Shared Compass Pivot',
    task: 'Putar arah seperempat putaran setiap kali.|Advance the bearing by one quarter turn.',
    benefit:
      'Pusat koordinat bersama menjaga jarum dan takik tetap sejajar.|A shared origin keeps the needle aligned with the outer notch.',
    risk: 'Pusat kotak masing-masing objek akan menghasilkan putaran berbeda.|Each shape’s local center would produce a different rotation.',
    alternative: 'Tampilkan sudut dalam teks.|Show the bearing numerically.',
    result:
      'Jarum dan penanda luar tetap berada pada arah yang sama setelah empat putaran.|The needle and rim mark stay aligned through four turns.',
    aliases: 'svgOrigin pivot gsap compass',
    make: (t) => ({
      html: `<main class="panel stack"><svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="88" fill="#e8f1fa" stroke="#466482" stroke-width="2"/><path id="arrow" d="M110 42 126 114 110 105 94 114Z" fill="#103c98"/><path id="notch" d="M102 12H118L110 28Z" fill="#ae4017"/><circle cx="110" cy="110" r="8" fill="#162341"/></svg><output>0°</output><button id="go">${t('Putar', 'Rotate')} 90°</button></main>`,
      css: `main{max-width:19rem;text-align:center}svg{width:min(100%,12rem);margin:auto}output{font-size:1.3rem;font-weight:650}`,
      engine: 'gsap',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
let angle=0
go.onclick=()=>{
 angle+=90
 gsap.to("#arrow,#notch",{svgOrigin:"110 110",rotation:angle,duration:reduce.matches?0:.55,overwrite:true,ease:"power2.inOut"})
 one("output").textContent=(angle%360)+"°"
}
reduce.onchange=()=>gsap.getTweensOf("#arrow,#notch").forEach(tween=>tween.progress(1))`,
    }),
  }),
]
