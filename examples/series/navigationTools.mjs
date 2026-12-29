import { study } from './study.mjs'

export const navigationTools = [
  // NV06
  study({
    id: 'i46a',
    component: 'dialog',
    topic: 'navigation',
    trigger: 'press',
    goal: 'navigate',
    where: 'Pemilih tanggal|Date picker',
    title: 'Pemilih tanggal berpindah sisi|Anchored Popover Flip',
    task: 'Buka pemilih lalu ubah posisi tombolnya.|Open the picker and move its trigger.',
    benefit:
      'Mengukur tepi memberi ruang bagi panel tanpa kehilangan hubungan ke tombol.|Measuring available edges keeps the panel near its trigger.',
    risk: 'Jangan memotong aksi saat panel dekat batas bawah.|Keep actions visible near the bottom edge.',
    alternative:
      'Gunakan pemilih tanggal bawaan pada layar sangat pendek.|Use a native date field in a short viewport.',
    result:
      'Panel muncul di atas atau di bawah tombol sesuai ruang dan arah panah ikut berubah.|The pane switches sides with available space and the pointer follows.',
    aliases: 'popover flip anchor bounds placement date picker',
    make: (t) => ({
      html: `<main class="stack"><label for="offset">${t('Posisi tombol', 'Trigger position')}</label><input type="range" id="offset" value="18"><div class="stage"><button id="go" aria-expanded="false" aria-controls="picker">${t('Pilih tanggal', 'Select date')}</button><section id="picker" hidden><label>${t('Desember', 'December')}<select><option>14</option><option>15</option><option>16</option></select></label><button>${t('Pilih', 'Apply')}</button></section></div></main>`,
      css: `main{max-width:24rem}input{width:100%;margin:0}.stage{position:relative;height:21rem;background:var(--canvas);border-radius:.75rem}#go,section{position:absolute;left:50%;translate:-50% 0}#go{white-space:nowrap;max-width:98%}section{width:min(calc(100% - 1rem),14rem);display:flex;align-items:end;justify-content:space-between;gap:.6rem;padding:.8rem;border-radius:.5rem;background:white;box-shadow:0 6px 24px #10121424;transform-origin:50% 0;animation:enter .2s ease-out}section.up{transform-origin:50% 100%}section:before{content:"";position:absolute;left:48%;top:-6px;width:12px;height:12px;background:white;rotate:45deg}section.up:before{top:auto;bottom:-6px}select{display:block;background:var(--wash);color:inherit;width:100%;padding:.3rem}section button{padding:.48rem}@keyframes enter{from{transform:scale(.92)}}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
const slider=one("input"),picker=one("section")
function place(){
 const y=(stage.clientHeight-go.offsetHeight)*slider.valueAsNumber/100
 go.style.top=y+"px"
 if(picker.hidden)return
 const up=y+go.offsetHeight+picker.offsetHeight+11>stage.clientHeight
 picker.classList.toggle("up",up)
 picker.style.top=(up?y-picker.offsetHeight-10:y+go.offsetHeight+10)+"px"
}
function toggle(open){
 go.setAttribute("aria-expanded",String(open))
 picker.hidden=!open
 place()
}
slider.oninput=place
window.onresize=place
go.onclick=()=>toggle(picker.hidden)
one("section button").onclick=()=>{
 go.textContent=one("select").value+" ${t('Desember', 'December')}"
 toggle(false)
 go.focus()
}
document.onkeydown=e=>{if(e.key==="Escape"&&!picker.hidden){e.preventDefault();toggle(false);go.focus()}}
place()`,
    }),
  }),
  // NV07
  study({
    id: 'i65a',
    component: 'navigation',
    topic: 'navigation',
    trigger: 'press',
    goal: 'navigate',
    where: 'Editor dokumen|Document editor',
    title: 'Bilah alat melipat label tambahan|Collapsible Tool Labels',
    task: 'Ringkas bilah alat lalu coba dua aksi pemformatan.|Collapse the toolbar and try both formatting actions.',
    benefit:
      'Menjaga simbol utama memperkecil lebar kontrol tanpa memindahkan fungsinya.|Retaining the main symbol reduces width while preserving the action.',
    risk: 'Nama tombol harus tetap tersedia saat label hilang.|Keep button names available as labels collapse.',
    alternative: 'Sediakan pilihan untuk membuka label lengkap.|Provide a way to restore full labels.',
    result:
      'Huruf B dan I tetap terlihat. Nama lengkap tetap tersedia untuk teknologi bantu.|B and I remain visible. Full names stay available to assistive technology.',
    aliases: 'compact toolbar collapsible icon labels',
    make: (t) => ({
      html: `<main class="panel stack"><button id="go" aria-expanded="true" aria-controls="tools">${t('Label alat', 'Tool labels')}</button><div id="tools" class="row"><button aria-pressed="false" title="${t('Tebal', 'Bold')}"><b aria-hidden="true">B</b><span>${t('Tebal', 'Bold')}</span></button><button aria-pressed="false" title="${t('Miring', 'Italic')}"><i aria-hidden="true">I</i><span>${t('Miring', 'Italic')}</span></button></div><p>${t('Pagi di kebun', 'Morning in the garden')}</p></main>`,
      css: `#tools button{background:var(--canvas);color:var(--ink);display:flex;align-items:center;padding:.55rem;min-width:44px;justify-content:center}b,i{font:700 1.15rem var(--display)}i{font-style:italic}span{overflow:hidden;white-space:nowrap;max-width:7rem;margin-left:.5rem;transition:max-width .26s,margin .26s,opacity .15s}.compact span{max-width:0;margin-left:0;opacity:0}button[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--ink)}p{font-size:1.5rem}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
go.onclick=()=>go.setAttribute("aria-expanded",String(!one("#tools").classList.toggle("compact")))
all("#tools button").forEach((button,i)=>button.onclick=()=>{
 const on=button.getAttribute("aria-pressed")==="false"
 button.setAttribute("aria-pressed",String(on))
 one("p").style[i?"fontStyle":"fontWeight"]=on?(i?"italic":"bold"):"normal"
})`,
    }),
  }),
  // NV08
  study({
    id: 'i68a',
    component: 'panel',
    topic: 'navigation',
    trigger: 'press',
    goal: 'explore',
    where: 'Panduan API|API guide',
    title: 'Baris acuan saat kode diperluas|Code Fold With Line Anchor',
    task: 'Buka blok kode sambil mengamati posisi baris lima.|Unfold the snippet and track line five.',
    benefit:
      'Menahan koordinat baris membantu pembaca memeriksa konteks tambahan.|Anchoring a line keeps the current statement in view as context appears.',
    risk: 'Lompatan ke atas memutus alur membaca.|Jumping to the top interrupts reading.',
    alternative: 'Perlihatkan nomor baris yang konsisten.|Keep line numbers stable.',
    result:
      'Baris lima tetap di posisi yang sama walau empat baris awal ditambahkan.|Line five stays in position while four earlier lines appear.',
    aliases: 'code folding line anchor expand source api',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-expanded="false" aria-controls="extra">${t('Konteks kode', 'Code context')}</button><pre tabindex="0" aria-label="${t('Kode JavaScript', 'JavaScript code')}"><code><span id="extra" hidden>1 const rows = [
2   { id: 1 },
3   { id: 2 }
4 ]
</span><b>5 const ids = rows.map(
6   row =&gt; row.id
7 )</b></code></pre></main>`,
      css: `pre{font-family:var(--display);background:var(--second);color:var(--accent-hover);height:11rem;overflow:auto;overflow-anchor:none;margin:0;padding:1rem;border-radius:.7rem;line-height:1.9;font-size:.84rem;white-space:pre-wrap;overflow-wrap:anywhere}b{color:var(--accent)}code{font-family:inherit}code:after{content:"";display:block;height:9rem}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const pane=one("pre"),extra=one("span"),anchor=one("b")
go.onclick=()=>{
 const before=anchor.getBoundingClientRect().top
 extra.hidden=!extra.hidden
 go.setAttribute("aria-expanded",String(!extra.hidden))
 pane.scrollTop+=anchor.getBoundingClientRect().top-before
 if(!reduce.matches)anchor.animate([{background:"var(--ink)"},{background:"transparent"}],{duration:500})
}`,
    }),
  }),
  // NV09
  study({
    id: 'i56a',
    component: 'panel',
    topic: 'navigation',
    trigger: 'press',
    goal: 'explore',
    where: 'Riwayat pesanan|Order history',
    title: 'Rincian menyambung dari pesanan|Inline Details Bridge',
    task: 'Buka dan tutup rincian pesanan contoh.|Open and close a sample order.',
    benefit:
      'Menjaga nomor pesanan di tempat memberi konteks saat rincian dibaca.|A stable order reference connects the summary to its expanded detail.',
    risk: 'Mengganti judul dengan rincian membuat asal data sulit ditemukan.|Removing the heading loses the source of the details.',
    alternative: 'Gunakan pengungkapan bawaan details.|Use native details disclosure.',
    result:
      'Rincian terbuka di bawah nomor pesanan tanpa mengganti judul.|Details open below the unchanged reference.',
    aliases: 'order details disclosure inline expansion',
    make: (t) => ({
      html: `<main class="panel"><small>${t('Pesanan simulasi', 'Sample order')}</small><h1>ST-148</h1><button id="go" aria-controls="summary" aria-expanded="false">${t('Rincian cetak', 'Print details')}</button><div id="summary" inert><section><p>${t('Dua poster A3', 'Two A3 posters')}</p><p>${t('Kertas daur ulang · 210 g', 'Recycled paper · 210 g')}</p></section></div></main>`,
      css: `main{max-width:22rem}h1{font-size:1.5rem;margin-top:.4rem}button{width:100%}#summary{display:grid;grid-template-rows:0fr;transition:grid-template-rows .36s;background:var(--canvas);border-radius:0 0 .7rem .7rem}section{overflow:hidden;min-height:0}button[aria-expanded=true]{border-radius:.7rem .7rem 0 0}button[aria-expanded=true]+div{grid-template-rows:1fr}p{margin:1rem!important;padding-left:.8rem;border-left:3px solid var(--ink)}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
go.onclick=()=>{
 const info=one("#summary")
 info.inert=!info.inert
 go.setAttribute("aria-expanded",String(!info.inert))
}`,
    }),
  }),
  // NV10
  study({
    id: 'c66a',
    component: 'selector',
    topic: 'navigation',
    trigger: 'press',
    goal: 'compare',
    where: 'Pemilih periode|Period picker',
    title: 'Seleksi meluncur ke ukuran pilihan|Segmented Selection Glide',
    task: 'Beralih cepat antara hari dan bulan.|Switch quickly between day and month.',
    benefit:
      'Satu bidang yang bergerak memperjelas pilihan tunggal.|A single moving field reinforces exclusive selection.',
    risk: 'Antrean animasi lama bisa membuat indikator terlambat.|Queued motions can leave the indicator behind.',
    alternative: 'Pertahankan garis bawah pada pilihan terbaru.|Underline the latest choice.',
    result:
      'Bidang mengikuti posisi dan lebar pilihan akhir meski berubah cepat.|The plate matches the final choice’s position and width even after rapid changes.',
    aliases: 'segmented control spring motion selected pill',
    make: (t) => ({
      html: `<main class="panel stack"><div class="stage"><i></i><button aria-pressed="true">${t('Hari', 'Day')}</button><button aria-pressed="false">${t('Pekan', 'Week')}</button><button aria-pressed="false">${t('Bulan', 'Month')}</button></div><p>${t('Kunjungan simulasi', 'Sample visits')} · <output>18</output></p></main>`,
      css: `main{max-width:23rem;justify-items:center}.stage{display:flex;position:relative;background:var(--canvas);border-radius:2rem;flex-wrap:wrap;isolation:isolate}button{font-size:.88rem;background:transparent;color:var(--ink);padding:.5rem .68rem;border-radius:2rem}button[aria-pressed=true]{text-decoration:underline;text-underline-offset:.2rem}i{position:absolute;background:var(--line);top:0;left:0;z-index:-1;border-radius:2rem;height:100%}p{font-weight:700}`,
      engine: 'motion',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const stage = document.querySelector(".stage");
const plate=one("i"),choices=all("button")
let motion,selected=0
function update(instant){
 const target=choices[selected]
 motion?.stop()
 motion=Motion.animate(plate,{x:target.offsetLeft,y:target.offsetTop,width:target.offsetWidth,height:target.offsetHeight},instant||reduce.matches?{duration:0}:{type:"spring",stiffness:480,damping:30})
}
choices.forEach((button,i)=>button.onclick=()=>{
 selected=i
 choices.forEach((item,j)=>item.setAttribute("aria-pressed",String(i===j)))
 one("output").textContent=[18,124,506][i]
 update(false)
})
new ResizeObserver(()=>update(true)).observe(stage)
update(true)
reduce.onchange=()=>update(true)`,
    }),
  }),
]
