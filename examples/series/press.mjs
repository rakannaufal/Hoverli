import { study } from './study.mjs'

export const press = [
  // BT09
  study({
    id: 'c60a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Simpan artikel|Save article',
    title: 'Ujung pita terlipat saat disimpan|Saved Corner Crease',
    task: 'Simpan artikel lalu tekan kembali untuk melepas tanda.|Save the article, then press again to remove the marker.',
    benefit:
      'Siluet tersimpan bertahan setelah gerak selesai.|The saved silhouette persists after the motion.',
    risk: 'Warna saja mudah terlewat.|Color alone is easy to miss.',
    alternative: 'Gunakan status teks terpisah.|Provide a separate text status.',
    result:
      'Sisi bawah pita melipat dan tetap tampak sampai pilihan dilepas.|The ribbon folds at its tip and stays folded until cleared.',
    aliases: 'save bookmark folded ribbon lipat ikon',
    make: (t) => ({
      html: `<main class="panel"><p>${t('Esai pendek', 'Short essay')}</p><h1>${t('Merekam hujan', 'Recording rain')}</h1><div class="row"><button id="go" aria-pressed="false"><svg width="22" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3H19V21L12 16 5 21Z"/></svg>${t('Simpan', 'Save')}</button><span role="status">${t('Belum ditandai', 'Unmarked')}</span></div></main>`,
      css: `main{max-width:24rem}h1{font-family:var(--display)}button{display:flex;align-items:center;gap:.5rem;border-radius:3rem}path{fill:transparent;stroke:currentColor;stroke-width:2;transition:fill .24s;transform-origin:top}button[aria-pressed=true] path{fill:currentColor;animation:fold .38s ease-out}@keyframes fold{40%{transform:scaleY(.58) skewX(10deg)}75%{transform:scaleY(1.07)}}`,
      js: `const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
go.onclick=()=>{
 const saved=go.getAttribute("aria-pressed")==="false"
 go.setAttribute("aria-pressed",String(saved))
 statusLine.textContent=saved?"${t('Ditandai di demo', 'Marked in demo')}":"${t('Belum ditandai', 'Unmarked')}"
}`,
    }),
  }),
  // BT10
  study({
    id: 'c69a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'recover',
    where: 'Salin kode|Copy code',
    title: 'Salin dengan jalur pemulihan|Copy With Failure Branch',
    task: 'Coba salin saat izin ditolak. Aktifkan simulasi izin dan ulangi.|Try copying while denied, then allow simulated access and retry.',
    benefit:
      'Seleksi manual membantu saat papan klip tidak tersedia.|Manual selection helps when clipboard access is unavailable.',
    risk: 'Jangan menyatakan berhasil sebelum operasi selesai.|Wait for the operation to complete before claiming success.',
    alternative: 'Biarkan kode bisa dipilih dengan keyboard.|Make the snippet keyboard selectable.',
    result:
      'Penolakan memilih seluruh cuplikan. Setelah simulasi diizinkan tanda centang muncul.|Denial selects the entire snippet. An allowed simulation displays a check.',
    aliases: 'clipboard permission failed copy manual fallback',
    make: (t) => ({
      html: `<main class="panel stack"><label for="code">CSS</label><input id="code" type="text" value="display: grid" readonly><label><input type="checkbox"> ${t('Izinkan simulasi', 'Allow simulation')}</label><button id="go">${t('Salin', 'Copy')}<svg hidden aria-hidden="true" width="21" viewBox="0 0 24 24"><path d="m4 12 5 5 11-11" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><p role="status">${t('Simulasi ini tidak menulis ke papan klip.', 'This simulation leaves your clipboard unchanged.')}</p></main>`,
      css: `main{max-width:23rem}button,label{display:flex;align-items:center;gap:.5rem}button{justify-content:center}#code{font-weight:700}p{min-height:3em;font-size:.9rem}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const field=one("#code")
const allowed=one("input[type=checkbox]")
async function simulateCopy(){
 await wait(260)
 if(!allowed.checked)throw new Error("Permission denied")
}
go.onclick=async()=>{
 go.focus({preventScroll:true})
 if(go.hasAttribute("aria-busy"))return
 one("svg").setAttribute("hidden","")
 go.setAttribute("aria-busy","true")
 try{
   await simulateCopy()
   one("svg").removeAttribute("hidden")
   statusLine.textContent="${t('Simulasi salin berhasil.', 'Simulated copy succeeded.')}"
 }catch{
   if(document.hasFocus()&&document.activeElement===go){
     field.focus()
     field.select()
   }
   statusLine.textContent="${t('Izin ditolak. Salin teks dari kolom CSS secara manual.', 'Access denied. Copy the text manually from the CSS field.')}"
 }finally{go.removeAttribute("aria-busy")}
}`,
    }),
  }),
  // LY05
  study({
    id: 't56a',
    component: 'card',
    topic: 'layout',
    trigger: 'press',
    goal: 'explore',
    where: 'Kurasi gambar|Image curation',
    title: 'Ubin masuk ke panel pemeriksa|Thumbnail to Inspector',
    task: 'Periksa gambar lalu tutup panel untuk mengembalikannya.|Inspect the image and close the panel to send it back.',
    benefit:
      'Gambar yang sama menjaga hubungan antara asal dan tampilan detail.|A shared image connects the thumbnail and its detail view.',
    risk: 'Transformasi lama dapat meleset sesudah ukuran panel berubah.|Old transforms can misalign after a resize.',
    alternative: 'Gunakan panel detail tanpa transisi.|Display the detail panel immediately.',
    result:
      'Gambar mengisi bingkai kanan dan kembali tepat ke bidang semula.|The image fits the right frame and returns to its original footprint.',
    aliases: 'gsap flip fit thumbnail inspector zoom',
    make: (t) => ({
      html: `<main class="stack"><div><img src="ridge.webp" alt="${t('Punggung bukit', 'Ridge')}"><section>${t('Detail', 'Detail')}</section></div><button id="go" aria-expanded="false">${t('Periksa gambar', 'Inspect image')}</button><p role="status">${t('Cetakan 02', 'Print 02')}</p></main>`,
      css: `main div{display:grid;grid-template-columns:29% 1fr;gap:1rem;align-items:center}img,section{width:100%;aspect-ratio:1.2;object-fit:cover;border-radius:.7rem}section{display:grid;place-items:center;outline:1px dashed var(--ink)}img{z-index:1}button{justify-self:start}`,
      engine: 'gsap',
      plugins: ['Flip'],
      assets: ['ridge.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
gsap.registerPlugin(Flip)
const image=one("img"),slot=one("section")
let open=false
function fit(duration){
 gsap.killTweensOf(image)
 if(open)Flip.fit(image,slot,{scale:true,duration,ease:"power2.inOut"})
 else gsap.to(image,{x:0,y:0,scaleX:1,scaleY:1,duration,clearProps:"transform"})
}
go.onclick=()=>{
 open=!open
 go.setAttribute("aria-expanded",String(open))
 go.textContent=open?"${t('Tutup panel', 'Close panel')}":"${t('Periksa gambar', 'Inspect image')}"
 statusLine.textContent=open?"02 · 40 × 30 cm":"${t('Cetakan 02', 'Print 02')}"
 fit(reduce.matches?0:.48)
}
window.onresize=()=>fit(0)
reduce.onchange=()=>fit(0)`,
    }),
  }),
  // LY06
  study({
    id: 't57a',
    component: 'list',
    topic: 'layout',
    trigger: 'press',
    goal: 'organize',
    where: 'Antrean kerja|Task queue',
    title: 'Prioritas tugas naik ke atas|Priority Queue Reorder',
    task: 'Pilih tugas yang perlu dikerjakan lebih dulu.|Choose a task to prioritize.',
    benefit:
      'Perpindahan baris memperlihatkan dampak terhadap urutan kerja.|Moving neighboring rows shows how the queue changed.',
    risk: 'Urutan visual yang berbeda dari DOM mengacaukan navigasi.|A mismatch with document order disrupts navigation.',
    alternative:
      'Susun ulang daftar langsung dan pertahankan fokus.|Reorder directly while keeping focus.',
    result:
      'Tugas pilihan berada di awal dan tugas lainnya mempertahankan urutan relatif.|The chosen task is first and the other tasks keep their relative order.',
    aliases: 'flip reorder list prioritas',
    make: (t) => ({
      html: `<main class="stack"><h1>${t('Prioritaskan tugas', 'Prioritize a task')}</h1><ol><li><button>${t('Periksa teks', 'Review copy')}</button></li><li><button>${t('Pasang foto', 'Place photos')}</button></li><li><button>${t('Cetak bukti', 'Print proof')}</button></li></ol><p role="status"></p></main>`,
      css: `main{max-width:24rem}ol{margin:0;padding-left:1.7rem}li{margin-bottom:.55rem}button{text-align:left;width:100%;background:white;color:var(--ink)}li:first-child button{background:var(--ink);color:white}`,
      engine: 'gsap',
      plugins: ['Flip'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const statusLine = document.querySelector("[role=status]");
gsap.registerPlugin(Flip)
const queue=one("ol")
all("button").forEach(button=>button.onclick=()=>{
 const items=all("li")
 const before=Flip.getState(items)
 queue.prepend(button.closest("li"))
 button.focus({preventScroll:true})
 statusLine.textContent="${t('Urutan pertama', 'First in line')} · "+button.textContent
 if(!reduce.matches)Flip.from(before,{duration:.4,ease:"power2.out"})
})
reduce.onchange=()=>Flip.killFlipsOf("li")`,
    }),
  }),
]
