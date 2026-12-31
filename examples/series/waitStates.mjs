import { indicator } from './indicators.mjs'
import { study } from './study.mjs'

export const waitStates = [
  // LD07
  study({
    id: 'c11a',
    component: 'progress',
    topic: 'loading',
    trigger: 'view',
    goal: 'feedback',
    where: 'Memuat detail|Detail fetch',
    title: 'Busur yang memanjang dan menyusut|Growing Arc Spinner',
    task: 'Bandingkan putaran busur dengan tiga gaya lain.|Compare a rotating arc with three other styles.',
    benefit:
      'Panjang busur berubah tanpa menjanjikan berapa persen yang selesai.|A changing arc avoids suggesting a known percentage.',
    risk: 'Ikon bergerak sendiri tidak menjelaskan apa yang ditunggu.|A spinning icon alone cannot explain what is pending.',
    alternative: 'Gunakan teks status yang menyebut pekerjaan.|Name the pending job in text.',
    result:
      'Busur, satelit, lintasan tak terhingga atau dua bulatan berhenti saat simulasi selesai.|The arc, satellite, infinity trail or merging bubbles stop at completion.',
    aliases:
      'loading sedang dimuat spinner orbit satellite infinity metaball menunggu lingkaran berputar saat menunggu spinning circle while waiting',
    make: (t) => ({ ...indicator(t, 'spin') }),
  }),
  // LD08
  study({
    id: 'c12a',
    component: 'progress',
    topic: 'loading',
    trigger: 'view',
    goal: 'feedback',
    where: 'Perpindahan halaman|Page transition',
    title: 'Dua segmen di jalur tanpa angka|Indeterminate Rail Chase',
    task: 'Ikuti segmen yang saling menyusul lalu coba gaya lipat dan jahit.|Track the chasing segments then try fold and stitch.',
    benefit:
      'Gerak melewati jalur mengisyaratkan proses tanpa total yang diketahui.|Travel along the track signals work with an unknown total.',
    risk: 'Bidang yang terus terisi bisa disangka persentase aktual.|A steadily filling track could look like measured progress.',
    alternative:
      'Gunakan satu label memuat sampai konten tersedia.|Keep one loading label until content arrives.',
    result:
      'Gerak berhenti dan label selesai muncul tanpa angka buatan.|Motion stops and the completion label appears without invented percentages.',
    aliases: 'loading bar progress bar rail chase folding bar menunggu jahit',
    make: (t) => ({ ...indicator(t, 'rail') }),
  }),
  // LD09
  study({
    id: 'c14a',
    component: 'progress',
    topic: 'loading',
    trigger: 'press',
    goal: 'feedback',
    where: 'Ekspor laporan|Report export',
    title: 'Segmen terisi setelah tahap selesai|Stage Gate Segments',
    task: 'Mulai simulasi atau lanjutkan satu tahap ekspor.|Start or advance the simulated export by one step.',
    benefit:
      'Segmen yang terisi setelah konfirmasi membedakan tahap aktif dari tahap tuntas.|Filling only confirmed stages distinguishes active from completed work.',
    risk: 'Jumlah tahap tidak mencerminkan waktu tersisa.|Stage count cannot predict remaining time.',
    alternative: 'Gunakan daftar tahap dengan penanda selesai.|Use a checklist of completed stages.',
    result:
      'Setelah tiga konfirmasi semua segmen ditandai selesai.|All segments check off after three confirmations.',
    aliases: 'loading progress stages steps segmented',
    make: (t) => ({
      html: `<main class="panel stack"><strong>${t('Ekspor laporan · Simulasi', 'Report export · Simulation')}</strong><ol><li>${t('Baca', 'Read')}</li><li>${t('Susun', 'Layout')}</li><li>${t('Kemas', 'Pack')}</li></ol><button id="go">${t('Proses tahap', 'Process step')}</button><p role="status">0 / 3</p></main>`,
      css: `ol{display:flex;gap:.45rem;list-style:none;padding:0;font-size:.9rem}li{flex:1;border-top:.5rem solid var(--line);padding-top:.5rem}li.done{border-color:var(--ink)}li.done:after{content:" ✓"}[aria-current]{border-color:var(--ink);text-decoration:underline}`,
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
let completed=0
const jobs=all("li")
go.onclick=async()=>{
 if(go.disabled)return
 if(completed===jobs.length){
   jobs.forEach(job=>job.classList.remove("done"))
   completed=0
 }
 go.disabled=true
 const job=jobs[completed]
 job.setAttribute("aria-current","step")
 statusLine.textContent="${t('Memproses', 'Processing')} · "+job.textContent
 await wait(640)
 job.classList.add("done")
 job.removeAttribute("aria-current")
 completed++
 statusLine.textContent=completed+" / 3 ${t('selesai', 'complete')}"
 go.textContent=completed===3?"${t('Ulangi', 'Restart')}":"${t('Lanjut', 'Continue')}"
 go.disabled=false
}`,
    }),
  }),
  // LD10
  study({
    id: 'c16a',
    component: 'progress',
    topic: 'loading',
    trigger: 'press',
    goal: 'explain',
    where: 'Ekspor video|Video export',
    title: 'Progres dari dua beban kerja|Weighted Render Meter',
    task: 'Jalankan render lalu bandingkan ukuran kedua tahap.|Start rendering and compare the two phase weights.',
    benefit:
      'Jumlah unit memberi bobot lebih besar pada tahap yang lebih berat.|Counting work units gives more weight to larger jobs.',
    risk: 'Bobot perkiraan tanpa dasar dapat membuat progres melonjak.|Unfounded weights can cause sudden jumps.',
    alternative: 'Pisahkan dua indikator saat satuannya berbeda.|Use separate meters when units differ.',
    result:
      'Delapan unit render bernilai 80 persen. Dua unit kompresi menuntaskan sisanya.|Eight render units represent 80 percent. Two compression units finish the job.',
    aliases: 'weighted progress meter loading video',
    make: (t) => ({
      html: `<main class="panel stack"><strong>${t('Simulasi ekspor video', 'Video export simulation')}</strong><label for="render">Render · 8</label><progress id="render" max="8" value="0"></progress><label for="zip">${t('Kompresi', 'Compression')} · 2</label><progress id="zip" max="2" value="0"></progress><output>0%</output><button id="go">${t('Jalankan', 'Run')}</button></main>`,
      css: `progress{height:1rem;width:100%;accent-color:var(--ink)}#zip{accent-color:var(--ink);width:25%;min-width:3rem}output{font:600 2.5rem var(--display);font-variant-numeric:tabular-nums}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const bars=all("progress")
go.onclick=async()=>{
 if(go.disabled)return
 go.disabled=true
 const total=bars.reduce((sum,bar)=>sum+bar.max,0)
 bars.forEach(bar=>bar.value=0)
 one("output").textContent="0%"
 for(const bar of bars){
   for(let unit=1;unit<=bar.max;unit++){
    await wait(250)
    bar.value=unit
    const done=bars.reduce((sum,item)=>sum+item.value,0)
    one("output").textContent=Math.round(done/total*100)+"%"
   }
 }
 go.disabled=false
}`,
    }),
  }),
  // LD11
  study({
    id: 'c20a',
    component: 'progress',
    topic: 'loading',
    trigger: 'press',
    goal: 'explain',
    where: 'Sinkronisasi folder|Folder sync',
    title: 'Perkiraan hilang saat laju berubah|Unstable ETA Pause',
    task: 'Jalankan simulasi koneksi yang melambat lalu stabil.|Run a connection simulation that slows and recovers.',
    benefit:
      'Menunggu sampel stabil mengurangi perubahan perkiraan yang menyesatkan.|Stable samples reduce misleading jumps in estimates.',
    risk: 'Jangan memberi waktu pasti berdasarkan satu sampel.|Avoid predicting completion from a single sample.',
    alternative: 'Tampilkan ukuran yang sudah diterima.|Show the amount already received.',
    result:
      'Perkiraan berhenti saat laju turun dan kembali setelah tiga sampel konsisten.|The estimate pauses on a slowdown and returns after three consistent samples.',
    aliases: 'unstable ETA remaining time loading sinkronisasi',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Simulasi sinkronisasi', 'Sync simulation')}</p><label for="bytes">0 / 100 MiB</label><progress id="bytes" value="0" max="100"></progress><strong role="status">${t('Belum ada perkiraan', 'No estimate yet')}</strong><button id="go">${t('Mulai', 'Start')}</button></main>`,
      css: `progress{width:100%;accent-color:var(--ink)}strong{font-size:1.3rem;min-height:3em}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const samples=[12,12,11,2,6,11,12,11,12,11]
go.onclick=async()=>{
 if(go.disabled)return
 go.disabled=true
 let bytes=0
 for(let i=0;i<samples.length;i++){
   const rates=samples.slice(Math.max(0,i-2),i+1)
   bytes=Math.min(100,bytes+samples[i])
   one("progress").value=bytes
   one("label").textContent=bytes+" / 100 MiB"
   const stable=rates.length===3&&Math.max(...rates)-Math.min(...rates)<3
   const average=rates.reduce((sum,n)=>sum+n,0)/rates.length
   statusLine.textContent=bytes===100?"${t('Selesai', 'Done')}":stable?"≈ "+Math.ceil((100-bytes)/average)+" s":"${t('Menghitung ulang…', 'Recalculating…')}"
   await wait(650)
 }
 go.disabled=false
}`,
    }),
  }),
]
