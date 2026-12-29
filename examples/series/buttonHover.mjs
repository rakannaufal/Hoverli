import { study } from './study.mjs'

export const buttonHover = [
  // BT15
  study({
    id: 'p25a',
    component: 'button',
    topic: 'button',
    trigger: 'hover',
    goal: 'navigate',
    where: 'Tautan keluar|Outbound link',
    title: 'Ruang ikon di samping label|Reserved Icon Slot',
    task: 'Sorot atau fokuskan tombol, lalu buka catatan rujukan lokal.|Hover or focus the control and open the local reference note.',
    benefit:
      'Ruang simetris menjaga label tetap di tengah saat ikon muncul.|Balanced slots keep the text centered when the icon appears.',
    risk: 'Ikon yang baru terlihat setelah hover tidak cukup untuk menjelaskan tujuan.|An icon revealed only on hover cannot explain the destination alone.',
    alternative: 'Pertahankan label tujuan yang lengkap.|Keep a descriptive destination label.',
    result:
      'Ikon muncul di ruang kanan tanpa mengubah posisi teks.|An icon appears on the right without moving the caption.',
    aliases: 'button icon slot hover reveal',
    make: (t) => ({
      html: `<main><details class="stage"><summary><span>${t('Buka referensi', 'View reference')}</span><svg aria-hidden="true" viewBox="0 0 24 24" width="18"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></summary><p>${t('Catatan lokal · Sisakan ruang yang sama di kiri dan kanan.', 'Local note · Reserve equal space on either side.')}</p></details></main>`,
      css: `details{max-width:20rem;margin:auto}summary{cursor:pointer;display:grid;grid-template-columns:1.2rem minmax(0,1fr) 1.2rem;align-items:center;text-align:center;padding:.8rem;min-height:48px;background:white;border:1px solid;border-radius:3rem}summary::-webkit-details-marker{display:none}span{grid-column:2}svg{stroke:currentColor;stroke-width:2;fill:none;opacity:0;translate:-.4rem 0;transition:opacity .2s,translate .2s}summary:is(:hover,:focus-visible) svg,details[open] svg{opacity:1;translate:0}p{padding:1rem}`,
    }),
  }),
  // BT16
  study({
    id: 'p33a',
    component: 'button',
    topic: 'button',
    trigger: 'hover',
    goal: 'explore',
    where: 'Kontrol pratinjau|Preview control',
    title: 'Sapuan satu putaran di batas tombol|Hover Border Sweep',
    task: 'Dekati tombol lalu buka contoh bingkai.|Hover the button and open the sample frame.',
    benefit:
      'Jejak tipis menarik perhatian tanpa mengubah isi.|A narrow moving border leaves the content untouched.',
    risk: 'Rotasi terus-menerus bersaing dengan tombol lain.|Continuous rotation competes with neighboring actions.',
    alternative: 'Gunakan batas tetap saat fokus.|Keep a static focus outline.',
    result:
      'Garis mengitari tombol sekali. Menekan tombol membuka contoh.|A single orbit completes. Pressing the control opens the sample.',
    aliases: 'conic gradient animated border button sweep',
    make: (t) => ({
      html: `<main><details class="stage"><summary><span>${t('Pratinjau bingkai', 'Preview frame')}</span></summary><div>01 / 12</div></details></main>`,
      css: `details{max-width:17rem;margin:auto}summary{isolation:isolate;position:relative;overflow:hidden;display:grid;place-items:center;cursor:pointer;border-radius:2rem;min-height:52px;background:white;border:1px solid var(--ink)}summary::-webkit-details-marker{display:none}summary:before,summary:after{content:"";position:absolute;z-index:-1}summary:before{width:140%;aspect-ratio:1;background:conic-gradient(transparent 55%,var(--contour-sky) 70%,var(--contour-blue) 84%,var(--accent) 96%,transparent);opacity:0}summary:after{inset:4px;background:white;border-radius:inherit}summary:is(:hover,:focus-visible):before{animation:ring .85s ease-in-out}@keyframes ring{0%{opacity:0;rotate:0deg}15%,80%{opacity:1}to{opacity:0;rotate:360deg}}div{display:grid;place-items:center;border:1rem double var(--ink);background:var(--canvas);aspect-ratio:1.6;margin-top:1rem;font:650 1.5rem var(--display)}`,
    }),
  }),
  // BT17
  study({
    id: 'p34a',
    component: 'button',
    topic: 'button',
    trigger: 'hover',
    goal: 'explore',
    where: 'Lihat bahan|View material',
    title: 'Kilau halus pada tombol sampel|Satin Glint',
    task: 'Arahkan kursor atau tekan Tab. Buka rincian bahan.|Hover or press Tab. Open the material details.',
    benefit:
      'Satu pantulan pendek memberi petunjuk tekstur satin.|A single glint suggests the satin finish.',
    risk: 'Kilau yang terlalu terang bisa menurunkan kontras tulisan.|A bright shine may reduce text contrast.',
    alternative: 'Tampilkan contoh tekstur diam.|Show a static swatch.',
    result:
      'Pantulan melintas sekali di bawah teks yang tetap terbaca.|The reflection passes once behind the readable text.',
    aliases: 'shimmer satin shine light sweep button kilau lewat di tombol shine across a button',
    make: (t) => ({
      html: `<main><details class="stage"><summary>${t('Lihat kain satin', 'View satin')}</summary><div></div><p>${t('Satin biru · Permukaan licin dengan kilau halus.', 'Blue satin · A smooth surface with a soft sheen.')}</p></details></main>`,
      css: `details{width:min(100%,17rem);margin:auto}summary{cursor:pointer;display:grid;text-align:center;place-items:center;position:relative;isolation:isolate;background:var(--accent);color:white;border:1px solid var(--accent);overflow:hidden;border-radius:3rem;min-height:52px}summary::-webkit-details-marker{display:none}summary:after{position:absolute;inset:0 auto 0 -45%;content:"";width:40%;transform:skewX(-22deg);background:linear-gradient(90deg,transparent,#ffffff38,transparent);z-index:-1}summary:is(:hover,:focus-visible):after{animation:glint .68s ease-out}@keyframes glint{to{translate:400% 0}}div{border-radius:.65rem;background:linear-gradient(125deg,var(--accent),var(--contour-sky) 27%,var(--contour-blue) 39%,var(--accent) 62%,var(--second) 74%,var(--contour-blue));height:6rem;margin-block:1rem}`,
    }),
  }),
  // BT18
  study({
    id: 'p35a',
    component: 'button',
    topic: 'button',
    trigger: 'hover',
    goal: 'feedback',
    where: 'Pemilih sampel|Sample picker',
    title: 'Bayangan menjauh dari kursor|Pointer-Cast Shadow',
    task: 'Gerakkan kursor di atas sampel lalu pilih warnanya.|Move across the swatch, then choose its color.',
    benefit:
      'Bayangan berlawanan arah memberi kesan sumber cahaya di kursor.|An opposing shadow suggests a pointer-controlled light.',
    risk: 'Bayangan tidak boleh menjadi satu-satunya penanda pilihan.|The shadow alone cannot signal selection.',
    alternative: 'Gunakan batas dan teks pilihan.|Provide a border and selection text.',
    result:
      'Bayangan kembali ke tengah saat kursor keluar. Status warna bertahan.|The shadow recenters on exit. The color selection persists.',
    aliases: 'shadow hover pointer cursor light button',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-pressed="false"><svg width="38" height="26" viewBox="0 0 38 26" aria-hidden="true"><rect width="38" height="26" rx="6" fill="#224fa6"/></svg>${t('Biru tinta', 'Ink blue')}</button><p role="status">${t('Pilih warna', 'Choose a color')}</p></main>`,
      css: `main{justify-items:center;gap:2.2rem}button{display:flex;align-items:center;gap:.7rem;background:white;min-height:56px;box-shadow:var(--x,0px) var(--y,8px) 24px #10121459;transition:box-shadow .12s}button[aria-pressed=true]{outline:3px double var(--ink);outline-offset:6px}button:focus-visible{outline:3px solid var(--ink)}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
go.onpointermove=e=>{
 if(reduce.matches||e.pointerType==="touch")return
 const r=go.getBoundingClientRect()
 go.style.setProperty("--x",(.5-(e.clientX-r.left)/r.width)*32+"px")
 go.style.setProperty("--y",(.5-(e.clientY-r.top)/r.height)*32+"px")
}
go.onpointerleave=go.onpointercancel=()=>go.removeAttribute("style")
go.onclick=()=>{
 const picked=go.getAttribute("aria-pressed")==="false"
 go.setAttribute("aria-pressed",String(picked))
 statusLine.textContent=picked?"${t('Dipilih', 'Selected')} · #224FA6":"${t('Pilih warna', 'Choose a color')}"
}`,
    }),
  }),
  // BT19
  study({
    id: 'p46a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Suka foto|Like photo',
    title: 'Hati terisi dari dasar|Like Level Fill',
    task: 'Tekan Suka dua kali dengan cepat.|Press Like twice quickly.',
    benefit:
      'Gerak yang dapat dibalik membuat perubahan pilihan terasa langsung.|Reversible motion makes quick changes responsive.',
    risk: 'Jumlah reaksi tidak boleh bergantung pada akhir animasi.|Never wait for an animation to update reaction state.',
    alternative: 'Tukar ikon isi dan garis secara langsung.|Swap solid and outline icons directly.',
    result:
      'Isian naik dari dasar dan turun kembali mengikuti pilihan.|The fill rises from the bottom and reverses with selection.',
    aliases: 'svg heart like fill level',
    make: (t) => ({
      html: `<main class="panel stack"><img src="ridge.webp" alt="${t('Senja di bukit', 'Sunset on a ridge')}"><button id="go" aria-pressed="false"><svg width="32" viewBox="0 0 32 32" aria-hidden="true"><defs><clipPath id="shape"><path d="M16 28 4 16C-4 5 9 0 16 8C23 0 36 5 28 16Z"/></clipPath></defs><g clip-path="url(#shape)"><rect width="32" height="32"/></g><path d="M16 28 4 16C-4 5 9 0 16 8C23 0 36 5 28 16Z"/></svg>${t('Suka', 'Like')}</button></main>`,
      css: `main{max-width:20rem}img{width:100%;border-radius:.6rem;aspect-ratio:1.65;object-fit:cover}button{display:flex;align-items:center;justify-content:center;gap:.5rem;color:var(--ink);background:var(--canvas)}svg>path{stroke:var(--ink);stroke-width:2;fill:none}rect{fill:var(--ink);transform:translateY(100%);transition:transform .38s}[aria-pressed=true] rect{transform:translateY(0)}`,
      assets: ['ridge.webp'],
      js: `const go = document.getElementById("go");
go.onclick=()=>go.setAttribute("aria-pressed",String(go.getAttribute("aria-pressed")==="false"))`,
    }),
  }),
  // BT20
  study({
    id: 'p54a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Kirim catatan|Send note',
    title: 'Pesawat kertas kembali setelah diterima|Send and Return',
    task: 'Kirim catatan contoh dan tunggu konfirmasi lokal.|Send the sample note and wait for local confirmation.',
    benefit:
      'Pesawat terbang sesudah hasil diketahui untuk menandai keberhasilan.|Flying after confirmation signals a successful result.',
    risk: 'Animasi tidak boleh menandakan sukses sebelum balasan datang.|Avoid signaling success before acknowledgement.',
    alternative: 'Sediakan teks status terpisah.|Provide a separate status message.',
    result:
      'Pesawat melintasi jalur setelah penerimaan lalu kembali. Tidak ada pesan dikirim keluar.|The plane travels after acknowledgement and returns. No message leaves the demo.',
    aliases: 'paper plane send gsap motionpath',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Catatan contoh · Sampai besok.', 'Sample note · See you tomorrow.')}</p><button id="go"><svg width="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9 22 2 15 22 11 13Z" fill="none" stroke="white" stroke-width="1.8"/><path d="M11 13 22 2" stroke="white" stroke-width="1.8"/></svg>${t('Simulasikan kirim', 'Simulate send')}</button><p role="status">${t('Hanya di perangkat ini', 'On this device only')}</p></main>`,
      css: `main{max-width:24rem}button{display:flex;align-items:center;justify-content:center;gap:.5rem}button svg{background:var(--ink);border-radius:.25rem;flex:none}`,
      engine: 'gsap',
      plugins: ['MotionPathPlugin'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
gsap.registerPlugin(MotionPathPlugin)
go.onclick=async()=>{
 if(go.hasAttribute("aria-busy"))return
 go.setAttribute("aria-busy","true")
 statusLine.textContent="${t('Menunggu…', 'Waiting…')}"
 await wait(440)
 statusLine.textContent="${t('Diterima di simulasi', 'Accepted in the simulation')}"
 if(!reduce.matches)await gsap.to("svg",{duration:.82,motionPath:{path:[{x:20,y:-22},{x:38,y:-47},{x:-15,y:-32},{x:0,y:0}],curviness:1.3},ease:"power1.inOut"})
 go.removeAttribute("aria-busy")
}
reduce.onchange=()=>gsap.getTweensOf("svg").forEach(tween=>tween.progress(1))`,
    }),
  }),
]
