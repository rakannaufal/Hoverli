import { lesson, action, repeat, paths } from './lesson.mjs'
export const text = [
  lesson(
    5,
    'Gradient Flow',
    'd type text view',
    [
      'Sorotan warna mengalir per kata|Color follows each word',
      'Perhatikan durasi sorotan pada kata pendek dan panjang.|Compare the highlight duration on short and long words.',
      'Lirik yang dibaca berurutan|Line-by-line lyrics',
      'Panjang kata menentukan waktu lintasan sebelum kata berikutnya aktif.|Word length sets the travel time before the next word starts.',
      'Warna saja sulit diikuti oleh sebagian pembaca.|Color alone can be hard to follow.',
      'Pertahankan garis bawah pada kata aktif.|Underline the current word.',
    ],
    (t) => ({
      body: `<h1 class="hero">${t('Di antara bukit', 'Between the hills')
        .split(' ')
        .map((w) => '<span>' + w + '</span>')
        .join(' ')}</h1>`,
      css: `h1{padding:1rem}span{display:inline-block;color:var(--ink);background:linear-gradient(95deg,var(--accent),#167de8,var(--ink),var(--accent));background-size:200% 100%;background-clip:text}span.on{color:transparent;text-decoration:underline var(--accent) .07em;text-underline-offset:.16em}`,
      js: `const words=all('span'),total=words.reduce((n,w)=>n+w.textContent.length,0)
 function paint(p){let x=Math.min(p,.99999)*total
 for(const word of words){const size=word.textContent.length
 word.classList.toggle('on',x>=0&&x<size)
 word.style.backgroundPosition=(100-100*clamp(x/size))+'% 0';x-=size}}`,
    }),
  ),
  lesson(
    6,
    'Letter Flip',
    'd type text press',
    [
      'Huruf berbalik dua sisi|Reversible letter flip',
      'Tekan dua kali dengan cepat untuk membalik arah.|Press twice quickly to reverse mid-flip.',
      'Judul mode siang dan malam|Day and night headings',
      'Dua muka berbagi engsel sehingga arah bisa berubah sebelum animasi selesai.|Two faces share a hinge and can reverse before settling.',
      'Jangan pakai huruf terbalik sebagai label tindakan penting.|Keep essential action labels upright.',
      'Tukar kata tanpa memutar.|Replace the word directly.',
    ],
    (t) => {
      const a = t('PAGI', 'DAWN'),
        b = t('SORE', 'DUSK')
      return {
        body: `<div class="word hero" aria-hidden="true">${repeat(4, (i) => `<div><b>${a[i]}</b><b>${b[i]}</b></div>`)}</div><output>${a}</output>`,
        controls: action(t('Ganti waktu', 'Switch time')),
        css: `.word{display:flex;gap:1.5cqi;perspective:550px}.word div{width:19cqi;height:24cqi;transform-style:preserve-3d;transition:transform .75s var(--ease-out)}.word b{position:absolute;inset:0;display:grid;place-items:center;background:var(--contour-sky);color:var(--ink);border-radius:var(--field);backface-visibility:hidden}.word b+b{transform:rotateX(180deg);background:var(--second)}.turned div{transform:rotateX(180deg)}output{position:absolute;bottom:1rem}`,
        js: `one('#action').onclick=()=>{const on=one('.word').classList.toggle('turned');one('output').textContent=on?'${b}':'${a}'}`,
      }
    },
  ),
  lesson(
    7,
    'Strike & Replace',
    'd type text press recover',
    [
      'Coret dan ganti kata|Strike out a word and replace it',
      'Pilih kata yang ingin diperbaiki. Tekan lagi untuk mengembalikannya.|Choose a word to correct. Press it again to undo.',
      'Pratinjau penyuntingan naskah|Copy editing preview',
      'Garis selesai sebelum pengganti muncul. Fokus tetap pada kata yang dipilih.|The strike finishes before replacement. Focus stays on the selected word.',
      'Hindari perubahan makna tanpa persetujuan.|Avoid changing meaning without approval.',
      'Perlihatkan versi awal dan akhir berdampingan.|Show the original and revision together.',
    ],
    (t) => ({
      light: true,
      engine: 'waapi',
      body: `<p>${t('Temui kami', 'Join us on')} <button aria-pressed="false">${t('Senin', 'Monday')}</button> ${t('di', 'at')} <button aria-pressed="false">${t('taman', 'the park')}</button></p>`,
      css: `p{font-size:clamp(1.25rem,6cqi,2rem);font-weight:700;padding:1rem;line-height:2}p button{font-size:inherit;position:relative;padding:.1em .32em;border:0;border-radius:4px;border-bottom:2px dotted}i{position:absolute;height:3px;background:var(--second);width:100%;left:0;top:50%;transform-origin:left}`,
      js: `const changes=['${t('Jumat', 'Friday')}','${t('studio', 'the studio')}']
 all('button').forEach((word,i)=>{const old=word.textContent;let changed=false
 word.onclick=async()=>{if(word.querySelector('i'))return
 const bar=document.createElement('i');word.append(bar)
 if(!reduce.matches)await bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],360).finished
 changed=!changed;word.textContent=changed?changes[i]:old;word.setAttribute('aria-pressed',String(changed))
 const selection=getSelection();selection.selectAllChildren(word)
 }})`,
    }),
  ),
  lesson(
    8,
    'Split Halves',
    'd type text view',
    [
      'Dua belahan huruf menyatu|Two halves align on the baseline',
      'Perhatikan garis tengah setiap kata saat kedua sisi menyatu.|Watch the middle of each word as its halves meet.',
      'Judul poster pameran|Exhibition poster title',
      'Setiap kata membawa kedua potongannya ketika berpindah baris.|Each word keeps both halves together when the line wraps.',
      'Potongan teks akan mengganggu paragraf panjang.|Split text interrupts long paragraphs.',
      'Gunakan judul utuh.|Show the complete heading.',
    ],
    (t) => ({
      body: `<h1 class="hero" aria-label="${t('Garis Tengah', 'Middle Line')}">${t(
        'Garis Tengah',
        'Middle Line',
      )
        .split(' ')
        .map((w) => `<span aria-hidden="true"><b>${w}</b><b>${w}</b></span>`)
        .join(' ')}</h1>`,
      css: `.hero{padding:1rem;font-size:clamp(2.3rem,15cqi,5rem)}span{display:inline-grid}b{grid-area:1/1;clip-path:inset(0 0 49.9%);color:var(--accent)}b+b{clip-path:inset(50% 0 0);color:var(--contour-blue)}`,
      js: `const parts=all('b');function paint(p){const x=42*Math.pow(1-clamp(p*1.45),3);parts.forEach((part,i)=>part.style.transform='translateX('+(i%2?-x:x)+'%)')}`,
    }),
  ),
  lesson(
    9,
    'Text Shimmer',
    'c loading progress view feedback',
    [
      'Kilau saat menyiapkan gambar|Shimmer while preparing a photo',
      'Kilau berhenti saat foto siap. Simulasikan koneksi lambat jika foto muncul seketika.|The sheen stops when the photo is ready. Simulate a slow connection if the photo appears instantly.',
      'Status saat mendekode foto|Photo decoding status',
      'Kilau berhenti setelah foto selesai didekode dan status diumumkan.|The sheen stops on decode and the status is announced.',
      'Hindari menunda tampilan gambar yang sudah siap.|Do not delay images that are ready.',
      'Tampilkan pesan status biasa.|Display a plain status message.',
    ],
    (t) => ({
      assets: ['coast.webp'],
      body: `<img alt="${t('Pesisir', 'Shore')}" hidden><strong role="status" class="hero"></strong>`,
      controls: action(t('Simulasikan koneksi lambat', 'Simulate a slow connection')),
      css: `img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.33}strong{position:relative;padding:1rem}.busy{color:transparent;background:linear-gradient(105deg,var(--ink) 30%,var(--accent) 50%,var(--ink) 70%);background-clip:text;background-size:240% 100%;animation:shine 1.1s linear infinite}@keyframes shine{to{background-position:-170% 0}}`,
      js: `const message=one('strong'),img=one('img')
 let previous=1, request=0,timer
 function paint(p){const start=p<previous||!request;previous=p;if(start)load(false)}
 function load(slow){
 clearTimeout(timer)
 const current=++request
 img.hidden=true
 message.textContent='${t('Menyiapkan', 'Preparing')}';message.className='hero busy'
 function decode(){img.src='coast.webp'
 img.decode().then(()=>{if(request!==current)return;img.hidden=false;message.textContent='${t('Foto siap', 'Photo ready')}'},()=>{if(request===current)message.textContent='${t('Foto gagal dimuat', 'Image unavailable')}'}).finally(()=>{if(request===current)message.className='hero'})}
 if(slow)timer=setTimeout(decode,1600);else decode()}
 one('#action').onclick=()=>{stop();load(true)}
 addEventListener('pagehide',()=>clearTimeout(timer))
 `,
      duration: 1150,
    }),
  ),
  lesson(
    10,
    '3D Flip Menu',
    'h navigation navigation press navigate',
    [
      'Balik panel ke submenu|Flip a panel to its submenu',
      'Buka koleksi, pilih album atau tekan Escape untuk kembali.|Open the collection, select an album or press Escape to return.',
      'Menu dua tingkat|Two-level navigation',
      'Hanya sisi yang terlihat menerima fokus.|Only the visible face accepts focus.',
      'Jangan menyembunyikan jalur kembali.|Keep the return path visible.',
      'Ganti panel seketika.|Swap panels instantly.',
    ],
    (t) => ({
      body: `<div class="flip"><section><strong>${t('Pustaka', 'Library')}</strong>${action(t('Buka koleksi', 'Open collection'))}</section><section inert>${action(t('Kembali', 'Back'), 'back')}${action(t('Lanskap', 'Landscapes'), 'album')}</section></div><output></output>`,
      css: `.scene{perspective:680px}.flip{width:76%;height:10rem;transform-style:preserve-3d;transition:transform .42s var(--ease-out)}section{position:absolute;inset:0;display:grid;justify-items:center;align-content:center;gap:1rem;backface-visibility:hidden;color:var(--ink);background:var(--signal);border-radius:16px}section+section{transform:rotateY(180deg);background:var(--second)}.open{transform:rotateY(180deg)}output{position:absolute;bottom:1rem}`,
      js: `const [front,back]=all('section')
 function flip(open){one('.flip').classList.toggle('open',open);front.inert=open;back.inert=!open;one(open?'#back':'#action').focus({preventScroll:true})}
 one('#action').onclick=()=>flip(true);one('#back').onclick=()=>flip(false)
 document.onkeydown=e=>{if(e.key==='Escape'&&front.inert){e.preventDefault();flip(false)}}
 one('#album').onclick=()=>{one('output').textContent='${t('Lanskap dipilih', 'Landscapes selected')}';flip(false)}`,
    }),
  ),
  lesson(
    11,
    'Expanding Tabs',
    'h navigation navigation press navigate',
    [
      'Label tab aktif melebar|Active tab expands to show its label',
      'Pilih tab dengan panah atau sentuhan.|Switch tabs with arrows or touch.',
      'Navigasi ringkas untuk album|Compact album navigation',
      'Tab aktif memakai ruang sisa tanpa menyembunyikan tab tetangga.|The active label takes spare space without hiding adjacent tabs.',
      'Jangan hilangkan nama aksesibel pada tab kecil.|Keep small tabs accessible by name.',
      'Tampilkan semua nama dalam daftar.|List all names.',
    ],
    (t) => {
      const labels = [t('Foto', 'Photos'), t('Album', 'Albums'), t('Favorit', 'Favorites')]
      return {
        light: true,
        body: `<div role="tabpanel" id="pane" class="hero"></div><div role="tablist" aria-label="${t('Pustaka', 'Library')}">${labels.map((s, i) => `<button id="tab${i}" role="tab" aria-controls="pane" aria-label="0${i + 1} ${s}">0${i + 1}<span>${s}</span></button>`).join('')}</div>`,
        css: `[role=tablist]{display:flex;gap:.35rem;width:92%}button[role=tab]{display:flex;align-items:center;justify-content:center;gap:.3rem;flex:0 0 46px;padding:.25rem;transition:flex-grow .24s var(--ease-out)}button[aria-selected=true]{flex-grow:1}button[aria-selected=false] span{display:none}span{overflow:hidden;text-overflow:ellipsis}`,
        js: `const tabs=all('button'),pane=one('#pane')
function select(n){tabs.forEach((tab,i)=>{tab.tabIndex=n===i?0:-1;tab.setAttribute('aria-selected',String(n===i))});pane.textContent=tabs[n].querySelector('span').textContent;pane.setAttribute('aria-labelledby',tabs[n].id)}
tabs.forEach((tab,i)=>{tab.onclick=()=>select(i);tab.onkeydown=e=>{const n={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key];if(n===undefined)return;e.preventDefault();select(n);tabs[n].focus()}});select(0)`,
      }
    },
  ),
  lesson(
    12,
    'Worm Pagination',
    'h navigation navigation press navigate',
    [
      'Penanda halaman memanjang lalu menyusut|Stretching page indicator',
      'Pilih beberapa nomor cepat dan balik arah sebelum ekor menyusul.|Choose pages quickly and reverse before the tail catches up.',
      'Penanda halaman buku foto|Photo book page control',
      'Dua ujung penanda memiliki waktu tempuh berbeda dan bisa berbalik di tengah jalan.|The ends travel at different rates and can reverse in flight.',
      'Hindari indikator tanpa nomor aktif.|Keep the active page number visible.',
      'Pindahkan garis penanda tanpa transisi.|Move the marker instantly.',
    ],
    (t) => ({
      assets: paths,
      body: `<img src="ridge.webp" alt=""><nav aria-label="${t('Halaman foto', 'Photo pages')}">${repeat(3, (i) => action(i + 1, 'p' + i))}<i></i></nav>`,
      css: `.scene img{position:absolute;width:100%;height:100%;object-fit:cover}nav{position:absolute;bottom:1rem;display:flex;background:white;padding:0 0 10px;border-radius:15px}nav button{border:0;padding:.35rem;width:56px;background:white}button[aria-current]{font-weight:800;text-decoration:underline}i{position:absolute;bottom:6px;height:6px;background:var(--accent);border-radius:8px;left:10px;right:122px;transition: left .38s var(--ease-out),right .38s var(--ease-out)}`,
      js: `const keys=all('button'),worm=one('i'),photos=['ridge','valley','coast'];let at=0
 function show(n){worm.style.transitionDelay=reduce.matches?'0s':n>at?'.12s,0s':'0s,.12s'
 worm.style.left=10+56*n+'px';worm.style.right=10+56*(2-n)+'px'
 one('img').src=photos[n]+'.webp';keys[at].removeAttribute('aria-current');keys[n].setAttribute('aria-current','page');at=n}
 keys.forEach((k,i)=>k.onclick=()=>show(i));show(0)`,
    }),
  ),
]
