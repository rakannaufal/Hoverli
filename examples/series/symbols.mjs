import { study } from './study.mjs'

export const symbols = [
  // SV03
  study({
    id: 'p52a',
    component: 'navigation',
    topic: 'vector',
    trigger: 'press',
    goal: 'navigate',
    where: 'Daftar isi|Contents tree',
    title: 'Panah mengikuti cabang terbuka|Nested Chevron Turn',
    task: 'Buka bagian utama lalu buka subbagian.|Open the main branch, then its child.',
    benefit:
      'Arah panah menunjukkan cabang yang sedang terbuka.|Arrow orientation identifies each open branch.',
    risk: 'Rotasi pada semua turunan menandai pilihan yang salah.|Rotating descendants can misrepresent their state.',
    alternative: 'Pertahankan penanda asli elemen details.|Keep native details markers.',
    result: 'Hanya panah milik cabang yang dibuka berputar.|Only the expanded branch turns its arrow.',
    aliases: 'accordion nested chevron rotate tree',
    make: (t) => ({
      html: `<main class="panel"><h1>${t('Daftar isi', 'Contents')}</h1><details><summary><svg width="20" viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6"/></svg>${t('Ruang', 'Space')}</summary><details><summary><svg width="20" viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6"/></svg>${t('Margin', 'Margins')}</summary><p>${t('Beri ruang di tepi bidang.', 'Leave room at the edges.')}</p></details></details></main>`,
      css: `summary{cursor:pointer;display:flex;align-items:center;min-height:48px;gap:.65rem;font-weight:650;border-bottom:1px solid var(--line)}summary::-webkit-details-marker{display:none}details details,p{margin-left:1.5rem}p{margin-top:1rem}svg{fill:none;stroke:currentColor;stroke-width:2;transition:rotate .2s}details[open]>summary svg{rotate:90deg}`,
    }),
  }),
  // SV04
  study({
    id: 'p49a',
    component: 'path',
    topic: 'vector',
    trigger: 'press',
    goal: 'feedback',
    where: 'Pemberitahuan baru|New notification',
    title: 'Ayunan pemukul lonceng|Bell Clapper Lag',
    task: 'Bunyikan lonceng visual dan amati gerak terakhir di bawahnya.|Trigger the silent bell and watch its lower edge.',
    benefit:
      'Ayunan yang terlambat memberi kesan bobot tanpa suara.|A delayed swing gives a silent bell a sense of weight.',
    risk: 'Gerak berulang mengganggu saat banyak pesan datang.|Repeated swings distract during message bursts.',
    alternative: 'Pertahankan jumlah pesan sebagai teks.|Keep a text message count.',
    result:
      'Badan lonceng berhenti lebih dahulu, pemukul kembali sesaat kemudian.|The shell rests before the clapper settles.',
    aliases: 'bell ring notification svg gsap',
    make: (t) => ({
      html: `<main class="panel stack"><svg viewBox="0 0 180 140" aria-hidden="true"><g id="clapper"><path d="M90 64V106"/><circle cx="90" cy="107" r="11" fill="#ee8f34"/></g><g id="shell"><circle cx="90" cy="28" r="7"/><path fill="#ffd47c" d="M44 99Q55 87 56 65C56 18 124 18 124 65Q125 87 136 99Q90 108 44 99Z"/></g></svg><p role="status">${t('Pesan baru', 'New messages')} · 0</p><button id="go">${t('Simulasikan pesan', 'Simulate message')}</button></main>`,
      css: `main{max-width:19rem;text-align:center}svg{width:11rem;margin:auto;fill:white;stroke:var(--ink);stroke-width:4;stroke-linejoin:round}`,
      engine: 'gsap',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
let count=0,timeline
go.onclick=()=>{
 statusLine.textContent="${t('Pesan baru', 'New messages')} · "+(++count)
 timeline?.progress(1)
 if(reduce.matches)return
 gsap.set("#shell,#clapper",{svgOrigin:"90 28"})
 timeline=gsap.timeline().to("#shell",{rotation:-23,duration:.14}).to("#shell",{rotation:18,duration:.22}).to("#shell",{rotation:0,duration:.23}).to("#clapper",{rotation:17,duration:.25},.12).to("#clapper",{rotation:-13,duration:.22},.37).to("#clapper",{rotation:0,duration:.26},.59)
}
reduce.onchange=()=>timeline?.progress(1)`,
    }),
  }),
  // SV05
  study({
    id: 'p56a',
    component: 'path',
    topic: 'vector',
    trigger: 'drag',
    goal: 'prevent',
    where: 'Pengelola aset|Asset manager',
    title: 'Folder hanya menerima berkas cocok|Folder Drop Acceptance',
    task: 'Pilih jenis berkas, lalu seret ke folder atau tekan tombol berkas.|Select a type, drag it to the folder or activate the file button.',
    benefit:
      'Umpan balik sebelum dilepas mencegah penempatan keliru.|Feedback before release helps prevent invalid drops.',
    risk: 'Bentuk terbuka saja tidak menjelaskan syarat berkas.|An open folder alone does not explain file requirements.',
    alternative:
      'Cantumkan jenis yang diizinkan di samping folder.|List accepted types next to the folder.',
    result:
      'Folder membuka untuk PNG. Berkas TXT tetap di luar dan alasannya tertulis.|The folder opens for PNG. TXT stays out with a written explanation.',
    aliases: 'folder drop target valid drag svg',
    make: (t) => ({
      html: `<main class="panel stack"><label for="kind">${t('Jenis berkas', 'File type')}</label><select id="kind"><option>PNG</option><option>TXT</option></select><div><button id="go">01.png</button><svg viewBox="0 0 128 98" role="img" aria-label="${t('Folder PNG', 'PNG folder')}"><path d="M10 80V17H52L61 26H118V80Z" fill="#db9422"/><path id="front" d="M10 80V35H118V80Z" fill="#ffd270"/><text x="64" y="70" text-anchor="middle" fill="#243040">PNG</text></svg></div><p role="status">${t('Hanya PNG', 'PNG only')}</p></main>`,
      css: `main div{display:flex;justify-content:space-between;align-items:center}button{touch-action:none;user-select:none;cursor:grab;padding:.6rem}svg{width:49%;stroke-width:2}path{stroke:#543810;transform-origin:64px 80px;transition:transform .22s}.open #front{transform:skewX(-12deg) scaleY(.68)}p{min-height:3em}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const type=one("select"),folder=one("svg")
let down,drag=false
function accepts(){return type.value==="PNG"}
function highlight(active){folder.classList.toggle("open",active&&accepts())}
function drop(){
 highlight(true)
 statusLine.textContent=accepts()?"${t('PNG diterima di demo.', 'PNG accepted in the demo.')}":"${t('TXT ditolak. Pilih PNG.', 'TXT rejected. Choose PNG.')}"
}
type.onchange=()=>{go.textContent="01."+type.value.toLowerCase();highlight(false);statusLine.textContent="${t('Hanya PNG', 'PNG only')}"}
function over(e){
 const r=folder.getBoundingClientRect()
 return r.left<=e.clientX&&r.right>=e.clientX&&r.top<=e.clientY&&r.bottom>=e.clientY
}
go.onpointerdown=e=>{go.setPointerCapture(e.pointerId);down=e;drag=false;highlight(false)}
go.onpointermove=e=>{
 if(!down)return
 const x=e.clientX-down.clientX,y=e.clientY-down.clientY
 drag=drag||Math.hypot(x,y)>4
 go.style.translate=x+"px "+y+"px"
 highlight(over(e))
}
go.onpointerup=e=>{down=null;go.style.translate="";highlight(false);if(over(e))drop()}
go.onpointercancel=()=>{down=null;go.style.translate="";highlight(false)}
go.onclick=e=>{if(!e.detail||!drag)drop()}`,
    }),
  }),
  // SV06
  study({
    id: 'b104a',
    component: 'path',
    topic: 'vector',
    trigger: 'view',
    goal: 'explain',
    where: 'Identitas acara|Event identity',
    title: 'Garis menjadi lambang padat|Wireframe to Solid Mark',
    task: 'Ikuti batas gunung sebelum bidangnya terisi.|Follow the mountain edge before the fill arrives.',
    benefit:
      'Urutan batas dan isi memperjelas geometri lambang.|Outlining before filling reveals the symbol’s geometry.',
    risk: 'Jangan menahan akses halaman sampai animasi usai.|Keep the page accessible during the reveal.',
    alternative: 'Tampilkan lambang padat sejak awal.|Use the solid mark from the start.',
    result:
      'Jalur selesai digambar lalu dua bidang warna muncul.|The outline finishes before two colored faces appear.',
    aliases: 'svg stroke fill logo mark',
    make: (t) => ({
      html: `<main><svg viewBox="0 0 240 160" aria-hidden="true"><path pathLength="1" d="M18 133 103 22 188 133H136L103 88 70 133Z"/><path pathLength="1" fill="#d26128" d="M136 34H182L226 92 204 122Z"/></svg><h1>${t('Festival Bukit', 'Hill Festival')}</h1><button id="go">${t('Ulangi', 'Replay')}</button></main>`,
      css: `body{background:#fcf8ee}main{text-align:center}svg{width:13rem;margin:auto;fill:#135c53;stroke:#122f2c;stroke-width:3;stroke-linejoin:round;stroke-dasharray:1}h1{font:italic 2rem Georgia,serif}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
let active=[]
setupPlayback(async()=>{
 active.forEach(a=>a.cancel())
 if(reduce.matches)return
 active=all("path").map((path,i)=>path.animate([{strokeDashoffset:1,fillOpacity:0},{strokeDashoffset:0,fillOpacity:0,offset:.7},{strokeDashoffset:0,fillOpacity:1}],{delay:150*i,duration:1300,fill:"backwards"}))
 await Promise.allSettled(active.map(a=>a.finished))
})`,
    }),
  }),
]
