import { study } from './study.mjs'

export const surfaces = [
  // FX02
  study({
    id: 'b47a',
    component: 'image',
    topic: 'effects',
    trigger: 'press',
    goal: 'explore',
    where: 'Cerita pesisir|Coastal story',
    title: 'Gelombang memisahkan dua pemandangan|Wave Edge Scene Change',
    task: 'Pindah antara danau dan bukit. Balikkan di tengah gerak.|Switch between lake and ridge. Reverse mid-transition.',
    benefit: 'Kontur bergelombang menghubungkan dua adegan air.|A wavy edge connects water scenes.',
    risk: 'Jumlah titik yang berbeda membuat interpolasi melompat.|Mismatched point counts can make interpolation jump.',
    alternative:
      'Gunakan pergantian langsung pada mode minim gerak.|Swap instantly with reduced motion.',
    result:
      'Batas bergelombang keluar dari bingkai saat gambar baru memenuhi bidang.|The wavy boundary leaves the frame as the new image fills it.',
    aliases: 'wave wipe transition clip path ombak',
    make: (t) => ({
      html: `<main class="stack"><div class="stage" aria-hidden="true"><img src="valley.webp" alt=""><img src="ridge.webp" alt=""></div><p role="status">${t('Danau', 'Lake')}</p><button id="go">${t('Ganti adegan', 'Switch scene')}</button></main>`,
      css: `.stage{position:relative;aspect-ratio:1.8;overflow:hidden;border-radius:.8rem}img{width:100%;height:100%;position:absolute;object-fit:cover}img+img{clip-path:polygon(0 110%,15% 103%,30% 115%,45% 108%,60% 102%,80% 114%,100% 106%,100% 120%,0 120%);transition:clip-path .92s cubic-bezier(.45,0,.15,1)}.swap img+img{clip-path:polygon(0 -8%,15% -15%,30% -3%,45% -10%,60% -16%,80% -4%,100% -12%,100% 120%,0 120%)}button{justify-self:start}`,
      assets: ['valley.webp', 'ridge.webp'],
      js: `const go = document.getElementById("go");
const stage = document.querySelector(".stage");
const statusLine = document.querySelector("[role=status]");
go.onclick=()=>statusLine.textContent=stage.classList.toggle("swap")?"${t('Bukit', 'Ridge')}":"${t('Danau', 'Lake')}"`,
    }),
  }),
  // FX03
  study({
    id: 'b51a',
    component: 'image',
    topic: 'effects',
    trigger: 'press',
    goal: 'compare',
    where: 'Pergantian tekstur|Texture switch',
    title: 'Peralihan berbutir yang bisa dibalik|Noise Threshold Dissolve',
    task: 'Ganti tekstur lalu tekan kembali di tengah jalan.|Switch textures and press again partway through.',
    benefit:
      'Urutan ambang yang tetap membuat pembalikan konsisten.|A fixed threshold order makes reversal predictable.',
    risk: 'Pengacakan baru tiap bingkai menyebabkan kedipan.|Fresh random noise each frame causes flicker.',
    alternative: 'Pakai potongan besar atau pergantian langsung.|Use coarse tiles or an instant cut.',
    result:
      'Petak yang terbuka terakhir tertutup lebih dahulu saat dibalik.|The last tiles to appear disappear first in reverse.',
    aliases: 'noise threshold dissolve grain canvas',
    make: (t) => ({
      html: `<main class="stack"><canvas width="480" height="270" role="img" aria-label="${t('Lembah', 'Valley')}"></canvas><img hidden src="valley.webp" alt=""><img hidden src="ridge.webp" alt=""><button id="go">${t('Ganti tekstur', 'Switch texture')}</button></main>`,
      css: `canvas{width:100%;border-radius:.6rem;background:#b9d5e4}button{justify-self:start}`,
      assets: ['valley.webp', 'ridge.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const canvas=one("canvas"),ctx=canvas.getContext("2d"),images=all("img")
const order=Array.from({length:80*45},(_,i)=>i)
let seed=71
for(let i=order.length-1;i>0;i--){
 seed=(seed*16807)%2147483647
 const j=seed%(i+1)
 ;[order[i],order[j]]=[order[j],order[i]]
}
let count=0,target=0,frame
function draw(){
 const next=reduce.matches?target:count+Math.sign(target-count)*Math.min(78,Math.abs(target-count))
 const image=images[Number(next>count)]
 for(let n=Math.min(count,next);n<Math.max(count,next);n++){
   const x=(order[n]%80)*6,y=Math.floor(order[n]/80)*6
   ctx.drawImage(image,x/480*image.naturalWidth,y/270*image.naturalHeight,image.naturalWidth/80,image.naturalHeight/45,x,y,6,6)
 }
 count=next
 if(count!==target)frame=requestAnimationFrame(draw)
}
function start(){
 ctx.drawImage(images[0],0,0,480,270)
 go.onclick=()=>{
  target=target?0:order.length
  canvas.setAttribute("aria-label",target?"${t('Bukit', 'Ridge')}":"${t('Lembah', 'Valley')}")
  cancelAnimationFrame(frame)
  draw()
 }
}
window.addEventListener("load",start,{once:true})`,
    }),
  }),
  // FX04
  study({
    id: 'b52a',
    component: 'image',
    topic: 'effects',
    trigger: 'drag',
    goal: 'explore',
    where: 'Editor piksel|Pixel editor',
    title: 'Foto dari blok besar ke detail|Pixel Block Resolution',
    task: 'Geser jumlah kolom piksel untuk membandingkan ketajaman.|Adjust pixel columns to compare resolution.',
    benefit:
      'Sampel terdekat mempertahankan bentuk blok tanpa tepi kabur.|Nearest sampling keeps block edges crisp.',
    risk: 'Hasil piksel bukan cara aman menyamarkan data pribadi.|Pixelation does not securely redact private data.',
    alternative:
      'Tampilkan pratinjau resolusi rendah dan catatan ukuran.|Offer a low-resolution preview with size information.',
    result:
      'Semakin banyak kolom, semakin kecil tiap blok dan semakin detail bukit.|More columns produce smaller blocks and reveal more of the ridge.',
    aliases: 'pixelation pixelate canvas resolusi',
    make: (t) => ({
      html: `<main class="stack"><img hidden src="ridge.webp" alt=""><canvas width="512" height="288" role="img" aria-label="${t('Bentuk bukit saat senja', 'Ridges at dusk')}"></canvas><label for="size">${t('Kolom piksel', 'Pixel columns')} · <output>42</output></label><input type="range" id="size" min="5" max="256" value="42"></main>`,
      css: `canvas{width:100%;image-rendering:pixelated;border-radius:.55rem}input{margin:0;width:100%}`,
      assets: ['ridge.webp'],
      js: `const one = selector => document.querySelector(selector);
const ctx=one("canvas").getContext("2d"),field=one("input")
const buffer=document.createElement("canvas")
function render(){
 buffer.width=field.valueAsNumber
 buffer.height=Math.round(buffer.width*9/16)
 buffer.getContext("2d").drawImage(one("img"),0,0,buffer.width,buffer.height)
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(buffer,0,0,512,288)
 one("output").textContent=field.value
}
window.addEventListener("load",render)
field.oninput=render`,
    }),
  }),
  // FX05
  study({
    id: 'b54a',
    component: 'image',
    topic: 'effects',
    trigger: 'press',
    goal: 'explore',
    where: 'Etalase kemasan|Packaging display',
    title: 'Pergantian kemasan dengan batas cair|Liquid Panel Handoff',
    task: 'Tukar dua desain dan lihat batas tinta kembali rata.|Switch the two prints and watch the liquid edge settle.',
    benefit:
      'Distorsi di batas warna memperlihatkan hubungan dua versi kemasan.|Edge distortion connects two packaging variants.',
    risk: 'Distorsi berlebihan akan mengganggu nama produk.|Large distortions make the product name hard to read.',
    alternative: 'Pertahankan teks di luar filter.|Keep lettering outside the filter.',
    result:
      'Bidang warna berganti sementara nama di tengah tetap terbaca.|The ink changes while the centered name stays legible.',
    aliases: 'liquid displacement svg packaging',
    make: (t) => ({
      html: `<main class="stack"><svg viewBox="0 0 400 236" role="img" aria-label="${t('Kemasan teh Rimba', 'Rimba tea package')}"><defs><filter id="wave" x="-30%" y="-50%" width="160%" height="200%"><feTurbulence baseFrequency=".026" numOctaves="2" result="field"/><feDisplacementMap in="SourceGraphic" in2="field" scale="40"/></filter><clipPath id="pack"><rect x="120" y="14" width="160" height="206" rx="12"/></clipPath></defs><g clip-path="url(#pack)"><rect width="400" height="236" fill="#1d514c"/><rect class="ink" width="400" height="275" y="260" fill="#912d18" filter="url(#wave)"/><path stroke="#fff7db" stroke-width="2" fill="none" d="M119 34H281M119 199H281M153 157Q176 113 227 127Q206 170 153 157Z"/></g><text x="200" y="103" text-anchor="middle" fill="#fff9e8">Rimba</text></svg><button id="go" aria-pressed="false">${t('Edisi merah', 'Red edition')}</button></main>`,
      css: `body{background:#f6efdf}svg{width:100%;font:italic 42px Georgia,serif}.ink{transition:transform .95s ease-in-out}.red{transform:translateY(-290px)}button{justify-self:center}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
go.onclick=()=>go.setAttribute("aria-pressed",String(one(".ink").classList.toggle("red")))`,
    }),
  }),
]
