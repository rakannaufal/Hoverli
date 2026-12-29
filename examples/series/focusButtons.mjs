import { study } from './study.mjs'

export const focusButtons = [
  // BT26
  study({
    id: 'g118a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'navigate',
    where: 'Alat anotasi|Annotation tools',
    title: 'Alat anotasi mengembang dari sudut|Floating Action Fan',
    task: 'Buka alat dari sudut lembar lalu pilih atau batalkan dengan Escape.|Open tools at the page corner, select one or cancel with Escape.',
    benefit:
      'Penyebaran ke dalam lembar menjaga aksi dekat dengan titik buka.|An inward fan keeps choices near the trigger.',
    risk: 'Jangan membiarkan tombol yang disembunyikan menerima fokus.|Prevent focus from entering hidden actions.',
    alternative: 'Sediakan daftar tindakan berlabel.|Use a labeled action list.',
    result:
      'Tiga alat masuk bertahap. Saat ditutup fokus kembali ke pemicu.|Three tools fan out. Closing restores focus to the trigger.',
    aliases: 'floating action button fan fab gsap timeline',
    make: (t) => ({
      html: `<main class="panel"><h1>${t('Anotasi', 'Annotate')}</h1><p role="status">${t('Pilih alat', 'Choose a tool')}</p><button id="go" aria-expanded="false" aria-controls="tools">${t('Alat', 'Tools')}</button><div id="tools" hidden><button>${t('Teks', 'Text')}</button><button>${t('Garis', 'Line')}</button><button>${t('Titik', 'Dot')}</button></div></main>`,
      css: `main{height:18rem;position:relative;max-width:23rem}button{position:absolute;bottom:1rem;right:1rem;padding:.5rem;width:3.6rem;height:3.6rem;border-radius:50%;font-size:.84rem}#go{z-index:2}div button{background:var(--ink);color:white}h1{font-size:1.4rem}`,
      engine: 'gsap',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const panel=one("#tools")
const fan=gsap.timeline({paused:true,onReverseComplete:()=>panel.hidden=true})
fan.to("#tools button",{x:i=>-100*Math.cos(i*Math.PI/4),y:i=>-100*Math.sin(i*Math.PI/4),duration:.28,stagger:.05,ease:"power2.out"})
function show(open){
 go.setAttribute("aria-expanded",String(open))
 panel.hidden=false
 panel.inert=!open
 if(!open)go.focus()
 if(reduce.matches){
   fan.pause().progress(open?1:0)
   panel.hidden=!open
 }else if(open)fan.play()
 else if(fan.progress())fan.reverse()
 else panel.hidden=true
}
go.onclick=()=>show(go.getAttribute("aria-expanded")==="false")
all("#tools button").forEach(btn=>btn.onclick=()=>{statusLine.textContent=btn.textContent;show(false)})
document.onkeydown=e=>{if(e.key==="Escape"&&!panel.hidden){e.preventDefault();show(false)}}
reduce.onchange=()=>{
 if(!reduce.matches)return
 const open=go.getAttribute("aria-expanded")==="true"
 fan.pause().progress(open?1:0)
 panel.hidden=!open
}`,
    }),
  }),
  // BT27
  study({
    id: 'p61a',
    component: 'button',
    topic: 'button',
    trigger: 'focus',
    goal: 'navigate',
    where: 'Kontrol peta|Map controls',
    title: 'Ruang sentuh mengembang saat fokus|Touch Halo Expansion',
    task: 'Gunakan Tab lalu perbesar atau perkecil peta contoh.|Use Tab, then zoom the map in or out.',
    benefit:
      'Ruang bebas di sekitar tombol memudahkan ketukan berikutnya.|Unused space around the control accommodates repeat touches.',
    risk: 'Perluasan tidak boleh bertumpuk dengan sasaran tetangga.|Expansion must not overlap a neighboring target.',
    alternative:
      'Sediakan sasaran tetap minimal 44 piksel.|Reserve fixed targets of at least 44 pixels.',
    result:
      'Bidang tombol bertambah enam piksel ke tiap arah di ruang kosong.|Each hit area expands by six pixels into empty space.',
    aliases: 'tap touch target halo focus button',
    make: (t) => ({
      html: `<main><div class="row"><button aria-label="${t('Perkecil', 'Zoom out')}">−</button><output>100%</output><button aria-label="${t('Perbesar', 'Zoom in')}">+</button></div></main>`,
      css: `main{display:grid;min-height:15rem;align-items:end;background:linear-gradient(36deg,transparent 40%,var(--line) 41% 54%,transparent 55%),repeating-linear-gradient(-30deg,white 0 5px,var(--line) 5px 48px);background-size:var(--scale,100%) var(--scale,100%);border-radius:.8rem;padding:1.2rem}.row{justify-content:center;gap:1rem}button{position:relative;padding:0;width:44px;height:44px;border-radius:50%;font-size:1.4rem}button:after{content:"";position:absolute;inset:0;border-radius:50%;border:1px solid transparent;transition:inset .18s}button:focus:after{inset:-6px;border-color:var(--ink)}output{background:white;border-radius:.4rem;padding:.3rem;min-width:3.7rem;text-align:center}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
let scale=100
const controls=all("button")
controls.forEach((btn,i)=>btn.onclick=()=>{
 scale=Math.min(175,Math.max(75,scale+(i?25:-25)))
 one("main").style.setProperty("--scale",scale+"%")
 one("output").textContent=scale+"%"
 controls[0].disabled=scale===75
 controls[1].disabled=scale===175
})`,
    }),
  }),
  // BT28
  study({
    id: 'b90a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Simulasi perekam|Recorder simulation',
    title: 'Tombol oval menjadi titik rekam|Pill to Record Dot',
    task: 'Mulai dan hentikan simulasi. Mikrofon tidak digunakan.|Start and stop the simulation. No microphone is used.',
    benefit:
      'Perubahan siluet mempertegas keadaan perekaman.|A silhouette change reinforces recording state.',
    risk: 'Jangan mengandalkan warna merah saja.|Avoid relying on red alone.',
    alternative: 'Sediakan teks status di samping kontrol.|Provide status text beside the control.',
    result:
      'Bidang oval menyusut menjadi titik di dalam tombol berukuran tetap.|The pill contracts into a dot inside a fixed-size target.',
    aliases: 'recording pill button morph recorder',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Simulasi tanpa mikrofon', 'Microphone-free simulation')}</p><button id="go" aria-pressed="false" aria-label="${t('Rekam', 'Record')}"><span></span></button><strong role="status">${t('Siap', 'Ready')}</strong></main>`,
      css: `main{text-align:center;justify-items:center}button{border-radius:3rem;display:grid;place-items:center;width:10rem;height:4rem;background:var(--ink);padding:0;color:white}span{display:block;width:7.4rem;height:1.9rem;background:var(--canvas);border-radius:3rem;transition:width .36s,background .25s}[aria-pressed=true] span{width:1.9rem;background:white}`,
      js: `const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
go.onclick=()=>{
 const recording=go.getAttribute("aria-pressed")==="false"
 go.setAttribute("aria-pressed",String(recording))
 statusLine.textContent=recording?"${t('Merekam · Simulasi', 'Recording · Simulation')}":"${t('Dihentikan', 'Stopped')}"
}`,
    }),
  }),
  // BT29
  study({
    id: 'a12a',
    component: 'button',
    topic: 'button',
    trigger: 'scroll',
    goal: 'feedback',
    where: 'Formulir panjang|Long form',
    title: 'Tombol menempel sampai akhir formulir|Sticky Submit Handoff',
    task: 'Gulir sampai catatan akhir. Coba tombol dari dua posisi.|Scroll to the final note and try the action from both positions.',
    benefit:
      'Satu simpul tombol mempertahankan satu urutan fokus.|One button node keeps a single tab stop.',
    risk: 'Tombol lengket bisa menutupi kolom yang sedang diedit.|A sticky action may conceal an active field.',
    alternative:
      'Sisakan ruang gulir dan lepaskan saat layar pendek.|Reserve scroll room and unstick for short windows.',
    result:
      'Tombol mengikuti bagian bawah layar lalu menetap tepat sebelum catatan akhir.|The button follows the viewport bottom and stops just before the final note.',
    aliases: 'sticky submit form button scroll',
    make: (t) => ({
      html: `<main><h1>${t('Draf perjalanan', 'Trip draft')}</h1><label>${t('Tujuan', 'Destination')}<input value="Bandung" maxlength="32"></label><label>${t('Catatan', 'Note')}<textarea>${t('Pagi hari', 'Early morning')}</textarea></label><footer><button id="go">${t('Simpan simulasi', 'Simulate save')}</button><p role="status"></p></footer><aside><span id="boundary"></span>${t('Data hanya ada di contoh ini.', 'The data stays in this example.')}</aside></main>`,
      css: `body{display:block}main{max-width:25rem;padding:1.5rem;border-radius:var(--radius);background:white;border:1px solid var(--line)}
 h1{font-size:clamp(1.5rem,5vw,2rem)}label{color:var(--accent);margin-bottom:clamp(2rem,10svh,4rem)}label:last-of-type{margin-bottom:100svh}
 input,textarea{display:block;margin-top:.4rem;scroll-margin-bottom:8rem}
 footer{position:sticky;bottom:0;padding:.85rem 0;background:white}
 button{background:var(--accent);color:white;border-color:var(--accent);width:100%;font-size:1.1rem}
 button:enabled:hover{background:var(--accent-hover)}
 footer p{overflow-wrap:anywhere;margin-top:.4rem;min-height:1.5rem;text-align:center}
 aside{position:relative;padding-block:1rem 40svh}#boundary{position:absolute;top:.5rem;left:0;width:1px;height:1px}
 @media(max-height:16rem){footer{position:static}}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const footer=one("footer")
new IntersectionObserver(([entry])=>footer.classList.toggle("settled",entry.isIntersecting)).observe(one("#boundary"))
go.onclick=()=>statusLine.textContent="${t('Draf lokal', 'Local draft')} · "+(one("input").value.trim()||"${t('Tanpa tujuan', 'No destination')}")`,
    }),
  }),
  // BT30
  study({
    id: 'c54a',
    component: 'button',
    topic: 'button',
    trigger: 'focus',
    goal: 'navigate',
    where: 'Bilah alat sempit|Compact toolbar',
    title: 'Garis fokus di dalam tepi panel|Inset Focus Rail',
    task: 'Tekan Tab untuk menelusuri tombol di kedua tepi.|Tab between controls on opposite edges.',
    benefit:
      'Penanda di dalam tombol tetap terlihat meski panel memotong isi.|An inset ring stays visible inside a clipped panel.',
    risk: 'Garis terlalu dekat teks bisa mengurangi keterbacaan.|Keep the ring clear of the text.',
    alternative: 'Sediakan ruang luar untuk outline biasa.|Leave room for a standard outline.',
    result:
      'Garis fokus tetap utuh di tombol pertama dan terakhir.|The focus line stays intact on both edge controls.',
    aliases: 'inset focus outline button toolbar',
    make: (t) => ({
      html: `<main class="stack"><div><button>${t('Kecil', 'Small')}</button><button>${t('Sedang', 'Medium')}</button><button>${t('Besar', 'Large')}</button></div><p>${t('Ukuran huruf', 'Type size')}</p></main>`,
      css: `main{max-width:26rem;gap:2rem}div{display:flex;gap:.9rem;flex-wrap:wrap}
 button{flex:1;min-height:52px;padding:.6rem;font-size:1rem;border-color:var(--contour-edge);background:white}
 @media(prefers-reduced-motion:no-preference){button{transition:box-shadow .2s var(--ease-out),scale .18s var(--ease-out)}button:active{scale:.97}}
 button:focus-visible{outline:3px solid currentColor;outline-offset:-6px;box-shadow:none}
 button[aria-pressed=true]{background:var(--accent);border-color:transparent;color:white;box-shadow:0 0 0 3px white,0 0 0 5px var(--accent)}
 p{font-size:1.3rem;text-align:center;font-weight:800;line-height:1.25;letter-spacing:-.035em;grid-row:1;margin:0;min-height:2.3rem}
 @media(forced-colors:active){button:focus-visible{outline-color:Highlight}button[aria-pressed=true]{text-decoration:underline}}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const buttons=all("button")
function choose(i){
 one("p").style.fontSize=[1,1.3,1.8][i]+"rem"
 buttons.forEach((btn,n)=>btn.setAttribute("aria-pressed",String(i===n)))
}
buttons.forEach((btn,i)=>btn.onclick=()=>choose(i))
choose(1)`,
    }),
  }),
]
