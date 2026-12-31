import { study } from './study.mjs'

export const transfer = [
  // LD19
  study({
    id: 'e78a',
    component: 'timeline',
    topic: 'loading',
    trigger: 'drag',
    goal: 'explain',
    where: 'Pemutar pelajaran|Lesson player',
    title: 'Bagian terunduh dan celah pemutaran|Buffered Seek Gap',
    task: 'Geser posisi dari detik 10 ke 35, lalu ke 68.|Seek from 10 to 35 seconds, then to 68.',
    benefit:
      'Membedakan waktu main dari buffer menjelaskan jeda di bagian kosong.|Separating playback from buffering explains a wait inside a gap.',
    risk: 'Satu garis penuh menutupi bagian yang belum dimuat.|One continuous bar can hide missing ranges.',
    alternative: 'Tampilkan rentang sebagai teks.|List buffered intervals in text.',
    result:
      'Pada detik 35 status menunggu. Detik 68 sudah tersedia.|At 35 seconds the player waits. At 68 seconds data is available.',
    aliases: 'time ranges buffer seek loading video',
    make: (t) => ({
      html: `<main class="panel stack"><strong>${t('Simulasi video · 100 detik', 'Simulated video · 100 seconds')}</strong><div class="stage" aria-hidden="true"><i></i><b></b></div><p>${t('Tersedia', 'Buffered')} · 0–24 s / 59–86 s</p><label for="seek">${t('Posisi', 'Position')} · <output></output></label><input type="range" id="seek" value="10" min="0" max="100"><p role="status"></p></main>`,
      css: `.stage{height:1.6rem;position:relative;background:linear-gradient(90deg,var(--ink) 0 24%,var(--line) 24% 59%,var(--ink) 59% 86%,var(--line) 86%);border-radius:.35rem}i{position:absolute;top:0;height:100%;width:var(--time,10%);border-bottom:5px solid var(--ink)}b{position:absolute;height:130%;width:4px;background:var(--ink);left:var(--time,10%);top:-15%}input{margin:0;width:100%}`,
      js: `const one = selector => document.querySelector(selector);
const stage = document.querySelector(".stage");
const statusLine = document.querySelector("[role=status]");
const intervals=[[0,24],[59,86]]
const slider=one("input")
function seek(){
 const seconds=slider.valueAsNumber
 stage.style.setProperty("--time",seconds+"%")
 one("output").textContent=seconds+" s"
 const ready=intervals.some(([a,b])=>seconds>=a&&seconds<=b)
 statusLine.textContent=ready?"${t('Siap diputar', 'Ready to play')}":"${t('Menunggu data', 'Waiting for data')}"
}
slider.oninput=seek
seek()`,
    }),
  }),
  // LD20
  study({
    id: 'o99a',
    component: 'image',
    topic: 'loading',
    trigger: 'press',
    goal: 'explain',
    where: 'Pratinjau model|Model preview',
    title: 'Dari unduhan ke bingkai pertama|Model Readiness Stages',
    task: 'Jalankan simulasi lalu amati status setelah transfer 100 persen.|Start the simulation and watch what follows 100 percent transfer.',
    benefit:
      'Tahap dekode dan gambar pertama menjelaskan waktu tunggu setelah unduhan.|Decoding and first render explain the wait after downloading.',
    risk: 'Ukuran transfer tidak mengukur kesiapan interaksi.|Transferred bytes do not measure interaction readiness.',
    alternative: 'Tampilkan nama tahap aktif secara terpisah.|Show the active stage separately.',
    result:
      'Warna kubus muncul setelah data selesai didekode dan bingkai pertama digambar.|The cube appears after decode and drawing, beyond the transfer stage.',
    aliases: '3d model ready loading decode first frame',
    make: (t) => ({
      html: `<main class="panel stack"><svg class="waiting" viewBox="0 0 180 140" aria-hidden="true"><path fill="#c0ddff" d="M90 6 148 36 90 66 32 36Z"/><path fill="#1748a4" d="M32 36 90 66V132L32 101Z"/><path fill="#537ed2" d="M148 36 90 66V132L148 101Z"/></svg><label for="transfer">${t('Transfer simulasi', 'Simulated transfer')} · <span>0%</span></label><progress id="transfer" max="4" value="0"></progress><p role="status">${t('Belum dimulai', 'Not started')}</p><button id="go">${t('Muat model', 'Load model')}</button></main>`,
      css: `main{max-width:22rem}svg{width:9rem;justify-self:center}svg.waiting path{fill:var(--canvas);stroke:var(--ink);stroke-dasharray:3 3}progress{width:100%;accent-color:var(--ink)}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
go.onclick=async()=>{
 if(go.disabled)return
 go.disabled=true
 one("svg").classList.add("waiting")
 statusLine.textContent="${t('Menerima data…', 'Receiving data…')}"
 for(let i=0;i<=4;i++){
  one("progress").value=i
  one("span").textContent=i*25+"%"
  await wait(230)
 }
 statusLine.textContent="${t('Mendekode…', 'Decoding…')}"
 await wait(780)
 statusLine.textContent="${t('Menggambar…', 'Rendering…')}"
 await wait(480)
 one("svg").classList.remove("waiting")
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 statusLine.textContent="${t('Bingkai pertama siap', 'First frame ready')}"
 go.disabled=false
}`,
    }),
  }),
  // LD21
  study({
    id: 'c43a',
    component: 'message',
    topic: 'loading',
    trigger: 'press',
    goal: 'recover',
    where: 'Sambungan terputus|Connection interruption',
    title: 'Coba ulang dengan jeda bertambah|Backoff Retry Clock',
    task: 'Mulai simulasi sambungan lalu hentikan hitung mundurnya.|Start the connection simulation and cancel the countdown.',
    benefit:
      'Jeda bertahap memberi layanan waktu pulih.|Increasing delays give a service time to recover.',
    risk: 'Percobaan tanpa batas membebani jaringan.|Unlimited retries can overload the network.',
    alternative: 'Batasi percobaan dan beri opsi manual.|Cap retries and provide a manual alternative.',
    result:
      'Jeda satu dan dua detik mendahului keberhasilan ketiga. Pembatalan menghentikan timer.|One- and two-second delays precede success on the third attempt. Cancellation clears the timer.',
    aliases: 'exponential backoff retry loading countdown network',
    make: (t) => ({
      html: `<main class="panel stack"><h1>${t('Koneksi simulasi', 'Simulated connection')}</h1><p role="status">${t('Siap mencoba', 'Ready to try')}</p><button id="go">${t('Hubungkan', 'Connect')}</button></main>`,
      css: `main{max-width:22rem}h1{font-size:1.3rem}p{font-variant-numeric:tabular-nums;min-height:3rem}button.running{background:var(--ink);color:white}`,
      js: `const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
let timer=0,attempt=0,seconds=0
function stop(message){
 clearInterval(timer)
 timer=0
 go.classList.remove("running")
 go.textContent="${t('Hubungkan', 'Connect')}"
 statusLine.textContent=message
}
function attemptConnection(){
 attempt++
 if(attempt===3)return stop("${t('Terhubung setelah tiga percobaan.', 'Connected on attempt three.')}")
 seconds=2**(attempt-1)
 show()
}
function show(){statusLine.textContent="${t('Belum terhubung. Coba lagi dalam', 'Disconnected. Retrying in')} "+seconds+" s"}
go.onclick=()=>{
 if(timer)return stop("${t('Percobaan dihentikan.', 'Retries stopped.')}")
 go.textContent="${t('Hentikan', 'Stop')}"
 go.classList.add("running")
 attempt=0
 attemptConnection()
 timer=setInterval(()=>{if(--seconds===0)attemptConnection();else show()},1000)
}
window.addEventListener("pagehide",()=>clearInterval(timer))`,
    }),
  }),
  // LD22
  study({
    id: 'c44a',
    component: 'message',
    topic: 'loading',
    trigger: 'press',
    goal: 'feedback',
    where: 'Catatan luring|Offline notes',
    title: 'Catatan lokal mendapat konfirmasi|Local to Synced Badge',
    task: 'Tekan sinkronkan dan tunggu konfirmasi simulasi.|Start syncing and wait for simulated acknowledgement.',
    benefit:
      'Dua status berbeda menjelaskan apakah salinan lain sudah menerima perubahan.|Distinct states show whether another copy has received the edit.',
    risk: 'Menyimpan lokal tidak menjamin data sudah diterima perangkat lain.|Local storage cannot guarantee delivery elsewhere.',
    alternative: 'Pisahkan label lokal dan terkonfirmasi.|Use separate local and confirmed labels.',
    result:
      'Panah bergerak selama pengiriman. Centang muncul setelah konfirmasi.|Arrows rotate during transfer. A check appears after acknowledgement.',
    aliases: 'local synced status badge offline spinner',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Draf simulasi · Rapat Senin', 'Sample draft · Monday meeting')}</p><div class="row"><svg viewBox="0 0 32 32" width="32" aria-hidden="true"><path d="M4 15A12 12 0 0 1 25 8L28 12M28 5V12H21M28 17A12 12 0 0 1 7 24L4 20M4 27V20H11"/><path hidden d="m6 16 7 7L27 8"/></svg><span role="status">${t('Lokal', 'Local')}</span></div><button id="go">${t('Sinkronkan', 'Sync')}</button></main>`,
      css: `main{max-width:23rem}svg{fill:none;stroke:var(--ink);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}.pending{animation:sync .95s infinite linear}@keyframes sync{to{rotate:360deg}}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const [arrows,check]=all("path")
let synced=false
function set(done){
 synced=done
 arrows.toggleAttribute("hidden",done)
 check.toggleAttribute("hidden",!done)
 statusLine.textContent=done?"${t('Terkonfirmasi', 'Confirmed')}":"${t('Lokal', 'Local')}"
 go.textContent=done?"${t('Ubah draf', 'Edit draft')}":"${t('Sinkronkan', 'Sync')}"
}
go.onclick=async()=>{
 if(synced)return set(false)
 if(go.disabled)return
 go.disabled=true
 statusLine.textContent="${t('Mengirim…', 'Sending…')}"
 one("svg").classList.add("pending")
 await wait(1150)
 one("svg").classList.remove("pending")
 set(true)
 go.disabled=false
}`,
    }),
  }),
]
