import { range } from './helpers.mjs'
import { guide, scrollScene, stepNames, art } from './recipes.mjs'
const root = `body{display:block}main{margin:0;width:100%}section{min-height:100svh;display:grid;align-content:center;padding:8%}h1{font-size:clamp(2rem,8vw,5rem)}`
const illustrations = [...art, 'coast.webp']
const sections = (t, mode = '') => {
  const actions = [
    t('Ke lembah', 'To the valley'),
    t('Ke muara', 'To the estuary'),
    t('Kembali ke awal', 'Back to the start'),
  ]
  return stepNames(t)
    .map((name, i) => {
      const next =
        mode === 'snap'
          ? `<a href="#part${(i + 1) % 3}">${actions[i]}<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M10 2v15m-6-6 6 6 6-6" transform="rotate(${i === 2 ? 180 : 0} 10 10)"/></svg></a>`
          : ''
      const chapter =
        mode === 'reading' ? `<p class="chapter">${t('Bab', 'Chapter')} ${i + 1} / 3</p>` : ''
      const strip =
        mode === 'panorama'
          ? `<span class="panorama" role="img" aria-label="${t(`Panorama ${i + 1} dari 3`, `Panorama ${i + 1} of 3`)}">${range(3, (n) => `<span${n === i ? ' class="current"' : ''}></span>`)}</span>`
          : ''
      return `<section id="part${i}">${chapter}<h1>${name}</h1><p>${t('Jarak', 'Distance')} · ${[0, 7, 29][i]} km</p>${strip}${next}</section>`
    })
    .join('')
}
const river = `section{color:white;justify-items:start;overflow-wrap:anywhere;background:linear-gradient(90deg,#101214db,#101214ab 48%,#10121488 74%,#10121433),var(--scene) center/cover,var(--ink)}
 section h1{font-size:clamp(2.3rem,8.5vw,5.35rem);line-height:1.1;letter-spacing:-.035em;font-weight:720;margin:0}
 section p{font-size:clamp(1rem,2.5vw,1.4rem);margin:.8rem 0}
 section a{display:inline-flex;align-items:center;gap:.75rem;font-size:.9375rem;min-height:44px;max-width:100%;padding:.55rem 1.125rem;border-radius:var(--button-radius);border:1px solid white;color:white;margin-top:1rem}
 section a:hover{background:white;color:var(--ink)}section a:focus-visible{outline-color:white;box-shadow:none}
 @media(max-width:540px){section{background-image:linear-gradient(90deg,#101214d9,#101214ad 70%,#10121466),var(--scene)}}
 ${illustrations.map((asset, i) => `#part${i}{--scene:url(${asset})}`).join('')}`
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
      html: `<main class="panel"><table aria-label="${t('Daftar stok per sudut warna', 'Inventory by hue angle')}"><thead><tr><th scope="col">${t('Warna', 'Color')}</th><th scope="col">${t('Jumlah', 'Count')}</th></tr></thead><tbody>${range(24, (i) => `<tr><td><span><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="9.5" fill="var(--second)" stroke="currentColor" stroke-width="1.6"/><path transform="rotate(${i * 15} 12 12)" d="M12 12V2.5A9.5 9.5 0 0 1 18.72 5.28Z" fill="currentColor"/></svg>H${i * 15}°</span></td><td>${3 + i * 4}</td></tr>`)}</tbody></table></main>`,
      css: `body{display:block}.panel{padding:0;max-width:32rem;width:min(100% - 3rem,32rem);margin-block:clamp(16px,8svh,42px);border-radius:var(--radius);overflow:clip}
      table{table-layout:fixed;border-collapse:separate;font-size:clamp(1.1rem,3.4vw,1.58rem);font-weight:650}
      th,td{padding:.85em clamp(.75rem,4vw,1.6rem)}th{position:sticky;top:0;z-index:1}th:first-child{width:60%}th:last-child,td:last-child{text-align:right}tr:last-child td{border:0}
      span{display:flex;gap:.55em;align-items:center}svg{color:var(--accent);width:1.15em;height:1.15em}`,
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
      html: `<main><div><header><h1>${t('Jalur pesisir', 'Coastal trail')}</h1><p><strong>12 km</strong> / 12 km</p></header>
        <svg viewBox="40 103 520 174" fill="none" role="img" aria-label="${t('Jalur melengkung', 'Curved route')}">
          <defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="var(--contour-sky)"/><stop offset="1" stop-color="var(--second)" stop-opacity="0"/></linearGradient>
          <path id="line" d="M65 217C141 217 133 123 236 177S346 213 407 154S468 136 535 133"/></defs>
          <path d="M65 217C141 217 133 123 236 177S346 213 407 154S468 136 535 133V280H65Z" fill="url(#fade)"/>
          <g stroke-linecap="round"><use href="#line" stroke="var(--contour-edge)" stroke-width="4" stroke-dasharray="3 10"/><use id="distance" href="#line" stroke="var(--contour-blue)" stroke-width="7"/></g>
          <circle cx="65" cy="217" r="7" fill="var(--contour-blue)" stroke="white" stroke-width="3"/><circle cx="535" cy="133" r="7" fill="white" stroke="var(--accent)" stroke-width="3"/>
          <g id="marker" transform="translate(535 133)"><circle r="20" fill="var(--contour-blue)" opacity=".18"/><circle r="11" stroke="white" stroke-width="4" fill="var(--contour-blue)"/></g>
        </svg></div></main>`,
      css: `body{display:block}main{height:230svh;width:min(88%,46rem);margin:0 auto}main>div{position:sticky;top:0;height:100svh;display:grid;align-content:center;gap:1.4rem}header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:.4em;padding:0 4.8%}h1{margin:0;font-size:clamp(1.4rem,5vw,2.7rem);letter-spacing:-.045em}p{color:var(--muted);font-size:clamp(1rem,3.4vw,1.7rem);font-weight:600}strong{color:var(--accent);font-size:1.13em}svg{width:100%;max-height:55svh}@media(prefers-reduced-motion:reduce){main{height:auto}#marker{display:none}}`,
      ...scrollScene(
        `const path=document.getElementById('line'),len=path.getTotalLength()
    const count=document.querySelector('strong'),marker=document.getElementById('marker')
    const number=new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:1,minimumFractionDigits:1})
    const line=document.getElementById('distance')
    line.style.strokeDasharray=len
    function draw(progress){
      const point=path.getPointAtLength(progress*len)
      marker.setAttribute('transform','translate('+point.x+' '+point.y+')')
      line.style.strokeDashoffset=len*(1-progress)
      count.textContent=number.format(progress*12)+' km'
    }
    const trigger=ScrollTrigger.create({trigger:"main",start:"top top",end:"bottom bottom",onUpdate:self=>draw(self.progress)})
    draw(trigger.progress)
    return ()=>{line.removeAttribute('style');count.textContent='12 km'}`,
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
        `#chart{display:flex;align-items:end;justify-content:space-between;gap:2%;background:var(--paper) var(--texture) center/100% 100% no-repeat}#chart div{flex:1;text-align:center;font-variant-numeric:tabular-nums}i{display:block;background:var(--contour-blue);border-radius:var(--field) var(--field) 0 0;transform-origin:bottom}`,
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
      css: `body{display:block}main{margin:0;width:100%;height:220svh}section{height:100svh;position:sticky;top:0;isolation:isolate;overflow:hidden;display:grid;place-items:center}img{position:absolute;width:100%;height:120%;object-fit:cover;z-index:-2;bottom:0}section::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(#10121480,#1012148c 62%,#10121440)}h1{font:700 14vw/1 var(--display);color:white}section div{position:absolute;bottom:-65%;height:90%;width:165%;background:var(--ink);border-radius:50% 90%;transform:rotate(-12deg)}`,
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
      assets: illustrations,
      html: `<main>${sections(t, 'snap')}</main>`,
      css:
        root +
        river +
        `html{scroll-snap-type:y proximity;scroll-behavior:smooth}section{scroll-snap-align:start}
         section a{background:var(--signal);color:var(--ink);border-color:transparent;font-weight:700}
         @media(prefers-reduced-motion:reduce){html{scroll-snap-type:none;scroll-behavior:auto}}`,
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
      assets: illustrations,
      html: `<nav>${stepNames(t)
        .map((name, i) => `<a href="#part${i}">${name}</a>`)
        .join('')}</nav><main>${sections(t)}</main>`,
      css:
        root +
        river +
        `nav{position:sticky;top:0;z-index:1;display:flex;justify-content:center;background:white;flex-wrap:wrap;border-bottom:1px solid var(--line)}nav a{display:flex;align-items:center;justify-content:center;padding:.5rem .875rem;min-height:44px;text-decoration:none;border-bottom:2px solid transparent}nav a[aria-current]{border-color:currentColor;font-weight:700}section{scroll-margin-top:46px}`,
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
      assets: illustrations,
      html: `<div class="rail" aria-hidden="true"><div class="bar"></div></div><main>${sections(t, 'reading')}</main>`,
      css:
        root +
        river +
        `.rail{position:fixed;top:0;height:8px;width:100%;background:var(--stage);z-index:1}
         .bar{height:100%;transform-origin:left;background:var(--signal)}
         .chapter{border-inline-start:.25rem solid var(--signal);padding-inline-start:.65rem;font-weight:700;font-variant-numeric:tabular-nums}
         @media(prefers-reduced-motion:reduce){.rail{display:none}}`,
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
      html: `<main><div>${sections(t, 'panorama')}</div></main>`,
      assets: illustrations,
      css:
        root +
        river +
        `.pin-spacer,main{max-width:100vw;overflow:clip}section{min-width:100%}
        .panorama{display:flex;align-items:center;gap:.5rem;margin-top:1rem}
        .panorama span{width:1.5rem;height:.25rem;background:white}
        .panorama .current{width:3.5rem;height:.5rem;background:var(--signal)}`,
      ...scrollScene(
        `gsap.set('main div',{display:'flex'});gsap.to('section',{xPercent:-200,ease:'none',scrollTrigger:{trigger:'main',pin:true,start:'top top',end:()=>'+='+2*innerWidth,invalidateOnRefresh:true,scrub:true}})`,
      ),
    }),
  ),
]
