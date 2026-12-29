import { lesson, range, action, photos, picture, paths } from './lesson.mjs'

const labels = (t) => [t('Punggung bukit', 'Ridgeline'), t('Lembah', 'Valley'), t('Pesisir', 'Shore')]
const cards = (t) =>
  photos
    .map(
      (photo, i) =>
        `<figure>${picture(photo)}<figcaption>0${i + 1} / ${labels(t)[i]}</figcaption></figure>`,
    )
    .join('')
const print = `figure{margin:0;position:absolute;width:51%;height:65%;border:5px solid white;display:grid;grid-template-rows:1fr auto;background:white;color:var(--ink);border-radius:10px;overflow:hidden}img{height:100%;width:100%;object-fit:cover;min-height:0}figcaption{font-size:clamp(.78rem,3.5cqi,1rem);font-weight:700;padding:.4em}`
export const space = [
  lesson(
    1,
    '3D Card Zoom',
    'a scroll card scroll',
    [
      'Gulir menembus tumpukan foto|Scroll through stacked photos',
      'Gulir di dalam bingkai atau pakai penggeser. Balik arah untuk kembali.|Scroll inside the frame or use the slider. Reverse to return.',
      'Narasi fotografi tiga lokasi|Three-stop photo stories',
      'Foto yang dekat melewati kamera dan membuka foto berikutnya dari kedalaman.|The nearest print passes the camera to uncover the next depth plane.',
      'Gerak mendekat dapat memicu pusing.|Motion towards the viewer can cause dizziness.',
      'Pakai pergantian foto tanpa zoom.|Switch images without zooming.',
    ],
    (t) => ({
      assets: paths,
      body: `<div class="track" tabindex="0" role="region" aria-label="${t('Perjalanan', 'Journey')}"><div class="camera">${cards(t)}</div></div>`,
      controls: range(t('Jarak kamera', 'Camera distance'), 0),
      css:
        print +
        `.track{height:clamp(14rem,51vw,19rem);width:100%;overflow:auto}.track:after{content:"";display:block;height:130%}.track:focus-visible{outline-offset:-5px;outline-color:var(--accent)}.camera{position:sticky;top:0;height:100%;display:grid;place-items:center;overflow:clip;perspective:520px;transform-style:preserve-3d}.camera figure{width:60%;height:72%}`,
      js: `const track=one('.track'),level=one('#level'),prints=all('figure')
 const captions=all('figcaption').map(el=>el.textContent.trim())
 function draw(){const p=clamp(track.scrollTop/Math.max(1,track.scrollHeight-track.clientHeight))
 level.value=p*100
 level.setAttribute('aria-valuetext',level.value+'% · '+captions[Math.round(2*p)])
 prints.forEach((card,i)=>{const z=2*p-i
 card.style.zIndex=3-i
 const shift=z<0?(-z*71*(i%2?1:-1)):-z*32
 card.style.transform=reduce.matches?'none':'translate3d('+shift+'%,'+z*6+'%,'+Math.min(480,z*470)+'px) rotate('+z*8+'deg)'
 card.style.opacity=reduce.matches?Number(Math.round(p*2)===i):clamp(1.5-z*1.8)
 card.setAttribute('aria-hidden',String(i!==Math.round(2*p)))
 })}
 level.oninput=()=>{track.scrollTop=level.valueAsNumber/100*(track.scrollHeight-track.clientHeight);draw()}
 track.onkeydown=event=>{
 if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||!['Home','End'].includes(event.key))return
 event.preventDefault()
 track.scrollTop=event.key==='Home'?0:track.scrollHeight
 draw()
 }
 track.onscroll=draw;reduce.onchange=draw;addEventListener('resize',draw);draw()`,
    }),
  ),
  lesson(
    2,
    'Card Arc Carousel',
    'e gesture card press navigate',
    [
      'Kartu melintas di jalur melengkung|Cards on a circular track',
      'Pakai panah kiri dan kanan atau tombol untuk memilih foto.|Use the left and right arrows or the buttons to choose a photo.',
      'Pemilih koleksi foto|Photo collection selector',
      'Setiap titik henti berada di puncak busur dengan foto tegak.|Each stop puts the selected print upright at the apex.',
      'Hindari sudut ekstrem pada teks yang perlu dibaca.|Avoid extreme angles for readable text.',
      'Tampilkan daftar gambar dengan label.|Offer a labelled image list.',
    ],
    (t) => ({
      assets: paths,
      body: cards(t),
      controls: `<div class="tools">${action(t('Sebelumnya', 'Previous'), 'back')}<output></output>${action(t('Berikutnya', 'Next'))}</div>`,
      css:
        print +
        `figure{height:72%;transform-origin:50% 210%;transition:transform .48s var(--ease-out),opacity .32s}`,
      js: `const cards=all('figure');let pos=1
 function move(delta){pos=(pos+delta+3)%3
 cards.forEach((el,i)=>{const step=(i-pos+4)%3-1;el.style.transform='rotate('+step*38+'deg)';el.style.opacity=step?.62:1;el.style.zIndex=step?0:1;el.setAttribute('aria-hidden',String(step!==0))})
 one('output').textContent=pos+1+' / 3'}
 one('#back').onclick=()=>move(-1);one('#action').onclick=()=>move(1)
 document.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}};move(0)`,
    }),
  ),
  lesson(
    3,
    'Fixed 3D Model',
    'a scroll section scroll explain',
    [
      'Objek tetap saat bab berganti|Pinned object with chapter viewpoints',
      'Gulir di dalam bidang atau pilih bab. Ikuti penanda pada setiap sisi.|Scroll inside the scene or choose a chapter. Follow each face label.',
      'Tur kemasan produk|Product packaging tours',
      'Batas bab mengubah sudut pandang kotak sambil menjaga label pada permukaannya.|Chapter thresholds change the box viewpoint while labels stay attached to their faces.',
      'Hindari teks panjang pada sisi yang miring.|Avoid long text on angled faces.',
      'Sajikan tiga gambar tampak ortogonal.|Use three orthographic views.',
    ],
    (t) => ({
      body: `<div class="tour" tabindex="0" role="region" aria-label="${t('Sudut kemasan', 'Package views')}"><div class="pin"><div class="cube">${[t('Muka', 'Front'), t('Kanan', 'Right'), t('Atas', 'Top'), '', '', ''].map((x, i) => `<b class="side s${i}">${x}</b>`).join('')}</div></div></div>`,
      controls: `<div class="tools">${[t('Muka', 'Front'), t('Kanan', 'Right'), t('Atas', 'Top')].map((s, i) => action(s, 'p' + i)).join('')}</div>`,
      css: `.tour{overflow:auto;width:100%;height:clamp(14rem,51vw,19rem)}.tour:focus-visible{outline-offset:-4px;outline-color:var(--accent)}.tour:after{content:"";display:block;height:200%}.pin{position:sticky;top:0;perspective:600px;height:100%;display:grid;place-items:center}.cube{--s:min(36cqi,8.5rem);width:var(--s);height:var(--s);transform-style:preserve-3d;transition:transform .58s var(--ease-out)}.side{position:absolute;inset:0;display:grid;place-items:center;color:var(--stage);background:var(--contour-sky);font-size:1.35rem;border:1px solid var(--contour-edge);transform:var(--r) translateZ(calc(var(--s)/2));backface-visibility:hidden}.side:after{content:"";position:absolute;top:12%;left:12%;border:4px solid currentColor;border-radius:50%}.s0{--r:rotateY(0deg)}.s1{--r:rotateY(90deg);background:var(--second)}.s2{--r:rotateX(90deg);background:white}.s3{--r:rotateY(180deg)}.s4{--r:rotateY(-90deg)}.s5{--r:rotateX(-90deg)}`,
      js: `const tour=one('.tour'),keys=all('button')
 function show(){const i=Math.round(tour.scrollTop/tour.clientHeight)
 one('.cube').style.transform=['rotateX(-16deg) rotateY(-25deg)','rotateX(-15deg) rotateY(-115deg)','rotateX(-76deg) rotateY(-19deg)'][i]
 keys.forEach((k,n)=>k.setAttribute('aria-pressed',String(i===n)))}
 keys.forEach((k,i)=>k.onclick=()=>{tour.scrollTop=tour.clientHeight*i;show()});tour.onscroll=show;addEventListener('resize',show);show()`,
    }),
  ),
  lesson(
    4,
    'Focus-frame Slider',
    'e gesture image input compare',
    [
      'Foto bergeser di balik bingkai tajam|Photo behind a fixed focus frame',
      'Geser foto dan perhatikan detail yang melintasi batas.|Move the photo and watch details cross the frame.',
      'Peninjauan fokus lanskap|Landscape focus review',
      'Dua salinan yang sejajar menjaga bagian di dalam jendela tetap tajam.|Aligned layers keep only the fixed window sharp.',
      'Jangan kaburkan instruksi atau kontrol.|Never blur instructions or controls.',
      'Pakai potongan statis yang diperbesar.|Show a magnified still.',
    ],
    (t) => ({
      assets: ['valley.webp'],
      body: `${picture('valley', t('Pemandangan lembah', 'Valley landscape'))}<div>${picture('valley')}</div><i></i>`,
      controls: range(t('Posisi foto', 'Photo position')),
      css: `.scene img{position:absolute;inset:0;max-width:none;width:155%;height:100%;object-fit:cover;transform:translateX(var(--x))}.scene>img{filter:blur(9px);opacity:.68}.scene>div{position:absolute;inset:0;clip-path:inset(14% 27% round 12px)}i{position:absolute;inset:14% 27%;border:3px solid white;border-radius:12px}`,
      js: `const level=one('#level');level.oninput=()=>scene.style.setProperty('--x',-level.valueAsNumber*55/155+'%');level.oninput()`,
    }),
  ),
]
