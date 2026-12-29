import { lesson, range, action, repeat } from './lesson.mjs'

export const editor = [
  lesson(
    34,
    'Brushing and Linking',
    'l data chart input',
    [
      'Seleksi grafik terhubung ke peta|Chart selection linked to a map',
      'Pilih rentang dengan dua batas. Aktifkan utara, lalu hapus rentang.|Set both range limits. Select north, then clear the range.',
      'Perbandingan stasiun pengamatan|Observation station comparisons',
      'Satu himpunan ID menandai batang dan lokasi. Filter wilayah tetap aktif saat rentang dibersihkan.|One ID set marks bars and locations. The region filter survives clearing the range.',
      'Jangan hanya mengandalkan warna untuk menandai seleksi.|Use more than colour to indicate selection.',
      'Sediakan daftar ID terpilih.|List selected IDs.',
    ],
    (t) => ({
      light: true,
      body: `<svg viewBox="0 0 360 170" aria-hidden="true"><path d="M187 58L240 14L303 26L347 76L322 152L232 143L185 101Z" fill="var(--canvas)" stroke="var(--accent)"/><path d="M180 84H350M8 146H168" stroke="var(--ink)" stroke-dasharray="3 3"/>${[
        [204, 66],
        [236, 102],
        [260, 44],
        [281, 126],
        [317, 71],
      ]
        .map(
          ([x, y], i) =>
            `<g><rect x="${12 + i * 32}" y="${126 - i * 23}" width="23" height="${20 + i * 23}"/><circle cx="${x}" cy="${y}" r="12"/><text x="${23 + i * 32}" y="162">${i + 1}</text><text x="${x}" y="${y + 5}">${i + 1}</text></g>`,
        )
        .join('')}</svg><output></output>`,
      controls: `<div class="bounds"><label>${t('Dari', 'From')}<input id="lo" type="range" min="1" max="5" value="2"></label><label>${t('Sampai', 'To')}<input id="hi" type="range" min="1" max="5" value="4"></label></div><div class="tools">${action(t('Utara', 'North'))}${action(t('Hapus rentang', 'Clear range'), 'reset')}</div>`,
      css: `svg{width:95%}g{fill:var(--line)}g.on{fill:var(--accent);stroke:var(--ink);stroke-width:2}text{stroke:none;fill:var(--ink);font-weight:800;text-anchor:middle;font-size:13px}g.on text:last-child{fill:white}.bounds{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:1rem}output{padding:.5rem}`,
      js: `const lo=one('#lo'),hi=one('#hi'),region=one('#action')
 let north=false
 function draw(){const ids=[]
 all('g').forEach((g,i)=>{const keep=i+1>=+lo.value&&i+1<=+hi.value&&(!north||i%2===0);g.classList.toggle('on',keep);if(keep)ids.push(i+1)})
 region.setAttribute('aria-pressed',String(north));one('output').textContent='${t('Stasiun', 'Stations')} '+(ids.join(', ')||'—')}
 lo.oninput=()=>{hi.value=Math.max(+lo.value,+hi.value);draw()}
 hi.oninput=()=>{lo.value=Math.min(+lo.value,+hi.value);draw()}
 region.onclick=()=>{north=!north;draw()};one('#reset').onclick=()=>{lo.value=1;hi.value=5;draw()};draw()`,
    }),
  ),
  lesson(
    35,
    'Semantic Zoom',
    'l data chart press',
    [
      'Zoom mengubah tingkat informasi|Zoom changes the level of detail',
      'Pilih area lalu perbesar untuk membaca tiap lokasi. Perkecil lagi.|Choose a region, zoom into its sites, then zoom back out.',
      'Peta kelompok titik|Cluster maps',
      'Pusat tetap pada area aktif saat jumlah agregat diganti titik terpisah.|The active region stays centred as totals become individual sites.',
      'Jangan hilangkan nama wilayah asal saat skala berubah.|Keep the name of the parent region visible.',
      'Gunakan daftar bertingkat.|Use a nested list.',
    ],
    (t) => ({
      body: `<svg viewBox="0 0 400 200" aria-hidden="true"><path d="M-200 160Q50 27 200 100T680 36" stroke="var(--contour-blue)" stroke-width="4" fill="none"/>${[2, 4, 3].map((n, i) => `<g transform="translate(${i * 146 + 54} 100)"><circle r="30"/><text y="7">${n}</text>${repeat(n, (j) => `<g class="point" transform="translate(${Math.sin((j * 6.283) / n) * 27} ${Math.cos((j * 6.283) / n) * 27})"><circle r="10"/><text y="3">${j + 1}</text></g>`)}</g>`).join('')}</svg><output></output>`,
      controls: `<div class="tools">${['A', 'B', 'C'].map((s) => action(s, s)).join('')}${action(t('Perbesar', 'Zoom in'))}</div>`,
      css: `svg{width:100%;max-height:240px}circle{fill:var(--contour-sky)}.chosen circle{fill:var(--second);stroke:var(--accent);stroke-width:2}text{font-size:20px;font-weight:800;fill:var(--ink);text-anchor:middle}.point text{font-size:9px}.point,.zoom .chosen>circle,.zoom .chosen>text{display:none}.zoom .chosen .point{display:block}output{padding:.5rem}`,
      js: `const map=one('svg'),buttons=all('.tools button').slice(0,3),toggle=one('#action')
 let selected=1,detail=false
 function show(){
 const w=detail?170:400
 map.setAttribute('viewBox',[selected*146+54-w/2,100-w/4,w,w/2].join(' '));map.classList.toggle('zoom',detail)
 all('svg>g').forEach((g,i)=>{g.classList.toggle('chosen',selected===i);buttons[i].setAttribute('aria-pressed',String(selected===i))})
 toggle.textContent=detail?'${t('Perkecil', 'Zoom out')}':'${t('Perbesar', 'Zoom in')}'
 const n=[2,4,3][selected];one('output').textContent=buttons[selected].id+' · '+(detail?Array.from({length:n},(_,i)=>buttons[selected].id+(i+1)).join(', '):n+' ${t('lokasi', 'sites')}')}
 buttons.forEach((b,i)=>b.onclick=()=>{selected=i;show()});toggle.onclick=()=>{detail=!detail;show()};show()`,
    }),
  ),
  lesson(
    36,
    'Scrubbing Preview',
    'e gesture timeline input',
    [
      'Pratinjau tanpa mengubah posisi putar|Preview without moving the playhead',
      'Geser 24 bingkai perahu, lalu batalkan dengan Escape atau simpan posisi.|Scrub 24 sailing frames, then cancel with Escape or commit.',
      'Pratinjau linimasa animasi|Animation timeline previews',
      'Posisi sementara dan posisi putar tersimpan terpisah sampai dikonfirmasi.|Preview and playback positions are separate until confirmed.',
      'Hindari mengunduh media penuh untuk setiap gerakan.|Avoid fetching a full media file on each movement.',
      'Sediakan gambar kecil dengan waktu.|Offer timed thumbnails.',
    ],
    (t) => ({
      assets: ['shore.webp'],
      body: `<div role="img" aria-label="${t('Perahu di pesisir', 'Boat near the coast')}"></div><output></output>`,
      controls:
        range(t('Pratinjau', 'Preview'), 0) +
        `<div class="tools">${action(t('Simpan posisi', 'Commit'))}${action(t('Batal', 'Cancel'), 'cancel')}</div>`,
      css: `.scene div{width:100%;aspect-ratio:360/152;background:url('shore.webp') center 0/100% 2400% no-repeat}output{padding:.45rem 1rem;font-size:.9rem}`,
      js: `const slider=one('#level'),time=i=>'00:'+String(i).padStart(2,'0')
 slider.max=23;let saved=0
 function preview(){const i=slider.valueAsNumber;one('[role=img]').style.backgroundPositionY=i*100/23+'%';one('output').textContent=time(i)+' · ${t('Tersimpan', 'Saved')} '+time(saved);slider.setAttribute('aria-valuetext',time(i))}
 function cancel(){slider.value=saved;preview()}
 slider.oninput=preview;one('#action').onclick=()=>{saved=+slider.value;preview()};one('#cancel').onclick=cancel;document.onkeydown=e=>{if(e.key==='Escape'&&slider.valueAsNumber!==saved){e.preventDefault();cancel()}};preview()`,
    }),
  ),
  lesson(
    37,
    'Ripple Edit',
    'b motion timeline press',
    [
      'Potongan menggeser klip dan takarir|Trims move clips and captions',
      'Potong satu detik dari A, lalu urungkan. Amati awal B dan C.|Trim one second from A and undo. Watch the start of B and C.',
      'Penyuntingan video bertakarir|Captioned video editing',
      'Klip lanjutan dan takarir memakai waktu awal yang sama, termasuk setelah pembatalan.|Clips and captions share start times, including after undo.',
      'Jangan menggeser trek yang dikunci.|Leave locked tracks in place.',
      'Tampilkan tabel waktu masuk dan keluar.|Show in and out times.',
    ],
    (t) => ({
      body: `<div class="tracks"><b>${t('Video', 'Video')}</b><div>${['A', 'B', 'C'].map((s) => `<span>${s}</span>`).join('')}</div><b>${t('Takarir', 'Captions')}</b><div>${repeat(3, () => '<span></span>')}</div></div><output></output>`,
      controls: `<div class="tools">${action(t('Potong 1 dtk', 'Trim 1 s'))}${action(t('Urungkan', 'Undo'), 'undo')}</div>`,
      css: `.tracks{width:94%}.tracks div{display:flex;gap:1px;margin:.4rem 0 1rem}span{display:grid;place-items:center;min-height:3rem;border-radius:7px;color:var(--stage);font-weight:800;background:var(--contour-sky);transition:width .24s var(--ease-out)}div+ b+div span{background:var(--second)}output{margin-bottom:1rem}`,
      js: `let duration=5;const undo=one('#undo'),trim=one('#action')
 function draw(){all('span').forEach((s,i)=>{s.style.width=([duration,3,3][i%3]*9)+'%';if(i>=3)s.textContent=[0,duration,duration+3][i-3]+'s'})
 one('output').textContent='B '+duration+'s · C '+(duration+3)+'s · ∑ '+(duration+6)+'s'
 undo.disabled=duration===5;trim.disabled=duration===2}
 trim.onclick=()=>{duration--;draw();if(trim.disabled)undo.focus()};undo.onclick=()=>{duration++;draw();if(undo.disabled)trim.focus()};draw()`,
    }),
  ),
  lesson(
    38,
    'Reduced Motion',
    'b motion list press',
    [
      'Urutkan ulang tanpa kehilangan fokus|Reorder without losing focus',
      'Pindahkan lagu lalu aktifkan minim gerak saat lagu bergeser. Urungkan perubahan.|Move a track, switch on reduced motion mid-transition, then undo.',
      'Antrean pemutaran|Play queues',
      'Urutan diperbarui sebelum animasi dimulai. Menghentikan transisi tidak mengubah data atau riwayat.|Order updates before animation. Cancelling motion preserves history and data.',
      'Jangan menimpa preferensi sistem untuk mengurangi gerak.|Always honour system reduced motion.',
      'Gunakan perpindahan instan dengan posisi tertulis.|Move instantly and display positions.',
    ],
    (t) => ({
      light: true,
      engine: 'waapi',
      body: `<ol>${t(['Arus', 'Ombak', 'Pasir'], ['Current', 'Wave', 'Sand'])
        .map((s, i) => `<li><button id="track${i}">${s}</button></li>`)
        .join('')}</ol>`,
      controls: `<div class="tools">${action(t('Minim gerak', 'Reduce motion'))}${action(t('Urungkan', 'Undo'), 'undo')}</div><output></output>`,
      css: `ol{width:80%;padding-inline-start:2rem}li{margin:.5rem 0}li button{width:100%;text-align:left}.scene li:first-child button{background:var(--accent);color:white}output{font-size:.875rem}`,
      js: `const list=one('ol'),historyStack=[],toggle=one('#action'),undo=one('#undo')
 let quiet=false
 function sync(){toggle.setAttribute('aria-pressed',String(reduce.matches||quiet));toggle.disabled=reduce.matches
 if(reduce.matches||quiet)list.getAnimations({subtree:true}).forEach(a=>a.cancel())}
 function arrange(order,focus){
 const from=new Map(order.map(li=>[li,li.getBoundingClientRect().top]))
 list.replaceChildren(...order);focus.focus({preventScroll:true});undo.disabled=!historyStack.length
 one('output').textContent=order.map(li=>li.textContent).join(' · ')
 if(!quiet&&!reduce.matches)order.forEach(li=>{li.getAnimations().forEach(a=>a.cancel());const dy=from.get(li)-li.getBoundingClientRect().top;li.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:680,easing:'ease-out'})})}
 all('li button').forEach(b=>{b.setAttribute('aria-label',b.textContent+' · ${t('Pindah ke awal atau akhir', 'Move to top or bottom')}');b.onclick=()=>{const order=all('li'),row=b.parentElement
 historyStack.push([order,b]);if(historyStack.length>20)historyStack.shift()
 const others=order.filter(k=>k!==row);arrange(order[0]===row?[...others,row]:[row,...others],b)}})
 toggle.onclick=()=>{quiet=!quiet;sync()};reduce.onchange=sync;sync()
 undo.disabled=true;undo.onclick=()=>arrange(...historyStack.pop())`,
    }),
  ),
  lesson(
    39,
    'Bidirectional Navigation',
    'h navigation navigation press',
    [
      'Arah baca berubah, waktu tetap maju|Reading direction changes, time moves forward',
      'Pilih bab, balik arah baca lalu majukan waktu.|Choose a chapter, flip the reading direction and advance time.',
      'Pemutar dengan navigasi multibahasa|Multilingual media players',
      'Urutan jalur mengikuti arah bahasa. Kontrol waktu mempertahankan urutan kronologis.|Breadcrumbs follow language direction. Time controls keep chronological order.',
      'Jangan membalik ikon waktu secara otomatis.|Do not mirror time icons automatically.',
      'Pakai judul bab dan penanda waktu tekstual.|Use chapter titles and time labels.',
    ],
    (t) => ({
      light: true,
      body: `<nav><b></b><span aria-hidden="true">›</span><button id="chapter"></button></nav><div dir="ltr" class="tools">${action('− 5s', 'back')}<output></output>${action('+ 5s', 'next')}</div>`,
      controls: action(t('Balik arah baca', 'Flip reading direction')),
      css: `nav{display:flex;gap:.75rem;align-items:center}nav:dir(rtl) span{transform:scaleX(-1)}span{font-size:2rem}nav button{padding-inline:.8rem}`,
      js: `const nav=one('nav'),chapter=one('#chapter')
 let rtl=false,part=1,time=15
 function draw(){nav.dir=rtl?'rtl':'ltr';nav.lang=rtl?'ar':document.documentElement.lang
 one('b').textContent=rtl?'المكتبة':'${t('Pustaka', 'Library')}'
 chapter.textContent=(rtl?'الفصل ':'${t('Bab', 'Chapter')} ')+part
 one('output').textContent='00:'+String(time).padStart(2,'0')
 one('#back').disabled=time<=0;one('#next').disabled=time>=55
 one('#action').setAttribute('aria-pressed',String(rtl))}
 one('#action').onclick=()=>{rtl=!rtl;draw()};chapter.onclick=()=>{part=part%3+1;time=0;draw()}
 one('#back').onclick=()=>{time-=5;draw()};one('#next').onclick=()=>{time+=5;draw()};draw()`,
    }),
  ),
  lesson(
    40,
    'Live Region',
    'm status message press recover',
    [
      'Ringkasan tugas dalam satu pengumuman|Batch task announcements',
      'Periksa tiga foto simulasi. Buka kesalahan lalu pilih foto pengganti.|Check three sample photos. Jump to the error and choose a replacement.',
      'Pemeriksaan sebelum ekspor|Pre-export checks',
      'Satu status merangkum hasil dan tombol membawa fokus ke berkas bermasalah.|A single status summarises results and a button focuses the failed file.',
      'Hindari membacakan setiap persen kemajuan.|Avoid announcing every progress increment.',
      'Gunakan daftar hasil dengan tautan per galat.|List results with a link per error.',
    ],
    (t) => ({
      light: true,
      body: `<ul>${['01', '02', '03'].map((n) => `<li>${n}.webp <b>—</b></li>`).join('')}</ul><button id="replace" hidden>${t('Ganti 02.webp', 'Replace 02.webp')}</button>`,
      controls: `<div class="tools">${action(t('Periksa foto', 'Check photos'))}${action(t('Ke kesalahan', 'Jump to error'), 'jump')}</div><p role="status" aria-atomic="true"></p>`,
      css: `ul{width:90%;padding:0;list-style:none}li{display:flex;justify-content:space-between;gap:.5rem;padding:.55rem;border-bottom:1px solid var(--line)}b{color:var(--success)}li.failed b{color:var(--red)}#replace{margin-bottom:1rem}p{min-height:1.5rem}`,
      js: `const start=one('#action'),jump=one('#jump'),replace=one('#replace'),status=one('[role=status]'),files=all('li b')
 jump.hidden=true
 const ready='${t('Siap', 'Ready')}'
 start.onclick=async()=>{if(start.getAttribute('aria-disabled')==='true')return
 start.setAttribute('aria-disabled','true');status.textContent='';jump.hidden=replace.hidden=true
 files.forEach(b=>b.textContent='…')
 const jobs=files.map((b,i)=>new Promise((resolve,reject)=>requestAnimationFrame(()=>i===1?reject(Error('Sample format error')):resolve())))
 const results=await Promise.allSettled(jobs)
 results.forEach((result,i)=>{const ok=result.status==='fulfilled';files[i].textContent=ok?ready:'${t('Format salah', 'Wrong format')}';files[i].parentElement.classList.toggle('failed',!ok)})
 status.textContent='${t('2 siap. Foto 02 perlu diganti.', '2 ready. Replace photo 02.')}';jump.hidden=replace.hidden=false;start.removeAttribute('aria-disabled')}
 jump.onclick=()=>replace.focus()
 replace.onclick=()=>{files[1].textContent=ready;files[1].parentElement.classList.remove('failed');jump.hidden=replace.hidden=true;status.textContent='${t('3 foto siap.', '3 photos ready.')}';start.focus()}`,
    }),
  ),
]
