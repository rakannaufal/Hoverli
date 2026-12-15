import { study } from './study.mjs'

export const response = [
  // TX02
  study({
    id: 'd19a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'feedback',
    where: 'Papan keberangkatan|Departures board',
    title: 'Digit gerbang yang melipat|Split-Flap Gate Change',
    task: 'Ganti gerbang dari B12 ke B13 beberapa kali.|Switch between gates B12 and B13 several times.',
    benefit:
      'Gerak pada satu digit membantu penumpang menemukan koreksi di papan yang padat.|A single moving digit pinpoints a correction on a busy board.',
    risk: 'Angka bergerak terlalu cepat bisa terbaca sebagai nomor yang salah.|Rapid changes can make passengers misread the number.',
    alternative:
      'Sorot gerbang baru dengan warna kontras dan label terbaru.|Mark the new gate with a high contrast update label.',
    result:
      'Hanya digit terakhir melipat. Nomor penerbangan, B dan 1 tidak bergerak.|Only the last digit folds. The flight number, B and 1 stay still.',
    aliases: 'papan angka bolak balik flip digit flap airport',
    make: (t) => ({
      html: `<main class="stack"><section><header>${t('Gerbang', 'Gate')} · RA 207</header><div role="status"><b>B</b><b>1</b><b id="digit">2</b></div></section><button id="go">${t('Ganti gerbang', 'Change gate')}</button></main>`,
      css: `body{background:#132128;color:white}main{justify-items:center}header{color:#ffe38a;margin-bottom:.6rem;font-weight:600}section div{display:flex;gap:.35rem;perspective:520px}b{display:grid;place-items:center;font:700 clamp(2.5rem,15vw,5.5rem) monospace;background:linear-gradient(#33444f 49%,#101821 49% 51%,#283943 51%);width:1.05em;height:1.35em;border-radius:.08em}button{background:#ffda79;color:#132128}#digit{color:#ffdf88}#digit.turn{animation:flap .32s ease-out}@keyframes flap{from{transform:rotateX(92deg)}75%{transform:rotateX(-9deg)}}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const digit=one("#digit")
go.onclick=()=>{
 digit.textContent=digit.textContent==="2"?"3":"2"
 digit.classList.remove("turn")
 void digit.offsetWidth
 digit.classList.add("turn")
}`,
    }),
  }),
  // BT02
  study({
    id: 'p21a',
    component: 'button',
    topic: 'button',
    trigger: 'hover',
    goal: 'navigate',
    where: 'Menu karya|Portfolio menu',
    title: 'Sapuan dari sisi terdekat|Entry-Side Ink Fill',
    task: 'Dekati tombol dari empat sisi lalu pilih karya.|Approach the button from all four edges and select a work.',
    benefit:
      'Warna yang mengikuti arah masuk menghubungkan posisi penunjuk dan pilihan.|A directional fill connects the pointer location to the choice.',
    risk: 'Menebak arah untuk fokus keyboard membuat gerak membingungkan.|Inferring direction from keyboard focus produces misleading motion.',
    alternative:
      'Gunakan bidang penuh untuk fokus atau sentuhan.|Use a full highlight on keyboard focus or touch.',
    result:
      'Sapuan berbalik dari sisi keluar. Judul karya berubah ketika tombol dipilih.|The fill retreats toward the exit edge. Selecting the button changes the featured work.',
    aliases: 'hover arah masuk direction aware fill ink',
    make: (t) => ({
      html: `<main><p>${t('Seri poster', 'Poster series')}</p><h1 role="status">Langit</h1><button id="go"><span>${t('Karya berikutnya', 'Next artwork')}</span></button></main>`,
      css: `body{background:#fff6df}main{text-align:center}h1{font:italic clamp(3rem,12vw,6rem) Georgia,serif;margin-bottom:.38em}button{background:#18233d;isolation:isolate;position:relative;overflow:hidden;border-radius:0;padding:1.2rem 1.6rem}button:before{content:"";position:absolute;inset:0;z-index:-1;background:#9f3725;clip-path:var(--edge,inset(0 0 100%));transition:clip-path .32s ease}button.inside:before,button:focus-visible:before{clip-path:inset(0)}button.entering:before,button:focus-visible:before{transition:none}`,
      js: `const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const masks=["inset(0 0 100%)","inset(0 0 0 100%)","inset(100% 0 0)","inset(0 100% 0 0)"]
function edge(event){
 const r=go.getBoundingClientRect()
 const d=[event.clientY-r.top,r.right-event.clientX,r.bottom-event.clientY,event.clientX-r.left]
 go.style.setProperty("--edge",masks[d.indexOf(Math.min(...d))])
}
go.onpointerenter=e=>{
 if(e.pointerType==="touch")return
 go.classList.add("entering")
 edge(e)
 void go.offsetWidth
 go.classList.add("inside")
 go.classList.remove("entering")
}
go.onpointerleave=e=>{edge(e); go.classList.remove("inside")}
go.onclick=()=>statusLine.textContent=statusLine.textContent==="Langit"?"Laut":"Langit"`,
    }),
  }),
  // BT03
  study({
    id: 'c51a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Pemilih kursi|Seat selector',
    title: 'Riak pada tempat duduk yang dipilih|Key-Origin Ripple',
    task: 'Tekan tepi kursi. Bandingkan dengan menekan spasi pada kursi yang berfokus.|Press near a seat edge and compare with pressing Space on a focused seat.',
    benefit: 'Riak mengonfirmasi titik tekan pada layar sentuh.|A ripple shows where a finger landed.',
    risk: 'Riak hilang dengan cepat. Tunjukkan juga kursi yang masih terpilih.|Ripples disappear quickly. Keep a persistent selection indicator.',
    alternative:
      'Ubah garis tepi dan status pilihan tanpa riak.|Change the border and selection state without a ripple.',
    result:
      'Riak mulai di titik sentuh atau pusat tombol untuk keyboard. Pilihan bertahan setelah riak selesai.|The ripple starts at the touch point or keyboard center. Selection outlasts the effect.',
    aliases: 'tombol ada riak button ripple touch wave animasi klik tombol ripple on click',
    make: (t) => ({
      html: `<main class="panel stack"><strong>${t('Pilih kursi', 'Pick a seat')}</strong><div><button aria-pressed="false">7A</button><button aria-pressed="false">7B</button><button aria-pressed="false">7C</button></div><p role="status">${t('Belum ada pilihan', 'None selected')}</p></main>`,
      css: `main{max-width:23rem}main div{display:grid;grid-template-columns:repeat(3,1fr);gap:.8rem}button{background:#d4e6ff;color:#10356e;position:relative;isolation:isolate;overflow:hidden;padding:1.25rem .2rem;border-bottom:5px solid #94b5e3}button[aria-pressed=true]{background:#124bb5;color:white;border-color:#122c5b}i{position:absolute;border-radius:50%;width:240%;aspect-ratio:1;background:currentColor;pointer-events:none;z-index:-1;translate:-50% -50%}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const statusLine = document.querySelector("[role=status]");
for(const seat of all("button")){
 seat.onclick=event=>{
   all("button").forEach(other=>other.setAttribute("aria-pressed",String(other===seat)))
   statusLine.textContent="${t('Terpilih', 'Selected')} · "+seat.textContent.trim()
   if(reduce.matches)return
   const r=seat.getBoundingClientRect()
   const spot=document.createElement("i")
   spot.style.left=(event.detail?event.clientX-r.left:r.width/2)+"px"
   spot.style.top=(event.detail?event.clientY-r.top:r.height/2)+"px"
   seat.append(spot)
   const ripple=spot.animate([{scale:0,opacity:.38},{scale:1,opacity:0}],{duration:520,easing:"ease-out"})
   ripple.finished.then(()=>spot.remove(),()=>spot.remove())
 }
}`,
    }),
  }),
  // LY01
  study({
    id: 'g24a',
    component: 'grid',
    topic: 'layout',
    trigger: 'press',
    goal: 'organize',
    where: 'Pustaka aset|Asset library',
    title: 'Daftar menjadi lembar kontak|List to Contact Sheet',
    task: 'Pilih gambar lalu ubah susunan. Cari gambar yang sama dalam kisi.|Choose an image, change the layout and locate it in the grid.',
    benefit:
      'Identitas tetap membuat perubahan bentuk lebih mudah diikuti.|Stable identities help people track a shape as the layout changes.',
    risk: 'Jangan mengganti simpul yang sedang berfokus hanya demi transisi.|Keep focused nodes alive throughout the transition.',
    alternative:
      'Ganti properti kisi langsung bila browser tidak mendukung transisi.|Switch the grid instantly without transition support.',
    result:
      'Gambar pilihan tetap ditandai. Tombol pengubah susunan mempertahankan fokus keyboard.|The selected image stays marked. Keyboard focus stays on the layout button.',
    aliases: 'list to grid view transition daftar jadi kotak',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-pressed="false">${t('Tampilan kisi', 'Grid view')}</button><section><button aria-pressed="true"><img src="ridge.webp" alt="">${t('Punggung bukit', 'Ridge')}</button><button aria-pressed="false"><img src="valley.webp" alt="">${t('Lembah', 'Valley')}</button></section></main>`,
      css: `#go{justify-self:start}section{display:grid;gap:.8rem}section button{display:flex;align-items:center;gap:.6rem;padding:.45rem;background:white;color:var(--ink);border:2px solid transparent}section button[aria-pressed=true]{border-color:var(--blue);background:#d7eaff}section img{width:26%;height:clamp(48px,13vw,74px);object-fit:cover;border-radius:.4rem}button:first-child img{view-transition-name:ridge}button:last-child img{view-transition-name:valley}.grid{grid-template-columns:1fr 1fr}.grid button{display:grid;text-align:left;overflow-wrap:anywhere}.grid img{width:100%;height:clamp(70px,25vw,140px)}::view-transition-group(*){animation-duration:.36s}`,
      assets: ['ridge.webp', 'valley.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const sheet=one("section")
let transition
let grid=false
go.onclick=()=>{
 grid=!grid
 transition?.skipTransition()
 const update=()=>{
   sheet.classList.toggle("grid",grid)
   go.setAttribute("aria-pressed",String(grid))
 }
 if(!document.startViewTransition||reduce.matches)update()
 else transition=document.startViewTransition(update)
}
all("section button").forEach(item=>item.onclick=()=>{
 all("section button").forEach(other=>other.setAttribute("aria-pressed",String(item===other)))
})`,
    }),
  }),
  // LD01
  study({
    id: 'c25a',
    component: 'search',
    topic: 'loading',
    trigger: 'input',
    goal: 'feedback',
    where: 'Cari kota|City search',
    title: 'Spinner yang menunggu hasil|Search Spinner Threshold',
    task: 'Ketik B lalu tunggu. Tambahkan a untuk hasil cepat. Bandingkan waktu tampil indikator.|Type B and wait. Add a for a quick result. Compare when the indicator appears.',
    benefit:
      'Menunda indikator selama 200 ms mencegah kedipan pada respons cepat.|A 200 ms delay avoids a flash on fast responses.',
    risk: 'Ambang yang terlalu panjang membuat pencarian terlihat macet. Ukur dengan data nyata.|An excessive delay can look like a frozen search. Measure real latency first.',
    alternative: 'Tampilkan hasil langsung untuk data lokal.|Show immediate matches for local data.',
    result:
      'Kueri satu huruf membutuhkan 900 ms dan menampilkan spinner. Dua huruf selesai dalam 90 ms tanpa spinner.|One letter takes 900 ms and shows a spinner. Two letters finish in 90 ms without it.',
    aliases: 'loading kalau internet lambat delayed spinner menunggu memuat sedang dimuat',
    make: (t) => ({
      html: `<main class="panel stack"><label for="city">${t('Cari kota', 'Find a city')}</label><div><input id="city" type="search" autocomplete="off" placeholder="Bandung"><i aria-hidden="true" hidden></i></div><p role="status">${t('Simulasi · Satu huruf lebih lambat.', 'Simulation · One letter takes longer.')}</p></main>`,
      css: `main{max-width:23rem}main div{position:relative}#city{padding-right:3rem}i{position:absolute;top:50%;right:1rem;translate:0 -50%;width:20px;height:20px;border-radius:50%;border:3px solid #1a54bb;border-right-color:transparent;animation:turn .64s linear infinite}@keyframes turn{to{rotate:360deg}}p{min-height:3rem}`,
      js: `const one = selector => document.querySelector(selector);
const statusLine = document.querySelector("[role=status]");
const field=one("input"),spinner=one("i")
const cities=["Bandung","Banda Aceh","Bima","Denpasar","Surabaya"]
const instruction=statusLine.textContent
let pending
field.oninput=()=>{
 pending?.abort()
 spinner.hidden=true
 const q=field.value.trim().toLowerCase()
 statusLine.textContent=q?"":instruction
 if(!q)return
 pending=new AbortController()
 const delay=setTimeout(()=>{
    spinner.hidden=false
    statusLine.textContent="${t('Mencari…', 'Searching…')}"
 },200)
 const request=setTimeout(()=>{
   clearTimeout(delay)
   spinner.hidden=true
   statusLine.textContent=cities.filter(city=>city.toLowerCase().includes(q)).join(", ")||"${t('Tidak ditemukan', 'No matches')}"
 },q.length===1?900:90)
 pending.signal.addEventListener("abort",()=>{clearTimeout(request);clearTimeout(delay)},{once:true})
}`,
    }),
  }),
  // LD06
  study({
    id: 'k78a',
    component: 'search',
    topic: 'loading',
    trigger: 'input',
    goal: 'prevent',
    where: 'Saran produk|Product suggestions',
    title: 'Jawaban lama datang belakangan|Out-of-Order Results Guard',
    task: 'Masukkan A, segera ganti menjadi B. Tunggu satu detik.|Type A and quickly replace it with B. Wait a second.',
    benefit:
      'Nomor permintaan menjaga saran terbaru saat jaringan mengubah urutan balasan.|A request sequence protects the newest suggestions when responses arrive out of order.',
    risk: 'Pembatalan saja tidak menjamin respons lama berhenti diproses.|Cancellation alone may arrive too late to stop a response being processed.',
    alternative:
      'Gunakan pencarian lokal bila seluruh pilihan sudah tersedia.|Search locally if all options are available.',
    result:
      'Saran untuk B tetap terlihat saat hasil A datang. Jumlah balasan yang diabaikan bertambah.|Suggestions for B stay visible after A returns. The discarded response count increases.',
    aliases: 'balapan respons hasil pencarian lama race condition stale results loading search',
    make: (t) => ({
      html: `<main class="panel stack"><label for="search">${t('Saran produk', 'Product suggestions')}</label><input type="search" id="search" placeholder="A / B"><strong role="status">${t('Simulasi · Coba A lalu B', 'Simulation · Try A then B')}</strong><span class="muted">${t('Diabaikan', 'Ignored')} · <b>0</b></span></main>`,
      css: `main{max-width:24rem}strong{padding:1rem;border-left:3px solid #1649b7;background:#eef4fb;min-height:4rem}b{font-variant-numeric:tabular-nums}`,
      js: `const one = selector => document.querySelector(selector);
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const field=one("input")
const products=["Album","Art print","Binder","Book","Canvas"]
let serial=0,discarded=0
let current
field.oninput=async()=>{
 current?.abort()
 current=new AbortController()
 const signal=current.signal
 const ticket=++serial
 const query=field.value.trim().toLowerCase()
 statusLine.textContent=query?"${t('Mencari…', 'Searching…')}":"${t('Masukkan kata', 'Type a word')}"
 if(!query)return
 await wait(query.startsWith("a")?1100:150)
 if(signal.aborted||ticket!==serial){
    one("b").textContent=String(++discarded)
    return
 }
 statusLine.textContent=products.filter(name=>name.toLowerCase().startsWith(query)).join(", ")||"${t('Tidak ditemukan', 'No matches')}"
}`,
    }),
  }),
]
