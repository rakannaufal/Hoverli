import { study } from './study.mjs'

export const pictureLoading = [
  // LD16
  study({
    id: 'c27a',
    component: 'image',
    topic: 'loading',
    trigger: 'view',
    goal: 'feedback',
    where: 'Galeri editorial|Editorial gallery',
    title: 'Gambar kecil menunggu versi tajam|Thumbnail to Full Resolution',
    task: 'Bandingkan tepi bukit sebelum dan sesudah gambar selesai didekode.|Compare the ridge edges before and after decoding.',
    benefit:
      'Pratinjau ringan memberi gambaran saat versi tajam belum siap.|A small preview supplies context while the sharp asset decodes.',
    risk: 'Jangan menghapus gambar kecil sebelum dekode berhasil.|Retain the thumbnail until the full image decodes successfully.',
    alternative: 'Pertahankan pratinjau kecil bila dekode gagal.|Keep the preview if decoding fails.',
    result:
      'Versi tajam muncul di bidang yang sama tanpa bingkai putih.|The sharp version appears in place without a blank frame.',
    aliases: 'LQIP thumbnail progressive image loading decode',
    make: (t) => ({
      html: `<main class="stack"><figure><img src="ridge-small.webp" alt=""><img src="ridge.webp" alt="${t('Siluet bukit saat senja', 'Ridges at dusk')}"></figure><p role="status">${t('Ukuran penuh', 'Full size')}</p><button id="go">${t('Muat ulang', 'Reload')}</button></main>`,
      css: `figure{position:relative;aspect-ratio:1.85;margin:0;overflow:hidden;background:var(--canvas) var(--texture) center/100% 100% no-repeat;border-radius:var(--radius)}img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}button{justify-self:start}`,
      assets: ['ridge.webp', 'ridge-small.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const all = selector => Array.from(document.querySelectorAll(selector));
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const image=all("img")[1]
let serial=0
setupPlayback(async()=>{
 const id=++serial
 if(reduce.matches)return
 image.style.opacity=0
 statusLine.textContent="${t('Pratinjau 32 piksel', '32-pixel preview')}"
 try{
  await Promise.all([image.decode(),wait(920)])
  if(id!==serial)return
  image.style.opacity=1
  statusLine.textContent="${t('Ukuran penuh', 'Full size')}"
  await image.animate([{opacity:0},{opacity:1}],{duration:320}).finished.catch(()=>{})
 }catch{
  if(id===serial)statusLine.textContent="${t('Pratinjau saja', 'Preview only')}"
 }
})`,
    }),
  }),
  // LD17
  study({
    id: 'c28a',
    component: 'image',
    topic: 'loading',
    trigger: 'view',
    goal: 'feedback',
    where: 'Katalog mode|Fashion catalog',
    title: 'Warna dasar sebelum foto tampil|Palette First Paint',
    task: 'Bandingkan warna bidang awal dengan gambar akhir.|Compare the initial background with the finished image.',
    benefit:
      'Warna yang berasal dari gambar mengurangi lonjakan kontras.|A color sampled from the image limits contrast jumps.',
    risk: 'Jangan gunakan warna dasar untuk menyampaikan detail produk.|The placeholder cannot convey product detail.',
    alternative:
      'Cadangkan rasio gambar dan teks keterangan.|Reserve the aspect ratio and a text caption.',
    result:
      'Bidang biru rata berubah menjadi foto tanpa menggeser keterangan.|A blue surface becomes a photo without shifting its caption.',
    aliases: 'dominant color palette placeholder loading photo',
    make: (t) => ({
      html: `<main class="stack"><figure><div><svg viewBox="0 0 195 100" aria-hidden="true"><rect width="195" height="100" fill="#6897b5"/></svg><img src="valley.webp" alt="${t('Palet biru lembah', 'Blue valley palette')}"></div><figcaption>${t('Koleksi warna · Biru danau', 'Color collection · Lake blue')}</figcaption></figure><button id="go">${t('Muat ulang', 'Reload')}</button></main>`,
      css: `figure{margin:0}figure div{aspect-ratio:1.95;display:grid;overflow:hidden;border-radius:var(--radius)}svg,img{grid-area:1/1;min-height:0;width:100%;height:100%;object-fit:cover}figcaption{padding-top:.75rem;font-weight:600}button{justify-self:start}`,
      assets: ['valley.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const photo=one("img")
let current
setupPlayback(async()=>{
 current?.cancel()
 if(reduce.matches)return
 current=photo.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:1280,easing:"ease-in-out"})
 await current.finished.catch(()=>{})
})
reduce.onchange=()=>current?.cancel()`,
    }),
  }),
  // LD18
  study({
    id: 'e64a',
    component: 'image',
    topic: 'loading',
    trigger: 'view',
    goal: 'explain',
    where: 'Album foto|Photo album',
    title: 'Dari BlurHash menjadi foto|Blur Tile Decode',
    task: 'Perhatikan petak warna di awal dan bandingkan dengan foto lengkap.|Compare the initial soft color field with the full image.',
    benefit:
      'Beberapa koefisien warna dapat merepresentasikan foto sebelum berkas utuh tiba.|A few color coefficients approximate a photo before the full file arrives.',
    risk: 'Dekode pada ukuran layar penuh memboroskan waktu.|Full-resolution placeholder decoding wastes work.',
    alternative:
      'Dekode pada ukuran kecil lalu perbesar untuk pratinjau.|Decode at a small size and enlarge the preview.',
    result:
      'Kanvas 32 × 20 diganti gambar lembah tanpa perubahan ukuran bingkai.|A 32 × 20 canvas gives way to the valley image in the same frame.',
    aliases: 'blurhash image loading decode low resolution memuat',
    make: (t) => ({
      html: `<main class="stack"><section><canvas width="32" height="20" aria-hidden="true"></canvas><img src="valley.webp" alt="${t('Lembah dan danau', 'Valley and lake')}"></section><p>BlurHash · 4 × 3</p><button id="go">${t('Muat ulang', 'Reload')}</button></main>`,
      css: `section{position:relative;aspect-ratio:1.66;border-radius:.6rem;overflow:hidden}img,canvas{position:absolute;width:100%;height:100%;object-fit:cover}img{transition:opacity .36s}button{justify-self:start}`,
      assets: ['valley.webp'],
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const alphabet="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz#$%*+,-.:;=?@[]^_{|}~"
const hash="LqB~0QWFIAxt%%bIbwoJRpjboga}"
const read=s=>[...s].reduce((n,c)=>n*83+alphabet.indexOf(c),0)
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
const toByte=v=>255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)
const maximum=(read(hash[1])+1)/166
const color=read(hash.slice(2,6))
const bands=[[16,8,0].map(n=>linear(((color>>n)&255)/255))]
for(let i=6;i<hash.length;i+=2){
 const encoded=read(hash.slice(i,i+2))
 bands.push([361,19,1].map(divisor=>{
  const value=(Math.floor(encoded/divisor)%19-9)/9
  return Math.sign(value)*value**2*maximum
 }))
}
const ctx=one("canvas").getContext("2d")
const preview=ctx.createImageData(32,20)
for(let y=0;y<20;y++)for(let x=0;x<32;x++){
 const rgb=[0,0,0]
 bands.forEach((band,i)=>{
    const weight=Math.cos(Math.PI*x*(i%4)/32)*Math.cos(Math.PI*y*Math.floor(i/4)/20)
    band.forEach((v,c)=>rgb[c]+=v*weight)
 })
 preview.data.set([...rgb.map(toByte),255],(32*y+x)*4)
}
ctx.putImageData(preview,0,0)
const image=one("img")
let turn=0
setupPlayback(async()=>{
 if(reduce.matches)return
 const id=++turn
 image.style.opacity=0
 await Promise.allSettled([image.decode(),wait(1040)])
 if(id===turn&&image.naturalWidth)image.style.opacity=1
 await Promise.allSettled(image.getAnimations().map(a=>a.finished))
})`,
    }),
  }),
]
