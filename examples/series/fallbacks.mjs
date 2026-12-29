import { study } from './study.mjs'

export const fallbacks = [
  // TX03
  study({
    id: 'd27a',
    component: 'text',
    topic: 'type',
    trigger: 'view',
    goal: 'explain',
    where: 'Kredit ilustrator|Illustrator credit',
    title: 'Urutan pena dalam tanda tangan|Signature Stroke Order',
    task: 'Amati huruf yang tersambung, garis bawah dan titik di atas i.|Follow the joined letters, the underline and the dot over the i.',
    benefit:
      'Urutan goresan mempertahankan ritme tulisan tangan untuk kredit karya.|The sequence preserves natural handwriting rhythm in a credit.',
    risk: 'Jangan menjadikan animasi ini bukti persetujuan atau identitas.|A drawn signature cannot prove consent or identity.',
    alternative:
      'Cantumkan nama ilustrator sebagai teks biasa.|Print the illustrator’s name in plain text.',
    result:
      'Nama Rani selesai ditulis sebelum titik terakhir muncul. Kredit tetap dapat dibaca sepanjang waktu.|Rani is written before the final dot appears. The credit remains readable throughout.',
    aliases: 'tulisan seperti tanda tangan handwriting draws itself signature stroke svg',
    make: (t) => ({
      html: `<main><svg aria-hidden="true" viewBox="0 0 380 180" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"><path pathLength="1" d="M42 123 Q55 87 77 37 M36 68 C84 -3 189 31 80 79 Q62 86 88 84 Q106 84 110 107 Q116 140 144 103"/><path pathLength="1" d="M176 91 C170 61 123 103 145 114 Q157 124 183 79 Q153 142 200 93 L208 79 L192 117 Q245 53 231 90 C211 141 249 106 261 80 Q229 148 323 87"/><path pathLength="1" d="M54 149 Q172 119 339 133"/><path pathLength="1" d="M270 62 l3 -5"/></svg><p>${t('Ilustrasi oleh', 'Illustration by')} <strong>Rani</strong></p><button id="go">${t('Tulis ulang', 'Write again')}</button></main>`,
      css: `main{text-align:center;color:var(--ink);max-width:27rem}p{font:650 1.12rem var(--display)}path{stroke-dasharray:1;stroke-dashoffset:0}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const strokes=all("path")
let runs=[]
setupPlayback(async()=>{
 runs.forEach(a=>a.cancel())
 if(reduce.matches)return
 let delay=0
 runs=strokes.map(path=>{
   const duration=path.getTotalLength()*1.55
   const motion=path.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration,delay,fill:"backwards",easing:"ease-in-out"})
   delay+=duration+65
   return motion
 })
 await Promise.allSettled(runs.map(a=>a.finished))
})
reduce.onchange=()=>runs.forEach(a=>a.cancel())`,
    }),
  }),
  // BT04
  study({
    id: 'p63a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'prevent',
    where: 'Arsipkan draf|Archive draft',
    title: 'Tahan untuk mengarsipkan|Release-to-Cancel Hold',
    task: 'Tahan satu detik. Lepaskan lebih awal untuk batal atau pilih konfirmasi biasa.|Hold for a second. Release early to cancel or choose regular confirmation.',
    benefit:
      'Durasi menahan memberi kesempatan membatalkan gerakan yang belum tuntas.|A hold gives people time to cancel an unfinished gesture.',
    risk: 'Tekanan lama sulit untuk sebagian pengguna. Jangan jadikan satu-satunya cara.|Long presses can be difficult. Offer another way to finish.',
    alternative:
      'Sediakan konfirmasi dua langkah tanpa batas waktu.|Offer a two-step confirmation without a time limit.',
    result:
      'Lepas dini mengosongkan cincin. Setelah satu detik, draf masuk arsip lokal dan bisa dipulihkan.|An early release clears the ring. After one second the draft is archived locally and can be restored.',
    aliases: 'hold to confirm long press tekan tahan batal arsip',
    make: (t) => ({
      html: `<main class="panel stack"><strong>${t('Draf · Catatan rapat', 'Draft · Meeting notes')}</strong><button id="go"><svg viewBox="0 0 32 32" width="30" aria-hidden="true"><circle cx="16" cy="16" r="13" pathLength="1"/></svg>${t('Tahan 1 detik', 'Hold for 1 second')}</button><button id="confirm" class="soft">${t('Konfirmasi biasa', 'Regular confirmation')}</button><p role="status">${t('Simulasi arsip lokal', 'Local archive simulation')}</p></main>`,
      css: `main{max-width:24rem}#go{display:flex;align-items:center;justify-content:center;gap:.55rem;user-select:none;touch-action:none}svg{rotate:-90deg}circle{fill:none;stroke:var(--line);stroke-width:3;stroke-dasharray:1;stroke-dashoffset:1;transition:none}.holding circle{stroke-dashoffset:0;transition:stroke-dashoffset 1s linear}p{min-height:2.75em}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const confirmButton=one("#confirm")
let timer,asked=false,archived=false
function cancel(){
 if(!timer)return
 clearTimeout(timer)
 timer=0
 go.classList.remove("holding")
 statusLine.textContent="${t('Dibatalkan. Draf tetap ada.', 'Cancelled. Draft retained.')}"
}
function complete(){
 cancel()
 archived=!archived
 asked=false
 go.setAttribute("aria-disabled",String(archived))
 confirmButton.textContent=archived?"${t('Pulihkan', 'Restore')}":"${t('Konfirmasi biasa', 'Regular confirmation')}"
 statusLine.textContent=archived?"${t('Diarsipkan', 'Archived')}":"${t('Draf dipulihkan', 'Draft restored')}"
}
function start(){
 if(archived||timer)return
 go.classList.add("holding")
 statusLine.textContent="${t('Lepas untuk batal', 'Release to cancel')}"
 timer=setTimeout(complete,1000)
}
for(const control of [go,confirmButton]){
 control.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  // WebKit can blur an already focused button on the subsequent mouse event.
  e.preventDefault()
  control.focus({preventScroll:true})
  if(control===go&&!archived){go.setPointerCapture(e.pointerId);start()}
 }
}
go.onpointerup=go.onpointercancel=go.onlostpointercapture=go.onblur=cancel
go.onkeydown=e=>{
 if(e.key==="Escape"&&timer){e.preventDefault();cancel()}
 else if(e.key===" "||e.key==="Enter"){e.preventDefault();if(!e.repeat)start()}
}
go.onkeyup=cancel
function reset(){
 cancel()
 if(!asked)return
 asked=false
 confirmButton.textContent="${t('Konfirmasi biasa', 'Regular confirmation')}"
 statusLine.textContent="${t('Draf tetap ada.', 'Draft retained.')}"
}
window.addEventListener("blur",reset)
document.onvisibilitychange=reset
window.addEventListener("example:suspend",reset)
confirmButton.onclick=()=>{
 cancel()
 if(asked||archived)return complete()
 asked=true
 confirmButton.textContent="${t('Ya, arsipkan', 'Yes, archive')}"
 statusLine.textContent="${t('Tekan lagi untuk mengarsipkan.', 'Press again to archive.')}"
}
confirmButton.onblur=reset
confirmButton.onkeydown=e=>{if(e.key==="Escape"&&asked){e.preventDefault();reset()}}`,
    }),
  }),
  // LY03
  study({
    id: 'g58a',
    component: 'panel',
    topic: 'layout',
    trigger: 'press',
    goal: 'navigate',
    where: 'Ruang kerja|Workspace',
    title: 'Panel menyusut menjadi ikon|Sidebar to Icon Rail',
    task: 'Ringkas panel dan arahkan fokus ke tiap ikon.|Collapse the panel and move focus through the icons.',
    benefit:
      'Konten mendapat ruang tambahan tanpa menghilangkan pintasan.|The content gains room without losing shortcuts.',
    risk: 'Simbol yang kurang dikenal perlu label yang mudah ditemukan dengan sentuhan.|Unfamiliar symbols need labels people can find by touch.',
    alternative: 'Pertahankan panel berlabel pada layar lebar.|Keep labels visible on wide screens.',
    result:
      'Nama tetap tersedia saat fokus dan halaman aktif ditunjukkan dengan garis.|Labels remain available on focus and a line marks the current page.',
    aliases: 'sidebar collapse navigation icon rail',
    make: (t) => ({
      html: `<main><button id="go" aria-controls="nav" aria-expanded="true">${t('Ringkas panel', 'Collapse panel')}</button><div class="stage"><nav id="nav"><button aria-current="page"><svg viewBox="0 0 24 24" width="20" aria-hidden="true"><path d="M3 6h7l2 3h9v11H3z"/></svg><span>${t('Berkas', 'Files')}</span></button><button><svg viewBox="0 0 24 24" width="20" aria-hidden="true"><path d="M6 4h12v17l-6-5-6 5z"/></svg><span>${t('Favorit', 'Favorites')}</span></button></nav><h1>${t('Berkas', 'Files')}</h1></div></main>`,
      css: `.stage{margin-top:.9rem;display:grid;grid-template-columns:minmax(0,48%) 1fr;min-height:13rem;background:white;border-radius:.65rem;transition:grid-template-columns .36s}.compact{grid-template-columns:minmax(0,3.75rem) 1fr}nav{padding:.4rem;border-right:1px solid var(--line)}nav button{display:flex;position:relative;align-items:center;gap:.45rem;background:white;color:var(--ink);padding:.42rem;border-radius:var(--button-radius);width:100%;font-size:.9rem;overflow-wrap:anywhere}svg{flex:none;fill:none;stroke:currentColor;stroke-width:2}button[aria-current]{background:var(--canvas);border-left:3px solid var(--blue)}h1{font-size:clamp(1rem,5vw,1.5rem);padding:1rem .4rem;overflow-wrap:anywhere}.compact button{justify-content:center}.compact span{position:absolute;left:calc(100% + .4rem);z-index:1;width:max-content;max-width:min(11rem,55vw);background:var(--paper);border:1px solid var(--contour-edge);border-radius:.75rem;color:var(--accent-hover);padding:.45rem .7rem;opacity:0;pointer-events:none}.compact h1{align-self:end}.compact button:is(:hover,:focus-visible) span{opacity:1}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
go.onclick=()=>{
 const small=stage.classList.toggle("compact")
 go.textContent=small?"${t('Buka panel', 'Expand panel')}":"${t('Ringkas panel', 'Collapse panel')}"
 go.setAttribute("aria-expanded",String(!small))
}
all("nav button").forEach(button=>button.onclick=()=>{
 one("[aria-current]").removeAttribute("aria-current")
 button.setAttribute("aria-current","page")
 one("h1").textContent=button.textContent.trim()
})`,
    }),
  }),
  // LD03
  study({
    id: 'c15a',
    component: 'list',
    topic: 'loading',
    trigger: 'press',
    goal: 'recover',
    where: 'Unggah portofolio|Portfolio upload',
    title: 'Jalur terpisah untuk setiap unggahan|Per-File Transfer Lanes',
    task: 'Jalankan simulasi. Ulangi berkas kedua setelah gagal.|Run the simulation. Retry the second file after it fails.',
    benefit:
      'Per berkas, pengguna bisa melihat bagian mana yang perlu diperbaiki.|Per-file status makes it clear which transfer needs attention.',
    risk: 'Jangan mengulang berkas yang sudah diterima.|Avoid resending successful files.',
    alternative:
      'Sediakan daftar hasil dengan tombol coba lagi pada baris gagal.|Offer a result list with a retry button on the failed row.',
    result:
      'Dua berkas yang berhasil tetap 100 persen ketika berkas kedua dimulai ulang.|The two successful files stay at 100 percent when the second file restarts.',
    aliases: 'loading upload file progress ulang unggah paralel',
    make: (t) => ({
      html: `<main class="panel stack"><strong>${t('Unggah portofolio · Simulasi', 'Portfolio upload · Simulation')}</strong><button id="go">${t('Mulai unggah', 'Start upload')}</button><div class="stack"><label>01.webp <progress max="10" value="0"></progress><span>0%</span></label><label>02.webp <progress max="10" value="0"></progress><span>0%</span></label><button id="retry" class="soft" hidden>${t('Ulangi', 'Retry')} 02.webp</button><label>03.webp <progress max="10" value="0"></progress><span>0%</span></label></div><p role="status">${t('Tiga berkas lokal', 'Three local files')}</p></main>`,
      css: `label{display:grid;grid-template-columns:auto 1fr 4rem;gap:.5rem;align-items:center;font-size:.88rem}progress{width:100%;accent-color:var(--blue)}span{text-align:right}p{font-size:.92rem}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const bars=all("progress"), retry=one("#retry")
const jobs=new Set()
let failed=false
async function upload(i){
 if(jobs.has(i))return
 jobs.add(i)
 const bar=bars[i]
 for(let n=0;n<=10;n++){
   bar.value=n
   bar.nextElementSibling.textContent=n*10+"%"
   if(i===1&&n===5&&!failed){
     failed=true
     retry.hidden=false
     bar.nextElementSibling.textContent="${t('Gagal', 'Failed')}"
     break
   }
   await wait(95+i*22)
 }
 jobs.delete(i)
 statusLine.textContent=bars.filter(el=>el.value===10).length+" / 3 ${t('selesai', 'complete')}"
 if(!jobs.size&&retry.hidden)go.disabled=false
}
go.onclick=()=>{
 if(jobs.size)return
 go.disabled=true
 failed=false
 statusLine.textContent="${t('Mengunggah…', 'Uploading…')}"
 bars.forEach((_,i)=>upload(i))
}
retry.onclick=()=>{
 retry.hidden=true
 upload(1)
}`,
    }),
  }),
  // LD04
  study({
    id: 'c22a',
    component: 'message',
    topic: 'loading',
    trigger: 'press',
    goal: 'feedback',
    where: 'Jadwal perjalanan|Trip schedule',
    title: 'Jadwal lama tetap terlihat|Refresh Without Blanking',
    task: 'Tekan Perbarui. Saat pembaruan gagal, periksa jadwal terakhir lalu pilih Coba lagi.|Refresh. When the update fails, check the saved schedule and select Retry.',
    benefit:
      'Waktu pembaruan menandai usia data saat koneksi lambat.|A timestamp shows how current the information is on slow connections.',
    risk: 'Jadwal lama bisa menyesatkan jika ditampilkan tanpa penanda.|A previous schedule can mislead if presented without a timestamp.',
    alternative:
      'Tampilkan waktu pemeriksaan terakhir dan aksi muat ulang.|Show the last check time and a reload action.',
    result:
      'Saat pembaruan gagal, jadwal 09:25 dan waktu pemeriksaan 08:10 tetap terlihat. Setelah berhasil, kedua waktu berubah bersamaan.|If the update fails, the 09:25 departure and the 08:10 last check stay visible. A successful retry updates both times together.',
    aliases: 'refresh tanpa layar kosong stale while revalidate memperbarui loading',
    make: (t) => ({
      html: `<main class="panel stack"><small>${t('Simulasi perjalanan', 'Simulated trip')}</small><section><strong>Malang</strong><time>09:25</time></section><p>${t('Diperbarui', 'Updated')} <time>08:10</time></p><button id="go">${t('Perbarui', 'Refresh')}</button><span role="status">${t('Pembaruan pertama akan gagal.', 'The first refresh will fail.')}</span></main>`,
      css: `main{max-width:24rem}section{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.4rem;border-block:1px solid var(--line);padding-block:.8rem;font-size:1.55rem}time{font-variant-numeric:tabular-nums}p{font-size:.9rem;color:var(--ink)}span{min-height:3em}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const label=go.textContent
let pending, version=0
function clock(minutes){
 return [Math.floor(minutes/60)%24,minutes%60].map(n=>String(n).padStart(2,"0")).join(":")
}
go.onclick=()=>{
 clearTimeout(pending)
 const stamp=++version
 const row=one("section")
 row.setAttribute("aria-busy","true")
 statusLine.textContent="${t('Memeriksa jadwal terbaru…', 'Checking for changes…')}"
 pending=setTimeout(()=>{
  row.removeAttribute("aria-busy")
  if(stamp===1){
   go.textContent="${t('Coba lagi', 'Retry')}"
   statusLine.textContent="${t('Gagal memperbarui. Ini jadwal lama.', 'Refresh failed. Showing saved times.')}"
   return
  }
  one("section time").textContent=clock(565+stamp*5)
  one("p time").textContent=clock(490+stamp)
  go.textContent=label
  statusLine.textContent="${t('Jadwal diperbarui', 'Schedule refreshed')}"
 },980)
}`,
    }),
  }),
  // SV02
  study({
    id: 'p53a',
    component: 'button',
    topic: 'vector',
    trigger: 'press',
    goal: 'feedback',
    where: 'Cuplikan kode|Code sample',
    title: 'Dari ikon salin ke centang|Copy Check Reversal',
    task: 'Coba dengan izin simulasi aktif dan nonaktif.|Try with simulated permission both enabled and disabled.',
    benefit:
      'Centang setelah konfirmasi membantu membedakan permintaan dari keberhasilan.|A check after confirmation distinguishes the request from success.',
    risk: 'Menampilkan centang terlalu dini menyembunyikan penolakan izin.|An early check can hide a permission failure.',
    alternative:
      'Saat gagal, sediakan teks yang dapat dipilih manual.|Offer selectable text when the action fails.',
    result:
      'Nama tombol tetap Salin. Centang hanya muncul untuk hasil berhasil lalu kembali ke dua lembar.|The name stays Copy. A check only appears on success before the sheets return.',
    aliases:
      'salin jadi centang copy check svg clipboard berhasil tombol berubah jadi centang copy button turns into checkmark',
    make: (t) => ({
      html: `<main class="panel stack"><label><input type="checkbox" checked> ${t('Izinkan simulasi salin', 'Allow simulated copy')}</label><div><code>gap: 1rem</code><button id="go"><svg width="24" viewBox="0 0 24 24" aria-hidden="true"><g><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3V16H5"/></g><path class="tick" pathLength="1" d="m4 12 5 5 11-11"/></svg>${t('Salin', 'Copy')}</button></div><p role="status">${t('Simulasi ini tidak mengubah papan klip.', 'This simulation leaves your clipboard untouched.')}</p></main>`,
      css: `main{max-width:24rem}label,button,main div{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}input{width:1.3rem}main div{justify-content:space-between}code{user-select:all;font-family:inherit}svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.tick{stroke-dasharray:1;stroke-dashoffset:1;opacity:0}.done g{opacity:0}.done .tick{opacity:1;stroke-dashoffset:0;transition:stroke-dashoffset .24s}p{min-height:3rem}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
let timer
go.onclick=async()=>{
 if(go.hasAttribute("aria-busy"))return
 clearTimeout(timer)
 go.classList.remove("done")
 go.setAttribute("aria-busy","true")
 const allowed=one("input").checked
 statusLine.textContent="${t('Memeriksa izin…', 'Checking permission…')}"
 await wait(220)
 go.removeAttribute("aria-busy")
 if(!allowed){
  statusLine.textContent="${t('Izin ditolak. Pilih teks kode secara manual.', 'Permission denied. Select the code manually.')}"
  return
 }
 go.classList.add("done")
 statusLine.textContent="${t('Simulasi berhasil.', 'Simulation succeeded.')}"
 timer=setTimeout(()=>go.classList.remove("done"),1500)
}`,
    }),
  }),
]
