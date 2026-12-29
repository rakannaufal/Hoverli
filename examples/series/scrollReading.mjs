import { study } from './study.mjs'

const collection = [
  'M2 19L10 5l8 14ZM7.5 9.5l2.5 2 2.5-2M15 13l2-3 5 9h-4',
  'M2 8h12a3 3 0 1 0-3-3M3 12h16a2.5 2.5 0 1 0-2.5-2.5M5 16h9a3 3 0 1 1-3 3',
  'M12 2c-1 3-7 9-7 13a7 7 0 0 0 14 0c0-4-6-10-7-13ZM8.5 15a3.5 3.5 0 0 0 3.5 3.5',
  'M12 2c1 8-8 9-7 14a7.3 7.3 0 0 0 14-2c0-2-1-4-2-5l-2 3q1-6-3-10ZM12 15q-5 5 0 6 5-1 0-6Z',
  'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  'M2 18q8-14 20 0M3 12Q9 4 16 10M5 6l.1 0M20 7l.1 0M10 15h.1',
  'M2 15l4-9 8-2 7 6 1 6-7 4H7ZM2 15l8-2 4-9M10 13l5 7',
  'M7 18h11a4 4 0 0 0 0-8 6 6 0 0 0-12 0 4 4 0 0 0 1 8Z',
]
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
      html: `<main><h1>${t('Seri koleksi', 'Collection series')}</h1><ol>${t(
        ['Tanah', 'Angin', 'Air', 'Api', 'Langit', 'Pasir', 'Batu', 'Awan'],
        ['Earth', 'Wind', 'Water', 'Fire', 'Sky', 'Sand', 'Stone', 'Cloud'],
      )
        .map(
          (name, i) =>
            `<li><svg aria-hidden="true" viewBox="0 0 24 24" width="28" height="28"><path d="${collection[i]}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>${name}<span>0${i + 1}</span></li>`,
        )
        .join('')}</ol></main>`,
      css: `body{display:block}main{max-width:25rem;border:1px solid var(--line);background:white;border-radius:var(--radius);overflow:clip;margin-block:8svh}
 h1{margin:0;padding:1.3rem 1.6rem;font-size:1.3rem;background:var(--second);color:var(--accent)}
 ol{margin:0;padding:0}li{display:flex;gap:1rem;align-items:center;min-height:22svh;border-top:1px solid var(--line);padding:1rem 1.6rem;font:700 1.4rem var(--display)}svg{color:var(--accent)}span{margin-left:auto;font-size:1.1rem;color:var(--muted)}`,
      engine: 'gsap',
      plugins: ['ScrollTrigger'],
      js: `gsap.registerPlugin(ScrollTrigger)
const media=gsap.matchMedia()
media.add("(prefers-reduced-motion:no-preference)",()=>{
 const triggers=ScrollTrigger.batch("li",{start:"top 96%",once:true,interval:.09,batchMax:3,onEnter:batch=>{
   gsap.from(batch,{x:-18,duration:.42,stagger:.09,ease:"power2.out",clearProps:"transform"})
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
      html: `<main><figure><svg viewBox="0 0 240 240" aria-hidden="true" fill="var(--contour-sky)" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"><rect x="43" y="180" width="154" height="17" rx="5"/><path d="M109 179V90H131V179ZM84 91L109 121V106L98 91ZM156 91L131 121V106L142 91Z" fill="white"/><path fill="var(--contour-blue)" d="M34 84L115 35Q120 32 125 35L206 84Q213 91 204 91H36Q27 91 34 84Z"/></svg><figcaption>01 / 03</figcaption></figure><section>01 · ${t('Letakkan alas.', 'Set the base.')}</section><section>02 · ${t('Pasang tiang di tengah.', 'Fit the center post.')}</section><section>03 · ${t('Pasang atap.', 'Add the roof.')}</section></main>`,
      css: `body{display:block}main{display:grid;grid-template-columns:46% 1fr;align-items:start;gap:0 7%;margin:auto}
 figure{margin:0;position:sticky;top:0;grid-row:1/4;height:100svh;display:grid;align-content:center;gap:.9rem;text-align:center;color:var(--accent);font-weight:750}
 svg{width:100%;max-height:55svh;margin:auto;aspect-ratio:1;background:var(--hover);border-radius:50%;border:5px solid white;outline:1px solid var(--line)}svg>*{transition:opacity .28s var(--ease-out)}
 section{font-weight:760;font-size:clamp(1.25rem,5vw,2rem);line-height:1.25;letter-spacing:-.035em;min-height:100svh;display:grid;align-items:center;overflow-wrap:anywhere}
 @media(prefers-reduced-motion:reduce){figure{position:static;height:auto}section{min-height:6rem}main{margin-block:1rem}}`,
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
      css: `body{display:block}main{background:white;border:1px solid var(--line);border-radius:var(--radius);overflow:clip;margin-block:7svh}
 header,section{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
 header{position:sticky;top:0;background:var(--second);color:var(--accent);font-size:clamp(1rem,4vw,1.35rem)}
 section{min-height:48svh;border-top:1px solid var(--line);transition:background-color .2s}main{margin-bottom:21svh}
 section.active{background:var(--hover)}p,b{padding:clamp(.75rem,4vw,1.4rem);margin:0;overflow-wrap:anywhere}
 p{font-weight:600;font-size:clamp(1rem,4vw,1.28rem);letter-spacing:-.02em;line-height:1.45}
 p+p,b+b{border-left:1px solid var(--line)}`,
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
      css: `body{display:block}main{width:min(92%,47rem)}figure{margin:0;color:var(--ink);font:650 7rem var(--display)}p{min-height:62svh;margin:0;padding-top:16svh;font-size:1.4rem}@media(min-width:600px){main{display:grid;grid-template-columns:40% 60%;align-items:start}}`,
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
      css: `body{display:block}section{font:650 clamp(1.4rem,6vw,2.5rem) var(--display);display:grid;align-items:center;min-height:78svh;padding:.8rem;border-bottom:1px solid var(--ink);transform-origin:left}`,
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
