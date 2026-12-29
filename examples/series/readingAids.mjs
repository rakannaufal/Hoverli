import { study } from './study.mjs'

export const readingAids = [
  // TX31
  study({
    id: 'd98a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'explain',
    where: 'Pembaca terjemahan|Translation reader',
    title: 'Sorotan pasangan frasa|Parallel Phrase Bridge',
    task: 'Pilih potongan kalimat di salah satu bahasa, lalu cari padanannya.|Pick a phrase in either language and find its counterpart.',
    benefit:
      'Penyandingan per frasa menjelaskan perbedaan urutan kata.|Phrase alignment exposes differences in word order.',
    risk: 'Terjemahan bebas tidak selalu punya padanan satu lawan satu.|Free translations may lack one-to-one matches.',
    alternative:
      'Pasangkan kalimat utuh saat batas frasa kurang jelas.|Pair entire sentences when phrase boundaries are ambiguous.',
    result:
      'Dua frasa bergaris bawah muncul bersamaan tanpa mengubah tata letak.|Two phrases gain matching underlines without moving either paragraph.',
    aliases: 'translation terjemahan bilingual highlight pasangan',
    make: () => ({
      html: `<main class="stack"><div class="panel" lang="id"><small>Bahasa Indonesia</small><p><button data-part="a">Setelah hujan,</button> <button data-part="b">kami</button> <button data-part="c">menyusuri sungai.</button></p></div><div class="panel" lang="en"><small>English</small><p><button data-part="b">We</button> <button data-part="c">walked along the river</button> <button data-part="a">after the rain.</button></p></div></main>`,
      css: `small{font:600 .82rem var(--display);letter-spacing:.05em;color:var(--ink)}p{margin-top:.65rem;line-height:1.8}button{font:650 1.24rem var(--display);padding:.12rem .48rem;color:inherit;background:transparent}button[aria-pressed=true]{background:var(--line);text-decoration:underline .12rem var(--ink);text-underline-offset:.22em}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const phrases=all("button")
function pair(id){
 for(const phrase of phrases){
  const selected=phrase.dataset.part===id
  phrase.setAttribute("aria-pressed",selected)
  phrase.getAnimations().forEach(a=>a.cancel())
  if(selected&&!reduce.matches)phrase.animate({backgroundColor:["#fff","#dbe4eb","#dbe4eb"]},{duration:360})
 }
}
phrases.forEach(phrase=>phrase.onclick=()=>pair(phrase.dataset.part))
pair("a")`,
    }),
  }),
  // TX32
  study({
    id: 'd71a',
    component: 'text',
    topic: 'type',
    trigger: 'focus',
    goal: 'explain',
    where: 'Daftar lampiran|Attachment list',
    title: 'Perluas nama berkas saat fokus|Truncated Filename Telescope',
    task: 'Gunakan Tab atau sentuh nama lampiran untuk membaca bagian tengah.|Tab to or tap an attachment to read its middle.',
    benefit:
      'Akhiran yang tetap terlihat membantu membedakan format berkas.|Keeping the extension visible distinguishes file formats.',
    risk: 'Pemotongan dapat menyembunyikan nomor versi yang penting.|Truncation can hide a critical version number.',
    alternative:
      'Izinkan pembungkusan permanen ketika membandingkan banyak versi.|Wrap all names when comparing multiple revisions.',
    result:
      'Bagian tengah terbuka di barisnya sendiri dan ekstensi tetap di kanan.|The middle opens on its own row while the extension stays on the right.',
    aliases: 'filename ellipsis focus nama file terpotong',
    make: (t) => ({
      html: `<main class="panel stack"><h1>${t('Lampiran', 'Attachments')}</h1><button><span>${t('Panduan', 'Handbook')}</span><span class="details">_${t('penyuntingan_edisi_September', 'editing_September_edition')}_v03</span><b>.pdf</b></button><button><span>${t('Laporan', 'Report')}</span><span class="details">_${t('riset_kuartal_keempat', 'research_fourth_quarter')}_v12</span><b>.csv</b></button></main>`,
      css: `button{display:grid;grid-template-columns:auto minmax(0,1fr) auto;text-align:left;align-items:start;background:var(--canvas);color:var(--ink);font-size:.94rem;padding:1rem .55rem;transition:background-color .2s}b{color:var(--ink)}.details{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}button[aria-expanded=true]{background:var(--canvas)}[aria-expanded=true] .details{white-space:normal;overflow-wrap:anywhere;grid-row:2;grid-column:1/-1;padding-top:.35em;animation:open .18s ease-out}b{grid-column:3}@keyframes open{from{opacity:.35;transform:translateY(-.25rem)}}`,
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
for(const item of all("button")){
 item.setAttribute("aria-expanded",false)
 item.onfocus=()=>item.setAttribute("aria-expanded",true)
 item.onblur=()=>item.setAttribute("aria-expanded",false)
 let wasOpen=false
 item.onpointerdown=()=>{wasOpen=item.getAttribute("aria-expanded")==="true"}
 item.onclick=event=>{
   const expanded=event.detail?wasOpen:item.getAttribute("aria-expanded")==="true"
   item.focus()
   item.setAttribute("aria-expanded",!expanded)
 }
 item.onkeydown=e=>{if(e.key==="Escape")item.setAttribute("aria-expanded",false)}
}`,
    }),
  }),
  // TX33
  study({
    id: 'd91a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'navigate',
    where: 'Bahan bacaan|Reading material',
    title: 'Penggaris baca per baris|Reading Ruler Handoff',
    task: 'Tekan panah atas dan bawah saat tombol mendapat fokus, atau pilih tombol arah.|Press Up or Down while a button is focused, or select a direction.',
    benefit:
      'Sorotan satu baris memudahkan kembali membaca setelah terputus.|A single highlighted line helps resume interrupted reading.',
    risk: 'Baris berubah saat lebar area baca berubah.|Line breaks change with the reading width.',
    alternative:
      'Tawarkan penanda paragraf untuk posisi yang perlu disimpan.|Use paragraph bookmarks for saved positions.',
    result:
      'Pita penanda mengikuti baris nyata tanpa memindahkan fokus tombol.|A marker follows actual line breaks without stealing button focus.',
    aliases: 'line guide reading ruler dyslexia sorot baris',
    make: (t) => ({
      html: `<main class="panel stack"><div class="stage"><i aria-hidden="true"></i><p>${t('Menjelang pagi, embun mengumpul di ujung daun. Satu tetes jatuh ke permukaan kolam. Lingkaran kecil melebar perlahan sampai menyentuh bayangan batang bambu di tepi air.', 'Just before dawn, dew gathers on the tips of leaves. One drop falls into the pond. A small circle slowly grows until it reaches the reflection of bamboo stems along the water’s edge.')}</p></div><div class="row"><button class="soft">${t('Naik', 'Up')}</button><button>${t('Turun', 'Down')}</button><output></output></div></main>`,
      css: `.stage{position:relative;isolation:isolate;font:500 1.2rem/1.7 var(--display)}i{position:absolute;z-index:-1;top:0;left:-.35rem;right:-.35rem;background:var(--line);border-inline-start:3px solid var(--ink);transition:transform .2s ease-out}button{padding:.5rem .7rem}output{font-variant-numeric:tabular-nums}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const stage = document.querySelector(".stage");
const paragraph=one("p"),rule=one("i"),buttons=all("button")
let lines=[],current=0
function move(step){
 current=Math.max(0,Math.min(lines.length-1,current+step))
 const line=lines[current]
 if(!line)return
 rule.style.height=line.height+"px"
 rule.style.transform="translateY("+(line.top-stage.getBoundingClientRect().top)+"px)"
 one("output").textContent=(current+1)+" / "+lines.length
}
function measure(){
 const range=document.createRange()
 range.selectNodeContents(paragraph)
 lines=Array.from(range.getClientRects())
 move(0)
}
buttons.forEach((button,index)=>{
 button.onclick=()=>move(index?1:-1)
 button.onkeydown=event=>{
  if(!["ArrowUp","ArrowDown"].includes(event.key))return
  event.preventDefault()
  move(event.key==="ArrowDown"?1:-1)
 }
})
measure()
new ResizeObserver(measure).observe(paragraph)`,
    }),
  }),
  // TX34
  study({
    id: 'd93a',
    component: 'text',
    topic: 'type',
    trigger: 'focus',
    goal: 'explain',
    where: 'Jurnal penelitian|Research journal',
    title: 'Jejak catatan kaki|Footnote Thread',
    task: 'Fokuskan atau sentuh angka rujukan untuk mengikuti garis ke catatan sumber.|Focus or tap a reference number to trace the note.',
    benefit:
      'Garis lokal menjaga hubungan antara kutipan dan penjelasannya.|A local connector relates a quotation to its explanation.',
    risk: 'Banyak garis bersamaan dapat menutupi naskah.|Multiple connectors may cover the prose.',
    alternative: 'Gunakan daftar catatan bernomor setelah teks.|Place numbered notes after the passage.',
    result:
      'Satu jalur mengarah ke catatan terkait dan menyesuaikan saat baris membungkus.|A single path points to the matching note and adjusts as text wraps.',
    aliases: 'citation catatan kaki footnote connector svg',
    make: (t) => ({
      html: `<main class="panel"><h1>${t('Catatan pasang surut', 'Tide notes')}</h1><div class="stage"><p>${t('Batas air hari ini', 'Today’s waterline')} <button aria-label="${t('Catatan 1', 'Note 1')}" aria-controls="a" aria-describedby="a">1</button> ${t('diukur sejak terbit bulan.', 'was measured from moonrise.')} <button aria-label="${t('Catatan 2', 'Note 2')}" aria-controls="b" aria-describedby="b">2</button></p><svg aria-hidden="true"><path pathLength="1"/></svg><aside id="a">1 · ${t('Garis pada tiang dermaga.', 'Mark on the pier post.')}</aside><aside id="b">2 · ${t('Pengamatan pukul 18.40.', 'Observed at 18:40.')}</aside></div></main>`,
      css: `.stage{position:relative;padding-right:1.25rem;font:500 1.12rem/1.75 var(--display)}button{min-width:44px;border-radius:50%;color:var(--ink);background:var(--canvas);font:bold 1rem var(--display)}aside{font: .92rem/1.5 var(--display);padding:.65rem;margin-top:.6rem;border-right:3px solid transparent}aside.active{border-color:var(--blue);background:var(--canvas)}svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}path{fill:none;stroke:var(--blue);stroke-width:1.8;stroke-dasharray:1;stroke-linecap:round}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const stage = document.querySelector(".stage");
let anchor=one("button")
function connect(button){
 const changed=button!==anchor
 anchor=button
 const target=document.getElementById(button.getAttribute("aria-controls"))
 all("aside").forEach(note=>note.classList.toggle("active",note===target))
 const base=stage.getBoundingClientRect(),a=button.getBoundingClientRect(),b=target.getBoundingClientRect()
 const x=a.left+a.width/2-base.left,y=a.bottom-base.top,edge=base.width-5
 const path=one("path")
 path.setAttribute("d","M"+x+" "+y+" q0 4 5 4 H"+edge+" V"+(b.top+b.height/2-base.top)+" H"+(b.right-base.left))
 path.getAnimations().forEach(a=>a.cancel())
 if(changed&&!reduce.matches)path.animate({strokeDashoffset:[1,0]},{duration:350})
}
for(const button of all("button"))button.onfocus=button.onclick=()=>connect(button)
connect(anchor)
new ResizeObserver(()=>connect(anchor)).observe(stage)`,
    }),
  }),
  // TX35
  study({
    id: 'd84a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'compare',
    where: 'Panduan refaktor|Refactoring guide',
    title: 'Ikuti token saat kode diubah|Code Token Move',
    task: 'Ubah urutan properti dan ikuti nama yang sama saat kode berpindah.|Reorder properties and track each name as the code changes.',
    benefit:
      'Identitas token memperjelas bagian yang dipindah tanpa mengganti nilainya.|Token identity reveals moves without value changes.',
    risk: 'Warna saja tidak menjelaskan perubahan isi kepada setiap pembaca.|Color alone cannot explain edits to every reader.',
    alternative:
      'Sediakan perbandingan dua versi yang bisa dibaca berurutan.|Offer a sequential two-version comparison.',
    result:
      'Nama dan nilainya berpindah bersama. Salinan teks mengikuti urutan baru.|Names and values move together. Copied text follows the new order.',
    aliases: 'code diff token reorder refactor properti pindah',
    make: (t) => ({
      html: `<main class="stack"><pre><code>const port = {
<span>  zone: "WIB"</span><span>  id: 42</span><span>  name: "Banda"</span>};</code></pre><div class="row"><button id="go">${t('Urutkan properti', 'Sort properties')}</button><span role="status"></span></div></main>`,
      css: `pre{background:var(--canvas) var(--texture) center/100% 100% no-repeat;padding:1.1rem;color:var(--ink);border:1px solid var(--line);border-radius:var(--radius);font:clamp(.88rem,3vw,1.1rem)/2 var(--display);white-space:pre-wrap;margin:0}code{font-family:inherit}code span{display:block;color:var(--accent-hover)}code span[data-key=id]{font-weight:700}code span[data-key=name]{text-decoration:underline}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const fields=all("code span")
fields.forEach(el=>el.dataset.key=el.textContent.trim().split(":")[0])
const tail=one("code").lastChild
let sorted=false
function render(animate){
 const order=sorted?fields.slice().sort((a,b)=>a.dataset.key.localeCompare(b.dataset.key)):fields
 fields.forEach(el=>el.getAnimations().forEach(a=>a.cancel()))
 const start=new Map(fields.map(el=>[el,el.getBoundingClientRect().top]))
 order.forEach((el,i)=>{
  el.textContent=el.textContent.replace(/,?\\s*$/,"")+(i<order.length-1?",":"")+"\\n"
  tail.before(el)
 })
 if(animate&&!reduce.matches)order.forEach(el=>{
  const dy=start.get(el)-el.getBoundingClientRect().top
  el.animate({transform:["translateY("+dy+"px)","translateY(0)"]},{duration:430,easing:"ease-out"})
 })
 go.textContent=sorted?"${t('Urutan awal', 'Original order')}":"${t('Urutkan properti', 'Sort properties')}"
 statusLine.textContent=order.map(n=>n.dataset.key).join(" · ")
}
go.onclick=()=>{sorted=!sorted;render(true)}
render(false)`,
    }),
  }),
]
