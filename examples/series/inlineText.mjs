import { study } from './study.mjs'

export const inlineText = [
  // TX36
  study({
    id: 'd51a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'compare',
    where: 'Analisis biaya|Cost analysis',
    title: 'Buka digit presisi|Precision Digit Unfold',
    task: 'Buka harga satuan secara rinci dan perhatikan posisi koma desimal.|Expand the unit price and watch the decimal point.',
    benefit:
      'Menjaga lebar tiap digit membantu memeriksa selisih kecil.|Reserving digit widths makes it easier to spot small differences.',
    risk: 'Menampilkan nol tambahan dapat memberi kesan presisi palsu.|Padding with zeros may imply unwarranted precision.',
    alternative:
      'Cantumkan hanya angka penting yang diberikan sumber.|Show only the significant figures supplied by the source.',
    result:
      'Empat digit tambahan muncul tanpa menggeser bagian bilangan bulat.|Four more digits appear without shifting the integer.',
    aliases: 'decimal places precision harga digit tambahan',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Biaya per permintaan', 'Cost per request')} · USD</p><output aria-live="polite"></output><button aria-expanded="false" id="go">${t('Tampilkan enam desimal', 'Show six decimals')}</button></main>`,
      css: `output{display:block;white-space:nowrap;justify-self:center;font:700 clamp(1.55rem,7vw,2.75rem)/1.4 var(--display);letter-spacing:-.035em;font-variant-numeric:tabular-nums}output span{display:inline-block;color:var(--blue);min-width:4ch;letter-spacing:0;clip-path:inset(0 100% 0 0);transition:clip-path .35s steps(4)}.open span{clip-path:inset(0)}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const format=digits=>new Intl.NumberFormat("${t('id-ID', 'en-US')}",{minimumFractionDigits:digits,maximumFractionDigits:digits}).formatToParts(0.023147).map(p=>p.value).join("")
const target=one("output")
let expanded=false
function show(){
 const value=format(expanded?6:2)
 const fraction=document.createElement("span")
 fraction.textContent=value.slice(4)
 target.replaceChildren(value.slice(0,4),fraction)
 target.classList.remove("open")
 if(expanded){
  void fraction.offsetWidth
  target.classList.add("open")
 }
 go.setAttribute("aria-expanded",expanded)
 go.textContent=expanded?"${t('Bulatkan dua desimal', 'Round to two decimals')}":"${t('Tampilkan enam desimal', 'Show six decimals')}"
}
go.onclick=()=>{expanded=!expanded;show()}
show()`,
    }),
  }),
  // TX37
  study({
    id: 'd97a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'explain',
    where: 'Kamus teknis|Technical glossary',
    title: 'Buka kepanjangan singkatan|Acronym Slot Expansion',
    task: 'Tekan WCAG untuk membaca arti singkatan di tengah kalimat.|Press WCAG to expand the acronym in context.',
    benefit:
      'Definisi tetap dekat dengan kalimat yang membutuhkannya.|The definition stays beside the sentence that needs it.',
    risk: 'Membuka terlalu banyak istilah membuat teks sulit diikuti.|Expanding many terms can break the reading flow.',
    alternative: 'Tulis kepanjangan pada penyebutan pertama.|Spell out the term on first use.',
    result:
      'Penjelasan terbuka tepat di bawah WCAG. Tutup lagi tanpa meninggalkan paragraf.|The expansion opens directly below WCAG. Close it without leaving the passage.',
    aliases: 'acronym disclosure expand inline singkatan',
    make: (t) => ({
      html: `<main class="panel"><div>${t('Periksa rasio kontras sesuai pedoman', 'Check contrast ratios using')} <details><summary>WCAG</summary><span lang="en">Web Content Accessibility Guidelines</span></details> ${t('sebelum memilih warna tautan.', 'before choosing a link color.')}</div></main>`,
      css: `main{font:500 1.36rem/1.75 var(--display)}details{display:inline-grid;max-width:100%;vertical-align:top;grid-template-columns:minmax(0,1fr);border-radius:.35rem;background:var(--canvas)}summary{color:var(--ink);font:700 1.05rem/44px var(--display);cursor:pointer;padding-inline:.65rem;min-height:44px}span{display:block;overflow-wrap:anywhere;padding:0 .65rem .65rem;font:1.02rem/1.5 var(--display)}details[open] span{animation:open .22s ease-out}@keyframes open{from{transform:translateY(-.3em);opacity:.35}}`,
    }),
  }),
  // TX38
  study({
    id: 'd09a',
    component: 'text',
    topic: 'type',
    trigger: 'input',
    goal: 'navigate',
    where: 'Cari di artikel|In-article search',
    title: 'Sorotan hasil pencarian|Search Match Relay',
    task: 'Cari kata di paragraf lalu telusuri semua kecocokannya.|Search the paragraph and step through each match.',
    benefit:
      'Sorotan aktif yang berbeda membuat pembaca tahu posisi pencarian.|A distinct active match tells the reader where they are.',
    risk: 'Sorotan latar bisa hilang dalam mode warna paksa.|Background marks may disappear in forced colors.',
    alternative:
      'Sertakan hitungan dan garis bawah pada kecocokan aktif.|Add a count and underline the active occurrence.',
    result:
      'Kecocokan lain tetap ditandai saat fokus hasil berpindah. Kueri kosong menghapus sorotan.|Other matches stay marked as the active result changes. An empty query clears the highlights.',
    aliases: 'in article search find in page highlight pencarian sorot',
    make: (t) => ({
      html: `<main class="panel stack"><label for="q">${t('Cari di teks', 'Find in text')}</label><input type="search" id="q" value="${t('laut', 'sea')}" maxlength="50"><p>${t('Di tepi laut kami mendengar burung laut. Ketika laut mulai tenang, perahu melintas ke timur.', 'By the sea we heard a seabird. When the sea grew calm, a boat crossed eastward.')}</p><div class="row"><button id="go">${t('Berikutnya', 'Next match')}</button><output></output></div></main>`,
      css: `p{font:500 1.3rem/1.65 var(--display);margin:0}mark{background:var(--line);color:var(--ink)}mark.active{color:white;background:var(--ink);text-decoration:underline}::highlight(found){color:var(--ink);background-color:var(--paper)}::highlight(current){color:white;background-color:var(--ink);text-decoration:underline}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const field=one("input"),body=one("p"),source=body.textContent
let current=0
function paint(){
 const needle=field.value.trim().toLowerCase()
 const starts=[]
 if(needle){
  const text=source.toLowerCase()
  for(let i=text.indexOf(needle);i>=0;i=text.indexOf(needle,i+needle.length))starts.push(i)
 }
 current=starts.length?current%starts.length:0
 if(CSS.highlights&&typeof Highlight!=="undefined"){
  const ranges=starts.map(i=>{
   const r=document.createRange()
   r.setStart(body.firstChild,i)
   r.setEnd(body.firstChild,i+needle.length)
   return r
  })
  CSS.highlights.set("found",new Highlight(...ranges))
  CSS.highlights.delete("current")
  if(ranges.length)CSS.highlights.set("current",new Highlight(ranges[current]))
 }else{
  body.replaceChildren()
  let pos=0
  starts.forEach((i,j)=>{
   const mark=document.createElement("mark")
   mark.classList.toggle("active",j===current)
   mark.textContent=source.slice(i,i+needle.length)
   body.append(source.slice(pos,i),mark)
   pos=i+needle.length
  })
  body.append(source.slice(pos))
 }
 go.disabled=!starts.length
 one("output").textContent=starts.length?(current+1)+" / "+starts.length:needle?"${t('Tidak ditemukan', 'No matches')}":""
}
field.oninput=()=>{current=0;paint()}
field.onkeydown=e=>{if(e.key==="Enter"&&!go.disabled)go.click()}
go.onclick=()=>{current++;paint()}
paint()`,
    }),
  }),
  // TX39
  study({
    id: 'd03b',
    component: 'text',
    topic: 'type',
    trigger: 'drag',
    goal: 'explore',
    where: 'Spesimen huruf|Typeface specimen',
    title: 'Lensa ketebalan huruf|Weight Axis Lens',
    task: 'Geser titik fokus melintasi kata dan bandingkan ketebalan huruf di dekatnya.|Slide the focal point across the word and compare neighboring weights.',
    benefit:
      'Kisi tetap mencegah huruf saling mendorong saat bobot berubah.|Fixed cells stop letters from pushing their neighbors as weight changes.',
    risk: 'Font sistem tertentu hanya menyediakan beberapa tingkat ketebalan.|Some system fonts expose only a few weights.',
    alternative:
      'Tampilkan dua bobot statis untuk perbandingan sederhana.|Show two static weights for a simpler comparison.',
    result:
      'Huruf terdekat menjadi paling tebal. Teks tetap satu kata bagi pembaca layar.|The nearest letter is heaviest. Screen readers get a single word.',
    aliases: 'font weight axis variable ketebalan huruf wght',
    make: (t) => ({
      html: `<main class="panel stack"><h1 aria-label="${t('SENJA', 'DUSKY')}"><span aria-hidden="true">${t('SENJA', 'DUSKY')}</span></h1><label for="point">${t('Pusat lensa', 'Lens center')}</label><input id="point" type="range" value="50"></main>`,
      css: `h1{margin:1.5rem 0 2rem;font:clamp(2rem,12vw,4.8rem)/1 var(--display)}span{display:grid;grid-template-columns:repeat(5,1fr);text-align:center}b{font-weight:var(--weight);transition:font-weight .12s}input{margin:0;width:100%}`,
      js: `const one = selector => document.querySelector(selector);
const field=one("input"),word=one("span")
const letters=Array.from(word.textContent.trim(),letter=>{
 const node=document.createElement("b")
 node.textContent=letter
 return node
})
word.replaceChildren(...letters)
function render(){
 const position=field.valueAsNumber/100*(letters.length-1)
 letters.forEach((letter,i)=>{
  const strength=Math.exp(-((i-position)**2)*.85)
  letter.style.setProperty("--weight",Math.round(200+600*strength))
 })
}
field.oninput=render
render()`,
    }),
  }),
  // TX40
  study({
    id: 'd82a',
    component: 'text',
    topic: 'type',
    trigger: 'drag',
    goal: 'explain',
    where: 'Pembaca kode ponsel|Mobile code reader',
    title: 'Penanda sambungan kode|Wrapped Code Continuation',
    task: 'Ubah lebar kolom untuk melihat kapan satu baris kode terbungkus.|Change the column width to see where one line of code wraps.',
    benefit:
      'Penanda di luar teks membedakan sambungan visual dari baris kode baru.|A gutter mark distinguishes a visual wrap from a new logical line.',
    risk: 'Penanda yang masuk ke teks akan ikut tersalin.|Markers inside the text can be copied accidentally.',
    alternative:
      'Sediakan satu blok kode polos dengan gulir horizontal.|Offer a plain horizontally scrollable code block.',
    result:
      'Kait muncul pada setiap sambungan baris. Kode yang disalin tetap satu baris.|A hook marks each continuation. Copied code stays a single line.',
    aliases: 'code wrap continuation indent gutter baris kode',
    make: (t) => ({
      html: `<main class="stack"><div class="stage"><i aria-hidden="true"></i><code>const colors = palette.filter(color =&gt; color.lightness &gt; 70).map(color =&gt; color.name)</code></div><label for="width">${t('Lebar kolom', 'Column width')}</label><input id="width" type="range" min="65" max="100" value="87"></main>`,
      css: `.stage{position:relative;width:87%;padding:1.1rem .8rem 1.1rem 2.25rem;background:var(--canvas) var(--texture) center/100% 100% no-repeat;color:var(--ink);border-radius:var(--field);outline:1px solid var(--line);overflow-wrap:anywhere;font: 1rem/1.8 var(--display)}code{font-family:inherit;white-space:pre-wrap}i{position:absolute;inset:0;pointer-events:none}b{width:.85rem;height:.6rem;position:absolute;left:.72rem;border:solid var(--line);border-width:0 0 2px 2px;border-bottom-left-radius:4px;animation:enter .16s ease-out}b:after{content:"";position:absolute;right:0;bottom:-4px;rotate:-45deg;width:.35rem;height:.35rem;border:solid var(--line);border-width:0 2px 2px 0}input{width:100%;margin:0}@keyframes enter{from{translate:-.2rem 0}}`,
      js: `const one = selector => document.querySelector(selector);
const stage = document.querySelector(".stage");
const field=one("input"),text=one("code"),gutter=one("i")
function mark(){
 const range=document.createRange()
 range.selectNodeContents(text)
 const top=stage.getBoundingClientRect().top
 const offsets=[...new Set(Array.from(range.getClientRects(),rect=>Math.round(rect.top-top)))]
 gutter.replaceChildren(...offsets.slice(1).map(y=>{
  const hook=document.createElement("b")
  hook.style.top=y+"px"
  return hook
 }))
}
field.oninput=()=>stage.style.width=field.value+"%"
new ResizeObserver(mark).observe(stage)
mark()`,
    }),
  }),
]
