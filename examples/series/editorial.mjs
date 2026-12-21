import { study } from './study.mjs'

export const editorial = [
  // TX26
  study({
    id: 'd40a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'explore',
    where: 'Judul dokumenter|Documentary title',
    title: 'Pemandangan bergerak di dalam judul|Footage Inside Type',
    task: 'Jalankan adegan perahu yang terlihat di dalam huruf.|Play the boat scene inside the lettering.',
    benefit:
      'Masker teks menyisakan area judul sebagai bidang bergerak.|Text clipping confines motion to the title.',
    risk: 'Huruf tipis menyisakan sedikit ruang untuk mengenali bentuk.|Thin letters leave little room to recognize the scene.',
    alternative:
      'Tampilkan judul berwarna solid dengan keterangan adegan.|Use a solid title with a scene caption.',
    result:
      'Perahu melintas dalam 24 bingkai lokal dan berhenti pada gambar akhir.|The boat crosses 24 local frames and stops on the final image.',
    aliases: 'video mask text clip footage filmstrip',
    make: (t) => ({
      html: `<main class="stack"><h1>${t('LAUT', 'SEA')}</h1><p>${t('Perahu layar saat senja', 'Sailboat at sunset')}</p><button id="go">${t('Putar adegan', 'Play scene')}</button></main>`,
      css: `main{text-align:center;container-type:inline-size}h1{font:800 31cqw/.94 var(--display);letter-spacing:-.04em;margin:0;color:var(--ink)}button{justify-self:center}@supports(background-clip:text){h1{background:var(--ink) url("shore.webp") center 100%/100% 2400% no-repeat;background-clip:text;color:transparent;-webkit-text-stroke:1px var(--ink)}}@media(forced-colors:active){h1{color:CanvasText;background:none}}`,
      assets: ['shore.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const title=one("h1")
go.onclick=()=>{
 title.getAnimations().forEach(a=>a.cancel())
 if(!reduce.matches)title.animate([{backgroundPositionY:"0%"},{backgroundPositionY:"100%"}],{duration:1950,easing:"steps(23,end)"})
}`,
    }),
  }),
  // TX27
  study({
    id: 'd92a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'compare',
    where: 'Tinjauan naskah|Copy review',
    title: 'Kata lama dan baru berdampingan|Revision Word Diff',
    task: 'Buka usulan revisi kalimat lalu sembunyikan.|Show and hide the proposed edit.',
    benefit:
      'Mempertahankan kata lama membantu editor memahami konteks perubahan.|Keeping the previous word helps reviewers understand the edit.',
    risk: 'Warna merah dan hijau saja tidak menjelaskan mana yang dihapus.|Red and green alone cannot identify the removed word.',
    alternative: 'Gunakan elemen del dan ins disertai ringkasan.|Use del and ins with a change summary.',
    result:
      'Kata lama dicoret, kata pengganti bergaris bawah dan kalimat lain tetap utuh.|The old word is struck out, the replacement underlined and surrounding words remain intact.',
    aliases: 'diff revision inline redline text',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Taman', 'The park')} <span>${t('dibuka', 'opens')}</span> <ins hidden>${t('ditutup', 'closes')}</ins> ${t('pukul enam.', 'at six.')}</p><button id="go" aria-pressed="false">${t('Perlihatkan revisi', 'Show revision')}</button><small role="status">${t('Versi awal', 'Original')}</small></main>`,
      css: `p{font:500 1.65rem/1.6 var(--display)}del{color:var(--ink);background:var(--canvas)}ins{color:var(--ink);background:var(--line);display:inline-block}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const updated=one("ins")
let original=one("span")
go.onclick=()=>{
 const reviewing=updated.hidden
 const prior=document.createElement(reviewing?"del":"span")
 prior.textContent=original.textContent
 original.replaceWith(prior)
 original=prior
 updated.hidden=!reviewing
 go.setAttribute("aria-pressed",String(reviewing))
 statusLine.textContent=reviewing?"${t('Dibuka diganti ditutup.', 'Opens replaced with closes.')}":"${t('Versi awal', 'Original')}"
 if(reviewing&&!reduce.matches)updated.animate([{translate:"0 .4em",opacity:.2},{translate:"0 0",opacity:1}],{duration:300})
}`,
    }),
  }),
  // TX28
  study({
    id: 'd78a',
    component: 'text',
    topic: 'type',
    trigger: 'input',
    goal: 'compare',
    where: 'Ringkasan statistik|Statistics summary',
    title: 'Pemisah angka berganti bahasa|Locale Digit Handoff',
    task: 'Ganti format angka Indonesia dan Inggris.|Switch between Indonesian and English number formats.',
    benefit:
      'Pemisah yang disorot membantu membedakan ribuan dan pecahan.|Highlighting separators distinguishes groups from decimals.',
    risk: 'Hindari mengurai kembali angka dari string tampilan.|Keep the underlying number separate from its display string.',
    alternative: 'Tampilkan format sesuai bahasa dokumen.|Use the document locale directly.',
    result:
      'Nilai tetap sama. Hanya posisi penggunaan titik dan koma yang bertukar.|The value stays constant. Periods and commas exchange roles.',
    aliases: 'Intl.NumberFormat angka locale decimal',
    make: (t) => ({
      html: `<main class="panel stack"><label for="language">${t('Format angka', 'Number format')}</label><select id="language"><option value="id-ID">Indonesia</option><option value="en-US">English (US)</option></select><output></output></main>`,
      css: `output{font:bold clamp(1.3rem,6vw,2.3rem) var(--display);letter-spacing:-.045em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}output span{display:inline-block}output .decimal,output .group{color:var(--ink);background:var(--canvas)}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const locale=one("select"),amount=1234567.89
const output=one("output")
function format(){
 const parts=new Intl.NumberFormat(locale.value).formatToParts(amount)
 output.lang=locale.value
 parts.forEach((part,i)=>{
  const token=output.children[i]||document.createElement("span")
  const changed=token.textContent&&token.textContent!==part.value
  token.textContent=part.value
  token.className=part.type
  if(!token.parentNode)output.append(token)
  if(changed&&!reduce.matches)token.animate([{translate:"0 -.42em"},{translate:"0 0"}],{duration:380})
 })
}
locale.onchange=format
format()`,
    }),
  }),
  // TX29
  study({
    id: 't50a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'explain',
    where: 'Pratinjau editorial|Editorial preview',
    title: 'Baris dihitung ulang setelah lebar berubah|Line Wrap Replay',
    task: 'Persempit kolom, lalu lebarkan kembali.|Narrow the column and widen it again.',
    benefit:
      'Mengukur ulang baris mencegah jeda lama diterapkan ke teks yang sudah membungkus ulang.|Recomputing lines keeps the stagger aligned after a reflow.',
    risk: 'Pecahan lama yang menumpuk dapat merusak urutan baca.|Stacking split wrappers can break reading order.',
    alternative:
      'Kembalikan teks asli saat pengukuran tidak diperlukan.|Restore the original text when measurement is unnecessary.',
    result:
      'Animasi dimulai ulang per baris sesuai lebar baru tanpa duplikasi teks.|The new line grouping animates once without duplicating text.',
    aliases: 'splittext autosplit gsap line wrapping',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-pressed="false">${t('Kolom sempit', 'Narrow column')}</button><article><h1>${t('Di ujung jalan ini, laut dan kota berbagi cakrawala.', 'At the end of this road, the city and the sea share a skyline.')}</h1></article></main>`,
      css: `main{min-height:18rem;align-content:start}h1{font:650 clamp(1.45rem,5vw,2rem)/1.25 var(--display);overflow-wrap:anywhere}article.narrow{width:65%}button{justify-self:start}`,
      engine: 'gsap',
      plugins: ['SplitText'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
gsap.registerPlugin(SplitText)
let split
function update(){
 split?.revert()
 if(reduce.matches)return
 split=SplitText.create("h1",{type:"lines",autoSplit:true,aria:"auto",onSplit:self=>gsap.from(self.lines,{y:14,opacity:.25,duration:.4,stagger:.066})})
}
go.onclick=()=>{
 const narrow=one("article").classList.toggle("narrow")
 go.setAttribute("aria-pressed",String(narrow))
 update()
}
reduce.onchange=()=>split?.revert()
window.onpagehide=()=>split?.revert()`,
    }),
  }),
  // TX30
  study({
    id: 'a38a',
    component: 'text',
    topic: 'type',
    trigger: 'scroll',
    goal: 'explain',
    where: 'Esai panjang|Long-form essay',
    title: 'Warna paragraf mengikuti bacaan|Paragraph Reading Fill',
    task: 'Gulir perlahan melewati paragraf dan balik arah.|Scroll past the paragraph and reverse.',
    benefit:
      'Perubahan warna menunjukkan bagian yang telah dilewati.|The color boundary tracks reading progress.',
    risk: 'Kontras harus tetap cukup sebelum teks dilewati.|Unread text must remain legible before the fill reaches it.',
    alternative:
      'Tampilkan seluruh paragraf dengan warna kontras tunggal.|Use a single high-contrast color throughout.',
    result:
      'Batas warna maju dan mundur mengikuti posisi paragraf.|The color boundary moves in both directions with the paragraph.',
    aliases: 'gsap text fill scrolltrigger reading paragraph',
    make: (t) => ({
      html: `<main><h1>${t('Di tepian', 'At the edge')}</h1><p>${t('Jembatan itu mengikuti lekuk sungai. Di pagi hari, bayangan pepohonan memanjang sampai ke anak tangga terakhir. Air tenang memantulkan warna langit. Di seberang, perahu pertama mulai bergerak.', 'The bridge follows the river bend. In the morning, shadows reach the last step. Calm water reflects the sky. On the opposite bank, the first boat begins to move.')}</p><footer>${t('Akhir catatan', 'End of note')}</footer></main>`,
      css: `body{display:block}h1{padding-top:14svh}p{margin-block:28svh 60svh;font:650 clamp(1.6rem,5vw,2.35rem)/1.48 var(--display);color:var(--ink)}@supports(background-clip:text){@media(prefers-reduced-motion:no-preference){p{background:linear-gradient(var(--ink) 0 var(--read,0%),var(--ink) var(--read,0%));background-clip:text;color:transparent}}}@media(forced-colors:active){p{color:CanvasText;background:none}}`,
      engine: 'gsap',
      plugins: ['ScrollTrigger'],
      js: `const one = selector => document.querySelector(selector);
gsap.registerPlugin(ScrollTrigger)
const paragraph=one("p")
const scroll=ScrollTrigger.create({trigger:paragraph,start:"top center",end:"bottom center",onUpdate:self=>paragraph.style.setProperty("--read",self.progress*100+"%")})
window.onpagehide=()=>scroll.kill()`,
    }),
  }),
]
