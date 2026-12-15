import { study } from './study.mjs'

export const lettering = [
  // TX05
  study({
    id: 'd03a',
    component: 'text',
    topic: 'type',
    trigger: 'hover',
    goal: 'navigate',
    where: 'Indeks artikel|Article index',
    title: 'Judul menebal tanpa menggeser baris|Variable Weight Without Reflow',
    task: 'Sorot judul atau arahkan fokus, lalu buka catatannya.|Hover or focus a title and open its note.',
    benefit:
      'Ruang untuk bobot tertebal mencegah judul lain melompat.|Reserving the bold width keeps adjacent text in place.',
    risk: 'Font statis mungkin langsung beralih dari tipis ke tebal.|Static fonts may switch weight in a single step.',
    alternative:
      'Pertahankan garis bawah untuk tautan pada font statis.|Keep an underline on links set in a static font.',
    result:
      'Judul menebal di dalam bidang yang lebarnya tetap.|The heading gains weight inside a fixed footprint.',
    aliases: 'variable font weight hover tebal tipografi',
    make: (t) => ({
      html: `<main><h1>${t('Indeks artikel', 'Article index')}</h1><details class="stage"><summary><span data-label="${t('Proporsi', 'Proportion')}">${t('Proporsi', 'Proportion')}</span> 01</summary><p>${t('Bandingkan lebar gambar dengan tinggi judul.', 'Compare the image width with the heading height.')}</p></details><details><summary><span data-label="${t('Irama', 'Rhythm')}">${t('Irama', 'Rhythm')}</span> 02</summary><p>${t('Periksa jarak antarkolom.', 'Check the spacing between columns.')}</p></details></main>`,
      variableFont: true,
      css: `body{background:#faf6ec}h1{font-size:1rem}summary{cursor:pointer;padding:.8rem 0;border-block-start:1px solid #ad9e89;min-height:44px;font-variant-numeric:tabular-nums}span{font-family:"Plus Jakarta Sans",system-ui;display:inline-grid;grid-template-rows:auto 0;margin-right:.5rem;font-weight:350;font-size:clamp(1.3rem,6vw,2rem);transition:font-weight .27s}span:after{content:attr(data-label);height:0;visibility:hidden;font-weight:790}summary:is(:hover,:focus-visible) span,details[open] span{font-weight:790;color:#194da1}`,
    }),
  }),
  // TX06
  study({
    id: 'd17a',
    component: 'text',
    topic: 'type',
    trigger: 'hover',
    goal: 'navigate',
    where: 'Tautan proyek|Project links',
    title: 'Label bergulir di garis dasar|Baseline Label Roll',
    task: 'Sorot tautan proyek, lalu pilih untuk melihat catatan.|Hover the project link and select it for a note.',
    benefit:
      'Gerak vertikal memberi tanda bahwa nama proyek bisa dibuka.|Vertical movement signals that the project name is actionable.',
    risk: 'Dua salinan label bisa terbaca ganda oleh pembaca layar.|Duplicate labels can be announced twice.',
    alternative:
      'Tampilkan salinan kedua hanya sebagai hiasan.|Hide the decorative copy from assistive technology.',
    result:
      'Label kedua menggantikan yang pertama di garis dasar tanpa mengubah tinggi tautan.|The second label lands on the original baseline without changing link height.',
    aliases: 'rolling link text hover slide up',
    make: (t) => ({
      html: `<main><p>${t('Proyek terpilih', 'Selected project')}</p><a class="stage" href="#project"><span><b>Pesisir</b><b aria-hidden="true">Pesisir</b></span> <small>01</small></a><article id="project" tabindex="-1">${t('Buku foto pesisir utara, 48 halaman.', 'Northern coast photo book, 48 pages.')}</article></main>`,
      css: `body{background:#eeeae3}a{display:flex;align-items:center;justify-content:space-between;min-height:56px;border-block:1px solid;color:#1e282f;text-decoration:none;padding-block:.8rem}span{font:clamp(2rem,10vw,4rem)/1.2 Georgia,serif;height:1.2em;overflow:hidden}b{display:block;font-weight:400;transition:translate .38s cubic-bezier(.2,.7,.3,1)}b+b{font-style:italic;color:#2045b1}a:is(:hover,:focus-visible) b{translate:0 -100%}article{padding-block:1rem}article:not(:target){display:none}`,
    }),
  }),
  // TX07
  study({
    id: 'd05a',
    component: 'text',
    topic: 'type',
    trigger: 'input',
    goal: 'explore',
    where: 'Editor stempel|Stamp editor',
    title: 'Nama melengkung pada stempel|Editable Arc Caption',
    task: 'Atur lengkungan label dengan penggeser.|Adjust the label arc using the slider.',
    benefit:
      'Jalur SVG menjaga tiap huruf tetap searah kurva.|An SVG path rotates each letter along the curve.',
    risk: 'Lengkung tajam bisa merapatkan huruf di bagian dalam.|Tight curves can crowd the inside of letters.',
    alternative: 'Pindahkan teks panjang ke bawah stempel.|Place long labels below the stamp.',
    result:
      'Titik tengah label tetap di tengah dan tulisan tidak terbalik.|The label stays centered and upright.',
    aliases: 'textpath melengkung teks busur curved text svg',
    make: (t) => ({
      html: `<main><svg viewBox="0 0 340 200" role="img" aria-label="${t('Stempel Studio Awan', 'Studio Awan stamp')}"><path id="arc" d="M25 150Q170 -40 315 150"/><text><textPath href="#arc" startOffset="50%" text-anchor="middle">STUDIO AWAN</textPath></text><path d="M106 163h125Q251 126 209 123Q175 52 137 127Q89 123 106 163Z"/></svg><label for="radius">${t('Lengkungan', 'Curvature')}</label><input id="radius" type="range" min="0" max="120" value="95"></main>`,
      css: `body{background:#f6eee4}main{max-width:23rem;text-align:center}svg{width:100%}path{fill:none;stroke:#2849a0;stroke-width:4}#arc{stroke:none}text{font:bold 25px Georgia,serif;letter-spacing:2px;fill:#244199}input{width:90%}`,
      js: `const one = selector => document.querySelector(selector);
const field=one("input")
function bend(){
 const distance=field.valueAsNumber
 one("#arc").setAttribute("d","M25 150Q170 "+(150-distance*2)+" 315 150")
 one("svg path:last-child").style.opacity=distance<60?0:1
}
field.oninput=bend
bend()`,
    }),
  }),
  // TX08
  study({
    id: 'd20a',
    component: 'text',
    topic: 'type',
    trigger: 'view',
    goal: 'explain',
    where: 'Latihan pelafalan|Pronunciation practice',
    title: 'Gelombang per suku kata|Syllable Wave',
    task: 'Ikuti tiga bagian kata yang bergerak bergantian.|Watch the three syllables rise in sequence.',
    benefit:
      'Pemisahan manual mengikuti pelafalan kata.|Manual breaks match the intended pronunciation.',
    risk: 'Memisahkan per huruf dapat memotong satu bunyi.|Letter-by-letter splitting can break a single sound.',
    alternative:
      'Tandai batas suku kata dengan warna dan jarak.|Mark syllable breaks with spacing and color.',
    result:
      'Setiap suku kata terangkat sekali lalu kembali ke garis dasar.|Each syllable rises once and settles back on the baseline.',
    aliases: 'anime.js syllable wave gelombang suku kata',
    make: (t) => ({
      html: `<main><p>${t('Latihan pelafalan', 'Pronunciation practice')}</p><h1 aria-label="${t('Kelapa', 'Banana')}"><span aria-hidden="true">${t('ke', 'ba')}</span><span aria-hidden="true">${t('la', 'na')}</span><span aria-hidden="true">${t('pa', 'na')}</span></h1><button id="go">${t('Ulangi', 'Replay')}</button></main>`,
      css: `body{background:#ffedb7}main{text-align:center}h1{font:italic clamp(2.7rem,14vw,5rem) Georgia,serif;display:flex;justify-content:center;gap:.12em;margin:.6em 0}span:nth-child(2){color:#92341e}`,
      engine: 'animejs',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
let wave
setupPlayback(async()=>{
 wave?.revert()
 if(reduce.matches)return
 wave=anime.animate("span",{y:[0,-20,0],delay:anime.stagger(300),duration:620,ease:"inOutSine"})
 await wave
})
reduce.onchange=()=>wave?.revert()`,
    }),
  }),
  // TX09
  study({
    id: 'd25a',
    component: 'text',
    topic: 'type',
    trigger: 'view',
    goal: 'explain',
    where: 'Pembuka majalah|Magazine opener',
    title: 'Spasi judul merapat ke kolom|Headline Tracking Lock',
    task: 'Perhatikan jarak huruf sebelum sejajar dengan garis tepi.|Watch the spacing settle against the column edges.',
    benefit:
      'Jarak yang mengecil menyatukan huruf pembuka majalah.|Closing the spacing brings a magazine masthead together.',
    risk: 'Spasi berlebih bisa memotong kata pada layar sempit.|Excess tracking can clip text on narrow screens.',
    alternative:
      'Atur judul sesuai lebar kolom tanpa efek.|Fit the heading to the column without movement.',
    result:
      'Huruf pertama dan terakhir sejajar dengan kedua ujung garis.|The outer letters align to both ends of the rule.',
    aliases: 'letter spacing tracking title magazine',
    make: (t) => ({
      html: `<main><section><p>${t('Edisi', 'Issue')} 07</p><h1>RONA</h1><p>${t('Jurnal warna', 'Color journal')}</p></section><button id="go">${t('Ulangi', 'Replay')}</button></main>`,
      css: `body{background:#fdf3df;color:#7f2516}main{text-align:center;overflow:hidden}section{width:74%;margin:auto}h1{font:700 clamp(1rem,15vw,6rem)/1.2 ui-monospace,monospace;white-space:nowrap;border-block:3px solid;margin:0 0 .5rem}p{text-align:left}button{margin-top:1.2rem}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const title=one("h1")
let run,tracking=0
function align(){
 run?.cancel()
 const box=title.clientWidth
 const probe=document.createElement("canvas").getContext("2d")
 probe.font=getComputedStyle(title).font
 tracking=(box-probe.measureText(title.textContent.trim()).width)/3
 title.style.textAlign="left"
 title.style.letterSpacing=tracking+"px"
}
new ResizeObserver(align).observe(title.parentElement)
document.fonts.ready.then(align)
setupPlayback(async()=>{
 align()
 if(reduce.matches)return
 run=title.animate([{letterSpacing:tracking+title.clientWidth*.055+"px",translate:"-8% 0"},{letterSpacing:tracking+"px",translate:"0 0"}],{duration:1050,easing:"cubic-bezier(.2,.7,.3,1)"})
 await run.finished.catch(()=>{})
})`,
    }),
  }),
  // TX10
  study({
    id: 'd26a',
    component: 'text',
    topic: 'type',
    trigger: 'view',
    goal: 'explain',
    where: 'Monogram acara|Event monogram',
    title: 'Garis luar menjadi monogram|Outline Letter Assembly',
    task: 'Bandingkan tepi luar dan lubang tengah huruf R.|Compare the outer edge and the counter inside R.',
    benefit:
      'Kontur dalam dan luar mengenalkan bentuk sebelum isi muncul.|Both contours introduce the shape before its fill appears.',
    risk: 'Mengisi jalur tanpa aturan lubang bisa menutup bagian dalam huruf.|Incorrect fill rules can close the counter.',
    alternative:
      'Pakai siluet akhir dengan lubang yang jelas.|Show the final silhouette with a clear opening.',
    result:
      'Kedua kontur bertemu lalu warna mengisi huruf kecuali ruang di tengah.|Both outlines complete before color fills the letter, preserving the opening.',
    aliases: 'outline draw svg stroke text huruf garis luar',
    make: (t) => ({
      html: `<main><svg viewBox="0 0 220 185" role="img" aria-label="${t('Monogram R', 'R monogram')}"><path fill-rule="evenodd" pathLength="1" d="M49 169V16H123Q177 16 177 66Q177 101 143 110L184 169H143L106 115H83V169Z M83 46H122Q143 46 143 66Q143 86 122 86H83Z"/></svg><button id="go">${t('Gambar ulang', 'Draw again')}</button></main>`,
      css: `body{background:#ffdbca}main{text-align:center}svg{width:min(65%,14rem);margin:0 auto 1rem}path{stroke:#8b251e;stroke-width:3;fill:#ac2617;stroke-dasharray:1}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const shape=one("path")
let stroke
setupPlayback(async()=>{
 stroke?.cancel()
 if(reduce.matches)return
 stroke=shape.animate([{strokeDashoffset:1,fillOpacity:0},{strokeDashoffset:0,fillOpacity:0,offset:.7},{strokeDashoffset:0,fillOpacity:1}],{duration:1450,easing:"ease-in-out"})
 await stroke.finished.catch(()=>{})
})
reduce.onchange=()=>stroke?.cancel()`,
    }),
  }),
]
