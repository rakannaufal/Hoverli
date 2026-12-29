import { specimen, limits, palette, pick } from './studio.mjs'
import { range } from '../helpers.mjs'

const picture = (name = 'ridge', cl = 'item') => `<img class="${cl}" src="${name}.webp" alt="">`
const ridge = picture()
const disc = '<div class="item disc"></div>'
const circle = '.disc{width:32%;background:var(--contour-blue)}'
export function scroll(id, title, where, result, art, css, frames, component = 'image', fullID = false) {
  return specimen({
    id: fullID ? id : id + 'a',
    component,
    topic: 'scroll',
    trigger: 'scroll',
    goal: 'explore',
    title,
    where,
    result,
    advice: limits.scroll,
    task: 'Gulir di dalam contoh. Balik arah untuk meninjau tahap sebelumnya.|Scroll inside the example. Reverse direction to inspect an earlier stage.',
    reason: result
      .split('|')
      .map(
        (s, i) =>
          s + (i ? ' The scroll position sets the pace.' : ' Posisi gulir menentukan kecepatannya.'),
      )
      .join('|'),
    make(t) {
      const html = typeof art === 'string' ? art : art(t)
      const assets = [...new Set([...html.matchAll(/src="([\w-]+.webp)"/g)].map((m) => m[1]))]
      return {
        engine: 'scrollcss',
        technique: 'animation-timeline · scroll(root block)',
        assets,
        html: `<main><div role="img" aria-label="${pick(t, result)}" class="stage">${html}</div><small>${pick(t, title)}</small></main>`,
        css:
          palette +
          `body{display:block;min-height:240svh}main{position:sticky;top:max(.5rem,50svh - var(--scene-height)/2 - 26px);margin:0 auto;gap:12px}
 .stage{height:var(--scene-height);color:var(--ink);padding:0}
 .stage>img{position:absolute;inset:0;border-radius:0}
 .stage>svg{width:86%}
 main>small{font-weight:600}
 ${css}
 @keyframes scene{${frames}}
 @supports(animation-timeline:scroll(root block)){
 @media(prefers-reduced-motion:no-preference){
 .item{animation-name:var(--track,scene);animation-duration:auto;animation-timing-function:var(--timing,linear);animation-fill-mode:both;animation-timeline:scroll(root block)}
 }}
 @supports not (animation-timeline:scroll(root block)){body{min-height:100svh}}
 @media(prefers-reduced-motion:reduce){body{min-height:100svh}}
 `,
      }
    },
  })
}
export const scrollTimeline = [
  scroll(
    'a22',
    'Header majalah|Magazine header',
    'Artikel panjang|Long reads',
    'Judul besar menyusut dan menyisakan ruang untuk artikel.|The large heading shrinks to make room for the article.',
    (t) =>
      `<header class="item">${t('Pesisir', 'Coast')}</header><section><strong>${t('Pagi di teluk', 'Morning in the bay')}</strong><p>${t('Saat air surut, jalur pasir menghubungkan dua pulau kecil.', 'At low tide a sandbar connects two small islands.')}</p></section>`,
    '.stage{display:block;justify-items:stretch}header{width:100%;height:3.3rem;padding:.7rem 7%;border-bottom:1px solid var(--line);background:var(--second) var(--texture) center/100% 100% no-repeat;color:var(--accent);font-weight:800;line-height:1.15;letter-spacing:-.05em}section{display:grid;gap:.5rem;padding:4% 7%}section strong{font-size:clamp(1.12rem,4vw,1.45rem)}section p{font-size:clamp(.89rem,2vw,1rem);line-height:1.5;color:var(--muted)}',
    'from{height:58%;font-size:clamp(2.2rem,10vw,3.6rem);padding-top:1.4rem}to{height:3.3rem;font-size:1.35rem}',
    'navigation',
  ),
  scroll(
    'a23',
    'Monogram penerbit|Publisher monogram',
    'Identitas majalah|Magazine identity',
    'Monogram berpindah dari tengah sampul ke pojok atas.|The monogram moves from center stage to a corner.',
    ridge.replace('item', 'cover') + '<strong class="item">Aa</strong>',
    '.item{position:absolute;top:8%;left:5%;background:var(--paper);color:var(--accent);padding:.6rem;border-radius:12px;font-size:1.5rem}',
    'from{top:50%;left:50%;transform:translate(-50%,-50%) scale(2.55)}to{top:8%;left:5%;transform:none}',
    'text',
  ),
  scroll(
    'a30',
    'Urutan bingkai|Frame sequence',
    'Film pendek|Short film',
    'Posisi gulir memilih satu dari empat bingkai gerhana.|Scrolling selects one of four eclipse frames.',
    disc + '<div class="item shadow disc"></div>',
    circle +
      '.shadow{position:absolute;background:var(--contour-sky);--timing:steps(3,end)}.stage>div:first-child{animation-name:none!important}',
    'from{transform:translate(-110%,-20%)}to{transform:translate(110%,20%)}',
    'timeline',
  ),
  scroll(
    'a31',
    'Mendekati lembah|Valley approach',
    'Cerita pendakian|Hiking story',
    'Pembesaran terpusat pada jalur di tengah lembah.|Zoom centers on the path through the valley.',
    picture('valley'),
    '.item{transform-origin:55% 66%}',
    'from{transform:scale(1)}to{transform:scale(2.25)}',
  ),
  scroll(
    'a32',
    'Roda warna|Color wheel',
    'Panduan warna|Color guide',
    'Roda berputar di bawah penunjuk tetap.|The wheel rotates beneath a fixed pointer.',
    disc + '<i></i>',
    '.disc{height:72%;background:conic-gradient(from -25deg,#095f92,#167de8,#72bcfc,#c8e6ff,#54a9ea,#095f92);mask:radial-gradient(circle,transparent 40%,black 41%)}i{position:absolute;top:5%;border:12px solid transparent;border-top-color:var(--accent)}',
    'from{transform:rotate(0deg)}to{transform:rotate(300deg)}',
    'selector',
  ),
  scroll(
    'a34',
    'Rute ke bukit|Trail to the hill',
    'Peta perjalanan|Journey map',
    'Penanda mengikuti belokan jalan hingga tujuan.|The marker follows each bend to the destination.',
    '<svg viewBox="0 0 360 160"><path d="M22 130C89 8 187 190 246 76Q280 10 338 24" stroke="var(--contour-sky)" stroke-linecap="round" stroke-width="7" fill="none"/><path d="M22 130C89 8 187 190 246 76Q280 10 338 24" stroke="var(--accent)" stroke-linecap="round" stroke-dasharray="1 10" stroke-width="2" fill="none"/><g fill="white" stroke="var(--accent)" stroke-width="3"><circle cx="22" cy="130" r="7"/><circle cx="338" cy="24" r="10"/></g><circle class="item" r="13" fill="var(--contour-blue)" stroke="white" stroke-width="3"/></svg>',
    ".item{offset-path:path('M22 130C89 8 187 190 246 76Q280 10 338 24');offset-distance:100%}",
    'from{offset-distance:0%}to{offset-distance:100%}',
    'path',
  ),
  scroll(
    'a35',
    'Langit senja|Dusk sky',
    'Perubahan waktu|Time of day',
    'Warna langit bergeser dari siang ke malam.|The sky shifts from daylight to night.',
    '<div class="item">' + disc.replace('item ', '') + '</div>',
    '.item{position:absolute;inset:0;background:#101214d9;display:grid;place-items:center}.disc{background:var(--butter);width:25%}.stage:after{content:"";position:absolute;inset:62% 0 0;background:var(--navy);clip-path:polygon(0 30%,35% 0,52% 50%,85% 5%,100% 20%,100% 100%,0 100%)}',
    'from{background:#dbe4eb}55%{background:#10121477}to{background:#101214d9}',
  ),
  scroll(
    'a36',
    'Bukaan diagonal|Diagonal aperture',
    'Peralihan lanskap|Landscape transition',
    'Bidang miring bergeser hingga pantai terlihat utuh.|A sloping edge reveals the full shoreline.',
    picture('ridge', 'back') + picture('coast'),
    '',
    'from{clip-path:polygon(0 0,12% 0,0 100%,0 100%)}to{clip-path:polygon(0 0,128% 0,100% 100%,0 100%)}',
  ),
  scroll(
    'a39',
    'Peta lipat|Foldout map',
    'Panduan wisata|Travel guide',
    'Dua sisi peta terbuka dari lipatan tengah.|Both sides open outward from the center fold.',
    picture('district') + picture('district'),
    '.stage{perspective:850px}.stage img{width:50%}.stage img:first-child{object-position:left;transform-origin:right;--angle:73deg}.stage img:last-child{left:50%;object-position:right;transform-origin:left;--angle:-73deg}',
    'from{transform:rotateY(var(--angle));filter:brightness(.55)}to{transform:rotateY(0);filter:brightness(1)}',
  ),
  scroll(
    'a40',
    'Fokus garis pantai|Shoreline focus',
    'Sampul perjalanan|Travel cover',
    'Detail pantai berangsur tajam.|The shoreline comes into focus.',
    picture('coast'),
    '.item{transform:scale(1.12)}',
    'from{filter:blur(10px)}to{filter:blur(0)}',
  ),
  scroll(
    'a41',
    'Cetak miring|Skewed print',
    'Poster tipografi|Type poster',
    'Huruf condong ke kedua arah sebelum tegak.|The letters lean both ways before settling upright.',
    (t) => `<strong class="item">${t('Gerak', 'Motion')}</strong>`,
    '.item{font-size:clamp(2rem,12vw,4.2rem);color:var(--accent)}',
    'from{transform:skewX(27deg) scaleY(.75)}55%{transform:skewX(-22deg) scaleY(1.3)}to{transform:none}',
    'text',
  ),
  scroll(
    'a42',
    'Panorama kota|City panorama',
    'Tur lingkungan|Neighborhood tour',
    'Bingkai menelusuri kota dari ujung kiri ke ujung kanan.|The frame pans across the city from left to right.',
    picture('district'),
    '.stage img{width:182%;max-width:none;object-position:center 65%}',
    'from{transform:none}to{transform:translateX(-45%)}',
  ),
  scroll(
    'a44',
    'Ketinggian jalur|Trail elevation',
    'Profil jalur|Trail profile',
    'Angka naik bertahap dari nol ke 800 meter.|The reading rises in steps from zero to 800 meters.',
    '<strong class="big"><span>' +
      range(9, (i) => '<b class="item">' + i * 100 + '</b>') +
      '</span><em>m</em></strong><div class="ticks"></div>',
    '.stage strong.big{display:flex;align-items:center;gap:.12em;color:var(--ink);font-size:clamp(3.2rem,15vw,5rem);font-variant-numeric:tabular-nums}em{font-size:.44em;font-style:normal;color:var(--accent);margin-top:.6em}span{display:block;height:1.2em;overflow:hidden;text-align:right}b{display:block;line-height:1.2;--timing:steps(8,end)}.ticks{position:absolute;width:56%;height:12px;bottom:20%;background:repeating-linear-gradient(90deg,var(--contour-edge) 0 1px,transparent 1px 5%);border-right:1px solid var(--contour-edge)}.ticks:after{content:"";position:absolute;left:50%;bottom:0;width:3px;height:18px;background:var(--contour-blue);border-radius:3px}',
    'from{transform:translateY(0)}to{transform:translateY(-800%)}',
    'text',
  ),
  scroll(
    'a45',
    'Rasio cetak|Print ratio',
    'Penyunting poster|Poster editor',
    'Gambar potret melebar menjadi lanskap tanpa meregangkan objek.|The portrait widens into a landscape without stretching the subject.',
    ridge,
    '.stage img{height:80%;margin:auto;width:auto;aspect-ratio:1/1;max-width:94%;border-radius:8px}',
    'from{aspect-ratio:3/4}to{aspect-ratio:2/1}',
  ),
  scroll(
    'a46',
    'Arah berlawanan|Opposite directions',
    'Perbandingan dua tempat|Location comparison',
    'Dua foto bergerak berlawanan arah di dalam bingkai tetap.|Two images move in opposite directions within a fixed frame.',
    picture('valley') + picture('coast'),
    '.stage img{width:50%;height:154%;--start:0%;--end:-35%}.stage img+img{left:50%;--start:-35%;--end:0%}',
    'from{transform:translateY(var(--start))}to{transform:translateY(var(--end))}',
  ),
  scroll(
    'a47',
    'Lapisan pegunungan|Mountain layers',
    'Kedalaman lanskap|Landscape depth',
    'Punggung bukit terdekat bergerak lebih cepat daripada lereng jauh.|The nearest ridge moves faster than the distant peaks.',
    disc.replace('item ', '') + '<i class="item"></i><i class="item"></i><i class="item"></i>',
    circle +
      '.stage{background:var(--sky)}i{position:absolute;inset:20% 0 -10%;background:var(--sea);clip-path:polygon(0 40%,38% 0,65% 48%,84% 30%,100% 33%,100% 100%,0 100%);--shift:12%}i+i{top:40%;background:#10121480;--shift:30%;scale:-1 1}i+i+i{top:61%;background:var(--navy);--shift:58%;scale:1}',
    'from{transform:translateY(var(--shift))}to{transform:none}',
    'section',
  ),
  scroll(
    'a48',
    'Awan melintas|Drifting clouds',
    'Ilustrasi cuaca|Weather illustration',
    'Awan melintas lebih cepat daripada matahari.|Clouds travel faster than the sun.',
    disc + '<i class="item"></i>',
    circle +
      '.stage{background-color:var(--second)}.disc{--x:50%;background:var(--contour-blue)}i{position:absolute;top:55%;border-radius:4rem;width:44%;height:16%;background:white;--x:-130%}i:before{content:"";position:absolute;left:13%;bottom:0;background:white;width:43%;aspect-ratio:1;border-radius:50%}',
    'from{transform:translateX(var(--x))}to{transform:translateX(calc(-1 * var(--x)))}',
  ),
  scroll(
    'a52',
    'Dari hulu ke laut|From source to sea',
    'Cerita aliran sungai|River narrative',
    'Peta perjalanan berganti dari gunung ke lembah lalu pantai.|A journey moves from the hills to the valley and finally to the shore.',
    picture('ridge', 'back') + picture('valley') + picture('coast'),
    '.item{opacity:1}.item:last-child{--track:last}@keyframes last{0%,65%{opacity:0}85%,100%{opacity:1}}',
    '0%,15%{opacity:0}40%,100%{opacity:1}',
    'section',
  ),
  scroll(
    'a55',
    'Pergantian musim|Changing seasons',
    'Bab fotografi|Photography chapters',
    'Siluet lama memudar bersamaan dengan munculnya foto baru.|The first silhouette fades as the new image appears.',
    picture('district-past') + picture('district'),
    '.stage img:first-child{animation-direction:reverse}',
    'from{opacity:0}to{opacity:1}',
    'section',
  ),
  scroll(
    'a56',
    'Batas aman|Safety threshold',
    'Diagram kapasitas|Capacity chart',
    'Warna berganti tepat ketika batang mencapai batas.|The bar changes color exactly at the limit.',
    '<section><div class="item"></div></section><strong>75%</strong>',
    'section{width:80%;height:24px;background:var(--second);border-radius:14px}section:after{content:"";position:absolute;left:70%;top:35%;bottom:35%;width:2px;background:var(--accent)}.item{height:100%;border-radius:inherit;background:var(--accent);transform-origin:left}strong{position:absolute;left:67%;top:21%}',
    '0%{transform:scaleX(0);background:var(--contour-sky)}74.99%{background:var(--contour-sky)}75%{background:var(--contour-blue)}100%{transform:scaleX(1)}',
    'progress',
  ),
  scroll(
    'a61',
    'Sorot sampul tengah|Center cover',
    'Rak album|Album shelf',
    'Sampul tengah membesar hanya di bagian tengah guliran.|The middle cover grows only halfway through the scroll.',
    '<section>' + picture('valley', 'side') + ridge + picture('coast', 'side') + '</section>',
    'section{width:90%;display:flex;gap:4%;justify-content:center}section img{width:29%!important;aspect-ratio:1;height:auto!important;object-fit:cover}.item{z-index:1}',
    '0%,100%{transform:scale(.85)}50%{transform:scale(1.38)}',
    'card',
  ),
  scroll(
    'a65',
    'Mode baca per bab|Chapter reading theme',
    'Buku digital|Digital book',
    'Tema terang berganti ke tema gelap tepat di pergantian bab.|The light theme switches to dark at the chapter break.',
    (t) =>
      `<section class="item"><strong class="big">${t('Malam', 'Night')}</strong>${range(3, () => '<div></div>')}</section>`,
    '.item{position:absolute;inset:0;padding:10%;--timing:steps(1,end)}section div{height:6px;background:currentColor;opacity:.5;margin-top:12px;border-radius:10px}section div:last-child{width:55%}',
    '0%{color:var(--navy);background:white}50%,100%{color:white;background:var(--navy)}',
    'section',
  ),
  scroll(
    'a84',
    'Peta artikel|Article minimap',
    'Dokumen panjang|Long documents',
    'Penanda kecil selalu sejajar dengan bagian yang terlihat.|The miniature marker tracks the visible section.',
    '<section class="item">' +
      range(20, () => '<i class="stripe"></i>') +
      '</section><aside><div class="item"></div></aside>',
    '.stage{display:block;padding:8%}section{height:240%;display:grid;width:75%}i:nth-child(3n){width:61%}aside{position:absolute;right:8%;width:7%;height:72%;top:14%;background:var(--sea);border-radius:4px}aside div{height:34%;background:var(--aqua);--track:marker;border-radius:4px}@keyframes marker{from{transform:none}to{transform:translateY(194%)}}',
    'from{transform:none}to{transform:translateY(-53%)}',
    'navigation',
  ),
  scroll(
    'o07',
    'Lorong perspektif|Perspective corridor',
    'Ilustrasi kedalaman|Depth illustration',
    'Bingkai melintas mendekati pembaca melalui sumbu kedalaman.|Frames approach the reader along the depth axis.',
    range(7, (i) => `<div class="item depth${i}"></div>`),
    '.stage{perspective:450px}.item{position:absolute;width:62%;height:70%;border:5px solid var(--sky);border-radius:9px}' +
      range(
        7,
        (i) => `.depth${i}{--z:${100 - 260 * i}px;border-color:var(--${i % 2 ? 'aqua' : 'sky'})}`,
      ),
    'from{transform:translateZ(var(--z))}to{transform:translateZ(calc(var(--z) + 600px))}',
    'section',
  ),
]
