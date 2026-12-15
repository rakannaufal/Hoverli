import { study } from './study.mjs'

export const progressive = [
  // LD12
  study({
    id: 'c21a',
    component: 'section',
    topic: 'loading',
    trigger: 'view',
    goal: 'feedback',
    where: 'Halaman artikel|Article detail',
    title: 'Judul hadir sebelum gambar|Content Before Artwork',
    task: 'Amati judul saat ilustrasi disiapkan.|Watch the heading while the artwork is prepared.',
    benefit:
      'Teks bisa dibaca dulu dan rasio yang disediakan mencegah pergeseran.|Early text and a reserved aspect ratio let reading start without layout shifts.',
    risk: 'Jangan sengaja menunda gambar utama halaman nyata.|Avoid deliberately delaying a real page’s primary image.',
    alternative: 'Sediakan warna dasar dan keterangan teks.|Reserve a solid placeholder and caption.',
    result:
      'Ilustrasi menggantikan bidang biru tanpa mendorong paragraf.|The illustration replaces a blue placeholder without moving the paragraph.',
    aliases: 'progressive loading content first image placeholder',
    make: (t) => ({
      html: `<main class="stack"><h1>${t('Pagi di danau', 'Morning by the lake')}</h1><figure><img src="valley.webp" alt="${t('Lembah berwarna biru', 'Blue valley')}"></figure><p>${t('Matahari baru saja melewati bukit.', 'The sun has just cleared the ridge.')}</p><button id="go">${t('Ulangi', 'Repeat')}</button></main>`,
      css: `h1{font:italic clamp(1.7rem,6vw,2.4rem) Georgia,serif;margin:0}figure{margin:0;background:#accde1;aspect-ratio:2.25;overflow:hidden;border-radius:.5rem}img{width:100%;height:100%;object-fit:cover;transition:opacity .3s}button{justify-self:start}`,
      assets: ['valley.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const image=one("img")
let turn=0
setupPlayback(async()=>{
 const id=++turn
 if(reduce.matches)return
 image.style.opacity=0
 await Promise.allSettled([image.decode(),wait(1000)])
 if(turn===id)image.style.opacity=1
 await Promise.allSettled(image.getAnimations().map(effect=>effect.finished))
})`,
    }),
  }),
  // LD13
  study({
    id: 'c23a',
    component: 'dialog',
    topic: 'loading',
    trigger: 'press',
    goal: 'prevent',
    where: 'Impor data|Data import',
    title: 'Impor dengan pembatalan aman|Blocking Import Review',
    task: 'Mulai impor, batalkan sebelum selesai lalu periksa data lama.|Start importing, cancel before completion and check the previous data.',
    benefit:
      'Dialog mencegah penyuntingan bersamaan saat pergantian data eksklusif.|A modal prevents competing edits during an exclusive update.',
    risk: 'Jangan mengunci layar untuk pekerjaan latar biasa.|Keep routine background work nonblocking.',
    alternative:
      'Tawarkan panel status untuk pekerjaan yang tidak eksklusif.|Use a status pane for nonexclusive jobs.',
    result:
      'Batal menutup dialog tanpa perubahan. Jika dibiarkan selesai, dua baris ditambahkan bersama.|Cancelling closes the dialog without changes. Completing adds two rows together.',
    aliases: 'blocking loader modal dialog abort loading',
    make: (t) => ({
      html: `<main class="panel stack"><h1>${t('Impor simulasi', 'Import simulation')}</h1><strong>3 ${t('baris', 'rows')}</strong><button id="go">${t('Impor dua baris', 'Import two rows')}</button><p role="status">${t('Siap', 'Ready')}</p><dialog aria-labelledby="name"><h2 id="name">${t('Memeriksa data…', 'Checking data…')}</h2><progress aria-label="${t('Impor', 'Import')}"></progress><button>${t('Batalkan', 'Cancel')}</button></dialog></main>`,
      css: `dialog{padding:1.35rem;border:0;border-radius:1rem;color:inherit;max-width:calc(100% - 2rem)}dialog::backdrop{background:#14205185}progress{display:block;width:100%;margin:1rem 0}h2{font-size:1.2rem}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const dialog=one("dialog")
let importJob,rows=3
function abort(){
 importJob.abort()
 statusLine.textContent="${t('Dibatalkan. Data tetap.', 'Cancelled. Data unchanged.')}"
 dialog.close()
}
dialog.oncancel=e=>{e.preventDefault();abort()}
one("dialog button").onclick=abort
go.onclick=async()=>{
 if(dialog.open)return
 importJob=new AbortController()
 const signal=importJob.signal
 dialog.showModal()
 await wait(2200)
 if(signal.aborted)return
 rows+=2
 one("strong").textContent=rows+" ${t('baris', 'rows')}"
 statusLine.textContent="${t('Dua baris ditambahkan', 'Two rows added')}"
 dialog.close()
}`,
    }),
  }),
  // LD14
  study({
    id: 'c24a',
    component: 'progress',
    topic: 'loading',
    trigger: 'press',
    goal: 'feedback',
    where: 'Pembuatan PDF|PDF generation',
    title: 'Ekspor berlanjut saat panel ditutup|Background Export Badge',
    task: 'Mulai simulasi PDF, sembunyikan rincian lalu buka kembali.|Start the PDF simulation, hide the details and reopen them.',
    benefit:
      'Status di luar panel memberi jalan kembali ke pekerjaan aktif.|An indicator outside the pane keeps the job reachable.',
    risk: 'Menutup panel tidak selalu berarti membatalkan ekspor.|Closing the pane should not implicitly cancel the export.',
    alternative: 'Tampilkan ringkasan pekerjaan pada bilah alat.|Place a job summary in the toolbar.',
    result:
      'Pekerjaan tetap bertambah meski rincian tertutup. Satu pekerjaan aktif per simulasi.|The job advances with the pane closed. Only one job runs at a time.',
    aliases: 'background export loading badge pdf',
    make: (t) => ({
      html: `<main class="panel stack"><button id="go">${t('Simulasikan ekspor PDF', 'Simulate PDF export')}</button><button class="soft" id="details" aria-expanded="false" aria-controls="job">${t('Rincian', 'Details')} · <span>0%</span></button><section id="job" hidden><label for="pdf">Portfolio.pdf</label><progress id="pdf" value="0" max="10"></progress></section><p role="status">${t('Belum dimulai', 'Not started')}</p></main>`,
      css: `main{max-width:22rem;min-height:16rem;align-content:start}progress{width:100%;accent-color:var(--blue)}span{font-variant-numeric:tabular-nums}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const details=one("#details"),panel=one("section")
function expand(open){
 panel.hidden=!open
 details.setAttribute("aria-expanded",String(open))
}
details.onclick=()=>expand(panel.hidden)
go.onclick=async()=>{
 if(go.disabled)return
 go.disabled=true
 expand(true)
 statusLine.textContent="${t('Menyiapkan PDF…', 'Preparing PDF…')}"
 for(let i=0;i<=10;i++){
   one("progress").value=i
   one("span").textContent=i*10+"%"
   if(i<10)await wait(430)
 }
 go.disabled=false
 statusLine.textContent="${t('Simulasi selesai', 'Simulation complete')}"
}`,
    }),
  }),
  // LD15
  study({
    id: 'c26a',
    component: 'table',
    topic: 'loading',
    trigger: 'view',
    goal: 'feedback',
    where: 'Tabel transaksi|Transaction table',
    title: 'Sapuan pada kerangka tabel|Table Skeleton Sweep',
    task: 'Amati batas kolom sebelum dan setelah transaksi muncul.|Compare column boundaries before and after the transactions appear.',
    benefit:
      'Lebar yang sama membantu pembaca mengarahkan mata sebelum isi tiba.|Matching widths make it easier to anticipate where data will appear.',
    risk: 'Kerangka tidak boleh dibaca sebagai transaksi asli.|Placeholder rows must not sound like actual transactions.',
    alternative:
      'Gunakan judul kolom dan satu pesan memuat.|Keep headers with a single loading message.',
    result:
      'Sapuan terjadi sekali. Kolom jumlah tetap rata kanan setelah data tiba.|A single sweep runs. Amounts stay right aligned after data arrives.',
    aliases: 'loading bentuk tabel table skeleton shimmer memuat placeholder loading table tabel memuat',
    make: (t) => ({
      html: `<main class="panel stack"><table><caption>${t('Transaksi simulasi', 'Sample transactions')}</caption><thead><tr><th scope="col">${t('Item', 'Item')}</th><th scope="col">${t('Nilai', 'Amount')}</th></tr></thead><tbody><tr><td>${t('Kertas', 'Paper')}</td><td>Rp42.000</td></tr><tr><td>${t('Tinta', 'Ink')}</td><td>Rp19.500</td></tr><tr><td>${t('Kuas', 'Brush')}</td><td>Rp8.000</td></tr></tbody></table><p role="status">${t('Tiga baris', 'Three rows')}</p><button id="go">${t('Ulangi', 'Replay')}</button></main>`,
      css: `table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:clamp(.84rem,3vw,1rem);font-variant-numeric:tabular-nums}caption{text-align:left;font-weight:700;margin-bottom:1rem}td,th{padding:.8rem .12rem;border-bottom:1px solid var(--line);text-align:left}td+td,th+th{text-align:right}td{position:relative;overflow:hidden}.busy td{color:transparent}.busy td:before,.busy td:after{content:"";position:absolute;inset:33% 22% 33% 0;background:#d4dfec;border-radius:3px}.busy td+td:before,.busy td+td:after{inset:33% 0 33% 22%}.busy td:after{background:linear-gradient(100deg,transparent,#fff9,transparent) no-repeat;background-size:60% 100%;animation:sweep 1.05s both}@keyframes sweep{from{background-position:-150%}to{background-position:250%}}p{font-size:.85rem}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const rows=one("tbody")
let turn=0
setupPlayback(async()=>{
 const id=++turn
 if(reduce.matches)return
 rows.classList.add("busy")
 rows.setAttribute("aria-hidden","true")
 statusLine.textContent="${t('Memuat…', 'Loading…')}"
 await wait(1250)
 if(turn!==id)return
 rows.classList.remove("busy")
 rows.removeAttribute("aria-hidden")
 statusLine.textContent="${t('Tiga baris', 'Three rows')}"
})`,
    }),
  }),
]
