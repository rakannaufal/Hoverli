import { study } from './study.mjs'

export const actions = [
  // BT05
  study({
    id: 'c08a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Papan ketik virtual|Virtual keyboard',
    title: 'Tombol dengan alas mekanis|Mechanical Key Travel',
    task: 'Tekan tuts lalu lepaskan. Coba spasi juga.|Press and release a key. Try Space too.',
    benefit:
      'Berkurangnya bayangan memperlihatkan jarak tekan.|A shrinking shadow communicates key travel.',
    risk: 'Memindahkan sasaran dapat membatalkan klik di tepi.|Moving the hit area can cancel an edge click.',
    alternative: 'Ganti warna muka tuts saat ditekan.|Change the key color on press.',
    result:
      'Muka tuts turun ke alas lalu kembali. Karakter masuk satu kali per aktivasi.|The cap sinks and rebounds. One character is entered per activation.',
    aliases: 'mechanical key press 3d tactile',
    make: (t) => ({
      html: `<main class="stack"><output aria-label="${t('Ketikan', 'Typing')}">_</output><section><button><span>A</span></button><button><span>S</span></button><button><span>D</span></button><button><span>${t('Hapus', 'Erase')}</span></button></section></main>`,
      css: `main{max-width:21rem}section{display:flex;gap:.55rem;justify-content:center;flex-wrap:wrap}button{background:var(--accent-hover);border-radius:.6rem;padding:0 0 6px}button span{display:grid;place-items:center;min-width:3.1rem;min-height:3.2rem;padding:0 .6rem;box-shadow:inset 0 -2px var(--line);border-radius:.5rem;color:var(--ink);background:var(--paper);transition:translate .09s}button:active span{translate:0 6px}output{display:block;padding:.6rem 1rem;border-radius:var(--field);border:1px solid var(--line);background:var(--paper);color:var(--accent-hover);letter-spacing:.08em;font:600 1.25rem var(--display);overflow-wrap:anywhere}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
let value=""
all("button").forEach((key,index)=>key.onclick=()=>{
 value=index===3?value.slice(0,-1):(value+key.textContent.trim()).slice(-18)
 one("output").textContent=value+"_"
})`,
    }),
  }),
  // BT06
  study({
    id: 'c56a',
    component: 'button',
    topic: 'button',
    trigger: 'focus',
    goal: 'navigate',
    where: 'Langkah formulir|Form step',
    title: 'Jejak kedua pada batas fokus|Focus Perimeter Draw',
    task: 'Gunakan Tab dan Shift+Tab untuk berpindah langkah.|Use Tab and Shift+Tab to visit each step.',
    benefit:
      'Cincin fokus utama terlihat sebelum jejak dekoratif bergerak.|The focus ring is visible before the decorative trace starts.',
    risk: 'Jangan menunda satu-satunya penanda fokus.|Never delay the only focus indicator.',
    alternative: 'Gunakan outline kontras tanpa gerak.|Use a high contrast outline without movement.',
    result:
      'Garis dalam mengitari tombol satu kali. Cincin luar bertahan sampai fokus berpindah.|The inside line runs once. The outside ring stays until focus moves.',
    aliases: 'svg focus border draw ring garis',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Langkah formulir', 'Form steps')}</p><div class="row"><button aria-current="step">${t('Profil', 'Profile')}<svg aria-hidden="true"><rect pathLength="1"/></svg></button><button>${t('Alamat', 'Address')}<svg aria-hidden="true"><rect pathLength="1"/></svg></button></div><p role="status">${t('Profil', 'Profile')}</p></main>`,
      css: `button{position:relative;padding:.8rem 1.2rem;border-radius:var(--button-radius)}button[aria-current]{background:var(--ink);text-decoration:underline;color:white}svg{position:absolute;inset:4px;width:calc(100% - 8px);height:calc(100% - 8px);pointer-events:none}rect{x:1px;y:1px;rx:24px;width:calc(100% - 2px);height:calc(100% - 2px);stroke:currentColor;fill:none;stroke-width:2;stroke-dasharray:1;stroke-dashoffset:1}button:focus-visible rect{stroke-dashoffset:0;transition:stroke-dashoffset .52s ease-out}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const statusLine = document.querySelector("[role=status]");
all("button").forEach(button=>button.onclick=()=>{
 one("[aria-current]").removeAttribute("aria-current")
 button.setAttribute("aria-current","step")
 statusLine.textContent=button.textContent.trim()
})`,
    }),
  }),
  // BT07
  study({
    id: 'c57a',
    component: 'button',
    topic: 'button',
    trigger: 'hover',
    goal: 'navigate',
    where: 'Lanjut bab|Next chapter',
    title: 'Panah keluar lalu masuk kembali|Arrow Through Tunnel',
    task: 'Arahkan fokus atau kursor, lalu buka bab kedua.|Hover or focus the link, then open chapter two.',
    benefit:
      'Panah bergerak di ruang kecil untuk menguatkan arah navigasi.|Motion inside a small slot reinforces the navigation direction.',
    risk: 'Duplikasi ikon yang ikut terbaca membuat label panjang.|Duplicate accessible icons make the name noisy.',
    alternative: 'Sisakan satu panah saat gerak dikurangi.|Leave a single arrow with reduced motion.',
    result:
      'Dua panah melintasi jendela yang sama. Nama bab tetap di posisi semula.|Two arrows pass through the same window. The chapter label stays in place.',
    aliases: 'arrow slide button hover panah geser',
    make: (t) => ({
      html: `<main><h1>01 · ${t('Tanah', 'Earth')}</h1><a class="stage" href="#chapter">02 · ${t('Air', 'Water')}<span aria-hidden="true"><svg viewBox="0 0 48 24"><path d="M3 12h18m-7-7 7 7-7 7M27 12h18m-7-7 7 7-7 7"/></svg></span></a><article id="chapter" tabindex="-1">${t('Air membentuk batas taman.', 'Water defines the edge of the garden.')}</article></main>`,
      css: `main{max-width:20rem}h1{font:650 2.8rem var(--display)}a{display:inline-flex;align-items:center;min-height:48px;gap:1.5rem;border-radius:var(--button-radius);border:1px solid currentColor;color:var(--ink);padding:.5rem 1.1rem;text-decoration:none}span{overflow:hidden;width:24px}svg{width:48px;max-width:none;fill:none;stroke:currentColor;stroke-width:2;translate:-24px 0;transition:translate .32s}a:is(:focus-visible,:hover) svg{translate:0 0}article{padding-top:1.2rem}article:not(:target){display:none}`,
    }),
  }),
  // BT08
  study({
    id: 'c59a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Reaksi komentar|Comment reaction',
    title: 'Butiran reaksi dari titik sentuh|Reaction Seed Burst',
    task: 'Tambahkan lalu cabut reaksi. Coba dari tepi tombol.|Add then remove a reaction. Try an edge click.',
    benefit:
      'Semburan singkat membedakan penambahan reaksi dari pembatalan.|A short burst distinguishes adding a reaction from undoing it.',
    risk: 'Hentikan partikel sebelumnya saat pilihan berubah lagi.|Clear old particles on repeated changes.',
    alternative: 'Pertahankan angka dan status pilihan.|Keep the count and pressed state.',
    result:
      'Delapan butir muncul saat reaksi ditambahkan dan dibersihkan saat dilepas.|Eight seeds appear on addition and are cleared on removal.',
    aliases: 'like burst confetti anime.js reaksi',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Warna cetak kedua lebih hangat.', 'The second print has warmer colors.')}</p><button id="go" aria-pressed="false" aria-describedby="likes"><svg aria-hidden="true" width="24" viewBox="0 0 24 24"><path d="M12 21 4 13C-3 6 7-1 12 6C17-1 27 6 20 13Z"/></svg>${t('Suka', 'Like')}</button><output id="likes">12</output></main>`,
      css: `main{max-width:21rem}output{text-align:center;font-weight:bold}button{justify-self:center;display:flex;align-items:center;gap:.5rem;position:relative;border-radius:2rem;min-height:52px}svg{stroke:currentColor;stroke-width:1.8;fill:none}[aria-pressed=true]{background:var(--ink);color:white}[aria-pressed=true] svg{fill:white}i{position:absolute;width:6px;height:6px;border-radius:50%;background:var(--ink);pointer-events:none}`,
      engine: 'animejs',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
let burst
function clearBurst(){
 burst?.cancel()
 all("i").forEach(p=>p.remove())
}
reduce.onchange=clearBurst
go.onclick=e=>{
 clearBurst()
 const added=go.getAttribute("aria-pressed")==="false"
 go.setAttribute("aria-pressed",String(added))
 one("output").textContent=added?"13":"12"
 if(!added||reduce.matches)return
 const box=go.getBoundingClientRect()
 const dots=Array.from({length:8},()=>{
  const node=document.createElement("i")
  node.style.left=(e.detail?e.clientX-box.left:box.width/2)+"px"
  node.style.top=(e.detail?e.clientY-box.top:box.height/2)+"px"
  go.append(node)
  return node
 })
 burst=anime.animate(dots,{x:(_,i)=>Math.cos(i*Math.PI/4)*44,y:(_,i)=>Math.sin(i*Math.PI/4)*44,opacity:[1,0],ease:"outQuad",duration:520,delay:anime.stagger(12),onComplete:()=>dots.forEach(dot=>dot.remove())})
}`,
    }),
  }),
]
