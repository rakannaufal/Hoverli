import { study } from './study.mjs'

export const workspace = [
  // LY07
  study({
    id: 't59a',
    component: 'grid',
    topic: 'layout',
    trigger: 'drag',
    goal: 'organize',
    where: 'Editor diagram|Diagram editor',
    title: 'Alat berpindah dari dok ke kanvas|Dock to Workspace',
    task: 'Seret bentuk ke panel sebelah atau tekan untuk memindahkannya.|Drag the shape to the other pane or press it to move.',
    benefit:
      'Pusat objek yang stabil memperjelas tujuan pelepasan.|A stable center shows where the object lands.',
    risk: 'Jangan mewajibkan seret pada bidang sempit.|Keep dragging optional in narrow panes.',
    alternative: 'Sediakan tombol pindah dua arah.|Provide a two-way move button.',
    result:
      'Bentuk berpindah induk dan fokus tetap pada tombol yang sama.|The shape changes parent while focus stays on the same button.',
    aliases: 'gsap flip reparent drag drop dock',
    make: (t) => ({
      html: `<main><div><section>${t('Dok', 'Dock')}<button id="go" aria-label="${t('Pindahkan bentuk', 'Move shape')}"><svg width="36" viewBox="0 0 40 40" aria-hidden="true"><path d="m20 1 18 19-18 19L2 20Z" fill="white"/></svg></button></section><section>${t('Kanvas', 'Canvas')}</section></div><p role="status">${t('Bentuk di dok', 'Shape in dock')}</p></main>`,
      css: `main div{display:grid;grid-template-columns:2fr 3fr;gap:.75rem;margin-bottom:1rem}section{display:grid;grid-template-rows:2rem 1fr;justify-items:center;align-items:center;background:white;min-height:11rem;border:1px dashed var(--ink);padding:.5rem;border-radius:.8rem}section+section{background:radial-gradient(var(--line) 1px,white 1px) 0 0/14px 14px}button{padding:.6rem;touch-action:none;background:var(--ink);cursor:grab;color:white}button:active{cursor:grabbing}`,
      engine: 'gsap',
      plugins: ['Flip'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
gsap.registerPlugin(Flip)
const zones=all("section")
function move(target){
 const before=Flip.getState(go)
 target.append(go)
 gsap.set(go,{x:0,y:0})
 go.focus({preventScroll:true})
 statusLine.textContent=target===zones[0]?"${t('Bentuk di dok', 'Shape in dock')}":"${t('Bentuk di kanvas', 'Shape on canvas')}"
 if(!reduce.matches)Flip.from(before,{duration:.3,ease:"power2.out"})
}
let origin,dragged=false
go.onpointerdown=e=>{
 if(e.button!==0)return
 go.setPointerCapture(e.pointerId)
 origin=e
 dragged=false
}
go.onpointermove=e=>{
 if(!origin)return
 const x=e.clientX-origin.clientX,y=e.clientY-origin.clientY
 if(Math.hypot(x,y)>5)dragged=true
 if(dragged)gsap.set(go,{x,y})
}
go.onpointerup=e=>{
 origin=null
 if(!dragged)return
 const target=zones.find(section=>{
  const r=section.getBoundingClientRect()
  return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
 })
 move(target||go.parentElement)
}
go.onpointercancel=()=>{origin=null;move(go.parentElement)}
go.onclick=e=>{if(!e.detail||!dragged)move(zones.find(zone=>!zone.contains(go)))}
reduce.onchange=()=>Flip.killFlipsOf(go)`,
    }),
  }),
  // LY08
  study({
    id: 't60a',
    component: 'card',
    topic: 'layout',
    trigger: 'press',
    goal: 'explore',
    where: 'Galeri bertingkat|Nested gallery',
    title: 'Ubah skala kartu bertingkat|Nested Card Rescale',
    task: 'Perbesar kartu dan amati gambar di dalamnya.|Enlarge the card and track its image.',
    benefit:
      'Koreksi ukuran anak mencegah skala induk terhitung dua kali.|Correcting child transforms prevents double scaling.',
    risk: 'Foto dapat terdistorsi jika rasio berubah tanpa pemotongan.|Aspect ratio changes can distort uncropped photos.',
    alternative:
      'Gunakan perubahan ukuran langsung dengan object-fit.|Resize directly using object-fit.',
    result:
      'Kartu melebar dan gambar tetap mengikuti bidang potongnya.|The card widens while the photo stays in its crop.',
    aliases: 'nested flip parent child resize',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-pressed="false">${t('Perbesar', 'Enlarge')}</button><article><img src="valley.webp" alt="${t('Danau', 'Lake')}"><b>01 · ${t('Lembah', 'Valley')}</b></article></main>`,
      css: `main{min-height:18rem;align-content:start}#go{justify-self:start}article{width:60%;padding:.65rem;background:white;border:1px solid var(--line);border-radius:var(--radius)}article.wide{width:100%}img{width:100%;aspect-ratio:2;object-fit:cover;border-radius:.45rem;margin-bottom:.5rem}.wide img{aspect-ratio:2.5}b{overflow-wrap:anywhere}`,
      engine: 'gsap',
      plugins: ['Flip'],
      assets: ['valley.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
gsap.registerPlugin(Flip)
const card=one("article")
go.onclick=()=>{
 const before=Flip.getState([card,one("img")])
 const wide=card.classList.toggle("wide")
 go.setAttribute("aria-pressed",String(wide))
 if(!reduce.matches)Flip.from(before,{nested:true,duration:.55,ease:"power2.inOut"})
}
reduce.onchange=()=>Flip.killFlipsOf([card,one("img")])`,
    }),
  }),
  // LY09
  study({
    id: 't62a',
    component: 'navigation',
    topic: 'layout',
    trigger: 'press',
    goal: 'organize',
    where: 'Editor kanvas|Canvas editor',
    title: 'Bilah alat berubah arah|Axis-Switch Toolbar',
    task: 'Ubah susunan alat lalu pilih kuas atau pena.|Switch orientation then select a tool.',
    benefit:
      'Gerak berurutan membantu pengguna menemukan alat lama di tata letak baru.|Ordered motion helps people relocate a familiar tool.',
    risk: 'Jangan membalik urutan fokus saat orientasi berubah.|Keep focus order stable when switching axes.',
    alternative: 'Tata alat dengan flex-wrap.|Allow the toolbar to wrap.',
    result:
      'Alat tetap dalam urutan pena, kuas dan garis dengan pilihan sebelumnya.|Tools stay in pen, brush and line order with their selection intact.',
    aliases: 'gsap flip toolbar axis horizontal vertical',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-pressed="false">${t('Susun vertikal', 'Vertical layout')}</button><div><button aria-pressed="true">${t('Pena', 'Pen')}</button><button aria-pressed="false">${t('Kuas', 'Brush')}</button><button aria-pressed="false">${t('Garis', 'Line')}</button></div></main>`,
      css: `main{max-width:23rem;min-height:19rem;align-content:start}div{display:flex;align-items:flex-start;gap:.4rem;flex-wrap:wrap;background:white;padding:.5rem;min-height:12rem;border-radius:1rem;align-content:start}.column{flex-direction:column}div button{padding:.5rem .72rem;background:var(--line);color:var(--ink)}div [aria-pressed=true]{background:var(--second);color:var(--accent-hover);text-decoration:underline}`,
      engine: 'gsap',
      plugins: ['Flip'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
gsap.registerPlugin(Flip)
const tools=all("div button")
go.onclick=()=>{
 const before=Flip.getState(tools)
 const vertical=one("div").classList.toggle("column")
 go.setAttribute("aria-pressed",String(vertical))
 if(!reduce.matches)Flip.from(before,{duration:.42,stagger:.045,ease:"power1.inOut"})
}
tools.forEach(button=>button.onclick=()=>tools.forEach(other=>other.setAttribute("aria-pressed",String(other===button))))
reduce.onchange=()=>Flip.killFlipsOf(tools)`,
    }),
  }),
  // LY10
  study({
    id: 'g44a',
    component: 'grid',
    topic: 'layout',
    trigger: 'drag',
    goal: 'explore',
    where: 'Panel foto|Photo pane',
    title: 'Keterangan berpindah saat panel menyempit|Compact Preview Threshold',
    task: 'Ubah lebar panel sambil memperhatikan keterangan dan tombol.|Resize the panel and watch the caption and action.',
    benefit:
      'Kueri kontainer mengikuti ruang komponen di dalam halaman.|Container queries adapt to the space a component actually has.',
    risk: 'Ukuran layar saja tidak menjelaskan lebar panel.|Screen size alone cannot predict a pane width.',
    alternative: 'Tumpuk isi secara vertikal sebagai tata letak awal.|Start with stacked content.',
    result:
      'Di bawah 300 piksel keterangan turun ke bawah gambar dan tombol masih dapat digunakan.|Below 300 pixels the caption moves underneath the image and the action stays available.',
    aliases: 'responsive container query resize observer',
    make: (t) => ({
      html: `<main class="stack"><label for="width">${t('Lebar panel', 'Pane width')} · <output></output></label><input type="range" id="width" min="38" max="100" value="100"><section><article><img src="ridge.webp" alt="${t('Bukit', 'Ridge')}"><div><strong>${t('Senja', 'Dusk')}</strong><button id="go" aria-pressed="false">${t('Pilih', 'Select')}</button></div></article></section></main>`,
      css: `section{container-type:inline-size;min-width:min(100%,10rem)}article{display:grid;align-items:center;gap:.8rem;padding:.8rem;background:var(--paper) var(--texture) center/100% 100% no-repeat;border:1px solid var(--line);border-radius:var(--radius)}img{width:100%;aspect-ratio:1.6;object-fit:cover}strong{display:block;margin-bottom:.6rem}input{width:100%;margin:0}button[aria-pressed=true]{background:var(--accent);text-decoration:underline;color:white}@container(min-width:300px){article{grid-template-columns:1.25fr 1fr}}`,
      assets: ['ridge.webp'],
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const field=one("input"),pane=one("section")
field.oninput=()=>pane.style.width=field.value+"%"
new ResizeObserver(([entry])=>one("output").textContent=Math.round(entry.contentRect.width)+" px").observe(pane)
go.onclick=()=>go.setAttribute("aria-pressed",String(go.getAttribute("aria-pressed")!=="true"))`,
    }),
  }),
]
