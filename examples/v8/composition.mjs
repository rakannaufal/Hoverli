import { lesson, action, repeat, paths, picture, photos } from './lesson.mjs'

export const composition = [
  lesson(
    18,
    'Dashboard Rise',
    'l data chart view',
    [
      'Sumbu muncul sebelum data|Axes appear before the data',
      'Bandingkan dua grafik simulasi. Pulihkan seri kedua tanpa mengulang seri pertama.|Compare both sample charts. Recover the second series without restarting the first.',
      'Ringkasan data dari beberapa sumber|Summaries with multiple data sources',
      'Sumbu menetapkan rentang sebelum batang tumbuh. Satu seri gagal tanpa menghapus seri lainnya.|Axes establish the range before bars grow. A failed series leaves its neighbour intact.',
      'Bedakan angka nol dari data yang belum tersedia.|Distinguish zero from missing data.',
      'Sediakan tabel dengan status tiap seri.|Provide a table with per-series status.',
    ],
    (t) => ({
      light: true,
      body: `<div class="charts">${[t('Masuk', 'Inbound'), t('Keluar', 'Outbound')].map((label, i) => `<section><b>${label}</b><svg viewBox="0 0 160 120" aria-hidden="true"><path d="M6 5V114H156" stroke="currentColor" stroke-width="2" fill="none"/>${repeat(4, (j) => `<rect x="${15 + 36 * j}" width="24" height="0" rx="3" fill="var(--accent)"/>`)}</svg><output></output>${i ? action(t('Coba lagi', 'Retry')) : ''}</section>`).join('')}</div>`,
      css: `.charts{width:94%;display:grid;grid-template-columns:1fr 1fr;gap:.75rem;padding-block:1rem}section{min-width:0;display:grid;align-content:start;text-align:center;gap:.4rem}svg{width:100%}output{font-size:.85rem}section button{padding:.25rem .5rem}`,
      js: `const values=[[36,75,49,92],[65,46,20,58]],retry=one('#action')
 let recovered=false
 function bars(i,p){
 const section=all('section')[i]
 ;[...section.querySelectorAll('rect')].forEach((rect,n)=>{const h=values[i][n]*clamp(1.6*p-n*.18);rect.setAttribute('height',h);rect.setAttribute('y',113-h)})
 const output=section.querySelector('output')
 const next=p===1?values[i].join(' · '):i===1&&!recovered?'${t('Gagal dimuat', 'Load failed')}':''
 if(output.textContent!==next)output.textContent=next}
 let last=1
 function paint(p){if(p<last)recovered=false;last=p
 all('path').forEach(axis=>{axis.style.strokeDasharray='260';axis.style.strokeDashoffset=260*(1-clamp(p*5))})
 bars(0,clamp((p-.22)*1.6));bars(1,recovered?1:0);retry.hidden=recovered}
 retry.onclick=()=>{recovered=true;bars(1,1);retry.hidden=true;const out=all('output')[1];out.tabIndex=-1;out.focus()}`,
    }),
  ),
  lesson(
    19,
    'Grid Beams',
    'g layout grid press',
    [
      'Garis mengikuti rute fitur|Trace the route to a feature',
      'Pilih tujuan. Ubah lebar jendela dan perhatikan rute dari titik awal.|Select a destination. Resize and watch the route from the origin.',
      'Penjelasan hubungan fitur|Feature relationships',
      'Garis menempuh jarak horizontal dan vertikal minimum di kisi, dihitung dari pusat tombol.|A shortest orthogonal route uses the centres of the controls.',
      'Hindari rute yang saling menutupi.|Avoid overlapping routes.',
      'Tampilkan asal dan tujuan sebagai teks.|List the source and destination.',
    ],
    (t) => ({
      body: `<svg aria-hidden="true"><path fill="none" stroke="var(--contour-blue)" stroke-width="5" stroke-linejoin="round"/></svg><div class="nodes"><b>${t('Mulai', 'Start')}</b>${[t('Sketsa', 'Sketch'), t('Foto', 'Photo'), t('Teks', 'Text'), t('Suara', 'Audio'), t('Film', 'Film')].map((n, i) => action(n, 'n' + i)).join('')}</div>`,
      css: `svg{position:absolute;inset:0;width:100%;height:100%}.nodes{display:grid;position:relative;grid-template-columns:repeat(3,1fr);gap:3rem 1rem;width:92%;padding-block:1rem}.nodes>*{padding:.35rem;display:grid;place-items:center}.nodes b{border-radius:99px;color:var(--ink);background:var(--second)}@container(max-width:355px){.nodes{grid-template-columns:repeat(2,1fr);gap:1.25rem}}`,
      js: `const keys=all('button'),path=one('path')
 let target=keys.at(-1)
 function draw(){
 const point=el=>[el.offsetLeft+el.offsetWidth/2+el.parentElement.offsetLeft,el.offsetTop+el.offsetHeight/2+el.parentElement.offsetTop]
 const [x,y]=point(one('b')),[u,v]=point(target)
 path.setAttribute('d','M'+x+' '+y+' V'+(v+y)/2+' H'+u+' V'+v)
 keys.forEach(b=>b.setAttribute('aria-pressed',String(target===b)))}
 keys.forEach(b=>b.onclick=()=>{target=b;draw()
 if(!reduce.matches){const d=path.getTotalLength();path.style.strokeDasharray=d;path.getAnimations().forEach(a=>a.cancel());path.animate([{strokeDashoffset:d},{strokeDashoffset:0}],450).finished.then(()=>path.style.strokeDasharray='',()=>{})}})
 const observer=new ResizeObserver(draw);observer.observe(scene);observer.observe(one('.nodes'));draw()
 addEventListener('pagehide',()=>observer.disconnect())`,
    }),
  ),
  lesson(
    20,
    'Bento Build',
    'g layout grid view',
    [
      'Petak muncul sesuai dependensi|Tiles assemble in dependency order',
      'Ubah jumlah kolom lalu ulangi. Foto menjadi acuan lokasi dan waktu sebelum catatan muncul.|Change columns and replay. The photo anchors the location and time before the notes appear.',
      'Lembar perjalanan|Trip sheets',
      'Lokasi dan waktu menunggu foto. Catatan menunggu keduanya, terlepas dari posisi tampilan.|Place and time depend on the photo. Notes depend on both, regardless of layout.',
      'Hindari menahan informasi penting demi urutan animasi.|Do not delay essential content for choreography.',
      'Tampilkan seluruh petak bersamaan.|Show all tiles together.',
    ],
    (t) => ({
      assets: ['ridge.webp'],
      body: `<article><figure>${picture('ridge', t('Bukit', 'Ridge'))}</figure><b>${t('Puncak', 'Summit')}</b><time>06.20</time><p>${t('Cahaya pagi menyentuh lereng timur.', 'Morning light on the eastern slope.')}</p></article>`,
      controls: action(t('Ubah kolom', 'Switch columns')),
      css: `article{display:grid;gap:.55rem;width:92%;grid-template-columns:1.4fr 1fr;padding-block:1rem}article.wide{grid-template-columns:repeat(3,1fr)}article>*{background:var(--contour-sky);color:var(--stage);display:grid;place-items:center;text-align:center;margin:0;padding:.8rem;border-radius:12px}figure{grid-row:span 2;position:relative;overflow:hidden;min-height:7rem}img{width:100%;height:100%;object-fit:cover;position:absolute}time{background:var(--second);font-weight:800}p{grid-column:1/-1;background:white}.wide p{grid-column:2/-1}`,
      js: `const tiles=all('article>*')
 const dependencies=[[],[0],[0],[1,2]],ends=[]
 dependencies.forEach((parents,i)=>ends[i]=Math.max(0,...parents.map(j=>ends[j]))+[.34,.24,.32,.29][i])
 function paint(p){tiles.forEach((tile,i)=>{const start=Math.max(0,...dependencies[i].map(j=>ends[j]))
 const value=1-(1-clamp((p-start)/(ends[i]-start)))**3
 tile.style.opacity=value;tile.style.transform='translateY('+(1-value)*23+'px)'})}
 one('#action').onclick=()=>{const wide=one('article').classList.toggle('wide');one('#action').setAttribute('aria-pressed',String(wide))}`,
      still: 1,
    }),
  ),
  lesson(
    21,
    'Shooting Stars',
    'o effects section view',
    [
      'Bintang melintas di luar judul|Meteors avoid the title',
      'Perhatikan ruang tenang di tengah saat ekor bintang memudar.|Watch the clear centre as the tails fade.',
      'Pembuka agenda pengamatan langit|Stargazing event opening',
      'Jalur hanya memakai pita di luar ruang baca. Setiap garis memiliki waktu hidup sendiri.|Trajectories stay outside the reading band. Each trail has its own lifetime.',
      'Hindari gerakan di belakang teks panjang.|Avoid moving marks behind paragraphs.',
      'Gunakan peta langit statis.|Use a static sky map.',
    ],
    (t) => ({
      engine: 'canvas',
      body: `<canvas width="960" height="540" aria-hidden="true"></canvas><h1 class="hero">${t('Langit malam', 'Night sky')}</h1>`,
      css: `.hero{position:absolute;padding:.4rem;color:var(--accent);background:var(--paper);border-radius:var(--field)}`,
      js: `const ctx=one('canvas').getContext('2d'),tone=getComputedStyle(scene).getPropertyValue('--contour-blue')
 function paint(p){ctx.clearRect(0,0,960,540)
 for(let i=0;i<140;i++){ctx.fillStyle=i%4?'#439ce3a3':tone;ctx.fillRect(i*317%956,i*i*33%538,i%3+1,i%3+1)}
 for(let i=0;i<8;i++){
 const u=clamp((p-i*.09)/.37)
 if(u===0||u===1)continue
 const x=190+(i*237)%540+230*u,y=(i%2?376:8)+126*u
 const g=ctx.createLinearGradient(x-162,y-80,x,y)
 g.addColorStop(0,'transparent');g.addColorStop(1,tone)
 ctx.globalAlpha=Math.sin(u*Math.PI);ctx.strokeStyle=g;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-162,Math.max(i%2?356:0,y-80));ctx.lineTo(x,y);ctx.stroke();ctx.globalAlpha=1
 }}`,
      duration: 3700,
    }),
  ),
  lesson(
    22,
    'Scrolling Card Columns',
    'g motion list view',
    [
      'Kolom foto berhenti saat fokus|Photo columns stop on focus',
      'Tekan Tab ketika foto bergerak. Pilih satu foto untuk mencatatnya.|Press Tab during movement. Select a photo to mark it.',
      'Pemilih foto pada portofolio|Portfolio image pickers',
      'Fokus pada satu foto menghentikan kedua kolom dan menampilkan seluruh tombol.|Focusing one photo stops both columns and reveals the full button.',
      'Jangan memindahkan sasaran yang sedang digunakan.|Do not move an active target.',
      'Gunakan kisi foto statis.|Use a fixed photo grid.',
    ],
    (t) => ({
      assets: paths,
      body: repeat(
        2,
        (k) =>
          `<div>${repeat(3, (i) => `<button aria-label="${t('Cetakan', 'Print')} 0${k * 3 + i + 1}">${picture(photos[(k + i) % 3])}<b>0${k * 3 + i + 1}</b></button>`)}</div>`,
      ),
      controls: `<output>${t('Pilih cetakan', 'Select a print')}</output>`,
      css: `.scene{grid-template-columns:1fr 1fr;grid-template-rows:100%;height:clamp(14rem,51vw,19rem);padding-inline:3%;gap:2%}.scene div{display:grid;gap:10px;width:100%;height:100%;padding:8px 5px;overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--signal) transparent}.scene button{position:relative;padding:0;width:100%;height:clamp(6.25rem,23vw,8.5rem);border-radius:12px;overflow:hidden;border:0}.scene button[aria-pressed=true]{outline:4px solid var(--signal)}img{width:100%;height:100%;object-fit:cover}b{position:absolute;bottom:7px;left:7px;padding:.15rem .55rem;color:var(--accent-hover);background:var(--paper);border-radius:var(--field);font-variant-numeric:tabular-nums}`,
      js: `const columns=all('.scene div')
 let frozen=false
 function paint(p){if(frozen)return;columns.forEach((c,i)=>c.scrollTop=(c.scrollHeight-c.clientHeight)*(i?1-p:p))}
 function freeze(){frozen=true;stop()}
 function reveal(key){
 const col=key.parentElement,offset=key.getBoundingClientRect().top-col.getBoundingClientRect().top
 col.scrollTop+=offset+key.offsetHeight/2-col.clientHeight/2}
 scene.addEventListener('focusin',e=>{freeze()
 const key=e.target.closest('button')
 if(key?.matches(':focus-visible'))reveal(key)})
 scene.onpointerdown=freeze
 scene.addEventListener('wheel',freeze,{passive:true})
 all('.scene button').forEach(b=>b.onclick=()=>{freeze();reveal(b);all('.scene button').forEach(k=>k.setAttribute('aria-pressed',String(k===b)));one('output').textContent=b.getAttribute('aria-label')})
 one('#go').onclick=()=>{frozen=false}`,
      duration: 4400,
    }),
  ),
]
