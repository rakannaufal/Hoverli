import { study } from './study.mjs'

export const animatedImages = [
  // FX16
  study({
    id: 'e102a',
    component: 'image',
    topic: 'effects',
    trigger: 'hover',
    goal: 'explore',
    where: 'Daftar karya|Project list',
    title: 'Jejak foto dengan jarak minimum|Spaced Image Trail',
    task: 'Gerakkan penunjuk di bidang atau tekan untuk menampilkan foto berikutnya.|Move across the stage or press it for the next photo.',
    benefit:
      'Jarak minimum membuat jejak bergantung pada lintasan, terlepas dari frekuensi perangkat.|A distance threshold keeps the trail consistent across pointer sampling rates.',
    risk: 'Tumpukan gambar yang tak terbatas membebani memori.|An unbounded image trail consumes memory.',
    alternative:
      'Batasi jumlah gambar dan beri aksi ketuk.|Reuse a bounded image pool and offer a tap action.',
    result:
      'Maksimal empat foto dapat muncul. Jejak lama diganti setelah penunjuk bergerak 54 piksel.|At most four photos appear. An older one is recycled after 54 pixels of movement.',
    aliases: 'image trail cursor hover gallery',
    make: (t) => ({
      html: `<main><button class="stage" id="go" aria-label="${t('Tampilkan foto berikutnya', 'Show next photo')}"><img src="ridge.webp" alt=""><img src="valley.webp" alt=""><img src="ridge.webp" alt=""><img src="valley.webp" alt=""></button><p role="status">${t('Bukit', 'Ridge')}</p></main>`,
      css: `main{text-align:center}button{display:block;position:relative;height:15rem;border-radius:var(--radius);overflow:hidden;cursor:crosshair;width:100%;background:var(--second);color:var(--accent-hover)}button img{width:36%;aspect-ratio:1.45;object-fit:cover;position:absolute;left:50%;top:50%;translate:-50% -50%;opacity:0;pointer-events:none;border:4px solid white}img:first-child{opacity:1}p{margin-top:.7rem}`,
      assets: ['ridge.webp', 'valley.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const images=all("img")
let last=null,index=0
function reveal(x,y){
 if(last&&Math.hypot(last.x-x,last.y-y)<54)return
 last={x,y}
 const previous=images[index%images.length]
 const item=images[++index%images.length]
 previous.getAnimations().forEach(a=>a.cancel())
 previous.style.opacity=0
 if(!reduce.matches)previous.animate([{opacity:1,scale:1},{opacity:0,scale:.9}],{duration:520})
 item.getAnimations().forEach(a=>a.cancel())
 item.style.left=x+"px"
 item.style.top=y+"px"
 item.style.zIndex=index
 item.style.opacity=1
 statusLine.textContent=index%2?"${t('Danau', 'Lake')}":"${t('Bukit', 'Ridge')}"
 if(!reduce.matches)item.animate([{opacity:0,scale:.82},{opacity:1,scale:1}],{duration:160})
}
go.onpointermove=e=>{
 if(e.pointerType==="touch"||reduce.matches)return
 const box=go.getBoundingClientRect()
 reveal(e.clientX-box.left,e.clientY-box.top)
}
go.onpointerleave=()=>last=null
go.onclick=()=>{last=null;reveal(go.clientWidth/2,go.clientHeight/2)}`,
    }),
  }),
  // FX17
  study({
    id: 'e104a',
    component: 'image',
    topic: 'effects',
    trigger: 'press',
    goal: 'explore',
    where: 'Cerita perjalanan|Travel feature',
    title: 'Gerak hanya di balik jendela kereta|Still Scene Moving Detail',
    task: 'Jalankan perjalanan dan perhatikan bingkai yang diam.|Play the ride and watch the window frame stay still.',
    benefit:
      'Batas tetap memberi acuan pada gerak pemandangan.|A stationary frame anchors a moving landscape.',
    risk: 'Perjalanan yang berulang dapat memicu ketidaknyamanan.|Looping travel imagery may cause discomfort.',
    alternative:
      'Tampilkan satu bingkai akhir untuk mode minim gerak.|Keep a still frame for reduced motion.',
    result:
      'Tiang dekat lewat lebih cepat dari bukit. Bingkai dan label kursi tetap diam.|Nearby poles pass faster than hills. Frame and seat label remain still.',
    aliases: 'cinemagraph train window parallax local film',
    make: (t) => ({
      html: `<main class="stack"><figure><div role="img" aria-label="${t('Perbukitan dari jendela kereta', 'Hills through a train window')}"></div><figcaption>${t('Kursi', 'Seat')} 12A</figcaption></figure><button id="go">${t('Jalankan perjalanan', 'Play journey')}</button></main>`,
      css: `figure{background:var(--canvas);margin:0;padding:1.6rem;border-radius:1rem;box-shadow:inset 0 2px #fff9,0 10px 26px #10121424}figure div{aspect-ratio:2.15;border:10px solid var(--ink);border-radius:2rem;background:var(--line) url("crossing.webp") center 100%/100% 2400% no-repeat;box-shadow:0 0 0 6px var(--line),inset 0 8px 18px #10121452}figcaption{margin-top:1.1rem;font:600 .86rem var(--display);letter-spacing:.01em}button{justify-self:center}`,
      assets: ['crossing.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const view=one("figure div")
let ride
go.onclick=()=>{
 ride?.cancel()
 if(!reduce.matches)ride=view.animate([{backgroundPositionY:"0%"},{backgroundPositionY:"100%"}],{duration:1800,easing:"steps(23,end)"})
}
reduce.onchange=()=>ride?.cancel()`,
    }),
  }),
  // FX18
  study({
    id: 'e109a',
    component: 'image',
    topic: 'effects',
    trigger: 'hover',
    goal: 'explore',
    where: 'Sampul eksperimen|Experimental cover',
    title: 'Lensa cair mengikuti penunjuk|Liquid Lens Hover',
    task: 'Gerakkan kursor atau tekan untuk memasang lensa di tengah.|Move the pointer or press to pin the lens centrally.',
    benefit:
      'Distorsi lokal membatasi gerak ke area yang sedang diperiksa.|Local displacement limits motion to the inspected area.',
    risk: 'Efek berat pada seluruh gambar boros saat penunjuk bergerak.|Filtering the whole image on every move is expensive.',
    alternative: 'Sediakan pilihan lensa diam.|Offer a fixed lens position.',
    result:
      'Distorsi mengikuti titik sorot dan hilang saat penunjuk keluar kecuali lensa dipasang.|The lens follows the pointer and disappears on exit unless pinned.',
    aliases: 'liquid lens svg filter hover',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-label="${t('Sematkan lensa', 'Pin lens')}" aria-pressed="false"><svg viewBox="0 0 360 210" aria-hidden="true"><defs><clipPath id="lens"><circle cx="180" cy="105" r="48"/></clipPath><filter id="distort"><feTurbulence type="fractalNoise" baseFrequency=".022" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="45" xChannelSelector="R" yChannelSelector="G"/></filter></defs><image href="ridge.webp" width="360" height="210" preserveAspectRatio="xMidYMid slice"/><g clip-path="url(#lens)" hidden><image href="ridge.webp" width="360" height="210" preserveAspectRatio="xMidYMid slice" filter="url(#distort)"/><circle cx="180" cy="105" r="47" fill="none" stroke="white" stroke-width="2"/></g></svg></button><p role="status">${t('Lensa bebas', 'Free lens')}</p></main>`,
      css: `button{padding:0;overflow:hidden;border-radius:var(--radius);cursor:crosshair}button:enabled:hover{filter:none}svg{width:100%;pointer-events:none}`,
      assets: ['ridge.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const group=one("g")
let pinned=false
function point(x=180,y=105){
 group.removeAttribute("hidden")
 all("circle").forEach(circle=>{
   circle.setAttribute("cx",x)
   circle.setAttribute("cy",y)
 })
}
go.onpointermove=e=>{
 if(pinned||reduce.matches||e.pointerType==="touch")return
 const r=go.getBoundingClientRect()
 point((e.clientX-r.left)*360/r.width,(e.clientY-r.top)*210/r.height)
}
go.onpointerleave=go.onblur=()=>{if(!pinned)group.setAttribute("hidden","")}
go.onclick=()=>{
 pinned=!pinned
 go.setAttribute("aria-pressed",String(pinned))
 if(pinned)point()
 else group.setAttribute("hidden","")
 statusLine.textContent=pinned?"${t('Lensa di tengah', 'Lens pinned')}":"${t('Lensa bebas', 'Free lens')}"
}`,
    }),
  }),
  // FX19
  study({
    id: 'p26a',
    component: 'card',
    topic: 'effects',
    trigger: 'hover',
    goal: 'explore',
    where: 'Pratinjau folder|Folder preview',
    title: 'Foto membuka dari satu poros|Contact Sheet Fan',
    task: 'Sorot tumpukan atau ketuk untuk membukanya.|Hover the stack or tap to spread it.',
    benefit:
      'Satu titik tumpu menjaga hubungan foto dalam folder.|A shared pivot keeps folder contents visually connected.',
    risk: 'Pastikan elemen yang mengembang tidak menutupi kontrol di luar bidang.|Keep the fan away from neighboring controls.',
    alternative: 'Tampilkan dua gambar sejajar.|Show both prints side by side.',
    result:
      'Foto membuka berurutan di titik tumpu bawah. Tekanan kedua merapatkannya.|Photos fan out around a lower pivot in sequence. A second press closes them.',
    aliases: 'gsap hover fanned stack folder',
    make: (t) => ({
      html: `<main class="stack"><button id="go" aria-label="${t('Bentangkan foto', 'Fan photos')}" aria-pressed="false"><img src="valley.webp" alt=""><img src="ridge.webp" alt=""></button><p>${t('Dua cetakan', 'Two prints')}</p></main>`,
      css: `main{justify-items:center}button{display:grid;place-items:center;overflow:hidden;background:var(--canvas);width:100%;height:17rem;padding:1rem;border-radius:var(--radius)}img{width:min(48%,10rem);grid-area:1/1;aspect-ratio:.85;object-fit:cover;box-shadow:0 5px 15px #10121433;border:6px solid white;transform-origin:50% 115%}img:first-child{rotate:-6deg}img+img{rotate:5deg}`,
      engine: 'gsap',
      assets: ['valley.webp', 'ridge.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const go = document.getElementById("go");
let pinned=false,fanTween
function fan(open){
 fanTween?.kill()
 fanTween=gsap.to("img",{rotation:i=>(i?1:-1)*(open?17:0),duration:reduce.matches?0:.44,stagger:reduce.matches?0:.05,overwrite:true,ease:"power2.out"})
}
go.onpointerenter=e=>{if(e.pointerType!=="touch")fan(true)}
go.onfocus=()=>{if(go.matches(":focus-visible"))fan(true)}
go.onblur=go.onpointerleave=()=>fan(pinned)
go.onclick=()=>{
 pinned=!pinned
 go.setAttribute("aria-pressed",String(pinned))
 fan(pinned)
}
reduce.onchange=()=>fanTween?.progress(1)`,
    }),
  }),
  // FX20
  study({
    id: 'p40a',
    component: 'image',
    topic: 'effects',
    trigger: 'press',
    goal: 'explore',
    where: 'Daftar destinasi|Destination list',
    title: 'Panel foto melebar saat dipilih|Sliding Image Accordion',
    task: 'Pilih dua lokasi bergantian dengan klik atau keyboard.|Alternate destinations with clicks or the keyboard.',
    benefit:
      'Bidang aktif melebar tanpa menghilangkan nama pilihan lain.|Expanding the active frame keeps the alternate name in view.',
    risk: 'Jangan menyempitkan pilihan lain di bawah lebar label.|Never shrink the other choice below its label width.',
    alternative: 'Tumpuk foto bila semua label tidak muat.|Stack images when captions cannot fit.',
    result:
      'Panel terpilih mendapat ruang lebih besar dan kedua judul tetap terbaca.|The selected pane takes more space and both headings remain legible.',
    aliases: 'image accordion flex grow gallery',
    make: (t) => ({
      html: `<main><button aria-pressed="true"><img src="ridge.webp" alt=""><span>${t('Bukit', 'Ridge')}</span></button><button aria-pressed="false"><img src="valley.webp" alt=""><span>${t('Danau', 'Lake')}</span></button></main>`,
      css: `main{display:flex;gap:.65rem;flex-wrap:wrap}button{flex:1 0 5.6rem;position:relative;height:14rem;border-radius:var(--radius);overflow:hidden;display:grid;align-items:end;padding:.4rem;transition:flex-grow .5s}button[aria-pressed=true]{flex-grow:5}img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}span{position:relative;padding:.45rem .2rem;background:var(--second);color:var(--accent-hover);border-radius:.4rem;font-size:.875rem}[aria-pressed=true] span{text-decoration:underline}`,
      assets: ['ridge.webp', 'valley.webp'],
      js: `const all = selector => Array.from(document.querySelectorAll(selector));
all("button").forEach(btn=>btn.onclick=()=>all("button").forEach(item=>item.setAttribute("aria-pressed",String(btn===item))))`,
    }),
  }),
]
