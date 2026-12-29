import { canvas, repeat, still, toggle } from './kit.mjs'
import { delivery } from './delivery.mjs'
import { loadingPhotos, onDemand } from './lazy.mjs'

const motions = [
  `line(140,42,340,42,5,light)
 for(let i=0;i<5;i++){
 const angle=i===0?min(0,sin(2*a))*.76:i===4?max(0,sin(2*a))*.76:0
 const x=168+i*36,X=x+115*sin(angle),Y=42+115*cos(angle)
 line(x,42,X,Y,2,dim);dot(X,Y,18);dot(X-5,Y-6,4,light)
 }`,
  `ctx.translate(240,128);ctx.rotate(Math.PI*max(0,(p-.8)*5))
 for(const d of [-1,1]){box(-61,d*82-3,122,6,light);line(-50,d*77,0,0,3,dim);line(50,d*77,0,0,3,dim)}
 const h=70*min(1,p/.8)
 for(let y=1;y<72;y++){const w=y*.60;if(y<72-h)box(-w,-y,2*w,1);if(y>72-h)box(-w,y,2*w,1)}
 if(h<70)line(0,0,0,72-h,2)`,
  `for(let i=64;i>=0;i--){const q=a*2-i*.045;dot(240+112*sin(q),128+54*sin(q*2),10-i*.14,i?blue:light)}`,
  `const pts=Array.from({length:8},(_,i)=>{const x=i&1?1:-1,z=i&2?1:-1;return [240+55*(x*cos(a)-z*sin(a)),128+48*(i&4?1:-1)+23*(z*cos(a)+x*sin(a))]})
 pts.forEach(([x,y],i)=>{for(const bit of [1,2,4])if(!(i&bit))line(x,y,...pts[i+bit],4,i&4?dim:light);dot(x,y,5)})`,
  `ctx.translate(240,128);ctx.rotate(.785)
 for(let i=0;i<4;i++){const k=cos(a-i*Math.PI/2);box(2,2,54*k,54,k<0?dim:light);ctx.rotate(Math.PI/2)}`,
  `ctx.textAlign='center';ctx.font='bold 90px Plus Jakarta Sans, sans-serif'
 for(let i=0;i<2;i++){const x=146+i*98,v=p*(i?10:1);box(x,61,90,134,dim);ctx.fillStyle=light;ctx.fillText(String(floor(v)%10),x+45,160);box(x,126,90,-62*cos((v%1)*Math.PI),blue);box(x,126,90,3,'#132033')}`,
  `for(let i=0;i<20;i++)for(let d=0;d<2;d++){const f=i*.38+2*a+d*Math.PI;dot(68+i*18,128+58*sin(f),6+3*cos(f),d?light:blue)}`,
  `for(let i=-5;i<=5;i++)line(240+160*sin(i*.14),200-160*cos(i*.14),240+150*sin(i*.14),200-150*cos(i*.14),3,dim)
 ctx.translate(240,200);ctx.rotate(.7*sin(a*2));line(0,0,0,-145,4,light);box(-10,-107,20,19);dot(0,0,13)`,
  `ctx.translate(240,128);for(let i=0;i<5;i++){ctx.save();ctx.rotate(a*(i%2?-1:1)+i*.16);ctx.strokeStyle=i%2?light:blue;ctx.lineWidth=4;const s=160-i*28;ctx.strokeRect(-s/2,-s/2,s,s);ctx.restore()}`,
  `line(60,171,420,171,2,dim);const q=(p*6)%1;ctx.translate(104+floor(p*6)*45,170);ctx.rotate(q*tau/5);polygon(-22.5,-31,38,5,Math.PI/2-tau/10,blue);dot(-22,-31,7,light)`,
  `for(let x=112;x<370;x+=2)for(let y=75;y<181;y+=2){
 const v=(y-128)**2+1,dx=x-240,d=74*sin(a);
 if(1100/(v+(dx-d)**2)+1100/(v+(dx+d)**2)>.86)box(x,y,2,2)}`,
  `ctx.beginPath();ctx.arc(240,128,88,0,tau);ctx.strokeStyle=blue;ctx.lineWidth=3;ctx.stroke();ctx.clip()
 for(let x=148;x<=332;x++){const y=216-180*p+8*sin(x*.05+a*3);box(x,y,1,230-y,blue)}`,
  `const k=(p*3)%1;box(151,48,178,8,light);dot(240,53,21*(1-k));dot(240,52+144*k*k,13);box(125,198,230,5);dot(240,200,17*k)`,
  `const h=125*min(1,p*2);line(240,208,240,208-h,5);line(188,210,292,210,3,light)
 for(let i=0;i<2;i++){ctx.save();ctx.translate(240,212-h+i*25);ctx.rotate(i?-.72:.72);ctx.fillStyle=i?blue:light;ctx.beginPath();ctx.ellipse((i?1:-1)*35*p,0,38*p,16*p,0,0,tau);ctx.fill();ctx.restore()}`,
  `for(let i=0;i<14;i++){const q=(i*.17+p)%1;ctx.strokeStyle=blue;ctx.lineWidth=2;ctx.beginPath();ctx.arc(125+18*i+sin(a+i)*16,232-q*200,3+q*14,0,tau);ctx.stroke()}`,
  `for(let i=0;i<15;i++){const v=cos(i*.42+a*2)*58,x=86+i*22;line(x,128+v,x,128-v,2,dim);dot(x,128+v,7);dot(x,128-v,7,light)}`,
  `for(let i=0;i<19;i++){const h=12+abs(sin(3*a+i*.78)*cos(a+i*.37))*130;line(96+i*16,128-h/2,96+i*16,128+h/2,9,i%3?blue:light)}`,
  `const trace=[0,0,0,-14,6,-75,54,-12,0,0,0,0];for(let i=0;i<22;i++){const x=53+17*i;line(x,128+trace[i%12],x+17,128+trace[(i+1)%12],4,i<22*p?light:dim)}`,
  `ctx.translate(240,128);ctx.globalAlpha=.62;for(let i=0;i<9;i++){ctx.rotate(tau/9);ctx.beginPath();ctx.ellipse(32+12*sin(a),0,46,17,0,0,tau);ctx.fillStyle=blue;ctx.fill()}dot(0,0,18,light)`,
  `for(let i=0;i<90;i++){const v=(p+i/90)%1;ctx.globalAlpha=.12*(1-v);dot(240+v*58*sin(8*v+a),223-v*193,7+36*v,light)}`,
  `for(let i=0;i<7;i++){const v=2*a-i*.42+.5*sin(a-i*.3);dot(240+70*cos(v),128+70*sin(v),13-i,blue)}`,
  `for(let i=0;i<5;i++)dot(152+i*44,148-60*max(0,sin(2*a-i*.68)),13,i===2?light:blue)`,
  `for(let i=0;i<25;i++){const x=i%5,y=floor(i/5),r=11+9*cos(a-x*.8-y*.8);box(240+(x-2)*30-r/2,128+(y-2)*30-r/2,r,r)}`,
  `for(let i=0;i<10;i++){ctx.save();ctx.translate(76+i*30,174);ctx.rotate(1.2*min(1,max(0,p*12-i)));box(-7,-82,14,82,i%2?light:blue);ctx.restore()}`,
  `for(let i=0;i<9;i++){const k=max(0,sin(a*2-i*.5));dot(100+i*30+22*k,150-36*k,12,i===8?light:blue)}`,
  `const path=[[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[0,2],[0,1]]
 for(let i=0;i<7;i++){let v=i+p*3,k=floor(v),f=v-k,[x,y]=path[k%8],[u,w]=path[(k+1)%8];box(162+54*(x+(u-x)*f),50+54*(y+(w-y)*f),48,48,i%2?blue:dim)}`,
  `line(70,164,410,164,14,dim);for(let i=0;i<5;i++){const x=70+((i/5+p*.6)%1)*340;box(x-20,109,40,46);box(x-4,109,8,16,light)}for(let i=0;i<11;i++)dot(79+32*i,164,4,light)`,
  `for(let i=0;i<60;i++){const x=105+i*4.5;box(x,73,1+(i*17%3),110,dim)}const x=240-150*cos(a);line(x,55,x,201,5,light)`,
]

function deferred(r) {
  const { n, t } = r
  const horizontal = n === 6
  const picture = {
    0: ['ridge', 'valley', 'coast'],
    1: ['valley', 'coast', 'ridge'],
    2: ['coast', 'valley', 'ridge'],
    6: ['coast', 'ridge', 'valley'],
  }[n]
  const label = t('Gambar dimuat', 'Images loaded')
  const photo = (i) => `<div class="photo" data-src="${picture[i]}.webp"><span>${i + 1}</span></div>`
  const html = repeat(3, photo)
  const location = t(['Pegunungan', 'Danau', 'Pantai'], ['Mountains', 'Lake', 'Coast'])
  const caption = { ridge: location[0], valley: location[1], coast: location[2] }
  const context =
    n === 0
      ? t('Pramuat 60 px', 'Preload 60 px')
      : n === 1
        ? t('Latar CSS', 'CSS background')
        : t('Panel gulir', 'Scroll panel')
  const frame = horizontal ? '' : '<div class="legend">' + context + '<span id="scene"></span></div>'
  const css = `.photos{display:grid;gap:12px;height:200px;overflow:auto;border-radius:16px;scroll-snap-type:y mandatory}.photo{height:200px;background:var(--selected) center/cover;position:relative;scroll-snap-align:start}.photo img{height:100%;width:100%;object-fit:cover}.photo span{position:absolute;top:12px;left:12px;background:white;padding:4px 12px;border-radius:9px}`
  const assets = picture.map((x) => x + '.webp')
  const margin = n === 0 ? 60 : n === 5 ? 120 : 0
  const js = `
 const gallery=document.querySelector('.photos')
 const count=document.querySelector('output')
 const tiles=[...gallery.children]
 const names=${JSON.stringify(picture.map((key) => caption[key]))}
 function load(tile){
  if(tile.dataset.ready)return
  tile.dataset.ready='true'
  ${
    n === 1
      ? 'tile.style.backgroundImage="url("+tile.dataset.src+")"'
      : `const img=new Image()
  img.alt=names[tiles.indexOf(tile)]
  img.src=tile.dataset.src
  tile.append(img)`
  }
  count.textContent=tiles.filter(el=>el.dataset.ready).length+' / 3'
 }
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){load(e.target);observer.unobserve(e.target)}
 },{root:gallery,rootMargin:'${margin}px'})
 tiles.forEach(tile=>observer.observe(tile))
 const step=()=>${horizontal ? 'tiles[1].offsetLeft-tiles[0].offsetLeft' : 'tiles[1].offsetTop-tiles[0].offsetTop'}
 const active=()=>Math.min(tiles.length-1,Math.max(0,Math.round(gallery.${horizontal ? 'scrollLeft' : 'scrollTop'}/step())))
 ${
   horizontal
     ? ''
     : `const scene=document.querySelector('#scene')
 function identify(){scene.textContent=names[active()]}
 gallery.addEventListener('scroll',identify)
 identify()`
 }
 document.querySelector('#go').addEventListener('click',()=>{${
   horizontal
     ? 'gallery.scrollLeft=((active()+1)%tiles.length)*step()'
     : 'gallery.scrollTop=((active()+1)%tiles.length)*step()'
 }})
 addEventListener('pagehide',()=>observer.disconnect())`
  return {
    ...still(
      r,
      `${frame}<div class="photos" tabindex="0" role="region" aria-label="${t('Pemandangan', 'Landscapes')}">${html}</div><div class="legend">${label}<output>0 / 3</output></div><button id="go">${t('Foto berikutnya', 'Next image')}</button>`,
      css +
        (horizontal
          ? '.photos{display:flex;scroll-snap-type:x mandatory;scrollbar-width:none}.photo{flex:0 0 85%;border-radius:16px;overflow:hidden}.photos:after{content:"";flex:0 0 calc(15% - 12px)}'
          : n === 1
            ? '.photo{display:grid;place-items:center}.photo span{position:static;padding:.35rem 1rem;border-radius:14px}.photo span:before{content:"CSS  /  "}'
            : n === 2
              ? '.photos{height:176px;gap:10px;padding-inline:12px;background:var(--second);scrollbar-width:thin}.photo{height:146px;overflow:hidden;border-radius:10px}.photos:after{content:"";height:20px}'
              : '') +
        '@media(max-height:370px){.subject{margin:8px auto;gap:9px}.photos{height:165px}.photo{height:165px}}',
      assets,
    ),
    trigger: 'press',
    mode: 'interactive',
    engine: 'observer',
    why: horizontal
      ? t(
          'Panel berikutnya yang mulai terlihat sudah bisa dimuat.',
          'A slide can load as soon as its edge enters the carousel.',
        )
      : n === 0
        ? t(
            'Margin 60 px memulai pemuatan gambar kedua sebelum muncul.',
            'A 60 px margin loads the second image before it appears.',
          )
        : n === 1
          ? t(
              'Gambar hias dipasang lewat background-image hanya saat terlihat.',
              'The background-image is applied only to visible panels.',
            )
          : t(
              'Batas pemuatan mengikuti bingkai panel, sehingga gulir halaman tidak perlu dipantau.',
              'The panel sets the loading boundary independently of page scroll.',
            ),
    js,
    task: t(
      'Pilih foto berikutnya. Pantau jumlah berkas yang dimuat.',
      'Choose the next photo and watch the number of images loaded.',
    ),
  }
}

function skeleton(r) {
  const { n, t } = r
  const table = n === 5
  const photos = n === 7
  const titles = t(
    ['Danau pagi', 'Bukit hijau', 'Tepi laut'],
    ['Morning lake', 'Green hills', 'Coastline'],
  )
  const items = repeat(
    3,
    (i) =>
      `<div class="tile"><div class="photo"></div><strong>${titles[i]}</strong><span>0${i + 1} · ${[128, 76, 93][i]} km</span></div>`,
  )
  const html = table
    ? `<table><colgroup><col style="width:55%"><col style="width:25%"><col style="width:20%"></colgroup>
 <thead><tr><th scope="col">${t('Rute', 'Route')}</th><th scope="col">km</th><th scope="col">min</th></tr></thead><tbody>${repeat(3, (i) => `<tr><td><span>${titles[i]}</span></td><td><span>${[128, 76, 93][i]}</span></td><td><span>${[210, 95, 107][i]}</span></td></tr>`)}</tbody></table>`
    : items
  const css = `
 .tiles{display:grid;gap:14px;grid-template-columns:${table ? '1fr' : 'repeat(3,minmax(0,1fr))'}}
 .tile{display:grid;align-content:start;gap:6px;font-size:.875rem}
 .tile span{color:var(--muted)}
 .photo{aspect-ratio:4/3;border-radius:12px}
 ${['valley', 'ridge', 'coast'].map((x, i) => `.active .tile:nth-child(${i + 1}) .photo{background:url(${x}.webp) center/cover}`).join('')}
 main:not(.active) :is(.photo,strong,.tile span,td span){background:var(--line);color:transparent;border-radius:6px}
 main:not(.active) strong{width:${n === 6 ? 'fit-content' : '90%'}}
 main:not(.active) .tile span{width:65%;height:1.4em}
 ${photos ? '.tile:nth-child(2) .photo{aspect-ratio:3/4}.tile:nth-child(3) .photo{aspect-ratio:1/1}' : ''}
 ${n === 4 ? '@media(max-width:420px){.tiles{grid-template-columns:1fr}.tile{grid-template-columns:64px 1fr;column-gap:14px}.photo{grid-row:span 2}}' : ''}
 table{width:100%;table-layout:fixed;border-collapse:collapse;text-align:left}td,th{padding:.75rem .25rem;border-bottom:1px solid var(--line)}
 ${n === 8 ? '.filtered .tile:last-child{display:none}' : ''}`
  const result = toggle(
    r,
    (n === 8
      ? `<label>${t('Jumlah rute', 'Route count')} <select><option>3</option><option>2</option></select></label>`
      : '') + `<div class="tiles surface" aria-busy="true">${html}</div>`,
    css,
    t('Tampilkan data', 'Show data'),
    t('Muat ulang', 'Reload'),
    "main.querySelector('.tiles').setAttribute('aria-busy',String(!active))",
    table ? [] : ['ridge.webp', 'valley.webp', 'coast.webp'],
  )
  if (n === 8)
    result.js +=
      ";main.querySelector('select').onchange=e=>main.classList.toggle('filtered',e.target.value==='2')"
  return result
}
export function loading(r) {
  const { n, g, t, name } = r
  if (g === 0 && [0, 1, 2, 6].includes(n)) return deferred(r)
  if (g === 0 && n < 6) return loadingPhotos(r)
  if (g === 1 && n < 9) return onDemand(r)
  if (g === 2 && n >= 4) return skeleton(r)
  if (g >= 3 && g <= 5) {
    const body = motions[(g - 3) * 10 + n]
    return canvas(r, body, { intro: '<div class="legend">' + name + '</div>' })
  }
  if (g === 2 && n === 3) {
    const layer = t('Lapisan', 'Layer')
    const alt = t('Pegunungan pada waktu senja', 'Mountain ridges at dusk')
    const scene = toggle(
      r,
      '<div class="legend">' +
        name +
        '<output>' +
        layer +
        ' 1 / 2</output></div><div class="art"><picture><source srcset="ridge.avif" type="image/avif"><img src="ridge.webp" alt="' +
        alt +
        '"></picture><img class="base" src="ridge-base.webp" alt=""></div>',
      '.art{position:relative;aspect-ratio:2}.art img{display:block;width:100%;height:100%;object-fit:cover}.base{position:absolute;inset:0}.active .base{visibility:hidden}',
      t('Lapisan berikutnya', 'Next layer'),
      t('Lapisan awal', 'First layer'),
      "document.querySelector('output').textContent=" +
        JSON.stringify(layer + ' ') +
        "+(active?'2':'1')+' / 2'",
      ['ridge.webp', 'ridge.avif', 'ridge-base.webp'],
    )
    return {
      ...scene,
      task: t(
        'Bandingkan lapisan awal dengan gambar lengkap. Amati garis pohon di tepi danau.',
        'Compare the base layer with the full image. Watch the trees beside the lake.',
      ),
      why: t(
        'AVIF ini berisi dua lapisan. Salinan lapisan pertama dalam WebP memungkinkan perbandingan tanpa bergantung pada kecepatan jaringan.',
        'This AVIF contains two layers. A WebP copy of its first layer lets you compare them at any network speed.',
      ),
      caution: t(
        'Tidak semua peramban menampilkan lapisan pertama sebelum unduhan selesai.',
        'Some browsers wait for the whole download before showing the first layer.',
      ),
      alt: t('Gunakan gambar WebP lengkap sebagai cadangan.', 'Use the full WebP image as a fallback.'),
    }
  }
  if (g === 2) {
    const sketch = [
      '<img class="blur" src="ridge-small.webp" alt="">',
      '<svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="360" height="160" fill="#ffd2b3"/><circle cx="114" cy="48" r="20" fill="#ffefc7"/><path fill="#ba7d94" d="M0 62L95 98 167 68 216 84 288 36 360 59V160H0Z"/><path fill="#594463" d="M0 60L150 130 229 88 316 81 360 35V160H0Z"/><path fill="#272940" d="M0 109L177 150 360 81V160H0Z"/></svg>',
      '<svg viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="var(--accent)" d="M0 28L32 66 54 54 102 96 131 89 160 105 191 85 202 93 240 60 270 67 316 30 331 42 360 13V160H0Z"/></svg>',
    ][n]
    const label = t('Gambar sementara', 'Placeholder')
    const final = t('Gambar penuh', 'Full image')
    return {
      ...still(
        r,
        '<div class="legend">' +
          name +
          '</div><figure><div>' +
          sketch +
          '</div><figcaption>' +
          label +
          '</figcaption></figure><figure><div><img src="ridge.webp" alt="' +
          t('Danau dan pegunungan', 'Lake and mountains') +
          '"></div><figcaption>' +
          final +
          '</figcaption></figure>',
        '.subject{grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem}.legend{grid-column:1/-1}figure{margin:0}figure div{height:clamp(115px,40vw,180px);border-radius:12px;overflow:hidden;background:var(--line)}img,svg{display:block;width:100%;height:100%;object-fit:cover}.blur{filter:blur(6px);transform:scale(1.13)}figcaption{margin-top:.45rem;font-size:.875rem;font-weight:650}',
        n === 0 ? ['ridge.webp', 'ridge-small.webp'] : ['ridge.webp'],
      ),
      simulation: true,
      task: t(
        'Bandingkan representasi sementara di kiri dengan ilustrasi final di kanan.',
        'Compare the placeholder on the left with the full image on the right.',
      ),
      caution:
        n === 0
          ? t(
              'Simulasi visual ini memakai WebP kecil. Untuk ThumbHash yang sesungguhnya, buat hash dari piksel sumber dan dekode di klien.',
              'This visual simulation uses a small WebP. For real ThumbHash, encode source pixels and decode the hash on the client.',
            )
          : t(
              'Contoh SVG ini digambar khusus untuk ilustrasi yang ditampilkan.',
              'This SVG was drawn specifically for the illustration shown.',
            ),
    }
  }
  if (g === 0 && n >= 7) {
    const tree = n === 8
    const markup = tree
      ? `<div class="surface"><p class="legend">${t('Folder foto', 'Photo folders')}<span>01</span></p><details><summary>${t('Koleksi alam', 'Nature collection')}</summary><div></div></details></div>`
      : `<div role="group" aria-label="${name}" class="row">${repeat(3, (i) => `<button aria-pressed="${i === 0}">${t(['Bukit', 'Danau', 'Laut'], ['Hills', 'Lake', 'Sea'])[i]}</button>`)}</div><div></div>`
    return {
      ...still(
        r,
        markup,
        'button[aria-pressed=false]{background:white;color:var(--ink)}img{height:150px;object-fit:cover;width:100%;margin-top:10px}summary{padding:12px}' +
          (tree
            ? 'summary{background:var(--canvas);border-radius:10px;cursor:pointer;min-height:46px;font-weight:700}details[open] summary{background:var(--accent);color:white}details img{border-radius:10px;height:130px}'
            : '.row button{border:1px solid var(--line);border-radius:99px}.row button[aria-pressed=true]{color:white;background:var(--accent);border-color:var(--accent);text-decoration:underline;text-underline-offset:.22em}.row+div img{border-radius:var(--radius)}'),
        tree ? ['valley.webp'] : ['ridge.webp', 'valley.webp', 'coast.webp'],
      ),
      trigger: 'press',
      mode: 'interactive',
      task: t('Buka bagian lain untuk memuat gambarnya.', 'Open another section to load its image.'),
      js: tree
        ? `const branch=document.querySelector('details')
             branch.ontoggle=()=>{
               if(!branch.open||branch.querySelector('img'))return
               const img=new Image()
               img.alt='${t('Danau di antara perbukitan', 'Lake among the hills')}'
               img.src='valley.webp'
               branch.querySelector('div').append(img)
             }`
        : "function show(i){const img=new Image();img.alt='';img.src=['ridge','valley','coast'][i]+'.webp';document.querySelector('main>div:last-child').replaceChildren(img)};const tabs=document.querySelectorAll('button');tabs.forEach((tab,i)=>tab.onclick=()=>{tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab));show(i)});show(0)",
    }
  }
  if (g === 7) {
    const rules = [
      'font-family:serif',
      'font-family:system-ui',
      'font-size-adjust:.48;font-family:serif',
      'font-family:monospace',
      'font-family:ui-serif,serif',
      'transform:translateY(26px);outline:3px solid var(--accent)',
      'min-height:128px;background:var(--selected)',
      'content-visibility:hidden;contain-intrinsic-size:80px',
      'contain-intrinsic-size:120px;content-visibility:hidden',
      'opacity:.35',
    ]
    return toggle(
      r,
      `<div class="surface"><p class="legend">${name}</p><div class="sample">${n === 9 ? '<img src="ridge.webp" fetchpriority="high" alt="">' : t('Jalur menuju danau', 'Trail to the lake')}</div><p class="note">12 km · 3 h</p></div>`,
      '.sample{font-weight:750;font-size:1.9rem;margin-bottom:35px}.sample img{height:125px;object-fit:cover;width:100%}main:not(.active) .sample{' +
        rules[n] +
        '}' +
        (n >= 6
          ? '@media(max-height:380px){.subject{gap:.55rem;margin-block:.4rem}.sample{margin-bottom:12px;font-size:1.45rem}}'
          : ''),
      t('Bandingkan hasil', 'Compare result'),
      t('Kondisi awal', 'Initial state'),
      '',
      n === 9 ? ['ridge.webp'] : [],
    )
  }
  return delivery(r)
}
