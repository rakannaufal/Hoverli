import { study } from './study.mjs'

export const panes = [
  // LY11
  study({
    id: 'g23a',
    component: 'panel',
    topic: 'layout',
    trigger: 'press',
    goal: 'compare',
    where: 'Editor dan hasil|Editor and preview',
    title: 'Dua panel bertukar posisi|Twin Pane Swap',
    task: 'Gulir isi panel secara terpisah lalu tukar sisinya.|Scroll each pane separately, then swap sides.',
    benefit:
      'Menjaga posisi baca memudahkan membandingkan bagian terkait.|Remembered scroll positions keep related passages in view.',
    risk: 'Mengganti isi panel tanpa menyimpan posisi memaksa pembaca mencari ulang.|Replacing pane contents can lose the reader’s place.',
    alternative:
      'Pindahkan elemen yang ada dan pulihkan posisi gulir.|Move existing nodes and restore their scroll positions.',
    result:
      'Editor dan hasil berganti sisi dengan posisi masing-masing tetap.|The editor and preview trade sides with both scroll positions intact.',
    aliases: 'swap panes editor preview scroll preserve',
    make: (t) => ({
      html: `<main class="stack"><button id="go">${t('Tukar sisi', 'Swap sides')}</button><div class="stage"><section tabindex="0" aria-label="${t('Editor', 'Editor')}"><b>Editor</b><p>font-size: 24px</p><p>color: navy</p><p>padding: 20px</p><p>border: solid</p></section><section tabindex="0" aria-label="${t('Hasil', 'Preview')}"><b>${t('Hasil', 'Preview')}</b><p>${t('Judul', 'Title')}</p><p>${t('Biru', 'Blue')}</p><p>${t('Ruang', 'Space')}</p><p>${t('Batas', 'Border')}</p></section></div></main>`,
      css: `.stage{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem}section{background:white;border-radius:.6rem;overflow:auto;height:11rem;overflow-wrap:anywhere;padding:.75rem}section p{margin:2rem 0;font-size:.95rem}section[aria-label=Editor]{font-family:monospace;color:#18408e}b{position:sticky;top:0;background:white;display:block}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
go.onclick=()=>{
 const panes=all("section")
 const state=panes.map(el=>({x:el.offsetLeft,scroll:el.scrollTop}))
 stage.prepend(panes[1])
 panes.forEach((el,i)=>{
  el.scrollTop=state[i].scroll
  el.getAnimations().forEach(a=>a.cancel())
  if(!reduce.matches)el.animate([{translate:state[i].x-el.offsetLeft+"px 0"},{translate:"0 0"}],{duration:430,easing:"ease-in-out"})
 })
}`,
    }),
  }),
  // LY12
  study({
    id: 'g22a',
    component: 'panel',
    topic: 'layout',
    trigger: 'press',
    goal: 'compare',
    where: 'Tinjauan revisi|Revision review',
    title: 'Kolom perbandingan di antara revisi|Compare Third Pane',
    task: 'Buka perbandingan untuk membaca perbedaan kedua versi.|Open the comparison to inspect the change between versions.',
    benefit:
      'Menyisipkan selisih di tengah menjaga kedua sumber tetap terlihat.|Placing the change in the middle keeps both sources in view.',
    risk: 'Tiga kolom sempit dapat memotong isi.|Three narrow columns can truncate details.',
    alternative:
      'Susun ketiga panel vertikal pada layar kecil.|Stack all three panes on narrow screens.',
    result:
      'Panel tengah menampilkan selisih 12 halaman antara dua versi.|The middle pane reports a 12-page difference between versions.',
    aliases: 'layout three panes compare panel',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-expanded="false" aria-controls="diff">${t('Bandingkan', 'Compare')}</button><div class="stage"><section>${t('Awal', 'Before')}<b>42</b></section><section id="diff" hidden>${t('Selisih', 'Change')}<b>+12</b></section><section>${t('Akhir', 'After')}<b>54</b></section></div><p>${t('Jumlah halaman', 'Page count')}</p></main>`,
      css: `.stage{display:grid;grid-template-columns:repeat(2,1fr);gap:.55rem}.open{grid-template-columns:repeat(3,1fr)}section{padding:1rem .6rem;background:white;border-radius:.7rem;text-align:center}b{display:block;font-size:1.9rem}#diff{background:#c3f2d8;color:#123e30}@media(max-width:375px){.stage{grid-template-columns:1fr}.stage section{display:flex;align-items:center;justify-content:space-between}}`,
      engine: 'motion',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
const diff=one("#diff")
const transitions=[]
function reset(){
 transitions.splice(0).forEach(control=>control.stop())
 all("section").forEach(panel=>{panel.style.transform="";panel.style.opacity=""})
}
go.onclick=()=>{
 const open=diff.hidden
 const panels=all("section")
 const before=panels.map(panel=>panel.getBoundingClientRect())
 reset()
 diff.hidden=!open
 stage.classList.toggle("open",open)
 go.setAttribute("aria-expanded",String(open))
 if(reduce.matches)return
 panels.forEach((panel,i)=>{
   if(panel.hidden)return
   const r=panel.getBoundingClientRect()
   const control=panel===diff
    ? Motion.animate(panel,{scale:[.84,1],opacity:[0,1]},{duration:.25})
    : Motion.animate(panel,{x:[before[i].left-r.left,0],y:[before[i].top-r.top,0]},{duration:.3})
   transitions.push(control)
 })
}
reduce.onchange=reset`,
    }),
  }),
  // LY13
  study({
    id: 'g28a',
    component: 'panel',
    topic: 'layout',
    trigger: 'drag',
    goal: 'organize',
    where: 'Ruang desain|Design workspace',
    title: 'Bayangan panel di tepi tujuan|Dock Edge Preview',
    task: 'Seret panel ke tepi kanan atau kiri. Tekan untuk pindah langsung.|Drag to either edge or press to change sides.',
    benefit:
      'Bayangan tujuan memperlihatkan hasil sebelum komitmen.|A destination outline previews placement before release.',
    risk: 'Jangan memindahkan panel permanen ketika hanya melintas.|Crossing the workspace should not commit a new position.',
    alternative: 'Sediakan aksi pindah sisi lewat keyboard.|Include a keyboard action to switch sides.',
    result:
      'Pelepasan di tengah membatalkan perpindahan. Tepi terdekat menerima panel.|Releasing in the middle cancels the move. An edge accepts the pane.',
    aliases: 'dock edge preview layout draggable panel',
    make: (t) => ({
      html: `<main class="stack"><div class="stage"><i></i><button id="go">${t('Panel alat', 'Tool pane')}</button></div><p role="status">${t('Kiri', 'Left')}</p></main>`,
      css: `.stage{display:grid;grid-template-columns:1fr .45fr 1fr;height:12rem;padding:.6rem;border-radius:.8rem;background:white;position:relative;overflow:hidden}button,i{grid-area:1/1;min-width:0;border-radius:.65rem;padding:.4rem}button{touch-action:none;user-select:none;cursor:grab;z-index:1;box-shadow:0 8px 14px #13263b24}i{border:2px dashed #164fc3;background:#e3f0ff;visibility:hidden}.over{visibility:visible}.right{grid-column:3}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
const statusLine = document.querySelector("[role=status]");
const hint=one("i")
let down,dragged=false
function zone(e){
 const r=stage.getBoundingClientRect()
 if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)return 0
 const x=(e.clientX-r.left)/r.width
 return x<.35?1:x>.65?2:0
}
function place(right){
 const before=go.getBoundingClientRect().left
 go.style.translate=""
 go.classList.toggle("right",right)
 statusLine.textContent=right?"${t('Kanan', 'Right')}":"${t('Kiri', 'Left')}"
 if(!reduce.matches)go.animate([{translate:before-go.getBoundingClientRect().left+"px"},{translate:"0px"}],{duration:230})
}
go.onpointerdown=e=>{go.setPointerCapture(e.pointerId);down=e.clientX;dragged=false}
go.onpointermove=e=>{
 if(down==null)return
 const delta=e.clientX-down
 if(Math.abs(delta)>5)dragged=true
 if(!dragged)return
 go.style.translate=delta+"px"
 hint.classList.toggle("over",!!zone(e))
 hint.classList.toggle("right",zone(e)===2)
}
function end(e){
 down=null
 hint.classList.remove("over")
 if(dragged)place(e.type==="pointercancel"||!zone(e)?go.classList.contains("right"):zone(e)===2)
}
go.onpointerup=go.onpointercancel=end
go.onclick=e=>{if(!e.detail||!dragged)place(!go.classList.contains("right"))}`,
    }),
  }),
  // LY14
  study({
    id: 'g29a',
    component: 'panel',
    topic: 'layout',
    trigger: 'press',
    goal: 'organize',
    where: 'Properti objek|Object properties',
    title: 'Panel mengingat lebar terakhir|Inspector Width Memory',
    task: 'Atur lebar, sembunyikan panel lalu buka kembali.|Set a width, hide the pane and reopen it.',
    benefit:
      'Mengingat preferensi lokal mengurangi penyesuaian berulang.|Remembering the preferred width avoids repeated resizing.',
    risk: 'Jangan membuka panel lebih lebar dari ruang yang tersedia.|Limit the pane to the available space.',
    alternative: 'Gunakan lebar standar yang fleksibel.|Use a responsive default width.',
    result:
      'Lebar pilihan dipulihkan hingga batas yang muat dalam ruang kerja.|The chosen width returns up to the workspace limit.',
    aliases: 'inspector remember width panel',
    make: (t) => ({
      html: `<main class="stack"><label for="size">${t('Lebar pilihan', 'Preferred width')} · <output>180 px</output></label><input type="range" id="size" min="114" max="344" value="180"><button id="go" aria-controls="pane" aria-expanded="true">${t('Panel properti', 'Properties')}</button><div class="stage"><div></div><aside id="pane">${t('Bentuk', 'Shape')}<br>24 × 24</aside></div></main>`,
      css: `.stage{min-height:9rem;display:flex;border-radius:.8rem;background:white;overflow:hidden}.stage div{align-self:center;width:2.5rem;height:2.5rem;border-radius:50%;background:#164cb2;margin-inline:auto}aside{background:#192e47;color:white;width:min(var(--w,180px),100% - 4rem);padding:.8rem;transition:width .27s;overflow-wrap:anywhere}input{width:100%;margin:0}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const field=one("input"),pane=one("aside")
let preferred=field.valueAsNumber
field.oninput=()=>{
 preferred=field.valueAsNumber
 one("output").textContent=preferred+" px"
 if(!pane.hidden)pane.style.setProperty("--w",preferred+"px")
}
go.onclick=()=>{
 pane.hidden=!pane.hidden
 go.setAttribute("aria-expanded",String(!pane.hidden))
 pane.style.setProperty("--w",preferred+"px")
}`,
    }),
  }),
]
