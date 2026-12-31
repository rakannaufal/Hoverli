import { study } from './study.mjs'

export const jobs = [
  // LD23
  study({
    id: 'c45a',
    component: 'list',
    topic: 'loading',
    trigger: 'press',
    goal: 'feedback',
    where: 'Antrean ekspor|Export queue',
    title: 'Posisi antrean mengikuti giliran|Queue Position Updates',
    task: 'Majukan satu pekerjaan tiap kali.|Complete one job at a time.',
    benefit:
      'Posisi aktual memberi gambaran antrean tanpa menebak durasi.|Real queue positions communicate progress without predicting duration.',
    risk: 'Nomor urut bukan perkiraan menit.|A position is not a time estimate.',
    alternative: 'Sebutkan jumlah pekerjaan di depan.|Show the number of jobs ahead.',
    result:
      'Posisi berubah dari tiga menjadi satu sebelum pekerjaan sendiri selesai.|Position changes from third to first before the current job completes.',
    aliases: 'queue position loading jobs',
    make: (t) => ({
      html: `<main class="panel stack"><strong>${t('Antrean ekspor simulasi', 'Simulated export queue')}</strong><ol><li>PDF 01</li><li>PDF 02</li><li>${t('PDF saya', 'My PDF')}</li></ol><p role="status">${t('Posisi', 'Position')} 3</p><button id="go">${t('Selesaikan satu', 'Complete one')}</button></main>`,
      css: `main{max-width:23rem}ol{margin:0;padding-left:1.4rem}li{padding:.45rem .6rem;border-radius:.4rem;margin:.24rem 0;background:var(--wash)}li:last-child{color:white;background:var(--ink)}li.done{background:var(--canvas);text-decoration:line-through;color:var(--ink)}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const jobs=all("li")
let position=3
go.onclick=()=>{
 if(!position){
   position=3
   jobs.forEach(el=>el.classList.remove("done"))
 }else{
   jobs[3-position].classList.add("done")
   position--
 }
 statusLine.textContent=position?"${t('Posisi', 'Position')} "+position:"${t('PDF siap di demo', 'Demo PDF ready')}"
 go.textContent=position?"${t('Selesaikan satu', 'Complete one')}":"${t('Mulai ulang', 'Reset')}"
}`,
    }),
  }),
  // LD24
  study({
    id: 'c46a',
    component: 'progress',
    topic: 'loading',
    trigger: 'press',
    goal: 'feedback',
    where: 'Unduh materi|Course download',
    title: 'Penanda unduhan yang dapat dijeda|Frozen Transfer Marker',
    task: 'Mulai, jeda di tengah lalu lanjutkan unduhan simulasi.|Start, pause midway and resume the simulated download.',
    benefit:
      'Menahan posisi terakhir menunjukkan pekerjaan yang dipertahankan.|Holding the last position shows retained work.',
    risk: 'Jangan menawarkan lanjut jika layanan hanya bisa mulai ulang.|Offer resume only when the service supports it.',
    alternative:
      'Perlihatkan jumlah data dan label jeda.|Show the transferred amount with a paused label.',
    result:
      'Nilai berhenti saat dijeda lalu berlanjut dari angka yang sama.|The value freezes when paused and resumes from that count.',
    aliases: 'pause resume download checkpoint loading',
    make: (t) => ({
      html: `<main class="panel stack"><label for="amount">${t('Materi kelas · Simulasi', 'Course files · Simulation')}</label><progress value="0" max="20" id="amount"></progress><span>0 / 20 MiB</span><p role="status">${t('Siap', 'Ready')}</p><button id="go">${t('Mulai', 'Start')}</button></main>`,
      css: `progress{width:100%;accent-color:var(--ink)}.paused{accent-color:var(--ink)}span{font-variant-numeric:tabular-nums}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const bar=one("progress")
let timer=0
function stop(complete){
 clearInterval(timer)
 timer=0
 statusLine.textContent=complete?"${t('Selesai', 'Complete')}":"${t('Dijeda', 'Paused')}"
 bar.classList.toggle("paused",!complete)
 go.textContent=complete?"${t('Ulangi', 'Restart')}":"${t('Lanjutkan', 'Resume')}"
}
go.onclick=()=>{
 if(timer)return stop(false)
 if(bar.value===bar.max){bar.value=0;one("span").textContent="0 / 20 MiB"}
 bar.classList.remove("paused")
 statusLine.textContent="${t('Mengunduh…', 'Downloading…')}"
 go.textContent="${t('Jeda', 'Pause')}"
 timer=setInterval(()=>{
   bar.value++
   one("span").textContent=bar.value+" / 20 MiB"
   if(bar.value===bar.max)stop(true)
 },300)
}
window.onpagehide=()=>clearInterval(timer)`,
    }),
  }),
  // LD25
  study({
    id: 'c78a',
    component: 'panel',
    topic: 'loading',
    trigger: 'press',
    goal: 'recover',
    where: 'Ringkasan tim|Team overview',
    title: 'Coba ulang pada panel yang gagal|Partial Widget Retry',
    task: 'Muat ringkasan, ubah periode pada panel pertama lalu ulangi panel kedua.|Load the overview, change the first period and retry the second panel.',
    benefit:
      'Kegagalan sebagian tidak perlu menghalangi panel yang siap.|A partial failure can leave useful panels interactive.',
    risk: 'Memuat ulang seluruh halaman menghapus pilihan yang masih relevan.|Reloading everything discards useful choices.',
    alternative: 'Tampilkan pesan dan coba ulang per panel.|Provide an error and retry per pane.',
    result:
      'Panel kedua pulih tanpa mereset pilihan periode pertama.|The second pane recovers without resetting the first period.',
    aliases: 'partial loading error widget retry',
    make: (t) => ({
      html: `<main class="stack"><button id="go">${t('Muat data simulasi', 'Load sample data')}</button><div><section><h2>${t('Tugas', 'Tasks')}</h2><button class="soft" id="period" aria-pressed="false">${t('Pekan lalu', 'Last week')}</button><p id="count"></p></section><section><h2>${t('Tim', 'Team')}</h2><p role="status">${t('Belum dimuat', 'Not loaded')}</p><button id="retry" hidden>${t('Ulangi', 'Retry')}</button></section></div></main>`,
      css: `main div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr));gap:.7rem}section{background:white;padding:1rem;border-radius:.8rem}h2{font-size:1.05rem}p{margin-top:.7rem}#count{font-size:2rem}button[aria-pressed=true]{text-decoration:underline}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const retry=one("#retry"),period=one("#period")
let ready=false
function display(){one("#count").textContent=ready?(period.getAttribute("aria-pressed")==="true"?"15":"22"):""}
period.onclick=()=>{
 period.setAttribute("aria-pressed",String(period.getAttribute("aria-pressed")==="false"))
 display()
}
go.onclick=async()=>{
 go.disabled=true
 retry.hidden=true
 statusLine.textContent="${t('Memuat…', 'Loading…')}"
 const [tasks,team]=await Promise.allSettled([wait(200),wait(500).then(()=>{throw Error("Offline")})])
 ready=tasks.status==="fulfilled"
 display()
 if(team.status==="rejected"){
  statusLine.textContent="${t('Tim gagal dimuat.', 'Team unavailable.')}"
  retry.hidden=false
 }
 go.disabled=false
}
retry.onclick=async()=>{
 retry.disabled=go.disabled=true
 statusLine.textContent="${t('Mencoba…', 'Retrying…')}"
 await wait(460)
 statusLine.textContent="${t('6 anggota', '6 members')}"
 const moveFocus=document.hasFocus()&&[document.body,retry].includes(document.activeElement)
 retry.hidden=true
 retry.disabled=go.disabled=false
 if(moveFocus)go.focus()
}`,
    }),
  }),
  // LD26
  study({
    id: 'c84a',
    component: 'button',
    topic: 'loading',
    trigger: 'press',
    goal: 'prevent',
    where: 'Permintaan kode uji|Test code request',
    title: 'Batas permintaan dengan waktu buka|Rate Limit Unlock',
    task: 'Ajukan kode simulasi lalu perhatikan jedanya. Buka bantuan tanpa menunggu.|Request a simulated code, then open help during the cooldown.',
    benefit:
      'Menampilkan batas waktu yang diketahui mengurangi percobaan beruntun.|Showing a known retry window discourages repeated requests.',
    risk: 'Hitung mundur di klien tidak menggantikan pembatasan di server.|A client timer cannot enforce a server limit.',
    alternative:
      'Sediakan bantuan ketika permintaan belum diizinkan.|Offer help while the request is unavailable.',
    result:
      'Tombol baru aktif setelah empat detik. Tidak ada kode sungguhan yang dikirim.|The button unlocks after four seconds. No real code is sent.',
    aliases: 'retry after rate limit loading cooldown',
    make: (t) => ({
      html: `<main class="stack"><h1><svg aria-hidden="true" viewBox="0 0 80 80" width="60" height="60"><circle cx="40" cy="40" r="39" stroke="var(--line)" fill="var(--second)"/><path d="M22 26H58Q62 26 62 30V51Q62 55 58 55H22Q18 55 18 51V30Q18 26 22 26ZM19 29L37 42Q40 44 43 42L61 29" fill="white" stroke="var(--accent)" stroke-width="3"/></svg>${t('Kode verifikasi', 'Verification code')}</h1><button id="go">${t('Minta kode uji', 'Request test code')}</button><span role="status">${t('Tidak ada pengiriman nyata.', 'No real delivery.')}</span><details><summary>${t('Bantuan', 'Help')}</summary>${t('Periksa alamat dan folder spam sebelum mencoba lagi.', 'Check the address and spam folder before trying again.')}</details></main>`,
      css: `main{max-width:23rem;text-align:center;gap:.7rem}h1{display:flex;justify-content:center;align-items:center;gap:.8rem;font-size:clamp(1.4rem,5vw,1.9rem)}summary{min-height:44px;color:var(--accent);padding:.55rem}#go{font-size:1.15rem;min-height:58px}#go:disabled{cursor:wait;background:var(--second);border-color:var(--line);color:var(--accent);opacity:1}span{font-size:.9rem;color:var(--muted)}`,
      js: `const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const label=go.textContent
let deadline=0
go.onclick=()=>{
 if(Date.now()<deadline)return
 const retryAfter=4
 deadline=Date.now()+retryAfter*1000
 go.disabled=true
 statusLine.textContent="${t('Batas sementara · Simulasi', 'Temporary limit · Simulation')}"
 function tick(){
  const left=Math.ceil((deadline-Date.now())/1000)
  if(left>0){
    go.textContent="${t('Coba lagi dalam', 'Retry in')} "+left+" s"
    setTimeout(tick,250)
  }else{
    go.textContent=label
    go.disabled=false
    statusLine.textContent="${t('Siap dicoba lagi.', 'Ready to retry.')}"
  }
 }
 tick()
}`,
    }),
  }),
  // LD27
  study({
    id: 'c95a',
    component: 'list',
    topic: 'loading',
    trigger: 'press',
    goal: 'recover',
    where: 'Impor kontak|Contact import',
    title: 'Pisahkan hasil impor yang gagal|Batch Result Split',
    task: 'Impor tiga baris simulasi, perbaiki satu baris lalu ulangi.|Import three sample rows, repair one row and retry.',
    benefit:
      'Memisahkan kegagalan menyoroti alasan dan tindakan pemulihan.|Separating failures exposes their reasons and remedies.',
    risk: 'Jangan memasukkan ulang baris yang sudah lolos.|Do not resubmit accepted rows.',
    alternative:
      'Tandai baris bermasalah beserta alasan singkat.|Mark problematic rows with concise reasons.',
    result:
      'Dua kontak berhasil lebih dahulu. Setelah koreksi terdapat tiga kontak unik.|Two contacts pass first. Repairing the last gives three unique contacts.',
    aliases: 'bulk import partial failure loading',
    make: (t) => ({
      html: `<main class="panel stack"><button id="go">${t('Impor contoh', 'Import sample')}</button><section><h2>${t('Berhasil', 'Accepted')}</h2><ul></ul></section><section hidden><h2>${t('Perlu koreksi', 'Needs correction')}</h2><p>03 · ${t('Nama kosong', 'Missing name')}</p><button id="retry" class="soft">${t('Isi Dina dan ulangi', 'Fill Dina and retry')}</button></section><p role="status">${t('3 baris contoh', '3 sample rows')}</p></main>`,
      css: `h2{font-size:1.1rem}section{padding-left:.8rem;border-left:3px solid var(--ink)}section+section{border-color:var(--ink)}ul{margin:0;padding-left:1rem}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const list=one("ul"),failed=one("section+section")
const incoming=new Map([[1,"Tari"],[2,"Lina"],[3,""]])
const accepted=new Set()
async function processRows(){
 all("button").forEach(btn=>btn.disabled=true)
 statusLine.textContent="${t('Memeriksa…', 'Checking…')}"
 await wait(420)
 for(const [id,name] of incoming){
   if(accepted.has(id)||!name)continue
   const li=document.createElement("li")
   li.textContent=name
   list.append(li)
   accepted.add(id)
 }
 const moveFocus=document.hasFocus()&&[document.body,one("#retry")].includes(document.activeElement)
 failed.hidden=accepted.size===incoming.size
 statusLine.textContent=accepted.size+" / 3 ${t('berhasil', 'accepted')}"
 all("button").forEach(btn=>btn.disabled=false)
 if(failed.hidden&&moveFocus)go.focus()
}
go.onclick=()=>{accepted.clear();list.replaceChildren();incoming.set(3,"");processRows()}
one("#retry").onclick=()=>{incoming.set(3,"Dina");processRows()}`,
    }),
  }),
]
