import { study } from './study.mjs'

export const dataViews = [
  // DT06
  study({
    id: 'l131a',
    component: 'chart',
    topic: 'data',
    trigger: 'press',
    goal: 'compare',
    where: 'Grafik lintas tahun|Multi-year chart',
    title: 'Sorot satu seri lewat legenda|Legend Series Isolation',
    task: 'Pilih tahun lalu tekan lagi untuk memulihkan kedua garis.|Choose a year, then press it again to restore both lines.',
    benefit:
      'Melemahkan seri lain memberi fokus tanpa menghapus konteks.|De-emphasizing other series retains context while focusing on one.',
    risk: 'Pola garis perlu dibedakan selain melalui warna.|Use line styles in addition to color.',
    alternative: 'Daftarkan nilai tiap seri di legenda.|List each series in the legend.',
    result:
      'Satu seri menebal, seri lain masih terlihat dengan jenis garis berbeda.|One line thickens while the other remains visible with a distinct stroke.',
    aliases: 'chart legend isolate line data series',
    make: () => ({
      html: `<main class="panel stack"><svg viewBox="0 0 320 154" aria-hidden="true"><path d="M10 99 110 42 210 77 310 20"/><path d="M10 122 110 77 210 50 310 72"/></svg><button aria-pressed="false">2025 · 11, 23, 16, 28</button><button aria-pressed="false">2026 · 6, 16, 21, 17</button></main>`,
      css: `svg{width:100%;fill:none}path{stroke:#0f4eb2;stroke-width:4;transition:opacity .26s,stroke-width .26s}path+path{stroke:#9d4313;stroke-dasharray:9 6}path.fade{opacity:.45}path.active{stroke-width:7}button{color:var(--ink);background:#e4f0ff;border-left:6px solid #0f4eb2}button+button{border-color:#9d4313;border-left-style:dashed}[aria-pressed=true]{text-decoration:underline}`,
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
const series=all("path")
all("button").forEach((button,i)=>button.onclick=()=>{
 const focus=button.getAttribute("aria-pressed")==="false"
 all("button").forEach((btn,n)=>{
   const active=focus&&i===n
   btn.setAttribute("aria-pressed",String(active))
   series[n].classList.toggle("active",active)
   series[n].classList.toggle("fade",focus&&!active)
 })
})`,
    }),
  }),
  // DT07
  study({
    id: 'l122a',
    component: 'chart',
    topic: 'data',
    trigger: 'press',
    goal: 'explain',
    where: 'Rute angkutan|Transit route',
    title: 'Rute berhenti di setiap halte|Transit Stop Playback',
    task: 'Mulai perjalanan simulasi dan ikuti nama halte.|Start the simulated ride and follow the stop names.',
    benefit:
      'Jeda di setiap titik menjelaskan urutan lokasi.|Pausing at each point communicates stop order.',
    risk: 'Jangan menafsirkan durasi animasi sebagai jadwal perjalanan.|Animation time should not be read as a real timetable.',
    alternative: 'Cantumkan urutan halte dalam teks.|Provide stop order in text.',
    result:
      'Penanda berhenti di pasar, taman dan terminal sesuai urutan.|The marker stops at Market, Park and Terminal in order.',
    aliases: 'gsap route stops motion path marker transit',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Pasar · Taman · Terminal', 'Market · Park · Terminal')}</p><svg viewBox="0 0 360 160" aria-hidden="true"><path d="M25 125C83 125 109 32 180 32S268 125 335 125"/><circle cx="25" cy="125" r="9"/><circle cx="180" cy="32" r="9"/><circle cx="335" cy="125" r="9"/><rect width="20" height="20" x="-10" y="-10" rx="4" fill="#b4451a"/></svg><strong role="status">${t('Pasar', 'Market')}</strong><button id="go">${t('Mulai perjalanan', 'Start trip')}</button></main>`,
      css: `svg{width:100%}path,circle{fill:none;stroke:#153c89;stroke-width:6}circle{fill:white}strong{min-height:2rem}`,
      engine: 'gsap',
      plugins: ['MotionPathPlugin'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
gsap.registerPlugin(MotionPathPlugin)
const marker=one("rect")
gsap.set(marker,{x:25,y:125})
const timeline=gsap.timeline({paused:true})
const names=["${t('Pasar', 'Market')}","${t('Taman', 'Park')}","Terminal"]
const sections=["M25 125C83 125 109 32 180 32","M180 32C251 32 268 125 335 125"]
timeline.call(()=>statusLine.textContent=names[0])
sections.forEach((path,i)=>{
 timeline.addLabel("stop"+i)
 timeline.to(marker,{motionPath:{path},duration:.96,ease:"power2.inOut"},"+=.4")
 timeline.call(()=>statusLine.textContent=names[i+1])
})
go.onclick=()=>{
 if(reduce.matches){timeline.pause();gsap.set(marker,{x:335,y:125});statusLine.textContent=names[2]}
 else timeline.restart()
}
reduce.onchange=()=>{if(reduce.matches && !timeline.paused())timeline.progress(1).pause()}`,
    }),
  }),
  // DT08
  study({
    id: 'l33a',
    component: 'table',
    topic: 'data',
    trigger: 'press',
    goal: 'compare',
    where: 'Perbandingan metrik|Metric comparison',
    title: 'Judul baris bertukar dengan kolom|Table Axis Swap',
    task: 'Tukar sumbu tabel lalu temukan nilai 42.|Transpose the table and locate 42.',
    benefit:
      'Memindahkan simpul nilai membantu pengguna mengikuti hubungan metrik.|Moving value nodes helps readers follow metric relationships.',
    risk: 'Menukar tampilan tanpa mengganti header mengacaukan pembaca layar.|Changing the display without updating headers breaks screen reader associations.',
    alternative: 'Gunakan scope yang jelas untuk setiap header.|Keep scope explicit on each header.',
    result:
      'Nilai 42 tetap milik seri A pada bulan Mei setelah sumbu bertukar.|The value 42 still belongs to series A in May after transposition.',
    aliases: 'gsap flip transpose table axis',
    make: (t) => ({
      html: `<main class="panel stack"><table><caption>${t('Jumlah cetakan', 'Print counts')}</caption><thead><tr><th scope="col">${t('Seri', 'Series')}</th><th scope="col">${t('Apr', 'Apr')}</th><th scope="col">${t('Mei', 'May')}</th></tr></thead><tbody><tr><th scope="row">A</th><td>12</td><td class="key">42</td></tr><tr><th scope="row">B</th><td>16</td><td>23</td></tr></tbody></table><button id="go">${t('Tukar sumbu', 'Swap axes')}</button></main>`,
      css: `table{border-collapse:collapse;table-layout:fixed;width:100%;text-align:center}caption{padding-bottom:.8rem}td,th{padding:.7rem .15rem;border:1px solid var(--line);overflow-wrap:anywhere}th{background:#eef4fc}.key{font-weight:bold;background:#ffe3a1}`,
      engine: 'gsap',
      plugins: ['Flip'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
gsap.registerPlugin(Flip)
let transposed=false
go.onclick=()=>{
 const [first,second]=all("tbody tr")
 const cells=all("td")
 const state=Flip.getState(cells)
 first.append(cells[2])
 second.insertBefore(cells[1],cells[3])
 const headers=all("th")
 transposed=!transposed
 headers[0].textContent=transposed?"${t('Bulan', 'Month')}":"${t('Seri', 'Series')}"
 for(const i of [1,2]){
  const hold=headers[i].textContent
  headers[i].textContent=headers[i+2].textContent
  headers[i+2].textContent=hold
 }
 if(!reduce.matches)Flip.from(state,{duration:.52,ease:"power2.inOut"})
}
reduce.onchange=()=>Flip.killFlipsOf("td")`,
    }),
  }),
  // DT09
  study({
    id: 'l18a',
    component: 'table',
    topic: 'data',
    trigger: 'drag',
    goal: 'organize',
    where: 'Editor tabel|Table editor',
    title: 'Garis tujuan kolom yang digeser|Column Insertion Guide',
    task: 'Seret judul kolom ke batas baru atau tekan untuk memindahkannya satu posisi.|Drag a header to a new boundary or press it to shift one place.',
    benefit:
      'Garis sisip memperjelas posisi tanpa mengubah data saat menyeret.|An insertion line previews position before any data moves.',
    risk: 'Jangan memindahkan header terpisah dari isinya.|Keep headers and data cells together.',
    alternative:
      'Sediakan aksi pindah kolom lewat tombol.|Offer a button action for reordering columns.',
    result:
      'Urutan kolom berubah bersama angka setiap baris dan urutan baca.|Column order changes with each row’s values and the reading order.',
    aliases: 'table reorder columns insert drop indicator',
    make: (t) => ({
      html: `<main class="panel stack"><table><caption>${t('Cetakan per kota', 'Prints by city')}</caption><thead><tr><th scope="col"><button>Solo</button></th><th scope="col"><button>Bali</button></th><th scope="col"><button>Palu</button></th></tr></thead><tbody><tr><td>27</td><td>34</td><td>48</td></tr><tr><td>18</td><td>26</td><td>39</td></tr></tbody></table><p role="status">${t('Seret atau tekan judul', 'Drag or press a header')}</p></main>`,
      css: `table{width:100%;table-layout:fixed;text-align:center;border-collapse:collapse}caption{margin-bottom:1rem}td{padding:.7rem .1rem;border-bottom:1px solid #b7ccdf}button{padding:.4rem;width:100%;touch-action:none;cursor:grab;user-select:none}.line{box-shadow:inset 4px 0 #b34018}.end{box-shadow:inset -4px 0 #b34018}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const statusLine = document.querySelector("[role=status]");
const rows=all("tr")
function guide(at){
 all("tr").forEach(row=>Array.from(row.cells).forEach((cell,i)=>{
  cell.classList.toggle("line",i===at)
  cell.classList.toggle("end",at===3&&i===2)
 }))
}
function move(btn,at){
 const index=btn.parentElement.cellIndex
 rows.forEach(row=>row.insertBefore(row.cells[index],row.cells[at]||null))
 btn.focus()
 statusLine.textContent=all("button").map(b=>b.textContent).join(" · ")
}
all("button").forEach(btn=>{
 let origin,at=-1
 btn.onpointerdown=e=>{origin=e.clientX;at=-1;btn.setPointerCapture(e.pointerId)}
 btn.onpointermove=e=>{
  if(origin==null||Math.abs(origin-e.clientX)<5)return
  const rect=one("table").getBoundingClientRect()
  at=Math.min(3,Math.max(0,Math.round(3*(e.clientX-rect.left)/rect.width)))
  guide(at)
 }
 btn.onpointerup=()=>{origin=null;guide(-1);if(at>=0)move(btn,at)}
 btn.onpointercancel=()=>{origin=null;guide(-1)}
 btn.onclick=e=>{if(!e.detail||at<0){const i=btn.parentElement.cellIndex;move(btn,i===2?0:i+2)}}
})`,
    }),
  }),
  // DT10
  study({
    id: 'b95a',
    component: 'chart',
    topic: 'data',
    trigger: 'press',
    goal: 'compare',
    where: 'Statistik bulanan|Monthly statistics',
    title: 'Batang berubah menjadi tren|Bar to Trend Line',
    task: 'Beralih antara tinggi batang dan garis bulanan.|Switch between monthly bars and a trend line.',
    benefit:
      'Titik bersama menghubungkan nilai yang sama pada dua representasi.|Shared points connect equivalent values across both representations.',
    risk: 'Jangan menghubungkan kategori tanpa urutan waktu.|Avoid connecting unordered categories.',
    alternative:
      'Gunakan batang terpisah untuk kategori bebas.|Use separate bars for unrelated categories.',
    result:
      'Tiga titik mengikuti puncak batang dan tetap memegang nilai 30, 70 dan 50.|Three points stay at the bar tops and retain the values 30, 70 and 50.',
    aliases: 'bar to line morph chart svg',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Jan 30 · Feb 70 · Mar 50', 'Jan 30 · Feb 70 · Mar 50')}</p><svg viewBox="0 0 300 174" aria-hidden="true"><path d="M22 156H280" stroke="#547898"/><g><rect x="36" y="96" width="48" height="60"/><rect x="126" y="16" width="48" height="140"/><rect x="216" y="56" width="48" height="100"/></g><path class="trend" d="M60 96 150 16 240 56" pathLength="1"/><circle cx="60" cy="96" r="6"/><circle cx="150" cy="16" r="6"/><circle cx="240" cy="56" r="6"/></svg><button id="go" aria-pressed="false">${t('Tampilkan tren', 'Show trend')}</button></main>`,
      css: `svg{width:100%;fill:#124492}g{fill:#6ba1dc;transition:opacity .42s}.trend{stroke:#124492;stroke-width:4;stroke-dasharray:1;stroke-dashoffset:1;fill:none;transition:stroke-dashoffset .46s}.line .trend{stroke-dashoffset:0}.line g{opacity:.1}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
go.onclick=()=>go.setAttribute("aria-pressed",String(one("svg").classList.toggle("line")))`,
    }),
  }),
]
