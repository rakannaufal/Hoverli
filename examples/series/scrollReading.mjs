import { study } from './study.mjs'

export const scrollReading = [
  // SC06
  study({
    id: 'a60a',
    component: 'section',
    topic: 'scroll',
    trigger: 'scroll',
    goal: 'explore',
    where: 'Daftar koleksi|Collection list',
    title: 'Baris datang per kelompok|Batched Row Arrival',
    task: 'Gulir ke bawah dan perhatikan baris yang baru muncul.|Scroll down and watch the arriving rows.',
    benefit:
      'Mengelompokkan baris baru membuat layar besar tidak penuh gerak serentak.|Batching newly visible rows keeps wide screens readable.',
    risk: 'Jangan menyembunyikan isi bila skrip tidak dijalankan.|Keep content visible without scripts.',
    alternative: 'Tampilkan daftar langsung tanpa urutan gerak.|Show the full list at once.',
    result:
      'Baris baru masuk berurutan sekali. Urutan dokumen selalu tetap.|New rows enter once in sequence. The document order stays fixed.',
    aliases: 'scrolltrigger batch stagger rows gsap list',
    make: (t) => ({
      html: `<main><h1>${t('Seri koleksi', 'Collection series')}</h1><ol><li>${t('Tanah', 'Earth')}</li><li>${t('Angin', 'Wind')}</li><li>${t('Air', 'Water')}</li><li>${t('Api', 'Fire')}</li><li>${t('Langit', 'Sky')}</li><li>${t('Pasir', 'Sand')}</li><li>${t('Batu', 'Stone')}</li><li>${t('Awan', 'Cloud')}</li></ol></main>`,
      css: `body{display:block}ol{padding-left:1.8rem}li{min-height:29svh;background:white;border-radius:.8rem;padding:1rem;margin-bottom:.7rem;font:italic 1.8rem Georgia,serif}li:nth-child(even){background:#ffebbd}`,
      engine: 'gsap',
      plugins: ['ScrollTrigger'],
      js: `gsap.registerPlugin(ScrollTrigger)
const media=gsap.matchMedia()
media.add("(prefers-reduced-motion:no-preference)",()=>{
 const triggers=ScrollTrigger.batch("li",{start:"top 96%",once:true,interval:.09,batchMax:3,onEnter:batch=>{
   gsap.from(batch,{opacity:.4,x:-18,duration:.42,stagger:.09,clearProps:"opacity,transform"})
 }})
 return ()=>triggers.forEach(trigger=>trigger.kill())
})
window.onpagehide=()=>media.revert()`,
    }),
  }),
  // SC07
  study({
    id: 'a62a',
    component: 'image',
    topic: 'scroll',
    trigger: 'scroll',
    goal: 'explain',
    where: 'Panduan perakitan|Assembly manual',
    title: 'Petunjuk bergambar per langkah|Illustrated Step Index',
    task: 'Gulir melewati tiga langkah, lalu kembali ke langkah kedua.|Scroll through three steps and revisit step two.',
    benefit:
      'Mengganti diagram sesuai bab menjaga instruksi dekat gambar.|Switching the diagram by chapter pairs it with the current instructions.',
    risk: 'Pembacaan terbalik juga harus mengganti diagram.|Keep the diagram synchronized while reading backwards.',
    alternative:
      'Gunakan daftar langkah yang dapat dipahami tanpa gerak.|Keep each step understandable as text.',
    result:
      'Alas, tiang dan atap muncul sesuai tahap serta hilang saat kembali.|The base, post and roof appear at their step and recede on return.',
    aliases: 'scroll step illustration intersection observer active',
    make: (t) => ({
      html: `<main><figure><svg viewBox="0 0 240 180" aria-hidden="true"><rect x="39" y="144" width="162" height="15" fill="#21406e"/><rect x="110" y="60" width="20" height="84" fill="#846037"/><path fill="#bb5026" d="M23 64 120 8 217 64Z"/></svg><figcaption>01 / 03</figcaption></figure><section>01 · ${t('Letakkan alas.', 'Set the base.')}</section><section>02 · ${t('Pasang tiang di tengah.', 'Fit the center post.')}</section><section>03 · ${t('Pasang atap.', 'Add the roof.')}</section></main>`,
      css: `body{display:block}figure{background:white;margin:0;position:sticky;top:0;text-align:center;padding:.6rem;border-radius:1rem}svg{height:30svh;margin:auto}svg>*{transition:opacity .3s}section{font-size:1.3rem;text-align:center;height:74svh;padding-top:16svh}@media(prefers-reduced-motion:reduce){figure{position:static}}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const parts=all("svg>*"),steps=all("section")
function choose(){
 const index=reduce.matches?2:Math.max(0,steps.findLastIndex(step=>step.getBoundingClientRect().top<=innerHeight*.61))
 parts.forEach((part,i)=>part.style.opacity=i<=index?1:.09)
 one("figcaption").textContent="0"+(index+1)+" / 03"
}
const observer=new IntersectionObserver(choose,{rootMargin:"0px 0px -40% 0px"})
steps.forEach(step=>observer.observe(step))
let pending=false
window.addEventListener("scroll",()=>{
 if(pending)return
 pending=true
 requestAnimationFrame(()=>{choose();pending=false})
},{passive:true})
window.addEventListener("resize",choose)
reduce.onchange=choose
choose()`,
    }),
  }),
  // SC08
  study({
    id: 'a85a',
    component: 'navigation',
    topic: 'scroll',
    trigger: 'scroll',
    goal: 'compare',
    where: 'Dokumen dwibahasa|Bilingual document',
    title: 'Dua terjemahan bertemu per pasal|Parallel Translation Anchor',
    task: 'Gulir dokumen untuk mengikuti pasal yang sama dalam dua bahasa.|Scroll the document to follow the same article in two languages.',
    benefit:
      'Penyelarasan berdasarkan nomor pasal lebih akurat dari persentase tinggi halaman.|Article anchors stay aligned even when translations differ in length.',
    risk: 'Menyamakan persentase halaman dapat menyandingkan pasal berbeda.|Matching raw page percentages can pair different articles.',
    alternative:
      'Gunakan baris dua kolom dengan tinggi mengikuti teks terpanjang.|Pair sections in rows as tall as the longer translation.',
    result:
      'Judul bernomor selalu sejajar walaupun panjang paragraf berbeda.|Numbered headings remain aligned across paragraphs of unequal length.',
    aliases: 'parallel translation synced scroll article',
    make: () => ({
      html: `<main><header><b>Indonesia</b><b>English</b></header><section><p lang="id">01 · Ruang baca tersedia bagi semua pengunjung setiap sore.</p><p lang="en">01 · Everyone can use the reading room each afternoon.</p></section><section><p lang="id">02 · Buku dikembalikan ke meja petugas sebelum ruang tutup.</p><p lang="en">02 · Return books to the desk before closing.</p></section><section><p lang="id">03 · Jaga suasana tenang.</p><p lang="en">03 · Please keep noise to a minimum.</p></section></main>`,
      css: `body{display:block;background:#fffefa}header,section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}header{position:sticky;top:0;background:#fffefa;padding:1rem 0;border-bottom:2px solid}section{min-height:66svh;border-top:3px solid transparent;transition:border-color .15s}section.active{border-color:#1851c5;background:#f3f7fe}p{padding:.7rem .25rem;overflow-wrap:anywhere;font-family:Georgia,serif;line-height:1.6}`,
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
const sections=all("section")
function read(){
 const active=sections.findLast(section=>section.getBoundingClientRect().top<innerHeight*.43)||sections[0]
 sections.forEach(section=>section.classList.toggle("active",active===section))
}
window.addEventListener("scroll",read,{passive:true})
window.addEventListener("resize",read)
read()`,
    }),
  }),
  // SC09
  study({
    id: 't10a',
    component: 'section',
    topic: 'scroll',
    trigger: 'scroll',
    goal: 'explain',
    where: 'Cerita responsif|Responsive narrative',
    title: 'Elemen terlepas saat layar menyempit|Breakpoint Pin Release',
    task: 'Bandingkan gulir di layar lebar dan sempit.|Compare scrolling on wide and narrow screens.',
    benefit:
      'Penahanan di dua kolom memberi ruang agar isi dapat lewat di sampingnya.|Pinning in a two-column layout leaves room for the narrative.',
    risk: 'Sisa ruang penahan di layar kecil membuat jeda kosong panjang.|Abandoned pin spacing leaves gaps on phones.',
    alternative:
      'Susun gambar sebelum narasi di layar sempit.|Place the figure before the text on narrow screens.',
    result:
      'Pada lebar 600 piksel atau lebih, angka tetap di kiri. Di bawahnya angka kembali ke alur normal.|At 600 pixels or wider the number stays on the left. Below that it returns to normal flow.',
    aliases: 'pin gsap matchmedia revert responsive scrolltrigger',
    make: (t) => ({
      html: `<main><figure>01</figure><article><p>${t('Bab pertama dimulai dari pelabuhan.', 'Chapter one begins at the port.')}</p><p>${t('Jalur berbelok ke arah mercusuar.', 'The path turns toward the lighthouse.')}</p><p>${t('Di ujungnya ada pantai.', 'The beach lies at the end.')}</p></article></main>`,
      css: `body{display:block;background:#f7e7d7}main{width:min(92%,47rem)}figure{margin:0;color:#872f19;font:italic 7rem Georgia,serif}p{min-height:62svh;margin:0;padding-top:16svh;font-size:1.4rem}@media(min-width:600px){main{display:grid;grid-template-columns:40% 60%;align-items:start}}`,
      engine: 'gsap',
      plugins: ['ScrollTrigger'],
      js: `gsap.registerPlugin(ScrollTrigger)
const media=gsap.matchMedia()
media.add("(min-width:600px) and (prefers-reduced-motion:no-preference)",()=>{
 ScrollTrigger.create({trigger:"main",pin:"figure",pinSpacing:false,start:"top top",end:"bottom center",invalidateOnRefresh:true})
})
window.onpagehide=()=>media.revert()`,
    }),
  }),
  // SC10
  study({
    id: 't13a',
    component: 'section',
    topic: 'scroll',
    trigger: 'scroll',
    goal: 'navigate',
    where: 'Laporan tahunan|Annual report',
    title: 'Lompatan cepat antarbagian|Fast Chapter Skip',
    task: 'Bandingkan gulir lambat dan lompatan dengan Page Down.|Compare gradual scrolling with Page Down jumps.',
    benefit:
      'Mengakhiri transisi yang terlewat mencegah beberapa bab berebut perhatian.|Finishing skipped transitions avoids competing chapters.',
    risk: 'Isi yang sudah dilewati harus tetap bisa dibaca ketika kembali.|Completed chapters should still be readable when revisited.',
    alternative: 'Pertahankan semua judul dalam alur halaman.|Leave all headings in normal flow.',
    result:
      'Bab yang terlewat berakhir pada ukuran penuh sebelum bab berikut bergerak.|Skipped chapters settle at full size before the next one animates.',
    aliases: 'fastScrollEnd prevent overlaps gsap scroll',
    make: (t) => ({
      html: `<main><section>01 · ${t('Awal tahun', 'Year opening')}</section><section>02 · ${t('Pengembangan', 'Development')}</section><section>03 · ${t('Pengujian', 'Testing')}</section><section>04 · ${t('Penutup', 'Closing')}</section></main>`,
      css: `body{display:block}section{font:italic clamp(1.4rem,6vw,2.5rem) Georgia,serif;display:grid;align-items:center;min-height:78svh;padding:.8rem;border-bottom:1px solid #64829c;transform-origin:left}`,
      engine: 'gsap',
      plugins: ['ScrollTrigger'],
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
gsap.registerPlugin(ScrollTrigger)
const media=gsap.matchMedia()
media.add("(prefers-reduced-motion:no-preference)",()=>{
 all("section").forEach(section=>{
  gsap.from(section,{scale:.83,opacity:.78,duration:.84,ease:"power2.out",scrollTrigger:{trigger:section,start:"top 82%",end:"bottom 15%",fastScrollEnd:950,preventOverlaps:"report",toggleActions:"play complete complete complete"}})
 })
})
window.onpagehide=()=>media.revert()`,
    }),
  }),
]
