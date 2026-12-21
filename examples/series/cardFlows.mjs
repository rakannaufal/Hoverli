import { study } from './study.mjs'

export const cardFlows = [
  // LY26
  study({
    id: 'g104a',
    component: 'card',
    topic: 'layout',
    trigger: 'drag',
    goal: 'explore',
    where: 'Tumpukan referensi|Reference deck',
    title: 'Tumpukan menyebar dan berkumpul|Deck Spread and Collect',
    task: 'Geser pengatur jarak, lalu pilih kartu depan.|Spread the deck with the slider, then select a card to lead.',
    benefit:
      'Gerak dari titik bersama menjaga hubungan antarkartu.|A shared origin makes the deck relationship clear.',
    risk: 'Tumpukan rapat bisa menyembunyikan kontrol.|A tight deck can hide controls.',
    alternative: 'Letakkan pilihan kartu di luar tumpukan.|Keep card controls outside the deck.',
    result:
      'Kartu terpilih berada paling depan setelah tumpukan menutup.|The chosen card leads after the deck closes.',
    aliases: 'motion spring deck fan stack cards',
    make: (t) => ({
      html: `<main class="panel stack"><div class="stage" aria-hidden="true"><b>A</b><b>B</b><b>C</b></div><label for="spread">${t('Jarak', 'Spread')}</label><input id="spread" type="range" value="80"><div class="row"><button aria-pressed="true">A</button><button aria-pressed="false">B</button><button aria-pressed="false">C</button></div></main>`,
      css: `main{max-width:24rem}.stage{display:grid;place-items:center;height:9rem}b{grid-area:1/1;display:grid;place-items:center;width:5rem;aspect-ratio:.75;background:var(--ink);color:white;border:1px solid var(--line);font:650 2rem var(--display);border-radius:var(--radius)}b:nth-child(2){background:var(--line);color:var(--ink)}b:last-child{background:white;color:var(--ink)}input{width:100%;margin:0}.row{justify-content:center}[aria-pressed=true]{background:var(--ink);text-decoration:underline;color:white}`,
      engine: 'motion',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const stage = document.querySelector(".stage");
const cards=all("b"),spread=one("input")
const springs=[]
let selected=0
function position(animate){
 const distance=Math.max(0,(stage.clientWidth-106)/2)*spread.valueAsNumber/100
 springs.splice(0).forEach(spring=>spring.stop())
 cards.forEach((card,i)=>{
   card.style.zIndex=i===selected?3:i
   const side=i-1
   const transform="translateX("+side*distance+"px) rotate("+side*(3+spread.valueAsNumber*.08)+"deg)"
   if(!animate||reduce.matches)card.style.transform=transform
   else springs.push(Motion.animate(card,{transform},{type:"spring",stiffness:320,damping:27}))
 })
}
spread.oninput=()=>position(false)
all("button").forEach((btn,i)=>btn.onclick=()=>{
 selected=i
 all("button").forEach(item=>item.setAttribute("aria-pressed",String(item===btn)))
 spread.value=0
 position(true)
})
new ResizeObserver(()=>position(false)).observe(stage)
position(false)
reduce.onchange=()=>position(false)`,
    }),
  }),
  // LY27
  study({
    id: 'g105a',
    component: 'card',
    topic: 'layout',
    trigger: 'drag',
    goal: 'organize',
    where: 'Papan tugas|Task board',
    title: 'Ruang tujuan sebelum kartu pindah|Cross-Lane Placeholder',
    task: 'Seret tugas ke lajur lain atau tekan kartu untuk memindahkan.|Drag the task across lanes or press the card to move.',
    benefit:
      'Ruang kosong memperjelas posisi setelah pelepasan.|A placeholder shows where the dropped task will land.',
    risk: 'Jangan menyisakan ruang palsu setelah gestur batal.|Clear the placeholder on cancellation.',
    alternative: 'Sediakan pemindahan dengan tombol tunggal.|Allow a single-button move.',
    result:
      'Bayangan berubah menjadi kartu di lajur tujuan. Pembatalan memulihkan lajur asal.|A card replaces the placeholder at the destination. Cancellation restores the original lane.',
    aliases: 'gsap flip kanban drag placeholder',
    make: (t) => ({
      html: `<main class="stack"><div class="stage"><section><b>${t('Antrean', 'Queue')}</b><button id="go">${t('Logo', 'Logo')}</button></section><section><b>${t('Selesai', 'Done')}</b></section></div><p role="status">${t('Antrean', 'Queue')}</p></main>`,
      css: `.stage{display:grid;grid-template-columns:1fr 1fr;gap:.5rem;overflow:clip;padding:.25rem}section{min-height:12rem;background:var(--line);padding:.6rem;border-radius:.6rem}b{display:block;margin-bottom:.8rem}button,.drop:after{display:grid;place-items:center;min-height:64px;width:100%;padding:.3rem;border-radius:var(--radius);box-sizing:border-box}button{touch-action:none;cursor:grab;position:relative;user-select:none;z-index:1}.drop:after{content:"";background:white;border:2px dashed var(--ink)}`,
      engine: 'gsap',
      plugins: ['Flip'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
gsap.registerPlugin(Flip)
const zones=all("section")
let start,drag=false
function other(){return zones.find(zone=>zone!==go.parentElement)}
function finish(target){
 const before=Flip.getState(go)
 zones.forEach(zone=>zone.classList.remove("drop"))
 target.append(go)
 gsap.set(go,{x:0,y:0})
 statusLine.textContent=target.querySelector("b").textContent
 go.focus({preventScroll:true})
 if(!reduce.matches)Flip.from(before,{duration:.28})
}
go.onpointerdown=e=>{go.setPointerCapture(e.pointerId);start=e;drag=false}
go.onpointermove=e=>{
 if(!start)return
 const x=e.clientX-start.clientX,y=e.clientY-start.clientY
 if(Math.hypot(x,y)>5)drag=true
 if(!drag)return
 gsap.set(go,{x,y})
 const r=other().getBoundingClientRect()
 other().classList.toggle("drop",e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)
}
go.onpointerup=()=>{start=null;if(drag)finish(one(".drop")||go.parentElement)}
go.onpointercancel=()=>{start=null;finish(go.parentElement)}
go.onclick=e=>{if(!e.detail||!drag)finish(other())}
reduce.onchange=()=>Flip.killFlipsOf(go)`,
    }),
  }),
  // LY28
  study({
    id: 'g109a',
    component: 'navigation',
    topic: 'layout',
    trigger: 'press',
    goal: 'organize',
    where: 'Kelola berkas|File manager',
    title: 'Bilah aksi untuk berkas terpilih|Selection Action Shelf',
    task: 'Tandai satu atau dua berkas, lalu bersihkan pilihan.|Select one or two files, then clear the selection.',
    benefit:
      'Bilah muncul hanya ketika ada tindakan yang relevan.|The shelf appears only when a selection makes it useful.',
    risk: 'Jangan menimpa baris terakhir dengan bilah bawah.|Keep the bottom action clear of the final row.',
    alternative: 'Cadangkan ruang aksi di akhir daftar.|Reserve space at the end of the list.',
    result:
      'Jumlah pilihan diperbarui dan bilah hilang setelah pilihan kosong.|The count updates and clearing the last item hides the shelf.',
    aliases: 'contextual action bar bulk select',
    make: (t) => ({
      html: `<main class="panel"><h1>${t('Berkas', 'Files')}</h1><label><input type="checkbox"> Aurora.svg</label><label><input type="checkbox"> Teja.webp</label><footer hidden><output>0</output><button id="go">${t('Bersihkan', 'Clear')}</button></footer></main>`,
      css: `main{max-width:23rem;min-height:17rem}h1{font-size:1.35rem}label,footer{display:flex;align-items:center;gap:.55rem}label{border-bottom:1px solid var(--line)}input{width:1.15rem}footer{justify-content:space-between;position:sticky;bottom:.35rem;padding:.55rem;background:var(--line);border-radius:.7rem;margin-top:.6rem;animation:rise .27s ease-out}@keyframes rise{from{translate:0 .8rem;opacity:.15}}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const files=all("input")
function update(){
 const count=files.filter(field=>field.checked).length
 one("output").textContent=count+" ${t('dipilih', 'selected')}"
 one("footer").hidden=!count
}
files.forEach(file=>file.onchange=update)
go.onclick=()=>{
 files.forEach(file=>file.checked=false)
 files[0].focus()
 update()
}`,
    }),
  }),
  // LY29
  study({
    id: 'g110a',
    component: 'panel',
    topic: 'layout',
    trigger: 'press',
    goal: 'explore',
    where: 'Detail pelanggan|Customer detail',
    title: 'Rincian berganti dalam panel yang sama|Context Panel Retarget',
    task: 'Ganti pilihan beberapa kali dengan cepat.|Switch contacts a few times quickly.',
    benefit:
      'Kerangka tetap mempertahankan posisi saat rincian baru dipilih.|A stationary frame keeps details in the same place.',
    risk: 'Respons lama tidak boleh mengganti kontak yang aktif.|A late response must not replace the active contact.',
    alternative:
      'Simpan data kecil secara lokal untuk pergantian langsung.|Keep small records local for immediate switching.',
    result:
      'Hanya data orang terakhir yang dipilih muncul setelah simulasi selesai.|Only the last selected person’s details appear after the simulation.',
    aliases: 'cancel panel update customer detail',
    make: (t) => ({
      html: `<main class="stack"><div class="row"><button aria-pressed="true">Laras</button><button aria-pressed="false">Arif</button><button aria-pressed="false">Risa</button></div><section class="panel" aria-live="polite"><h1>Laras</h1><p>Solo · 03</p></section><small>${t('Data contoh', 'Sample data')}</small></main>`,
      css: `section{min-height:10rem}button{padding:.6rem .8rem}button[aria-pressed=true]{background:var(--ink);text-decoration:underline;color:white}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const records=["Solo · 03","Bandung · 12","Malang · 08"]
let task
all("button").forEach((btn,i)=>btn.onclick=()=>{
 clearTimeout(task)
 all("button").forEach(button=>button.setAttribute("aria-pressed",String(button===btn)))
 one("h1").textContent=btn.textContent
 one("p").textContent="${t('Memuat…', 'Loading…')}"
 task=setTimeout(()=>{
  one("p").textContent=records[i]
  if(!reduce.matches)one("p").animate([{translate:"0 8px",opacity:.3},{translate:"0 0",opacity:1}],{duration:240})
 },i===0?800:260)
})`,
    }),
  }),
  // LY30
  study({
    id: 'g119a',
    component: 'navigation',
    topic: 'layout',
    trigger: 'focus',
    goal: 'prevent',
    where: 'Formulir ponsel|Mobile form',
    title: 'Bilah aksi saat keyboard terbuka|Keyboard-Safe Action Bar',
    task: 'Fokuskan kolom terakhir. Coba pula tombol pratinjau.|Focus the last field and try the preview action. ',
    benefit:
      'Menjaga ruang di bawah isian membantu pengguna memeriksa masukan.|Space beneath the focused field helps people check what they entered.',
    risk: 'Keyboard virtual dapat mengubah area tampilan tanpa mengubah tinggi dokumen.|A virtual keyboard can change the visual viewport without resizing the document.',
    alternative:
      'Lepaskan posisi lengket saat ruang vertikal habis.|Remove stickiness in short viewports.',
    result:
      'Pada area pendek bilah kembali ke alur isi, dan pratinjau menampilkan masukan lokal.|The bar returns to normal flow in a short viewport. Preview shows local input.',
    aliases: 'keyboard safe sticky actions mobile form',
    make: (t) => ({
      html: `<main class="panel stack"><label>${t('Kota', 'City')}<input value="Malang"></label><label>${t('Catatan', 'Notes')}<textarea rows="3">${t('Ambil pagi hari', 'Morning pickup')}</textarea></label><footer><button id="go">${t('Pratinjau', 'Preview')}</button></footer><p role="status"></p></main>`,
      css: `body{display:block;min-height:100dvh}html{scroll-padding-block:1rem 6rem}main{max-width:24rem}label{margin-bottom:12dvh}input,textarea{display:block;margin-top:.4rem;scroll-margin-bottom:1rem}footer{position:sticky;bottom:0;background:white;padding:.6rem 0 max(.6rem,env(safe-area-inset-bottom))}button{width:100%}p{overflow-wrap:anywhere}@media(max-height:440px){footer{position:static}}main:focus-within footer{border-top:1px solid var(--line)}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
go.onclick=()=>statusLine.textContent=one("input").value+" · "+one("textarea").value`,
    }),
  }),
]
