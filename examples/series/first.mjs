import { study } from './study.mjs'

const diagram = (i) => {
  const color = i === 2 ? 'var(--contour-blue)' : 'var(--accent)'
  const fill = ['white', 'var(--second)', 'var(--contour-blue)'][i]
  return `<svg aria-hidden="true" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="49" fill="var(--canvas)" stroke="var(--line)"/>
    <g stroke="${color}" fill="${fill}" stroke-width="1.4" ${i === 1 ? 'stroke-dasharray="3 3"' : ''}>
    ${Array.from({ length: 8 }, (_, j) => `<path transform="rotate(${j * 45} 50 50)" d="M50 44 Q28 7 50 6 Q72 7 50 44Z"/>`).join('')}
    </g><circle cx="50" cy="50" r="5" fill="var(--accent)"/></svg>`
}

export const first = [
  // TX01
  study({
    id: 'd14a',
    component: 'text',
    topic: 'type',
    trigger: 'view',
    goal: 'explain',
    where: 'Jadwal kereta|Train schedule',
    title: 'Huruf acak di papan keberangkatan|Departure Board Decode',
    task: 'Amati nama stasiun hingga terbaca. Bandingkan dengan jam di sampingnya.|Watch the station name resolve while the departure time stays still.',
    benefit:
      'Perubahan huruf menarik perhatian ke tujuan baru tanpa menggeser jadwal.|Changing letters draw attention to a new destination while keeping the timetable aligned.',
    risk: 'Jangan acak jam atau instruksi yang harus langsung dibaca.|Keep departure times and urgent instructions instantly readable.',
    alternative:
      'Sorot tujuan baru sebentar dengan bidang warna.|Briefly highlight the new destination.',
    result:
      'Huruf membentuk PASAR SENEN. Jam tetap 08.45 dan spasi tetap di tempatnya.|The letters spell PASAR SENEN. The space and 08.45 stay in place.',
    aliases:
      'huruf acak jadi kata hurufnya acak lalu jadi kata teks terenkripsi scrambled letters settle text decode',
    make: (t) => ({
      html: `<main class="stack"><section><header><span>${t('Keberangkatan', 'Departures')}</span><b>KA 72</b></header><div class="board"><time datetime="08:45">08.45</time><h1><span class="sr">Pasar Senen</span><span aria-hidden="true"><b>PASAR</b> <b>SENEN</b></span></h1></div><footer>${t('Jalur', 'Track')} 04</footer></section><button id="go">${t('Ulangi', 'Replay')}</button></main>`,
      css: `section{background:var(--second);color:var(--accent-hover);border-radius:var(--radius);padding:clamp(1rem,4vw,1.6rem);font-size:.88rem}header,.board{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:center}.board{padding:1.25rem 0;border-block:1px solid var(--ink);margin:1rem 0;font:700 clamp(1.25rem,5vw,1.85rem)/1.35 var(--display);color:var(--paper)}h1{margin:0;font:inherit;letter-spacing:.01em;white-space:nowrap}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}button{justify-self:center}`,
      engine: 'gsap',
      plugins: ['ScrambleTextPlugin'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
gsap.registerPlugin(ScrambleTextPlugin)
const words=all("h1 b")
const labels=words.map(word=>word.textContent)
let movement
function finish(){
 movement?.progress(1)
 words.forEach((word,i)=>word.textContent=labels[i])
}
reduce.addEventListener("change",finish)
setupPlayback(async()=>{
 finish()
 if(reduce.matches)return
 movement=gsap.timeline()
 words.forEach((word,i)=>movement.fromTo(word,{textContent:"-----"},{duration:.92,scrambleText:{text:labels[i],chars:"ABCDEFGHIJKLMNOPQRSTUVWXYZ",speed:.47},ease:"none"},i*.42))
 await movement
})`,
    }),
  }),
  // BT01
  study({
    id: 'c52a',
    component: 'button',
    topic: 'button',
    trigger: 'hover',
    goal: 'explore',
    where: 'Tombol lihat proyek|View project action',
    title: 'Label magnetis dengan sasaran tetap|Magnetic Inner Label',
    task: 'Gerakkan kursor di tepi tombol, lalu buka proyek. Coba juga dengan Tab dan Enter.|Move along the button edge, then open the project. Try Tab and Enter too.',
    benefit:
      'Label yang mengikuti kursor mempertegas sasaran utama di sampul proyek.|A label that follows the pointer reinforces the primary action on a project cover.',
    risk: 'Memindahkan seluruh tombol membuat klik di tepi mudah meleset.|Moving the entire hit area can put an edge click outside the button.',
    alternative: 'Berikan perubahan warna saat tombol mendapat fokus.|Change the background on focus.',
    result:
      'Label kembali ke tengah saat kursor keluar. Tombol tetap dapat membuka dan menutup rincian.|The label recenters on exit. The same button opens and closes the details.',
    aliases: 'tombol ngikut kursor tombol mengikuti mouse efek magnet magnetic button cursor pull',
    make: (t) => ({
      html: `<main><div class="cover"><span>01 / 03</span><h1>Meridian</h1><button id="go" aria-expanded="false" aria-controls="project"><span>${t('Lihat proyek', 'View project')}</span></button></div><p hidden id="project">${t('Poster pameran tipografi · Sablon dua warna, 42 × 59 cm.', 'Typography show poster · Two-color screen print, 42 × 59 cm.')}</p></main>`,
      css: `.cover{position:relative;isolation:isolate;overflow:hidden;color:var(--ink);background:var(--canvas) var(--texture) center/100% 100% no-repeat;border:1px solid var(--line);border-radius:var(--radius);padding:1.4rem}.cover:before{content:"";position:absolute;z-index:-1;inset:0 -20% 0 30%;transform:skewX(-20deg);background:repeating-radial-gradient(ellipse at 100% 100%,transparent 0 7%,#a9d7fc99 7.1% 7.5%)}h1{font:650 clamp(2.2rem,10vw,4.7rem) var(--display);margin:.25em 0 .45em}button{background:var(--paper);color:var(--accent-hover);border-color:var(--line);width:12rem;min-height:52px}button span{display:block;pointer-events:none;transition:transform .14s ease-out}p{padding:1rem;background:white}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const label=go.querySelector("span")
function center(){label.style.transform=""}
go.onpointermove=e=>{
 if(reduce.matches||e.pointerType==="touch")return center()
 const box=go.getBoundingClientRect()
 const x=(e.clientX-box.left)/box.width-.5
 const y=(e.clientY-box.top)/box.height-.5
 label.style.transform="translate("+x*22+"px,"+y*14+"px)"
}
go.onpointerleave=go.onpointercancel=go.onblur=center
reduce.addEventListener("change",center)
go.onclick=()=>{
 center()
 const details=one("#project")
 details.hidden=!details.hidden
 go.setAttribute("aria-expanded",String(!details.hidden))
 label.textContent=details.hidden?"${t('Lihat proyek', 'View project')}":"${t('Tutup proyek', 'Close project')}"
}`,
    }),
  }),
  // LY02
  study({
    id: 't58a',
    component: 'grid',
    topic: 'layout',
    trigger: 'press',
    goal: 'organize',
    where: 'Katalog produk|Product catalog',
    title: 'Kisi cetakan merapat setelah disaring|Filtered Grid Repack',
    task: 'Pilih cetakan bertitik lalu tambahkan filter stok. Lepas filter untuk mengembalikan hasil.|Choose dotted prints, add the stock filter, then remove filters to restore the results.',
    benefit:
      'Menjaga identitas cetakan yang tersisa membantu pembaca mengikuti perubahan susunan.|Keeping the same print elements lets readers follow the rearrangement.',
    risk: 'Hindari menerbangkan semua kartu bila ratusan hasil berubah serentak.|Avoid moving every card when hundreds of results change at once.',
    alternative:
      'Ganti isi secara langsung dan umumkan jumlah cetakan.|Switch immediately and announce the new print count.',
    result:
      'Nomor 01, 03 dan 06 mengisi tiga tempat pertama. Urutan lengkap kembali saat filter dilepas.|Prints 01, 03 and 06 fill the first three positions. Clearing restores the full order.',
    aliases: 'kartu rapat lagi setelah filter grid closes gaps after filtering flip susun ulang',
    make: (t) => ({
      html: `<main class="stack"><header class="row"><button id="go" aria-pressed="false">${t('Bertitik', 'Dotted only')}</button><button id="stock" aria-pressed="false">${t('Tersedia', 'In stock')}</button><span role="status">6 ${t('cetakan', 'prints')}</span></header><div class="grid"><article class="dotted">01</article><article data-stock>02</article><article class="dotted">03</article><article data-stock>04</article><article data-stock>05</article><article class="dotted">06</article></div></main>`,
      css: `button[aria-pressed=true]{background:var(--second);color:var(--accent-hover)}button[aria-pressed=true]:before{content:"✓ "}main{min-height:clamp(15rem,58vw,23rem)}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:.55rem;align-self:start}article{position:relative;isolation:isolate;overflow:hidden;background:white;border:1px solid var(--line);color:var(--ink);aspect-ratio:1.22;padding:.4rem;font-weight:750;border-radius:var(--radius)}article:before{content:"";position:absolute;z-index:-1;border-radius:50%;background:var(--contour-sky);width:90%;aspect-ratio:1;left:24%;top:34%}article:nth-child(2n):before{border-radius:0;transform:rotate(40deg)}article:nth-child(3n):before{background:repeating-linear-gradient(45deg,var(--contour-blue) 0 4px,transparent 5px 10px)}.dotted:after{content:"";display:block;position:absolute;top:.6rem;right:.6rem;width:1.2rem;height:1.2rem;border-radius:50%;background:var(--ink)}`,
      engine: 'gsap',
      plugins: ['Flip'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
gsap.registerPlugin(Flip)
const prints=all("article"),stock=document.getElementById("stock")
let motion
function filter(event){
 const toggle=event.currentTarget
 toggle.setAttribute("aria-pressed",toggle.getAttribute("aria-pressed")!=="true")
 motion?.progress(1)
 const before=Flip.getState(prints)
 const dotted=go.getAttribute("aria-pressed")==="true"
 const available=stock.getAttribute("aria-pressed")==="true"
 prints.forEach(print=>print.hidden=(dotted&&!print.classList.contains("dotted"))||(available&&!print.hasAttribute("data-stock")))
 const visible=prints.filter(print=>!print.hidden)
 statusLine.textContent=visible.length?visible.length+" ${t('cetakan', 'prints')}":"${t('Tidak ada cetakan bertitik yang tersedia. Lepas satu filter.', 'No dotted prints in stock. Clear one filter.')}"
 if(visible.length&&!reduce.matches)motion=Flip.from(before,{targets:visible,duration:.46,ease:"power2.inOut",onEnter:els=>gsap.from(els,{opacity:0,duration:.24})})
}
go.onclick=stock.onclick=filter
reduce.addEventListener("change",()=>motion?.progress(1))`,
    }),
  }),
  // LD02
  study({
    id: 'c29a',
    component: 'button',
    topic: 'loading',
    trigger: 'press',
    goal: 'recover',
    where: 'Simpan profil|Save profile',
    title: 'Simpan profil dan coba lagi|Save Button Retry',
    task: 'Ubah nama, simpan, lalu pilih Coba lagi setelah gagal. Bandingkan dengan simulasi cepat atau lambat.|Edit the name and save. Choose Retry after the failure, then compare fast and slow saves.',
    benefit:
      'Status di tombol menunjukkan proses mana yang berjalan dan mempertahankan isian saat gagal.|Showing progress on the action identifies the pending operation and preserves the draft on failure.',
    risk: 'Jangan menawarkan kirim ulang sebelum kegagalan terkonfirmasi.|Only offer another submission after a confirmed failure.',
    alternative: 'Tulis status di samping tombol tanpa animasi.|Use a plain status next to the action.',
    result:
      'Satu penyimpanan berjalan pada satu waktu. Jika gagal, nama tetap ada untuk dicoba lagi. Simulasi lambat memberi kabar sebelum selesai.|Only one save runs at a time. A failed attempt keeps the name for a retry. A slow save gives an update before completion.',
    aliases:
      'tombol loading simpan menyimpan loading spinner saving button spinner pending retry menunggu memuat tombol ada loading spinner while saving',
    make: (t) => ({
      html: `<main class="panel"><div class="stack"><label for="name">${t('Nama tampilan', 'Display name')}</label><input id="name" value="Dara" required maxlength="36" pattern=".*\\S.*"><button id="go"><span>${t('Simpan', 'Save')}</span></button><p role="status">${t('Percobaan pertama akan gagal.', 'The first attempt will fail.')}</p></div>
<fieldset><legend>${t('Simulasi lokal', 'Local simulation')}</legend>
<div class="scenarios">
<label><input type="radio" name="result" value="retry" checked>${t('Gagal dulu', 'Fail first')}</label>
<label><input type="radio" name="result" value="fast">${t('Cepat', 'Fast')}</label>
<label><input type="radio" name="result" value="slow">${t('Lambat', 'Slow')}</label>
</div></fieldset></main>`,
      css: `main{max-width:25rem;padding:1rem}.stack{gap:.5rem}fieldset{border:0;border-top:1px solid var(--line);padding:.25rem 0 0;margin:0;min-width:0}legend{font-size:.88rem;color:var(--ink);padding:0 .5rem 0 0}.scenarios{display:flex;flex-wrap:wrap;column-gap:.75rem;justify-content:space-between}.scenarios label{display:flex;align-items:center;gap:.35rem;font-weight:500;font-size:.92rem;min-height:44px;cursor:pointer}.scenarios input{margin:0;min-height:1rem;width:1rem;flex:none}.scenarios label:has(:checked){color:var(--ink);font-weight:700}button{display:flex;justify-content:center;align-items:center;gap:.6rem}button[aria-busy=true]:before{content:"";width:1em;height:1em;border:2px solid;border-right-color:transparent;border-radius:50%;animation:spin .7s linear infinite}@keyframes spin{to{transform:rotate(1turn)}}p{min-height:3em;font-size:.92rem;overflow-wrap:anywhere}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const field=one("#name")
const scenarios=one("fieldset")
const selected=()=>one("input:checked").value
const saveLabel=go.textContent
const hints={
  retry:statusLine.textContent,
  fast:"${t('Berhasil dalam kurang dari satu detik.', 'Succeeds in under a second.')}",
  slow:"${t('Penyimpanan akan memakan beberapa detik.', 'This save takes a few seconds.')}"
}
let firstAttempt=true
scenarios.onchange=()=>{
 firstAttempt=true
 go.textContent=saveLabel
 statusLine.textContent=hints[selected()]
}
field.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing)go.click()}
go.onclick=async()=>{
 if(field.readOnly||!field.reportValidity())return
 const mode=selected()
 const name=field.value.trim()
 field.readOnly=true
 scenarios.disabled=true
 go.setAttribute("aria-disabled","true")
 go.setAttribute("aria-busy","true")
 go.textContent="${t('Menyimpan…', 'Saving…')}"
 statusLine.textContent="${t('Menunggu hasil simulasi…', 'Waiting for the simulation…')}"
 await wait(mode==="fast"?420:900)
 if(mode==="slow"){
   statusLine.textContent="${t('Masih menyimpan. Nama tetap di sini.', 'Still saving. Your name is still here.')}"
   await wait(1750)
 }
 if(mode==="retry"&&firstAttempt){
   firstAttempt=false
   go.textContent="${t('Coba lagi', 'Retry')}"
   statusLine.textContent="${t('Gagal menyimpan. Nama tetap tersedia.', 'Save failed. Your entry is still here.')}"
 }else{
   statusLine.textContent="${t('Tersimpan di demo ini · ', 'Saved in this demo · ')}"+name
   go.textContent=saveLabel
 }
 field.readOnly=false
 scenarios.disabled=false
 go.removeAttribute("aria-disabled")
 go.removeAttribute("aria-busy")
}`,
    }),
  }),
  // SV01
  study({
    id: 'p50a',
    component: 'navigation',
    topic: 'vector',
    trigger: 'press',
    goal: 'navigate',
    where: 'Navigasi ponsel|Mobile navigation',
    title: 'Dari tiga garis ke ikon tutup|Menu Stroke Pivot',
    task: 'Tekan Menu lalu tutup dengan Escape atau tombol yang sama.|Open Menu, then close with Escape or the same button.',
    benefit:
      'Garis berputar di tempat yang sama sehingga tindakan kembali mudah ditemukan.|The strokes turn in place, keeping the way back in the same spot.',
    risk: 'Ikon silang saja bisa diartikan sebagai hapus. Pertahankan nama tombol.|A lone cross can look like delete. Keep a text label.',
    alternative: 'Ganti tulisan Menu dan Tutup tanpa gerak.|Swap the Menu and Close labels instantly.',
    result:
      'Dua garis luar berpotongan, garis tengah menghilang. Escape memulihkan tiga garis dan fokus.|Outer strokes cross as the middle fades out. Escape restores the strokes and focus.',
    aliases: 'garis menu jadi silang hamburger morph menu close icon svg',
    make: (t) => ({
      html: `<main class="panel"><header><strong>Atlas</strong><button id="go" aria-controls="menu" aria-expanded="false"><span>Menu</span><svg aria-hidden="true" viewBox="0 0 24 24" width="24"><path d="M3 5h18"/><path d="M3 12h18"/><path d="M3 19h18"/></svg></button></header><nav id="menu" hidden><button>${t('Peta', 'Map')}</button><button>${t('Koleksi', 'Collection')}</button></nav><h1 tabindex="-1">${t('Peta', 'Map')}</h1></main>`,
      css: `main{max-width:24rem}header,button,nav{display:flex;align-items:center;justify-content:space-between;gap:.5rem;flex-wrap:wrap}strong{font:650 1.65rem var(--display)}button{padding:.5rem .8rem;border-radius:2rem}nav{margin-top:1rem;border-block:1px solid var(--line);padding-block:.4rem}nav button{background:none;color:var(--ink)}h1{margin:1.6rem 0 .3rem}path{stroke:currentColor;stroke-width:2;stroke-linecap:round;transform-origin:12px 12px;transition:transform .28s,opacity .18s}[aria-expanded=true] path:first-child{transform:rotate(45deg) translateY(7px)}[aria-expanded=true] path:nth-child(2){opacity:0}[aria-expanded=true] path:last-child{transform:rotate(-45deg) translateY(-7px)}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const menu=one("nav")
function show(open){
 go.setAttribute("aria-expanded",String(open))
 go.querySelector("span").textContent=open?"${t('Tutup', 'Close')}":"Menu"
 menu.hidden=!open
}
go.onclick=()=>show(menu.hidden)
menu.onclick=e=>{
 if(!e.target.matches("button"))return
 one("h1").textContent=e.target.textContent
 show(false)
 one("h1").focus()
}
document.addEventListener("click",e=>{
 if(!menu.hidden&&!go.contains(e.target)&&!menu.contains(e.target))show(false)
})
window.addEventListener("resize",()=>{
 if(menu.contains(document.activeElement))go.focus()
 show(false)
})
document.onkeydown=e=>{
 if(e.key==="Escape"&&!menu.hidden){
   e.preventDefault()
   show(false)
   go.focus()
 }
}`,
    }),
  }),
  // SC01
  study({
    id: 'a10a',
    component: 'section',
    topic: 'scroll',
    trigger: 'scroll',
    goal: 'explain',
    where: 'Panduan bertahap|Step-by-step guide',
    title: 'Tiga bab saling menumpuk|Stacked Chapter Cards',
    task: 'Gulir melewati tiga kartu petunjuk, lalu kembali ke awal.|Scroll through all three instruction cards and return to the top.',
    benefit:
      'Punggung kartu menjaga judul langkah sebelumnya terlihat saat bab baru muncul.|Exposed headers keep earlier steps visible as the next chapter arrives.',
    risk: 'Tumpukan tinggi memotong teks pada layar pendek atau saat teks diperbesar.|Tall stacks can obscure copy in short windows or with enlarged text.',
    alternative:
      'Tampilkan bab sesuai urutan di layar pendek dan saat gerak dikurangi.|Use normal reading order in short windows and reduced motion.',
    result:
      'Judul pertama dan kedua tetap tampak di atas bab ketiga. Setelah bab terakhir seluruh tumpukan ikut bergulir.|The first two headings remain above chapter three. The stack scrolls away after the last step.',
    aliases: 'kartu menumpuk saat scroll tumpukan kartu saat gulir stacking cards on scroll sticky',
    make: (t) => ({
      html: `<main><h1>${t('Cetak manual', 'Hand printing')}</h1><section><article><h2><span>01</span> ${t('Sketsa', 'Sketch')}</h2><p>${t('Buat garis besar objek pada kertas tipis.', 'Outline the subject on tracing paper.')}</p>${diagram(0)}</article><article><h2><span>02</span> ${t('Potong', 'Cut')}</h2><p>${t('Buka bidang yang akan terisi tinta.', 'Cut away the areas that will receive ink.')}</p>${diagram(1)}</article><article><h2><span>03</span> ${t('Cetak', 'Print')}</h2><p>${t('Ratakan tinta dan angkat stensil perlahan.', 'Spread ink evenly and gently lift the stencil.')}</p>${diagram(2)}</article></section><footer>${t('Keringkan sebelum disimpan.', 'Let the print dry before storing.')}</footer></main>`,
      css: `html{background:var(--canvas) var(--texture) center/100% 100svh fixed no-repeat}
 body{display:flow-root;height:100svh;container-type:size;overflow-wrap:anywhere}
 h1{font:720 clamp(2rem,6.8vw,2.75rem)/1.15 var(--display);letter-spacing:-.035em;margin:0 0 1.25rem}
 article{padding:1.125rem clamp(.875rem,4vw,1.375rem);border:1px solid var(--line);border-radius:var(--radius);background:white;margin-bottom:1rem}
 article:nth-child(2){--index:1}article:last-child{--index:2;margin-bottom:0}
 h2{display:flex;align-items:center;gap:10px;font-size:1.25rem;letter-spacing:-.023em;margin-bottom:.75rem}
 h2 span{font-size:.875rem;font-weight:650;line-height:28px;min-width:30px;text-align:center;border-radius:50%;border:1px solid currentColor}
 article{display:grid;grid-template-columns:1fr minmax(0,28%);align-items:center;gap:.5rem 1rem;margin-inline:auto}
 article:first-child{width:90%}article:nth-child(2){width:95%}
 article h2{margin:0}article p{margin:0}
 article svg{grid-column:2;grid-row:1/3;width:100%;max-height:132px;margin:auto}
 @media(max-width:360px){article{grid-template-columns:1fr;gap:.5rem}article svg{grid-area:auto;height:5rem}}
 footer{padding:1.25rem 0}
 @media(max-height:379px){article{padding:.7rem}article svg{height:3.5rem}h2{font-size:1.05rem}}
 @media(prefers-reduced-motion:no-preference){
 @container (min-width:13rem) and (min-height:14.75rem){
 article{position:sticky;top:calc(.5rem + var(--index,0) * 3.25rem);margin-bottom:22svh}
 section:after{display:block;content:"";height:62svh}
 footer{padding:20svh 0 34svh}
 }
 }`,
    }),
  }),
]
