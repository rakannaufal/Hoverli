import { lesson, range, action, repeat, picture, paths, photos } from './lesson.mjs'

export const reveal = [
  lesson(
    23,
    'Slice Offset',
    'e effects image input',
    [
      'Pita foto bergeser berlawanan|Photo bands shift in opposite directions',
      'Geser ke kiri atau kanan. Kembali ke tengah untuk menyambungkan foto.|Slide either way. Return to the centre to reconnect the photo.',
      'Pembuka album perjalanan|Travel album intros',
      'Setiap pita memakai koordinat sumber yang sama. Hanya pergeseran mendatarnya yang berbeda.|Strips share a source coordinate system. Only the horizontal offset changes.',
      'Hindari memotong wajah atau dokumen.|Avoid slicing faces or documents.',
      'Gunakan satu foto utuh.|Show one complete photo.',
    ],
    (t) => ({
      assets: ['valley.webp'],
      body: `<div role="img" aria-label="${t('Lembah berbukit', 'Hilly valley')}">${repeat(8, (i) => `<div style="clip-path:inset(${12.5 * i}% 0 ${(7 - i) * 12.5}% 0)">${picture('valley')}</div>`)}</div>`,
      controls: range(t('Pergeseran pita', 'Strip offset'), 26),
      css: `.scene div{position:absolute;inset:0;overflow:hidden}.scene img{width:140%;max-width:none;height:100%;object-fit:cover;position:absolute;left:-20%}.scene div div{margin:0}`,
      js: `const level=one('#level'),strips=all('img')
 level.oninput=()=>{const x=level.valueAsNumber-50;strips.forEach((el,i)=>el.style.transform='translateX('+(i%2?x:-x)*.25+'%)')};level.oninput()`,
    }),
  ),
  lesson(
    24,
    'Instant Film Effect',
    'e effects image view',
    [
      'Foto instan muncul bertahap|Instant film develops in stages',
      'Ikuti perubahan cahaya, kontras, lalu warna pada cetakan.|Watch light, contrast and then colour develop in the print.',
      'Album kenangan|Memory albums',
      'Warna kembali setelah detail gelap mulai terbaca.|Colour returns after shadow detail appears.',
      'Jangan membuat foto produk menunggu animasi selesai.|Avoid delaying product photos for the effect.',
      'Tampilkan hasil cetak akhir.|Display the finished print.',
    ],
    (t) => ({
      assets: ['coast.webp'],
      body: `<figure>${picture('coast', t('Pantai', 'Beach'))}<figcaption>${t('Di tepi laut', 'By the sea')} · 07</figcaption></figure>`,
      css: `figure{padding:.6rem;margin:1rem 0;transform:rotate(-5deg);background:white;color:var(--ink);width:min(65%,14rem)}img{width:100%;aspect-ratio:1.22;display:block;object-fit:cover}figcaption{padding:.75rem .25rem .35rem;font-weight:700}@media print{img{filter:none!important}}`,
      js: `const photo=one('img');function paint(p){photo.style.filter='brightness('+(1.85-.85*clamp(p*2.4))+') contrast('+(.09+.91*clamp((p-.14)*2.2))+') saturate('+clamp((p-.47)*2.3)+')'}`,
      duration: 3600,
    }),
  ),
  lesson(
    25,
    'Neon Glitch Frame',
    'd effects text press',
    [
      'Bingkai neon mengikuti huruf|Neon frame follows a letter change',
      'Ganti kata. Perhatikan celah bingkai tepat di atas huruf yang berubah.|Change the word. Follow the gap above the replaced letter.',
      'Identitas acara musik|Music event identities',
      'Koordinat huruf menentukan posisi celah yang kemudian menutup.|Letter coordinates position the gap before it closes.',
      'Hindari kilatan dan pengulangan tanpa akhir.|Avoid flashes and endless playback.',
      'Gunakan garis bingkai utuh.|Show a solid frame.',
    ],
    (t) => ({
      body: `<div class="title hero"><svg aria-hidden="true"><rect x="2" y="2" rx="12" fill="none" stroke="var(--contour-blue)" stroke-width="4"/></svg><span></span></div>`,
      controls: action(t('Ganti kata', 'Change word')),
      css: `.title{position:relative;padding:1.4rem 2rem;letter-spacing:.08em;font:800 clamp(2rem,15cqi,5rem)/1 monospace}svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 0 6px var(--signal))}span{position:relative;text-shadow:-.03em 0 var(--second),.03em 0 var(--signal)}`,
      js: `const words=${JSON.stringify(t(['NADA', 'NAMA', 'SAMA', 'SANA', 'SINI', 'SISI'], ['TONE', 'TUNE', 'DUNE', 'DONE', 'BONE', 'BANE']).slice(0, 4))},span=one('span'),rect=one('rect')
 let i=0,dir=1
 span.textContent=words[i]
 const observer=new ResizeObserver(()=>{rect.setAttribute('width',span.parentElement.clientWidth-4);rect.setAttribute('height',span.parentElement.clientHeight-4)})
 observer.observe(span.parentElement);addEventListener('pagehide',()=>observer.disconnect())
 one('#action').onclick=()=>{
 const from=words[i];if(i===words.length-1)dir=-1;else if(!i)dir=1;i+=dir
 span.textContent=words[i]
 const letter=[...from].findIndex((ch,j)=>ch!==words[i][j])
 const w=span.offsetWidth/4,x=span.offsetLeft+letter*w-14
 rect.getAnimations().forEach(a=>a.cancel())
 if(!reduce.matches)rect.animate([{strokeDasharray:x+' '+w+' 2000 0'},{strokeDasharray:(x+w/2)+' 0 2000 0'}],{duration:620,easing:'ease-out'})
 }`,
    }),
  ),
  lesson(
    26,
    'Terminal Flicker',
    'd type text view',
    [
      'Jejak huruf terminal meredup|Terminal afterglow fades away',
      'Amati sisa huruf lama tepat di bawah karakter baru.|Watch the ghost below each new character.',
      'Judul bergaya monitor fosfor|Phosphor monitor headings',
      'Setiap perubahan meninggalkan jejak lokal. Cahaya seluruh layar tetap stabil.|Each change leaves a local trace while screen brightness stays stable.',
      'Jangan meniru kedipan layar frekuensi tinggi.|Never simulate high-frequency flashing.',
      'Tampilkan keluaran akhir secara langsung.|Show the final output immediately.',
    ],
    (t) => ({
      body: `<div aria-hidden="true"></div><output></output>`,
      css: `.scene div{display:flex;color:var(--accent);font:700 clamp(1.4rem,8cqi,3rem)/1.2 var(--display)}span{position:relative}span:after{position:absolute;top:.15em;left:.06em;content:attr(data-old);opacity:var(--power);color:var(--contour-blue);filter:blur(2px)}output{position:absolute;bottom:12%;font-size:.92rem}`,
      js: `const before='> 000000000',after='> ${t('TERHUBUNG', 'CONNECTED')}'
 const chars=Array.from(before,c=>{const span=document.createElement('span');span.dataset.old=c;one('.scene div').append(span);return span})
 function paint(p){chars.forEach((el,i)=>{const age=p-i*.062;el.textContent=age<0?before[i]:after[i];el.style.setProperty('--power',age<0?0:.46*clamp(1-age*4))})
 const status=p>=.7?'${t('Terhubung', 'Connected')}':'${t('Menyambungkan', 'Connecting')}'
 if(one('output').textContent!==status)one('output').textContent=status}`,
      duration: 2700,
    }),
  ),
  lesson(
    27,
    'Shared Element Transition',
    'b loading section press',
    [
      'Simbol pemuat menjadi logo navigasi|Loader becomes the navigation logo',
      'Buka album lalu kembali dan buka lagi. Bandingkan pemuatan awal dengan kunjungan kedua.|Open the album, return and reopen it. Compare the first and cached visits.',
      'Transisi dari pembuka ke album|Splash-to-album transitions',
      'Satu elemen mengikuti posisi logo di header sesudah foto siap. Kunjungan ulang memakai hasil dekode.|One element follows the measured header position once the image is ready. A repeat visit uses the decoded image.',
      'Jangan menunggu animasi saat data sudah tersedia.|Do not wait for an animation when data is ready.',
      'Langsung tampilkan header dan album.|Show the header and album immediately.',
    ],
    (t) => ({
      assets: ['ridge.webp'],
      engine: 'waapi',
      body: `<header><strong>${t('Album', 'Album')}</strong></header><b aria-hidden="true">◒</b><img hidden alt="${t('Puncak bukit', 'Hilltop')}">`,
      controls: `<div class="tools">${action(t('Buka album', 'Open album'))}<output></output></div>`,
      css: `.scene header{position:absolute;inset:0 0 auto;display:none;height:58px;padding:0 1rem;align-items:center;gap:.55rem}.scene.open header{display:flex}b{display:grid;place-items:center;border-radius:50%;width:7rem;aspect-ratio:1;color:var(--stage);background:var(--contour-sky);font:5rem/1 sans-serif;transform-origin:top left}header b{width:36px;font-size:1.5rem}img{position:absolute;top:58px;width:100%;height:calc(100% - 58px);object-fit:cover}`,
      js: `const mark=one('b'),photo=one('img'),button=one('#action'),status=one('output')
 let ready=false
 button.onclick=async()=>{
 mark.getAnimations().forEach(a=>a.cancel())
 if(scene.classList.contains('open')){scene.classList.remove('open');scene.append(mark);photo.hidden=true;button.textContent='${t('Buka album', 'Open album')}';status.textContent='';return}
 button.disabled=true
 const cached=ready
 try{
 if(!cached){status.textContent='${t('Memuat', 'Loading')}';photo.src='ridge.webp';await photo.decode();ready=true}
 const from=mark.getBoundingClientRect()
 one('header').prepend(mark);photo.hidden=false;scene.classList.add('open')
 const to=mark.getBoundingClientRect()
 if(!reduce.matches&&!cached)mark.animate([{transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+from.width/to.width+')'},{transform:'none'}],{duration:650,easing:'cubic-bezier(.22,.8,.22,1)'})
 status.textContent=cached?'${t('Dari memori', 'From memory')}':'${t('Siap', 'Ready')}';button.textContent='${t('Kembali', 'Back')}'
 }catch{status.textContent='${t('Gagal. Coba lagi.', 'Failed. Try again.')}'}finally{button.disabled=false;button.focus()}}`,
    }),
  ),
  lesson(
    28,
    'Partial Loading',
    'c loading list press recover',
    [
      'Tampilkan tiap bagian begitu siap|Show each section as it arrives',
      'Muat tiga bagian simulasi. Perhatikan urutan hasil, lalu ulangi catatan dan bandingkan jumlah percobaan.|Load three sample sections. Watch the order in which they arrive, then retry notes and compare attempt counts.',
      'Panel kerja dengan sumber terpisah|Workspace panels with independent sources',
      'Foto dan album tampil lebih dulu meski catatan belum selesai dimuat. Hanya catatan yang perlu diminta lagi.|Photos and albums appear while notes are still loading. Only notes need a second request.',
      'Bila semua bagian harus berasal dari versi data yang sama, periksa versinya sebelum menampilkan hasil.|If the sections must share a data version, verify it before showing the results.',
      'Berikan status dan tautan terpisah per bagian.|Offer a separate status and link per section.',
    ],
    (t) => ({
      light: true,
      body: `<div class="load"><div class="meter"><progress max="3" value="0" aria-label="${t('Bagian yang siap', 'Sections ready')}"></progress><output>0 / 3 ${t('siap', 'ready')}</output></div>
        <ul>${[t('Foto', 'Photos'), t('Catatan', 'Notes'), t('Album', 'Albums')].map((s) => `<li><b>${s}</b><span>${t('Menunggu', 'Waiting')}</span><small>0×</small></li>`).join('')}</ul></div>`,
      controls: action(t('Muat bagian', 'Load sections')),
      css: `.load{width:88%;font-variant-numeric:tabular-nums;padding-block:.75rem}
 .meter{display:flex;gap:.8rem;align-items:center;margin-bottom:.4rem}
 progress{flex:1;min-width:0;height:.85rem;accent-color:var(--accent)}
 output{font-size:.9rem}
 ul{list-style:none;padding:0;margin:0}
 li{display:grid;grid-template-columns:minmax(0,1fr) auto 2em;gap:.6rem;align-items:center;border-bottom:1px solid var(--line);padding:clamp(.45rem,2.5cqi,.9rem) 0}
 small{text-align:right}span{font-weight:700;color:var(--accent)}.failed{color:var(--red)}
 @container(max-width:16rem){li{grid-template-columns:1fr auto}span{grid-row:2}small{grid-area:1/2/3/3}}`,
      js: `const rows=all('li'),button=one('#action'),meter=one('progress')
 const counts=[0,0,0],waiting=new Set([0,1,2]),timers=new Set()
 function progress(){
   meter.value=rows.length-waiting.size
   one('output').textContent=meter.value+' / 3 ${t('siap', 'ready')}'
 }
 function load(i){
   const row=rows[i],value=row.querySelector('span')
   row.setAttribute('aria-busy','true')
   row.querySelector('small').textContent=++counts[i]+'×'
   value.className=''
   value.textContent='${t('Memuat…', 'Loading…')}'
   const timer=setTimeout(()=>{
     timers.delete(timer)
     if(i===1 && counts[i]===1){
       value.className='failed'
       value.textContent='${t('Gagal', 'Failed')}'
     }else{
       value.textContent=[32,18,4][i]+' ✓'
       waiting.delete(i)
       progress()
     }
     row.removeAttribute('aria-busy')
     if(!timers.size){
       button.textContent=waiting.size?'${t('Ulangi catatan', 'Retry notes')}':'${t('Mulai lagi', 'Restart')}'
       button.removeAttribute('aria-disabled')
     }
   },counts[i]===1?[180,760,450][i]:380)
   timers.add(timer)
 }
 button.onclick=()=>{
   if(timers.size)return
   if(!waiting.size){
     counts.fill(0)
     rows.forEach((_,i)=>waiting.add(i))
     progress()
   }
   button.setAttribute('aria-disabled','true')
   button.textContent='${t('Memuat…', 'Loading…')}'
   waiting.forEach(load)
 }
 addEventListener('pagehide',event=>{
   if(!event.persisted)timers.forEach(id=>clearTimeout(id))
 })`,
    }),
  ),
  lesson(
    29,
    'Split Reveal',
    'c loading image press',
    [
      'Dua panel terbuka saat foto siap|Two panels open when ready',
      'Buka foto kiri. Pulihkan panel kanan yang gagal dalam simulasi.|Open the left photo. Recover the simulated failure on the right.',
      'Galeri dua koleksi|Dual collection galleries',
      'Masing-masing foto membuka panel setelah dekode. Panel gagal bisa dipulihkan secara mandiri.|Each panel opens after decoding its image. A failed panel recovers independently.',
      'Jangan mengunci fokus di area yang belum siap.|Do not trap focus in a pending area.',
      'Gunakan tautan terpisah untuk setiap album.|Give each album its own link.',
    ],
    (t) => ({
      assets: paths.slice(0, 2),
      body: repeat(
        2,
        (i) =>
          `<section><img alt=""><button disabled>${i ? t('Lembah', 'Valley') : t('Bukit', 'Hill')}</button></section>`,
      ),
      controls: `<div class="tools">${action(t('Pulihkan kanan', 'Recover right'))}<output></output></div>`,
      css: `.scene{grid-template-columns:1fr 1fr;gap:2px}section{position:relative;overflow:hidden;display:grid;align-items:end;justify-items:center;padding-bottom:1rem;width:100%;height:100%}section:before{content:"";position:absolute;inset:0;background:var(--contour-sky);transition:transform .6s var(--ease-out)}section+section:before{background:var(--second)}section.ready:before{transform:translateX(-100%)}section+section.ready:before{transform:translateX(100%)}section img{position:absolute;z-index:-1;width:100%;height:100%;object-fit:cover}section button{position:relative;padding:.45rem}section button:disabled{opacity:1}`,
      js: `const retry=one('#action'),output=one('output')
 async function reveal(i,fail=false){
 const panel=all('section')[i],img=panel.querySelector('img'),button=panel.querySelector('button')
 const title=['${t('Bukit', 'Hill')}','${t('Lembah', 'Valley')}'][i]
 try{if(fail)throw Error('Simulated failure')
 img.src=['${photos[0]}.webp','${photos[1]}.webp'][i];await img.decode();panel.classList.add('ready');button.disabled=false;button.textContent=title
 button.onclick=()=>output.textContent=title+' ✓'
 }catch{button.textContent='${t('Gagal', 'Failed')}'}}
 retry.onclick=async()=>{retry.disabled=true;await Promise.all(all('section').map((s,i)=>s.classList.contains('ready')?null:reveal(i)))
 const ready=all('.ready').length===2;retry.disabled=ready;retry.hidden=ready;if(ready)all('section button')[1].focus()}
 reveal(0);reveal(1,true)`,
    }),
  ),
]
