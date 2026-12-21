import { series, objectStyle } from './core.mjs'
import { action, paths, repeat } from '../lesson.mjs'

const groups = [
  [
    44,
    'Product Walkthrough',
    'Tur pengenalan penyunting foto|Photo editor onboarding',
    [
      'Potong persegi|Square crop',
      'Foto panorama|Panoramic crop',
      'Tampilan cermin|Mirror preview',
      'Cetakan monokrom|Monochrome print',
      'Lembar kontak|Contact sheet',
      'Lensa pembesar|Magnifying lens',
      'Kartu pos|Postcard',
    ],
  ],
  [
    47,
    'Dashboard Reveal',
    'Ringkasan jarak perjalanan simulasi|Simulated trip distances',
    [
      'Batang tegak|Column chart',
      'Batang mendatar|Bar chart',
      'Grafik garis|Line chart',
      'Grafik area|Area chart',
      'Diagram titik|Dot plot',
      'Grafik tangga|Step chart',
      'Grafik radial|Radial chart',
    ],
  ],
  [
    44,
    'Editorial Layout',
    'Sampul jurnal perjalanan|Travel journal covers',
    [
      'Foto sampul|Cover image',
      'Kolom koran|Newspaper columns',
      'Kisi asimetris|Asymmetric grid',
      'Foto sisipan|Inset image',
      'Layar terbelah|Split screen',
      'Pita foto|Filmstrip',
      'Bingkai cetak|Print border',
    ],
  ],
  [
    41,
    'Product Showcase',
    'Pemilihan format cetak foto|Photo print options',
    [
      'Cetak tiga panel|Triptych',
      'Tumpukan cetak|Print stack',
      'Cetakan lingkaran|Circular print',
      'Poster vertikal|Portrait poster',
      'Lipat tiga|Trifold',
      'Buku foto|Photo book',
    ],
  ],
  [
    44,
    'Feature Diagram',
    'Peta jalur perjalanan contoh|Sample trail maps',
    [
      'Hub dan cabang|Hub and spoke',
      'Lintasan melingkar|Circuit',
      'Pohon rute|Route tree',
      'Zigzag|Zigzag',
      'Jalur sejajar|Parallel paths',
      'Lintasan spiral|Spiral path',
      'Jaringan penuh|Complete graph',
    ],
  ],
  [
    45,
    'Instant Search',
    'Pencarian koleksi foto|Photo library search',
    [
      'Awal kata|Prefix search',
      'Sebagian kata|Substring search',
      'Urutan huruf|Subsequence search',
      'Semua kata|All terms',
      'Salah satu kata|Any term',
      'Panjang kata|Word length',
      'Huruf awal|Initials',
    ],
  ],
]
const actions = [
  [
    'Sorot pilihan|Spotlight',
    'Pilihan mengganti bidang utama.|The selection replaces the main view.',
    'order=[i]',
  ],
  [
    'Bandingkan|Compare',
    'Letakkan pilihan di samping acuan pertama.|Place a selection beside the first reference.',
    'order=i===0?[0]:[0,i]',
  ],
  [
    'Jejak pilihan|Selection history',
    'Sandingkan pilihan sekarang dan sebelumnya.|Pair the current selection with the previous one.',
    'order=i===active?[i]:[active,i]',
  ],
  [
    'Tampilkan bertahap|Progressive disclosure',
    'Pilih batas terakhir untuk menampilkan rangkaian dari awal.|Pick the last visible item in a sequence starting at the beginning.',
    'order=ids.slice(0,i+1)',
  ],
  [
    'Sematkan di depan|Move to front',
    'Pindahkan pilihan ke depan dan pertahankan urutan sisanya.|Bring a selection to the front and keep the remaining order.',
    'order=[i,...order.filter(k=>k!==i)]',
  ],
  [
    'Susun berputar|Rotate sequence',
    'Susun ulang dari pilihan, lalu kembali ke awal.|Start with the selection and wrap back to the beginning.',
    'order=ids.slice(i).concat(ids.slice(0,i))',
  ],
  [
    'Pilih beberapa|Multiple selection',
    'Tekan kembali untuk melepas satu item dari perbandingan.|Press again to remove an item from the comparison.',
    'order=order.includes(i)?order.filter(k=>k!==i):[...order,i]',
  ],
]
const layouts = [
  [
    'width:min(78%,9rem);aspect-ratio:1;height:auto;margin:auto',
    'height:5rem',
    'transform:scaleX(-1)',
    'filter:grayscale(1);border:5px solid white',
    'width:48%;height:4.5rem;display:inline-block;margin:1%',
    'clip-path:circle(40%);transform:scale(1.3)',
    'border:6px solid white;border-bottom-width:20px;transform:rotate(-5deg);margin:10% auto;width:75%',
  ],
  [],
  [
    'height:10rem;border-radius:4px',
    'width:47%;margin:1.5%;display:inline-block;height:9rem',
    'height:4rem;width:48%;margin:1%;display:inline-block}.tile img:first-child{width:98%;height:6rem',
    'height:10rem}.tile img+img{position:absolute;bottom:2.7rem;right:5%;width:42%;height:5rem;border:3px solid white',
    'height:9rem;width:50%;display:inline-block',
    'height:6rem;width:33.33%;display:inline-block;border:2px solid var(--stage)',
    'width:86%;margin:0 auto;border:10px solid #fff;height:9rem',
  ],
  [
    'display:inline-block;width:32%;margin:.6%;height:8rem',
    'transform:rotate(-8deg);width:73%;border:4px solid white;margin:10% auto}.tile img+img{position:absolute;top:0;left:12%;transform:rotate(8deg)',
    'border-radius:50%;width:8rem;max-width:95%;aspect-ratio:1;height:auto;margin:auto',
    'width:67%;height:10rem;border:4px solid white;margin:auto',
    'display:inline-block;width:33%;height:8rem;transform:skewY(10deg)}.tile img:nth-child(2){transform:skewY(-10deg);filter:brightness(.7)',
    'width:50%;height:8rem;display:inline-block;transform:skewY(5deg);border:3px solid white}.tile img+img{transform:skewY(-5deg)',
  ],
]
const counts = [[1, 1, 1, 1, 4, 1, 1], [], [1, 2, 3, 2, 2, 3, 1], [3, 2, 1, 1, 3, 2]]
const filters = [
  'title.startsWith(q)',
  'title.includes(q)',
  'Array.from(title).reduce((n,c)=>n+Number(q[n]===c),0)===q.length',
  'words.every(w=>title.includes(w))',
  'words.some(w=>title.includes(w))',
  'title.split(" ").some(w=>w.length===q.length)',
  'title.split(" ").map(w=>w[0]).join("").startsWith(q)',
]
const graphs = [
  'v.map((n,j)=>shape("rect",{x:8+j*20,y:95-n,width:12,height:n,rx:3})).join("")',
  'v.map((n,j)=>shape("rect",{x:4,y:j*20+4,height:12,width:n,rx:3})).join("")',
  'shape("polyline",{...outline,points})',
  'shape("polygon",{points:"8,95 "+points+" 92,95"})',
  'v.map((n,j)=>shape("circle",{cx:8+j*21,cy:95-n,r:6})).join("")',
  'shape("path",{...outline,d:"M4 "+(95-v[0])+v.map((n,j)=>"H"+(10+j*20)+"V"+(95-n)).join(" ")})',
  'v.map((n,j)=>shape("circle",{...outline,cx:50,cy:50,r:10+8*j,pathLength:100,"stroke-dasharray":n+" 100"})).join("")',
]
const networks = [
  [
    [50, 50],
    [10, 45],
    [40, 10],
    [90, 35],
    [75, 90],
    [20, 85],
  ],
  [
    [50, 10],
    [85, 30],
    [85, 70],
    [50, 90],
    [15, 70],
    [15, 30],
  ],
  [
    [50, 10],
    [25, 45],
    [75, 45],
    [10, 88],
    [45, 88],
    [85, 88],
  ],
  [
    [10, 15],
    [80, 15],
    [20, 45],
    [90, 45],
    [10, 86],
    [85, 86],
  ],
  [
    [10, 20],
    [50, 20],
    [90, 20],
    [10, 80],
    [50, 80],
    [90, 80],
  ],
  [
    [10, 90],
    [10, 10],
    [90, 10],
    [90, 80],
    [35, 80],
    [35, 45],
  ],
  [
    [10, 20],
    [50, 10],
    [90, 20],
    [10, 80],
    [50, 90],
    [90, 80],
  ],
]
function art(g, b, t) {
  if (g === 1)
    return `const v=[[20,54,36,78,56],[72,36,41,32,84],[32,80,60,49,21]][k],points=v.map((n,j)=>(8+j*21)+','+(95-n)).join(' ')
 const outline={fill:"none",stroke:"currentColor","stroke-width":4}
 const shape=(tag,attrs)=>'<'+tag+' '+Object.entries(attrs).map(([name,value])=>name+'="'+value+'"').join(' ')+'/>'
 tile.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true">'+(${graphs[b]})+'</svg>'
 caption+=' · '+v.reduce((n,x)=>n+x,0)+' km'`
  if (g === 4)
    return `const coords=${JSON.stringify(networks[b])},focus=[1,3,5][k]
 let svg=''
 coords.forEach(([x,y],j)=>{for(let h=0;h<j;h++){
 if(${['h===0', 'j-h===1||j-h===5', 'Math.floor((j-1)/2)===h', 'j-h===1', 'j-h===1&&j!==3', 'j-h===1', 'true'][b]})svg+='<line x1="'+x+'" y1="'+y+'" x2="'+coords[h][0]+'" y2="'+coords[h][1]+'" stroke="'+(focus===h||focus===j?'var(--second)':'currentColor')+'" stroke-width="2"/>'}})
 coords.forEach(([x,y],j)=>svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(focus===j?9:4)+'" fill="'+(focus===j?'var(--second)':'currentColor')+'"/>')
 tile.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true">'+svg+'</svg>'
 caption+=' · #'+(focus+1)`
  return `for(let j=0;j<${counts[g]?.[b] || 1};j++){
 const img=new Image();img.alt='';img.onerror=()=>{img.hidden=true;one('output').textContent='${t('Gambar tidak tersedia', 'Image unavailable')}'};img.src=photos[${g === 3 && [0, 4, 5].includes(b) ? 'k' : '(k+j)%3'}]
 ${g === 3 && [0, 4, 5].includes(b) ? `img.style.objectPosition=(j*100/${counts[g][b] - 1})+'% 50%'` : ''}
 tile.append(img)}`
}
export const heroes = series({
  key: 'R6',
  meta: 'p layout section press explore',
  groups,
  actions,
  instruction: (g, _a, b) =>
    g === 5
      ? [
          'Ketik awal nama lalu pilih hasil.|Type a prefix and select a result.',
          'Ketik potongan nama lalu pilih hasil.|Enter part of a name and select a result.',
          'Ketik huruf secara berurutan lalu pilih.|Enter letters in order and select.',
          'Ketik beberapa potongan nama berspasi.|Enter multiple fragments separated by spaces.',
          'Pisahkan pilihan kueri dengan spasi.|Separate query options with spaces.',
          'Ketik kata sepanjang salah satu kata judul.|Type a word matching the length of a title word.',
          'Ketik inisial nama dua kata.|Type the initials of a two-word name.',
        ][b]
      : 'Pilih dua lokasi secara bergantian.|Choose two locations in turn.',
  risk: 'Hindari menyembunyikan navigasi saat isi berubah.|Keep navigation visible during changes.',
  alternative: 'Tampilkan daftar lokasi beserta keterangannya.|List the locations with their captions.',
  render: ({ g, b, a, t, label }) => {
    const titles = t(
      ['Puncak utara', 'Lembah sunyi', 'Pantai timur'],
      ['North peak', 'Quiet valley', 'East coast'],
    )
    const images = g !== 1 && g !== 4
    return {
      assets: images ? paths : [],
      body: `<div class="spread"></div><output></output>`,
      controls: `${g === 5 ? `<label>${label}<input type="search" autocomplete="off"></label>` : ''}<div class="tools">${repeat(3, (i) => action(titles[i].replace(/ (.+)$/, '<span> $1</span>'), 'location' + i))}${action(t('Atur ulang', 'Reset'), 'reset')}</div>`,
      css:
        objectStyle +
        `.scene{padding:1rem .7rem;gap:1rem;align-content:center}.spread{display:flex;align-items:center;justify-content:center;width:100%;gap:1.5%}.tile{position:relative;text-align:center;min-width:0;flex:1;line-height:0;color:var(--signal);overflow:hidden}.tile img{display:block;width:100%;height:8rem;${layouts[g]?.[b] || ''}}.tile svg{width:100%;max-height:9rem;fill:currentColor;display:block}.tile b{display:block;line-height:1.25;margin:.55rem 0;font-size:clamp(.75rem,3cqi,1rem)}.tile.current b{text-decoration:underline;text-underline-offset:.2em;color:var(--second)}input[type=search]{width:100%;min-height:44px;border-radius:12px;padding:.55rem;color:var(--ink);border:1px solid var(--accent);font:inherit}@media(prefers-reduced-motion:no-preference){.tile.current{animation:arrive .28s ease-out}}@keyframes arrive{from{opacity:.5;transform:translateY(8px)}}`,
      js: `const titles=${JSON.stringify(titles)},ids=[0,1,2],buttons=ids.map(i=>one('#location'+i)),spread=one('.spread'),query=one('input'),photos=${JSON.stringify(images ? paths : [])}
 let order,active
 function paint(){
 spread.replaceChildren(...order.map(k=>{
 const tile=document.createElement('article');tile.className='tile'+(active===k?' current':'')
 tile.dataset.key=k;let caption=titles[k]
 ${art(g, b, t)}
 const text=document.createElement('b');text.textContent=caption;tile.append(text);return tile}))
 buttons.forEach((el,k)=>el.setAttribute('aria-pressed',String(${a === 6 ? 'order.includes(k)' : 'active===k'})))
 one('output').textContent=order.length?order.length+' / 3 · ${label}':'${t('Pilih lokasi', 'Select a location')}'
 }
 buttons.forEach((el,i)=>el.onclick=()=>{${actions[a][2]};active=i;paint()})
 ${
   g === 5
     ? `query.oninput=()=>{const q=query.value.trim().toLowerCase(),words=q.split(/\\s+/)
 buttons.forEach((el,i)=>{const title=titles[i].toLowerCase();el.hidden=!!q&&!(${filters[b]})})
 if(buttons.every(el=>el.hidden))one('output').textContent='${t('Tidak ada hasil', 'No matches')}' 
 else one('output').textContent=buttons.filter(el=>!el.hidden).length+' / 3 · ${t('Hasil pencarian', 'Search results')}' }`
     : ''
 }
 function reset(){active=0;order=${[4, 5].includes(a) ? 'ids.slice()' : '[0]'};buttons.forEach(el=>el.hidden=false);if(query)query.value='';paint()}
 one('#reset').onclick=reset;reset()`,
    }
  },
})
