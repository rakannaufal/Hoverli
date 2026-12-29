import { autoChange } from './playback.mjs'
import { guide, button, art, gsapCode, stepNames } from './recipes.mjs'
const lake = (t) => t('Danau di kaki gunung', 'Mountain lake')
const image = (t) => `<img src="valley.webp" alt="${lake(t)}">`
const photo = `.stage{position:relative;overflow:hidden;border-radius:var(--radius);background:var(--canvas) var(--texture) center/100% 100% no-repeat}img{width:100%}input{width:100%;margin:0}`
const slider = (label, val = 50) => `<input type="range" aria-label="${label}" value="${val}">`
export const media = [
  guide(
    'E01',
    'input',
    'compare',
    'Pewarnaan ilustrasi|Color grading',
    'Geser batas hitam putih hingga tampak seluruh warna.|Slide the monochrome boundary to reveal the color.',
    'Editor foto bisa memperlihatkan hasil koreksi pada bagian yang sama.|A photo editor can show a correction at the exact same spot.',
    'Hindari bila dua gambar berbeda skala atau sudut.|Avoid images with different scales or angles.',
    'Susun versi asli dan hasil secara berdampingan.|Place the original beside the edit.',
    (t) => ({
      aliases: 'geser kanan kiri sebelum sesudah drag to compare two images',
      assets: ['valley.webp'],
      html: `<main class="stack"><div class="stage">${image(t)}<img src="valley.webp" alt=""><i></i></div>${slider(t('Proporsi berwarna', 'Color proportion'))}<div class="row">${t('Berwarna', 'Color')}<output>50%</output></div></main>`,
      css:
        photo +
        `.stage{--split:50%}img:first-child{filter:grayscale(1)}img+img{position:absolute;inset:0;clip-path:inset(0 calc(100% - var(--split)) 0 0)}i{position:absolute;left:var(--split);inset-block:0;border-left:2px solid white;box-shadow:0 0 5px var(--ink)}.row{justify-content:space-between}`,
      js: `const input=document.querySelector("input")
 input.oninput=()=>{const color=input.value+"%"
 document.querySelector(".stage").style.setProperty("--split",color)
 document.querySelector("output").textContent=color}`,
      stages: [
        t('Kiri berwarna, kanan monokrom.', 'Color on the left, monochrome on the right.'),
        t('Tepi vertikal mengikuti nilai penggeser.', 'The vertical edge tracks the slider.'),
        t('Pada 100%, seluruh danau berwarna.', 'At 100%, the entire lake is in color.'),
      ],
    }),
  ),
  guide(
    'E02',
    'press',
    'explore',
    'Buka jendela panorama|Panorama window',
    'Buka dan tutup potongan ilustrasi.|Open and close the cropped illustration.',
    'Sampul editorial dapat membuka konteks dari satu detail.|An editorial cover can reveal the context around one detail.',
    'Jangan memotong informasi harga atau teks petunjuk.|Do not crop prices or instructions.',
    'Gunakan gambar penuh dengan anotasi.|Annotate the full image.',
    (t) => ({
      assets: ['valley.webp'],
      html: `<main class="stack"><div class="stage">${image(t)}</div>${button(t, t('Buka / Tutup', 'Open / Close'))}</main>`,
      css:
        photo +
        `.stage{background:var(--canvas) var(--texture) center/100% 100% no-repeat}img{clip-path:inset(4% 32% round 50% 50% 0 0);transition:clip-path .7s cubic-bezier(.25,.9,.3,1)}.active img{clip-path:inset(0% 0% round 0% 0% 0 0)}`,
      js: autoChange,
    }),
  ),
  guide(
    'E03',
    'hover',
    'explore',
    'Lensa panorama|Panorama lens',
    'Gerakkan penunjuk, sentuh, atau geser untuk meneliti tepi danau.|Move the pointer, touch or slide to inspect the shoreline.',
    'Lensa membantu pembeli melihat detail tekstur tanpa pindah halaman.|A lens lets buyers inspect texture in place.',
    'Gambar kecil akan tampak pecah jika diperbesar.|Low-resolution images will look pixelated.',
    'Buka gambar resolusi penuh di halaman tersendiri.|Open a separate high-resolution view.',
    (t) => ({
      assets: ['valley.webp'],
      html: `<main class="stack"><div class="stage">${image(t)}<i></i></div><label>${t('Posisi lensa', 'Lens position')}${slider(t('Geser lensa', 'Move lens'))}</label></main>`,
      css:
        photo +
        `.stage{cursor:zoom-in}.stage i{position:absolute;inset:0;pointer-events:none;background:url(valley.webp) var(--x,50%) 50% / 200% auto;clip-path:circle(14% at var(--x,50%) 50%);filter:brightness(1.28)}`,
      js: `const stage=document.querySelector(".stage"),control=document.querySelector("input")
 control.oninput=()=>stage.style.setProperty("--x",control.value+"%")
 function inspect(e){const rect=stage.getBoundingClientRect();control.value=(e.clientX-rect.left)*100/rect.width;control.oninput()}
 stage.onpointermove=stage.onpointerdown=inspect`,
    }),
  ),
  guide(
    'E05',
    'press',
    'explain',
    'Lokasi pada gambar|Image locations',
    'Pilih salah satu nomor untuk membaca keterangan.|Select a number to read its annotation.',
    'Penanda pada diagram mengaitkan nama dan posisi benda.|Diagram markers relate names to locations.',
    'Jangan tumpuk penanda saat gambar mengecil.|Avoid overlapping markers on smaller images.',
    'Sertakan daftar bernomor di bawah gambar.|Include a numbered list below the image.',
    (t) => {
      const names = [t('Puncak gunung', 'Summit'), t('Permukaan air', 'Water surface')]
      return {
        assets: ['valley.webp'],
        html: `<main class="stack"><div class="stage">${image(t)}${names.map((n, i) => `<button aria-label="${i + 1}. ${n}" aria-pressed="${i === 0}">${i + 1}</button>`).join('')}</div><output>1. ${names[0]}</output></main>`,
        css:
          photo +
          `button{position:absolute;inset:24% auto auto 28%;border-radius:50%;border:1px solid white;background:var(--ink);color:white;width:44px;padding:0}button+button{top:63%;left:62%}[aria-pressed=true]{background:var(--line);color:var(--ink)}`,
        js: `const markers=[...document.querySelectorAll("button")]
 for(const marker of markers)marker.onclick=()=>{for(const b of markers)b.setAttribute("aria-pressed",String(b===marker))
 document.querySelector("output").textContent=marker.getAttribute("aria-label")}`,
      }
    },
  ),
  guide(
    'E11',
    'press',
    'navigate',
    'Album dua lanskap|Landscape album',
    'Pindah gambar dengan tombol sebelumnya atau berikutnya.|Use previous or next to change landscapes.',
    'Galeri produk dapat menyisakan ruang untuk deskripsi di bawahnya.|A product gallery can leave room for a description.',
    'Jangan sembunyikan informasi penentu di slide terakhir.|Keep essential buying information outside the last slide.',
    'Tampilkan kumpulan gambar vertikal.|Display a vertical image set.',
    (t) => ({
      aliases: 'slide gambar berikutnya next photo slide',
      assets: art,
      html: `<main class="stack"><div class="stage">${image(t)}<img hidden src="ridge.webp" alt="${t('Punggung gunung', 'Mountain ridge')}"></div><div class="row"><button aria-label="${t('Sebelumnya', 'Previous')}" disabled>←</button><output>1 / 2 · ${lake(t)}</output><button aria-label="${t('Berikutnya', 'Next')}">→</button></div></main>`,
      css: photo + `.row{justify-content:space-between}output{flex:1;text-align:center}`,
      js: `const [prev,next]=document.querySelectorAll("button"),images=[...document.images]
 function show(n){images.forEach((img,i)=>img.hidden=i!==n);prev.disabled=n===0;next.disabled=n===images.length-1
 document.querySelector("output").textContent=(n+1)+" / "+images.length+" · "+images[n].alt;(n===0?next:prev).focus()}
 next.onclick=()=>show(1);prev.onclick=()=>show(0)`,
    }),
  ),
]

const commitDrag = `// A fast flick can end before the next animation frame paints the last move.
 const commitPosition=()=>{
   if(d.isDragging)gsap.set(tile,{x:d.x,y:d.y})
 }
 document.addEventListener("pointerup",commitPosition,true)`
const pad = `.pad{position:relative;height:208px;background:radial-gradient(var(--line) 1px,transparent 1.4px) 0 0 / 16px 16px;border:1px solid var(--line);border-radius:12px}.tile{display:grid;place-items:center;background:var(--ink);color:white;min-height:62px;width:min(44%,116px);border-radius:var(--radius);border:1px solid var(--line);font-weight:600}`
export const gestures = [
  guide(
    'F01',
    'drag',
    'organize',
    'Urutan perjalanan|Trip order',
    'Seret nama tempat atau tekan panah untuk mengurutkan.|Drag place names or use the arrow buttons to reorder.',
    'Daftar rute tetap menunjukkan urutan sebelum dan sesudah perubahan.|An itinerary keeps the order clear before and after a move.',
    'Hindari seret sebagai satu-satunya cara memindahkan baris.|Avoid drag-only reordering.',
    'Sediakan tombol naik dan turun per baris.|Provide move up and move down buttons.',
    (t) => ({
      html: `<main><ol class="stack">${stepNames(t)
        .map(
          (s) =>
            `<li class="panel row"><b>⠿ ${s}</b><button aria-label="${t('Naikkan', 'Move up')} ${s}">↑</button><button aria-label="${t('Turunkan', 'Move down')} ${s}">↓</button></li>`,
        )
        .join('')}</ol><output></output></main>`,
      css: `ol{padding:0}li.panel{padding:.5rem .8rem}b{flex:1;display:flex;align-items:center;min-height:44px}button{padding:.5rem;width:44px}`,
      ...gsapCode(
        `const list=document.querySelector("ol")
 let transition
 function update(){
  const rows=[...list.children]
  rows.forEach((row,i)=>{const [up,down]=row.querySelectorAll("button")
   up.disabled=i===0;down.disabled=i===rows.length-1
   up.onclick=()=>move(row,i-1,true);down.onclick=()=>move(row,i+1,true)})
 }
 function move(row,index,focus){
  transition?.progress(1)
  const state=Flip.getState("li")
  const order=[...list.children].filter(el=>el!==row)
  list.insertBefore(row,order[index]||null)
  gsap.set(row,{y:0})
  update()
  if(!reduce.matches)transition=Flip.from(state,{duration:.28})
  document.querySelector("output").textContent=row.querySelector("b").textContent+" · "+(index+1)+" / "+list.children.length
  if(focus)row.querySelector("button:enabled").focus()
 }
 update()
 reduce.onchange=()=>transition?.progress(1)
 const draggers=Draggable.create("li",{type:"y",bounds:list,
  onDragEnd(){const rows=[...list.children],step=rows[1].offsetTop-rows[0].offsetTop
   const index=rows.indexOf(this.target)+Math.round(this.y/step)
   move(this.target,gsap.utils.clamp(0,rows.length-1,index),false)
   this.update()
  }})
 return ()=>{transition?.kill();draggers.forEach(d=>d.kill())}`,
        ['Draggable', 'Flip'],
      ),
    }),
  ),
  guide(
    'F46',
    'drag',
    'organize',
    'Kartu di dalam kanvas|Bounded canvas',
    'Seret kartu ke tepi atau gunakan empat tombol arah.|Drag the tile to the edge or use four direction buttons.',
    'Pembatas menjaga catatan tetap terlihat di papan kerja.|Bounds keep a note visible on a working canvas.',
    'Perbarui batas saat ukuran wadah berubah.|Recalculate bounds when the container changes.',
    'Pilih posisi dengan menu penjajaran.|Choose a position from an alignment menu.',
    (t) => ({
      html: `<main class="stack"><div class="pad"><div class="tile">${t('Catatan', 'Note')}</div></div><div class="row">${[t('Kiri', 'Left'), t('Atas', 'Up'), t('Bawah', 'Down'), t('Kanan', 'Right')].map((n, i) => `<button aria-label="${n}">${'←↑↓→'[i]}</button>`).join('')}</div></main>`,
      css: pad + `button{padding:.5rem;width:44px}`,
      ...gsapCode(
        `const tile=document.querySelector(".tile"),pad=tile.parentElement
 const [d]=Draggable.create(tile,{type:"x,y",bounds:pad,edgeResistance:1})
 ${commitDrag}
 const observer=new ResizeObserver(()=>d.applyBounds(pad))
 observer.observe(pad)
 document.querySelectorAll("button").forEach((b,i)=>b.onclick=()=>{
  gsap.set(tile,{x:d.x+[-24,0,0,24][i],y:d.y+[0,-24,24,0][i]})
  d.update();d.applyBounds(pad)})
 return ()=>{document.removeEventListener("pointerup",commitPosition,true);observer.disconnect();d.kill()}`,
        ['Draggable'],
      ),
    }),
  ),
  guide(
    'F47',
    'drag',
    'explore',
    'Lontaran dengan rem|Glide to a stop',
    'Lontarkan keping atau tekan tombol ke ujung.|Flick the puck or send it to an edge.',
    'Inersia pada deretan media memberi kesan berat setelah jari dilepas.|Inertia gives a media strip weight after release.',
    'Hindari untuk slider harga yang harus presisi.|Avoid on precise price controls.',
    'Pindah satu posisi per ketukan.|Advance one position per tap.',
    (t) => ({
      html: `<main class="stack"><div class="pad"><div class="tile">●</div></div><div class="row"><button>${t('Awal', 'Start')}</button><button>${t('Akhir', 'End')}</button></div></main>`,
      css:
        pad +
        `.pad{height:88px;padding-block:12px}.tile{width:62px;border-radius:50%;background:var(--ink)}`,
      ...gsapCode(
        `const tile=document.querySelector(".tile"),pad=tile.parentElement
 const [d]=Draggable.create(tile,{type:"x",bounds:pad,inertia:!reduce.matches,edgeResistance:1,throwResistance:1250})
 reduce.onchange=()=>{d.vars.inertia=!reduce.matches;if(reduce.matches){d.tween?.kill();d.update(true)}}
 ${commitDrag}
 document.querySelectorAll("button").forEach((button,i)=>button.onclick=()=>{
  gsap.killTweensOf(tile);gsap.set(tile,{x:i*(pad.clientWidth-tile.clientWidth)});d.update()})
 const resize=new ResizeObserver(()=>d.applyBounds(pad));resize.observe(pad)
 return ()=>{document.removeEventListener("pointerup",commitPosition,true);resize.disconnect();d.kill()}`,
        ['Draggable', 'InertiaPlugin'],
      ),
    }),
  ),
  guide(
    'F09',
    'input',
    'organize',
    'Bagi lebar panel|Split the workspace',
    'Atur lebar indeks dan area baca dengan penggeser.|Slide to resize the index and reading pane.',
    'Pengguna editor dapat memperluas kode tanpa kehilangan struktur berkas.|Editors can give code more room without losing the file tree.',
    'Hindari panel yang dapat menyusut hingga kontennya hilang.|Prevent panels from shrinking until content vanishes.',
    'Sediakan pilihan lebar tetap.|Offer fixed width choices.',
    (t) => ({
      html: `<main class="stack"><div><b>${t('Indeks', 'Index')}</b><b>${t('Artikel', 'Article')}</b></div><p><label for="width">${t('Lebar indeks', 'Index width')}</label> <output for="width" aria-live="off">40%</output><input id="width" type="range" min="32" max="64" value="40" aria-valuetext="40%"></p></main>`,
      css: `main>div{display:grid;grid-template-columns:var(--width,40%) 1fr;background:var(--paper) var(--texture) center/100% 100% no-repeat;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden}b{padding:1rem .6rem;min-height:150px;overflow-wrap:anywhere}b:first-child{background:var(--second);border-inline-end:2px solid var(--accent);color:var(--accent)}label{display:inline}output{font-weight:600}input{width:100%}`,
      js: `const range=document.querySelector("input")
const output=document.querySelector("output")
range.oninput=()=>{
 output.value=range.value+"%"
 range.setAttribute("aria-valuetext",output.value)
 document.querySelector("main").style.setProperty("--width",output.value)
}`,
    }),
  ),
]
