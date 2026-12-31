import { study } from './study.mjs'

export const destinations = [
  // NV02
  study({
    id: 'h44a',
    component: 'navigation',
    topic: 'navigation',
    trigger: 'drag',
    goal: 'navigate',
    where: 'Navigasi aplikasi|App navigation',
    title: 'Menu prioritas mengikuti ruang|Overflow Priority Swap',
    task: 'Pilih halaman lalu kecilkan bilah. Temukan tautan lain lewat Lainnya.|Choose a page then narrow the bar. Find displaced links under More.',
    benefit:
      'Menjaga halaman aktif di baris utama membantu orientasi.|Keeping the current page visible preserves orientation.',
    risk: 'Memindahkan simpul yang berfokus bisa membuat keyboard kehilangan arah.|Moving a focused node may lose keyboard focus.',
    alternative:
      'Pakai baris yang membungkus jika jumlah tujuan sedikit.|Let a short navigation list wrap.',
    result:
      'Tautan aktif tetap terlihat. Tujuan lainnya kembali saat bilah melebar.|The current item stays visible. Other destinations return when space permits.',
    aliases: 'priority plus overflow menu more responsive navigation',
    make: (t) => ({
      html: `<main class="stack"><label for="size">${t('Lebar menu', 'Menu width')}</label><input type="range" id="size" min="44" max="100" value="100"><nav><div class="row"><button aria-current="page">${t('Arsip', 'Archive')}</button><button>${t('Foto', 'Photos')}</button><button>${t('Catatan', 'Notes')}</button><button>${t('Setelan', 'Settings')}</button></div><button id="go" aria-expanded="false" aria-controls="more">${t('Lainnya', 'More')}</button><div class="row" hidden id="more"></div></nav><h1>${t('Arsip', 'Archive')}</h1></main>`,
      css: `input{width:100%;margin:0}nav{display:flex;flex-wrap:wrap;align-items:start;gap:.4rem;min-width:min(100%,12rem)}button{background:white;color:var(--ink);font-size:.9rem;padding:.5rem .65rem;white-space:nowrap}button[aria-current]{background:var(--ink);color:white}.row{gap:.4rem}#more{flex-basis:100%}#go{border:1px solid var(--ink)}h1{font-size:1.4rem}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const nav=one("nav"),bar=one(".row"),extra=one("#more"),items=all(".row button")
let active=items[0]
function toggle(open){
 extra.hidden=!open
 go.setAttribute("aria-expanded",String(open))
}
function fit(){
 const focused=document.activeElement
 go.hidden=false
 bar.append(...items)
 const limit=nav.clientWidth
 const width=items.reduce((sum,item)=>sum+item.offsetWidth,0)+7*(items.length-1)
 const full=width<=limit
 let used=active.offsetWidth+go.offsetWidth+7
 for(const item of items){
  if(full||item===active)continue
  if(used+item.offsetWidth+7>limit)extra.append(item)
  else used+=item.offsetWidth+7
 }
 go.hidden=full
 if(full)toggle(false)
 if(items.includes(focused)||focused===go)(focused.getClientRects().length?focused:active).focus()
}
items.forEach(button=>button.onclick=()=>{
 active.removeAttribute("aria-current")
 active=button
 active.setAttribute("aria-current","page")
 one("h1").textContent=active.textContent
 toggle(false)
 fit()
 active.focus()
})
one("input").oninput=e=>nav.style.width=e.target.value+"%"
go.onclick=()=>toggle(extra.hidden)
let lastWidth=nav.clientWidth
let scheduled=0
new ResizeObserver(()=>{
 const width=nav.clientWidth
 if(width===lastWidth)return
 lastWidth=width
 cancelAnimationFrame(scheduled)
 scheduled=requestAnimationFrame(fit)
}).observe(nav)
fit()`,
    }),
  }),
  // NV03
  study({
    id: 'h41a',
    component: 'navigation',
    topic: 'navigation',
    trigger: 'press',
    goal: 'navigate',
    where: 'Menu alat|Tool menu',
    title: 'Pintasan menyebar dari pusat|Radial Shortcut Spread',
    task: 'Buka menu dari tengah, pilih alat atau tekan Escape.|Open the center menu, choose a tool or press Escape.',
    benefit:
      'Jarak serupa ke setiap alat memudahkan pemilihan berulang.|Similar distances help with repeated tool selection.',
    risk: 'Label panjang dapat bertabrakan di sudut sempit.|Long labels may collide on narrow arcs.',
    alternative:
      'Sediakan pintasan dalam satu baris di layar kecil.|Offer a row of shortcuts on small screens.',
    result:
      'Tiga alat menyebar dan kembali ke pusat. Fokus kembali ke tombol utama.|Three tools radiate and return. Focus returns to the main button.',
    aliases: 'gsap radial menu fan circle',
    make: (t) => ({
      html: `<main class="stack"><div class="stage"><button id="go" aria-expanded="false" aria-controls="tools">${t('Alat', 'Tools')}</button><div id="tools" hidden><button>${t('Pena', 'Pen')}</button><button>${t('Isi', 'Fill')}</button><button>${t('Pilih', 'Select')}</button></div></div><p role="status">${t('Pilih alat', 'Choose a tool')}</p></main>`,
      css: `main{text-align:center}.stage{position:relative;min-height:15rem}button{position:absolute;top:50%;left:50%;translate:-50% -50%;border-radius:50%;width:4rem;min-height:4rem;padding:.25rem;font-size:.9rem}#go{z-index:1}#tools button{background:var(--ink);color:white}`,
      engine: 'gsap',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const shortcuts=all("#tools button"),menu=one("#tools")
let animation
function change(open){
 animation?.kill()
 go.setAttribute("aria-expanded",String(open))
 menu.hidden=false
 menu.inert=!open
 if(!open)go.focus()
 const distance=open?92:0
 animation=gsap.to(shortcuts,{x:i=>distance*Math.sin(i*2*Math.PI/3),y:i=>-distance*Math.cos(i*2*Math.PI/3),duration:reduce.matches?0:.32,stagger:reduce.matches?0:.05,ease:"power2.inOut",onComplete:()=>menu.hidden=!open})
}
go.onclick=()=>change(go.getAttribute("aria-expanded")==="false")
shortcuts.forEach(button=>button.onclick=()=>{statusLine.textContent=button.textContent;change(false)})
document.onkeydown=e=>{if(e.key==="Escape"&&!menu.hidden){e.preventDefault();change(false)}}
reduce.onchange=()=>animation?.progress(1)`,
    }),
  }),
  // NV04
  study({
    id: 'h51a',
    component: 'navigation',
    topic: 'navigation',
    trigger: 'press',
    goal: 'navigate',
    where: 'Pohon kategori|Category tree',
    title: 'Buka jalur kategori yang dipendekkan|Breadcrumb Gap Expansion',
    task: 'Buka bagian Jalur untuk melihat kategori antara.|Expand Path to see intermediate categories.',
    benefit:
      'Bagian awal dan akhir tetap memberi petunjuk saat jalur panjang.|Keeping both ends visible anchors a long category path.',
    risk: 'Tiga titik tanpa nama tidak menjelaskan isi yang tersembunyi.|An unlabeled ellipsis can conceal the purpose of the control.',
    alternative: 'Tampilkan jalur lengkap dalam beberapa baris.|Wrap the full path onto multiple lines.',
    result:
      'Membuka celah memperlihatkan dua tingkat di antara awal dan halaman aktif.|Expanding the gap reveals two levels between the root and current page.',
    aliases: 'breadcrumb overflow disclosure',
    make: (t) => ({
      html: `<main class="panel stack"><nav aria-label="${t('Lokasi', 'Location')}"><a href="#home">${t('Awal', 'Home')}</a><details><summary>${t('Jalur', 'Path')}</summary><div><a href="#art">${t('Seni', 'Art')}</a><a href="#print">${t('Cetak', 'Print')}</a></div></details><a href="#tool" aria-current="page">${t('Sablon', 'Screen print')}</a></nav><section id="home">${t('Semua kategori', 'All categories')}</section><section id="art">${t('Seni · Ilustrasi dan cetak', 'Art · Illustration and print')}</section><section id="print">${t('Cetak · Teknik cetak', 'Print · Printing techniques')}</section><section id="tool">${t('Sablon · Tinta di atas kain', 'Screen print · Ink on cloth')}</section></main>`,
      css: `nav,details div{display:flex;align-items:flex-start;gap:.55rem;flex-wrap:wrap}summary,a{display:inline-flex;align-items:center;min-height:44px;min-width:44px;justify-content:center;cursor:pointer;padding:.4rem .6rem;border:1px solid;border-radius:var(--button-radius);font-size:.94rem}summary:before{content:"+";margin-right:.4rem}details[open] summary:before{content:"−"}a[aria-current]{font-weight:700}details[open] div{animation:open .26s ease-out}section{padding:.65rem 0}section:not(:target){display:none}main:not(:has(:target)) #tool{display:block}@keyframes open{from{translate:0 -.4rem;opacity:.3}}`,
    }),
  }),
  // NV05
  study({
    id: 'i60a',
    component: 'panel',
    topic: 'navigation',
    trigger: 'drag',
    goal: 'explore',
    where: 'Detail lokasi|Place detail',
    title: 'Panel bawah dengan dua posisi|Two-Detent Sheet',
    task: 'Tarik gagang ke atas atau pilih posisi lewat tombol.|Drag the handle up or choose a position with a button.',
    benefit:
      'Posisi ringkas menyisakan konteks peta saat informasi singkat sudah cukup.|The compact stop leaves the map visible for quick checks.',
    risk: 'Panel yang hanya bisa diseret menyulitkan pengguna keyboard.|Drag-only sheets exclude keyboard users.',
    alternative:
      'Sediakan tombol untuk membuka dan merapatkan panel.|Include controls to expand and collapse.',
    result:
      'Panel menetap pada salah satu dari dua batas. Rincian tersembunyi tidak menerima fokus.|The sheet settles at one of two stops. Concealed details stay out of focus.',
    aliases: 'bottom sheet drag snap spring motion',
    make: (t) => ({
      html: `<main><div class="map" aria-hidden="true"></div><section><button id="go" aria-controls="description" aria-expanded="false">${t('Detail lokasi', 'Place details')}</button><h1>${t('Taman kota', 'City park')}</h1><p id="description" hidden>${t('Gerbang utara · Buka pukul 06.00 hingga 18.00.', 'North gate · Open from 06:00 to 18:00.')}</p></section></main>`,
      css: `main{height:20rem;position:relative;overflow:hidden;border-radius:1rem;background:var(--line)}.map{position:absolute;inset:0;background:repeating-linear-gradient(25deg,transparent 0 56px,white 57px 65px),linear-gradient(118deg,transparent 45%,var(--line) 45% 56%,transparent 56%)}section{background:white;border-radius:1.2rem 1.2rem 0 0;position:absolute;top:3rem;bottom:0;inset-inline:0;padding:.7rem 1rem;transform:translateY(148px);overflow:auto}button{width:100%;background:var(--canvas);color:var(--ink);touch-action:none;cursor:grab;user-select:none}h1{font-size:1.25rem;margin:.6rem 0}`,
      engine: 'motion',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const sheet=one("section")
let open=false,start,drag=false,motion
function settle(next){
 open=next
 motion?.stop()
 go.setAttribute("aria-expanded",String(open))
 one("p").hidden=!open
 const target=open?0:148
 if(reduce.matches)sheet.style.transform="translateY("+target+"px)"
 else motion=Motion.animate(sheet,{transform:"translateY("+target+"px)"},{type:"spring",stiffness:360,damping:32})
}
go.onpointerdown=e=>{go.setPointerCapture(e.pointerId);start=e.clientY;drag=false}
go.onpointermove=e=>{
 if(start==null)return
 const delta=e.clientY-start
 if(Math.abs(delta)>5)drag=true
 if(!drag)return
 motion?.stop()
 sheet.style.transform="translateY("+Math.max(0,Math.min(148,(open?0:148)+delta))+"px)"
}
go.onpointerup=e=>{if(drag)settle(e.clientY-start<0);start=null}
go.onpointercancel=()=>{start=null;settle(open)}
go.onclick=e=>{if(!e.detail||!drag)settle(!open)}
reduce.onchange=()=>{if(reduce.matches)settle(open)}`,
    }),
  }),
]
