import { drawing, esc, repeat, slider } from './kit.mjs'

// A fixed local sample keeps the controls usable in an offline ZIP and avoids
// asking for access to a camera or a visitor's personal photos.
const base = `
.edit{overflow:hidden;position:relative;aspect-ratio:2;border-radius:var(--radius);background:var(--second);isolation:isolate}
.edit svg,.edit img{display:block;width:100%;height:100%;object-fit:cover}
.edit img+img{position:absolute;inset:0}
.edit::after,.edit::before{position:absolute;pointer-events:none}
@media(max-height:370px){.subject{gap:9px;margin-block:.5rem}}
`
const landscape = (r, name) =>
  '<img alt="' + esc(r.t('Ilustrasi lanskap', 'Landscape illustration')) + '" src="' + name + '.webp">'
const scene = (r, { file, html, css = '', run = '', label, why, initial = 60, simulation = true }) => {
  const body =
    '<div class="legend">' +
    esc(r.name) +
    '</div><div class="edit">' +
    (file ? landscape(r, file) : '') +
    (html || '') +
    '</div>'
  const demo = slider(
    r,
    body,
    base + css,
    `const edit=main.querySelector('.edit')
     function paint(p){edit.style.setProperty('--p',p);${run}}`,
    label,
    initial,
    file ? [file + '.webp'] : [],
  )
  return { ...demo, why, simulation }
}

function geometry(r) {
  const { t, n } = r
  if (n === 0)
    return scene(r, {
      file: 'coast',
      css: `img{transform:rotate(calc((1 - var(--p))*-17deg)) scale(calc(1.52 - .52*var(--p)))}
     .edit::after{content:"";inset:0;background:linear-gradient(transparent 49.4%,white 49.4% 50.6%,transparent 50.6%),linear-gradient(90deg,transparent 49.7%,white 49.7% 50.3%,transparent 50.3%)}`,
      label: t('Luruskan horizon', 'Level horizon'),
      why: t(
        'Garis acuan tetap mendatar ketika foto diputar. Tepi dipangkas agar sudut kosong tidak muncul.',
        'A fixed guide stays level as the picture rotates. Cropping keeps empty corners out of view.',
      ),
      simulation: false,
    })
  if (n === 1)
    return scene(r, {
      file: 'district',
      css: `.edit{perspective:320px;background:var(--canvas) var(--texture) center/100% 100% no-repeat;outline:1px solid var(--line)}
     img{transform:rotateX(calc((1 - var(--p))*45deg))}
     .edit::after{content:"";inset:0 18%;border-inline:2px dashed white;box-shadow:inset 1px 0 var(--accent),inset -1px 0 var(--accent)}`,
      label: t('Sejajarkan tepi', 'Align edges'),
      why: t(
        'Dua garis tegak membantu menilai apakah sisi bangunan sudah sejajar.',
        'Two vertical guides show whether the building edges are parallel.',
      ),
    })
  if (n === 2)
    return scene(r, {
      html: drawing(
        '<g fill="none" stroke="var(--signal)" stroke-width="2.5">' +
          repeat(16, () => '<path/>') +
          '</g><circle cx="240" cy="120" r="64" fill="none" stroke="var(--second)" stroke-width="5"/>',
        480,
        240,
      ),
      run: `const bend=112*(1-p)
     edit.querySelectorAll('path').forEach((path,i)=>{
       const horizontal=i>=10
       const v=horizontal?(i-10)/5:i/9
       const at=20+v*(horizontal?200:440)
       const midpoint=at+bend*(v-.5)
       path.setAttribute('d',horizontal?'M20 '+at+' Q240 '+midpoint+' 460 '+at:'M'+at+' 20 Q'+midpoint+' 120 '+at+' 220')
     })`,
      label: t('Koreksi distorsi', 'Correct distortion'),
      why: t(
        'Lengkung pada kisi berkurang menuju garis lurus. Lingkaran tengah menjadi acuan.',
        'Bent lines straighten at the edges while the center circle stays fixed.',
      ),
    })
  return scene(r, {
    file: 'ridge',
    css: `.edit::after{content:"";top:6%;bottom:6%;left:calc(5% + var(--p)*14%);width:calc(90% - var(--p)*56%);border:2px solid white;box-shadow:0 0 0 500px #07101d99}
      .edit::before{content:"";z-index:1;width:10%;aspect-ratio:1;border:2px dashed white;border-radius:50%;top:19%;left:31%}`,
    label: t('Persempit bingkai', 'Narrow the frame'),
    why: t(
      'Bingkai menyempit ke titik fokus yang sudah ditentukan. Lingkaran menandai bagian yang harus tetap masuk.',
      'The crop narrows around a preset focal point. The circle marks the area that must stay inside.',
    ),
  })
}
function retouch(r) {
  const { n, t } = r
  if (n === 4)
    return scene(r, {
      html: drawing(
        `<path fill="white" d="M52 120Q240 -62 428 120Q240 302 52 120Z"/><circle cx="240" cy="120" r="78" fill="var(--signal)"/>
      <circle cx="240" cy="120" r="48" fill="var(--ink)"/><circle class="flash" cx="240" cy="120" r="48" fill="#ee3c31"/>
      <circle cx="221" cy="98" r="13" fill="white"/><circle cx="265" cy="138" r="6" fill="white"/>`,
        480,
        240,
      ),
      css: '.flash{opacity:calc(1 - var(--p))}',
      label: t('Kurangi pantulan', 'Reduce reflection'),
      why: t(
        'Koreksi dibatasi pada pupil. Warna iris dan kilau putih tidak ikut berubah.',
        'The correction is confined to the pupil. The iris and white reflections stay intact.',
      ),
      initial: 34,
    })
  if (n === 5)
    return scene(r, {
      file: 'coast',
      html: '<img src="coast.webp" alt="">',
      css: `img+img{clip-path:circle(calc(var(--p)*15%) at 42% 50%);transform:translateX(31%)}
    .edit::after,.edit::before{content:"";top:calc(50% - 11%);width:11%;aspect-ratio:1;border:2px dashed white;border-radius:50%}
    .edit::before{left:36.5%;z-index:2}.edit::after{left:67.5%;border-style:solid}`,
      label: t('Salin area', 'Clone area'),
      why: t(
        'Lingkaran putus-putus menunjukkan sumber. Tekstur yang sama muncul di titik tujuan.',
        'The dashed ring marks the source. Its texture appears at the destination.',
      ),
    })
  if (n === 6)
    return scene(r, {
      file: 'valley',
      html: '<span class="spot"></span>',
      css: `.spot{position:absolute;left:47%;top:45%;width:7%;aspect-ratio:1;border-radius:50%;background:radial-gradient(#332323 12%,#43361eb3 42%,transparent 70%);opacity:calc(1 - var(--p))}
     .edit::after{content:"";top:39%;left:44%;width:13%;aspect-ratio:1;border:2px solid white;border-radius:50%}`,
      label: t('Samarkan noda', 'Blend blemish'),
      why: t(
        'Bercak simulasi memudar dan memperlihatkan tekstur di bawahnya. Area di luar kuas tetap jelas.',
        'A simulated spot fades to reveal the underlying texture. Areas outside the brush are untouched.',
      ),
      initial: 22,
    })
  if (n === 7 || n === 8) {
    const lighten = n === 7
    const file = lighten ? 'ridge' : 'coast'
    return scene(r, {
      file,
      html: '<img alt="" src="' + file + '.webp">',
      css: `img+img{mask-image:radial-gradient(circle at ${lighten ? '30% 62%' : '70% 35%'},black 4%,transparent 39%);filter:brightness(calc(1 + var(--p)*${lighten ? '1.8' : '-.85'}))}`,
      label: lighten
        ? t('Terangkan bayangan', 'Lighten shadows')
        : t('Gelapkan sorotan', 'Darken highlights'),
      why: lighten
        ? t(
            'Kuas lunak mengangkat detail di lereng kiri tanpa menerangkan langit.',
            'A soft mask lifts shadow detail on the left slope without brightening the sky.',
          )
        : t(
            'Tepi lembut membatasi penggelapan di kanan atas. Sisi kiri mempertahankan cahaya asli.',
            'A feathered mask darkens the upper right while the left side retains its original light.',
          ),
    })
  }
  return scene(r, {
    file: 'ridge',
    html: drawing(
      '<path d="M112 91 240 34 368 91V185L240 234 112 185Z" fill="var(--ink)"/><path d="M112 91 240 35 368 91 240 150Z" fill="var(--signal)"/><path d="M240 150 368 91V185L240 234Z" fill="var(--accent)"/>',
      480,
      240,
    ),
    css: `.edit{background:repeating-conic-gradient(white 0 25%,var(--line) 0 50%) 0 0/32px 32px}
    img{opacity:calc(1 - var(--p))}.edit svg{position:absolute;inset:0}`,
    label: t('Hapus latar', 'Remove backdrop'),
    why: t(
      'Bidang kotak-kotak menandai transparansi di belakang objek yang sudah dipisahkan.',
      'A checkerboard reveals transparency behind the pre-masked object.',
    ),
  })
}

const toneNames = [
  ['Kurva nada', 'Tone curve'],
  ['Titik hitam dan putih', 'Black and white points'],
  ['Campur kanal merah', 'Red channel mix'],
  ['Warna lembut', 'Muted colors'],
  ['Kontras lokal', 'Local contrast'],
  ['Kurangi kabut', 'Reduce haze'],
  ['Pulihkan sorotan', 'Recover highlights'],
  ['Buka bayangan', 'Lift shadows'],
  ['Campuran LUT', 'LUT mix'],
  ['Kaburkan tepi', 'Blur edges'],
]
const reasons = [
  [
    'Kurva S memisahkan nada tengah sambil menahan titik hitam dan putih.',
    'An S curve separates midtones while holding black and white fixed.',
  ],
  [
    'Geser kedua batas untuk merenggangkan rentang kecerahan.',
    'Moving both endpoints expands the brightness range.',
  ],
  [
    'Campurkan sebagian nilai hijau ke kanal merah tanpa mengubah dua kanal lain.',
    'Blend some green into red while leaving the other two channels alone.',
  ],
  [
    'Lapisan warna rendah mendapat saturasi lebih besar daripada warna yang sudah pekat.',
    'Low-saturation areas gain more color than already vivid regions.',
  ],
  [
    'Selisih dengan salinan kabur memperjelas tepi dan detail lokal.',
    'The difference from a blurred copy brings out edges and local detail.',
  ],
  [
    'Lapisan kabut simulasi berkurang sehingga siluet jauh lebih jelas.',
    'Removing the simulated haze reveals distant silhouettes.',
  ],
  [
    'Nilai terang yang tersedia dipetakan kembali ke rentang layar. Detail yang hilang tidak dapat diciptakan kembali.',
    'Available highlights are mapped into the display range. Lost detail cannot be recreated.',
  ],
  [
    'Naikkan bagian gelap kurva dan pertahankan tingkat putih aslinya.',
    'Lift the dark portion of the curve while holding the original white point.',
  ],
  [
    'Tiga tabel warna tetap memetakan ulang nilai merah, hijau, dan biru secara terpisah.',
    'Three fixed lookup tables map the red, green and blue values independently.',
  ],
  [
    'Masker radial menjaga pusat tetap tajam saat tepi makin kabur.',
    'A radial mask holds the center in focus as the edges blur.',
  ],
]
function tone(r) {
  const { n, t } = r
  const file = [
    'ridge',
    'valley',
    'coast',
    'district-soft',
    'district',
    'ridge',
    'coast',
    'valley',
    'coast',
    'ridge',
  ][n]
  const label = t(...toneNames[n])
  const why = t(...reasons[n])
  const split = n !== 9
  const image = '<img class="edited" alt="" src="' + file + '.webp">'
  let html = image,
    run = '',
    css = split
      ? `.edited{clip-path:inset(0 0 0 50%)}.edit::after{content:"";inset:0 auto 0 50%;border-left:2px solid white}`
      : ''
  const transfer =
    '<feComponentTransfer>' +
    ['R', 'G', 'B'].map((c) => '<feFunc' + c + ' type="table" tableValues="0 1"/>').join('') +
    '</feComponentTransfer>'
  const filters = [
    transfer,
    transfer,
    '<feColorMatrix type="matrix"/>',
    '<feColorMatrix type="saturate" values="2" result="enhanced"/><feColorMatrix in="SourceGraphic" type="saturate" values="0" result="gray"/><feBlend in="SourceGraphic" in2="gray" mode="difference"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2 -2 -2 0 1" result="mask"/><feComposite in="enhanced" operator="in" in2="mask"/>',
    '<feGaussianBlur stdDeviation="4" result="soft"/><feComposite in="SourceGraphic" in2="soft" operator="arithmetic" k2="1" k3="0" k4="0"/>',
    '',
    transfer,
    transfer,
    transfer,
    '',
  ]
  if (filters[n]) {
    const body = filters[n]
    html +=
      '<svg class="fx" width="0" height="0" aria-hidden="true"><defs><filter id="tone" color-interpolation-filters="sRGB">' +
      body +
      '</filter></defs></svg>'
    css += '.edit .fx{position:absolute;width:0;height:0}.edited{filter:url(#tone)}'
  }
  if (n === 2)
    run = `edit.querySelector('feColorMatrix').setAttribute('values',[1-p,p,0,0,0, 0,1,0,0,0, 0,0,1,0,0, 0,0,0,1,0].join(' '))`
  else if (n === 3) css += '.edited{opacity:var(--p)}'
  else if (n === 4)
    run = `const composite=edit.querySelector('feComposite')
      composite.setAttribute('k2',1+p*2)
      composite.setAttribute('k3',-p*2)`
  else if (n === 5)
    css += '.edit img:first-child{filter:contrast(.48) brightness(1.45)}.edited{opacity:var(--p)}'
  else if (n === 9)
    css +=
      '.edited{mask-image:radial-gradient(circle at 50% 46%,transparent 14%,black 42%);filter:blur(calc(var(--p)*10px))}'
  else {
    const amount = [
      '[0,.25-.21*p,.5,.75+.21*p,1]',
      'Array.from({length:9},(_,i)=>Math.max(0,Math.min(1,(i/8-.19*p)/(1-.38*p))))',
      '',
      '',
      '',
      '',
      '[0,.25,.5,.75-.12*p,1-.29*p]',
      '[0,.25+.3*p,.5+.14*p,.75+.06*p,1]',
      '[[.09,.42,.78,.98],[.03,.35,.58,.89],[.14,.22,.43,.78]][index].map((v,i)=>i/3*(1-p)+p*v)',
    ][n]
    run = `edit.querySelectorAll('feComponentTransfer > *').forEach((node,index)=>{
      const points=${amount}
      node.setAttribute('tableValues',points.join(' '))
      if(index===0)edit.querySelector('polyline').setAttribute('points',points.map((v,i)=>[i*88/(points.length-1),48-v*48].join(',')).join(' '))
    })`
    html +=
      '<svg class="plot" aria-hidden="true" viewBox="0 0 88 48"><path d="M0 48L88 0" stroke="#fff" stroke-dasharray="3 4"/><polyline fill="none" stroke="var(--signal)" stroke-width="3"/></svg>'
    css +=
      '.edit .plot{position:absolute;right:3%;bottom:6%;width:24%;height:29%;padding:6px;background:var(--second);border-radius:8px}'
  }
  return scene(r, { file, html, css, run, label, why, initial: 74, simulation: n === 5 })
}

export function photoEditor(r) {
  if (r.g === 1) return tone(r)
  return r.n < 4 ? geometry(r) : retouch(r)
}
