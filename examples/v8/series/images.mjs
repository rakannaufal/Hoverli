import { series, canvas, timeline } from './core.mjs'

const apertures = [
  ['Lingkaran|Circle', 'hypot(x,y)/1.414'],
  ['Belah ketupat|Diamond', '(abs(x)+abs(y))/2'],
  ['Segi enam|Hexagon', 'max(abs(y),.866*abs(x)+.5*abs(y))/1.366'],
  ['Kipas|Fan', '(atan2(y,x)+PI)/TAU'],
  ['Kotak konsentris|Concentric squares', 'max(abs(x),abs(y))'],
  ['Pintu kembar|Double doors', 'abs(x)'],
  ['Jam pasir|Hourglass', 'abs(abs(x)-abs(y))'],
  ['Bintang|Star', 'hypot(x,y)*(.53+.17*cos(5*atan2(y,x)))'],
]
const strips = [
  ['Bilah mendatar|Horizontal blinds', '(j%5)/5'],
  ['Garis diagonal|Diagonal lines', '((i+j)%11)/11'],
  ['Susunan bata|Brickwork', '((i+floor(j/4)%2*5)%10)/10'],
  ['Sisir|Comb', 'j%2?u:1-u'],
  ['Papan catur|Checkerboard', '(floor(i/5)+floor(j/4))%2*.6+u*.4'],
  ['Pita melengkung|Curved bands', '(j+5+floor(4*sin(x*4)))%7/7'],
  ['Tangga|Stairs', '(floor(i/6)+floor(j/4))/15'],
]
const folds = [
  ['Lipatan akordeon|Accordion fold', 'abs(sin(PI*4*u))'],
  ['Lipatan buku|Book fold', '1-abs(x)'],
  ['Peta saku|Pocket map', 'max(abs(sin(3*PI*u)),abs(sin(2*PI*v)))'],
  ['Sudut halaman|Page corner', '(u+v)/2'],
  ['Lipatan silang|Cross fold', 'min(abs(x),abs(y))'],
  ['Kincir|Pinwheel', '(atan2(y,x)+PI)%(PI/2)/(PI/2)'],
  ['Lipatan amplop|Envelope fold', '1-abs(abs(x)+abs(y)-1)'],
]
const film = [
  ['Butiran film|Film grain', 'hash(i+j*97)'],
  ['Vinyet|Vignette', '1-hypot(x,y)/1.414'],
  ['Strip negatif|Negative strip', 'floor(u*5)/6+hash(j)*.16'],
  ['Paparan ganda|Double exposure', '(sin(x*5)*cos(y*4)+1)/2'],
  ['Kebocoran cahaya|Light leak', 'clamp(u+.13*sin(y*5)+.07*hash(j))'],
  ['Layar cetak|Print screen', '((i%4)**2+(j%4)**2)/18'],
  ['Goresan film|Film scratches', 'hash(i)*.88+v*.12'],
  ['Titik bakar|Film burn', 'clamp(hypot(x+.54,y-.38)*.41+.16*hash(i+j*97))'],
]
const organic = [
  ['Gelombang air|Water ripple', 'clamp(hypot(x,y)*.65+.09*sin(15*x+8*y))'],
  ['Tetes tinta|Ink drops', 'clamp(min(hypot(x-.64,y+.3),hypot(x+.45,y-.34))*.8)'],
  ['Daun|Leaf veins', 'clamp(abs(x)*.48+abs(sin(9*y-5*abs(x)))*.28+v*.24)'],
  ['Pusaran|Whirlpool', '(sin(atan2(y,x)*3+9*hypot(x,y))+1)/2'],
  ['Kabut|Fog banks', 'clamp(v+.25*sin(5*x)*cos(6*y)+.09*hash(i*47+j))'],
  ['Bunga|Petals', 'clamp(hypot(x,y)*(.72+.21*cos(7*atan2(y,x))))'],
  ['Gelombang pasir|Sand dunes', 'clamp(v+.18*sin(5*x+3*y)+.13*cos(9*x))'],
  ['Sel|Cell noise', 'hypot((i%9)-4,(j%7)-3)/5'],
]
const letters = [
  ['Huruf berurutan|Letter by letter', 'floor(u*4)/4+v/4'],
  ['Garis dasar|Baseline', '1-v'],
  ['Pusat kata|Word centre', 'abs(x)*.8+v*.2'],
  ['Bidang miring|Slanted face', '(u+1-v)/2'],
  ['Sela huruf|Letter counters', 'abs(sin(4*u*PI))'],
  ['Goresan pena|Pen strokes', '(i%12)/12*.67+v*.33'],
  ['Dua baris|Two rows', 'v<.5?u/2:1-u/2'],
]
const transitions = [
  [
    'Bukaan bertahap|Mask reveal',
    'Periksa batas yang memisahkan bagian terbuka dari latar.|Inspect the edge separating the exposed image from the ground.',
    'ctx.globalAlpha=k',
  ],
  [
    'Pertukaran foto|Image swap',
    'Foto pertama digantikan foto kedua tanpa kehilangan posisi potongan.|A second photo replaces the first at matching crop coordinates.',
    'paintTile(first);ctx.globalAlpha=k',
  ],
  [
    'Peregangan piksel|Pixel stretch',
    'Piksel dari garis tengah melebar hingga tekstur kembali utuh.|Pixels stretch from a centre sample until the texture is restored.',
    'sx+=sw*(1-k)/2;sw=max(.5,sw*k);ctx.globalAlpha=.22+.78*k',
  ],
  [
    'Pembalikan bidang|Tile flip',
    'Balik tiap keping melewati engsel dan amati sisi belakangnya.|Flip each tile around its hinge and inspect the back face.',
    'ctx.translate(w/2,0);ctx.scale(2*k-1,1);ctx.translate(-w/2,0);if(k<.5)image=first',
  ],
  [
    'Mosaik|Mosaic',
    'Keping kecil melebar dari pusat menuju batas yang bersebelahan.|Small tiles expand from their centres to meet adjacent edges.',
    'ctx.translate(w*(1-k)/2,h*(1-k)/2);ctx.scale(k,k)',
  ],
  [
    'Pergeseran pias|Slice displacement',
    'Bandingkan posisi pias yang berlawanan sebelum foto tersambung.|Compare opposing strips before the image reconnects.',
    'ctx.translate((j%2?1:-1)*(1-k)*120,(1-k)*14);ctx.globalAlpha=.18+.82*k',
  ],
  [
    'Pembesaran lokal|Local magnification',
    'Potongan sumber beralih dari area fokus ke bidang penuh.|The sampled crop expands from the focal point to the full frame.',
    'sx=iw*.5+(sx-iw*.5)*(.25+.75*k);sy=ih*.5+(sy-ih*.5)*(.25+.75*k);sw*=.25+.75*k;sh*=.25+.75*k',
  ],
]
export const images = series({
  key: 'R7',
  meta: 'e effects image view',
  actions: transitions,
  groups: [
    [56, 'Aperture Transition', 'Pergantian sampul|Cover transitions', apertures],
    [47, 'Slice Transition', 'Katalog foto|Photo catalogues', strips],
    [46, 'Paper Fold', 'Album lipat|Fold-out albums', folds],
    [53, 'Film Transition', 'Montase analog|Analogue montages', film],
    [52, 'Organic Mask', 'Cerita lanskap|Landscape stories', organic],
    [44, 'Knockout Text', 'Judul pameran fotografi|Photography exhibition titles', letters],
  ],
  instruction: 'Geser maju dan mundur.|Scrub forward and back.',
  risk: 'Jangan potong wajah atau keterangan penting.|Keep faces and essential captions out of moving crops.',
  alternative: 'Tampilkan foto akhir dan keterangannya.|Show the final photo with its caption.',
  render: ({ t, g, f, act, label, task, b }) =>
    timeline(
      t,
      canvas(
        label + ' · ' + task,
        `
const first=new Image(),last=new Image()
let position=.42
for(const image of [first,last]){image.onload=()=>draw(position);image.onerror=()=>{canvas.hidden=true;scene.append('${t('Foto tidak tersedia', 'Image unavailable')}')}}
first.src='ridge.webp';last.src='valley.webp'
function draw(p){
 position=p;if(!first.naturalWidth||!last.naturalWidth)return
 ctx.clearRect(0,0,720,400)
 const cols=48,rows=32,w=720/cols,h=400/rows
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
 const u=(i+.5)/cols,v=(j+.5)/rows,x=u*2-1,y=v*2-1
 const threshold=${f[1]}
 const k=clamp((p-.66*threshold)/.34)
 ctx.save();ctx.translate(i*w,j*h)
 let image=last,iw=last.naturalWidth,ih=last.naturalHeight
 let sx=i*iw/cols,sy=j*ih/rows,sw=iw/cols,sh=ih/rows
 function paintTile(img){const rx=img.naturalWidth/iw,ry=img.naturalHeight/ih
 ctx.drawImage(img,sx*rx,sy*ry,sw*rx,sh*ry,0,0,w+.25,h+.25)}
 ${g === 2 ? 'ctx.translate(0,h/2);ctx.scale(1,.2+.8*k);ctx.translate(0,-h/2)' : g === 3 ? 'ctx.globalAlpha=.45+.55*k' : ''}
 ${act[2]}
 paintTile(image)
 ${g === 3 ? `ctx.fillStyle='rgba(169,215,252,'+(.58*(1-k))+')';ctx.fillRect(0,0,w,h)` : ''}
 ctx.restore()}
 ${
   g === 5
     ? `ctx.globalCompositeOperation='destination-in';ctx.fillStyle='white';ctx.textAlign='center';ctx.font='800 ${b === 6 ? 171 : 246}px "Plus Jakarta Sans",sans-serif'
 ${b === 6 ? `ctx.beginPath();const stamp=document.createElement('canvas');stamp.width=720;stamp.height=400;const ink=stamp.getContext('2d');ink.font=ctx.font;ink.fillStyle='white';ink.textAlign='center';ink.fillText('MATA',360,176);ink.fillText('HARI',360,352);ctx.drawImage(stamp,0,0)` : `ctx.fillText('${t('SENI', 'DUSK')}',360,285,675)`}
 ctx.globalCompositeOperation='source-over'`
     : ''
 }
}
document.fonts.ready.then(()=>draw(position))`,
        { assets: ['ridge.webp', 'valley.webp'] },
      ),
    ),
})

const profiles = [
  [
    'Pusat lensa|Lens centre',
    'Arah gangguan bergantung jarak dari pusat.|Distortion depends on distance from the centre.',
    'Math.abs(u-.5)*2+.08',
  ],
  [
    'Pita berjalan|Travelling band',
    'Satu pita gangguan melintasi gambar.|A moving disturbance crosses the frame.',
    'exp(-19*(u-p)**2)+.06',
  ],
  [
    'Sinyal bertingkat|Stepped signal',
    'Setiap kelompok bergeser sebagai satu unit.|Samples move together in discrete groups.',
    '.18+floor(u*4)/4',
  ],
  [
    'Gelombang pembawa|Carrier wave',
    'Ikuti puncak dan lembah sinyal.|Follow the peaks and troughs of the signal.',
    '.52+.48*sin(12*u+4*p)',
  ],
  [
    'Interferensi|Interference',
    'Dua gelombang saling menambah atau mengurangi.|Two waves reinforce or cancel one another.',
    '.55+.23*cos(9*u-p*4)+.22*sin(21*u+p*2)',
  ],
  [
    'Derau tetap|Fixed noise',
    'Jejak acak tetap di posisi yang sama saat dibalik.|The noise field keeps its position on reversal.',
    '.13+.86*hash(i)',
  ],
]
export const signal = series({
  key: 'R8',
  meta: 'n effects text view',
  actions: profiles,
  groups: [
    [
      16,
      'Chromatic Aberration',
      'Judul video|Video titles',
      [
        'Pemisahan mendatar|Horizontal separation',
        'Pemisahan tegak|Vertical separation',
        'Pemisahan radial|Radial separation',
      ],
    ],
    [
      18,
      'Scanline Distortion',
      'Simulasi layar|Screen simulations',
      ['Baris patah|Torn rows', 'Kolom bergeser|Column drift', 'Baris berselang|Interlaced rows'],
    ],
    [
      13,
      'Signal Interference',
      'Sampul musik|Music covers',
      ['Bingkai luar|Outer frame', 'Ruang negatif|Negative space', 'Garis dasar|Baseline'],
    ],
    [
      16,
      'Block Glitch',
      'Transisi siaran|Broadcast transitions',
      ['Blok bergeser|Block displacement', 'Salinan blok|Block echo', 'Blok terbalik|Inverted blocks'],
    ],
    [
      11,
      'Phosphor Persistence',
      'Tipografi retro|Retro typography',
      ['Jejak mendatar|Horizontal trails', 'Jejak jatuh|Falling trails'],
    ],
    [
      14,
      'Text Decode',
      'Judul berurutan|Sequenced headings',
      [
        'Ganti simbol|Symbol substitution',
        'Huruf berlapis|Overprinted letters',
        'Kisi karakter|Character grid',
      ],
    ],
  ],
  instruction: 'Perlambat efek dengan penggeser.|Slow the effect with the slider.',
  risk: 'Hindari kilatan berulang dan gangguan pada teks penting.|Avoid flashes and distortion on essential copy.',
  alternative: 'Gunakan susunan huruf akhir tanpa gangguan.|Keep the final lettering undistorted.',
  render: ({ t, g, b, label, act, task }) =>
    timeline(
      t,
      canvas(
        label + ' · ' + task,
        `
const buffer=document.createElement('canvas');buffer.width=720;buffer.height=400
const ink=buffer.getContext('2d'),word='${t('SINYAL', 'SIGNAL')}'
let phase=.42
function draw(p){
 phase=p;ctx.clearRect(0,0,720,400)
 ink.clearRect(0,0,720,400);ink.font='800 155px "Plus Jakarta Sans",sans-serif';ink.textAlign='center'
 ink.fillStyle=token('ink');ink.fillText(word,360,255,620)
 const get=(i,u)=>(${act[2]})*(1-p)
 ${
   [
     `for(let i=0;i<72;i++){const u=i/72,d=55*get(i,u);for(let s=-1;s<=1;s+=2){
 ctx.save();ctx.globalAlpha=.65;ctx.shadowColor=s<0?primary:secondary;ctx.shadowBlur=1
 ctx.shadowOffsetX=${b === 1 ? '0' : b === 0 ? 'd*s' : 'd*s*(u-.5)*2'};ctx.shadowOffsetY=${b === 0 ? '0' : 'd*s'}
 ctx.drawImage(buffer,i*10,0,10,400,i*10,0,10,400);ctx.restore()}}ctx.drawImage(buffer,0,0)`,
     `for(let i=0;i<80;i++){const d=90*get(i,i/80);${b === 1 ? 'ctx.drawImage(buffer,i*9,0,9,400,i*9,d,9,400)' : `ctx.drawImage(buffer,0,i*5,720,5,d*${b === 2 ? '(i%2?1:-1)' : 'sin(i*.3)'},i*5,720,5)`}}`,
     `ctx.drawImage(buffer,0,0);ctx.fillStyle=primary;ctx.strokeStyle=secondary;ctx.lineWidth=3
 for(let i=0;i<60;i++){const d=58*get(i,i/60),x=30+i*11
 ${['line(x,64,x,70+d);line(x,336,x,330-d)', 'ctx.fillRect(x,200-d/2,8,d);ctx.fillStyle=i%2?primary:secondary', 'line(x,271,x+8,271+d)'][b]}}`,
     `for(let i=0;i<144;i++){const x=i%16*45,y=floor(i/16)*45,d=76*get(i,i/144);ctx.save();ctx.translate(x,y)
 ${['ctx.translate(d*sin(i),d*cos(i))', 'ctx.globalAlpha=.46;ctx.drawImage(buffer,x,y,45,45,d,0,45,45);ctx.globalAlpha=1', 'ctx.translate(22,0);ctx.scale(cos(PI*d/76),1);ctx.translate(-22,0)'][b]}
 ctx.drawImage(buffer,x,y,45,45,0,0,45,45);ctx.restore()}`,
     `for(let i=0;i<60;i++){for(let k=8;k>=0;k--){const d=k*get(i,i/60)*17;ctx.globalAlpha=1/(k+1);ctx.drawImage(buffer,i*12,0,12,400,i*12+${b ? '0' : 'd'},${b ? 'd' : '0'},12,400)}}ctx.globalAlpha=1`,
     `ctx.textAlign='center';ctx.font='800 120px "Plus Jakarta Sans",sans-serif'
 for(let i=0;i<6;i++){const d=get(i,i/6),x=105+i*102;ctx.fillStyle=secondary
 if(d>.03){ctx.globalAlpha=clamp(d*1.6);${['ctx.fillText("?#%&+!"[i],x,240-76*d)', 'ctx.fillText(word[(i+1)%6],x+50*d,239)', 'for(let j=0;j<3;j++)ctx.fillRect(x-33+j*24,170-d*130,18,120*d)'][b]}}
 ctx.globalAlpha=1-clamp(.9*d);ctx.fillStyle=token('ink');ctx.fillText(word[i],x,240);ctx.globalAlpha=1}`,
   ][g]
 }
}
document.fonts.ready.then(()=>draw(phase))`,
      ),
    ),
})
