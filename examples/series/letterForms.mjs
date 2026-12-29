import { study } from './study.mjs'

export const letterForms = [
  // TX11
  study({
    id: 'd18a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'feedback',
    where: 'Perubahan suhu|Temperature change',
    title: 'Digit melewati nol|Signed Odometer',
    task: 'Tukar suhu minus dan plus sambil mengikuti tanda di kiri.|Switch between negative and positive temperatures and follow the sign.',
    benefit:
      'Memisahkan tanda menjaga arti suhu saat digit bergulir.|A separate sign keeps the reading unambiguous as digits roll.',
    risk: 'Gerak panjang dapat menyulitkan pembacaan angka tepat.|Long rolls make exact values difficult to read.',
    alternative: 'Pakai angka tetap dengan awalan tanda.|Use a static signed value.',
    result:
      'Digit melewati nol dan tanda minus menghilang ketika nilai menjadi positif.|The dial passes zero and loses its minus sign on the positive side.',
    aliases: 'odometer counter negative number rolling',
    make: (t) => ({
      html: `<main class="panel stack"><p>${t('Suhu simulasi', 'Simulated temperature')}</p><div class="stage" aria-hidden="true"><span>−</span><b>3</b> °C</div><output>−3 °C</output><button id="go">${t('Ubah suhu', 'Change temperature')}</button></main>`,
      css: `main{max-width:21rem;text-align:center}.stage{font:600 clamp(2.5rem,13vw,4rem)/1 var(--display);overflow:hidden}span,b{display:inline-block;min-width:1ch}output{font-variant-numeric:tabular-nums}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const format=new Intl.NumberFormat(document.documentElement.lang,{signDisplay:"exceptZero"})
let current=-3,target=-3,version=0
function show(value,dir){
 for(const part of format.formatToParts(value)){
   if(part.type==="integer")one("b").textContent=part.value
   else one("span").textContent=part.value
 }
 if(!value)one("span").textContent=""
 if(!reduce.matches)one("b").animate([{translate:"0 "+dir*95+"%"},{translate:"0 0"}],{duration:125,easing:"ease-out"})
}
go.onclick=async()=>{
 const turn=++version
 target=target<0?4:-3
 while(current!==target&&turn===version){
  const direction=Math.sign(target-current)
  current=reduce.matches?target:current+direction
  show(current,direction)
  if(current!==target)await wait(140)
 }
 if(turn===version)one("output").textContent=format.format(current)+" °C"
}`,
    }),
  }),
  // TX12
  study({
    id: 'd29a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'explore',
    where: 'Permainan kata|Word puzzle',
    title: 'Huruf kembar saling bertukar posisi|Anagram Letter Mapping',
    task: 'Susun MATA menjadi TAMA dan perhatikan kedua A.|Rearrange MATA to TAMA and track both As.',
    benefit:
      'Nomor kemunculan membedakan huruf yang sama.|An occurrence number distinguishes repeated characters.',
    risk: 'Mencari huruf berdasarkan teks saja dapat memilih simpul sama dua kali.|Matching text alone can reuse one node twice.',
    alternative: 'Perlihatkan hasil kata utuh sebagai teks.|Show the completed word as text.',
    result:
      'Setiap huruf berpindah tepat satu kali sesuai urutan kemunculannya.|Every letter maps to one destination based on occurrence order.',
    aliases: 'anagram gsap flip letters shuffle',
    make: (t) => ({
      html: `<main class="stack"><div aria-hidden="true" class="stage"><b>M</b><b>A</b><b>T</b><b>A</b></div><output>MATA</output><button id="go">${t('Tukar susunan', 'Rearrange')}</button></main>`,
      css: `main{text-align:center}div{display:flex;justify-content:center;gap:.45rem}b{display:grid;place-items:center;width:20%;max-width:5rem;aspect-ratio:1;font:650 clamp(1.8rem,9vw,3rem) var(--display);background:var(--canvas);border-radius:.65rem}b:nth-child(even){background:var(--line)}button{justify-self:center}`,
      engine: 'gsap',
      plugins: ['Flip'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
gsap.registerPlugin(Flip)
function keyed(letters){
 const counts=new Map()
 return letters.map(letter=>{
   const n=(counts.get(letter)||0)+1
   counts.set(letter,n)
   return letter+n
 })
}
const letters=all("b")
const lookup=new Map(keyed(letters.map(node=>node.textContent)).map((key,i)=>[key,letters[i]]))
go.onclick=()=>{
 const before=Flip.getState(letters)
 const word=one("output").textContent==="MATA"?"TAMA":"MATA"
 stage.append(...keyed([...word]).map(key=>lookup.get(key)))
 one("output").textContent=word
 if(!reduce.matches)Flip.from(before,{duration:.62,ease:"power2.inOut"})
}
reduce.onchange=()=>Flip.killFlipsOf(letters)`,
    }),
  }),
  // TX13
  study({
    id: 'd30a',
    component: 'text',
    topic: 'type',
    trigger: 'press',
    goal: 'compare',
    where: 'Pratinjau jenis huruf|Typeface preview',
    title: 'Lengkung f menyatu dengan i|Ligature Join',
    task: 'Bandingkan bentuk terpisah dengan ligatur fi.|Compare two separate glyphs with a joined fi.',
    benefit:
      'Pratinjau menyoroti sambungan tanpa menggeser baris di sekelilingnya.|A fixed specimen highlights the join without moving adjacent text.',
    risk: 'Ligatur simulasi belum tentu tersedia di setiap font.|The simulated ligature may be absent in a real font.',
    alternative:
      'Bandingkan ligatur bawaan font melalui font-variant-ligatures.|Use the font’s own font-variant-ligatures settings.',
    result:
      'Palang f memanjang, titik i menyatu dengan lengkung dan bidang tidak berubah lebar.|The crossbar lengthens and the dot joins the curve in the same footprint.',
    aliases: 'ligature font fi typography',
    make: (t) => ({
      html: `<main class="panel stack"><svg viewBox="0 0 260 180" role="img" aria-label="${t('Huruf f dan i', 'Letters f and i')}"><path d="M96 155V55Q96 21 132 31M70 155H121"/><path class="cross" d="M69 76H118"/><path class="stem" d="M162 76V155M140 155H184"/><circle cx="162" cy="32" r="10"/></svg><button id="go" aria-pressed="false">${t('Ligatur fi', 'fi ligature')}</button></main>`,
      css: `main{max-width:20rem}svg{width:100%;stroke:var(--ink);stroke-width:12;fill:none}circle{fill:var(--ink);stroke:none}.cross,.stem,circle{transition:transform .44s}.cross{transform-origin:69px 76px}.joined .cross{transform:scaleX(1.48)}.joined .stem{transform:translateX(-22px)}.joined circle{transform:translateX(-27px)}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
go.onclick=()=>go.setAttribute("aria-pressed",String(one("svg").classList.toggle("joined")))`,
    }),
  }),
  // TX14
  study({
    id: 'd15a',
    component: 'text',
    topic: 'type',
    trigger: 'view',
    goal: 'explain',
    where: 'Pembuka terminal|Terminal intro',
    title: 'Ketik karakter gabungan secara utuh|Grapheme Typewriter',
    task: 'Perhatikan aksen pada kata Café saat tulisan muncul.|Watch the accent in Café as the word appears.',
    benefit:
      'Segmentasi grafem menjaga karakter gabungan tetap utuh.|Grapheme segmentation preserves combined characters.',
    risk: 'Memotong berdasarkan unit kode dapat memisahkan aksen dari huruf.|Slicing code units can separate accents from letters.',
    alternative:
      'Tampilkan kalimat penuh bila segmentasi tidak didukung.|Use the complete sentence if segmentation is unavailable.',
    result:
      'Aksen dan e muncul bersamaan. Seluruh hasil juga tersedia sejak awal untuk pembaca layar.|The e and accent appear together. Assistive technology has the full result from the start.',
    aliases:
      'typewriter ketik mesin segmenter unicode tulisan seperti diketik huruf muncul satu per satu letters appear like typing typed text animasi teks mengetik typing animation',
    make: (t) => ({
      html: `<main class="stack"><section><small>LOCAL / 01</small><p aria-label="${t('Café siap.', 'Café ready.')}" role="img"><span aria-hidden="true">${t('Café siap.', 'Café ready.')}</span></p></section><button id="go">${t('Ketik ulang', 'Type again')}</button></main>`,
      css: `section{background:var(--canvas) var(--texture) center/100% 100% no-repeat;color:var(--ink);padding:1.25rem;border-radius:1rem}p{font-size:clamp(1.3rem,5vw,2rem);margin:1rem 0;min-height:1.5em}span:after{content:"";display:inline-block;height:1em;width:.5em;background:currentColor;vertical-align:middle;margin-left:.18em}button{justify-self:start}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const target=one("span")
const phrase=target.textContent.normalize("NFD")
let turn=0
setupPlayback(async()=>{
 const id=++turn
 if(!Intl.Segmenter||reduce.matches){target.textContent=phrase;return}
 const parts=new Intl.Segmenter(document.documentElement.lang,{granularity:"grapheme"})
 target.textContent=""
 for(const {segment} of parts.segment(phrase)){
   if(id!==turn)return
   if(reduce.matches){target.textContent=phrase;return}
   target.textContent+=segment
   await wait(94)
 }
})`,
    }),
  }),
]
