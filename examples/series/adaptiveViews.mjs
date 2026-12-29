import { study } from './study.mjs'

export const adaptiveViews = [
  // LY31
  study({
    id: 'g102a',
    component: 'card',
    topic: 'layout',
    trigger: 'press',
    goal: 'explain',
    where: 'Ringkasan anggaran|Budget overview',
    title: 'Urai angka pada kartu anggaran|Metric Card Decomposition',
    task: 'Buka rincian lalu cocokkan jumlah tiga pos dengan totalnya.|Expand the breakdown and reconcile three categories with their total.',
    benefit:
      'Transisi dari angka total memperlihatkan asal nilai tiap pos.|A transition from the total shows how each category contributes.',
    risk: 'Pembulatan per kategori bisa menghasilkan jumlah yang berbeda.|Rounding each category may create a discrepancy.',
    alternative:
      'Jumlahkan nilai satuan terkecil sebelum memformat tampilan.|Sum values in the smallest unit before formatting.',
    result:
      'Ketiga kartu membentuk total yang sama dan dapat dilipat kembali.|The three cards add up to the same total and can fold back.',
    aliases: 'split card metric budget breakdown rincian kartu',
    make: (t) => ({
      html: `<main class="stack"><header><span>${t('Biaya studio', 'Studio costs')} · USD</span><strong></strong><button id="go" aria-expanded="false" aria-controls="breakdown">${t('Rincian', 'Breakdown')}</button></header><div id="breakdown" hidden><article>${t('Sewa', 'Rent')}<b></b></article><article>${t('Alat', 'Tools')}<b></b></article><article>${t('Bahan', 'Materials')}<b></b></article></div></main>`,
      css: `header,article{padding:1rem;border-radius:var(--radius);border:1px solid var(--line);background:white}header{background:var(--second);color:var(--accent-hover)}strong,b{display:block;font-variant-numeric:tabular-nums;margin:.3rem 0}strong{font-size:2.3rem}button{background:var(--canvas);color:var(--ink);border-radius:2rem}#breakdown{display:grid;grid-template-columns:repeat(auto-fit,minmax(7rem,1fr));gap:.55rem}b{font-size:1.35rem}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const amounts=[37500,14000,8500],cards=all("article"),panel=one("#breakdown")
const price=cents=>new Intl.NumberFormat("${t('id-ID', 'en-US')}",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(cents/100)
one("strong").textContent=price(amounts.reduce((sum,value)=>sum+value,0))
cards.forEach((c,i)=>c.querySelector("b").textContent=price(amounts[i]))
go.onclick=()=>{
 const show=panel.hidden
 go.setAttribute("aria-expanded",show)
 go.textContent=show?"${t('Tutup rincian', 'Hide breakdown')}":"${t('Rincian', 'Breakdown')}"
 panel.hidden=!show
 cards.forEach(c=>c.getAnimations().forEach(a=>a.cancel()))
 if(!show||reduce.matches)return
 const total=one("strong").getBoundingClientRect()
 const bounds=cards.map(c=>c.getBoundingClientRect())
 cards.forEach((c,i)=>{
  const r=bounds[i]
  c.animate([{transform:"translate("+(total.left-r.left)+"px,"+(total.top-r.top)+"px) scale(.75)",opacity:0},{transform:"none",opacity:1}],{duration:330,delay:i*55,fill:"backwards",easing:"ease-out"})
 })
}`,
    }),
  }),
  // LY32
  study({
    id: 'g95b',
    component: 'grid',
    topic: 'layout',
    trigger: 'press',
    goal: 'navigate',
    where: 'Perencana agenda|Agenda planner',
    title: 'Dari minggu ke kepala agenda|Calendar Week Extraction',
    task: 'Pilih satu minggu bulan Februari. Tekan lagi untuk kembali ke tampilan bulan.|Choose a February week. Press it again to return to the month.',
    benefit:
      'Baris tanggal yang sama menautkan tampilan bulanan dan jadwal.|The same date row connects the month and its schedule.',
    risk: 'Membuat salinan baris menghilangkan fokus dan bisa menggandakan tanggal.|Cloning the row can lose focus and duplicate dates.',
    alternative:
      'Pertahankan satu tombol minggu dan letakkan agenda di bawahnya.|Keep a single week button and place its agenda underneath.',
    result:
      'Minggu terpilih berpindah ke atas rincian. Kalender pulih di minggu yang sama.|The chosen week moves above its agenda. The calendar restores the same week.',
    aliases: 'calendar week flip month agenda kalender',
    make: (t) => ({
      html: `<main class="panel stack"><h1>${t('Februari', 'February')} 2027</h1><section aria-label="${t('Minggu dalam bulan', 'Weeks in month')}"></section><div id="agenda" hidden><h2></h2><p>09.00 · ${t('Sketsa poster', 'Poster sketch')}</p><p>15.30 · ${t('Tinjauan tim', 'Team review')}</p></div><span class="muted">${t('Pilih minggu untuk membuka atau menutup agenda.', 'Select a week to open or close the agenda.')}</span></main>`,
      css: `h1{font-size:1.42rem;margin:0}h2{font-size:1.16rem}section{display:grid;gap:.42rem;min-width:0}button{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));padding:.45rem .2rem;align-items:center;font-variant-numeric:tabular-nums;background:var(--canvas);color:var(--ink)}button[aria-expanded=true]{color:var(--accent-hover);background:var(--second)}#agenda{border-left:3px solid var(--ink);padding-left:.9rem}`,
      engine: 'gsap',
      plugins: ['Flip'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
gsap.registerPlugin(Flip)
const month=one("section"),agenda=one("#agenda")
let tween
const weeks=Array.from({length:4},(_,week)=>{
 const row=document.createElement("button")
 const first=week*7+1
 row.dataset.week=first
 row.setAttribute("aria-controls","agenda")
 row.setAttribute("aria-expanded","false")
 for(let j=0;j<7;j++){
  const date=document.createElement("span")
  date.textContent=first+j
  row.append(date)
 }
 month.append(row)
 row.onclick=()=>select(row)
 return row
})
function select(row){
 tween?.progress(1)
 const state=Flip.getState(row)
 const open=agenda.hidden
 weeks.forEach(item=>item.hidden=open&&item!==row)
 row.setAttribute("aria-expanded",open)
 agenda.hidden=!open
 const first=Number(row.dataset.week)
 one("h2").textContent="${t('Agenda', 'Schedule')} · "+first+"–"+(first+6)+" ${t('Feb', 'Feb')}"
 if(!reduce.matches)tween=Flip.from(state,{duration:.46,ease:"power3.inOut",scale:true})
}
reduce.onchange=()=>tween?.progress(1)
window.onpagehide=()=>tween?.kill()`,
    }),
  }),
  // LY33
  study({
    id: 'g93b',
    component: 'list',
    topic: 'layout',
    trigger: 'press',
    goal: 'navigate',
    where: 'Peramban direktori|Directory browser',
    title: 'Pohon folder menjadi jalur lokasi|Tree to Breadcrumb Fold',
    task: 'Buka folder proyek untuk melihat isinya. Tekan nama proyek lagi untuk kembali.|Open the project folder, then press its name again to return.',
    benefit:
      'Cabang yang dilipat menyisakan konteks induk tanpa menyalin tautan.|Folding a branch preserves parent context without duplicating links.',
    risk: 'Memotong nama folder serupa dapat menyamarkan lokasi.|Truncating similar folder names can obscure the current location.',
    alternative:
      'Pertahankan daftar bertingkat ketika hierarki pendek.|Keep a nested list for a short hierarchy.',
    result:
      'Garis cabang memendek menjadi pemisah dan isi folder muncul di bawah jalur.|The branch shortens into a separator as the folder contents appear underneath.',
    aliases: 'tree breadcrumb path folder direktori jalur lokasi',
    make: (t) => ({
      html: `<main class="panel stack"><nav aria-label="${t('Lokasi folder', 'Folder location')}"><span>${t('Studio', 'Studio')}</span><svg viewBox="0 0 42 38" aria-hidden="true"><path d="M3 2V30Q3 35 9 35H40" pathLength="1"/></svg><button id="go" aria-controls="files" aria-expanded="false">${t('Proyek', 'Projects')}</button></nav><ul id="files" hidden><li>${t('Sampul', 'Cover')}.svg</li><li>${t('Isi', 'Pages')}.pdf</li></ul><p>${t('Pilih folder proyek.', 'Choose the projects folder.')}</p></main>`,
      css: `nav{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:.6rem;width:max-content;max-width:100%}nav span{grid-column:1/-1;font-size:1.25rem}svg{width:40px;margin:-1.4rem 0 0 .6rem;fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:1}button{padding-inline:.65rem}.compact{display:flex;flex-wrap:wrap;gap:.4rem}.compact svg{width:22px;rotate:-36deg;margin:0}.compact path{stroke-dashoffset:-.55;transition:stroke-dashoffset .3s}ul{margin:0;padding:0;list-style:none}li{padding:.75rem;border-top:1px solid var(--line)}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const folder=one("#files"),nav=one("nav")
go.onclick=()=>{
 const box=go.getBoundingClientRect()
 const open=folder.hidden
 go.setAttribute("aria-expanded",open)
 nav.classList.toggle("compact",open)
 folder.hidden=!open
 one("p").textContent=open?"${t('Pilih Proyek untuk kembali.', 'Select Projects to return.')}":"${t('Pilih folder proyek.', 'Choose the projects folder.')}"
 go.getAnimations().forEach(a=>a.cancel())
 const end=go.getBoundingClientRect()
 if(!reduce.matches)go.animate({transform:["translate("+(box.left-end.left)+"px,"+(box.top-end.top)+"px)","none"]},{duration:270,easing:"ease-out"})
}`,
    }),
  }),
  // LY34
  study({
    id: 'g29b',
    component: 'panel',
    topic: 'layout',
    trigger: 'drag',
    goal: 'explore',
    where: 'Editor responsif|Responsive editor',
    title: 'Panel samping menjadi lembar bawah|Inspector to Bottom Sheet',
    task: 'Ubah ukuran bentuk, lalu sempitkan ruang kerja dengan penggeser lebar.|Resize the shape, then narrow the workspace using its width slider.',
    benefit:
      'Menyusun ulang elemen yang sama mempertahankan nilai dan fokus.|Rearranging the same controls preserves values and focus.',
    risk: 'Memindahkan kontrol lewat duplikasi dapat menimbulkan dua nilai yang berbeda.|Duplicating controls for another layout can produce conflicting values.',
    alternative:
      'Gunakan satu kelompok isian dalam alur dokumen.|Keep a single set of fields in document flow.',
    result:
      'Panel bergeser ke bawah di ruang sempit. Penggeser dan ukuran bentuk tetap sama.|The inspector moves below the canvas when narrow. The slider and shape keep their values.',
    aliases: 'responsive inspector sheet sidebar breakpoint container query panel bawah',
    make: (t) => ({
      html: `<main class="stack"><div class="stage narrow"><section><i aria-hidden="true"></i></section><aside><label for="size">${t('Ukuran', 'Size')} · <output>60</output></label><input type="range" id="size" min="20" max="100" value="60"></aside></div><label for="width">${t('Lebar ruang kerja', 'Workspace width')}</label><input type="range" id="width" min="180" max="512" value="510"></main>`,
      css: `.stage{width:min(100%,var(--w,510px));min-width:0;display:grid;grid-template-columns:minmax(0,1fr) 10rem;align-items:stretch}section{min-height:10rem;display:grid;place-items:center;background:var(--line);border-radius:.6rem}i{width:var(--size,60px);aspect-ratio:1;background:var(--ink);border-radius:22%}aside{min-width:0;padding:1rem;background:#fff;border-radius:.7rem;display:grid;align-content:center;box-shadow:0 5px 16px #10121414}input{width:100%;margin:0}.narrow{grid-template-columns:minmax(0,1fr)}.narrow aside{border-radius:1rem 1rem .4rem .4rem;margin-top:-.75rem}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const stage = document.querySelector(".stage");
const size=one("#size"),width=one("#width"),inspector=one("aside")
size.oninput=()=>{
 stage.style.setProperty("--size",size.value+"px")
 one("output").textContent=size.value
}
width.oninput=()=>stage.style.setProperty("--w",width.value+"px")
let first=true
function place(){
 const narrow=stage.clientWidth<350
 if(narrow===stage.classList.contains("narrow")){first=false;return}
 const before=inspector.getBoundingClientRect()
 stage.classList.toggle("narrow",narrow)
 inspector.getAnimations().forEach(a=>a.cancel())
 const now=inspector.getBoundingClientRect()
 if(!first&&!reduce.matches)inspector.animate({transform:["translateY("+Math.sign(before.top-now.top)*24+"px)","none"],opacity:[.75,1]},{duration:260,easing:"ease-out"})
 first=false
}
place()
const layout=new ResizeObserver(()=>requestAnimationFrame(place))
layout.observe(stage)`,
    }),
  }),
  // LY35
  study({
    id: 'g92b',
    component: 'field',
    topic: 'layout',
    trigger: 'press',
    goal: 'prevent',
    where: 'Formulir daftar|Registration form',
    title: 'Ruang pesan validasi di antara baris|Inline Validation Space',
    task: 'Periksa formulir kosong lalu isi nama dan periksa kembali.|Check the empty form, enter a name and check again.',
    benefit:
      'Pesan di dekat isian menjelaskan kesalahan tanpa menutupi baris berikutnya.|A nearby message explains the error without covering the next field.',
    risk: 'Memindahkan fokus pada setiap pengetikan mengganggu koreksi.|Moving focus on every keystroke disrupts corrections.',
    alternative: 'Pindahkan fokus hanya saat pemeriksaan gagal.|Move focus only after a failed check.',
    result:
      'Kesalahan membuka ruang dan isian yang harus diperbaiki tetap terlihat.|The error creates space while the field requiring attention stays visible.',
    aliases: 'validation error inline form space shift validasi pesan galat',
    make: (t) => ({
      html: `<main class="panel stack"><div><label for="name">${t('Nama tampilan', 'Display name')}</label><input id="name" aria-describedby="hint" required maxlength="35"><div id="error"><p id="hint" class="error"></p></div></div><div><label for="city">${t('Kota (opsional)', 'City (optional)')}</label><input id="city" maxlength="50"></div><button id="go">${t('Periksa', 'Check fields')}</button><p role="status"></p></main>`,
      css: `#error{display:grid;grid-template-rows:0fr;transition:grid-template-rows .2s}#error p{overflow:hidden;margin:0}input[aria-invalid=true]{outline:2px solid var(--ink);outline-offset:2px}input[aria-invalid=true]+#error{grid-template-rows:1fr}input{margin-top:.4rem;scroll-margin:2.5rem}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const field=one("#name"),error=one("#error"),hint=one("#hint")
function valid(){return field.value.trim().length>=2}
function setError(show){
 field.setAttribute("aria-invalid",show)
 hint.textContent=show?"${t('Masukkan nama dengan minimal dua karakter.', 'Enter a name of at least two characters.')}":""
}
field.oninput=()=>{
 statusLine.textContent=""
 if(valid())setError(false)
}
go.onclick=()=>{
 const ok=valid()
 setError(!ok)
 statusLine.textContent=ok?"${t('Isian valid. Data tetap lokal.', 'Valid fields. Data stays local.')}":""
 if(!ok)field.focus()
}
new ResizeObserver(()=>{
 if(field===document.activeElement&&!valid())field.scrollIntoView({block:"nearest"})
}).observe(error)`,
    }),
  }),
]
