import { range } from './helpers.mjs'
import { guide, scrollScene, stepNames, track, art } from './recipes.mjs'
const root = `body{display:block}main{margin:0;width:100%}section{min-height:100svh;display:grid;align-content:center;padding:8%}h1{font-size:clamp(2rem,8vw,5rem)}`
const sections = (t, numbered = false) =>
  stepNames(t)
    .map(
      (name, i) =>
        `<section id="part${i}">${numbered ? `<p>${t('Bab', 'Chapter')} ${i + 1} / 3</p>` : ''}<h1>${name}</h1><p>${t('Jarak', 'Distance')} · ${[0, 7, 29][i]} km</p></section>`,
    )
    .join('')
const river = `section:nth-of-type(1){background:#dcecf9}section:nth-of-type(2){background:#145271;color:white}section:nth-of-type(3){background:#bee7da}`
export const scroll = [
  guide(
    'A02',
    'scroll',
    'navigate',
    'Daftar stok|Inventory list',
    'Gulir daftar dan amati judul kolom.|Scroll the list and watch its column headings.',
    'Label kolom tetap dekat dengan nilai stok saat tabel panjang.|Headers keep quantity labels near the values in long inventories.',
    'Hindari kepala terlalu tinggi pada layar pendek.|Avoid tall headers on short screens.',
    'Gunakan label per baris untuk tabel sempit.|Use row labels on narrow tables.',
    (t) => ({
      html: `<main><table><thead><tr><th>${t('Warna', 'Color')}</th><th>${t('Jumlah', 'Count')}</th></tr></thead><tbody>${range(24, (i) => `<tr><td><i style="background:hsl(${i * 15} 70% 52%)"></i>H${i * 15}°</td><td>${3 + i * 4}</td></tr>`)}</tbody></table></main>`,
      css: `table{width:100%;border-spacing:0;background:white;text-align:left}td,th{padding:1rem 1.5rem;border-bottom:1px solid #d2e4f8}th{background:#203b65;color:white;position:sticky;top:0}i{display:inline-block;width:18px;height:18px;border-radius:50%;margin-right:10px;vertical-align:middle}`,
    }),
  ),
  guide(
    'A03',
    'scroll',
    'explain',
    'Garis rute|Route line',
    'Gulir perlahan untuk menggambar lintasan.|Slowly scroll to draw a route.',
    'Pada peta perjalanan, panjang garis mewakili posisi dalam cerita.|On a travel map, path length represents progress through the story.',
    'Hindari jika posisi gulir tidak terkait jarak.|Avoid it when scroll position does not relate to distance.',
    'Berikan jarak sebagai teks di tiap tahap.|Provide the distances as text at each stage.',
    (t) => ({
      aliases: 'garis jalan saat scroll line draws as you scroll',
      html: `<main><div><h1>${t('Jalur pesisir', 'Coastal trail')}</h1>${track(t)}<p>0 km · 12 km</p></div></main>`,
      css: `body{background:#123249;color:#9ff4dc;display:block}main{height:230svh;margin:0 auto}main>div{position:sticky;top:0;height:100svh;display:grid;align-content:center}svg{max-height:55svh}`,
      ...scrollScene(
        `const path=document.querySelector("path"),len=path.getTotalLength()
    gsap.fromTo(path,{strokeDasharray:len,strokeDashoffset:len*.94},{strokeDashoffset:0,ease:"none",scrollTrigger:{trigger:"main",start:"top top",end:"bottom bottom",scrub:true}})`,
      ),
    }),
  ),
  guide(
    'A04',
    'scroll',
    'explain',
    'Grafik pengunjung|Visitor chart',
    'Gulir ke grafik, lalu kembali ke atas.|Scroll to the chart, then back to the top.',
    'Kemunculan satu kali per kunjungan bagian membantu membaca laporan secara berurutan.|A reveal on entering a section guides readers through a report.',
    'Jangan sembunyikan angka sampai efek selesai.|Do not hide values until the effect ends.',
    'Tampilkan semua batang dan nilainya langsung.|Show bars and values immediately.',
    (t) => ({
      html: `<main><section><h1>${t('Tujuh hari', 'Seven days')}</h1>${t('Gulir untuk melihat data ilustrasi', 'Scroll for illustrative data')}</section><section id="chart">${[14, 56, 32, 61, 37, 73, 49].map((n) => `<div>${n}<i style="height:${n * 0.8}vh"></i></div>`).join('')}</section></main>`,
      css:
        root +
        `#chart{display:flex;align-items:end;justify-content:space-between;gap:2%;background:white}#chart div{flex:1;text-align:center}i{display:block;background:#286ccf;border-radius:6px 6px 0 0;transform-origin:bottom}`,
      ...scrollScene(
        `gsap.from("i",{scaleY:0,stagger:.075,duration:.52,scrollTrigger:{trigger:"#chart",start:"top 65%",toggleActions:"play none none reverse"}})`,
      ),
    }),
  ),
  guide(
    'A05',
    'scroll',
    'explore',
    'Pegunungan berlapis|Layered mountains',
    'Gulir untuk memisahkan judul dari lereng.|Scroll to separate the heading from the hills.',
    'Kecepatan lapisan yang berbeda memberi kedalaman pada pembuka cerita perjalanan.|Different layer speeds create depth in a travel story opener.',
    'Hindari pada halaman yang menuntut ketelitian atau memicu pusing.|Avoid on precision tasks or for people sensitive to motion.',
    'Tampilkan satu gambar dan judul tetap.|Use a still image and static heading.',
    (t) => ({
      aliases:
        'parallax layers kedalaman lapisan scroll background latar belakang bergerak saat scroll background moves on scroll',
      assets: [art[0]],
      html: `<main><section><img alt="" src="valley.webp"><h1>${t('Lembah', 'Valley')}</h1><div></div></section></main>`,
      css: `body{display:block}main{margin:0;width:100%;height:220svh}section{height:100svh;position:sticky;top:0;isolation:isolate;overflow:hidden;display:grid;place-items:center}img{position:absolute;width:100%;height:120%;object-fit:cover;z-index:-2;bottom:0}h1{font:italic 14vw/1 Georgia,serif;color:white;text-shadow:0 3px 18px #11406399}section div{position:absolute;bottom:-65%;height:90%;width:165%;background:#10394d;border-radius:50% 90%;transform:rotate(-12deg)}`,
      ...scrollScene(
        `gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:"main",start:"top top",end:"bottom bottom",scrub:.3}}).to("img",{yPercent:14}).to("h1",{y:"-26vh"},0).to("section div",{y:"-50vh"},0)`,
      ),
    }),
  ),
  guide(
    'A06',
    'scroll',
    'explore',
    'Album tiga bab|Three chapters',
    'Gulir hingga bagian terdekat berhenti di tepi.|Scroll and let the nearest section settle at the edge.',
    'Bab pendek pada album dapat berhenti tepat pada batas foto.|Short album chapters can stop at the edge of a photo.',
    'Jangan paksa penempelan pada paragraf yang panjang.|Avoid mandatory snapping on long paragraphs.',
    'Gunakan gulir bebas dan tautan bab.|Allow free scrolling with chapter links.',
    (t) => ({
      html: `<main>${sections(t)}</main>`,
      css:
        root +
        river +
        `html{scroll-snap-type:y proximity}section{scroll-snap-align:start}@media(prefers-reduced-motion:reduce){html{scroll-snap-type:none}}`,
    }),
  ),
  guide(
    'A07',
    'scroll',
    'navigate',
    'Daftar isi aktif|Active contents',
    'Pilih bab atau gulir untuk mengubah penanda.|Select a chapter or scroll to update the indicator.',
    'Artikel teknis panjang dapat menunjukkan bagian yang sedang dibaca.|Lengthy technical articles can show the current section.',
    'Jangan mengubah fokus saat pembaca menggulir.|Never move focus as the reader scrolls.',
    'Gunakan daftar tautan di awal artikel.|List section links at the top of the article.',
    (t) => ({
      aliases: 'menu aktif saat scroll active menu follows scroll',
      html: `<nav>${stepNames(t)
        .map((name, i) => `<a href="#part${i}">${name}</a>`)
        .join('')}</nav><main>${sections(t)}</main>`,
      css:
        root +
        river +
        `nav{position:sticky;top:0;display:flex;justify-content:center;background:white;flex-wrap:wrap}a{display:flex;align-items:center;justify-content:center;padding:.75rem;min-height:44px;text-decoration:none}a[aria-current]{background:#12487a;color:white;font-weight:700}`,
      js: `const parts=[...document.querySelectorAll('section')]
    const watcher=new IntersectionObserver(changes=>{
      for(const entry of changes)if(entry.isIntersecting){
       for(const a of document.links)if(a.hash==='#'+entry.target.id)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current")
      }
    },{threshold:.48})
    parts.forEach(p=>watcher.observe(p))
    addEventListener('pagehide',()=>watcher.disconnect())`,
    }),
  ),
  guide(
    'A09',
    'scroll',
    'feedback',
    'Progres artikel|Reading progress',
    'Ikuti garis saat berpindah bab.|Follow the line while moving between chapters.',
    'Artikel panjang memberi konteks berapa banyak materi tersisa.|Readers of a long article can gauge how much remains.',
    'Hindari jika panjang berubah terus, misalnya umpan tanpa akhir.|Avoid changing lengths such as endless feeds.',
    'Beri nomor bagian dan total bab.|Use chapter numbers and totals.',
    (t) => ({
      html: `<div class="rail" aria-hidden="true"><div class="bar"></div></div><main>${sections(t, true)}</main>`,
      css:
        root +
        river +
        `.rail{position:fixed;top:0;height:8px;width:100%;background:#a6c3d6}.bar{height:100%;transform-origin:left;background:#a34019}@media(prefers-reduced-motion:reduce){.rail{display:none}}`,
      ...scrollScene(
        `gsap.from(".bar",{scaleX:0,ease:"none",scrollTrigger:{trigger:"main",start:"top top",end:"bottom bottom",scrub:true}})`,
      ),
    }),
  ),
  guide(
    'A29',
    'scroll',
    'explore',
    'Galeri horizontal|Horizontal gallery',
    'Gulir vertikal untuk berpindah panorama.|Scroll vertically between panoramas.',
    'Tur singkat bisa memperlihatkan hubungan spasial antarbagian panorama.|Short tours can show spatial links across a panorama.',
    'Jangan menghambat gulir saat pembaca perlu memilih teks.|Avoid scroll transformations for text selection.',
    'Susun panorama secara vertikal.|Stack the panoramas vertically.',
    (t) => ({
      aliases: 'gulir ke bawah gambar geser ke samping scroll down to move sideways',
      html: `<main><div>${sections(t)}</div></main>`,
      assets: art,
      css:
        root +
        `main{overflow:clip}section{min-width:100%;background:linear-gradient(90deg,#102f4abb,transparent),url(valley.webp) center/cover;color:white}section:nth-child(2){background-image:linear-gradient(90deg,#103a58b8,transparent),url(ridge.webp)}section:nth-child(3){filter:grayscale(1)}`,
      ...scrollScene(
        `gsap.set('main div',{display:'flex'});gsap.to('section',{xPercent:-200,ease:'none',scrollTrigger:{trigger:'main',pin:true,start:'top top',end:()=>'+='+2*innerWidth,invalidateOnRefresh:true,scrub:true}})`,
      ),
    }),
  ),
]
