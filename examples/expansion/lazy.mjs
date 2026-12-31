import { esc, repeat, slider, toggle } from './kit.mjs'

const compact = `
  .subject{gap:.75rem}
  .surface{min-width:0;font-size:.92rem;padding:clamp(.75rem,3vw,1.25rem)}
  .surface img{display:block;object-fit:cover;width:100%;border-radius:10px}
  .surface b{color:var(--accent)}
  @media(max-height:380px){.subject{gap:.5rem;margin-block:.5rem}.surface{font-size:.875rem;padding:.7rem}}
`

export function loadingPhotos(r) {
  const { t, name, n } = r
  const title = `<div class="legend">${esc(name)}</div>`
  if (n === 3) {
    const waiting = t('Menunggu', 'Waiting'),
      spent = t('Batas tercapai', 'Limit reached')
    const cards = repeat(3, (i) => `<div><span>0${i + 1}</span><b></b></div>`)
    return {
      ...slider(
        r,
        title + `<div class="surface"><div class="tries">${cards}</div><p id="state"></p></div>`,
        compact +
          `.tries{display:flex;gap:.55rem}.tries div{border:1px solid var(--line);border-radius:12px;text-align:center;flex:1;padding:.65rem .2rem}
        .tries .used{background:var(--second);color:var(--accent-hover)}.tries b{display:block;font-size:1.4rem}.tries .used b{color:var(--signal)}
        #state{font-weight:650;margin:.75rem 0 0}`,
        `const slots=document.querySelectorAll('.tries div')
        const attempts=[{at:0,code:503},{at:500,code:429},{at:1500,code:503}]
        function paint(p){
          const elapsed=Math.round(p*2000)
          const count=attempts.filter(a=>a.at<=elapsed).length
          slots.forEach((slot,i)=>{
            slot.classList.toggle('used',i<count)
            slot.querySelector('b').textContent=i<count?attempts[i].code:'…'
          })
          const next=attempts[count]
          const status=next?${JSON.stringify(waiting)}+' '+(next.at-elapsed)+' ms':${JSON.stringify(spent)}
          document.querySelector('#state').textContent=count+'/3 · '+status
          value.textContent=elapsed+' ms'
          control.setAttribute('aria-valuetext',value.textContent+' · '+status)
        }`,
        t('Waktu', 'Time'),
      ),
      task: t(
        'Majukan waktu hingga 2 detik. Setelah tiga kegagalan, tidak ada permintaan keempat.',
        'Advance to two seconds. After three failures there is no fourth request.',
      ),
      why: t(
        'Dua jeda yang makin panjang membatasi beban saat layanan bermasalah.',
        'Two increasing delays limit the load on a struggling service.',
      ),
      caution: t(
        'Hormati Retry-After. Hanya ulangi operasi yang aman untuk dicoba lagi.',
        'Respect Retry-After and retry only safe operations.',
      ),
      alt: t('Tawarkan percobaan ulang manual.', 'Offer a manual retry.'),
    }
  }
  if (n === 4) {
    const active = t('Dalam jangkauan', 'In range')
    return {
      ...slider(
        r,
        title +
          `<div class="surface"><div class="port"><div id="asset"></div></div><strong id="state"></strong></div>`,
        compact +
          `.port{overflow:hidden;height:118px;position:relative;border-radius:10px;background:var(--canvas)}
        #asset{width:62%;height:100%;position:absolute;top:0}#asset img{height:100%}
        #state{display:block;margin-top:.55rem}`,
        `const asset=document.querySelector('#asset')
        let request
        function paint(p){
          const offset=Math.round(p*150)
          asset.style.left=offset+'%'
          if(offset<100&&(!request||request.signal.aborted)){
            request=new AbortController()
            const image=new Image()
            image.alt=${JSON.stringify(t('Bukit saat senja', 'Ridge at dusk'))}
            request.signal.addEventListener('abort',()=>{
              image.removeAttribute('src')
              image.remove()
            },{once:true})
            image.src='ridge.webp'
            asset.append(image)
          }
          if(offset>=100)request?.abort()
          const state=request?.signal.aborted?request.signal.reason.name:${JSON.stringify(active)}
          document.querySelector('#state').textContent=state
          value.textContent=offset+'%'
          control.setAttribute('aria-valuetext',value.textContent+' · '+state)
        }`,
        t('Posisi gambar', 'Image position'),
        17,
        ['ridge.webp'],
      ),
      task: t(
        'Geser foto hingga keluar dari panel. Bawa kembali untuk memulai permintaan baru.',
        'Slide the photo out of view, then bring it back to start a new request.',
      ),
      why: t(
        'AbortController memberi satu sinyal untuk melepas gambar dan menghentikan pekerjaan yang masih tertunda.',
        'AbortController gives one signal to detach the image and cancel pending work.',
      ),
      caution: t(
        'Berkas lokal bisa sudah selesai dimuat sebelum pembatalan. Byte yang sudah diterima tidak dapat ditarik kembali.',
        'A local file can finish before cancellation. Bytes already received cannot be reclaimed.',
      ),
      alt: t(
        'Untuk satu gambar sederhana, gunakan loading="lazy".',
        'For a single image consider loading="lazy".',
      ),
    }
  }
  const images = ['coast', 'valley', 'ridge']
  const rows = images
    .map(
      (src, i) =>
        `<div class="tile"><img alt="" src="${src}.webp"><b>${String.fromCharCode(65 + i)}</b><span></span></div>`,
    )
    .join('')
  return {
    ...slider(
      r,
      title + `<div class="surface"><div class="queue">${rows}</div></div>`,
      compact +
        `.queue{display:flex;gap:.6rem}.tile{flex:1;min-width:0;display:grid;gap:.25rem}.tile img{height:88px}
      .tile b{border-top:4px solid var(--line)}.tile.first b{border-color:var(--accent)}.tile.first img{outline:3px solid var(--accent)}`,
      `const tiles=[...document.querySelectorAll('.tile')]
       function paint(p){
         const focus=Math.round(800*p)
         const jobs=[0,360,800].map((y,i)=>({tile:tiles[i],gap:Math.abs(focus-y)}))
         jobs.sort((a,b)=>a.gap-b.gap)
         for(const [i,{tile,gap}] of jobs.entries()){
           tile.querySelector('span').textContent=gap+' px'
           tile.classList.toggle('first',i===0)
           tile.parentNode.append(tile)
         }
         value.textContent=focus+' px'
         control.setAttribute('aria-valuetext',value.textContent+' · '+jobs.map(j=>j.tile.querySelector('b').textContent).join(', '))
       }`,
      t('Posisi baca', 'Reading position'),
      35,
      images.map((src) => src + '.webp'),
    ),
    task: t(
      'Geser posisi baca. Foto terdekat selalu menempati urutan pertama.',
      'Move the reading position. The nearest photo comes first.',
    ),
    why: t(
      'Prioritas dihitung ulang dari jarak ke posisi baca saat ini.',
      'Priority is recalculated from the current reading position.',
    ),
    caution: t(
      'Contoh memakai gambar lokal untuk menunjukkan urutan antrean. Hindari menunda gambar utama.',
      'The local thumbnails illustrate a queue. Never delay the main image.',
    ),
  }
}

// A template holds inert markup. Code and media become active only on insertion.
export function onDemand(r) {
  const { n, t, name } = r
  const title = `<div class="legend">${esc(name)}</div>`
  const example = (
    action,
    placeholder,
    content,
    style,
    why,
    script = '',
    assets = [],
    reset = t('Tutup', 'Close'),
  ) => {
    const view = toggle(
      r,
      title +
        `<div class="surface"><div class="prompt">${placeholder}</div><div id="slot" aria-live="polite"></div><template>${content}</template></div>`,
      compact +
        `.surface{display:grid;align-content:center;min-height:154px;gap:0}.active .prompt{display:none}.prompt{text-align:center}
      .surface svg{display:block;width:100%;height:auto}#slot{min-width:0}#slot:empty{display:none}#slot input{width:100%;margin:0}
      #slot h2{font-size:1.2rem}` +
        style,
      action,
      reset,
      `const slot=document.querySelector('#slot')
       slot.replaceChildren()
       if(active){
         slot.append(document.querySelector('template').content.cloneNode(true))
         ${script}
       }`,
      assets,
    )
    return {
      ...view,
      why,
      task: t(
        'Pilih “' + action + '”. Perhatikan isi yang baru tersedia, lalu kembali.',
        'Select “' + action + '”. Inspect the newly available content, then return.',
      ),
    }
  }
  if (n === 0) {
    return example(
      t('Buka pemutar', 'Open player'),
      `<div class="poster"><img src="ridge.webp" alt="${t('Bukit saat senja', 'Ridge at dusk')}"><b>00:09</b></div>`,
      `<img src="valley.webp" alt="${t('Danau pagi', 'Morning lake')}"><label for="film">${t('Cuplikan', 'Frame')} <span>00:03</span></label><input type="range" id="film" min="0" max="9" value="3">`,
      `.poster{position:relative}.poster img{height:156px}.poster b{position:absolute;right:12px;bottom:10px;padding:.2rem .45rem;background:var(--second);color:var(--accent-hover);border-radius:6px}
      #slot img{height:109px}#slot label{display:flex;justify-content:space-between;margin-top:.35rem}`,
      t(
        'Poster menunda pemasangan pemutar sampai diminta. Penggeser ini memakai tiga gambar lokal.',
        'A poster delays mounting the player until requested. This scrubber uses three local frames.',
      ),
      `const film=slot.querySelector('#film')
       film.addEventListener('input',()=>{
         const i=Math.min(2,Math.floor(film.valueAsNumber/3))
         const frame=slot.querySelector('img')
         frame.src=['ridge.webp','valley.webp','coast.webp'][i]
         frame.alt=${JSON.stringify(t(['Bukit saat senja', 'Danau pagi', 'Pantai'], ['Ridge at dusk', 'Morning lake', 'Coast']))}[i]
         slot.querySelector('span').textContent='00:0'+film.value
       })`,
      ['ridge.webp', 'valley.webp', 'coast.webp'],
      t('Kembali ke poster', 'Back to poster'),
    )
  }
  if (n === 1) {
    const roads = `<svg viewBox="0 0 400 112" role="img" aria-label="${t('Jalur ke danau', 'Route to the lake')}"><rect width="400" height="112" rx="10" fill="var(--canvas)"/><g stroke="var(--line)" stroke-width="8">${repeat(8, (i) => `<path d="M${22 + i * 56} 0l-26 112"/>`)}<path d="M0 21L400 36M0 75L400 88"/></g><path d="M51 77L126 79L191 28L318 34" stroke="var(--accent)" stroke-width="5" fill="none"/><circle cx="318" cy="34" r="9" fill="var(--stage)"/></svg>`
    return example(
      t('Aktifkan peta', 'Activate map'),
      roads,
      `<div class="map">${roads}</div><label for="zoom">${t('Perbesaran', 'Zoom')} <span>1.0×</span></label><input id="zoom" type="range" min="10" max="18" value="10">`,
      '.map{overflow:hidden;border-radius:10px}.map svg{transform-origin:80% 30%}#slot label{display:flex;justify-content:space-between}',
      t(
        'Sketsa statis cukup untuk pembaca yang tidak ingin mengubah skala.',
        'A static sketch is enough when readers do not need to zoom.',
      ),
      `const zoom=slot.querySelector('#zoom')
       zoom.addEventListener('input',()=>{
         const scale=zoom.valueAsNumber/10
         slot.querySelector('svg').style.transform='scale('+scale+')'
         slot.querySelector('span').textContent=scale.toFixed(1)+'×'
       })`,
    )
  }
  if (n === 2)
    return example(
      t('Baca dua komentar', 'Read two comments'),
      `<div class="topic"><img src="valley.webp" alt=""><div><b>${t('Jalur danau', 'Lake trail')}</b><p>${t('2 komentar', '2 comments')}</p></div></div>`,
      `<ol><li>${t('Jalurnya teduh?', 'Is the trail shaded?')}</li><li>${t('Mulai dari jembatan sampai danau.', 'From the bridge to the lake.')}</li></ol>`,
      '.topic{display:flex;align-items:center;text-align:left;gap:1rem}.topic img{width:38%;height:100px}.topic b{font-size:1.15rem}ol{margin:0;padding:0;list-style:none}li{border-inline-start:3px solid var(--accent);padding:.4rem .7rem}li+li{margin:.5rem 0 0 1.7rem;background:var(--canvas)}',
      t(
        'Artikel bisa dibaca sebelum percakapan diminta.',
        'The article is readable before the discussion loads.',
      ),
      '',
      ['valley.webp'],
    )
  if (n === 3)
    return example(
      t('Buka bantuan', 'Open help'),
      `<svg viewBox="0 0 104 68" aria-hidden="true"><path fill="var(--canvas)" stroke="var(--accent)" stroke-width="2" d="M11 12Q11 3 20 3H72Q82 3 82 13V34Q82 44 72 44H38L22 56V44H20Q11 44 11 34Z"/><path stroke="var(--accent)" stroke-width="3" stroke-linecap="round" d="M24 17H59M24 26H43"/><path fill="var(--stage)" d="M52 35Q52 25 62 25H91Q101 25 101 35V45Q101 55 91 55H89V65L75 55H62Q52 55 52 45Z"/><g fill="var(--signal)"><circle cx="67" cy="40" r="3"/><circle cx="76" cy="40" r="3"/><circle cx="85" cy="40" r="3"/></g></svg><b>${t('Bantuan unduhan', 'Download help')}</b>`,
      `<div class="chat"><p>${t('Di mana file ZIP?', 'Where is the ZIP file?')}</p><p>${t('Buka Kode, lalu pilih Unduh ZIP.', 'Open Code and choose Download ZIP.')}</p></div>`,
      '.prompt svg{max-width:6rem;margin:0 auto .6rem}.chat p{max-width:84%;width:fit-content;border-radius:15px;padding:.55rem .8rem;background:var(--canvas)}.chat p+p{background:var(--second);color:var(--accent-hover);margin-left:auto}',
      t(
        'Percakapan contoh disisipkan hanya saat bantuan dibuka.',
        'The sample conversation is inserted only when help opens.',
      ),
    )
  if (n === 4)
    return {
      ...example(
        t('Izinkan pratinjau', 'Allow preview'),
        `<svg viewBox="0 0 48 48" aria-hidden="true" stroke="var(--signal)" stroke-width="3" fill="none"><path d="M14 20V14a10 10 0 0 1 20 0V20"/><rect x="8" y="20" width="32" height="24" rx="5"/><path d="M24 28V36"/></svg><strong>${t('Konten tertahan', 'Content blocked')}</strong><p>${t('Sumber belum dimuat.', 'Source not loaded.')}</p>`,
        `<img src="coast.webp" alt="${t('Perahu di teluk', 'Boat in the bay')}">`,
        '.prompt{padding:.85rem;background:var(--second);color:var(--accent-hover);border-radius:10px}.prompt svg{max-width:2.5rem;margin:0 auto .5rem}#slot img{height:148px}',
        t('Elemen gambar hanya dipasang setelah ada izin.', 'The image is attached only after consent.'),
        '',
        ['coast.webp'],
        t('Tarik izin', 'Revoke consent'),
      ),
      caution: t(
        'Menarik izin melepas tampilan. Data yang terlanjur terkirim tidak bisa ditarik kembali.',
        'Revoking consent removes the view. It cannot recall data already sent.',
      ),
    }
  if (n === 5)
    return example(
      t('Baca dokumen', 'Read document'),
      `<div class="file"><b>PDF</b><span>${t('Panduan jalur · 3 halaman', 'Trail guide · 3 pages')}</span></div>`,
      `<article><b>01</b><h2>${t('Jembatan', 'Bridge')}</h2></article><label for="page">${t('Halaman', 'Page')}</label><input id="page" type="range" min="1" max="3" value="1">`,
      '.file{display:grid;justify-items:center;gap:.7rem}.file b{border:2px solid var(--accent);padding:1rem .6rem;border-radius:5px}article{background:var(--canvas);border-left:4px solid var(--accent);padding:.8rem;margin-bottom:.45rem}article h2{margin:0}',
      t(
        'Pratinjau ini menyimulasikan tiga halaman tanpa mengunduh mesin PDF.',
        'This preview models three pages without downloading a PDF engine.',
      ),
      `const page=slot.querySelector('#page')
    page.addEventListener('input',()=>{
      slot.querySelector('b').textContent='0'+page.value
      slot.querySelector('h2').textContent=${JSON.stringify(t(['Jembatan', 'Bukit', 'Danau'], ['Bridge', 'Ridge', 'Lake']))}[page.valueAsNumber-1]
    })`,
    )
  if (n === 6)
    return example(
      t('Sorot sintaks', 'Highlight syntax'),
      '<code>.card {<span class="rule">gap: 16px;</span>}</code>',
      '<code><em>.card</em> {<span class="rule"><strong>gap</strong>: <span>16px</span>;</span>}</code>',
      'code{display:block;background:var(--second);color:var(--accent-hover);border-radius:10px;padding:.85rem;text-align:left;font-size:1.08rem;line-height:1.6}.rule{display:block;padding-left:1em}em{font-style:normal;color:var(--signal)}code .rule span{color:var(--second)}code strong{font-weight:800}',
      t(
        'Teks kode tersedia sebelum penanda sintaks dibuat.',
        'Source text is available before highlighting starts.',
      ),
    )
  if (n === 7)
    return example(
      t('Buka grafik', 'Show chart'),
      `<b>${t('Kunjungan per hari', 'Daily visits')}</b><dl>${[32, 81, 53, 72, 94].map((v, i) => `<div><dt>${t(['Sen', 'Sel', 'Rab', 'Kam', 'Jum'], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])[i]}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
      `<div class="chart">${[32, 81, 53, 72, 94].map((v) => `<span style="--h:${v}px">${v}</span>`).join('')}</div>`,
      'dl,.chart{display:flex;justify-content:space-around;align-items:end;gap:.45rem}dl{margin:.6rem 0 0}dl div{flex:1;min-width:0}dt{font-size:.825rem}dd{margin:.25rem 0 0;padding:.45rem 0;font-weight:700;background:var(--canvas);border-radius:6px}.chart span{display:grid;justify-items:center;flex:1;min-width:0}.chart span::after{content:"";display:block;background:var(--accent);height:var(--h);width:100%;border-radius:5px 5px 0 0}',
      t(
        'Nilai awal bisa dibaca sebelum panel memasang grafik.',
        'The source values are readable before the chart is mounted.',
      ),
    )
  const saved = t('Tersimpan', 'Saved')
  return {
    ...example(
      t('Simpan foto', 'Save photo'),
      `<img src="valley.webp" alt="${t('Danau pagi', 'Morning lake')}">`,
      `<div class="photo"><img src="valley.webp" alt="${t('Danau pagi', 'Morning lake')}"><b>${saved}</b></div>`,
      '.surface img{height:136px}.photo{position:relative}.photo b{position:absolute;bottom:.5rem;left:.5rem;background:var(--second);color:var(--accent-hover);padding:.3rem .6rem;border-radius:8px}',
      t(
        'Interaksi pertama memasang komponen dan langsung menyimpan pilihan.',
        'The first interaction mounts the component and immediately saves the selection.',
      ),
      '',
      ['valley.webp'],
      t('Batalkan simpan', 'Undo save'),
    ),
    caution: t(
      'Simpan niat pengguna sebelum modul dimuat. Simulasi ini tidak menyimpan data setelah ditutup.',
      'Retain the action while the module loads. This simulation does not persist any data.',
    ),
  }
}
