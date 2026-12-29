import { study } from './study.mjs'

export const lists = [
  // LY21
  study({
    id: 'g92a',
    component: 'list',
    topic: 'layout',
    trigger: 'press',
    goal: 'explain',
    where: 'Pusat bantuan|Help center',
    title: 'Jawaban membuka ruang di bawah pertanyaan|Inline Answer Push',
    task: 'Buka kedua jawaban dan tutup jawaban teratas.|Open both answers, then close the upper one.',
    benefit:
      'Tinggi yang mengikuti isi menjaga pertanyaan berikutnya tetap terlihat.|Content-sized expansion keeps the next question in flow.',
    risk: 'Batas tinggi tetap dapat memotong jawaban terjemahan.|Hard height limits may clip translations.',
    alternative: 'Gunakan details untuk pengungkapan sederhana.|Use details for a simple disclosure.',
    result:
      'Isi yang lebih panjang mendorong pertanyaan lain sesuai kebutuhannya.|A longer answer makes exactly the space it needs.',
    aliases: 'inline answer accordion height grid rows',
    make: (t) => ({
      html: `<main class="panel"><button aria-controls="first" aria-expanded="false">${t('Kapan studio buka?', 'When is the studio open?')}</button><section id="first" inert><div><p>${t('Selasa sampai Sabtu, pukul sembilan pagi hingga empat sore.', 'Tuesday to Saturday, nine in the morning to four in the afternoon.')}</p></div></section><button aria-controls="second" aria-expanded="false">${t('Bawa apa?', 'What should I bring?')}</button><section id="second" inert><div><p>${t('Satu lembar sketsa.', 'One sketch.')}</p></div></section></main>`,
      css: `button{background:var(--canvas);color:var(--ink);display:flex;gap:.75rem;justify-content:space-between;align-items:center;text-align:left;width:100%;border:1px solid var(--line);border-radius:var(--field);padding:.8rem 1rem;font-weight:700}button+section+button{margin-top:.6rem}button[aria-expanded=true]{background:var(--second);color:var(--accent-hover)}button:after{content:"+";font-size:1.4rem;line-height:1;color:var(--accent)}button[aria-expanded=true]:after{content:"−"}section{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s}section>div{min-height:0;overflow:hidden}p{padding:.9rem 0}[aria-expanded=true]+section{grid-template-rows:1fr}`,
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
all("button").forEach(btn=>btn.onclick=()=>{
 const panel=document.getElementById(btn.getAttribute("aria-controls"))
 panel.inert=!panel.inert
 btn.setAttribute("aria-expanded",String(!panel.inert))
})`,
    }),
  }),
  // LY22
  study({
    id: 'g93a',
    component: 'list',
    topic: 'layout',
    trigger: 'press',
    goal: 'navigate',
    where: 'Penjelajah folder|File explorer',
    title: 'Fokus kembali ke folder induk|Branch Collapse Return',
    task: 'Buka folder lalu tutup dari dalam dengan Escape atau tombol kembali.|Open the folder, then exit with Escape or the return button.',
    benefit:
      'Mengembalikan fokus memungkinkan navigasi lanjut tanpa mencari posisi awal.|Restoring focus keeps the next navigation step nearby.',
    risk: 'Menyembunyikan elemen berfokus bisa memindahkan fokus ke awal dokumen.|Hiding a focused child can send focus to the start of the document.',
    alternative: 'Fokuskan induk sebelum menutup daftar.|Focus the parent before collapsing the list.',
    result:
      'Folder tetap berfokus sesudah daftar anak tersembunyi.|The folder stays focused after its children disappear.',
    aliases: 'collapse tree return focus folder keyboard',
    make: (t) => ({
      html: `<main class="panel stack"><button id="go" aria-expanded="false" aria-controls="files">${t('Folder ilustrasi', 'Illustrations folder')}</button><section id="files" hidden><p>01.svg</p><p>02.svg</p><button class="soft">${t('Kembali ke folder', 'Back to folder')}</button></section></main>`,
      css: `section{margin-left:1.1rem;padding-left:1rem;border-left:2px solid var(--line)}p{overflow-wrap:anywhere}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const files=one("#files")
function expand(open){
 if(!open)go.focus()
 files.hidden=!open
 go.setAttribute("aria-expanded",String(open))
 if(open&&!reduce.matches)files.animate([{translate:"-12px 0",opacity:0},{translate:"0 0",opacity:1}],{duration:230})
}
go.onclick=()=>expand(files.hidden)
one(".soft").onclick=()=>expand(false)
files.onkeydown=e=>{if(["Escape","ArrowLeft"].includes(e.key)){e.preventDefault();expand(false)}}`,
    }),
  }),
  // LY23
  study({
    id: 'g94a',
    component: 'list',
    topic: 'layout',
    trigger: 'scroll',
    goal: 'explain',
    where: 'Catatan panjang|Long activity log',
    title: 'Tinggi daftar virtual dikoreksi saat dibaca|Virtual Row Height Correction',
    task: 'Gulir melalui catatan dengan panjang berbeda lalu kembali.|Scroll through notes of mixed lengths and return.',
    benefit:
      'Koreksi di atas titik baca mencegah catatan aktif melompat.|Correcting offsets above the anchor keeps the current note steady.',
    risk: 'Merender hanya baris terlihat bisa mengganggu pencarian bawaan browser.|Virtual rows can limit native find-in-page.',
    alternative: 'Sediakan pilihan menampilkan seluruh daftar.|Provide a way to display the full list.',
    result:
      'Perkiraan tinggi diganti ukuran nyata sementara nomor baris yang dibaca dipertahankan.|Measured heights replace estimates while the visible row stays anchored.',
    aliases: 'virtual scrolling anchor variable row height',
    make: (t) => ({
      html: `<main><button id="go" aria-pressed="false">${t('Tampilkan semua', 'Show all')}</button><ol></ol></main>`,
      css: `body{display:block;overflow-anchor:none}ol{position:relative;list-style:none;padding:0;margin:1rem 0}li{position:absolute;left:0;width:100%;background:white;border-bottom:5px solid var(--wash);padding:.96rem;overflow-wrap:anywhere}ol.full li{position:static}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const list=one("ol")
const notes=Array.from({length:80},(_,i)=>(i+1)+" · "+(i%3?"${t('Catatan tersimpan.', 'Note saved.')}":"${t('Dua halaman diperbarui. Referensi gambar dipindah ke bagian akhir dan diberi judul baru.', 'Two pages updated. Image references moved to the end and received new titles.')}"))
const heights=notes.map(()=>72)
const visible=new Map()
let full=false,pending=0
function draw(){
 pending=0
 let top=0,correction=0
 const offset=scrollY-list.offsetTop
 notes.forEach((note,i)=>{
  const keep=full||top+heights[i]>=offset-300&&top<=offset+innerHeight+300
  if(keep){
   const item=visible.get(i)||document.createElement("li")
   if(!visible.has(i)){
    item.textContent=note
    item.setAttribute("aria-posinset",i+1)
    item.setAttribute("aria-setsize",notes.length)
    list.insertBefore(item,[...list.children].find(el=>+el.getAttribute("aria-posinset")>i+1)||null)
    visible.set(i,item)
   }
   item.style.top=top+"px"
   const actual=item.offsetHeight
   if(!full&&top+heights[i]<=offset)correction+=actual-heights[i]
   heights[i]=actual
  }else if(visible.has(i)){
   visible.get(i).remove()
   visible.delete(i)
  }
  top+=heights[i]
 })
 list.style.height=full?"auto":top+"px"
 if(correction)window.scrollBy(0,correction)
}
function schedule(){if(!pending)pending=requestAnimationFrame(draw)}
window.addEventListener("scroll",schedule,{passive:true})
window.addEventListener("resize",schedule)
go.onclick=()=>{
 full=!full
 go.setAttribute("aria-pressed",String(full))
 list.classList.toggle("full",full)
 draw()
}
draw()`,
    }),
  }),
  // LY24
  study({
    id: 'g95a',
    component: 'list',
    topic: 'layout',
    trigger: 'press',
    goal: 'organize',
    where: 'Pengelola kontak|Contact manager',
    title: 'Penggabungan dua kelompok kontak|Group Merge Reflow',
    task: 'Gabungkan dua daftar lalu pisahkan lagi.|Merge the two lists, then split them again.',
    benefit:
      'Hilangnya judul kosong menandakan kelompok sudah berpindah.|Removing the empty heading shows the transfer completed.',
    risk: 'Hindari menggandakan identitas kontak saat menggabungkan.|Do not duplicate contact records during a merge.',
    alternative:
      'Tampilkan jumlah per kelompok setelah perubahan.|Provide a count for each group after the change.',
    result:
      'Empat kontak tampil di kelompok pertama dan kembali berpasangan saat dipisah.|All four contacts appear in the first group and return to two pairs on split.',
    aliases: 'merge list group layout',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-pressed="false">${t('Gabungkan grup', 'Merge groups')}</button><div><section><h2>A</h2><ul><li>Ina</li><li>Dian</li></ul></section><section><h2>B</h2><ul><li>Rio</li><li>Rara</li></ul></section></div><p role="status">A · 2 / B · 2</p></main>`,
      css: `main div{display:grid;grid-template-columns:1fr 1fr;gap:1rem;min-height:13rem}section{background:white;padding:1rem;border-radius:.6rem}h2{font-size:1rem}ul{list-style:none;margin:0;padding:0}li{padding:.4rem 0}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const [a,b]=all("ul"),moved=all("section+section li")
go.onclick=()=>{
 const merged=go.getAttribute("aria-pressed")==="false"
 const from=moved.map(item=>item.getBoundingClientRect())
 b.parentElement.hidden=merged
 const target=merged?a:b
 target.append(...moved)
 moved.forEach((item,i)=>{
  const r=item.getBoundingClientRect()
  if(!reduce.matches)item.animate([{translate:(from[i].left-r.left)+"px "+(from[i].top-r.top)+"px"},{translate:"0 0"}],{duration:420,easing:"ease-in-out"})
 })
 go.setAttribute("aria-pressed",String(merged))
 statusLine.textContent=merged?"A · 4":"A · 2 / B · 2"
}`,
    }),
  }),
  // LY25
  study({
    id: 'g96a',
    component: 'list',
    topic: 'layout',
    trigger: 'press',
    goal: 'navigate',
    where: 'Linimasa berita|News feed',
    title: 'Kiriman baru menunggu persetujuan|New Items Above Fold',
    task: 'Gulir daftar lalu pilih notifikasi kiriman baru.|Scroll the list then choose the new posts notice.',
    benefit:
      'Menunda penyisipan menjaga baris yang sedang dibaca.|Delaying insertion preserves the current reading position.',
    risk: 'Jangan langsung melompat ke awal ketika kiriman tiba.|Avoid an automatic jump when posts arrive.',
    alternative: 'Tawarkan tombol kembali ke posisi baca.|Offer a return to the previous position.',
    result:
      'Dua kiriman ditambahkan setelah dipilih. Tekanan berikutnya mengembalikan posisi baca.|Two posts appear on request. The next activation restores the previous reading position.',
    aliases: 'new posts above fold prepend scroll position',
    make: (t) => ({
      html: `<main class="panel stack"><button id="go">${t('Dua kiriman baru', 'Two new posts')}</button><ul tabindex="0" aria-label="${t('Kiriman', 'Posts')}"><li>04 · ${t('Pameran dibuka', 'Exhibition opens')}</li><li>03 · ${t('Poster dipasang', 'Posters hung')}</li><li>02 · ${t('Cetakan siap', 'Prints ready')}</li><li>01 · ${t('Sketsa lengkap', 'Sketches complete')}</li></ul></main>`,
      css: `ul{list-style:none;margin:0;padding:0;overflow:auto;max-height:11rem;overflow-anchor:none}li{padding:1rem .5rem;border-bottom:1px solid var(--line)}.new{background:var(--canvas)}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const stream=one("ul")
let prior=0,inserted=false,atStart=false
go.onclick=()=>{
 if(!inserted){
   for(const title of ["05 · ${t('Lokakarya', 'Workshop')}","06 · ${t('Tur kurator', 'Curator tour')}"]){
     const post=document.createElement("li")
     post.className="new"
     post.textContent=title
     stream.prepend(post)
     prior+=post.offsetHeight
   }
   inserted=true
 }
 if(!atStart)prior+=stream.scrollTop
 stream.scrollTo({top:atStart?prior:0,behavior:reduce.matches?"instant":"smooth"})
 if(atStart)prior=0
 atStart=!atStart
 go.textContent=atStart?"${t('Kembali membaca', 'Resume reading')}":"${t('Ke awal', 'Back to top')}"
}`,
    }),
  }),
]
