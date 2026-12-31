import { repeat } from './kit.mjs'

// Only the selected lesson is emitted in a standalone ZIP. These timelines
// demonstrate network states without touching the visitor's storage or network.
export function storage(r, timeline, action) {
  const { t, n } = r
  const str = (a, b) => JSON.stringify(t(a, b))
  if (n < 4) {
    const primary = n % 2 === 0 ? 'Cache' : t('Jaringan', 'Network')
    const secondary = n % 2 === 0 ? t('Jaringan', 'Network') : 'Cache'
    const data = [
      [
        ['v2', 0, 130],
        ['v3', -1, -1],
      ],
      [
        ['503', 0, 620],
        ['v2', 620, 760],
      ],
      [['v2', 0, 190]],
      [['503', 0, 820]],
    ][n]
    const phases = t(
      ['Menunggu', 'Membaca', 'Selesai', 'Dilewati', 'Gagal'],
      ['Pending', 'Reading', 'Done', 'Skipped', 'Failed'],
    )
    const endings = t(
      ['Cache tersedia · v2', 'Cadangan · v2', 'Luring · v2', 'Tidak tersedia · 503'],
      ['Cache hit · v2', 'Fallback · v2', 'Offline · v2', 'Unavailable · 503'],
    )
    const tasks = t(
      [
        'Majukan waktu. Ketika salinan tersedia, jaringan dilewati.',
        'Tunggu kegagalan jaringan sebelum cadangan lokal digunakan.',
        'Baca versi yang tersimpan tanpa membuat permintaan jaringan.',
        'Lihat kegagalan layanan tanpa mengganti status langsung dengan data lama.',
      ],
      [
        'Advance time. A cache hit skips the network.',
        'Wait for the network failure before reading the local fallback.',
        'Read the saved copy without a network request.',
        'Observe the service failure without substituting stale live data.',
      ],
    )
    const reasons = t(
      [
        'Aset berversi bisa dipakai kembali selama isi dan alamatnya tetap cocok.',
        'Permintaan awal mencari data terbaru. Salinan lokal masih bisa dibaca saat layanan gagal.',
        'Koleksi unduhan harus mencerminkan isi yang ada di perangkat.',
        'Status langsung harus menyatakan bila pembaruan gagal.',
      ],
      [
        'Versioned assets can be reused while their URL still identifies the same contents.',
        'The network asks for fresh data first. A saved copy is available during service failures.',
        'A downloads list should reflect the contents actually available on the device.',
        'A live status must disclose a failed refresh.',
      ],
    )
    return timeline({
      html: `<div class="sources">${data.map((_, i) => `<div><span>${i ? secondary : primary}</span><b></b><small></small></div>`).join('')}</div>`,
      css: `.sources{display:grid;grid-template-columns:repeat(${data.length},minmax(0,1fr));gap:.65rem}.sources div{padding:.65rem;border-radius:10px;background:var(--canvas);display:grid;gap:.1rem}
        .sources b{font-size:1.35rem}.sources small{font-size:.84rem}.sources [data-done]{background:var(--second);color:var(--accent-hover)}.sources [data-done] b{color:var(--signal)}
        .sources [data-error]{border-left:5px solid var(--red)}`,
      paint: `const ms=Math.round(1000*p)
        const sources=${JSON.stringify(data)}
        const phases=${JSON.stringify(phases)}
        const ready=ms>=${n === 0 ? 130 : data.at(-1)[2]}
        document.querySelectorAll('.sources div').forEach((item,i)=>{
          const [version,start,end]=sources[i]
          const skipped=start<0
          const finished=!skipped&&ms>=end
          const failed=finished&&version==='503'
          item.toggleAttribute('data-done',finished&&!failed)
          item.toggleAttribute('data-error',failed)
          item.querySelector('b').textContent=finished?version:'…'
          item.querySelector('small').textContent=phases[skipped?(ready?3:0):failed?4:finished?2:ms>=start?1:0]
        })
        state.textContent=ready?${JSON.stringify(endings[n])}:${str('Mencari sumber', 'Resolving source')}
        value.textContent=ms+' ms'`,
      task: tasks[n],
      why: reasons[n],
      caution: t(
        'Pisahkan data tiap akun dan tandai kapan salinan terakhir diperbarui.',
        'Separate user data by account and identify when the copy was refreshed.',
      ),
      initial: [62, 71, 58, 86][n],
    })
  }
  if (n === 4)
    return action({
      html: `<div class="reading"><img src="ridge.webp" alt=""><div><strong>${t('Meniti punggung bukit', 'Following the ridge')}</strong><div>4 min</div></div></div><output>${t('Belum disimpan', 'Not saved')}</output>`,
      css: `.reading{display:flex;gap:1rem;align-items:center}.reading img{width:34%;height:95px}.active .reading{border-right:5px solid var(--accent)}`,
      act: t('Simpan luring', 'Save offline'),
      undo: t('Hapus salinan', 'Remove copy'),
      setup: 'const articles=new Map()',
      script: `if(active)articles.set('ridge',document.querySelector('.reading').textContent)
      else articles.delete('ridge')
      document.querySelector('output').textContent=articles.has('ridge')?${str('1 artikel luring', '1 offline article')}:${str('Belum disimpan', 'Not saved')}`,
      task: t(
        'Simpan satu artikel, lalu lepaskan salinannya.',
        'Save an article and remove its local copy.',
      ),
      why: t(
        'Status simpan membedakan bacaan yang bisa dibuka kembali saat luring.',
        'The saved state distinguishes articles available offline.',
      ),
      caution: t(
        'Latihan ini menyimpan teks di memori hanya sampai demo ditutup.',
        'The exercise keeps text in memory only until the demo closes.',
      ),
      assets: ['ridge.webp'],
    })
  if (n === 5)
    return timeline({
      html: `<div class="ttl"><span>0 h</span><span>24 h</span><span>48 h</span></div><div class="life"><i></i></div>`,
      css: '.ttl{display:flex;justify-content:space-between}.life{height:32px;position:relative;background:var(--canvas);border-radius:10px}.life::before{content:"";display:block;width:50%;height:100%;background:var(--accent);border-radius:10px 0 0 10px}.life i{position:absolute;inset-block:-7px;width:4px;border-radius:4px;background:var(--ink);outline:2px solid white}',
      label: t('Umur berkas', 'File age'),
      paint: `const hours=Math.round(48*p)
      document.querySelector('.life i').style.left='calc('+(100*hours/48)+'% - 2px)'
      value.textContent=hours+' h'
      state.textContent=hours<24?${str('Masih berlaku', 'Fresh')}:${str('Kedaluwarsa', 'Stale')}`,
      task: t(
        'Bandingkan usia 23 dan 24 jam. Batas masa berlaku ditandai di tengah.',
        'Compare ages 23 and 24 hours. The center marks the freshness limit.',
      ),
      why: t(
        'Batas usia memberi tahu kapan salinan perlu divalidasi ulang.',
        'The freshness limit tells the application when to revalidate a copy.',
      ),
    })
  if (n === 6)
    return timeline({
      html: `<div class="sizes">${['CSS', 'JS', 'WebP'].map((name, i) => `<div><span>${name}</span><span class="meter"><i style="width:${[10, 45, 100][i]}%"></i></span><b>${[24, 108, 240][i]} KB</b></div>`).join('')}</div>`,
      css: `.sizes>div{display:grid;grid-template-columns:minmax(3rem,auto) 1fr auto;align-items:center;gap:.5rem;padding:.45rem;border-radius:8px}
      .sizes [aria-current]{outline:2px solid var(--accent)}@media(max-width:370px){.sizes>div{font-size:.85rem}}`,
      label: t('Jenis berkas', 'File type'),
      init: 'control.step=50;control.value=50',
      paint: `const index=Math.round(2*p)
      const sizes=[24,108,240]
      document.querySelectorAll('.sizes>div').forEach((item,i)=>{
        if(i===index)item.setAttribute('aria-current','true')
        else item.removeAttribute('aria-current')
      })
      value.textContent=['CSS','JS','WebP'][index]
      state.textContent=sizes[index]+' / 372 KB · '+Math.round(100*sizes[index]/372)+'%'`,
      task: t(
        'Gunakan panah untuk membandingkan porsi CSS, JS dan gambar.',
        'Use the arrows to compare storage for CSS, JS and pictures.',
      ),
      why: t(
        'Ukuran per sumber membantu menentukan berkas yang paling berguna untuk dibersihkan.',
        'Per-source sizes help identify where removing data would free space.',
      ),
    })
  return timeline({
    html: `<div class="pages"><div class="tab">A</div><div class="tab">B</div></div><div class="download"><b>atlas.zip</b><span class="meter"><i></i></span></div>`,
    css: '.pages{display:flex;gap:.45rem;border-bottom:1px solid var(--line)}.tab{padding:.25rem 1rem;border-radius:8px 8px 0 0}.tab.current{background:var(--second);color:var(--accent-hover)}.download{display:grid;gap:.45rem}',
    paint: `document.querySelectorAll('.tab').forEach((tab,i)=>tab.classList.toggle('current',Number(p>=.32)===i))
      document.querySelector('.download i').style.width=control.value+'%'
      state.textContent=(p<.32?'A':'B')+' · '+Math.round(p*480)+' / 480 KB'`,
    task: t(
      'Lihat unduhan yang berlanjut setelah tampilan berpindah dari A ke B.',
      'Observe the transfer continuing across the switch from A to B.',
    ),
    why: t(
      'Progres unduhan tetap terlihat ketika pengguna melanjutkan pekerjaan lain.',
      'Progress stays visible while the user moves to another task.',
    ),
    caution: t(
      'Latihan ini hanya menyimulasikan perpindahan halaman. Periksa dukungan Background Fetch sebelum mengandalkannya.',
      'The page switch is simulated. Check Background Fetch support before relying on it.',
    ),
    label: t('Unduhan', 'Download'),
  })
}

export function transfer(r, timeline, action) {
  const { n, t } = r
  const str = (a, b) => JSON.stringify(t(a, b))
  if (n === 0)
    return timeline({
      html: `<b>ridge.webp</b><div class="meter resume"><i></i></div>`,
      css: '.resume{position:relative;height:32px}.resume::after{content:"";position:absolute;left:40%;inset-block:0;border-left:3px dashed white}',
      paint: `const sent=p<.36?Math.round(p*400/.36):p<.62?400:400+Math.round((p-.62)*600/.38)
      document.querySelector('.resume i').style.width=sent/10+'%'
      const phase=p<.36?${str('Mengirim', 'Sending')}:p<.62?${str('Terputus', 'Interrupted')}:p<1?${str('Lanjut', 'Resumed')}:${str('Selesai', 'Done')}
      state.textContent=phase+' · '+sent+' KB'
      value.textContent=Math.round(p*10)+' s'`,
      task: t(
        'Geser melewati jeda pada 400 KB. Pengiriman dilanjutkan dari posisi tersebut.',
        'Cross the pause at 400 KB. The transfer resumes from that position.',
      ),
      why: t(
        'Posisi terakhir yang diakui server mencegah pengiriman ulang seluruh berkas.',
        'The last acknowledged offset avoids sending the entire file again.',
      ),
      initial: 51,
    })
  if (n === 1)
    return timeline({
      html: `<div class="blocks">${repeat(5, (i) => `<div><span>0${i + 1}</span><div class="meter"><i></i></div></div>`)}</div>`,
      css: '.blocks{display:flex;gap:.45rem;text-align:center}.blocks>div{flex:1}.blocks .meter{height:55px;display:flex;align-items:end}.blocks i{width:100%}',
      paint: `const kb=Math.round(p*500)
      document.querySelectorAll('.meter i').forEach((bar,i)=>bar.style.height=Math.max(0,Math.min(100,kb-i*100))+'%')
      state.textContent=Math.floor(kb/100)+' / 5 · 100 KB'
      value.textContent=kb+' KB'`,
      task: t(
        'Amati lima potongan 100 KB. Potongan yang baru terisi sebagian belum dihitung selesai.',
        'Watch five 100 KB chunks. A partially filled block does not count as complete.',
      ),
      why: t(
        'Setiap potongan mempunyai posisi dan status sendiri.',
        'Each chunk has its own position and completion state.',
      ),
      label: t('Terkirim', 'Sent'),
      initial: 52,
    })
  if (n === 2)
    return timeline({
      html: `<div class="workers">${repeat(6, (i) => `<span>0${i + 1}</span>`)}</div>`,
      css: '.workers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.45rem}.workers span{border:1px solid var(--line);text-align:center;border-radius:8px;padding:.45rem}.workers .running{background:var(--second);color:var(--accent-hover);border-bottom:4px solid var(--accent)}',
      label: t('Bersamaan', 'Parallel limit'),
      init: 'control.step=25;control.value=50',
      paint: `const limit=1+Math.round(4*p)
      document.querySelectorAll('.workers span').forEach((file,i)=>file.classList.toggle('running',i<limit))
      state.textContent=${str('Menunggu', 'Queued')}+' · '+(6-limit)
      value.textContent=String(limit)`,
      task: t(
        'Atur batas transfer. Enam berkas dibagi antara aktif dan menunggu.',
        'Adjust the limit to split six files between active and queued work.',
      ),
      why: t(
        'Batas serentak mencegah semua berkas memakai koneksi sekaligus.',
        'A concurrency limit keeps transfers from occupying every connection at once.',
      ),
    })
  if (n === 3)
    return timeline({
      html: `<div class="rate">${repeat(12, () => '<i></i>')}</div>`,
      css: '.rate{display:flex;align-items:end;gap:4px;height:92px}.rate i{flex:1;border-radius:6px 6px 0 0;background:var(--accent)}.rate i:last-of-type{background:var(--stage)}',
      paint: `const samples=[3,8,9,4,7,2,6,12,10,6,5,8]
      const index=Math.round(11*p)
      document.querySelectorAll('.rate i').forEach((bar,i)=>bar.style.height=(i>index?0:samples[i]*7)+'px')
      state.textContent=samples[index]+' Mbit/s'
      value.textContent=(index+1)+' s'`,
      task: t(
        'Cari puncak laju unggah pada detik kedelapan.',
        'Find the upload speed peak at second eight.',
      ),
      why: t(
        'Laju sesaat dapat turun walau ukuran yang terkirim terus bertambah.',
        'Instantaneous speed can fall while total bytes sent continue to rise.',
      ),
      initial: 72,
    })
  if (n === 4) {
    // Full SHA-256 values for the two bundled images, verified against the ZIP in tests.
    const fingerprint = (name, file, digest) =>
      `<div><img src="${file}" alt="">${name}<code data-sha256="${digest}">${digest.slice(0, 4)}…${digest.slice(-4)}</code></div>`
    const source = fingerprint(
      t('Sumber', 'Source'),
      'valley.webp',
      'cdbd4d1dfbd47a932a74a056d990d4f674a9edc7b1507561b545232e31ee5c2e',
    )
    const copy = fingerprint(
      t('Salinan', 'Copy'),
      'ridge.webp',
      '304b370402e534eaac9346bc0f750a1ff95a82d38ac060111b4396e93ebbfe8b',
    )
    return action({
      html: `<div class="fingerprints">${source}${copy}</div><output>SHA-256 · ${t('Berbeda', 'Mismatch')}</output>`,
      css: '.fingerprints>div{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;padding:.4rem 0;border-bottom:1px solid var(--line)}.fingerprints img{width:48px;height:32px;border-radius:5px}code{color:var(--accent);font-weight:700;margin-left:auto}.active code{background:var(--canvas)}',
      assets: ['valley.webp', 'ridge.webp'],
      act: t('Ganti salinan', 'Replace copy'),
      undo: t('Kembalikan', 'Restore'),
      setup: `const [source,copy]=document.querySelectorAll('.fingerprints div')
      const saved=copy.cloneNode(true)
      const checksum=row=>row.querySelector('code').dataset.sha256`,
      script: `const selected=active?source:saved
      for(const selector of ['img','code']){
        copy.querySelector(selector).replaceWith(selected.querySelector(selector).cloneNode(true))
      }
      const match=checksum(source)===checksum(copy)
      document.querySelector('output').textContent='SHA-256 · '+(match?${str('Cocok', 'Match')}:${str('Berbeda', 'Mismatch')})`,
      task: t(
        'Ganti salinan yang gagal, lalu bandingkan statusnya.',
        'Replace the failed copy and compare the status.',
      ),
      why: t(
        'Perbedaan penanda menunjukkan berkas perlu diperiksa sebelum dibuka.',
        'A mismatch signals a file that needs review before opening.',
      ),
      caution: t(
        'Contoh ini membandingkan dua nilai lengkap yang sudah dihitung. Untuk unduhan nyata, hitung ulang SHA-256 berkas dan cocokkan dengan nilai dari sumber tepercaya.',
        'This example compares full precomputed values. For a live download, compute the SHA-256 digest of the file and compare it with a trusted reference.',
      ),
    })
  }
  if (n === 5)
    return timeline({
      html: `<div class="line">${repeat(8, (i) => `<span>${i === 7 ? t('Anda', 'You') : i + 1}</span>`)}</div>`,
      css: '.line{display:flex;gap:5px;flex-wrap:wrap;align-items:center}.line span{min-width:1.7rem;padding:.25rem;background:var(--canvas);border-radius:6px;text-align:center}.line span:last-child{background:var(--second);color:var(--accent-hover)}',
      paint: `const ready=Math.round(p*7)
      document.querySelectorAll('.line span').forEach((slot,i)=>slot.hidden=i<ready)
      state.textContent=${str('Posisi', 'Position')}+' '+(8-ready)
      value.textContent=ready+' / 7'`,
      label: t('Selesai', 'Completed'),
      task: t(
        'Geser hingga giliranmu. Setiap pekerjaan selesai mengurangi satu posisi.',
        'Move to the front. Each completed job advances your position by one.',
      ),
      why: t(
        'Nomor antrean memberi konteks ketika waktu tunggu belum dapat dihitung.',
        'Queue position supplies context when wait time is unknown.',
      ),
    })
  if (n === 6)
    return timeline({
      html: `<div class="job"><strong></strong><span></span></div>`,
      css: '.job{display:grid;gap:.5rem;border-radius:10px;background:var(--canvas);padding:.8rem}.job.done{background:var(--second);color:var(--accent-hover)}.job span{font-size:.89rem}',
      paint: `const done=p>=.83
      const card=document.querySelector('.job')
      card.classList.toggle('done',done)
      card.querySelector('strong').textContent=p<.25?${str('Ekspor foto', 'Photo export')}:done?${str('1 pemberitahuan', '1 notification')}:${str('Galeri', 'Gallery')}
      card.querySelector('span').textContent=done?'atlas.zip · 740 KB':p<.25?'atlas.zip':${str('Menjelajah koleksi', 'Browsing collection')}
      state.textContent=done?${str('Ekspor siap', 'Export ready')}:${str('Memproses', 'Processing')}
      value.textContent=Math.round(p*60)+' s'`,
      initial: 88,
      task: t(
        'Kembali ke awal. Perhatikan saat pemberitahuan tiba setelah halaman ekspor ditinggalkan.',
        'Return to the start. Notice when the alert arrives after leaving the export page.',
      ),
      why: t(
        'Kabar penyelesaian membebaskan pengguna dari keharusan menunggu di satu layar.',
        'Completion feedback lets the user move on while a job runs.',
      ),
      caution: t(
        'Ini pemberitahuan di dalam contoh. Tidak meminta izin notifikasi perangkat.',
        'The notice stays inside this demo. It requests no device permissions.',
      ),
    })
  if (n === 7)
    return action({
      html: `<table><thead><tr><th scope="col">${t('Baris', 'Row')}</th><th scope="col">${t('Hasil', 'Result')}</th></tr></thead>
      <tbody><tr><td>01</td><td>OK</td></tr><tr><td>02</td><td>${t('Tanggal kosong', 'Missing date')}</td></tr><tr><td>03</td><td>OK</td></tr><tr><td>04</td><td>${t('ID ganda', 'Duplicate ID')}</td></tr></tbody></table>`,
      css: 'table{border-collapse:collapse;text-align:left;width:100%}td,th{padding:.32rem;border-bottom:1px solid var(--line)}tbody tr:nth-child(even){color:var(--accent)}',
      act: t('Hanya yang gagal', 'Failures only'),
      undo: t('Semua baris', 'All rows'),
      script: `for(const row of document.querySelectorAll('tbody tr'))row.hidden=active&&row.cells[1].textContent==='OK'`,
      task: t(
        'Saring baris gagal. Cocokkan nomor baris dengan penyebabnya.',
        'Filter to failures and match each row number to its cause.',
      ),
      why: t(
        'Nomor baris asli tetap bisa ditemukan setelah penyaringan.',
        'Original row numbers stay recognizable after filtering.',
      ),
    })
  if (n === 8)
    return timeline({
      html: `<div class="segments">${['0–99', '100–199', '200–299'].map((v) => `<span>${v}</span>`).join('')}</div>`,
      css: '.segments{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.4rem}.segments span{text-align:center;padding:.8rem 0;border-radius:8px;background:var(--second);color:var(--accent-hover);font-size:.86rem}.segments .gap{border:2px dashed var(--accent);color:var(--accent);background:white}',
      paint: `const next=100+Math.round(p*100)
      document.querySelectorAll('.segments span')[1].classList.toggle('gap',next<200)
      state.textContent=next<200?'Range: bytes='+next+'-199':${str('Berkas lengkap', 'File complete')}
      value.textContent=(100+next)+' / 300 B'`,
      label: t('Diterima', 'Received'),
      task: t(
        'Lengkapi rentang tengah sambil mempertahankan dua potongan lainnya.',
        'Recover the middle range without reloading either neighbor.',
      ),
      why: t(
        'Rentang byte mengidentifikasi bagian yang belum diterima.',
        'Byte ranges identify exactly which portion is missing.',
      ),
      caution: t(
        'Pastikan versi berkas sama sebelum menggabungkan bagian.',
        'Confirm the file version before combining parts.',
      ),
      initial: 0,
    })
  return action({
    html: `<div class="report"><b><svg viewBox="0 0 32 38" aria-hidden="true"><path d="M4 2h15l9 9v25H4zM18 2v10h10M10 20h12M10 26h8"/></svg>${t('rute.csv', 'routes.csv')}</b><output>${t('Dalam antrean', 'Queued')}</output></div><section id="result" hidden><strong>${t('2 rute', '2 routes')}</strong><p>01 · 8 km / 02 · 11 km</p></section>`,
    css: '.report,.report b{display:flex;gap:.5rem;align-items:center}.report{justify-content:space-between;flex-wrap:wrap}.report svg{width:30px;flex:none;stroke:currentColor;fill:var(--canvas);stroke-width:2.5;stroke-linejoin:round}.report a{display:inline-flex;align-items:center;min-height:44px;padding:0 .4rem;color:var(--accent);font-weight:700;text-decoration:underline}#result{background:var(--canvas);border-radius:9px;padding:.6rem}#result p{margin:.25rem 0 0}',
    act: t('Selesaikan ekspor', 'Finish export'),
    undo: t('Ulangi', 'Reset'),
    script: `const result=document.querySelector('#result')
      const output=document.querySelector('output')
      result.hidden=true
      output.replaceChildren()
      if(active){
        const link=document.createElement('a')
        link.textContent=${str('Lihat hasil', 'View report')}
        link.href='#result'
        link.addEventListener('click',event=>{
          event.preventDefault()
          result.hidden=false
          result.tabIndex=-1
          result.focus()
        })
        output.append(link)
      }else output.textContent=${str('Dalam antrean', 'Queued')}`,
    task: t(
      'Selesaikan pekerjaan lalu buka hasil melalui tautan yang muncul.',
      'Finish the job, then open the report using the new link.',
    ),
    why: t(
      'Tautan baru tersedia saat hasil benar-benar siap dibuka.',
      'A report link appears only when its contents are ready.',
    ),
    caution: t(
      'Pada layanan nyata, periksa izin saat membuka hasil.',
      'On a live service, check access when opening the report.',
    ),
  })
}
