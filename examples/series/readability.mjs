import { indicator } from './indicators.mjs'
import { study } from './study.mjs'

export const readability = [
  // TX04
  study({
    id: 'd35a',
    component: 'text',
    topic: 'type',
    trigger: 'drag',
    goal: 'explain',
    where: 'Transkrip kelas|Lesson transcript',
    title: 'Sorotan kata dalam transkrip|Transcript Word Tracker',
    task: 'Geser waktu maju lalu mundur tanpa audio.|Seek forward then back on this silent timeline.',
    benefit: 'Cap waktu membantu menemukan kata tertentu.|Word timestamps help readers find a phrase.',
    risk: 'Panjang kata tidak menentukan durasi ucapan.|Word length cannot predict spoken duration.',
    alternative:
      'Tandai per kalimat jika waktu per kata tidak tersedia.|Highlight whole sentences when word timing is unavailable.',
    result:
      'Hanya kata pada waktu terbaru yang bergaris bawah.|Only the word at the current timestamp is underlined.',
    aliases: 'karaoke highlight word sinkronisasi teks audio',
    make: (t) => ({
      html: `<main class="panel stack"><p class="muted">${t('Transkrip · Tanpa audio', 'Transcript · No audio')}</p><p class="stage"><span>${t('Cahaya', 'Light')}</span> <span>${t('pagi', 'slowly')}</span> <span>${t('menyentuh', 'touches')}</span> <span>${t('permukaan', 'the')}</span> <span>${t('danau.', 'lake.')}</span></p><label for="time">${t('Posisi', 'Position')} · <output>0.0 s</output></label><input id="time" type="range" min="0" max="6" step=".1" value="0"></main>`,
      css: `.stage{font:500 clamp(1.55rem,6vw,2.2rem)/1.6 var(--display)}.stage [aria-current]{background:var(--line);border-bottom:3px solid var(--ink)}input{width:100%;margin:0}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const marks=[0,.7,1.9,3.1,4.5]
const field=one("input"),words=all(".stage span")
function seek(){
 const seconds=field.valueAsNumber
 const index=marks.findLastIndex(time=>time<=seconds)
 words.forEach((word,i)=>{
  if(i===index)word.setAttribute("aria-current","true")
  else word.removeAttribute("aria-current")
 })
 const label=seconds.toFixed(1)+" s"
 one("output").textContent=label
 field.setAttribute("aria-valuetext",label+" · "+words[index].textContent)
}
field.oninput=seek
seek()`,
      access: t(
        'Gunakan panah, Home atau End pada garis waktu. Kata aktif tersedia di nilai penggeser.',
        'Use arrows, Home or End. The current word is included in the slider value.',
      ),
    }),
  }),
  // LY04
  study({
    id: 'g100a',
    component: 'card',
    topic: 'layout',
    trigger: 'press',
    goal: 'explore',
    where: 'Kartu agenda|Agenda card',
    title: 'Rincian agenda terbuka di tempat|In-Place Card Expansion',
    task: 'Buka sesi pagi lalu tutup dari dalam rincian.|Open the morning session and close it from inside.',
    benefit:
      'Pengukuran isi menjaga sesi lain tetap di bawah rincian.|Measuring the content keeps the next session below the details.',
    risk: 'Tinggi tetap bisa memotong teks panjang.|Fixed heights can clip long text.',
    alternative:
      'Gunakan elemen details untuk buka tutup langsung.|Use native details for instant disclosure.',
    result:
      'Sesi berikutnya bergeser sesuai tinggi isi. Fokus kembali ke tombol sesi.|The next session follows the actual height. Focus returns to the session button.',
    aliases: 'motion expand card height auto kartu buka tutup accordion',
    make: (t) => ({
      html: `<main class="stack"><section><button id="go" aria-expanded="false" aria-controls="more">09.00 · ${t('Lokakarya cetak', 'Print workshop')}</button><div id="more" hidden><article><p>${t('Bawa satu sketsa. Kita akan mengubahnya menjadi cetakan dua warna di ruang B.', 'Bring a sketch. We will turn it into a two-color print in room B.')}</p><button class="soft">${t('Tutup rincian', 'Close details')}</button></article></div></section><strong>11.00 · ${t('Istirahat', 'Coffee break')}</strong></main>`,
      css: `section,strong{background:white;border-radius:.8rem}strong,article{display:block;padding:1rem}#go{width:100%;text-align:left}#more{overflow:clip}#go[aria-expanded=true]{background:var(--ink);color:white}`,
      engine: 'motion',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const details=one("#more")
let animation,turn=0
async function reveal(open){
 const ticket=++turn
 const from=details.getBoundingClientRect().height
 animation?.stop()
 go.setAttribute("aria-expanded",String(open))
 details.hidden=false
 details.inert=!open
 const to=open?one("article").getBoundingClientRect().height:0
 if(!reduce.matches){
   animation=Motion.animate(details,{height:[from+"px",to+"px"]},{duration:.32,ease:"easeOut"})
   await animation
 }
 if(ticket===turn){
   details.hidden=!open
   details.style.height=""
 }
}
go.onclick=()=>reveal(go.getAttribute("aria-expanded")!=="true")
one("article button").onclick=()=>{go.focus();reveal(false)}
reduce.onchange=()=>reveal(go.getAttribute("aria-expanded")==="true")`,
    }),
  }),
  // LD05
  study({
    id: 'c04a',
    component: 'progress',
    topic: 'loading',
    trigger: 'view',
    goal: 'feedback',
    where: 'Unduhan arsip|Archive download',
    title: 'Dari menunggu ke ukuran terukur|Orbit to Measured Arc',
    task: 'Perhatikan kapan ukuran muncul. Ubah gaya untuk membandingkan indikator.|Notice when the size appears. Switch styles to compare indicators.',
    benefit:
      'Busur tanpa nilai menyampaikan ketidakpastian sebelum ukuran total tersedia.|An unnumbered arc shows uncertainty until a total exists.',
    risk: 'Persentase buatan membuat waktu tunggu sulit diperkirakan.|Invented percentages misrepresent remaining work.',
    alternative:
      'Tulis status menunggu lalu jumlah byte setelah diketahui.|Use a waiting label followed by bytes once known.',
    result:
      'Progres simulasi berubah menjadi 1, 3, 5, 7 dan 8 MiB dari 8 MiB. Gerak dekoratif berhenti.|The simulation reports 1, 3, 5, 7 and 8 MiB out of 8 MiB. Decorative movement stops.',
    aliases:
      'loading dots three dots jam pasir hourglass equalizer wave tiles spinner scanline menunggu memuat persentase',
    make: (t) => ({ ...indicator(t, 'measure') }),
  }),
  // FX01
  study({
    id: 'b49a',
    component: 'image',
    topic: 'effects',
    trigger: 'view',
    goal: 'explore',
    where: 'Pembuka galeri seni|Art gallery intro',
    title: 'Foto terbuka oleh genangan tinta|Ink Pool Photo Reveal',
    task: 'Ikuti tiga bercak yang melebar sambil membaca keterangan di bawahnya.|Follow three expanding pools and read the caption below.',
    benefit:
      'Kontur yang menyatu memberi pembuka galeri ritme organik.|Joining contours give an exhibition opener an organic rhythm.',
    risk: 'Masker gagal bisa menutupi seluruh karya.|A failed mask could hide the artwork.',
    alternative:
      'Pastikan gambar utuh terlihat tanpa masker.|Keep the full image visible without mask support.',
    result:
      'Bercak menyatu menampilkan gambar utuh. Keterangan selalu terlihat.|Pools join to reveal the entire image. The caption remains visible.',
    aliases: 'tinta menyebar liquid ink reveal svg mask image',
    make: (t) => ({
      html: `<main><figure><img src="valley.webp" alt="${t('Danau di antara perbukitan', 'Lake among rolling hills')}"><figcaption>01 · ${t('Lembah biru', 'Blue valley')}</figcaption></figure><svg width="0" height="0" aria-hidden="true"><defs><filter id="edge"><feTurbulence baseFrequency="8" numOctaves="2" seed="7" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale=".06"/></filter><mask id="pool" maskContentUnits="objectBoundingBox"><g fill="white" filter="url(#edge)"><circle cx=".2" cy=".35" r="1"/><circle cx=".68" cy=".75" r="1"/><circle cx=".85" cy=".25" r="1"/></g></mask></defs></svg><button id="go">${t('Buka ulang', 'Reveal again')}</button></main>`,
      css: `figure{margin:0}img{width:100%;aspect-ratio:1.8;object-fit:cover;border-radius:.4rem}.ink{mask:url(#pool)}figcaption{font:650 1.25rem var(--display);margin:1rem 0}circle{transform-box:fill-box;transform-origin:center}`,
      assets: ['valley.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const image=one("img")
let effects=[]
setupPlayback(async()=>{
 effects.forEach(effect=>effect.cancel())
 if(reduce.matches||!CSS.supports("mask","url(#pool)"))return
 image.classList.add("ink")
 effects=all("circle").map((node,i)=>node.animate([{transform:"scale(.001)"},{transform:"scale(1)"}],{duration:1250,delay:i*120,easing:"ease-in-out",fill:"backwards"}))
 const active=effects
 await Promise.allSettled(active.map(a=>a.finished))
 if(active===effects)image.classList.remove("ink")
})
reduce.onchange=()=>effects.forEach(effect=>effect.cancel())`,
    }),
  }),
]
