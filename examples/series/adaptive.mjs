import { study } from './study.mjs'

export const adaptive = [
  // LY15
  study({
    id: 'g30a',
    component: 'panel',
    topic: 'layout',
    trigger: 'drag',
    goal: 'explore',
    where: 'Editor teks|Text editor',
    title: 'Palet menjauh dari tepi layar|Palette Edge Avoidance',
    task: 'Geser posisi kata dan ubah tebalnya lewat palet.|Move the word and change its weight from the palette.',
    benefit:
      'Palet berpindah sisi agar aksi tetap dalam jangkauan.|Switching sides keeps actions within reach.',
    risk: 'Hindari menutup teks yang sedang dipilih.|Avoid covering selected text.',
    alternative:
      'Letakkan alat di baris tetap pada layar sempit.|Use a fixed tool row in narrow spaces.',
    result:
      'Palet bergeser ke kiri saat tidak muat di kanan dan tetap di dalam bidang.|The palette flips left when it runs out of room and stays within bounds.',
    aliases: 'floating palette flip edge avoid collision',
    make: (t) => ({
      html: `<main class="panel stack"><div class="stage"><mark>${t('Kata', 'Word')}</mark><button id="go" aria-pressed="false">${t('Tebal', 'Bold')}</button></div><label for="position">${t('Posisi', 'Position')}</label><input type="range" id="position" value="32"></main>`,
      css: `.stage{position:relative;height:9rem;background:var(--wash);border-radius:.6rem}button,mark{position:absolute;top:2.7rem}mark{background:var(--line);color:var(--ink);padding:.65rem .3rem}[aria-pressed=true]{background:var(--ink);text-decoration:underline;color:white}input{width:100%;margin:0}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
const word=one("mark"),field=one("input")
function place(){
 const old=go.offsetLeft
 const width=stage.clientWidth
 const start=(width-word.offsetWidth)*field.valueAsNumber/100
 word.style.left=start+"px"
 const end=start+word.offsetWidth+8
 const x=end+go.offsetWidth<=width?end:start-go.offsetWidth-8
 go.style.left=Math.max(0,x)+"px"
 go.style.top=x<0?"5.8rem":"2.7rem"
 go.getAnimations().forEach(a=>a.cancel())
 if(!reduce.matches&&Math.abs(old-go.offsetLeft)>60)go.animate([{opacity:.35,translate:"0 -8px"},{opacity:1,translate:"0 0"}],{duration:160})
}
go.onclick=()=>{
 const on=go.getAttribute("aria-pressed")==="false"
 go.setAttribute("aria-pressed",String(on))
 word.style.fontWeight=on?700:400
 place()
}
field.oninput=place
new ResizeObserver(place).observe(stage)`,
    }),
  }),
  // LY16
  study({
    id: 'g35a',
    component: 'section',
    topic: 'layout',
    trigger: 'press',
    goal: 'explore',
    where: 'Pembaca artikel|Article reader',
    title: 'Kanvas baca tanpa bilah samping|Reading Canvas Focus',
    task: 'Aktifkan mode baca lalu kembalikan daftar bab.|Enable reading mode then bring back the contents.',
    benefit:
      'Menyisihkan navigasi memberi ruang sambil membatasi panjang baris.|Tucking navigation away frees space while limiting line length.',
    risk: 'Jangan menghilangkan akses keluar dari mode baca.|Keep the exit action reachable.',
    alternative: 'Letakkan tombol mode di atas artikel.|Place the mode control above the article.',
    result:
      'Bilah samping merapat dan paragraf tumbuh sampai batas lebar baca.|The sidebar retracts and the paragraph expands to a reading limit.',
    aliases: 'reader mode focus layout article',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-pressed="false">${t('Mode baca', 'Reading mode')}</button><div><aside><b>${t('Bab', 'Chapters')}</b><br>01<br>02<br>03</aside><article><h1>${t('Muara', 'Estuary')}</h1>${t('Di muara, air tawar bertemu laut. Kapal kecil berlabuh di sisi yang terlindung angin.', 'At the estuary, fresh water meets the sea. Small boats moor on the sheltered side.')}</article></div></main>`,
      css: `main{width:min(100% - 2rem,44rem)}button{justify-self:start}div{display:grid;grid-template-columns:30% 1fr;background:white;transition:grid-template-columns .38s}aside{background:var(--line);min-width:0;overflow:hidden;text-align:center;padding-block:1rem;line-height:2;font-size:.86rem;overflow-wrap:anywhere}article{margin:auto;max-inline-size:50ch;padding:1rem;font:500 1.1rem/1.6 var(--display)}h1{font-size:1.5rem}[aria-pressed=true]+div{grid-template-columns:0% 1fr}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
go.onclick=()=>{
 const focused=go.getAttribute("aria-pressed")==="false"
 go.setAttribute("aria-pressed",String(focused))
 one("aside").inert=focused
}`,
    }),
  }),
  // LY17
  study({
    id: 'g40a',
    component: 'grid',
    topic: 'layout',
    trigger: 'press',
    goal: 'compare',
    where: 'Perbandingan paket|Plan comparison',
    title: 'Harga sejajar meski deskripsi bertambah|Aligned Details Row',
    task: 'Buka rincian pilihan pertama lalu bandingkan posisi harga.|Expand the first option and compare both price positions.',
    benefit:
      'Subgrid memberi kedua kolom tinggi baris yang sama.|Subgrid gives the two columns shared row heights.',
    risk: 'Harga yang meloncat menyulitkan perbandingan.|Misaligned prices make comparison harder.',
    alternative:
      'Gunakan satu daftar vertikal di layar sangat kecil.|Use a single vertical list in tight spaces.',
    result:
      'Harga simulasi tetap satu garis di bawah deskripsi terpanjang.|Both sample prices stay aligned beneath the longer description.',
    aliases: 'subgrid pricing comparison equal row',
    make: (t) => ({
      html: `<main><p>${t('Simulasi paket cetak', 'Sample print bundles')}</p><div><section><b>${t('Mini', 'Mini')}</b><details><summary>${t('Isi', 'Inside')}</summary>${t('Tiga lembar A5 dan amplop.', 'Three A5 prints with envelopes.')}</details><strong>Rp30.000</strong></section><section><b>${t('Besar', 'Large')}</b><span>${t('Lima A4', 'Five A4')}</span><strong>Rp90.000</strong></section></div></main>`,
      css: `main div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem}section{background:white;padding:.6rem;display:grid;grid-template-rows:auto 1fr auto;gap:.6rem;font-size:clamp(.87rem,3vw,1rem);overflow-wrap:anywhere;border-radius:.6rem}@supports(grid-template-rows:subgrid){section{grid-row:span 3;grid-template-rows:subgrid}}summary{cursor:pointer;min-height:44px;color:var(--ink)}strong{padding-top:.5rem;border-top:1px solid var(--line)}`,
    }),
  }),
  // LY18
  study({
    id: 'g55a',
    component: 'section',
    topic: 'layout',
    trigger: 'press',
    goal: 'explore',
    where: 'Laporan visual|Visual report',
    title: 'Ilustrasi melebar keluar kolom|Feature Row Breakout',
    task: 'Tekan gambar untuk memperlebar bidang pandang.|Press the illustration to expand its view.',
    benefit:
      'Lebar tambahan membuka tepi panorama tanpa memperlebar teks.|Extra width reveals the panorama edges while keeping copy narrow.',
    risk: 'Mengubah tinggi gambar ikut menggeser posisi baca.|Changing height can displace the reading position.',
    alternative: 'Pertahankan tinggi dan ubah lebar saja.|Keep height fixed and change width alone.',
    result:
      'Tepi kiri dan kanan gambar menjadi terlihat. Paragraf tetap di tengah.|The left and right edges appear. The paragraph stays centered.',
    aliases: 'full bleed breakout view transition',
    make: (t) => ({
      html: `<main class="stack"><h1>${t('Danau', 'Lake')}</h1><button id="go" aria-pressed="false" aria-label="${t('Perlebar ilustrasi', 'Widen illustration')}"><img src="valley.webp" alt="${t('Danau di lembah', 'Lake in valley')}"></button><p>${t('Amati perubahan warna pada lereng di kedua sisi.', 'Compare the color on both slopes.')}</p></main>`,
      css: `h1,p,button{width:68%;margin:auto}button{padding:0;overflow:clip;border-radius:var(--radius);view-transition-name:photo}button[aria-pressed=true]{width:100%}img{width:100%;height:clamp(9rem,33vw,14rem);object-fit:cover}::view-transition-group(photo){animation-duration:.42s}`,
      assets: ['valley.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const go = document.getElementById("go");
let wide=false,transition
go.onclick=()=>{
 wide=!wide
 transition?.skipTransition()
 const apply=()=>go.setAttribute("aria-pressed",String(wide))
 if(reduce.matches||!document.startViewTransition)apply()
 else transition=document.startViewTransition(apply)
}`,
    }),
  }),
  // LY19
  study({
    id: 'g57a',
    component: 'panel',
    topic: 'layout',
    trigger: 'drag',
    goal: 'organize',
    where: 'Inventaris gudang|Warehouse inventory',
    title: 'Data sekunder masuk ke rincian|Priority Column Migration',
    task: 'Sempitkan daftar stok lalu buka rincian lokasinya.|Narrow the stock list and reveal storage details.',
    benefit:
      'Memindahkan data pelengkap menjaga jumlah stok tetap terlihat.|Moving secondary fields preserves visible stock counts.',
    risk: 'Jangan menyembunyikan informasi penting tanpa jalur akses.|Keep essential information reachable.',
    alternative: 'Gunakan tabel bergulir dengan judul kolom.|Use a scrollable table with headings.',
    result:
      'Nama dan stok selalu ada. Nomor rak pindah ke bagian rincian saat ruang berkurang.|Name and stock stay visible. The shelf number moves into details at narrow widths.',
    aliases: 'responsive table priority column collapse',
    make: (t) => ({
      html: `<main class="stack"><label for="space">${t('Lebar baris', 'Row width')}</label><input type="range" id="space" value="58" min="44" max="100"><article><header><strong>${t('Kertas', 'Paper')}</strong><b>24</b><span>${t('Rak', 'Shelf')} B3</span></header><details><summary>${t('Rincian', 'Details')}</summary><p>A4 · 80 g</p></details></article></main>`,
      css: `input{width:100%;margin:0}article{background:white;padding:1rem;border-radius:var(--radius);border:1px solid var(--line);min-width:min(100%,11rem);width:58%}header{display:flex;justify-content:space-between;flex-wrap:wrap;gap:.45rem}summary{color:var(--ink);cursor:pointer;min-height:44px;padding-block:.7rem}details span{display:block;padding:.5rem 0}`,
      js: `const one = selector => document.querySelector(selector);
const row=one("article"),slot=one("span")
let narrow
function layout(){
 const small=row.clientWidth<320
 if(narrow===small)return
 narrow=small
 one(small?"details":"header").append(slot)
}
one("input").oninput=e=>{row.style.width=e.target.value+"%";layout()}
new ResizeObserver(()=>requestAnimationFrame(layout)).observe(row)
layout()`,
    }),
  }),
  // LY20
  study({
    id: 'g72a',
    component: 'section',
    topic: 'layout',
    trigger: 'scroll',
    goal: 'explain',
    where: 'Cerita ilmiah|Science story',
    title: 'Ilustrasi tetap mengikuti bab|Sticky Figure Handoff',
    task: 'Gulir dari penguapan ke hujan dan kembali.|Scroll from evaporation to rain and back.',
    benefit:
      'Satu bidang tetap memudahkan perbandingan proses yang berurutan.|A fixed diagram makes sequential processes easier to compare.',
    risk: 'Saat tinggi terbatas, gambar lengket bisa menutupi judul.|A sticky figure may obscure a heading in a short viewport.',
    alternative: 'Pertahankan semua tahap dalam urutan dokumen.|Keep every step in document order.',
    result:
      'Awan menggantikan matahari sebelum tetesan hujan muncul.|A cloud replaces sunlight before raindrops appear.',
    aliases: 'sticky figure chapters scrolltrigger handoff',
    make: (t) => ({
      html: `<main><figure><svg viewBox="0 0 280 130" aria-hidden="true"><circle cx="140" cy="50" r="32" fill="#f4ae32"/><path fill="#aac8dc" d="M80 83Q45 51 94 46Q144-22 184 42Q241 48 210 83Z"/><path d="M100 90l-9 22m54-22-9 22m54-22-9 22" stroke="#20598a" stroke-width="6"/></svg></figure><section>01 · ${t('Penguapan', 'Evaporation')}</section><section>02 · ${t('Pengembunan', 'Condensation')}</section><section>03 · ${t('Hujan', 'Rain')}</section></main>`,
      css: `body{display:block}figure{position:sticky;top:.3rem;background:white;margin:0;border-radius:.7rem}svg{height:36svh;margin:auto}section{padding:20svh 0 0;text-align:center;height:64svh;font-size:1.35rem}@media(prefers-reduced-motion:reduce),(max-height:255px){figure{position:static}}`,
      engine: 'gsap',
      plugins: ['ScrollTrigger'],
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
gsap.registerPlugin(ScrollTrigger)
const parts=all("svg>*")
const media=gsap.matchMedia()
media.add("(min-height:256px) and (prefers-reduced-motion:no-preference)",()=>{
 function show(step){
   gsap.to(parts,{opacity:i=>Number(i===0?step===0:step>=i),duration:.27,overwrite:true})
 }
 gsap.set(parts,{opacity:i=>Number(i===0)})
 all("section").forEach((section,i)=>{
   ScrollTrigger.create({trigger:section,start:"top 54%",onEnter:()=>show(i),onLeaveBack:()=>show(Math.max(0,i-1))})
 })
})
window.onpagehide=()=>media.revert()`,
    }),
  }),
]
