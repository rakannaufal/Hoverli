import { study } from './study.mjs'

export const layoutDetails = [
  // LY36
  study({
    id: 'g94b',
    component: 'list',
    topic: 'layout',
    trigger: 'press',
    goal: 'navigate',
    where: 'Pengelola data|Data manager',
    title: 'Kembali ke baris terpilih|Virtual Selection Return',
    task: 'Buka rincian arsip lalu kembali ke posisi semula dalam daftar panjang.|Open a record and return to its position in a long list.',
    benefit:
      'Kunci yang tetap memungkinkan pemulihan baris tanpa menyimpan seluruh daftar di DOM.|A stable key restores one row without keeping the entire list in the DOM.',
    risk: 'Indeks visual lama bisa menunjuk data lain setelah urutan berubah.|A stale visual index can point to another record after reordering.',
    alternative:
      'Simpan ID dan pindahkan fokus ke baris terdekat jika data hilang.|Store the ID and focus a nearby row if the item disappears.',
    result:
      'Daftar merender ulang satu kelompok sebelum memberi fokus dan penanda pada rekaman asal.|The list redraws a single batch before focusing and marking the original record.',
    aliases: 'windowed list virtual selection return fokus posisi daftar',
    make: (t) => ({
      html: `<main class="panel stack"><section><h1>${t('Arsip', 'Archive')}</h1><div id="records" class="stack"></div><button id="next">${t('Kelompok berikutnya', 'Next group')}</button></section><article hidden><h2 tabindex="-1"></h2><p>${t('Naskah digital · Satu halaman', 'Digital manuscript · One page')}</p><button id="go">${t('Kembali ke arsip', 'Back to records')}</button></article></main>`,
      css: `h1,h2{font-size:1.4rem}#records{gap:.3rem;margin-bottom:.8rem}#records button{text-align:left;color:var(--ink);background:var(--canvas)}button.current{border-inline-start:4px solid var(--ink);animation:return .75s ease-out}@keyframes return{from{background-color:var(--paper)}}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const archive=one("section"),detail=one("article"),list=one("#records")
const rows=Array.from({length:120},(_,i)=>"ST-"+(401+i))
let offset=0,key=""
function render(){
 const batch=rows.slice(offset,offset+4)
 list.replaceChildren(...batch.map(id=>{
  const button=document.createElement("button")
  button.textContent=id
  button.dataset.key=id
  button.onclick=()=>{
   key=id
   archive.hidden=true
   detail.hidden=false
   one("h2").textContent=key
   one("h2").focus()
   list.replaceChildren()
  }
  return button
 }))
}
one("#next").onclick=()=>{offset=(offset+4)%rows.length;render();list.firstElementChild.focus()}
go.onclick=()=>{
 offset=Math.floor(Math.max(0,rows.indexOf(key))/4)*4
 render()
 archive.hidden=false
 detail.hidden=true
 const row=Array.from(list.children).find(el=>el.dataset.key===key)||list.firstElementChild
 if(row){row.classList.add("current");row.focus()}
}
render()`,
    }),
  }),
  // LY37
  study({
    id: 'g04a',
    component: 'grid',
    topic: 'layout',
    trigger: 'press',
    goal: 'explore',
    where: 'Galeri unggulan|Featured gallery',
    title: 'Alihkan ruang antarubin|Span Transfer Grid',
    task: 'Pilih panorama yang ingin diperlebar. Coba berpindah dengan cepat.|Pick a panorama to expand. Try switching quickly.',
    benefit:
      'Memberi ruang ke gambar terpilih menjaga opsi lain tetap terlihat.|Giving the selected image more space preserves the other options.',
    risk: 'Selama perpindahan gambar dapat terdistorsi jika rasio dipaksa.|Forcing aspect ratios can distort images during transitions.',
    alternative:
      'Gunakan pemotongan stabil dengan object-fit atau buka detail tersendiri.|Keep a stable crop with object-fit or use a separate detail view.',
    result:
      'Ubin aktif memperoleh kolom tambahan. Urutan fokus tidak berubah.|The active tile gains an extra column without altering focus order.',
    aliases: 'grid span flip featured tile gambar membesar',
    make: (t) => ({
      html: `<main class="stack"><h1>${t('Pilih panorama', 'Feature a view')}</h1><div class="stage"><button aria-pressed="true"><img src="ridge.webp" alt=""><span>${t('Bukit', 'Ridge')}</span></button><button aria-pressed="false"><img src="valley.webp" alt=""><span>${t('Danau', 'Lake')}</span></button></div></main>`,
      css: `.stage{display:grid;position:relative;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:12rem;gap:.6rem}h1{font-size:1.4rem}button{padding:0;position:relative;overflow:hidden;background:var(--second);color:var(--accent-hover)}img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}span{position:absolute;bottom:0;left:0;right:0;display:block;background:var(--paper);color:var(--accent);font-size:.94rem;padding:.7rem .2rem}button[aria-pressed=true]{grid-column:span 2}button[aria-pressed=true] span{background:var(--accent);text-decoration:underline;text-underline-offset:.2em;color:white}`,
      engine: 'gsap',
      plugins: ['Flip'],
      assets: ['ridge.webp', 'valley.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
gsap.registerPlugin(Flip)
const tiles=all("button")
let movement
tiles.forEach(tile=>tile.onclick=()=>{
 if(tile.getAttribute("aria-pressed")==="true")return
 movement?.progress(1)
 const state=Flip.getState(tiles)
 tiles.forEach(el=>el.setAttribute("aria-pressed",tile===el))
 if(!reduce.matches)movement=Flip.from(state,{duration:.45,ease:"power3.inOut",absolute:true})
})
reduce.onchange=()=>movement?.progress(1)
window.onpagehide=()=>movement?.kill()`,
    }),
  }),
  // LY38
  study({
    id: 'g23b',
    component: 'panel',
    topic: 'layout',
    trigger: 'drag',
    goal: 'compare',
    where: 'Pembanding desain|Design comparison',
    title: 'Kunci rasio dua pratinjau|Proportional Compare Lock',
    task: 'Pindahkan pembatas dengan penggeser lalu ubah ukuran jendela.|Move the divider with the slider and resize the window.',
    benefit:
      'Rasio yang tersimpan membuat perbandingan konsisten saat area kerja berubah.|A stored ratio keeps comparisons stable across workspace widths.',
    risk: 'Sisi yang terlalu sempit bisa menghilangkan objek utama.|A narrow pane can crop the main subject.',
    alternative:
      'Batasi lebar minimum atau susun gambar secara vertikal.|Set a minimum width or stack the images vertically.',
    result:
      'Kedua sisi berbagi ruang dengan jumlah tetap 100% termasuk saat jendela berubah.|The panes share a constant 100% even when the window resizes.',
    aliases: 'split view compare slider ratio dua gambar pembatas',
    make: (t) => ({
      html: `<main class="stack"><div class="stage"><img src="valley.webp" alt="${t('Danau', 'Lake')}"><img src="ridge.webp" alt="${t('Bukit', 'Ridge')}"><i aria-hidden="true"></i></div><label for="balance">${t('Rasio panel', 'Pane ratio')} · <output>50 / 50</output></label><input type="range" id="balance" value="50" min="25" max="75"></main>`,
      css: `.stage{display:grid;grid-template-columns:minmax(0,var(--ratio,50%)) minmax(0,1fr);position:relative;height:clamp(12rem,55vw,18rem);overflow:hidden;border-radius:1rem;touch-action:pan-y;cursor:ew-resize}img{width:100%;height:100%;object-fit:cover;pointer-events:none}i{position:absolute;background:white;width:4px;left:var(--ratio,50%);translate:-50% 0;top:0;bottom:0}i:after{position:absolute;content:"";width:14px;height:34px;border-radius:1rem;background:#fff;top:50%;left:-5px;translate:0 -50%;box-shadow:0 0 0 1px var(--ink)}input{width:100%;margin:0}`,
      assets: ['ridge.webp', 'valley.webp'],
      js: `const one = selector => document.querySelector(selector);
const stage = document.querySelector(".stage");
const field=one("input")
function sync(){
 const ratio=field.valueAsNumber
 stage.style.setProperty("--ratio",ratio+"%")
 one("output").textContent=ratio+" / "+(100-ratio)
}
function split(event){
 const rect=stage.getBoundingClientRect()
 field.value=100*(event.clientX-rect.left)/rect.width
 sync()
}
stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);split(e)}
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))split(e)}
field.oninput=sync
sync()`,
    }),
  }),
  // LY39
  study({
    id: 'g89a',
    component: 'list',
    topic: 'layout',
    trigger: 'press',
    goal: 'organize',
    where: 'Daftar pengaturan|Settings list',
    title: 'Sudut mengikuti batas grup|Group Boundary Stitch',
    task: 'Sembunyikan pengaturan tambahan lalu tampilkan lagi.|Hide the extra settings and show them again.',
    benefit:
      'Sudut yang mengikuti baris terluar mempertahankan batas kelompok.|Corners following the outer rows preserve group boundaries.',
    risk: 'Sudut membulat saja tidak cukup menjelaskan pengelompokan.|Rounded edges alone do not communicate grouping.',
    alternative:
      'Pertahankan judul kelompok dan pemisah antarbaris.|Keep the group heading and row separators.',
    result:
      'Kedua baris tengah mendapat sudut luar ketika baris tepi tersembunyi.|The middle rows inherit the outside corners when the edge rows disappear.',
    aliases: 'grouped list corner first last border radius sudut',
    make: (t) => ({
      html: `<main class="stack"><h1>${t('Profil tampilan', 'Display profile')}</h1><label class="row"><input type="checkbox" checked>${t('Opsi tambahan', 'Extra options')}</label><ul><li>${t('Skala layar', 'Display scale')} · 100%</li><li>${t('Bahasa', 'Language')} · ID</li><li>${t('Tema terang', 'Light theme')}</li><li>${t('Kepadatan normal', 'Normal density')}</li></ul></main>`,
      css: `h1{font-size:1.4rem;margin:0}label{cursor:pointer}input{width:1.3rem;margin:0}ul{list-style:none;margin:0;padding:0}li{background:white;padding:1rem;border-bottom:1px solid var(--line);transition:border-radius .24s}li:first-child,main:has(input:not(:checked)) li:nth-child(2){border-radius:1.35rem 1.35rem 0 0}li:last-child,main:has(input:not(:checked)) li:nth-last-child(2){border-radius:0 0 1.35rem 1.35rem;border-bottom-color:transparent}main:has(input:not(:checked)) li:is(:first-child,:last-child){display:none}`,
    }),
  }),
  // LY40
  study({
    id: 'g98a',
    component: 'card',
    topic: 'layout',
    trigger: 'press',
    goal: 'organize',
    where: 'Kurasi koleksi|Collection curation',
    title: 'Satukan aksi kartu terpilih|Card Action Detach',
    task: 'Pilih beberapa karya lalu simpan seluruh pilihan sekaligus.|Select several works and save the selection together.',
    benefit:
      'Satu bilah bersama memperjelas jumlah objek yang akan berubah.|A shared action bar makes the affected count explicit.',
    risk: 'Aksi massal tanpa jumlah jelas bisa mengubah item yang tidak diinginkan.|Uncounted bulk actions can change unintended items.',
    alternative:
      'Tampilkan hitungan dan izinkan pembatalan pilihan sebelum menyimpan.|Display a count and allow deselection before saving.',
    result:
      'Saat dua karya terpilih, tombol simpan bergeser ke bilah bersama tanpa kehilangan pilihan.|With two selections, the save button moves into a shared bar without losing the selection.',
    aliases: 'bulk select card actions toolbar multiple pilihan bersama',
    make: (t) => ({
      html: `<main class="stack"><div class="cards"><button aria-pressed="true">${t('Garis', 'Lines')}</button><button aria-pressed="false">${t('Titik', 'Dots')}</button><button aria-pressed="false">${t('Pola', 'Pattern')}</button></div><div class="bar"><button id="go">${t('Simpan 1', 'Save 1')}</button></div><p role="status">${t('Koleksi simulasi', 'Simulated collection')}</p></main>`,
      css: `.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.55rem}.cards button{min-height:7rem;background:white;border:1px solid var(--line);border-radius:var(--radius);color:var(--ink);padding:.5rem .1rem}.cards button:before{content:"";display:block;height:3rem;margin:.2rem .42rem .8rem;background:repeating-linear-gradient(110deg,var(--ink) 0 3px,var(--canvas) 3px 8px)}.cards button:nth-child(2):before{background:radial-gradient(var(--ink) 30%,var(--canvas) 32%) 0 0/12px 12px}.cards button:last-child:before{background:repeating-conic-gradient(var(--ink) 0 25%,var(--canvas) 0 50%) 0 0/20px 20px}.cards button[aria-pressed=true]{border-color:var(--ink);text-decoration:underline;text-underline-offset:.2em}.bar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.55rem}#go{font-size:.88rem;padding:.42rem .1rem;overflow-wrap:anywhere}.bulk #go{grid-column:1/-1;border-radius:2rem}p{text-align:center}`,
      engine: 'motion',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const cards=all(".cards button"),bar=one(".bar")
let transition
const selected=()=>cards.filter(b=>b.getAttribute("aria-pressed")==="true")
function layout(){
 const picked=selected()
 transition?.stop()
 go.style.transform=""
 const initial=go.getBoundingClientRect()
 bar.classList.toggle("bulk",picked.length!==1)
 go.style.gridColumn=picked.length===1?String(1+cards.indexOf(picked[0])):""
 go.disabled=!picked.length
 go.textContent="${t('Simpan', 'Save')} "+picked.length
 const end=go.getBoundingClientRect()
 if(!reduce.matches)transition=Motion.animate(go,{transform:["translateX("+(initial.left+initial.width/2-end.left-end.width/2)+"px) scaleX("+(initial.width/end.width)+")","translateX(0px) scaleX(1)"]},{duration:.24})
}
cards.forEach(card=>card.onclick=()=>{
 card.setAttribute("aria-pressed",card.getAttribute("aria-pressed")!=="true")
 statusLine.textContent=selected().length+" ${t('dipilih', 'selected')}"
 layout()
})
go.onclick=()=>statusLine.textContent="${t('Koleksi simulasi · ', 'Simulated collection · ')}"+selected().map(card=>card.textContent).join(", ")
reduce.onchange=()=>{transition?.stop();go.style.transform=""}
window.onpagehide=()=>transition?.stop()`,
    }),
  }),
]
