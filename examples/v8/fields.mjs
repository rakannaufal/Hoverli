import { lesson, range, repeat } from './lesson.mjs'

function field(label, js, extra = {}) {
  return {
    engine: 'canvas',
    body: `<canvas width="960" height="540" role="img" aria-label="${label}"></canvas>`,
    js:
      `const canvas=one('canvas'),ctx=canvas.getContext('2d')
const token=key=>getComputedStyle(scene).getPropertyValue('--'+key).trim()
const signal=token('contour-blue'),second=token('accent'),stage=token('canvas')
const hash=i=>{const v=Math.sin(113.7*i+1)*9417.5;return v-Math.floor(v)}
const dot=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
` + js,
    ...extra,
  }
}
export const fields = [
  lesson(
    13,
    'Starfield Warp',
    'o effects section view',
    [
      'Jejak bintang memanjang saat mendekat|Star trails lengthen on approach',
      'Amati kecepatan titik di pusat dan tepi hingga kamera berhenti.|Compare points in the centre and at the edges until the camera stops.',
      'Pembuka tur astronomi|Astronomy tour openings',
      'Proyeksi kedalaman membuat titik dekat melaju lebih jauh dalam waktu yang sama.|Perspective moves nearby points farther in the same time.',
      'Hindari gerakan cepat ke arah pembaca pada halaman informasi.|Avoid rapid movement towards readers on information pages.',
      'Sajikan peta bintang diam.|Show a static star map.',
    ],
    (t) =>
      field(
        t('Lintasan bintang dari pusat', 'Star trails from the centre'),
        `
const stars=Array.from({length:570},(_,i)=>[(hash(i)-.5)*900,(hash(i+600)-.5)*520,hash(i+1300)])
ctx.translate(480,270)
function paint(p){
 const drift=p-Math.sin(p*2*Math.PI)/(2*Math.PI),speed=Math.sin(Math.PI*p)**2
 ctx.clearRect(-480,-270,960,540)
 stars.forEach(([x,y,depth],i)=>{
 const z=.12+((depth+2-drift*1.4)%1),tail=z+.078*speed
 ctx.strokeStyle=ctx.fillStyle=i%6===0?second:i%3===0?signal:'#69afea'
 ctx.globalAlpha=clamp((1.12-z)*3)
 ctx.lineWidth=1.6/z
 ctx.beginPath();ctx.moveTo(x/tail,y/tail);ctx.lineTo(x/z,y/z);ctx.stroke();dot(x/z,y/z,1.2/z)
 })
}`,
        { duration: 3500 },
      ),
  ),
  lesson(
    14,
    'Halftone Wave',
    'e effects image view',
    [
      'Gelombang titik raster|Halftone dots in a wave',
      'Atur amplitudo lalu putar ulang. Pada nol, periksa siluet pegunungan.|Set the amplitude and replay. Check the mountain silhouette at zero.',
      'Ilustrasi cetak bergerak|Animated print illustrations',
      'Diameter titik mengikuti kecerahan ilustrasi dan gelombang tanpa memindahkan pusat titik.|Diameters follow brightness and the wave without moving dot centres.',
      'Titik rapat bisa membentuk pola moiré di layar kecil.|Dense dots can cause moiré on small screens.',
      'Gunakan pola cetak statis.|Use a static print.',
    ],
    (t) =>
      field(
        t('Gunung dan matahari berupa titik', 'Dotted mountains and sun'),
        `
const level=one('#level')
let phase=0
function paint(p){
 phase=p;ctx.clearRect(0,0,960,540)
 for(let y=8;y<540;y+=16)for(let x=8;x<960;x+=16){
 const sun=Math.hypot(x-635,y-202)<146
 const peak=y>160+Math.abs(x-315)*.55+Math.sin(.04*x)*14||y>263+Math.abs(x-750)*.46
 const weight=peak?.72:sun?.92:.19
 const wave=Math.sin(x*.012+y*.022-p*Math.PI*3)*level.valueAsNumber/240
 ctx.fillStyle=peak?signal:sun?second:'#acd5f7'
 dot(x,y,7.7*clamp(weight+wave))
 }}
level.oninput=()=>paint(phase)`,
        { controls: range(t('Amplitudo', 'Amplitude'), 75), duration: 3300 },
      ),
  ),
  lesson(
    15,
    'Fluted Glass',
    'o effects image input',
    [
      'Kaca beralur membiaskan gambar|Ribbed glass refracts the image',
      'Ubah lebar rusuk. Bandingkan lingkaran di kedua sisi batas kaca.|Adjust the rib width. Compare circles on each side of the glass.',
      'Sampul pameran kaca|Glass exhibition covers',
      'Setiap kolom mengambil piksel dari posisi yang dibelokkan kurva rusuk. Judul berada di depan kaca.|Each column samples a curved offset from the original. The title sits above the glass.',
      'Jauhkan kode dan informasi penting dari lapisan lensa.|Keep codes and essential details outside the lens layer.',
      'Gunakan ilustrasi dua bidang.|Use a two-panel illustration.',
    ],
    (t) =>
      field(
        t('Dua cakram di balik kaca', 'Two disks behind glass'),
        `
ctx.fillStyle=signal;dot(395,245,198);ctx.fillStyle=second;dot(673,328,225)
ctx.lineWidth=12;ctx.strokeStyle=stage
for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(405,245,48+24*i,0,Math.PI*2);ctx.stroke()}
const source=canvas.cloneNode();source.getContext('2d').drawImage(canvas,0,0)
const level=one('#level')
function draw(){const w=12+level.valueAsNumber
 ctx.clearRect(0,0,960,540)
 ctx.drawImage(source,0,0,442,540,0,0,442,540)
 for(let x=442;x<960;x++){
 const u=((x-442)%w)/w
 const sample=x+Math.sin((u-.5)*Math.PI)*w*.37
 ctx.drawImage(source,Math.min(959,Math.max(0,Math.round(sample))),0,1,540,x,0,1,540)
 ctx.fillStyle='rgba(255,255,255,'+(.42*(1-u)**7)+')'
 ctx.fillRect(x,0,1,540)
 }}
level.oninput=draw;draw()
const title=document.createElement('strong');title.textContent='${t('Optika', 'Optics')}';scene.append(title)`,
        {
          controls: range(t('Lebar rusuk', 'Rib width')),
          css: `strong{position:absolute;left:4%;bottom:6%;font-size:clamp(1.5rem,9cqi,3.5rem);letter-spacing:-.05em;padding:.07em .35em;background:var(--paper);color:var(--accent);border-radius:var(--field)}`,
        },
      ),
  ),
  lesson(
    16,
    'Code Rain',
    'o effects text view',
    [
      'Kolom karakter berjatuhan|Falling character columns',
      'Ikuti kepala biru tua tiap kolom sampai jejaknya hilang.|Follow the deep blue tip of each column until its trail fades.',
      'Latar pembuka acara pemrograman|Coding event title backdrops',
      'Tiap kolom dihitung dari waktu berlalu sehingga panjang jejak tidak bergantung pada laju gambar.|Elapsed time controls each column so trail length is independent of frame rate.',
      'Jangan letakkan teks bacaan di atas karakter lain.|Do not overlap the effect with body copy.',
      'Gunakan satu bingkai terminal.|Use one terminal still.',
    ],
    (t) =>
      field(
        t('Deret kode berjatuhan', 'Cascading code'),
        `
ctx.font='bold 27px monospace';ctx.textAlign='center'
function paint(p){ctx.clearRect(0,0,960,540)
 for(let i=0;i<40;i++){
 const life=(hash(i)+p*(.75+hash(i+50)))%1
 const head=life*37, length=6+Math.floor(hash(i+95)*8)
 for(let j=0;j<length;j++){
 ctx.globalAlpha=(1-j/length)**1.15
 ctx.fillStyle=j===0?'#132033':i%4===1?second:signal
 const row=Math.floor(head)-j
 ctx.fillText('01<>/+AB#'[Math.floor(hash(i*70+row)*9)],12+i*24,row*24)
 }
 }}`,
        { duration: 4300 },
      ),
  ),
  lesson(
    17,
    'Sunset Stripes',
    'n vector section view',
    [
      'Matahari tenggelam di balik garis|Sun setting behind stripes',
      'Bandingkan lebar celah dekat cakrawala dan di atasnya.|Compare the openings at the horizon and above it.',
      'Pembuka poster konser senja|Dusk concert poster openings',
      'Celah yang kian tipis memotong bagian cakram yang melintas di belakangnya.|Narrowing apertures crop the disc as it passes behind them.',
      'Jangan tempatkan informasi waktu di dalam potongan.|Keep event times outside the slices.',
      'Gunakan ilustrasi senja diam.|Use a still sunset illustration.',
    ],
    (t) => ({
      body: `<svg viewBox="0 0 600 320" role="img" aria-label="${t('Matahari bergaris', 'Striped sun')}"><defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="var(--contour-blue)"/><stop offset="1" stop-color="var(--second)"/></linearGradient><clipPath id="slits"><rect width="600" height="125"/>${repeat(14, (i) => `<rect width="600" y="${125 + 16 * i - 0.38 * i * i}" height="${Math.max(2, 15 - i)}"/>`)}</clipPath></defs><g clip-path="url(#slits)"><circle cx="300" cy="154" r="138" fill="url(#dusk)"/></g><path d="M58 272H542M176 283H424M247 294H353" fill="none" stroke="var(--accent)" stroke-width="2"/></svg>`,
      css: `svg{width:100%}`,
      js: `function paint(p){one('circle').setAttribute('cy',134+123*(1-Math.cos(p*Math.PI))/2)
 all('rect').slice(1).forEach((r,i)=>r.setAttribute('height',Math.max(1,14-i*.94-p*2)))}`,
      duration: 3200,
    }),
  ),
]
