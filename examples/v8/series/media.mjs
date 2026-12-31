import { objectStyle, series } from './core.mjs'
import { action, range, paths } from '../lesson.mjs'
const groups = [
  [
    25,
    'Timeline Scrubbing',
    'Pemilihan bingkai video pendek|Short video frame selection',
    [
      ['Bingkai berurutan|Frame stepping', 'p'],
      ['Penanda bab|Chapter snapping', 'Math.round(p*4)/4'],
      ['Putar balik|Reverse playback', '1-p'],
      ['Putar bolak-balik|Ping-pong loop', '1-Math.abs(2*p-1)'],
      ['Gerak lambat di tengah|Midpoint slow motion', '.5+4*(p-.5)**3'],
    ],
  ],
  [
    28,
    'Focal Zoom',
    'Peninjauan detail foto|Photo detail inspection',
    [
      ['Pusat tetap|Fixed centre', '[.5,.5,1+p*2]'],
      ['Panorama|Panorama pan', '[p,.5,2]'],
      ['Gerak vertikal|Vertical pan', '[.5,1-p,2]'],
      ['Zoom diagonal|Diagonal zoom', '[p,p,1+p*3]'],
      ['Zoom ke penunjuk|Pointer zoom', '[x,y,1+p*2]'],
      ['Lintasan melengkung|Curved pan', '[p,1-Math.sin(p*Math.PI),1.7]'],
    ],
  ],
  [
    25,
    'Video Editing',
    'Penyusunan klip pendek|Short clip editing',
    [
      ['Pangkas awal|Trim start', 'frames.slice(Math.round(18*p))'],
      ['Pangkas akhir|Trim end', 'frames.slice(0,24-Math.round(18*p))'],
      ['Sisipkan jeda|Freeze frame', 'frames.flatMap(i=>i===8?Array(1+Math.round(p*15)).fill(i):i)'],
      ['Balik segmen|Reverse segment', 'frames.slice(0,n).reverse().concat(frames.slice(n))'],
      ['Potong tengah|Jump cut', 'frames.filter(i=>i<6||i>=6+Math.round(12*p))'],
    ],
  ],
  [
    30,
    'Image Gallery',
    'Perbandingan lanskap|Landscape comparisons',
    [
      ['Usap gambar|Image wipe', 'rect(0,0,p,1)'],
      ['Tirai horizontal|Horizontal curtain', 'rect(0,0,1,p)'],
      ['Buka tengah|Centre reveal', 'rect((1-p)/2,0,p,1)'],
      [
        'Geser bersama|Push slide',
        'ctx.drawImage(first,-p*w,0,w,h);ctx.drawImage(second,(1-p)*w,0,w,h)',
      ],
      ['Bidik lingkaran|Iris reveal', 'ctx.arc(w*x,h*y,Math.hypot(w,h)*p,0,2*Math.PI)'],
      [
        'Kisi foto|Tiled reveal',
        'for(let j=0;j<12;j++)rect((j%4)/4,Math.floor(j/4)/3,clamp(12*p-j)/4,1/3)',
      ],
    ],
  ],
  [
    20,
    'Waveform Display',
    'Sinyal audio sintetis tanpa suara|Silent synthetic audio signal',
    [
      ['Penguatan|Gain', 's*(.1+p*1.8)'],
      ['Pembatas sinyal|Hard limiter', 'Math.max(-p,Math.min(p,s))'],
      ['Pudar keluar|Fade out', 's*Math.max(0,1-2*u*p)'],
      ['Kompresi rentang|Dynamic range compression', 'Math.sign(s)*Math.pow(Math.abs(s),1/(1+4*p))'],
    ],
  ],
]
const actions = [
  [
    'Simpan posisi|Commit position',
    'Simpan nilai lalu kembalikan nilai sebelumnya.|Save a value, then restore the previous one.',
    'stack.push(saved);if(stack.length>24)stack.shift();saved=p',
    'if(stack.length)saved=stack.pop();p=saved',
  ],
  [
    'Bandingkan dua posisi|Compare positions',
    'Tandai nilai pertama lalu bolak-balik di antara dua nilai.|Mark a first value, then swap between two values.',
    'saved=p',
    '[p,saved]=[saved,p]',
  ],
  [
    'Batasi rentang|Set lower bound',
    'Simpan batas awal dan coba lewati batas itu.|Set a minimum, then try crossing that point.',
    'saved=p;level.min=level.value',
    'level.min=0;saved=0',
  ],
  [
    'Atur titik tengah|Set midpoint',
    'Tandai titik pertama lalu cari tengah antara dua posisi.|Mark a starting point and find the midpoint between two positions.',
    'saved=p',
    'p=(saved+p)/2',
  ],
  [
    'Geser relatif|Relative offset',
    'Simpan jarak dari awal lalu terapkan berulang sampai batas.|Save an offset from zero, then apply repeatedly up to the limit.',
    'saved=p',
    'p=clamp(p+saved)',
  ],
]
const tasks = [
  ['Simpan|Save', 'Urungkan|Undo'],
  ['Tandai|Mark', 'Tukar|Swap'],
  ['Batasi|Limit', 'Lepas|Clear'],
  ['Tandai|Mark', 'Ke tengah|Midpoint'],
  ['Ambil jarak|Set offset', 'Tambahkan|Add'],
]
function drawing(g, f) {
  if (g === 0) return `const n=Math.round(23*(${f[1]}));frame(n,0,0,w,h);detail=(n+1)+' / 24'`
  if (g === 1)
    return `const [fx,fy,zoom]=${f[1]},iw=first.width/zoom,ih=first.height/zoom
 ctx.drawImage(first,(first.width-iw)*fx,(first.height-ih)*fy,iw,ih,0,0,w,h)
 detail=zoom.toFixed(2)+'×'`
  if (g === 2)
    return `const frames=Array.from({length:24},(_,i)=>i),n=1+Math.round(p*23),sequence=${f[1]}
 sequence.forEach((k,i)=>{ctx.fillStyle=i===Math.round(p*(sequence.length-1))?hot:cold
 ctx.fillRect(i*w/sequence.length,h-12,w/sequence.length-2,4+k/3)})
 for(let j=0;j<6;j++)frame(sequence[Math.round(j*(sequence.length-1)/5)],(j%2)*w/2,Math.floor(j/2)*(h-20)/3,w/2-2,(h-20)/3-2)
 detail=sequence.length+' f'`
  if (g === 3)
    return `ctx.drawImage(first,0,0,w,h);ctx.save();ctx.beginPath()
 const rect=(x,y,a,b)=>ctx.rect(x*w,y*h,a*w,b*h)
 ${f[1]}
 ctx.clip();ctx.drawImage(second,0,0,w,h);ctx.restore()`
  return `let peak=0
 for(let j=0;j<150;j++){
 const u=j/149,s=Math.sin(19*u)*.6+Math.sin(76*u)*.24+Math.sin(250*u)*.16
 const sample=${f[1]};peak=Math.max(peak,Math.abs(sample))
 ctx.fillStyle=Math.abs(sample)>1?hot:cold;const amp=2+Math.min(1,Math.abs(sample))*(h-32)
 ctx.fillRect(j*w/150,h/2-amp/2,3.5,amp)}
 detail=peak.toFixed(2)+'×'`
}
export const media = series({
  key: 'X4',
  meta: 't gesture timeline input',
  groups,
  actions,
  instruction: (g, _a, b) =>
    g === 4
      ? 'Geser untuk mengubah gelombang simulasi tanpa suara.|Adjust the simulated waveform without sound.'
      : (g === 1 && b === 4) || (g === 3 && b === 4)
        ? 'Pilih pusat lewat gambar atau tombol panah pada gambar. Geser bilah.|Set the centre with a tap or the arrow keys on the image. Adjust the slider.'
        : 'Geser untuk meninjau perubahan.|Move the slider to preview changes.',
  risk: 'Tandai nilai sementara dan nilai tersimpan secara terpisah.|Distinguish the preview from the stored value.',
  alternative:
    'Sediakan isian angka dengan tombol pengaturan ulang.|Provide numeric entry with a reset button.',
  render: ({ t, l, g, f, a, b, label, act }) => {
    const film = g === 0 || g === 2,
      focus = (g === 1 || g === 3) && b === 4,
      assets = film ? ['shore.webp'] : g === 4 ? [] : paths.slice(0, g === 1 ? 1 : 2)
    return {
      engine: 'canvas',
      assets,
      body: `<canvas width="720" height="${film && g === 0 ? 304 : 400}" role="img" aria-label="${label}" ${focus ? 'tabindex="0"' : ''}></canvas><output></output>`,
      css:
        objectStyle +
        `.scene{min-height:0;padding:.7rem;gap:.75rem}.scene canvas{border-radius:9px;height:auto}.scene output{color:var(--accent);line-height:1.6}canvas[tabindex]{cursor:crosshair}`,
      controls:
        range(label, 40) +
        `<div class="tools">${action(l(tasks[a][0]))}${action(l(tasks[a][1]), 'restore')}${action(t('Atur ulang', 'Reset'), 'reset')}</div>`,
      js: `const canvas=one('canvas'),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,level=one('#level')
 const style=getComputedStyle(scene),hot=style.getPropertyValue('--accent'),cold=style.getPropertyValue('--contour-blue')
 const sources=${JSON.stringify(assets)}.map(src=>{const el=new Image();el.src=src;return el}),[first,second]=sources,stack=[]
 let saved=0,p=.4,x=.5,y=.5,ready=false
 ${film ? 'function frame(n,x,y,w,h){ctx.drawImage(first,0,152*n,360,152,x,y,w,h)}' : ''}
 function paint(){
 if(!ready)return
 level.value=Math.round(p*100);p=level.valueAsNumber/100
 ctx.clearRect(0,0,w,h);let detail=''
 ${drawing(g, f)}
 one('output').textContent='${t('Posisi', 'Position')} '+level.value+'% · ${t('Tanda', 'Mark')} '+Math.round(saved*100)+'%'+(detail?' · '+detail:'')
 ${a === 0 ? 'one("#restore").disabled=!stack.length' : ''}
 }
 level.oninput=()=>{p=level.valueAsNumber/100;paint()}
 one('#action').onclick=()=>{${act[2]};paint()}
 one('#restore').onclick=()=>{${act[3]};paint()}
 one('#reset').onclick=()=>{level.min=0;p=.4;saved=0;x=y=.5;stack.length=0;paint()}
 ${
   focus
     ? `canvas.onclick=e=>{const r=canvas.getBoundingClientRect();x=clamp((e.clientX-r.left)/r.width);y=clamp((e.clientY-r.top)/r.height);paint()}
 canvas.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();x=clamp(x+(e.key==='ArrowRight'?.1:e.key==='ArrowLeft'?-.1:0));y=clamp(y+(e.key==='ArrowDown'?.1:e.key==='ArrowUp'?-.1:0));paint()}`
     : ''
 }
 Promise.all(sources.map(img=>img.decode())).then(()=>{ready=true;paint()}).catch(()=>{one('output').textContent='${t('Gambar tidak tersedia', 'Image unavailable')}'})`,
    }
  },
})
