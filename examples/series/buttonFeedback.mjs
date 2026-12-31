import { study } from './study.mjs'

export const buttonFeedback = [
  // BT11
  study({
    id: 'c70a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Tambah barang|Add item',
    title: 'Produk meluncur ke keranjang|Cart Destination Flight',
    task: 'Tambahkan satu mug dan lihat ikon keranjang.|Add one mug and watch the basket.',
    benefit:
      'Jalur menuju keranjang memperlihatkan tempat perubahan jumlah.|The flight identifies the basket whose count changed.',
    risk: 'Jangan mengandalkan koordinat tetap ketika tampilan berubah.|Avoid fixed coordinates across layouts.',
    alternative:
      'Perbarui angka seketika tanpa duplikasi gambar.|Update the count without a flying copy.',
    result:
      'Mug asli tetap di tempat. Salinan menghilang di dekat jumlah baru.|The original mug stays put. Its copy disappears next to the new count.',
    aliases: 'add to cart fly gsap flip belanja',
    make: (t) => ({
      html: `<main class="panel stack"><div>${t('Keranjang demo', 'Demo basket')} · <output>0</output></div><svg viewBox="0 0 150 120" role="img" aria-label="${t('Mug biru', 'Blue mug')}"><path d="M90 34C145 9 152 89 98 77" fill="none" stroke="#143577" stroke-width="13"/><path d="M16 17H108V79Q108 105 62 105Q16 105 16 79Z" fill="#234dae"/><ellipse cx="62" cy="17" rx="46" ry="10" fill="#92bfee"/><path d="M27 44L46 69L66 44L84 69L101 44" fill="none" stroke="#ffe7a1" stroke-width="7"/></svg><button id="go">${t('Tambah mug', 'Add mug')}</button></main>`,
      css: `main{max-width:24rem}div{justify-self:end}output{display:inline-grid;place-items:center;border-radius:50%;background:var(--second);color:var(--accent-hover);min-width:2rem;min-height:2rem}svg{width:8rem}.ghost{pointer-events:none;position:fixed;z-index:2}`,
      engine: 'gsap',
      plugins: ['Flip'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
gsap.registerPlugin(Flip)
const mug=one("svg"),basket=one("output")
let count=0
go.onclick=()=>{
 basket.textContent=String(++count)
 if(reduce.matches)return
 const copy=mug.cloneNode(true)
 copy.classList.add("ghost")
 copy.removeAttribute("role")
 copy.setAttribute("aria-hidden","true")
 const r=mug.getBoundingClientRect()
 Object.assign(copy.style,{top:r.top+"px",left:r.left+"px",width:r.width+"px"})
 document.body.append(copy)
 Flip.fit(copy,basket,{duration:.62,scale:true,ease:"power2.inOut",onComplete:()=>copy.remove()})
}
reduce.onchange=()=>{
 gsap.killTweensOf(".ghost")
 document.querySelectorAll(".ghost").forEach(copy=>copy.remove())
}`,
    }),
  }),
  // BT12
  study({
    id: 'c71a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Jumlah pilihan|Selection count',
    title: 'Lencana saat jumlah bertambah digit|Quantity Carry Bump',
    task: 'Tambahkan dua item dari delapan, lalu kurangi satu.|Add twice from eight, then subtract one.',
    benefit:
      'Satu pantulan menandai pertambahan panjang angka.|A single pop calls attention to an extra digit.',
    risk: 'Pantulan pada tiap perubahan mengganggu pembacaan cepat.|Bouncing every change disrupts quick reading.',
    alternative: 'Pakai angka tabular dengan lebar cukup.|Reserve enough space for tabular figures.',
    result:
      'Lencana memantul dari 9 ke 10 dan diam saat kembali ke 9.|The badge pops from 9 to 10 and stays still on return.',
    aliases: 'motion badge spring count up counter',
    make: (t) => ({
      html: `<main class="panel stack"><strong>${t('Jumlah pilihan', 'Selection count')}</strong><div class="row"><button aria-label="${t('Kurangi', 'Decrease')}">−</button><output>8</output><button aria-label="${t('Tambah', 'Increase')}">+</button></div></main>`,
      css: `main{text-align:center;max-width:20rem}.row{justify-content:center;gap:1.2rem}button{width:3rem}output{display:grid;place-items:center;height:4rem;min-width:4rem;padding:.4rem;font:bold 1.55rem var(--display);font-variant-numeric:tabular-nums;border-radius:4rem;background:var(--line);color:var(--ink)}`,
      engine: 'motion',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const badge=one("output")
let count=8,run
all("button").forEach((button,i)=>button.onclick=()=>{
 const last=count
 count=Math.min(999,Math.max(0,count+(i?1:-1)))
 badge.textContent=String(count)
 run?.stop()
 badge.style.transform=""
 if(String(count).length>String(last).length&&!reduce.matches){
   run=Motion.animate(badge,{scale:[1.36,1]},{type:"spring",stiffness:480,damping:21})
 }
 all("button")[0].disabled=count===0
 all("button")[1].disabled=count===999
})
reduce.onchange=()=>{run?.stop();badge.style.transform=""}`,
    }),
  }),
  // BT13
  study({
    id: 'c72a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Ikuti penulis|Follow author',
    title: 'Aksi berikut bergeser dari bawah|Two-State Label Slide',
    task: 'Ikuti lalu berhenti mengikuti penulis simulasi.|Follow and unfollow the sample author.',
    benefit:
      'Dua label dalam satu kisi menjaga lebar tombol.|Overlapping labels in one grid reserve the same width.',
    risk: 'Label tersembunyi jangan ikut menjadi nama tombol.|Exclude the outgoing label from the button name.',
    alternative:
      'Ganti teks langsung pada tombol dengan lebar minimum.|Swap the text in a minimum-width button.',
    result:
      'Tombol tetap selebar label terpanjang ketika aksi berganti.|The control holds the width of its longest label during the change.',
    aliases: 'follow toggle label slide button',
    make: (t) => ({
      html: `<main class="panel stack"><h1>${t('Penulis demo', 'Sample author')}</h1><button id="go"><span>${t('Ikuti', 'Follow')}</span><span aria-hidden="true">${t('Berhenti mengikuti', 'Unfollow')}</span></button><p role="status">${t('Belum diikuti', 'Not following')}</p></main>`,
      css: `main{max-width:22rem}button{justify-self:start;display:grid;overflow:hidden;border-radius:2rem}span{grid-area:1/1;transition:translate .26s}span+span{translate:0 200%}.on span{translate:0 -200%}.on span+span{translate:0 0}`,
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
go.onclick=()=>{
 const on=go.classList.toggle("on")
 all("span").forEach((element,i)=>element.setAttribute("aria-hidden",String(i!==Number(on))))
 statusLine.textContent=on?"${t('Mengikuti', 'Following')}":"${t('Belum diikuti', 'Not following')}"
}`,
    }),
  }),
  // BT14
  study({
    id: 'c75a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Pad musik senyap|Muted drum pad',
    title: 'Permukaan miring ke titik tekan|Contact Point Tilt',
    task: 'Tekan tiap sudut pad lalu lepaskan.|Press each pad corner, then release.',
    benefit:
      'Arah miring memperlihatkan letak sentuhan pada bidang besar.|Tilt reveals where contact happened on a broad surface.',
    risk: 'Sasaran ikut miring dapat mengubah koordinat sentuhan berikutnya.|Tilting the target itself distorts subsequent coordinates.',
    alternative: 'Gunakan tekanan visual lurus untuk keyboard.|Use a centered press with the keyboard.',
    result:
      'Permukaan kembali rata ketika dilepas atau dibatalkan. Tidak ada suara.|The surface levels out on release or cancellation. The pad stays silent.',
    aliases: 'tilt contact pressure button',
    make: (t) => ({
      html: `<main class="stack"><button id="go"><span>${t('Ketuk', 'Tap')}</span></button><output>0 ${t('ketukan', 'taps')}</output></main>`,
      css: `main{justify-items:center}button{padding:0;background:var(--second);perspective:400px;touch-action:manipulation;user-select:none;color:var(--accent-hover)}span{display:grid;place-items:center;width:min(58vw,11rem);aspect-ratio:1;border-radius:.75rem;background:var(--paper);border:1px solid var(--line);transition:transform .16s}button:active span{background:var(--second);color:var(--accent-hover)}@media(prefers-reduced-motion:reduce){span{transform:none!important}}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const face=one("span")
let taps=0
go.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 e.preventDefault()
 go.focus({preventScroll:true})
 go.setPointerCapture(e.pointerId)
 const r=go.getBoundingClientRect()
 const x=(e.clientX-r.left)/r.width-.5
 const y=(e.clientY-r.top)/r.height-.5
 face.style.transform="rotateX("+-y*20+"deg) rotateY("+x*20+"deg) scale(.97)"
}
go.onkeydown=e=>{if(e.key===" "||e.key==="Enter")face.style.transform="scale(.96)"}
function level(){face.style.transform=""}
go.onpointercancel=go.onpointerup=go.onlostpointercapture=go.onblur=go.onkeyup=level
window.addEventListener("blur",level)
window.addEventListener("example:suspend",level)
document.addEventListener("visibilitychange",level)
go.onclick=()=>one("output").textContent=(++taps)+" ${t('ketukan', 'taps')}"`,
    }),
  }),
]
