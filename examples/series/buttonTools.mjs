import { study } from './study.mjs'

export const buttonTools = [
  // BT36
  study({
    id: 'j33a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Kontrol media|Media control',
    title: 'Gelombang bisu yang dapat dibalik|Reversible Mute Wave',
    task: 'Ubah status suara saat gelombang masih bergerak. Simulasi ini tanpa audio.|Toggle mute while the wave is still moving. This simulation is silent.',
    benefit:
      'Bentuk garis mempertegas keadaan audio tanpa bergantung pada warna.|The line shape reinforces audio state independently of color.',
    risk: 'Gambar gelombang dapat disalahartikan sebagai pengukuran volume nyata.|A waveform can be mistaken for a live volume measurement.',
    alternative:
      'Tambahkan status tertulis dan nama tombol yang tetap.|Include a text status and stable button name.',
    result:
      'Garis suara memendek menjadi garis datar dan kembali dari posisi terakhir.|The sound bars collapse into a flat line and reverse from their current position.',
    aliases: 'svg audio mute waveform tombol suara bisu',
    make: (t) => ({
      html: `<main class="panel stack"><button id="go" aria-pressed="false"><svg viewBox="0 0 68 40" aria-hidden="true"><path d="M6 15v10"/><path d="M14 8v24"/><path d="M22 12v16"/><path d="M30 3v34"/><path d="M38 6v28"/><path d="M46 12v16"/><path d="M54 10v20"/><path d="M62 16v8"/><path d="M6 20h56"/></svg>${t('Bisukan', 'Mute')}</button><p role="status">${t('Simulasi · Suara aktif', 'Simulation · Sound on')}</p></main>`,
      css: `main{text-align:center}button{display:flex;align-items:center;gap:1rem;padding:.7rem 1.6rem;border-radius:4rem;justify-self:center}svg{width:4.3rem;stroke:currentColor;stroke-linecap:round;stroke-width:3}path{transform-origin:center;transition:transform .32s ease}path:last-child{transform:scaleX(0)}[aria-pressed=true] path{transform:scaleY(.03)}[aria-pressed=true] path:last-child{transform:scaleX(1)}`,
      js: `const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
go.onclick=()=>{
 const muted=go.getAttribute("aria-pressed")!=="true"
 go.setAttribute("aria-pressed",muted)
 statusLine.textContent=muted?"${t('Simulasi · Bisu', 'Simulation · Muted')}":"${t('Simulasi · Suara aktif', 'Simulation · Sound on')}"
}`,
    }),
  }),
  // BT37
  study({
    id: 'c08b',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'explain',
    where: 'Tutor pintasan|Shortcut tutor',
    title: 'Jejak pintasan dua tombol|Chorded Shortcut Echo',
    task: 'Fokuskan tombol latihan lalu tekan Shift dan K bersama, atau ketuk untuk melihat contohnya.|Focus the practice button and press Shift and K together, or tap for a demonstration.',
    benefit:
      'Umpan balik setiap tombol membantu mempelajari urutan pintasan.|Feedback for each key teaches the shortcut sequence.',
    risk: 'Pintasan global bisa mengganggu pengetikan atau pembaca layar.|Global shortcuts can interfere with typing or assistive technology.',
    alternative:
      'Batasi pendengar keyboard ke area latihan.|Restrict keyboard listeners to the practice area.',
    result:
      'Dua tuts turun saat ditekan. Melepas tombol atau berpindah jendela mengangkatnya kembali.|Both caps depress on input. Release or leave the window to reset them.',
    aliases: 'keyboard chord shortcut tutor keydown pintasan',
    make: (t) => ({
      html: `<main class="panel stack"><button id="go"><kbd>Shift</kbd> + <kbd>K</kbd><span>${t('Latih pintasan', 'Practice shortcut')}</span></button><p role="status">${t('Tekan kedua tuts sekaligus.', 'Press both keys together.')}</p></main>`,
      css: `button{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:1rem;padding:1.25rem .45rem;background:var(--second);color:var(--accent-hover)}kbd{font-family:var(--display);min-width:3rem;background:white;color:var(--ink);padding:.6rem;border-radius:.45rem;box-shadow:0 5px var(--line);transition:translate .12s,box-shadow .12s}kbd.held{translate:0 5px;box-shadow:0 0 var(--line);background:var(--line)}span{width:100%;margin-top:.6rem}p{text-align:center}`,
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const caps=all("kbd"),held=new Set()
let timer
function draw(){
 caps[0].classList.toggle("held",held.has("shift"))
 caps[1].classList.toggle("held",held.has("k"))
 if(held.size===2)statusLine.textContent="${t('Kombinasi dikenali.', 'Combination recognized.')}"
}
function reset(){
 clearTimeout(timer)
 held.clear()
 draw()
}
go.onkeydown=e=>{
 const key=e.key.toLowerCase()
 if(!["shift","k"].includes(key)||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
 if(timer){reset();timer=undefined}
 if(e.shiftKey)held.add("shift")
 held.add(key)
 draw()
}
go.onkeyup=e=>{held.delete(e.key.toLowerCase());draw()}
go.onblur=window.onblur=reset
go.onclick=()=>{
 reset()
 held.add("shift");held.add("k");draw()
 timer=setTimeout(reset,650)
}`,
    }),
  }),
  // BT38
  study({
    id: 'g118b',
    component: 'button',
    topic: 'button',
    trigger: 'scroll',
    goal: 'navigate',
    where: 'Tambah entri|Add entry',
    title: 'Aksi melayang kembali ke daftar|Floating Action Docking',
    task: 'Gulir hingga akhir daftar lalu tambahkan satu kunjungan.|Scroll to the end of the list and add a stop.',
    benefit:
      'Satu tombol tetap dapat difokuskan ketika menyatu dengan bagian akhir.|One button keeps keyboard focus while joining the footer.',
    risk: 'Posisi tetap bisa menutupi entri yang sedang dibaca.|Fixed placement can hide entries beneath it.',
    alternative:
      'Letakkan tombol biasa setelah daftar pendek.|Place an ordinary button below a short list.',
    result:
      'Bayangan menghilang saat tombol mencapai tempatnya. Menambah entri mempertahankan fokus.|The shadow clears when the button docks. Adding a stop preserves focus.',
    aliases: 'floating action button dock sticky akhir daftar',
    make: (t) => ({
      html: `<main><h1>${t('Kunjungan studio', 'Studio stops')}</h1><ol><li>${t('Keramik', 'Ceramics')}</li><li>${t('Tenun', 'Weaving')}</li><li>${t('Cetak', 'Printing')}</li><li>${t('Kaca', 'Glass')}</li><li>${t('Kayu', 'Wood')}</li></ol><div class="tray"><button id="go">${t('Tambah kunjungan', 'Add a stop')}</button></div><footer><span role="status">5 ${t('kunjungan', 'stops')}</span></footer></main>`,
      css: `body{display:block}ol{padding:0;margin:0;list-style:none;counter-reset:stop}li{counter-increment:stop;min-height:29svh;background:white;padding:1rem;font:650 1.48rem var(--display);border-top:1px solid var(--line)}li:before{display:block;content:counter(stop,decimal-leading-zero);font:600 .88rem var(--display);color:var(--muted);margin-bottom:.65rem}.tray{position:sticky;bottom:1rem;display:flex;justify-content:flex-end;margin-top:1rem;pointer-events:none}button{pointer-events:auto;box-shadow:0 .6rem 1.3rem #10121460;border-radius:2rem;transition:box-shadow .15s,border-radius .15s}button.docked{box-shadow:none;border-radius:.6rem}footer{padding:1rem 0 1.5rem}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const list=one("ol"),foot=one("footer")
const observer=new IntersectionObserver(([entry])=>{
 go.classList.toggle("docked",entry.intersectionRatio>.9)
},{threshold:[0,.9,1]})
observer.observe(foot)
go.onclick=()=>{
 const stop=document.createElement("li")
 stop.textContent="${t('Studio tambahan', 'Additional studio')} "+(list.children.length+1)
 list.append(stop)
 statusLine.textContent=list.children.length+" ${t('kunjungan', 'stops')}"
}
window.onpagehide=()=>observer.disconnect()`,
    }),
  }),
  // BT39
  study({
    id: 'c70b',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Keranjang contoh|Sample cart',
    title: 'Tombol tambah menjadi pemilih jumlah|Add-to-Quantity Split',
    task: 'Tambahkan buku, ubah jumlah, lalu kurangi hingga nol.|Add a book, change the quantity, then decrease it to zero.',
    benefit:
      'Mengubah satu kontrol di tempat menjaga jumlah dekat produknya.|Transforming one control keeps quantity close to its product.',
    risk: 'Hilangnya tombol terfokus bisa membuat pengguna keyboard kehilangan posisi.|Removing a focused button may disorient keyboard users.',
    alternative:
      'Pakai isian angka berlabel dan tombol perbarui terpisah.|Use a labeled number input and a separate update button.',
    result:
      'Setelah simulasi berhasil tombol terbagi dua. Jumlah nol mengembalikan tombol awal beserta fokusnya.|After a simulated success the control splits. Zero restores the initial button and its focus.',
    aliases: 'add to cart quantity plus minus stepper keranjang',
    make: (t) => ({
      html: `<main class="panel stack">
<svg class="cart" aria-hidden="true" viewBox="0 0 180 76">
  <g id="book" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
    <rect x="9" y="18" width="36" height="46" rx="4" fill="white"/>
    <rect x="9" y="14" width="36" height="46" rx="4" fill="#ffb468"/>
    <path d="M16 14V60M23 26H38M23 31H34" fill="none"/>
  </g>
  <path d="M127 36H170L164 56H132Z" fill="#dceaff"/>
  <use class="copy" href="#book"/>
  <g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round">
    <path d="M116 26H124L132 56H164L170 36H127"/>
    <circle cx="137" cy="64" r="3"/><circle cx="159" cy="64" r="3"/>
  </g>
</svg>
<h1>${t('Buku sketsa', 'Sketchbook')}</h1><button id="go">${t('Tambah', 'Add')}</button><div class="row" hidden><button class="soft" aria-label="${t('Kurangi satu', 'Subtract one')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12H19"/></svg></button><output aria-label="${t('Jumlah', 'Quantity')}"></output><button aria-label="${t('Tambah satu', 'Add one')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12H19M12 5V19"/></svg></button></div></main>`,
      css: `.cart{width:12rem;overflow:visible}
.copy{visibility:hidden}
.added .copy{visibility:visible;transform:translate(133px,17px) scale(.56);animation:fly .44s ease-out}
@keyframes fly{
 from{transform:none}
 53%{transform:translate(66px,-10px) scale(.8) rotate(-12deg)}
 84%{transform:translate(133px,20px) scale(.56)}
}
main{justify-items:center}h1{font-size:1.32rem;margin:0}#go{border-radius:2rem;min-width:8rem}div{border-radius:2rem;background:var(--canvas)}div button{width:48px;height:48px;padding:12px;border-radius:50%;animation:split .25s ease-out}div button:first-child{--dx:35px}button svg{stroke:currentColor;stroke-width:2;stroke-linecap:round}output{min-width:3ch;text-align:center;font-variant-numeric:tabular-nums}@keyframes split{from{translate:var(--dx,-35px) 0}}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const group=one(".row"),[minus,plus]=all(".row button")
let count=0,busy=false
function update(step){
 count=Math.min(99,Math.max(0,count+step))
 one(".cart").classList.toggle("added",count>0)
 go.hidden=count>0
 group.hidden=count===0
 one("output").textContent=count
 plus.setAttribute("aria-disabled",count===99)
 if(count===0)go.focus()
}
go.onclick=async()=>{
 // WebKit can blur the button on the second press of a double-click.
 go.focus({preventScroll:true})
 if(busy)return
 busy=true
 go.setAttribute("aria-disabled",true)
 go.textContent="${t('Menambah…', 'Adding…')}"
 await wait(300)
 const moveFocus=document.hasFocus()&&document.activeElement===go
 update(1)
 if(moveFocus)plus.focus()
 go.textContent="${t('Tambah', 'Add')}"
 go.removeAttribute("aria-disabled")
 busy=false
}
minus.onclick=()=>update(-1)
plus.onclick=()=>update(1)`,
    }),
  }),
  // BT40
  study({
    id: 'b93a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Unduhan dokumen|Document download',
    title: 'Jalur progres di bawah tombol|Download Button Unroll',
    task: 'Jalankan simulasi unduhan dan lipat kembali jalur setelah selesai.|Run a simulated download and fold the track away when complete.',
    benefit:
      'Menempatkan pengukuran di tombol mengikat progres pada dokumen yang tepat.|Attaching the meter to a button associates progress with the right file.',
    risk: 'Persentase rekaan tidak boleh dipakai untuk unduhan nyata.|Invented percentages must never stand in for actual downloads.',
    alternative:
      'Tampilkan status tanpa persentase jika ukuran tidak diketahui.|Show an indeterminate status for unknown sizes.',
    result:
      'Jalur terbuka saat simulasi dimulai, lalu dapat ditutup setelah mencapai 100%.|The track expands on start and folds away after the simulation reaches 100%.',
    aliases: 'download unroll progress loading button tombol unduh',
    make: (t) => ({
      html: `<main class="panel stack"><h1>${t('Atlas warna', 'Color atlas')}</h1><div class="stage"><button id="go" aria-controls="track" aria-expanded="false">${t('Simulasi unduhan', 'Simulate download')}</button><div id="track" aria-hidden="true"><div><progress aria-label="${t('Progres unduhan uji', 'Test download progress')}" max="100" value="0"></progress></div></div></div><p role="status">${t('Contoh lokal · 5 MB', 'Local sample · 5 MB')}</p></main>`,
      css: `h1{font-size:1.35rem}main{text-align:center}.stage{background:var(--second);border-radius:var(--field);overflow:hidden}button{width:100%;min-height:3.6rem;background:transparent;color:var(--accent-hover)}button:focus-visible{outline-color:var(--accent);outline-offset:-5px}#track{display:grid;grid-template-rows:0fr;transition:grid-template-rows .25s}#track[aria-hidden=false]{grid-template-rows:1fr}#track>div{overflow:hidden}progress{width:calc(100% - 2rem);height:.7rem;margin-bottom:1rem;accent-color:var(--accent)}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const track=one("#track"),progress=one("progress")
let busy=false
go.onclick=async()=>{
 if(busy)return
 const open=track.getAttribute("aria-hidden")==="true"
 go.setAttribute("aria-expanded",open)
 track.setAttribute("aria-hidden",!open)
 progress.value=0
 if(!open){
  go.textContent="${t('Simulasi unduhan', 'Simulate download')}"
  statusLine.textContent="${t('Contoh lokal · 5 MB', 'Local sample · 5 MB')}"
  return
 }
 busy=true
 go.setAttribute("aria-disabled",true)
 statusLine.textContent="${t('Simulasi berjalan', 'Simulation in progress')}"
 for(let i=0;i<=10;i++){
  progress.value=i*10
  go.textContent=progress.value+"%"
  if(i<10)await wait(150)
 }
 statusLine.textContent="${t('Simulasi selesai · 100%', 'Simulation complete · 100%')}"
 go.textContent="${t('Tutup progres', 'Hide progress')}"
 go.removeAttribute("aria-disabled")
 busy=false
}`,
    }),
  }),
]
