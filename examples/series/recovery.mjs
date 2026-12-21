import { study } from './study.mjs'

export const recovery = [
  // LD28
  study({
    id: 'c100a',
    component: 'list',
    topic: 'loading',
    trigger: 'press',
    goal: 'feedback',
    where: 'Pengolah video|Video workspace',
    title: 'Ringkasan tugas saat panel diciutkan|Collapsed Task Tray',
    task: 'Mulai tiga pekerjaan lalu ciutkan rinciannya.|Start three jobs and collapse the details.',
    benefit:
      'Jumlah aktif dan gagal tetap terlihat di luar panel.|Active and failed counts remain visible outside the tray.',
    risk: 'Jangan menyamakan gagal dengan selesai.|Distinguish failed work from completed work.',
    alternative:
      'Gunakan daftar sederhana dengan status per pekerjaan.|Use a list with one state per job.',
    result:
      'Ringkasan menunjukkan dua selesai dan satu gagal meskipun panel tertutup.|The summary shows two complete and one failed even when collapsed.',
    aliases: 'background task tray loading collapsed',
    make: (t) => ({
      html: `<main class="panel stack"><button id="go">${t('Simulasikan tiga tugas', 'Simulate three jobs')}</button><p role="status">${t('Belum dimulai', 'Not started')}</p><details open><summary>${t('Rincian tugas', 'Job details')}</summary><ul><li>A</li><li>B</li><li>C</li></ul></details></main>`,
      css: `summary{min-height:44px;cursor:pointer;padding:.5rem;background:var(--wash);border-radius:.5rem}ul{list-style:none;margin:0;padding:0}li{padding:.5rem;border-bottom:1px solid var(--line)}p{font-size:.94rem;min-height:2.8em}`,
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const labels=["${t('Berjalan', 'Active')}","${t('Selesai', 'Done')}","${t('Gagal', 'Failed')}"]
const rows=all("li")
go.onclick=()=>{
 go.disabled=true
 const jobs=[0,0,0]
 function refresh(){
   rows.forEach((row,i)=>row.textContent=String.fromCharCode(65+i)+" · "+labels[jobs[i]])
   statusLine.textContent=labels.map((label,n)=>label+" "+jobs.filter(job=>job===n).length).join(" / ")
   go.disabled=jobs.includes(0)
 }
 refresh()
 rows.forEach((_,i)=>setTimeout(()=>{jobs[i]=i===1?2:1;refresh()},1000+i*800))
}`,
    }),
  }),
  // LD29
  study({
    id: 'm66a',
    component: 'button',
    topic: 'loading',
    trigger: 'press',
    goal: 'prevent',
    where: 'Simulasi publikasi|Publishing simulation',
    title: 'Batas waktu untuk membatalkan|Cancel Before Commit',
    task: 'Batalkan saat tahap persiapan, lalu coba lagi dan tunggu.|Cancel during preparation, then try again and wait.',
    benefit:
      'Menandai batas komit menjelaskan kapan perubahan masih bisa ditarik.|A visible commit boundary clarifies when a change can be withdrawn.',
    risk: 'Jangan menjanjikan pembatalan setelah komit.|Never promise cancellation after commit.',
    alternative:
      'Sediakan pemeriksaan hasil untuk operasi yang diterima.|Offer a status check for an accepted operation.',
    result:
      'Pembatalan dini menghentikan simulasi. Setelah komit, tombol hanya memeriksa hasil.|Early cancellation stops the simulation. After commit, the button checks the result.',
    aliases: 'abort cancel before commit pending confirm loading',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Simulasi penerbitan · Tanpa pengiriman', 'Publishing simulation · No delivery')}</p><strong role="status">${t('Siap', 'Ready')}</strong><button id="go">${t('Mulai simulasi', 'Start simulation')}</button></main>`,
      css: `strong{border-left:4px solid var(--ink);padding:.75rem;background:var(--canvas)}button.cancel{background:var(--ink);color:white}`,
      js: `const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
let phase="idle",job
go.onclick=async()=>{
 if(phase==="staging"){
   job.abort()
   phase="idle"
   go.classList.remove("cancel")
   statusLine.textContent="${t('Dibatalkan sebelum komit.', 'Cancelled before commit.')}"
   go.textContent="${t('Ulangi', 'Restart')}"
   return
 }
 if(phase==="committed"){
   statusLine.textContent="${t('Diterima · Menunggu hasil simulasi.', 'Accepted · Awaiting simulated result.')}"
   return
 }
 job=new AbortController()
 const signal=job.signal
 phase="staging"
 go.textContent="${t('Batalkan', 'Cancel')}"
 go.classList.add("cancel")
 statusLine.textContent="${t('Menyiapkan · Masih dapat dibatalkan', 'Preparing · Can still cancel')}"
 await wait(2300)
 if(signal.aborted)return
 phase="committed"
 go.classList.remove("cancel")
 statusLine.textContent="${t('Diterima · Tidak dapat dibatalkan', 'Committed · Cannot cancel')}"
 go.textContent="${t('Cek hasil', 'Check result')}"
 await wait(1900)
 phase="idle"
 statusLine.textContent="${t('Simulasi selesai.', 'Simulation complete.')}"
 go.textContent="${t('Ulangi simulasi', 'Repeat simulation')}"
}`,
    }),
  }),
  // LD30
  study({
    id: 'm72a',
    component: 'list',
    topic: 'loading',
    trigger: 'press',
    goal: 'recover',
    where: 'Unggah berkas besar|Large file upload',
    title: 'Kirim ulang potongan yang belum diterima|Retry Failed Chunks',
    task: 'Jalankan unggahan, lalu ulangi bagian yang tertinggal.|Run the upload and retry the missing chunks.',
    benefit:
      'Bukti per bagian mengurangi pengiriman ulang yang tidak perlu.|Per-chunk receipts avoid redundant uploads.',
    risk: 'Jangan menandai selesai saat hanya sebagian data diterima.|Avoid marking a partial transfer as complete.',
    alternative: 'Perlihatkan nomor potongan yang masih tertunda.|Show the missing chunk numbers.',
    result:
      'Bagian dua dan lima diproses ulang. Empat bagian lain tetap terkonfirmasi.|Chunks two and five retry. The other four retain their receipts.',
    aliases: 'upload resume chunks retry progress loading',
    make: (t) => ({
      html: `<main class="panel stack"><strong>${t('Enam potongan simulasi', 'Six simulated chunks')}</strong><ol><li>1</li><li>2</li><li>3</li><li>4</li><li>5</li><li>6</li></ol><p role="status">0 / 6</p><button id="go">${t('Unggah', 'Upload')}</button></main>`,
      css: `ol{display:grid;grid-template-columns:repeat(3,1fr);gap:.55rem;margin:0;list-style:none;padding:0}li{text-align:center;padding:.7rem .35rem;background:var(--canvas);border-radius:.5rem}li.done{background:var(--line);color:var(--ink)}.missing{background:var(--line);color:var(--ink)}`,
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const receipts=new Set(),chunks=all("li")
go.onclick=async()=>{
 go.disabled=true
 if(receipts.size===6){
  receipts.clear()
  chunks.forEach((el,i)=>{el.textContent=i+1;el.className=""})
 }
 const retry=receipts.size>0
 for(const [i,chunk] of chunks.entries()){
   if(receipts.has(i))continue
   chunk.textContent=(i+1)+" …"
   await wait(205)
   const ok=retry||![1,4].includes(i)
   if(ok)receipts.add(i)
   chunk.textContent=(i+1)+(ok?" ✓":" ×")
   chunk.className=ok?"done":"missing"
   statusLine.textContent=receipts.size+" / 6 ${t('diterima', 'received')}"
 }
 go.textContent=receipts.size===6?"${t('Ulangi simulasi', 'Restart simulation')}":"${t('Ulangi 2 dan 5', 'Retry 2 and 5')}"
 go.disabled=false
}`,
    }),
  }),
  // LD31
  study({
    id: 'm77a',
    component: 'list',
    topic: 'loading',
    trigger: 'press',
    goal: 'recover',
    where: 'Kotak keluar|Outbox',
    title: 'Antrean pesan ketika tersambung kembali|Offline Outbox Drain',
    task: 'Tambahkan draf saat luring lalu aktifkan koneksi simulasi.|Queue a draft offline, then enable the simulated connection.',
    benefit:
      'Urutan pengiriman mempertahankan konteks percakapan.|Sending in order preserves conversation context.',
    risk: 'Mengulang seluruh antrean dapat membuat duplikat.|Replaying every entry can produce duplicates.',
    alternative:
      'Tandai setiap pesan dengan identitas dan statusnya.|Show an identifier and status for each message.',
    result:
      'Pesan keluar satu per satu. Sambungan berulang tidak membuat baris tambahan.|Messages drain one at a time. Reconnecting does not create extra rows.',
    aliases: 'offline sync outbox drain loading retry queue',
    make: (t) => ({
      html: `<main class="panel stack"><button id="go" class="soft">${t('Tambah draf contoh', 'Queue sample draft')}</button><button id="connection" aria-pressed="false">${t('Koneksi simulasi', 'Simulated connection')}</button><p role="status">${t('Luring', 'Offline')}</p><ol></ol></main>`,
      css: `main{max-width:22rem}ol{margin:0;padding-left:1.6rem}li{padding:.35rem}button[aria-pressed=true]{background:var(--ink);text-decoration:underline;color:white}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const toggle=one("#connection"),queue=new Map(),sent=new Set()
let online=false,busy=false
async function drain(){
 if(!online||busy)return
 busy=true
 for(const [id,entry] of queue){
   if(!online)break
   if(sent.has(id))continue
   entry.textContent="${t('Mengirim…', 'Sending…')}"
   await wait(640)
   if(!online){entry.textContent="${t('Menunggu', 'Queued')}";break}
   sent.add(id)
   entry.textContent="${t('Terkirim di demo', 'Sent in demo')}"
 }
 busy=false
}
go.onclick=()=>{
 const entry=document.createElement("li")
 entry.textContent="${t('Menunggu', 'Queued')}"
 queue.set(queue.size+1,entry)
 one("ol").append(entry)
 go.disabled=queue.size>=8
 drain()
}
toggle.onclick=()=>{
 online=!online
 toggle.setAttribute("aria-pressed",String(online))
 statusLine.textContent=online?"${t('Tersambung', 'Connected')}":"${t('Luring', 'Offline')}"
 drain()
}
go.click()`,
    }),
  }),
  // LD32
  study({
    id: 'm78a',
    component: 'message',
    topic: 'loading',
    trigger: 'press',
    goal: 'recover',
    where: 'Catatan bersama|Shared notes',
    title: 'Sinkronisasi berhenti untuk memilih versi|Manual Sync Conflict',
    task: 'Bandingkan dua catatan berbeda lalu pilih versi yang dipertahankan.|Compare conflicting notes and choose which one to retain.',
    benefit:
      'Menampilkan kedua perubahan membantu mencegah kehilangan isi.|Showing both edits helps prevent losing content.',
    risk: 'Hindari menimpa perubahan lokal otomatis.|Avoid silently replacing local edits.',
    alternative: 'Berikan opsi mempertahankan kedua versi.|Offer to keep both versions.',
    result:
      'Hasil sesuai pilihan dan kedua sumber simulasi tetap tersedia untuk dibandingkan.|The result follows the choice and both sample sources remain available.',
    aliases: 'manual sync conflict offline version merge loading',
    make: (t) => ({
      html: `<main class="panel stack"><strong>${t('Konflik versi · Simulasi', 'Version conflict · Simulation')}</strong><button class="soft">${t('Lokal', 'Local')} · 09.30</button><button class="soft">Server · 10.00</button><button>${t('Simpan keduanya', 'Keep both')}</button><p role="status">${t('Sinkronisasi ditahan.', 'Sync on hold.')}</p></main>`,
      css: `main{max-width:22rem}button[aria-pressed=true]{outline-offset:3px;text-decoration:underline;border-left:5px solid var(--ink)}p{min-height:3rem}`,
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const choices=all("button")
let version=0
choices.forEach((choice,i)=>{
 choice.setAttribute("aria-pressed","false")
 choice.onclick=async()=>{
  const ticket=++version
  choices.forEach(other=>other.setAttribute("aria-pressed",String(other===choice)))
  statusLine.textContent="${t('Menyelesaikan simulasi…', 'Resolving simulation…')}"
  await wait(480)
  if(ticket!==version)return
  statusLine.textContent="${t('Hasil', 'Result')} · "+["09.30","10.00","09.30 / 10.00"][i]
 }
})`,
    }),
  }),
]
