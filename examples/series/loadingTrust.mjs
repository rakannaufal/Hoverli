import { study } from './study.mjs'

export const loadingTrust = [
  // LD51
  study({
    id: 'c21b',
    component: 'image',
    topic: 'loading',
    trigger: 'press',
    goal: 'navigate',
    where: 'Peta kampus|Campus map',
    title: 'Petak pusat dimuat pertama|First Useful Tile',
    task: 'Muat peta simulasi lalu pindah kampus sebelum petak terluar selesai.|Load the simulated map and switch campuses before the outer tiles complete.',
    benefit:
      'Tujuan utama dapat dikenali sebelum seluruh peta tersedia.|The primary destination becomes clear before the full map arrives.',
    risk: 'Petak lama bisa muncul di peta baru jika antrean tidak dibatalkan.|Stale tiles can leak into a new map if the queue is not cancelled.',
    alternative:
      'Tampilkan nama kampus dan petunjuk arah dalam teks.|Offer the campus name and textual directions.',
    result:
      'Petak pusat terbuka dahulu, disusul empat sisi lalu sudut. Perpindahan membatalkan antrean lama.|Center first, then four neighbors and corners. Switching cancels the old queue.',
    aliases: 'map tiles center progressive loading peta petak',
    make: (t) => ({
      html: `<main class="panel stack"><h1></h1><svg viewBox="0 0 300 210" aria-hidden="true"><rect width="300" height="210" fill="#deeadb"/><g id="map"><path fill="none" stroke="#8abbd5" stroke-width="24" d="M-10 76Q70 30 120 135T315 179"/><path fill="none" stroke="#fff" stroke-width="13" d="M-5 101L305 111M101 -5L125 220M236 -4L195 215"/><path fill="#b4835c" d="M17 9h62v25H17zM30 146h44v40H30zM138 28h56v30h-56zM249 37h43v44h-43zM241 125h29v26h-29zM121 166h46v26h-46z"/></g><circle cx="150" cy="105" r="13" stroke="white" stroke-width="5" fill="#144d8b"/><g id="cover"></g></svg><div class="row"><button id="go">${t('Muat peta', 'Load map')}</button><button class="soft" id="switch">${t('Ganti kampus', 'Switch campus')}</button></div><p role="status">${t('Peta simulasi', 'Simulated map')}</p></main>`,
      css: `svg{width:100%;border-radius:.7rem}h1{font-size:1.3rem;margin:0}#cover rect{fill:var(--line);stroke:#fff;stroke-width:2;transition:opacity .18s}#cover .ready{opacity:0}button{font-size:.93rem;padding:.6rem .75rem}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const cover=one("#cover"),map=one("#map")
let campus=0,timer
const tiles=Array.from({length:9},(_,i)=>{
 const x=i%3,y=Math.floor(i/3)
 const tile=document.createElementNS(cover.namespaceURI,"rect")
 tile.setAttribute("x",100*x);tile.setAttribute("y",70*y)
 tile.setAttribute("width",100);tile.setAttribute("height",70)
 cover.append(tile)
 return {tile,distance:Math.abs(x-1)+Math.abs(y-1)}
}).sort((a,b)=>a.distance-b.distance)
function load(){
 clearTimeout(timer)
 one("h1").textContent=campus?"${t('Kampus selatan', 'South campus')}":"${t('Kampus utara', 'North campus')}"
 map.setAttribute("transform",campus?"rotate(180 150 105)":"rotate(0)")
 tiles.forEach(({tile})=>tile.classList.remove("ready"))
 let count=0
 function show(){
  tiles[count++].tile.classList.add("ready")
  statusLine.textContent="${t('Simulasi petak', 'Tile simulation')} · "+count+" / 9"
  if(count<9)timer=setTimeout(show,200)
 }
 show()
}
one("#switch").onclick=()=>{campus=1-campus;load()}
go.onclick=load
one("h1").textContent="${t('Kampus utara', 'North campus')}"
tiles.slice(0,5).forEach(({tile})=>tile.classList.add("ready"))
window.onpagehide=()=>clearTimeout(timer)`,
    }),
  }),
  // LD52
  study({
    id: 'c15b',
    component: 'list',
    topic: 'loading',
    trigger: 'press',
    goal: 'feedback',
    where: 'Impor aset|Asset import',
    title: 'Progres tanpa menghitung salinan|Deduplicated Upload Meter',
    task: 'Mulai impor dan hapus satu salinan ketika proses berjalan.|Start the import and remove one copy while it is running.',
    benefit:
      'Menghitung pekerjaan unik mencegah total yang terlalu besar.|Counting unique jobs prevents inflated totals.',
    risk: 'Kesamaan nama berkas belum membuktikan kesamaan isi.|Matching filenames do not prove matching contents.',
    alternative:
      'Bandingkan sidik isi terverifikasi sebelum menghapus duplikasi nyata.|Verify content fingerprints before deduplicating real uploads.',
    result:
      'Tiga nama menggunakan dua pekerjaan. Menghapus satu salinan tidak mengulang proses utama.|Three names share two jobs. Removing one copy keeps the original job alive.',
    aliases: 'deduplication upload meter dedupe salinan duplikat',
    make: (t) => ({
      html: `<main class="panel stack"><h1>${t('Impor aset simulasi', 'Simulated asset import')}</h1><ul><li>logo.svg · 8 KB</li><li>logo-2.svg · 8 KB</li><li>cover.svg · 16 KB</li></ul><progress value="0" max="24" aria-label="${t('Data unik', 'Unique data')}"></progress><p role="status"></p><div class="row"><button id="go">${t('Impor', 'Import')}</button><button id="copy" class="soft" aria-pressed="true">${t('Sertakan salinan', 'Include copy')}</button></div></main>`,
      css: `h1{font-size:1.32rem}p,h1,ul{margin:0}ul{padding-inline-start:1.35rem}li{padding:.26rem 0}progress{width:100%;accent-color:var(--blue)}button[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--ink);text-decoration:underline;text-underline-offset:.2em}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const files=[{hash:"a",kb:8},{hash:"a",kb:8},{hash:"b",kb:16}]
const copy=one("#copy"),meter=one("progress"),jobs=new Map()
let duplicate=true,timer
function reconcile(){
 for(const job of jobs.values())job.refs=0
 files.forEach(({hash,kb},i)=>{
  if(!duplicate&&i===1)return
  if(!jobs.has(hash))jobs.set(hash,{refs:0,kb,sent:0})
  jobs.get(hash).refs++
 })
 for(const [hash,job] of jobs)if(!job.refs)jobs.delete(hash)
 const allJobs=Array.from(jobs.values())
 meter.max=allJobs.reduce((n,j)=>n+j.kb,0)
 meter.value=allJobs.reduce((n,j)=>n+j.sent,0)
 statusLine.textContent=(duplicate?3:2)+" ${t('nama', 'names')} · "+jobs.size+" ${t('pekerjaan', 'jobs')} · "+meter.value+"/"+meter.max+" KB"
}
copy.onclick=()=>{
 duplicate=!duplicate
 copy.setAttribute("aria-pressed",duplicate)
 all("li")[1].hidden=!duplicate
 reconcile()
}
go.onclick=()=>{
 clearTimeout(timer)
 jobs.clear()
 reconcile()
 function step(){
  for(const job of jobs.values())job.sent=Math.min(job.kb,job.sent+1)
  reconcile()
  if(meter.value<meter.max)timer=setTimeout(step,145)
 }
 step()
}
reconcile()
window.onpagehide=()=>clearTimeout(timer)`,
    }),
  }),
  // LD53
  study({
    id: 'c20b',
    component: 'progress',
    topic: 'loading',
    trigger: 'press',
    goal: 'feedback',
    where: 'Ekspor besar|Large export',
    title: 'Rentang perkiraan waktu tersisa|ETA Confidence Range',
    task: 'Mulai ekspor lalu bekukan sampel untuk menguji kapan perkiraan menghilang.|Start the export and freeze samples to see when the estimate disappears.',
    benefit:
      'Rentang memberi gambaran ketidakpastian laju transfer.|A range expresses uncertainty in the transfer rate.',
    risk: 'Waktu yang terlalu pasti menyesatkan ketika koneksi berhenti.|A precise time misleads when a connection stalls.',
    alternative:
      'Sembunyikan estimasi saat sampel terlalu sedikit atau sudah lama.|Hide the estimate when samples are sparse or stale.',
    result:
      'Rentang mengikuti empat sampel terakhir dan lenyap setelah dua detik tanpa data.|The estimate follows the last four samples and disappears after two seconds without data.',
    aliases: 'estimated time ETA rolling range waktu tersisa',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Ekspor simulasi', 'Simulated export')} · 120 MB</p><strong>0 / 120 MB</strong><progress aria-label="${t('Ekspor', 'Export')}" max="120" value="0"></progress><output>${t('Belum ada sampel', 'No samples yet')}</output><div class="row"><button id="go">${t('Mulai', 'Start')}</button><button class="soft" id="freeze" disabled>${t('Bekukan', 'Freeze')}</button></div></main>`,
      css: `strong{font-size:1.4rem;font-variant-numeric:tabular-nums}p{margin:0}progress{width:100%;accent-color:var(--ink)}output{min-height:3rem;font-variant-numeric:tabular-nums}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const meter=one("progress"),toggle=one("#freeze"),estimate=one("output")
const rates=[4,18,8,13,11,12,10,12,13,12,12,11]
let samples=[],paused=false,timer,stale,index=0
function next(){
 clearTimeout(stale)
 const rate=rates[index++%rates.length]
 samples.push(rate)
 if(samples.length>4)samples.shift()
 meter.value+=rate*.5
 const remaining=meter.max-meter.value
 one("strong").textContent=meter.value+" / 120 MB"
 if(!remaining){
  estimate.textContent="${t('Ekspor simulasi selesai.', 'Simulated export complete.')}"
  toggle.disabled=true
  return
 }
 const low=Math.ceil(remaining/Math.max(...samples)),high=Math.ceil(remaining/Math.min(...samples))
 estimate.textContent=samples.length<2?"${t('Mengukur laju…', 'Sampling speed…')}":"${t('Perkiraan', 'Estimated')} · "+(low===high?low:low+"–"+high)+" ${t('dtk', 's')}"
 stale=setTimeout(()=>{samples=[];estimate.textContent="${t('Menunggu data baru…', 'Waiting for fresh data…')}"},2000)
 timer=setTimeout(next,500)
}
go.onclick=()=>{
 clearTimeout(timer);clearTimeout(stale)
 samples=[];index=0;paused=false;meter.value=0
 toggle.disabled=false
 toggle.textContent="${t('Bekukan', 'Freeze')}"
 go.textContent="${t('Ulangi', 'Restart')}"
 next()
}
toggle.onclick=()=>{
 paused=!paused
 toggle.textContent=paused?"${t('Lanjutkan', 'Resume')}":"${t('Bekukan', 'Freeze')}"
 if(paused)clearTimeout(timer)
 else next()
}
window.onpagehide=()=>{clearTimeout(timer);clearTimeout(stale)}`,
    }),
  }),
  // LD54
  study({
    id: 'c22b',
    component: 'panel',
    topic: 'loading',
    trigger: 'press',
    goal: 'prevent',
    where: 'Stok barang|Stock editor',
    title: 'Lindungi suntingan saat data baru tiba|Pending Edit Shield',
    task: 'Ubah stok lalu muat versi simulasi yang lebih baru. Bandingkan sebelum mengganti.|Edit stock and load a newer simulated version. Compare before replacing your draft.',
    benefit:
      'Memisahkan nilai tersimpan dan draf melindungi hasil kerja.|Keeping saved and draft values separate protects work in progress.',
    risk: 'Menerapkan pembaruan diam-diam bisa menimpa perubahan yang belum disimpan.|Silent refreshes may overwrite unsaved changes.',
    alternative:
      'Sediakan pilihan eksplisit untuk mengambil versi baru.|Offer an explicit option to adopt a new version.',
    result:
      'Jika ada suntingan, kedua nilai terlihat sampai pengguna memilih versi.|When edits exist, both values remain visible until a version is chosen.',
    aliases: 'dirty field pending change refresh update conflict stok konflik',
    make: (t) => ({
      html: `<main class="panel stack"><p class="muted">${t('Stok simulasi · Kertas', 'Simulated stock · Paper')}</p><label for="qty">${t('Jumlah draf', 'Draft quantity')}</label><input id="qty" type="text" inputmode="numeric" value="18" maxlength="5"><button id="go">${t('Segarkan data', 'Refresh stock')}</button><div id="conflict" hidden><p></p><div class="row"><button id="take">${t('Pakai versi baru', 'Use new value')}</button><button class="soft" id="keep">${t('Pertahankan draf', 'Keep draft')}</button></div></div><p role="status"></p></main>`,
      css: `p{margin:0}#conflict{background:var(--canvas);padding:.9rem;border-radius:.65rem;animation:reveal .22s ease-out}#conflict p{margin-bottom:.8rem}@keyframes reveal{from{translate:0 -.45rem}}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const input=one("#qty"),notice=one("#conflict")
let current="18",revision=1,pending
function apply(useNew){
 current=pending
 if(useNew)input.value=current
 notice.hidden=true
 pending=null
 input.focus()
 statusLine.textContent=(useNew?"${t('Versi diterapkan', 'Adopted version')}":"${t('Draf dipertahankan · versi', 'Draft kept · version')}")+" "+revision
}
input.oninput=()=>{
 input.value=input.value.replace(/[^0-9]/g,"")
 statusLine.textContent=input.value===current?"${t('Sesuai versi terakhir', 'Matches last version')}":"${t('Draf lokal', 'Local draft')}"
}
go.onclick=()=>{
 pending=String(17+ ++revision)
 if(input.value===current){apply(true);return}
 notice.hidden=false
 one("#conflict p").textContent="${t('Versi baru', 'New version')} "+revision+" · "+pending
 statusLine.textContent="${t('Ada perubahan. Pilih versi.', 'Changes detected. Choose a version.')}"
}
one("#take").onclick=()=>apply(true)
one("#keep").onclick=()=>apply(false)`,
    }),
  }),
  // LD55
  study({
    id: 'm68a',
    component: 'progress',
    topic: 'loading',
    trigger: 'press',
    goal: 'feedback',
    where: 'Distribusi arsip|Archive delivery',
    title: 'Verifikasi setelah transfer|Transfer Integrity Receipt',
    task: 'Mulai transfer uji, lalu ulangi dengan satu byte diubah.|Run the test transfer, then repeat with a changed byte.',
    benefit:
      'Membedakan byte diterima dan isi terverifikasi mencegah status sukses terlalu awal.|Separating arrival and verification avoids reporting success too early.',
    risk: 'Pemeriksaan lokal tanpa sumber tepercaya tidak membuktikan identitas pengirim.|A local digest without a trusted source cannot authenticate a sender.',
    alternative:
      'Gunakan pemeriksaan server dan sumber hash tepercaya untuk distribusi nyata.|Use server verification and a trusted digest source for real distribution.',
    result:
      'Bukti SHA-256 hanya muncul saat isi cocok. Perbedaan satu byte memunculkan peringatan.|A SHA-256 receipt appears only for matching content. One changed byte produces a warning.',
    aliases: 'checksum sha256 receipt integrity verification progress cek berkas',
    make: (t) => ({
      html: `<main class="panel stack"><label class="row"><input type="checkbox">${t('Simulasikan satu byte rusak', 'Simulate one damaged byte')}</label><progress aria-label="${t('Transfer lokal', 'Local transfer')}" value="0" max="4"></progress><button id="go">${t('Uji transfer', 'Test transfer')}</button><p role="status">${t('Sampel lokal · 4 byte', 'Local sample · 4 bytes')}</p><code hidden></code></main>`,
      css: `progress{width:100%;accent-color:var(--ink)}input{width:1.25rem;margin:0}code{font-family:var(--display);background:var(--canvas);padding:.8rem;overflow-wrap:anywhere;color:var(--ink);border-radius:.5rem}p{margin:0}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const damaged=one("input"),meter=one("progress"),receipt=one("code")
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),n=>n.toString(16).padStart(2,"0")).join("")
go.onclick=async()=>{
 if(go.getAttribute("aria-disabled")==="true")return
 go.setAttribute("aria-disabled",true)
 damaged.disabled=true
 receipt.hidden=true
 receipt.textContent=""
 meter.value=0
 statusLine.textContent="${t('Menerima byte…', 'Receiving bytes…')}"
 const original=new Uint8Array([8,14,73,55]),received=new Uint8Array(4)
 try{
  for(let i=0;i<original.length;i++){
   await wait(160)
   received[i]=original[i]
   meter.value=i+1
  }
  if(damaged.checked)received[3]^=1
  statusLine.textContent="${t('Transfer selesai. Memeriksa isi…', 'Transfer complete. Verifying content…')}"
  await wait(480)
  const expected=await digest(original),actual=await digest(received)
  if(expected===actual){
   statusLine.textContent="${t('Isi cocok.', 'Contents match.')}"
   receipt.hidden=false
   receipt.textContent="SHA-256 · "+actual
  }else statusLine.textContent="${t('Isi berbeda. Ulangi transfer.', 'Mismatch. Repeat the transfer.')}"
 }catch{
  statusLine.textContent="${t('Verifikasi tidak tersedia di browser ini.', 'Verification unavailable in this browser.')}"
 }finally{
  go.removeAttribute("aria-disabled")
  damaged.disabled=false
 }
}`,
    }),
  }),
]
