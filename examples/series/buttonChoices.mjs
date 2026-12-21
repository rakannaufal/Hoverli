import { study } from './study.mjs'

export const buttonChoices = [
  // BT21
  study({
    id: 'p55a',
    component: 'button',
    topic: 'button',
    trigger: 'hover',
    goal: 'prevent',
    where: 'Pindah ke sampah|Move to trash',
    title: 'Tutup tempat sampah terangkat|Bin Lid Preview',
    task: 'Sorot tombol tanpa menekan, lalu coba pindahkan dan pulihkan.|Hover without clicking, then move and restore the item.',
    benefit:
      'Pratinjau mengisyaratkan tujuan aksi sebelum dilakukan.|A raised lid previews the action before commitment.',
    risk: 'Fokus atau hover tidak boleh memindahkan berkas.|Neither focus nor hover should move a file.',
    alternative:
      'Pertahankan label aksi dan cara membatalkannya.|Keep an action label and a way to undo.',
    result:
      'Hanya menekan tombol mengubah status berkas simulasi.|Only activation changes the simulated file’s state.',
    aliases: 'hover bin lid trash delete svg',
    make: (t) => ({
      html: `<main class="panel stack"><p>Seruni.pdf</p><button id="go"><svg width="28" viewBox="0 0 28 28" aria-hidden="true"><path class="lid" d="M4 7H24M10 6V3H18V6"/><path d="M6 10 8 25H20L22 10M12 12V21M16 12V21"/></svg><span>${t('Ke sampah', 'Move to trash')}</span></button><p role="status">${t('Di folder demo', 'In demo folder')}</p></main>`,
      css: `main{max-width:19rem}button{display:flex;gap:.7rem;align-items:center;justify-content:center;background:var(--canvas);color:var(--ink)}svg{overflow:visible;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}.lid{transform-box:fill-box;transform-origin:left bottom;transition:rotate .23s}button:not(.undo):is(:hover,:focus-visible) .lid{rotate:-19deg}button.undo{color:var(--ink);background:var(--canvas)}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
go.onclick=()=>{
 const trashed=go.classList.toggle("undo")
 one("span").textContent=trashed?"${t('Pulihkan', 'Restore')}":"${t('Ke sampah', 'Move to trash')}"
 statusLine.textContent=trashed?"${t('Di sampah simulasi', 'In simulated trash')}":"${t('Di folder demo', 'In demo folder')}"
}`,
    }),
  }),
  // BT22
  study({
    id: 'f33a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'compare',
    where: 'Editor foto|Photo editor',
    title: 'Tahan untuk melihat gambar asli|Press Peek Button',
    task: 'Tahan tombol pertama atau aktifkan pilihan tetap dengan tombol kedua.|Hold the first button or use the second to keep the original visible.',
    benefit:
      'Pratinjau sementara memudahkan perbandingan tanpa kehilangan penyesuaian.|Temporary comparison preserves the edit.',
    risk: 'Melepas jari di luar tombol harus mengakhiri pratinjau.|Release outside the button must end the preview.',
    alternative: 'Sediakan sakelar yang tidak perlu ditahan.|Provide a toggle with no hold requirement.',
    result:
      'Versi asli muncul selama ditekan. Pilihan tetap tidak berubah ketika tekanan berakhir.|Holding shows the original. Releasing restores the persistent choice.',
    aliases: 'hold peek photo before after long press',
    make: (t) => ({
      html: `<main class="stack"><img src="valley.webp" alt="${t('Perbukitan di tepi danau', 'Hills by the lake')}"><div class="row"><button id="go">${t('Tahan untuk asli', 'Hold for original')}</button><button aria-pressed="false" class="soft">${t('Asli tetap', 'Keep original')}</button></div><p role="status">${t('Suntingan', 'Edited')}</p></main>`,
      css: `img{width:100%;aspect-ratio:2;object-fit:cover;border-radius:.8rem;filter:sepia(1) contrast(1.17);transition:filter .17s}img.original{filter:none}#go{touch-action:none;user-select:none}[aria-pressed=true]{text-decoration:underline}`,
      assets: ['valley.webp'],
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const toggle=one(".soft")
let persistent=false,held=false
function draw(){
 const original=persistent||held
 one("img").classList.toggle("original",original)
 statusLine.textContent=original?"${t('Asli', 'Original')}":"${t('Suntingan', 'Edited')}"
}
function release(){
 if(!held)return
 held=false
 draw()
}
go.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 e.preventDefault()
 go.focus({preventScroll:true})
 go.setPointerCapture(e.pointerId)
 held=true
 draw()
}
go.onkeydown=e=>{
 if(e.key===" "||e.key==="Enter"){e.preventDefault();held=true;draw()}
}
go.onblur=go.onpointerup=go.onlostpointercapture=go.onpointercancel=go.onkeyup=release
window.addEventListener("blur",release)
window.addEventListener("example:suspend",release)
document.addEventListener("visibilitychange",release)
toggle.onclick=()=>{
 persistent=!persistent
 toggle.setAttribute("aria-pressed",String(persistent))
 draw()
}`,
    }),
  }),
  // BT23
  study({
    id: 'h40a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'navigate',
    where: 'Ekspor berkas|Export file',
    title: 'Dua aksi pada satu tombol terpisah|Split Action Seam',
    task: 'Bandingkan tombol ekspor dan bagian pilihan format.|Compare the export action with its format options.',
    benefit:
      'Pemisah menegaskan bahwa kedua bidang punya tindakan sendiri.|A seam distinguishes two independent actions.',
    risk: 'Membuka opsi tidak boleh menjalankan ekspor.|Opening options must not start an export.',
    alternative:
      'Tampilkan pilihan format dan perintah terpisah.|Offer separate format and action controls.',
    result:
      'Hanya pilihan format membuka panel. Ekspor menampilkan hasil simulasi sesuai pilihan.|Only the format action opens the panel. Export reports the chosen format in a simulation.',
    aliases: 'split button export format menu',
    make: (t) => ({
      html: `<main class="panel stack"><div class="split"><button id="go">${t('Ekspor', 'Export')} <b>PNG</b></button><button id="more" aria-controls="formats" aria-expanded="false" aria-label="${t('Pilih format', 'Choose format')}"><svg width="20" aria-hidden="true" viewBox="0 0 24 24"><path d="m5 9 7 7 7-7" fill="none" stroke="currentColor" stroke-width="2"/></svg></button></div><div id="formats" hidden><button class="soft">PNG</button><button class="soft">SVG</button></div><p role="status">${t('Simulasi ekspor', 'Export simulation')}</p></main>`,
      css: `main{max-width:19rem}.split{display:flex}.split button{border-radius:var(--button-radius) 0 0 var(--button-radius)}#more{border-radius:0 var(--button-radius) var(--button-radius) 0;border-left:0;min-width:48px;padding:.7rem}#more[aria-expanded=true]{background:var(--ink);color:white}#more svg{transition:rotate .2s}#more[aria-expanded=true] svg{rotate:180deg}#formats{display:flex;gap:.5rem}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const more=one("#more"),panel=one("#formats")
function show(open){
 more.setAttribute("aria-expanded",String(open))
 panel.hidden=!open
}
more.onclick=()=>show(panel.hidden)
all("#formats button").forEach(option=>option.onclick=()=>{
 one("b").textContent=option.textContent
 show(false)
 go.focus()
})
go.onclick=()=>{show(false);statusLine.textContent="${t('Simulasi selesai', 'Simulation complete')} · "+one("b").textContent}
document.onkeydown=e=>{if(e.key==="Escape"&&!panel.hidden){e.preventDefault();show(false);more.focus()}}`,
    }),
  }),
  // BT24
  study({
    id: 'j29a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'organize',
    where: 'Sematkan catatan|Pin note',
    title: 'Peniti masuk ke takik|Pin Toggle Detent',
    task: 'Sematkan catatan dan lepaskan lagi.|Pin a note and release it.',
    benefit:
      'Perubahan sudut memperjelas perbedaan terkunci dan bebas.|The angle distinguishes anchored from loose.',
    risk: 'Posisi peniti saja tidak selalu jelas.|The pin position can be ambiguous.',
    alternative: 'Tulis status sematan di samping catatan.|Name the pinned state next to the note.',
    result:
      'Peniti lurus di takik saat catatan disematkan.|The pin aligns with its notch when the note is pinned.',
    aliases: 'pin note lock toggle svg',
    make: (t) => ({
      html: `<main><p>${t('Bawa buku sketsa.', 'Bring a sketchbook.')}</p><button id="go" aria-pressed="false"><svg viewBox="0 0 32 38" width="28" aria-hidden="true"><path d="M8 35H24"/><g><path d="M10 4H22L21 14L25 19H7L11 14ZM16 19V32"/></g></svg>${t('Sematkan', 'Pin note')}</button><p role="status">${t('Lepas', 'Loose')}</p></main>`,
      css: `main{background:white;max-width:20rem;padding:1.2rem;border-radius:var(--radius);border:1px solid var(--line)}p:first-child{font:650 1.5rem var(--display)}button{display:flex;align-items:center;gap:.5rem;margin-bottom:1rem}svg{stroke:currentColor;stroke-width:2;overflow:visible;fill:none}g{transform-origin:16px 18px;transform:translateY(-4px) rotate(28deg);transition:transform .34s cubic-bezier(.2,1.5,.4,1)}[aria-pressed=true] g{transform:translateY(2px)}`,
      js: `const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
go.onclick=()=>{
 const locked=go.getAttribute("aria-pressed")==="false"
 go.setAttribute("aria-pressed",String(locked))
 statusLine.textContent=locked?"${t('Disematkan', 'Pinned')}":"${t('Lepas', 'Loose')}"
}`,
    }),
  }),
  // BT25
  study({
    id: 'j30a',
    component: 'button',
    topic: 'button',
    trigger: 'focus',
    goal: 'navigate',
    where: 'Perataan teks|Text alignment',
    title: 'Fokus bergerak, pilihan tetap|Button Group Roving Halo',
    task: 'Pindahkan fokus dengan panah lalu tekan spasi untuk memilih.|Move focus with arrows, then press Space to select.',
    benefit:
      'Fokus yang terpisah menjaga pratinjau teks sampai pengguna memutuskan.|Separating focus keeps text stable until the user chooses.',
    risk: 'Jangan memakai satu penanda untuk dua keadaan.|Avoid sharing one indicator for two different states.',
    alternative:
      'Gunakan garis bawah untuk pilihan dan garis luar untuk fokus.|Underline the selection and outline the focus.',
    result:
      'Sorot bergerak tanpa mengubah perataan sampai tombol diaktifkan.|The highlight moves without changing alignment until activation.',
    aliases: 'roving focus toolbar halo motion group',
    make: (t) => ({
      html: `<main class="panel stack"><div role="toolbar" aria-label="${t('Perataan', 'Alignment')}"><i></i><button aria-pressed="true">${t('Kiri', 'Left')}</button><button aria-pressed="false" tabindex="-1">${t('Tengah', 'Center')}</button><button aria-pressed="false" tabindex="-1">${t('Kanan', 'Right')}</button></div><p>${t('Sepotong teks', 'A short line')}</p></main>`,
      css: `main{max-width:24rem}main div{position:relative;isolation:isolate;display:flex;gap:.2rem;flex-wrap:wrap}button{font-size:.9rem;padding:.45rem;background:transparent;color:var(--ink)}[aria-pressed=true]{text-decoration:underline;text-underline-offset:.25rem}i{position:absolute;z-index:-1;top:0;left:0;background:var(--line);border-radius:.5rem;visibility:hidden}div:focus-within i{visibility:visible}p{padding:1rem .25rem;border-block:1px solid var(--line)}`,
      engine: 'motion',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const buttons=all("button"),halo=one("i")
let motion
buttons.forEach((btn,i)=>{
 btn.onfocus=()=>{
   buttons.forEach(other=>other.tabIndex=other===btn?0:-1)
   motion?.stop()
   motion=Motion.animate(halo,{x:btn.offsetLeft,y:btn.offsetTop,width:btn.offsetWidth,height:btn.offsetHeight},{duration:reduce.matches?0:.22})
 }
 btn.onkeydown=e=>{
  if(!["ArrowRight","ArrowLeft"].includes(e.key))return
  e.preventDefault()
  buttons[(i+(e.key==="ArrowRight"?1:2))%3].focus()
 }
 btn.onclick=()=>{
  btn.focus()
  buttons.forEach(other=>other.setAttribute("aria-pressed",String(other===btn)))
  one("p").style.textAlign=["left","center","right"][i]
 }
})
reduce.onchange=()=>motion?.complete()`,
    }),
  }),
]
