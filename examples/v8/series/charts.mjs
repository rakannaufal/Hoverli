import { series, objectStyle } from './core.mjs'
import { range, action } from '../lesson.mjs'

const data = [
  [
    'Perubahan bersih|Net change',
    'Bandingkan selisih antartitik.|Compare differences between adjacent samples.',
    'y.map((v,i)=>v-(y[i-1]??0))',
  ],
  [
    'Akumulasi|Running total',
    'Setiap titik menambahkan kontribusi sebelumnya.|Each point accumulates earlier contributions.',
    'y.map((_,i)=>sum(y.slice(0,i+1)))',
  ],
  [
    'Rata-rata bergerak|Moving average',
    'Ratakan lonjakan menggunakan tiga sampel terakhir.|Smooth peaks with the last three samples.',
    'y.map((_,i)=>mean(y.slice(Math.max(0,i-2),i+1)))',
  ],
  [
    'Selisih dari rata-rata|Deviation from the mean',
    'Periksa jarak setiap titik dari rata-rata global.|Inspect each sample against the overall mean.',
    'y.map(v=>v-mean(y))',
  ],
  [
    'Peringkat|Rank',
    'Ikuti perpindahan peringkat saat nilai berubah.|Follow rank changes as values cross.',
    'y.map(v=>1+y.filter(w=>w>v).length)',
  ],
  [
    'Rentang lokal|Local range',
    'Ukur rentang sampel di sekitar setiap titik.|Measure the range around each observation.',
    'y.map((_,i)=>{const a=y.slice(Math.max(0,i-1),i+2);return Math.max(...a)-Math.min(...a)})',
  ],
]
const groups = [
  [
    28,
    'Dynamic Axis',
    'Data yang melewati nol|Values crossing zero',
    ['Batang|Bars', 'Garis|Line', 'Luas|Area', 'Titik bertangkai|Lollipop', 'Tangga|Step line'],
  ],
  [
    31,
    'Linked Selection',
    'Pemeriksaan deret data|Series inspection',
    [
      'Di atas ambang|Above threshold',
      'Di bawah ambang|Below threshold',
      'Dalam rentang|Inside band',
      'Peringkat teratas|Top ranks',
      'Awal rentang|Range prefix',
      'Tetangga terdekat|Nearest neighbours',
    ],
  ],
  [
    25,
    'Map Zoom',
    'Peta lokasi pengamatan|Station maps',
    [
      'Lingkaran proporsional|Proportional circles',
      'Jejak stasiun|Station trail',
      'Batang lokasi|Location bars',
      'Kisi wilayah|Region grid',
      'Label terpilih|Selected marker',
    ],
  ],
  [
    30,
    'Distribution Plot',
    'Distribusi sampel|Sample distributions',
    [
      'Histogram|Histogram',
      'Titik bertumpuk|Stacked dots',
      'Frekuensi kumulatif|Cumulative frequency',
      'Kepadatan|Density curve',
      'Sebaran|Strip plot',
    ],
  ],
  [
    24,
    'Uncertainty Visualization',
    'Pengukuran dengan toleransi|Readings with tolerances',
    [
      'Pita prediksi|Prediction band',
      'Batang galat|Error bars',
      'Rentang titik|Range plot',
      'Batas atas dan bawah|Upper and lower bounds',
    ],
  ],
]
const axis = [
  'v.forEach((d,i)=>rect(x(i)-13,Math.min(zero,pos(d)),26,Math.max(1,Math.abs(pos(d)-zero)),d>=0?ink:alt))',
  'line(v.map((d,i)=>[x(i),pos(d)]));marks()',
  'polygon([[x(0),zero],...v.map((d,i)=>[x(i),pos(d)]),[x(7),zero]]);marks()',
  'v.forEach((d,i)=>line([[x(i),zero],[x(i),pos(d)]]));marks()',
  'line(v.flatMap((d,i)=>i?[[x(i),pos(v[i-1])],[x(i),pos(d)]]:[[x(i),pos(d)]]));marks()',
]
const maps = [
  'dot(u,w,5+Math.abs(d)/span*15,tone)',
  'if(i)line([points[i-1],points[i]],ink);dot(u,w,3+14*Math.abs(d)/span,tone);if(d<0)dot(u,w,2,paper)',
  'rect(u-6,w-38*Math.abs(d)/span,12,38*Math.abs(d)/span+2,tone)',
  'rect(28+86*(i%4),18+68*Math.floor(i/4),80,62,tone);rect(30+86*(i%4),70+68*Math.floor(i/4),76*(d-lo)/span,5,paper);label(68+86*(i%4),55+68*Math.floor(i/4),d.toFixed(1),paper)',
  'dot(u,w,5,tone);if(i===focus)label(u,w-14,d.toFixed(1),alt)',
]
const distributions = [
  'bins.forEach((n,i)=>rect(23+i*width,154-n*15,width-4,n*15,ink))',
  'bins.forEach((n,i)=>{for(let j=0;j<n;j++)dot(22+(i+.5)*width,146-j*15,6,ink)})',
  'line(bins.map((n,i)=>[22+(i+.5)*width,154-sum(bins.slice(0,i+1))*15]))',
  'line(Array.from({length:100},(_,i)=>{const h=i/99;return [24+350*h,154-sum(v.map(d=>Math.exp(-1*(((d-lo)/span-h)*count)**2)))*14]}))',
  'v.forEach((d,i)=>dot(24+350*(d-lo)/span,32+15*i,5,i===focus?alt:ink));for(let j=1;j<count;j++)line([[22+j*width,19],[22+j*width,153]],alt)',
]
const interval = [
  'polygon([...up,...down.slice().reverse()]);line(centres);marks()',
  'up.forEach(([u,h],i)=>{line([up[i],down[i]],alt);line([[u-5,h],[u+5,h]],alt);line([[u-5,down[i][1]],[u+5,down[i][1]]],alt)});marks()',
  'up.forEach(([u,h],i)=>{rect(u-6,h,12,down[i][1]-h,ink);dot(u,h,4,alt);dot(...down[i],4,alt)})',
  'line(up);line(down,alt);marks()',
]
export const charts = series({
  key: 'X3',
  meta: 'l data chart input compare',
  groups,
  actions: data,
  instruction: (g) =>
    [
      'Ubah sampel D dan amati sumbu nol.|Change sample D and watch the zero line.',
      'Ubah batas pada grafik dan periksa daftar pilihan.|Change the chart boundary and check the selected list.',
      'Pilih lokasi dengan penggeser.|Select a site with the slider.',
      'Ubah jumlah kelas pada data simulasi.|Change the bins for the sample data.',
      'Sesuaikan batas toleransi.|Adjust the uncertainty limits.',
    ][g],
  risk: 'Data simulasi ini hanya untuk mempelajari bentuk grafik.|These sample values are for chart practice only.',
  alternative: 'Sediakan nilai yang sama dalam tabel teks.|Provide the same values in a text table.',
  render: ({ g, b, t, act, label }) => ({
    light: true,
    body: `<svg viewBox="0 0 400 184" role="img" aria-label="${label}"></svg><output></output>`,
    controls:
      range(
        [
          t('Nilai D', 'Value D'),
          t('Batas seleksi', 'Selection boundary'),
          t('Lokasi', 'Site'),
          t('Kelas', 'Bins'),
          t('Toleransi', 'Tolerance'),
        ][g],
        48,
      ) + action(t('Atur ulang', 'Reset'), 'reset'),
    css:
      objectStyle +
      `.scene{align-content:center}svg{width:97%}output{width:92%;font-size:clamp(.72rem,2.8cqi,.9rem)}`,
    js: `const chart=one('svg'),level=one('#level'),ink='var(--accent)',alt='var(--ink)',paper='var(--paper)'
const sum=a=>a.reduce((s,d)=>s+d,0),mean=a=>sum(a)/a.length
function shape(tag,props){const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [key,v] of Object.entries(props))el.setAttribute(key,v);chart.append(el);return el}
const line=(pts,color=ink)=>shape('polyline',{points:pts.join(' '),stroke:color,'stroke-width':2.5,fill:'none'})
const polygon=pts=>shape('polygon',{points:pts.join(' '),fill:ink,opacity:.42})
const dot=(cx,cy,r,fill)=>shape('circle',{cx,cy,r,fill})
const rect=(x,y,width,height,fill)=>shape('rect',{x,y,width,height,fill,rx:2})
const label=(x,y,text,fill='var(--ink)')=>{shape('text',{x,y,fill,'font-size':13,'text-anchor':'middle','font-weight':700}).textContent=text}
function update(){
 chart.replaceChildren()
 const p=level.valueAsNumber/100,focus=Math.min(7,Math.floor(p*8)),names='ABCDEFGH'
 const y=[12,39,17,${g === 0 ? '100*p-45' : '26'},8,47,33,19],v=${act[2]}
 const lo=Math.min(...v,0),hi=Math.max(...v,0),span=hi-lo||1,zero=152+lo/span*118
 const x=i=>39+46*i,pos=d=>152-(d-lo)*118/span
 function marks(){v.forEach((d,i)=>dot(x(i),pos(d),5,ink))}
 let message=v.map((d,i)=>names[i]+' '+Number(d.toFixed(1))).join(' · ')
 ${g === 0 || g === 1 || g === 4 ? `line([[16,zero],[387,zero]],'var(--line)');label(9,zero+4,'0');v.forEach((_,i)=>label(x(i),177,names[i]))` : ''}
 ${
   [
     axis[b],
     `const bound=lo+p*span
 const chosen=v.map((d,i)=>${['d>=bound', 'd<=bound', 'Math.abs(d-bound)<=span*.22', 'v.filter(w=>w>d).length<Math.min(8,2+focus)', 'i<=focus', 'Math.abs(i-focus)<=1'][b]})
 line(v.map((d,i)=>[x(i),pos(d)]))
 line(${b >= 4 ? '[[x(focus),12],[x(focus),162]]' : '[[16,pos(bound)],[387,pos(bound)]]'},alt)
 v.forEach((d,i)=>{if(chosen[i])rect(x(i)-7,pos(d)-7,14,14,alt);else dot(x(i),pos(d),4,ink)})
 message=names.split('').filter((_,i)=>chosen[i]).join(' · ')||'—'`,
     `const points=[[54,102],[91,52],[167,85],[204,36],[236,130],[296,98],[305,46],[344,121]]
 const [cx,cy]=points[focus],scale=1+p*.35
 const group=shape('g',{transform:'translate(200 92) scale('+scale+') translate('+(-cx)+' '+(-cy)+')'})
 polygon([[9,92],[112,20],[300,10],[396,70],[355,151],[204,165],[82,157]])
 v.forEach((d,i)=>{const [u,w]=points[i],tone=i===focus?alt:ink;${maps[b]}
 })
 ${b !== 3 ? 'while(group.nextSibling)group.append(group.nextSibling)' : 'const grid=Array.from(chart.querySelectorAll("rect")).filter((_,i)=>i%2===0);grid[focus].setAttribute("stroke","white");grid[focus].setAttribute("stroke-width",4)'}
 message=names[focus]+' · '+v[focus].toFixed(1)`,
     `const count=2+Math.round(p*6),bins=Array(count).fill(0),width=356/count
 v.forEach(d=>bins[Math.min(count-1,Math.floor((d-lo)/span*count))]++)
 line([[20,155],[380,155]],'var(--line)')
 ${distributions[b]}
 message=count+' ${t('kelas', 'bins')} · '+bins.join(' / ')`,
     `const delta=2+p*21,centres=v.map((d,i)=>[x(i),pos(d)])
 const up=centres.map(([x,y])=>[x,y-delta]),down=centres.map(([x,y])=>[x,y+delta])
 ${interval[b]}
 message='± '+(delta*span/118).toFixed(1)+' · '+message`,
   ][g]
 }
 one('output').textContent=message
}
level.oninput=update;one('#reset').onclick=()=>{level.value=48;update()};update()`,
  }),
})
