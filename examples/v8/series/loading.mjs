import { series, objectStyle } from './core.mjs'
import { action, repeat, picture } from '../lesson.mjs'

// Each operation is a script of confirmed units, pending units and recoverable states.
// The visitor advances the simulation. No network or real customer data is involved.
const runs = [
  [
    'Coba ulang|Retry',
    'Pulihkan tahap yang gagal tanpa menghapus hasil yang selesai.|Retry a failed stage while preserving completed work.',
    [
      [0, 0, 0],
      [1, 0, 0],
      [1, -1, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
  ],
  [
    'Kerja paralel|Parallel jobs',
    'Bagian ketiga selesai lebih dahulu dan bagian kedua selesai terakhir.|The third job finishes first and the second finishes last.',
    [
      [0, 0, 0],
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
    ],
  ],
  [
    'Jeda dan lanjut|Pause and resume',
    'Hentikan antrean saat berkas pertama baru setengah siap.|Pause the queue while the first file is half ready.',
    [
      [0, 0, 0],
      [0.5, 0, 0],
      [0.5, 0, 0, 'pause'],
      [1, 0.5, 0],
      [1, 1, 1],
    ],
  ],
  [
    'Dari memori|Cache hit',
    'Bagian tersimpan melewati antrean dan mendahului bagian baru.|Cached sections skip the queue ahead of new work.',
    [
      [0, 0, 0],
      [1, 1, 0, 'cache'],
      [1, 1, 0.5],
      [1, 1, 1],
    ],
  ],
  [
    'Pembatalan|Cancellation',
    'Batalkan pekerjaan sebelum selesai dan mulai dari awal.|Cancel before completion and start from scratch.',
    [
      [0, 0, 0],
      [0.5, 0.5, 0],
      [0, 0, 0, 'cancel'],
      [1, 0, 0],
      [1, 1, 1],
    ],
  ],
  [
    'Hasil sebagian|Partial results',
    'Pekerjaan ketiga tetap berjalan ketika bagian pertama gagal.|The third job continues when the first one fails.',
    [
      [0, 0, 0],
      [-1, 0.5, 0],
      [-1, 1, 0.5],
      [-1, 1, 1],
      [1, 1, 1],
    ],
  ],
  [
    'Urutan prioritas|Priority queue',
    'Alihkan sumber daya ke tugas tengah tanpa membuang kemajuan.|Prioritise the middle task without discarding progress.',
    [
      [0, 0, 0],
      [0.5, 0, 0],
      [0.5, 1, 0],
      [0.5, 1, 1],
      [1, 1, 1],
    ],
  ],
  [
    'Validasi ulang|Revalidation',
    'Kemajuan menurun saat hasil lama ditandai perlu validasi.|Progress drops when an earlier result needs revalidation.',
    [
      [0, 0, 0],
      [1, 0.5, 0],
      [0, 0.5, 0, 'stale'],
      [1, 1, 0.5],
      [1, 1, 1],
    ],
  ],
]
const figures = [
  ['Lingkaran terputus|Dashed ring', '<circle cx="60" cy="60" r="41"/>'],
  ['Jejak persegi|Square path', '<rect x="19" y="19" width="82" height="82" rx="12"/>'],
  ['Garis gelombang|Wave path', '<path d="M6 60Q33 -4 60 60T114 60"/>'],
  ['Busur ganda|Double arc', '<path d="M15 80A26 26 0 0 1 60 44A26 26 0 0 1 105 80"/>'],
  ['Jejak spiral|Spiral', '<path d="M60 61a12 12 0 1 1 12 12a24 24 0 1 1 -24 -24a36 36 0 1 1 36 36"/>'],
  ['Segitiga|Triangle path', '<path d="M60 13L109 96H11Z"/>'],
]
const baseGroups = [
  [42, 'Indeterminate Progress', 'Antrean tanpa perkiraan waktu|Queues without time estimates', figures],
  [
    48,
    'Multi-stage Progress',
    'Penyusunan album|Album processing',
    [
      ['Kemajuan gabungan|Aggregate progress', '[1,1,1]'],
      ['Tahap awal dominan|Front-loaded work', '[5,2,1]'],
      ['Tahap akhir dominan|Back-loaded work', '[1,2,5]'],
      ['Batas tahap terendah|Bottleneck', '[1,1,1]'],
      ['Tahap berurutan|Sequential progress', '[1,1,1]'],
      ['Pekerjaan tertunda|Remaining work', '[1,1,1]'],
    ],
  ],
  [
    44,
    'Skeleton Loading',
    'Konten yang tiba terpisah|Independently loaded content',
    [
      ['Kolom kartu|Card columns', '1fr 1fr 1fr', ''],
      ['Berita utama|Lead story', '1fr 1fr', 'grid-column:1/-1'],
      ['Sampul samping|Sidebar cover', '1.35fr 1fr', 'grid-row:span 2'],
      ['Daftar|List rows', '1fr', ''],
      ['Gambar lebar|Wide first tile', '2fr 1fr 1fr', ''],
      ['Kisi asimetris|Asymmetric grid', '1fr 1.6fr', 'grid-row:span 2'],
    ],
  ],
  [
    36,
    'Task Queue',
    'Antrean tugas latar|Background tasks',
    [
      ['Urutan selesai|Completion order', '(a,b)=>b.v-a.v||a.i-b.i'],
      ['Galat terlebih dahulu|Errors first', '(a,b)=>(b.v<0)-(a.v<0)||a.i-b.i'],
      ['Tugas terbuka|Open jobs', '(a,b)=>a.v-b.v'],
      ['Riwayat terbalik|Reverse history', '(a,b)=>b.i-a.i'],
      ['Pekerjaan aktif|Work in progress', '(a,b)=>(b.v===.5)-(a.v===.5)||a.i-b.i'],
    ],
  ],
  [
    39,
    'Inline Progress',
    'Simulasi pengiriman|Submission simulations',
    [
      ['Isi tombol|Button fill', 'inset(0 VAR 0 0)'],
      ['Tirai vertikal|Vertical fill', 'inset(VAR 0 0 0)'],
      ['Bukaan pusat|Centre fill', 'inset(0 HALF)'],
      ['Titik tumbuh|Expanding dot', 'circle(RAD at 50% 50%)'],
      ['Sudut miring|Diagonal fill', 'polygon(0 0,FULL 0,FULL 100%,0 85%)'],
    ],
  ],
  [
    30,
    'Resumable Upload',
    'Pengiriman berkas besar|Large file transfers',
    [
      ['Bagian terkonfirmasi|Acknowledged chunks', 'repeat(6,1fr)'],
      ['Peta blok|Block map', 'repeat(2,1fr)'],
      ['Jalur berkas|File lanes', 'repeat(3,1fr)'],
      ['Daftar paket|Packet list', '1fr'],
    ],
  ],
]
const entryGroups = [
  [
    24,
    'Logo Reveal',
    'Simbol kesiapan pustaka|Library readiness marks',
    figures.slice(1, 4).map(([name, path]) => ['Logo ' + name.replace('|', '|Logo '), path]),
  ],
  [
    22,
    'Progress Counter',
    'Transfer terukur|Measured transfers',
    ['Berkas|Files', 'Persentase|Percentage', 'Sisa data|Remaining bytes'],
  ],
  [
    27,
    'Loading Transition',
    'Pembuka galeri|Gallery entrances',
    [
      'Judul ke atas|Heading to header',
      'Gambar ke sampul|Photo to cover',
      'Titik ke rel|Marker to rail',
      'Label ke tepi|Label to edge',
    ],
  ],
  [
    21,
    'Curtain Reveal',
    'Pembukaan sampul|Cover entrances',
    [
      'Bilah mendatar|Horizontal slats',
      'Panel tegak|Vertical panels',
      'Engsel bergantian|Alternating hinges',
    ],
  ],
  [
    20,
    'Progressive Image Loading',
    'Galeri lambat|Slow photo galleries',
    [
      'Rincian tajam|Detail sharpening',
      'Warna asli|Colour recovery',
      'Keterangan lebih dahulu|Captions first',
    ],
  ],
  [
    23,
    'Loading Fallback',
    'Konten yang dapat dipulihkan|Recoverable content',
    [
      'Isi cadangan|Fallback content',
      'Keterangan pengganti|Text alternative',
      'Panel tersisa|Available sections',
    ],
  ],
]
const css =
  objectStyle +
  `.scene{gap:.65rem;padding:1rem;align-content:center}.scene>div{width:100%}.parts{display:flex;gap:.4rem;align-items:center;justify-content:center}.parts span{font-size:clamp(.72rem,3cqi,.92rem);padding:.3rem .5rem;background:var(--stage);color:white;border:1px solid var(--signal);border-radius:9px}.parts span.done{background:var(--signal);color:var(--stage)}.parts span.failed{background:var(--second);color:var(--stage)}.media{position:relative;height:clamp(8rem,30vw,10.5rem);display:grid;place-items:center;overflow:hidden;border-radius:12px;isolation:isolate}.media>img{position:absolute;inset:0;width:100%;height:100%;z-index:-1}.media>*{transition:transform .32s var(--ease-out),opacity .25s}.media strong{display:block;padding:.5rem .8rem;background:white;color:var(--accent);border-radius:2rem}.scene svg{width:8rem;overflow:visible}.scene .parts{flex-wrap:wrap}.scene output{max-width:100%}`

function visual(entry, { g, b, f, t }) {
  const photo = picture('valley', t('Lembah', 'Valley'))
  if (g === 0)
    return [
      `<svg viewBox="0 0 120 120" fill="none" stroke="var(--signal)" stroke-linecap="round" stroke-width="9" aria-hidden="true">${f[1]}</svg>`,
      `const path=one('svg>*'),len=path.getTotalLength()
 path.style.strokeDasharray=${entry ? '((.12+.88*progress)*len)+" "+len' : 'finished?String(len):len*.16+" "+len*.12'}
 path.style.strokeDashoffset=${entry ? '0' : 'finished?0:-step*len/8'};path.style.stroke=error?'var(--second)':'var(--signal)'`,
      `svg>*{transition:stroke-dashoffset .35s,stroke-dasharray .35s}svg{transform:rotate(-24deg)}`,
    ]
  if (!entry) {
    if (g === 1)
      return [
        `<div id="bars">${repeat(3, () => '<i></i>')}</div><strong class="hero"></strong>`,
        `const weights=${f[1]},values=units.map(v=>Math.max(v,0))
 all('#bars i').forEach((bar,i)=>{bar.style.flexGrow=weights[i];bar.style.setProperty('--fill',100*values[i]+'%')
 ${b === 4 ? "const locked=values.slice(0,i).some(v=>v<1);bar.style.opacity=locked?.32:1;bar.style.borderStyle=locked?'dashed':'solid'" : b === 3 ? "bar.style.transform=values[i]===Math.min(...values)?'scaleY(1.4)':'none'" : b === 5 ? "bar.style.setProperty('--fill',100*(1-values[i])+'%')" : ''}})
 const result=${['progress', 'values.reduce((s,v,i)=>s+v*weights[i],0)/8', 'values.reduce((s,v,i)=>s+v*weights[i],0)/8', 'Math.min(...values)', 'values.reduce((s,v,i)=>s===i?s+v:s,0)/3', '1-progress'][b]}
 one('strong').textContent=Math.round(result*100)+'%${b === 5 ? t(' tersisa', ' left') : ''}'`,
        `#bars{display:flex;gap:5px}i{height:1.7rem;flex-basis:0;border:1px solid var(--signal);border-radius:6px;background:linear-gradient(90deg,var(--signal) var(--fill),transparent var(--fill))}`,
      ]
    if (g === 2)
      return [
        `<div id="layout">${['ridge', 'valley', 'coast'].map((n) => `<div>${picture(n)}</div>`).join('')}</div>`,
        `all('#layout img').forEach((el,i)=>{el.style.opacity=Math.max(0,units[i]);el.parentElement.classList.toggle('problem',units[i]<0)})`,
        `#layout{display:grid;gap:.4rem;grid-template-columns:${f[1]};height:10rem;grid-auto-rows:1fr}#layout div{position:relative;overflow:hidden;background:var(--line);border-radius:9px}#layout .problem{background:var(--second)}#layout div:first-child{${f[2]}}#layout img{position:absolute;inset:0;width:100%;height:100%;transition:opacity .28s}`,
        ['ridge.webp', 'valley.webp', 'coast.webp'],
      ]
    if (g === 3)
      return [
        `<ol></ol>`,
        `const list=one('ol');list.replaceChildren()
 const ordered=units.map((v,i)=>({v,i})).sort(${f[1]})
 ${
   b === 1
     ? `const failed=ordered.filter(job=>job.v<0).length
 const notice=document.createElement('li');notice.textContent='${t('Gagal', 'Failed')} · '+failed
 notice.style.setProperty('--size','0%');list.append(notice)`
     : b === 4
       ? `const active=ordered.filter(job=>job.v===.5)
 ordered.splice(0,ordered.length,...(active.length?active:ordered.filter(job=>job.v!==1)))
 if(!ordered.length)list.textContent='${t('Semua tugas selesai', 'All jobs complete')}'`
       : ''
 }
 for(const {i,v} of ordered){const row=document.createElement('li');row.dataset.key=i;row.textContent=files[i]+' · '+state(v);row.style.setProperty('--size',100*Math.max(v,0)+'%');list.append(row)}`,
        `ol{list-style:none;margin:0;padding:0;width:95%}li{padding:.5rem;margin:.4rem 0;border-bottom:3px solid var(--second);background:linear-gradient(90deg,var(--signal) var(--size),white var(--size));color:var(--ink);border-radius:6px}`,
      ]
    if (g === 4)
      return [
        `<div id="inline"><i></i><b></b></div>`,
        `one('#inline i').style.clipPath='${f[1]}'.replace('VAR',(1-progress)*100+'%').replace('HALF',(1-progress)*50+'%').replace('RAD',progress*73+'%').replaceAll('FULL',progress*100+'%')
 one('b').textContent=Math.round(progress*100)+'%'`,
        `#inline{position:relative;display:grid;width:80%;height:4rem;place-items:center;border-radius:99px;overflow:hidden;border:1px solid white}#inline i{position:absolute;inset:0;background:var(--signal);transition:clip-path .35s}b{z-index:1;background:var(--stage);padding:.2rem .7rem;border-radius:99px}`,
      ]
    return [
      `<div id="chunks">${repeat(6, () => '<i></i>')}</div>`,
      `all('i').forEach((bar,i)=>{const v=units[${b === 2 ? 'i%3' : 'Math.floor(i/2)'}];bar.style.background=v<0?'var(--second)':v*2>${b === 2 ? 'Math.floor(i/3)' : 'i%2'}?'var(--signal)':'transparent'})`,
      `#chunks{display:grid;gap:.4rem;grid-template-columns:${f[1]}}i{height:${b === 3 ? '1rem' : '2rem'};border:1px solid var(--signal);border-radius:5px}`,
    ]
  }
  if (g === 1)
    return [
      '<div class="hero"><b></b><small></small></div>',
      `one('b').textContent=${['units.filter(v=>v===1).length', 'Math.round(progress*100)', 'Math.round((1-progress)*720)'][b]}
 one('small').textContent='${[' / 3', ' %', ' KB'][b]}'`,
      'small{font-size:.5em}',
    ]
  if (g === 2)
    return [
      `<div class="media">${photo}<strong>${t('Lembah', 'Valley')}</strong></div>`,
      `one('img').style.opacity=.12+.88*progress
 one('${b === 1 ? 'img' : 'strong'}').style.transform=${["'translateY('+(-138*progress)+'%)'", "'scale('+(.26+.74*progress)+')'", "'translate('+((progress-.5)*114)+'%,80%) scale('+(.6+.4*progress)+')'", "'translateX('+65*progress+'%) rotate('+(-8+8*progress)+'deg)'"][b]}`,
      '',
      ['valley.webp'],
    ]
  if (g === 3)
    return [
      `<div class="media">${photo}${repeat(3, () => '<i></i>')}</div>`,
      `all('i').forEach((el,i)=>{const k=Math.max(0,units[i]);el.style.transform=${["'translateX('+(k*100)+'%)'", "'translateY('+(-k*100)+'%)'", "'perspective(350px) rotateY('+(i%2?-90:90)*k+'deg)'"][b]}})`,
      `.media{grid-template-${b ? 'columns' : 'rows'}:repeat(3,1fr)}i{width:100%;height:100%;background:var(--signal)}i:nth-child(3){background:var(--second)}`,
      ['valley.webp'],
    ]
  if (g === 4)
    return [
      `<div class="media">${photo}<strong>${t('Lembah', 'Valley')}</strong></div>`,
      `one('img').style.filter=${["'blur('+(1-progress)*12+'px)'", "'saturate('+progress+')'", "'brightness('+(.64+.36*progress)+')'"][b]};one('strong').hidden=${b === 2 ? 'false' : '!finished'}`,
      '',
      ['valley.webp'],
    ]
  return [
    `<div id="available">${repeat(3, (i) => `<div>${picture(['ridge', 'valley', 'coast'][i])}<span></span></div>`)}</div>`,
    `all('#available div').forEach((box,i)=>{const ok=units[i]===1;box.querySelector('img').hidden=!ok;box.querySelector('span').textContent=ok?'':${b === 0 ? 'state(units[i])' : b === 1 ? 'files[i]' : 'String(i+1)'};box.style.flexGrow=${b === 2 ? 'ok?3:1' : '1'}})`,
    `#available{display:flex;gap:.4rem}#available div{display:grid;flex-basis:0;min-width:0;height:8rem;place-items:center;position:relative;overflow:hidden;border-radius:10px;background:var(--line);color:var(--ink);font-weight:700;transition:flex-grow .25s}#available img{position:absolute;inset:0;width:100%;height:100%}`,
    ['ridge.webp', 'valley.webp', 'coast.webp'],
  ]
}
function flow(entry) {
  return series({
    key: entry ? 'R9' : 'R3',
    meta: entry ? 'b loading section press feedback' : 'c loading progress press feedback',
    groups: entry ? entryGroups : baseGroups,
    actions: runs,
    instruction:
      'Jalankan simulasi selangkah demi selangkah.|Advance the simulation one step at a time.',
    risk: 'Jangan tampilkan persentase dari waktu tunggu buatan pada produk nyata.|Never derive real progress from an artificial delay.',
    alternative:
      'Tulis status per berkas dan sediakan cara mencoba ulang.|List file states and provide a retry action.',
    render: (opts) => {
      const { act, t } = opts,
        [body, change, cssPart, assets] = visual(entry, opts)
      return {
        light: true,
        body: body + `<div class="parts">${repeat(3, () => '<span></span>')}</div><output></output>`,
        controls: `<div class="tools">${action(t('Langkah berikut', 'Next step'))}${action(t('Mulai ulang', 'Restart'), 'reset')}</div>`,
        css:
          css +
          cssPart +
          `
          .scene.light .parts span{border:1px solid var(--line);border-radius:1rem;background:var(--canvas);color:var(--ink)}
          .scene.light .parts .done{background:var(--accent);color:white}
          .scene.light .parts .failed{color:var(--red);border-color:currentColor}
          .scene.light svg{--signal:var(--accent);--second:var(--red)}
          .scene.light :is(#chunks,#bars,#inline){--signal:var(--contour-blue);--second:var(--ink)}
          .scene.light #inline{border-color:var(--contour-edge)}
          ${body.includes('id="inline"') ? '.scene.light #inline b{background:var(--paper);color:var(--accent-hover);border:1px solid var(--contour-edge);min-width:4.5rem;text-align:center;font-variant-numeric:tabular-nums}' : '.scene.light #inline b{color:white}'}
          .scene.light li{--signal:var(--contour-sky);border-radius:.9rem}
        `,
        assets,
        js: `const steps=${JSON.stringify(act[2])},files=['A','B','C']
let step=0
function state(v){return v<0?'${t('Gagal', 'Error')}':v===1?'${t('Siap', 'Ready')}':v===.5?'50%':'${t('Antre', 'Queued')}'}
function update(){
 const units=steps[step].slice(0,3),event=steps[step][3]
 const progress=units.reduce((n,v)=>n+Math.max(0,v),0)/3,error=units.includes(-1),finished=progress===1
 const labels=${JSON.stringify(t({ pause: 'Dijeda', cache: 'Dari memori', cancel: 'Dibatalkan', stale: 'Periksa lagi' }, { pause: 'Paused', cache: 'Cached', cancel: 'Cancelled', stale: 'Revalidate' }))}
 all('.parts span').forEach((el,i)=>{el.className=units[i]<0?'failed':units[i]===1?'done':'';el.textContent=files[i]+' '+state(units[i])})
 one('output').textContent='${t('Simulasi', 'Simulation')} · '+(labels[event]|| (finished?'${t('Selesai', 'Complete')}':error?'${t('Ada kendala', 'Issue found')}':(step+1)+' / '+steps.length))
 one('#action').textContent=finished?'${t('Ulangi', 'Replay')}':event==='pause'?'${t('Lanjutkan', 'Resume')}':error&&steps[step+1]?.every(v=>v>=0)?'${t('Coba lagi', 'Retry')}':'${t('Langkah berikut', 'Next step')}'
 ${change}
}
one('#action').onclick=()=>{step=(step+1)%steps.length;update()}
one('#reset').onclick=()=>{step=0;update()};update()`,
      }
    },
  })
}
export const loading = flow(false)
export const entrances = flow(true)
