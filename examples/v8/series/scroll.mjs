import { series } from './core.mjs'
import { range, picture, photos, paths } from '../lesson.mjs'

const groups = [
  [
    62,
    'Sticky Scrollytelling',
    'Perjalanan tiga bab|Three-chapter stories',
    [
      ['Tumpukan bab|Chapter stack', 'y=-105*clamp(-z);x=i*3;tilt=i*4'],
      ['Lembar sisip|Slide in', 'x=110*clamp(z);layer=i+1;y=i*4'],
      ['Jendela tetap|Pinned window', 'cut="inset(0 "+clamp(z)*100+"% 0 0)";layer=i+1'],
      ['Tirai bab|Chapter curtain', 'cut="inset("+clamp(z)*100+"% 0 0)";layer=i+1;y=-12*z'],
      ['Pergantian sisi|Side exchange', 'x=90*z;tilt=z*16'],
      ['Halaman buku|Book page', 'ry=clamp(-z)*-114;origin="left";x=i*3'],
      ['Keluar dari fokus|Focus shift', 'zoom=1+clamp(-z)*.6;alpha=1-clamp(-z);blur=clamp(-z)*14'],
      ['Kartu bergeser|Sliding cards', 'y=73*z;x=z*22;tilt=-6*z'],
    ],
  ],
  [
    57,
    'Scroll Path Animation',
    'Etalase koleksi|Collection showcases',
    [
      ['Busur|Arc', 'x=104*sin(z);y=75*(1-cos(z));tilt=z*31'],
      ['Gelombang|Wave', 'x=88*z;y=29*sin(z*3);tilt=12*cos(z*3)'],
      ['Lingkaran|Circle', 'x=62*sin(z*2);y=48*(1-cos(z*2));tilt=z*90'],
      ['Lintasan S|S curve', 'x=90*z;y=36*sin(z*1.7);ry=z*42'],
      ['Tangga|Staircase', 'x=z*68;y=23*floor(z+.5);tilt=6*sin(z*PI)'],
      ['Kipas|Fan', 'origin="50% 150%";tilt=z*35;y=z*z*6'],
      ['Heliks|Helix', 'x=78*sin(z*1.6);y=z*34;depth=90*(cos(z*1.6)-1)'],
      ['Spiral|Spiral', 'x=90*z*cos(z);y=65*z*sin(z);zoom=1/(1+abs(z))'],
    ],
  ],
  [
    48,
    'Camera Tracking',
    'Tur ruang pamer|Exhibition tours',
    [
      ['Lorong|Corridor', 'x=z*66;depth=-abs(z)*260;ry=z*-55'],
      ['Panggung putar|Turntable', 'x=70*sin(z*1.75);depth=190*(cos(z*1.75)-1);ry=z*66'],
      ['Sudut atas|Overhead', 'y=z*55;rx=52;depth=-abs(z)*160'],
      ['Bidang miring|Tilted plane', 'y=z*41;x=z*66;ry=34;rx=-21;depth=-z*48'],
      ['Perspektif balik|Reverse perspective', 'x=68*z;depth=75*abs(z);ry=-24*z'],
      ['Kubus terbuka|Open cube', 'x=63*sin(z*PI/2);depth=132*(cos(z*PI/2)-1);ry=z*90;tilt=7*sin(p*PI)'],
    ],
  ],
  [
    66,
    'Linked Scrolling',
    'Keterangan foto dan garis waktu|Photo captions and timelines',
    [
      ['Film mendatar|Film strip', 'x=104*z'],
      ['Rel vertikal|Vertical rail', 'y=z*108'],
      ['Lapisan silang|Crossfade', 'alpha=1-clamp(abs(z));zoom=1+.11*z'],
      ['Kartu berlawanan|Opposing slides', 'x=z*(i%2?1:-1)*135;alpha=1-clamp(abs(z)*.85)'],
      ['Perbandingan jendela|Split windows', 'cut="inset(0 "+clamp(z)*100+"% 0 "+clamp(-z)*100+"%)"'],
      ['Lensa aktif|Active lens', 'blur=abs(z)*8;x=83*z;zoom=1-clamp(abs(z))*.25'],
      ['Lembar catatan|Note stack', 'tilt=z*20;y=z*13;x=39*z;alpha=1-clamp(abs(z)*.52)'],
      ['Lapisan jauh|Depth planes', 'x=100*z;depth=-200*abs(z);tilt=z*6'],
      ['Gerbang|Gate', 'origin=i%2?"right":"left";ry=90*clamp(abs(z));x=z*38'],
    ],
  ],
  [
    53,
    'Focal Point Cropping',
    'Pemotongan lanskap responsif|Responsive landscape crops',
    [
      ['Bidang potret|Portrait crop', 'cut="inset(0 "+(16+13*sin(p*PI))+"% round 10px)";x=z*62'],
      ['Bidang panorama|Panoramic crop', 'cut="inset("+(8+19*p)+"% 0)";y=z*64'],
      ['Jendela bulat|Circular crop', 'cut="circle("+(22+21*p)+"% at 50% 50%)";x=z*78'],
      ['Bingkai elips|Ellipse crop', 'cut="ellipse("+(25+20*p)+"% "+(50-18*p)+"%)";tilt=z*21;x=70*z'],
      [
        'Dua tepi|Diagonal crop',
        'cut="polygon("+(p*26)+"% 0,100% 0,"+(100-p*26)+"% 100%,0 100%)";x=z*87',
      ],
      ['Zoom fokus|Focal zoom', 'zoom=1+p*.55;alpha=1-clamp(abs(z));cut="inset(12% 18%)"'],
      ['Sudut bergerak|Rounded frame', 'cut="inset(3% round "+(42*p)+"%)";zoom=1-.16*abs(z);y=z*99'],
    ],
  ],
  [
    50,
    'Scroll Snapping',
    'Penelusuran cepat album|Rapid album browsing',
    [
      ['Henti di tengah|Centre snap', 'x=z*101;tilt=velocity*15'],
      ['Henti berlapis|Layered snap', 'x=68*z;zoom=1-.18*clamp(abs(z));blur=abs(velocity)*3'],
      ['Rel miring|Slanted rail', 'x=z*87;y=z*26+velocity*17;ry=velocity*-38'],
      ['Kipas kartu|Card fan', 'origin="bottom";tilt=z*40+velocity*16;x=z*34'],
      ['Tumpukan tegak|Vertical stack', 'y=z*94;rx=velocity*45'],
      ['Dorong ke dalam|Depth snap', 'x=z*68;depth=-180*abs(z)-100*abs(velocity);ry=31*z'],
      ['Pantulan|Rebound', 'x=z*95+velocity*16;zoom=1-.12*abs(velocity);tilt=z*6'],
    ],
  ],
]
const links = [
  [
    'Keterangan aktif|Active caption',
    'Keterangan berganti ketika foto melewati titik tengah.|Captions change at the midpoint between photos.',
    'p*2',
    'note.textContent=titles[active]',
  ],
  [
    'Perjalanan pulang|Return journey',
    'Cari titik saat urutan berbalik menuju awal.|Find the turnaround that brings the sequence home.',
    '2-abs(4*p-2)',
    'note.textContent=titles[active]+" · "+(p<=.5?outbound:inbound)',
  ],
  [
    'Tahan bab tengah|Chapter hold',
    'Foto kedua tetap aktif selama bagian tengah lintasan.|The middle image holds through the central interval.',
    'p<.33?p/.33:p<.67?1:1+(p-.67)/.33',
    'note.textContent=active===1?"Ⅱ · "+titles[active]:titles[active]',
  ],
  [
    'Lompati tengah|Skip a chapter',
    'Bandingkan dua titik ujung dengan menghilangkan perhentian tengah.|Compare endpoints by removing the middle stop.',
    'p*2',
    'cards[1].hidden=true;note.textContent=titles[p<.5?0:2]',
  ],
  [
    'Urutan cermin|Mirror order',
    'Lihat dua sisi bertemu lalu berganti posisi.|See the outer images converge and exchange places.',
    '2*p',
    'note.textContent=titles[active]+" / "+titles[2-active]',
  ],
  [
    'Langkah bab|Chapter steps',
    'Langkah diskret menjaga posisi sampai batas bab dilewati.|Discrete stops hold the view until a chapter boundary.',
    'Math.round(2*p)',
    'note.textContent=(active+1)+" / 3 · "+titles[active]',
  ],
  [
    'Tinjauan serentak|Contact sheet',
    'Kartu menyebar menjadi lembar kontak sebelum menyatu kembali.|Prints open into a contact sheet before rejoining.',
    '2*p',
    'note.textContent=titles.join(" · ")',
  ],
  [
    'Garis waktu|Progress rail',
    'Indikator dan foto berjalan bersama, dengan penekanan pada awal dan akhir.|Track progress against a smooth acceleration and deceleration.',
    '1-cos(p*PI)',
    'note.textContent=Math.round(50*q)+"% · "+titles[active]',
  ],
]
export const scroll = series({
  key: 'R1',
  meta: 'a scroll card scroll',
  groups,
  actions: links,
  instruction:
    'Gulir di bidang foto atau geser posisi.|Scroll inside the photo area or scrub the position.',
  risk: 'Hindari mengambil alih gulir halaman utama.|Do not intercept page scrolling.',
  alternative: 'Sediakan urutan gambar tanpa transformasi.|Offer a linear sequence of stills.',
  render: ({ g, t, f, act, a, b }) => ({
    assets: paths,
    body: `<div id="track" tabindex="0" role="region" aria-label="${t('Gulir foto', 'Scroll photos')}"><div class="view">${photos.map((p) => `<figure>${picture(p)}</figure>`).join('')}<div class="note"></div></div></div>`,
    controls: range(t('Posisi perjalanan', 'Journey position'), 0),
    css: `#track{width:100%;height:clamp(14rem,51vw,19rem);overflow:auto;${g === 5 ? 'scroll-snap-type:y proximity;' : ''}}#track:focus-visible{outline-offset:-5px;outline-color:var(--accent)}.view{height:100%;position:sticky;top:0;display:grid;place-items:center;perspective:680px;overflow:clip}#track:after,#track:before{display:block;scroll-snap-align:start}#track:after{content:"";height:190%}figure{margin:0;position:absolute;top:12%;width:55%;height:65%;padding:4px;background:white;border-radius:var(--field);outline:1px solid var(--line);overflow:hidden}img{width:100%;height:100%;object-fit:cover;border-radius:7px}.note{position:absolute;bottom:4%;padding:.3rem .7rem;font-size:clamp(.76rem,3cqi,.9rem);border-radius:2rem;z-index:10;background:white;outline:1px solid var(--line);color:var(--accent);font-variant-numeric:tabular-nums;font-weight:750}`,
    js: `const track=one('#track'),level=one('#level'),note=one('.note'),cards=all('figure')
 const titles=${JSON.stringify(t(['Bukit', 'Lembah', 'Pantai'], ['Hill', 'Valley', 'Coast']))}
 const outbound='${t('Pergi', 'Outward')}',inbound='${t('Pulang', 'Return')}'
 const {abs,cos,sin,PI,floor}=Math
 let velocity=0,previous=0,endTimer
 function refresh(){
 const p=clamp(track.scrollTop/Math.max(1,track.scrollHeight-track.clientHeight))
 level.value=Math.round(p*100)
 const q=${act[2]},active=Math.round(q)
 ${act[3]}
 cards.forEach((card,i)=>{
 let z=${a === 3 ? '(i-q)*.5' : a === 4 ? '(i-1)*(1-q)' : 'i-q'},x=0,y=0,zoom=1,alpha=1,tilt=0,depth=0,rx=0,ry=0,origin='center',cut='none',blur=0,layer=4-Math.round(abs(z)*2)
 ${
   g === 3 && b === 4 && a === 5
     ? 'const left=i<active?i*18:i===active?active*18:100-(3-i)*18;const width=i===active?64:18;cut="inset(0 "+(100-left-width)+"% 0 "+left+"%)"'
     : f[1]
 }
 ${a === 6 ? 'const spread=sin(p*PI);zoom*=1-.55*spread;x=x*(1-spread)+(i-1)*58*spread;y*=1-spread;alpha=Math.max(alpha,spread);tilt*=1-spread;ry*=1-spread;rx*=1-spread;depth*=1-spread;cut=spread>.6?"none":cut' : ''}
 const selected=${a === 3 ? '(p<.5?0:2)' : 'active'}
 card.style.opacity=reduce.matches?Number(i===selected):clamp(alpha)
 card.style.filter=reduce.matches?'none':'blur('+blur+'px)'
 card.style.transformOrigin=origin;card.style.clipPath=reduce.matches?'none':cut;card.style.zIndex=layer
 card.style.transform=reduce.matches?'none':'translate3d('+x+'%,'+y+'%,'+depth+'px) rotate('+tilt+'deg) rotateX('+rx+'deg) rotateY('+ry+'deg) scale('+zoom+')'
 }) }
 const limit=()=>track.scrollHeight-track.clientHeight
 level.oninput=()=>{track.scrollTop=limit()*level.valueAsNumber/100;refresh()}
 track.onscroll=()=>{${
   g === 5
     ? `velocity=Math.tanh((track.scrollTop-previous)/65);previous=track.scrollTop
 clearTimeout(endTimer);endTimer=setTimeout(()=>{const at=clamp(track.scrollTop/limit()+velocity*.14)
 velocity=0;track.scrollTop=limit()*Math.round(at*2)/2;refresh()},160)`
     : ''
 }
 refresh()}
 reduce.onchange=refresh;addEventListener('resize',refresh);addEventListener('pagehide',()=>clearTimeout(endTimer));refresh()`,
  }),
})
