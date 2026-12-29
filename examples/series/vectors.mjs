import { specimen, palette, pick, limits, diagramGround } from './studio.mjs'

export function vector(id, title, where, result, source, component = 'path', fullID = false) {
  return specimen({
    id: fullID ? id : id + 'a',
    topic: 'vector',
    component,
    title,
    where,
    result,
    trigger: 'drag',
    goal: 'explore',
    advice: limits.spatial,
    task: 'Geser pengatur dari kiri ke kanan, lalu kembalikan ke awal.|Move the slider from left to right, then back to the start.',
    reason: result
      .split('|')
      .map(
        (text, i) =>
          text +
          (i
            ? ' Scrub to inspect each intermediate shape.'
            : ' Geser perlahan untuk memeriksa bentuk peralihannya.'),
      )
      .join('|'),
    make(t) {
      return {
        engine: 'svgjs',
        technique: 'SVG.js · viewBox · input',
        html: `<main><div class="stage" role="img" aria-label="${pick(t, result)}"></div><label for="position">${t('Posisi', 'Position')}<output for="position"></output><input type="range" id="position" min="0" max="100" value="35"></label></main>`,
        css:
          palette +
          '.stage{background:' +
          diagramGround +
          ';padding:1rem}.stage>svg{width:100%;height:auto;max-height:216px}',
        js: `const slider=document.querySelector('#position')
const output=document.querySelector('output')
const art=SVG().addTo('.stage').viewbox(0,0,360,180)
const ink='#132033',sea='#095f92',sky='#71bcff',mint='#a8e6ff',gold='#e3f1fa',red='#89aaff'
const stroke=(width=6,color=mint)=>({color,width,linecap:'round',linejoin:'round'})
const {sin,cos,PI}=Math
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
${source}
function render(){
 output.value=slider.value+'%'
 draw(slider.valueAsNumber/100)
}
slider.addEventListener('input',render)
render()`,
      }
    },
  })
}
export const vectors = [
  vector(
    'b86',
    'Menu menjadi silang|Menu to close',
    'Navigasi seluler|Mobile navigation',
    'Garis tengah memendek ketika dua garis luar bertemu membentuk silang.|The middle line shrinks as the outer strokes cross.',
    'const bars=list(3,()=>art.line().stroke(stroke(10)));function draw(p){bars[0].plot(119+17*p,49,241-17*p,49+82*p);bars[1].plot(119+61*p,90,241-61*p,90).opacity(1-p);bars[2].plot(119+17*p,131,241-17*p,131-82*p)}',
    'button',
  ),
  vector(
    'b87',
    'Tetesan air|Water drop',
    'Ilustrasi cairan|Fluid illustration',
    'Gelombang di sepanjang tepi mengubah lingkaran menjadi bentuk organik.|Waves along the edge turn a circle into an organic shape.',
    'const drop=art.polygon().fill(mint);function draw(p){drop.plot(list(128,i=>{const a=i*PI/64,r=59+p*(12*sin(3*a)+7*cos(5*a));return [180+r*cos(a)*1.45,90+r*sin(a)]}))}',
  ),
  vector(
    'b88',
    'Segitiga menjadi segi enam|Triangle to hexagon',
    'Editor bentuk|Shape editor',
    'Titik tengah setiap sisi bergerak keluar membentuk sudut baru.|Side midpoints move out to become new corners.',
    'const shape=art.polygon().fill(sea).stroke(stroke(4));const knots=list(6,()=>art.circle(11).fill(gold));function draw(p){shape.plot(knots.map((dot,i)=>{const a=i*PI/3-PI/2,r=i%2?36+36*p:72,x=180+r*cos(a),y=90+r*sin(a);dot.center(x,y);return [x,y]}))}',
  ),
  vector(
    'b89',
    'Bentuk avatar|Avatar shape',
    'Pemotong foto|Photo cropper',
    'Radius menyusut hingga empat sudut terlihat tegas.|The radius decreases until all four corners are sharp.',
    'const frame=art.rect(142,142).center(180,90).fill(sky);art.circle(48).center(180,70).fill(ink);art.path("M136 133Q180 75 224 133Z").fill(ink);function draw(p){frame.radius(71*(1-p))}',
    'image',
  ),
  vector(
    'b91',
    'Garis menjadi centang|Line to check',
    'Konfirmasi unggahan|Upload feedback',
    'Ujung kanan terangkat sementara titik tengah turun membentuk centang.|The right tip rises as the bend drops into a check.',
    'const tick=art.polyline().fill("none").stroke(stroke(13));function draw(p){tick.plot([[80+35*p,90],[153,90+43*p],[280-35*p,90-50*p]])}',
    'progress',
  ),
  vector(
    'b92',
    'Kepala pemutar|Playback head',
    'Penyunting suara|Sound editor',
    'Penanda tipis melebar menjadi pegangan untuk memilih cuplikan.|The narrow marker opens into a clip handle.',
    'list(40,i=>art.rect(4,20+65*Math.abs(sin(i*.82))).radius(2).center(24+8*i,94).fill(sea));const handle=art.polygon().fill(gold);function draw(p){const x=134+86*p,w=2+15*p;handle.plot([[x-16,20],[x+16,20],[x+w,42],[x+w,154],[x-w,154],[x-w,42]])}',
    'timeline',
  ),
  vector(
    'b94',
    'Pencarian ringkas|Compact search',
    'Bilah navigasi|Navigation bar',
    'Kaca pembesar bergeser ke tepi untuk memberi ruang masukan.|The lens moves aside to make room for input.',
    'const box=art.rect(72,72).center(180,90).radius(36).fill(sea);const lens=art.group();lens.circle(27).center(-3,-3).fill("none").stroke(stroke(4));lens.line(7,7,18,18).stroke(stroke(4));const caret=art.line(0,70,0,110).stroke(stroke(3,sky));function draw(p){box.width(72+232*p).cx(180);lens.transform({translateX:180-116*p});caret.x(220-116*p).opacity(p)}',
    'search',
  ),
  vector(
    'b96',
    'Diagram donat|Donut chart',
    'Ringkasan proporsi|Proportion summary',
    'Lubang tengah membuka ruang untuk total tanpa mengubah sudut tiap sektor.|The central hole reveals the total while preserving sector angles.',
    'art.circle(150).center(180,90).fill(mint);art.path("M180 90V15A75 75 0 0 1 255 90Z").fill(red);const hole=art.circle().center(180,90).fill("#f2f8fc");const total=art.text("100").font({size:23,weight:700}).center(180,90).fill(sea);function draw(p){hole.radius(52*p);total.opacity(Math.max(0,3*p-2))}',
    'chart',
  ),
  vector(
    'b97',
    'Peta kepadatan|Density map',
    'Perbandingan wilayah|Regional comparison',
    'Luas wilayah berubah dari luas geografis ke bobot data.|Area shifts from geography to data weight.',
    'const regions=[sky,mint,gold].map(c=>art.polygon().fill(c).stroke(stroke(3,ink)));function draw(p){const a=75+59*p,b=198+62*p;regions[0].plot([[34,62],[a,24],[a+27,89],[a,154],[34,120]]);regions[1].plot([[a,24],[b,24],[b-11,104],[b,154],[a,154],[a+27,89]]);regions[2].plot([[b,24],[326,57],[303,142],[b,154],[b-11,104]])}',
    'chart',
  ),
  vector(
    'b98',
    'Ekspresi wajah|Facial expression',
    'Skala kepuasan|Satisfaction scale',
    'Dua pose mulut menghasilkan ekspresi di antaranya.|Two mouth poses define every expression in between.',
    'art.circle(152).center(180,90).fill(gold);[151,209].forEach(x=>art.circle(14).center(x,69).fill(ink));const mouth=art.path().fill("none").stroke(stroke(7,ink));function draw(p){mouth.plot("M141 "+(131-31*p)+"Q180 "+(83+74*p)+" 219 "+(131-31*p))}',
    'selector',
  ),
  vector(
    'b99',
    'Sampel kontur|Contour samples',
    'Persiapan animasi jalur|Path animation setup',
    'Titik tersebar pada jarak yang sama di sepanjang garis lengkung.|Samples sit at equal distances along the curve.',
    'const path=art.path("M24 130C71 -142 206 283 333 44").fill("none").stroke(stroke(3,sky));const dots=list(30,()=>art.circle(9).fill(red));function draw(p){const count=4+Math.round(p*25);dots.forEach((dot,i)=>{const point=path.pointAt(path.length()*i/count);dot.center(point.x,point.y).opacity(i<=count?1:0)})}',
  ),
  vector(
    'b101',
    'Tetesan terpisah|Separating droplets',
    'Simbol pemuatan|Loading symbol',
    'Jembatan cair menyempit hingga kedua tetes terpisah.|A liquid bridge narrows until the drops separate.',
    'const bridge=art.path().fill(mint);const drops=list(2,()=>art.circle(88).fill(mint));function draw(p){const d=21+p*77,a=180-d,b=180+d,h=40-53*p;drops[0].center(a,90);drops[1].center(b,90);bridge.opacity(h>0?1:0).plot("M"+a+" 50Q180 "+(130-2*h)+" "+b+" 50V130Q180 "+(50+2*h)+" "+a+" 130Z")}',
    'progress',
  ),
  vector(
    'b102',
    'Sudut kontinu|Continuous corners',
    'Ikon aplikasi|App icon',
    'Perubahan eksponen memperhalus peralihan sisi ke sudut.|Changing the exponent smooths the transition from side to corner.',
    'const icon=art.polygon().fill(sky);art.polygon("159,55 217,90 159,125").fill(ink);function draw(p){const pow=x=>Math.sign(x)*Math.abs(x)**(1-.69*p);icon.plot(list(200,i=>[180+74*pow(cos(i*PI/100)),90+74*pow(sin(i*PI/100))]))}',
  ),
  vector(
    'b107',
    'Distorsi kisi|Grid distortion',
    'Koreksi gambar|Image correction',
    'Simpul di pusat terangkat lebih jauh daripada tepinya.|The center rises farther than the boundary.',
    'const lines=list(18,i=>art.polyline().fill("none").stroke(stroke(2,i<9?sky:mint)));function draw(p){const point=(x,y)=>[45+34*x,42+15*y-48*p*sin(x*PI/8)*sin(y*PI/8)];lines.forEach((l,i)=>l.plot(list(9,k=>i<9?point(i,k):point(k,i-9))))}',
  ),
  vector(
    'b108',
    'Pita melengkung|Bent ribbon',
    'Editor ilustrasi|Illustration editor',
    'Jalur paralel melengkung tanpa mengubah posisi ujungnya.|Parallel paths bend while keeping their endpoints fixed.',
    'const paths=list(6,i=>art.path().fill("none").stroke(stroke(8,i%2?sky:mint)));function draw(p){paths.forEach((path,i)=>path.plot("M47 "+(93+i*12)+"q133 "+(-155*p)+" 266 0"))}',
  ),
  vector(
    'b109',
    'Kisi segitiga|Triangular lattice',
    'Penyusunan pola|Pattern design',
    'Baris bergeser selang-seling untuk membentuk kisi segitiga.|Alternating rows shift to form a triangular lattice.',
    'const nodes=list(45,()=>art.circle(15).fill(mint));function draw(p){nodes.forEach((node,i)=>{const y=Math.floor(i/9);node.center(36+i%9*34+(y%2)*17*p,22+y*(34-4.55*p))})}',
  ),
  vector(
    'b110',
    'Campuran bentuk|Shape blend',
    'Pemodelan siluet|Silhouette modeling',
    'Bobot berpindah dari bintang ke kelopak melalui lingkaran.|The shape blends from a star to petals through a circle.',
    'const flower=art.polygon().fill(red);art.circle(38).center(180,90).fill(gold);function draw(p){flower.plot(list(120,i=>{const a=i*PI/60,r=55+Math.max(0,1-p*2)*23*(2*Math.abs((i%24)/12-1)-1)+Math.max(0,p*2-1)*18*cos(8*a);return [180+r*cos(a),90+r*sin(a)]}))}',
  ),
  vector(
    'p51',
    'Buka rincian|Expand details',
    'Kontrol akordeon|Accordion control',
    'Garis vertikal berputar hingga menyatu dengan garis horizontal.|The upright stroke rotates until both lines coincide.',
    'art.circle(137).center(180,90).fill(sea);art.line(141,90,219,90).stroke(stroke(9));const line=art.line(180,51,180,129).stroke(stroke(9));function draw(p){line.transform({rotate:90*p,origin:[180,90]})}',
    'button',
  ),
  vector(
    'p64',
    'Siang dan malam|Day and night',
    'Pemilih tema|Theme selector',
    'Sinar memendek dan cakram berubah menjadi bulan sabit.|Rays shorten and the disk becomes a crescent.',
    'const rays=list(10,()=>art.line().stroke(stroke(6,sea)));art.circle(93).center(180,90).fill(sky);const mask=art.circle(90).fill("#ffffff").stroke(stroke(2,sea));function draw(p){rays.forEach((l,i)=>{const a=i*PI/5,x=cos(a),y=sin(a),r=75-20*p;l.plot(180+55*x,90+55*y,180+r*x,90+r*y).opacity(1-p)});mask.center(320-113*p,63)}',
    'switch',
  ),
  vector(
    'p65',
    'Kedipan mata|Eye blink',
    'Visibilitas kata sandi|Password visibility',
    'Kelopak menutup bersamaan dengan menyusutnya pupil.|The eyelid closes as the pupil contracts.',
    'const lid=art.path().stroke(stroke(8,sky)).fill("none");const iris=art.circle().center(180,90).fill(mint);function draw(p){const h=105*(1-p);lid.plot("M74 90Q180 "+(90-h)+" 286 90Q180 "+(90+h)+" 74 90");iris.radius(30*(1-p))}',
    'button',
  ),
]
