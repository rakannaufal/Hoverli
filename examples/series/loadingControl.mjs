import { study } from './study.mjs'

export const loadingControl = [
  // LD56
  study({
    id: 'c25b',
    component: 'panel',
    topic: 'loading',
    trigger: 'input',
    goal: 'feedback',
    where: 'Panel laporan|Report panes',
    title: 'Indikator untuk permintaan bersama|Shared Request Spinner',
    task: 'Aktifkan dua panel lalu lepaskan satu sebelum laporan siap.|Turn on both panes, then remove one before the report is ready.',
    benefit:
      'Pekerjaan bersama menghindari pengambilan data yang sama berulang kali.|Sharing a job avoids fetching identical data twice.',
    risk: 'Membatalkan terlalu awal membuat panel lain kehilangan hasilnya.|Cancelling too soon deprives the other pane of data.',
    alternative:
      'Batalkan permintaan hanya setelah pelanggan terakhir berhenti.|Only abort the request when the last subscriber leaves.',
    result:
      'Dua panel menunggu satu pekerjaan lokal. Mematikan keduanya membatalkan pekerjaan itu.|Two panes wait for one local task. Turning both off cancels that task.',
    aliases: 'shared request deduplicate spinner loading abort controller permintaan bersama',
    make: (t) => ({
      html: `<main class="stack"><section class="panel"><label class="row"><input type="checkbox">${t('Ringkasan', 'Summary')}</label><p></p></section><section class="panel"><label class="row"><input type="checkbox">${t('Rincian', 'Breakdown')}</label><p></p></section><p role="status"></p></main>`,
      css: `input{width:1.3rem;margin:0}p{margin:0}section p{min-height:1.5rem}section[aria-busy=true] p:before{display:inline-block;content:"";width:12px;height:12px;margin-right:.7rem;vertical-align:-.1rem;border:3px solid var(--ink);border-top-color:transparent;border-radius:50%;animation:spin .75s linear infinite}@keyframes spin{to{rotate:360deg}}`,
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
const statusLine = document.querySelector("[role=status]");
const boxes=all("input"),panes=all("section")
let controller,report,generation=0
function request(signal){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>resolve([16,24]),2300)
  signal.addEventListener("abort",()=>{clearTimeout(timer);reject(signal.reason)},{once:true})
 })
}
function update(){
 const count=boxes.filter(box=>box.checked).length
 if(!count){
  controller?.abort()
  controller=report=null
 }else if(!controller&&!report){
  const job=new AbortController()
  controller=job;generation++
  request(job.signal).then(data=>{
   if(job!==controller)return
   report=data;controller=null;update()
  }).catch(error=>{if(!job.signal.aborted)statusLine.textContent=error.message})
 }
 panes.forEach((pane,i)=>{
  const active=boxes[i].checked
  pane.setAttribute("aria-busy",active&&!!controller)
  pane.querySelector("p").textContent=!active?"${t('Tidak aktif', 'Inactive')}":!report?"${t('Memuat laporan…', 'Loading report…')}":i?report.join(" + "):"${t('Total', 'Total')} "+(report[0]+report[1])
 })
 statusLine.textContent="${t('Pekerjaan lokal', 'Local job')} "+generation+" · "+count+" ${t('panel aktif', 'active panes')}"
}
boxes.forEach(input=>input.onchange=update)
window.onpagehide=()=>controller?.abort()
update()`,
    }),
  }),
  // LD57
  study({
    id: 'k79b',
    component: 'table',
    topic: 'loading',
    trigger: 'press',
    goal: 'feedback',
    where: 'Impor tabel|Table import',
    title: 'Kepala tabel stabil saat impor|Streaming Table Header Lock',
    task: 'Mulai aliran baris lalu hentikan sebelum selesai. Coba lagi dengan data baru.|Start the row stream, stop it early, then try a fresh run.',
    benefit:
      'Lebar kolom tetap menjaga judul dan data sejajar selama pemuatan.|Fixed widths keep column headers and data aligned as rows arrive.',
    risk: 'Tabel yang terus bertambah dapat memindahkan posisi baca.|An ever-growing table can displace the reading position.',
    alternative:
      'Sediakan cuplikan terbatas dan kendali berhenti.|Offer a bounded sample with a stop control.',
    result:
      'Baris baru mengisi tabel tanpa mengubah lebar kolom. Berhenti mempertahankan baris yang sudah diterima.|Rows arrive without changing column width. Stop preserves the received records.',
    aliases: 'streaming table import header fixed loading baris tabel',
    make: (t) => ({
      html: `<main class="panel stack"><div class="row"><button id="go">${t('Mulai impor', 'Start import')}</button><button class="soft" id="stop" disabled>${t('Hentikan', 'Stop')}</button></div><div class="stage" role="region" tabindex="0" aria-label="${t('Data impor simulasi', 'Simulated import data')}"><table><thead><tr><th scope="col">${t('Kota', 'City')}</th><th scope="col">${t('Unit', 'Units')}</th></tr></thead><tbody></tbody></table></div><p role="status">${t('Sampel lokal', 'Local sample')}</p></main>`,
      css: `.stage{max-height:12rem;overflow:auto;scrollbar-gutter:stable;min-height:8rem}table{width:100%;table-layout:fixed;text-align:left;border-spacing:0}th,td{padding:.75rem .25rem;border-bottom:1px solid var(--line);overflow-wrap:anywhere}th{position:sticky;top:0;background:var(--second)}th:last-child,td:last-child{width:36%;text-align:right;font-variant-numeric:tabular-nums}button{padding-inline:.8rem}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const stopButton=one("#stop"),body=one("tbody")
const data=["Palu","Banjarmasin","Solo","Pangkalpinang","Medan","Ambon","Madiun","Sorong"]
let active
function stream(){
 let index=0,timer
 return new ReadableStream({
  start(controller){
   timer=setInterval(()=>{
    controller.enqueue([data[index],(index+1)*9])
    if(++index===data.length){clearInterval(timer);controller.close()}
   },380)
  },
  cancel(){clearInterval(timer)}
 })
}
function finish(stopped){
 active=null
 go.removeAttribute("aria-disabled")
 if(document.activeElement===stopButton)go.focus()
 stopButton.disabled=true
 statusLine.textContent=(stopped?"${t('Dihentikan', 'Stopped')}":"${t('Selesai', 'Complete')}")+" · "+body.rows.length+" ${t('baris', 'rows')}"
}
go.onclick=async()=>{
 if(active)return
 body.replaceChildren()
 const job=stream().getReader()
 active=job;stopButton.disabled=false
 go.setAttribute("aria-disabled",true)
 statusLine.textContent="${t('Mengimpor…', 'Importing…')}"
 while(job===active){
  const {done,value}=await job.read()
  if(job!==active)return
  if(done){finish(false);break}
  const row=body.insertRow()
  value.forEach(cell=>row.insertCell().textContent=cell)
 }
}
stopButton.onclick=()=>{active?.cancel();finish(true)}
window.onpagehide=()=>active?.cancel()`,
    }),
  }),
  // LD58
  study({
    id: 'c24b',
    component: 'field',
    topic: 'loading',
    trigger: 'press',
    goal: 'recover',
    where: 'Draf lapangan|Field notes',
    title: 'Dari draf lokal ke konfirmasi|Save-While-Offline Handoff',
    task: 'Simpan catatan dalam simulasi luring, lalu aktifkan koneksi dan sunting sekali lagi.|Save a note in simulated offline mode, reconnect, then edit it again.',
    benefit:
      'Memisahkan salinan lokal dan konfirmasi membantu menilai risiko kehilangan data.|Separating a local copy from confirmation clarifies data-loss risk.',
    risk: 'Salinan memori hilang saat halaman ditutup dan tidak memberi jaminan penyimpanan permanen.|An in-memory copy is lost when the page closes and provides no durability guarantee.',
    alternative:
      'Gunakan penyimpanan persisten dan tanda terima server pada aplikasi sebenarnya.|Use durable storage and server acknowledgments in a real application.',
    result:
      'Hanya revisi yang telah disimpan dapat dikonfirmasi. Suntingan lebih baru tetap ditandai.|Only a saved revision can be acknowledged. Later edits remain flagged.',
    aliases: 'offline drafts sync confirmation local pending luring sinkronisasi',
    make: (t) => ({
      html: `<main class="panel stack"><label for="note">${t('Catatan lapangan', 'Field note')}</label><textarea id="note" maxlength="180" rows="2">${t('Hujan di pos tiga.', 'Rain at post three.')}</textarea><label class="row"><input type="checkbox">${t('Koneksi simulasi aktif', 'Simulated connection online')}</label><button id="go">${t('Simpan draf', 'Save draft')}</button><p role="status"></p><small>${t('Simulasi di memori. Data hilang saat ditutup.', 'Memory simulation. Closing discards the data.')}</small></main>`,
      css: `input{margin:0;width:1.25rem}textarea{resize:vertical}p{margin:0;padding-inline-start:.6rem;border-inline-start:3px solid var(--ink)}p.synced{border-color:var(--ink)}small{color:var(--ink)}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const connected=one("input"),note=one("textarea")
let saved,revision=0,ack=0,timer
function status(){
 const dirty=!saved||note.value!==saved.value
 const pending=saved&&ack!==saved.id
 statusLine.classList.toggle("synced",!pending&&!dirty)
 const state=!saved?"":pending?connected.checked?"${t('Menunggu konfirmasi', 'Awaiting confirmation')}":"${t('Hanya di memori', 'Memory only')}":"${t('Konfirmasi simulasi', 'Simulated acknowledgment')}"
 statusLine.textContent=(state?state+" #"+saved.id:"")+(dirty?(state?" · ":"")+"${t('Suntingan belum disimpan', 'Unsaved edits')}":"")
}
function sync(){
 clearTimeout(timer)
 status()
 if(!connected.checked||!saved||ack===saved.id)return
 const id=saved.id
 timer=setTimeout(()=>{
  if(connected.checked&&id===saved.id){ack=id;status()}
 },1200)
}
go.onclick=()=>{
 if(!note.value.trim()){statusLine.classList.remove("synced");statusLine.textContent="${t('Isi catatan terlebih dahulu.', 'Enter a note first.')}";note.focus();return}
 if(note.value!==saved?.value)saved={value:note.value,id:++revision}
 sync()
}
connected.onchange=sync
note.oninput=status
window.onpagehide=()=>clearTimeout(timer)
status()`,
    }),
  }),
  // LD59
  study({
    id: 'c14b',
    component: 'progress',
    topic: 'loading',
    trigger: 'press',
    goal: 'navigate',
    where: 'Pengaturan aplikasi|App setup',
    title: 'Langkah opsional yang dilewati|Optional Stage Bypass',
    task: 'Putuskan apakah ingin menyertakan tur, lalu jalankan pengaturan.|Choose whether to include the tour and run setup.',
    benefit:
      'Status terpisah menjelaskan mengapa sebuah langkah tidak dikerjakan.|A distinct state explains why a step did not run.',
    risk: 'Menghitung langkah yang dilewati sebagai pekerjaan selesai menyesatkan.|Counting skipped steps as completed work is misleading.',
    alternative:
      'Hitung hanya langkah wajib dan opsi yang dipilih.|Count only required steps and chosen options.',
    result:
      'Tur yang dilewati mendapat label sendiri. Jumlah akhir selalu sesuai pekerjaan aktual.|A skipped tour gets its own label. The final count always matches actual work.',
    aliases: 'skip optional step progress tracker bypass lewati langkah',
    make: (t) => ({
      html: `<main class="panel stack"><label class="row"><input type="checkbox">${t('Sertakan tur', 'Include tour')}</label><ol><li>${t('Profil', 'Profile')}<b></b></li><li>${t('Tur', 'Tour')}<b></b></li><li>${t('Preferensi', 'Preferences')}<b></b></li></ol><progress value="0" max="2" aria-label="${t('Pengaturan simulasi', 'Simulated setup')}"></progress><button id="go">${t('Jalankan simulasi', 'Run simulation')}</button><output></output></main>`,
      css: `input{width:1.3rem;margin:0}progress{width:100%;accent-color:var(--ink)}ol{margin:0;padding:0;list-style:none}li{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.5rem;padding:.65rem 0;border-bottom:1px solid var(--line)}b{font-size:.88rem;color:var(--ink)}b.skipped{color:var(--ink);font-weight:500}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const include=one("input"),steps=all("b"),meter=one("progress")
function clear(){
 meter.max=include.checked?3:2;meter.value=0
 steps.forEach(b=>{b.textContent="${t('Menunggu', 'Waiting')}";b.className=""})
 one("output").textContent="0 / "+meter.max
}
go.onclick=async()=>{
 if(include.disabled)return
 clear()
 go.setAttribute("aria-disabled",true);include.disabled=true
 for(const [i,node] of steps.entries()){
  if(i===1&&!include.checked){
   node.textContent="${t('Dilewati', 'Skipped')}"
   node.className="skipped"
   continue
  }
  node.textContent="${t('Berjalan', 'Running')}"
  await wait(600)
  node.textContent="${t('Selesai', 'Done')}"
  meter.value++
  one("output").textContent=meter.value+" / "+meter.max
 }
 include.disabled=false
 go.removeAttribute("aria-disabled")
}
include.onchange=clear
clear()`,
    }),
  }),
  // LD60
  study({
    id: 'c21c',
    component: 'image',
    topic: 'loading',
    trigger: 'press',
    goal: 'explore',
    where: 'Pratinjau jarak jauh|Remote preview',
    title: 'Kualitas gambar bertahap|Preview Quality Ladder',
    task: 'Mulai pemuatan dengan dan tanpa hemat data. Bandingkan lebar gambar sumber.|Start loading with and without data saving. Compare source widths.',
    benefit:
      'Mengganti gambar setelah dekode mempertahankan pratinjau saat versi berikutnya disiapkan.|Replacing an image after decoding preserves the preview until the next version is ready.',
    risk: 'Penghematan tidak terjadi jika semua resolusi sudah diminta di awal.|Data saving fails when all resolutions are requested upfront.',
    alternative:
      'Pilih satu sumber sesuai kebutuhan melalui srcset dan sizes.|Select an appropriate single source with srcset and sizes.',
    result:
      'Versi hemat berhenti pada 288 piksel. Versi penuh berlanjut ke gambar 1.320 piksel.|The saver stops at 288 pixels. Full mode continues to the 1,320-pixel image.',
    aliases: 'image preview progressive decode data saver hemat data resolusi',
    make: (t) => ({
      html: `<main class="panel stack"><img src="ridge-small.webp" alt="${t('Punggung bukit saat senja', 'Ridge at dusk')}"><label class="row"><input type="checkbox">${t('Hemat data', 'Save data')}</label><button id="go">${t('Muat bertahap', 'Load in stages')}</button><p role="status">32 px</p></main>`,
      css: `img{width:100%;aspect-ratio:1320/715;object-fit:cover;border-radius:.75rem}input{width:1.3rem;margin:0}p{font-variant-numeric:tabular-nums}`,
      assets: ['ridge-small.webp', 'ridge-medium.webp', 'ridge.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const field=one("input"),image=one("img")
let run=0
field.checked=!!navigator.connection?.saveData
function reset(){
 run++
 image.src="ridge-small.webp"
 statusLine.textContent="32 px"
}
field.onchange=reset
go.onclick=async()=>{
 reset()
 const version=run
 const sources=field.checked?["ridge-medium.webp"]:["ridge-medium.webp","ridge.webp"]
 for(const source of sources){
  await wait(480)
  if(version!==run)return
  const next=new Image()
  next.src=source
  try{
   await next.decode()
   if(version!==run)return
   image.src=source
   if(!reduce.matches)image.animate({opacity:[.82,1]},{duration:260})
   statusLine.textContent=next.naturalWidth+" px"
  }catch{
   if(version===run)statusLine.textContent="${t('Gambar berikutnya gagal. Coba lagi.', 'Next image failed. Try again.')}"
   return
  }
 }
}`,
    }),
  }),
]
