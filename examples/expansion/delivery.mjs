import { esc, slider, toggle } from './kit.mjs'
import { storage, transfer } from './transfers.mjs'

const layout = `
.subject{gap:.75rem}
.surface{display:grid;align-content:center;gap:.8rem;min-width:0;min-height:166px;font-size:.92rem;padding:clamp(.75rem,3vw,1.25rem)}
.surface>*{min-width:0}.surface img{display:block;width:100%;object-fit:cover;border-radius:10px}
.surface b{color:var(--accent)}.surface span{min-width:0}
.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.65rem}
.meter{background:var(--canvas);display:block;border-radius:7px;overflow:hidden;height:16px}
.meter i{display:block;background:var(--accent);height:100%;border-radius:inherit}
#state{font-weight:650;font-variant-numeric:tabular-nums;line-height:1.4}
@media(max-height:380px){.subject{gap:.5rem;margin-block:.4rem}.surface{gap:.5rem;min-height:150px;font-size:.875rem;padding:.65rem}}
`

export function delivery(r) {
  const { t, name, g, n } = r
  const title = `<div class="legend">${esc(name)}</div>`
  const timeline = ({
    html,
    css = '',
    init = '',
    paint,
    task,
    why,
    caution,
    alt,
    assets = [],
    label = t('Waktu', 'Time'),
    initial = 35,
  }) => ({
    ...slider(
      r,
      title + `<div class="surface">${html}<div id="state"></div></div>`,
      layout + css,
      `const state=document.querySelector('#state')
      ${init}
      function paint(p){
        ${paint}
        control.setAttribute('aria-valuetext',value.textContent+' · '+state.textContent)
      }`,
      label,
      initial,
      assets,
    ),
    task,
    why,
    caution,
    alt,
    simulation: true,
  })
  const action = ({
    html,
    css = '',
    act,
    undo,
    script,
    setup = '',
    task,
    why,
    caution,
    assets = [],
  }) => {
    const view = toggle(
      r,
      title + `<div class="surface">${html}</div>`,
      layout + css,
      act,
      undo,
      script,
      assets,
    )
    return { ...view, task, why, caution, simulation: true, js: view.js + '\n' + setup }
  }
  if (g === 8) return storage(r, timeline, action)
  if (g === 9) return transfer(r, timeline, action)
  const str = (a, b) => JSON.stringify(t(a, b))
  if (g === 1)
    return timeline({
      html: `<div class="jobs"><span>HTML</span><span>${t('Tata letak', 'Layout')}</span><span>JS</span></div>
    <div class="meter"><i></i></div><b>${t('Panel pencarian', 'Search panel')}</b>`,
      css: `.jobs{display:grid;grid-template-columns:30fr 25fr 35fr;gap:5px}.jobs span{background:var(--canvas);padding:.4rem;text-align:center;border-radius:6px}
    .jobs [data-done]{background:var(--second);color:var(--accent-hover)}.jobs span:last-child{margin-left:20%}`,
      paint: `const ms=Math.round(p*200)
      document.querySelectorAll('.jobs span').forEach((job,i)=>job.toggleAttribute('data-done',ms>=[60,110,160][i]))
      document.querySelector('.meter i').style.width=control.value+'%'
      state.textContent=ms<110?${str('Antrean sibuk', 'Busy queue')}:ms<130?${str('Senggang', 'Idle')}:ms<160?${str('Memasang kontrol', 'Attaching controls')}:${str('Siap digunakan', 'Ready for input')}
      value.textContent=ms+' ms'`,
      task: t(
        'Lewati 110 ms. Amati jeda sebelum JavaScript memasang kontrol.',
        'Move past 110 ms. Notice the gap before JavaScript attaches the controls.',
      ),
      why: t(
        'Waktu senggang cocok untuk panel sekunder yang tidak langsung dipakai.',
        'Idle periods are useful for secondary controls that can wait.',
      ),
      caution: t(
        'Tetapkan batas tunggu. Jalur utama harus langsung berfungsi.',
        'Set a timeout and keep primary actions available immediately.',
      ),
    })
  if (n <= 2) {
    const title = t('Perjalanan ke lembah', 'Into the valley')
    const labels = t(['Jembatan', 'Danau'], ['Bridge', 'Lake'])
    const view = [
      {
        html: `<div class="article"><strong>${title}</strong><div><img src="valley.webp" alt="${labels[1]}"></div><span>5 km · 75 min</span></div>`,
        css: `.article{display:grid;gap:.35rem}.article div{background:var(--canvas);border-radius:10px}.article img{height:78px}`,
        paint: `const parts=document.querySelectorAll('.article strong,.article img,.article span')
          parts.forEach((element,i)=>element.style.visibility=ms>=[0,300,780][i]?'visible':'hidden')
          state.textContent=ms<300?'1 / 3 · HTML':ms<780?'2 / 3 · WebP':'3 / 3 · ${t('Rute', 'Route')}'`,
        task: t(
          'Ikuti urutan munculnya judul, gambar, dan durasi perjalanan.',
          'Follow the title, picture and travel time as each arrives.',
        ),
        why: t(
          'Isi yang sudah diterima dapat dibaca saat bagian berikutnya masih disiapkan.',
          'Arrived content is readable while the next part is prepared.',
        ),
        assets: ['valley.webp'],
      },
      {
        html: `<div class="pair streams">${labels.map((label, i) => `<div><b>0${i + 1} · ${label}</b><img alt="" src="${i ? 'valley' : 'coast'}.webp"></div>`).join('')}</div>`,
        css: `.streams>div{padding:.4rem;border-radius:9px;background:var(--canvas)}.streams img{height:78px;margin-top:.35rem}`,
        paint: `const panels=document.querySelectorAll('.streams img')
          panels[0].style.visibility=ms>=760?'visible':'hidden'
          panels[1].style.visibility=ms>=180?'visible':'hidden'
          state.textContent=ms<180?'0 / 2':ms<760?${str('02 siap · 01 menunggu', '02 ready · 01 pending')}:${str('02 lalu 01', '02 then 01')}`,
        task: t(
          'Berhenti di 300 ms. Gambar kanan tampil lebih dulu tanpa berpindah tempat.',
          'Stop at 300 ms. The right picture appears first without moving.',
        ),
        why: t(
          'Slot terpisah menjaga urutan baca saat respons selesai di luar urutan.',
          'Separate slots preserve reading order when responses arrive out of order.',
        ),
        assets: ['valley.webp', 'coast.webp'],
      },
      {
        html: `<div class="static"><img src="coast.webp" alt=""><div><strong>${t('Tiket kapal', 'Ferry tickets')}</strong><br><span>06:30 · 08:00</span></div></div><div class="stock"><span>${t('Kursi tersisa', 'Seats left')}</span><b></b></div>`,
        css: `.static,.stock{display:flex;align-items:center;gap:.75rem}.static img{width:37%;height:75px}.stock{border-top:1px solid var(--line);padding-top:.55rem;justify-content:space-between}`,
        paint: `document.querySelector('.stock b').textContent=ms<580?'…':'7 / 24'
          state.textContent=ms<580?${str('Jadwal dari cache', 'Cached schedule')}:${str('Ketersediaan terbaru', 'Updated availability')}`,
        task: t(
          'Perhatikan jadwal yang tetap terlihat ketika jumlah kursi diperbarui.',
          'Watch the timetable stay visible while the seat count updates.',
        ),
        why: t(
          'Kerangka statis dapat digunakan ulang. Persediaan tetap diambil saat diminta.',
          'The shared shell is reusable. Inventory is resolved on demand.',
        ),
        caution: t(
          'Jangan menyimpan ketersediaan pribadi pada cache bersama.',
          'Do not put personal availability in a shared cache.',
        ),
        assets: ['coast.webp'],
      },
    ][n]
    return timeline({
      ...view,
      paint: `const ms=Math.round(1000*p);value.textContent=ms+' ms';${view.paint}`,
    })
  }
  if (n === 3)
    return action({
      html: `<div class="pair hydration"><div>${t('Foto', 'Photos')}<span>01</span></div><div>${t('Pencarian', 'Search')}<span>02</span></div></div><output>${t('Urutan awal', 'Initial order')}</output>`,
      css: `.hydration>div{padding:.75rem;border:1px solid var(--line);border-radius:12px}.hydration span{display:block;font-size:1.6rem;font-weight:700}
    .active .hydration>div:last-child{background:var(--second);color:var(--accent-hover)}`,
      act: t('Aktifkan pencarian', 'Activate search'),
      undo: t('Ulangi', 'Reset'),
      script: `const slots=document.querySelectorAll('.hydration span')
      slots[0].textContent=active?'02':'01'
      slots[1].textContent=active?'01':'02'
      document.querySelector('output').textContent=active?${str('Pencarian diprioritaskan', 'Search prioritized')}:${str('Urutan awal', 'Initial order')}`,
      task: t(
        'Pilih pencarian dan bandingkan urutan pemasangan dua panel.',
        'Choose search and compare activation order across both panels.',
      ),
      why: t(
        'Modul yang dibutuhkan pengunjung dapat diprioritaskan tanpa memindahkan letak panel.',
        'The requested module can be prioritized without moving panels.',
      ),
    })
  if (n === 4)
    return action({
      html: `<div class="route"><header><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 14 16 4l12 10v14h-8v-9h-8v9H4Z"/><path d="M4 4h9v9H4zM19 4h9v9h-9zM4 19h9v9H4zM19 19h9v9h-9z"/></svg><strong>/</strong></header><div><b>app.js</b></div></div><template><span>gallery.js</span></template>`,
      css: `.route header{display:flex;align-items:center;gap:.6rem;margin-bottom:.7rem;padding:.55rem;background:var(--canvas);border-radius:9px}
      .route svg{width:30px;flex:none;fill:var(--accent)}.route path:last-child,.active .route path:first-child{display:none}.active .route path:last-child{display:block}
      .route strong{font-size:1.15rem}.route div{display:flex;gap:.55rem;flex-wrap:wrap}.route b,.route span{border:1px solid var(--line);padding:.45rem .65rem;border-radius:7px}.route span{background:var(--second);color:var(--accent-hover)}`,
      act: t('Buka galeri', 'Open gallery'),
      undo: t('Ke beranda', 'Back home'),
      script: `const path=document.querySelector('.route strong')
      const modules=document.querySelector('.route div')
      path.textContent=active?'${t('/galeri', '/gallery')}':'/'
      if(active)modules.append(document.querySelector('template').content.cloneNode(true))
      else modules.querySelector('span').remove()`,
      task: t(
        'Buka rute galeri. Periksa modul yang tetap diperlukan pada kedua halaman.',
        'Open the gallery route and find the module shared by both pages.',
      ),
      why: t(
        'Pemecahan per rute memisahkan kode halaman tujuan dari kode awal.',
        'Route splitting keeps destination code out of the entry bundle.',
      ),
    })
  if (n === 5)
    return action({
      html: `<div class="destination"><span>${t('Album danau', 'Lake album')}</span><div id="destination"><svg viewBox="0 0 56 46" aria-hidden="true"><rect x="3" y="3" width="50" height="40" rx="6"/><circle cx="16" cy="15" r="4"/><path d="M4 35 18 25l6 4 14-13 14 14"/></svg></div></div><output>${t('Belum diminta', 'Not requested')}</output>`,
      css: `.destination{display:flex;align-items:center;gap:1rem;font-weight:750}.destination div{width:50%;margin-left:auto;height:88px;background:var(--canvas);border-radius:10px;display:grid;place-items:center}
      .destination svg{width:min(44px,75%);fill:none;stroke:var(--accent);stroke-width:3;stroke-linejoin:round}.active .destination svg{display:none}
      .destination img{height:88px;min-width:0}.destination img[hidden]{display:none}`,
      act: t('Lihat album', 'View album'),
      undo: t('Tutup album', 'Close album'),
      setup: `function prepare(){
      const slot=document.querySelector('#destination')
      if(!slot.querySelector('img')){
        const image=new Image()
        image.hidden=true
        image.alt=${str('Danau pagi', 'Morning lake')}
        image.src='valley.webp'
        slot.append(image)
        document.querySelector('output').textContent=${str('Gambar diminta', 'Image requested')}
      }
    }
    button.addEventListener('focus',prepare)
    button.addEventListener('pointerenter',prepare)`,
      script: `prepare()
      document.querySelector('#destination img').hidden=!active
      document.querySelector('output').textContent=active?${str('Album terbuka', 'Album open')}:${str('Album ditutup', 'Album closed')}`,
      task: t(
        'Fokuskan tombol agar gambar mulai diminta. Tekan Enter untuk menampilkannya.',
        'Focus the button to request the image. Press Enter to reveal it.',
      ),
      why: t(
        'Fokus dan sorotan memberi petunjuk tentang tujuan berikutnya.',
        'Focus and hover can suggest a likely destination.',
      ),
      caution: t(
        'Hindari pramuat pada koneksi terbatas dan tautan yang mengubah data.',
        'Avoid prefetching on limited connections or links that change data.',
      ),
      assets: ['valley.webp'],
    })
  if (n === 6)
    return timeline({
      html: `<div class="window"><div><b>01 · ${t('Hutan', 'Forest')}</b><b>02 · ${t('Danau', 'Lake')}</b><b id="next">03 · ${t('Pantai', 'Coast')}</b><b>04 · ${t('Teluk', 'Bay')}</b></div></div>`,
      css: `.window{overflow:hidden;height:102px;border:2px solid var(--accent);border-radius:10px}.window b{display:flex;align-items:center;height:54px;padding-inline:.75rem;border-bottom:1px solid var(--line)}#next{background:var(--second);color:var(--accent-hover)}`,
      paint: `const offset=Math.round(p*116)
      document.querySelector('.window div').style.transform='translateY(-'+offset+'px)'
      const inside=document.querySelector('#next').getBoundingClientRect().top<document.querySelector('.window').getBoundingClientRect().bottom-2
      state.textContent=inside?${str('03 masuk · siapkan rute', '03 visible · prefetch route')}:${str('03 di luar layar', '03 outside viewport')}
      value.textContent=offset+' px'`,
      label: t('Gulir', 'Scroll'),
      initial: 51,
      task: t(
        'Kembalikan guliran ke awal, lalu masukkan baris ketiga ke dalam panel.',
        'Return to the top, then bring row three into the panel.',
      ),
      why: t(
        'Posisi tautan dapat memicu persiapan sebelum pengunjung membukanya.',
        'A link entering the viewport can trigger preparation before it is opened.',
      ),
    })
  if (n === 7 || n === 8) {
    const cancel = n === 8
    const states = cancel
      ? t(
          ['Arah awal', 'Menyiapkan', 'Dibatalkan', 'Dilepas'],
          ['Initial intent', 'Preparing', 'Canceled', 'Discarded'],
        )
      : t(
          ['Menunggu', 'Tombol ditekan', 'Dokumen siap', 'Dibuka'],
          ['Waiting', 'Pointer down', 'Document ready', 'Opened'],
        )
    return timeline({
      html: `<div class="trip"><div class="page">01</div><i aria-hidden="true"></i><div class="page target">02</div></div>`,
      css: `.trip{display:flex;align-items:center;gap:.65rem}.page{border-radius:9px;padding:1rem .75rem;width:27%;background:var(--second);color:var(--accent-hover);text-align:center;font-size:1.4rem;font-weight:700}
      .trip i{flex:1;border-top:2px dashed var(--accent);position:relative}.trip i::before{content:"";position:absolute;top:-8px;left:var(--x);width:14px;height:14px;border-radius:50%;background:var(--accent)}
      .target{background:var(--canvas);color:var(--ink)}.target.ready{box-shadow:inset 0 0 0 2px var(--accent)}.target.open{background:var(--accent);color:white}
      .target.canceled{text-decoration:line-through;text-decoration-thickness:3px}`,
      paint: `const phase=p<.18?0:p<.55?1:p<.87?2:3
        const dest=document.querySelector('.target')
        state.textContent=${JSON.stringify(states)}[phase]
        document.querySelector('.trip').style.setProperty('--x',${cancel ? '100*(1-Math.abs(1-2*p))' : '100*p'}*.82+'%')
        ${
          cancel
            ? `dest.classList.toggle('canceled',phase>=2)
          dest.style.visibility=phase===3?'hidden':'visible'`
            : `dest.classList.toggle('ready',phase===2)
          dest.classList.toggle('open',phase===3)`
        }
        value.textContent=Math.round(p*400)+' ms'`,
      task: cancel
        ? t(
            'Ikuti pembatalan saat pilihan tujuan berubah.',
            'Watch the pending preview disappear when intent changes.',
          )
        : t(
            'Bandingkan saat tombol ditekan dan saat halaman dibuka.',
            'Compare pointer down with opening the destination.',
          ),
      why: cancel
        ? t(
            'Melepas pekerjaan yang tak lagi relevan menghemat memori.',
            'Discarding obsolete work saves memory.',
          )
        : t(
            'Jeda antara menekan dan melepas dapat dipakai untuk menyiapkan dokumen.',
            'The interval between pressing and releasing can be used to prepare the document.',
          ),
      caution: t(
        'Jangan memesan, menyimpan atau mengubah data sebelum tindakan dikonfirmasi.',
        'Do not order, save or change data before confirmation.',
      ),
      initial: cancel ? 66 : 72,
    })
  }
  return timeline({
    html: `<div class="waterfall">${['HTML', 'CSS', 'JS', 'WebP'].map((label) => `<div><span>${label}</span><div class="meter"><i></i></div></div>`).join('')}</div>`,
    css: '.waterfall>div{display:grid;grid-template-columns:4rem 1fr;align-items:center;gap:.5rem;margin:.35rem 0}.waterfall>div:nth-child(even) i{background:var(--contour-blue)}',
    paint: `const ms=Math.round(1000*p)
      const times=[[0,200],[160,450],[160,740],[460,1000]]
      let done=0
      document.querySelectorAll('.meter i').forEach((bar,i)=>{
        const [start,end]=times[i]
        bar.style.marginLeft=start/10+'%'
        bar.style.width=Math.max(0,Math.min(ms,end)-start)/10+'%'
        if(ms>=end)done++
      })
      state.textContent=done+' / 4 · '+${str('selesai', 'complete')}
      value.textContent=ms+' ms'`,
    task: t(
      'Perhatikan CSS dan JavaScript yang mulai bersamaan dengan durasi berbeda.',
      'Notice CSS and JavaScript start together but finish at different times.',
    ),
    why: t(
      'Sumbu waktu yang sama memisahkan waktu tunggu dan waktu transfer.',
      'One time axis distinguishes waiting from transfer time.',
    ),
    initial: 74,
  })
}
