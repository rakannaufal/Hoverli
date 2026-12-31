import { esc, repeat, slider } from './kit.mjs'

// All inputs are simulated locally. These examples never request a microphone,
// screen share or playback permissions, and never read personal media.
const stage = `
.sample{border-radius:var(--radius);background:var(--canvas) var(--texture) center / 100% 100% no-repeat;outline:1px solid var(--line);outline-offset:-1px;color:var(--ink);position:relative;overflow:hidden;isolation:isolate;display:grid;place-items:center;height:222px;font-size:clamp(.8rem,3vw,1rem);font-weight:650}
.sample img{object-fit:cover;width:100%;height:100%;display:block;min-width:0;min-height:0}
.sample>img{position:absolute;inset:0;z-index:-1}
.sample .readout{position:absolute;bottom:12px;left:12px;background:var(--paper);color:var(--accent);padding:.3rem .7rem;border-radius:8px}
.sample .rule{position:absolute;height:5px;background:var(--line);left:6%;width:88%;border-radius:4px}
.sample .rule::after{content:"";position:absolute;top:-5px;left:calc(var(--p)*(100% - 15px));width:15px;height:15px;background:var(--second);border-radius:50%;border:2px solid var(--stage)}
@media(max-height:370px){.subject{gap:.5rem;margin-block:.5rem}.sample{height:172px}}
`
const picture = (file) => '<img src="' + file + '.webp" alt="">'
const three = ['coast', 'valley', 'ridge']
const viewfinder = '<div class="finder"></div>'
const bars =
  '<div class="bars">' +
  repeat(
    27,
    (i) =>
      '<i style="--amplitude:' +
      Math.round(14 + 68 * Math.abs(Math.cos(i * 0.42) * Math.sin(i * 0.81))) +
      '%"></i>',
  ) +
  '</div>'
const signal = `.bars{display:flex;align-items:center;justify-content:space-between;width:88%;height:60%}.bars i{width:2.3%;height:var(--amplitude);background:var(--contour-blue);border-radius:8px}`
function surface(r, label, options, body, css, run = '', images = [], why = '') {
  const continuous =
    r.g === 4 ? [2, 7, 9].includes(r.n) : r.g === 5 ? [0, 1, 5, 7].includes(r.n) : r.n === 1
  const html =
    '<div class="legend">' +
    esc(r.name) +
    '</div><div class="sample" aria-hidden="true">' +
    body +
    '</div>'
  const script = `
    const sample=document.querySelector('.sample')
    const choices=${JSON.stringify(options)}
    function paint(p){
      const index=Math.min(2,Math.floor(p*3))
      const state=choices[index]
      value.textContent=state
      control.setAttribute('aria-valuetext',state)
      sample.dataset.step=index
      sample.style.setProperty('--p',p)
      ${run}
    }`
  return {
    ...slider(
      r,
      html,
      stage + css,
      script,
      label,
      continuous ? 45 : 1,
      images.map((x) => x + '.webp'),
      continuous ? 100 : 2,
    ),
    simulation: true,
    ...(why ? { why } : {}),
    caution: r.t(
      'Simulasi ini memakai data contoh di perangkat. Tidak ada berkas pribadi yang dibaca atau diubah.',
      'This simulation uses local sample data. It never reads or changes personal files.',
    ),
  }
}
const badge = '<b class="readout"></b>'
const show = "sample.querySelector('.readout').textContent=state"
const track = '<div class="rule"></div>'
function video(r) {
  const { n, t } = r
  if (n === 0)
    return surface(
      r,
      t('Resolusi', 'Resolution'),
      ['360p', '720p', '1080p'],
      ['ridge-small', 'ridge-medium', 'ridge'].map(picture).join('') + badge,
      '.sample img{display:none}.sample img:first-child{image-rendering:pixelated}.sample[data-step="0"] img:first-child,.sample[data-step="1"] img:nth-child(2),.sample[data-step="2"] img:nth-child(3){display:block}',
      show,
      ['ridge-small', 'ridge-medium', 'ridge'],
      t(
        'Bandingkan tiga ukuran sumber yang dipasang pada bidang yang sama.',
        'Compare three source sizes inside the same frame.',
      ),
    )
  if (n === 1)
    return surface(
      r,
      t('Jaringan', 'Network'),
      ['0.4 Mbps', '1.4 Mbps', '4 Mbps'],
      picture('coast') + '<div class="signal"><i></i><i></i><i></i></div>' + badge,
      `.signal{position:absolute;right:14px;bottom:14px;display:flex;gap:5px;align-items:end;background:var(--second);border-radius:8px;padding:10px}
     .signal i{height:9px;width:10px;background:var(--contour-blue)}.signal i:nth-child(2){height:18px}.signal i:nth-child(3){height:27px}
     [data-step="0"] i:nth-child(n+2),[data-step="1"] i:last-child{background:#ffffff44}.sample img{filter:blur(calc((1 - var(--p))*3px))}`,
      "sample.querySelector('.readout').textContent=['240p','480p','1080p'][index]",
      ['coast'],
      t(
        'Pemutar memilih kualitas gambar berdasarkan kapasitas jaringan simulasi.',
        'The player chooses a picture quality based on simulated network capacity.',
      ),
    )
  if (n === 2)
    return surface(
      r,
      t('Jeda siaran', 'Time shift'),
      ['−12:00', '−06:00', t('Langsung', 'Live')],
      picture('valley') + track + badge,
      '.sample .rule{bottom:22px}.sample .readout{bottom:42px}.sample img{width:135%;max-width:none;transform:translateX(calc(var(--p)*-25%))}',
      `const seconds=Math.round(720*(1-p))
    const time=seconds?'−'+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):${JSON.stringify(t('Langsung', 'Live'))}
    value.textContent=time;control.setAttribute('aria-valuetext',time)
    sample.querySelector('.readout').textContent=time`,
      ['valley'],
    )
  if (n === 3)
    return surface(
      r,
      t('Jeda', 'Latency'),
      ['900 ms', '400 ms', '120 ms'],
      '<div class="rule"></div><div class="delta"></div>' + badge,
      '.sample .rule::after{left:94%;background:var(--contour-blue)}.delta{position:absolute;right:10%;height:42px;border-inline:3px solid white;background:#ffffff35}.sample .readout{left:auto;bottom:14%}',
      `sample.querySelector('.delta').style.width=[72,32,9.6][index]+'%';${show}`,
      [],
      t(
        'Persegi menunjukkan jarak antara penerimaan bingkai dan waktu siaran.',
        'The rectangle measures the gap between the received frame and live time.',
      ),
    )
  if (n === 4)
    return surface(
      r,
      t('Laju bingkai', 'Frame rate'),
      ['24 fps', '30 fps', '60 fps'],
      '<div class="frames">' + repeat(30, () => '<i></i>') + '</div>' + badge,
      '.frames{width:90%;height:45%;display:flex;gap:2px;align-items:end}.frames i{flex:1;background:var(--contour-blue);height:74%;border-radius:3px}.frames .missed{height:24%;background:var(--second)}',
      `const gap=[31,12,5][index]
      sample.querySelectorAll('i').forEach((bar,i)=>bar.classList.toggle('missed',(i+1)%gap===0))
      sample.querySelector('.readout').textContent=Math.floor(30/gap)+' / 30 '+${JSON.stringify(t('terlewat', 'dropped'))}`,
    )
  if (n === 5 || n === 6) {
    const transcript = n === 6
    const times = transcript ? ['00:04', '01:14', '04:33'] : ['00:00', '01:24', '02:42']
    const lines = transcript
      ? t(
          ['Pilih satu kartu', 'Pilih geraknya', 'Salin kode'],
          ['Pick one card', 'Choose its motion', 'Copy the code'],
        )
      : t(['Pembuka', 'Gulir', 'Contoh'], ['Intro', 'Scroll', 'Examples'])
    const rows = lines.map((text, i) => '<div><b>' + times[i] + '</b> ' + text + '</div>').join('')
    const field =
      '<label for="query">' +
      t('Cari', 'Search') +
      '</label><input type="search" id="query" autocomplete="off">'
    const demo = surface(
      r,
      t('Posisi', 'Position'),
      times,
      '<div class="rows">' + rows + '</div>' + track,
      `.sample{height:164px}.sample .rule{bottom:17px}.rows{display:grid;gap:4px;width:91%;margin-bottom:17px}.rows div{padding:3px 9px;border-radius:6px}
       .rows b{color:var(--accent);margin-right:.65rem}.rows .current{color:var(--ink);background:var(--second)}.rows .current b{color:inherit}
       .find{display:flex;align-items:center;gap:.8rem}.find input{flex:1}.subject{gap:.5rem;margin-block:.5rem}
       ${transcript ? '.rows b{font-size:.78rem}.rows .current{border-left:4px solid var(--accent);color:var(--ink);background:var(--second)}.rows .current b{color:var(--accent)}' : '.rows b{float:right;margin:0}.rows div{font-weight:750}'}
       @media(max-height:350px){.sample{height:136px}.rows div{padding-block:1px}}`,
      `sample.querySelectorAll('.rows div').forEach((node,i)=>node.classList.toggle('current',i===index))`,
    )
    demo.html = demo.html
      .replace(' aria-hidden="true"', '')
      .replace('<div class="sample"', '<div class="find">' + field + '</div><div class="sample"')
    demo.js += `
    const query=document.querySelector('#query')
    const list=[...sample.querySelectorAll('.rows div')]
    const choicesByTime=list.map(row=>row.textContent.trim())
    query.setAttribute('aria-controls','value')
    const miss=${JSON.stringify(t('Tidak ditemukan', 'No match'))}
    query.addEventListener('input',()=>{
      const needle=query.value.trim().toLowerCase()
      const i=list.findIndex(row=>row.textContent.toLowerCase().includes(needle))
      if(i<0){value.textContent=miss;list.forEach(row=>row.classList.remove('current'));return}
      control.value=String(i);change();control.setAttribute('aria-valuetext',choicesByTime[i])
    })
    control.addEventListener('input',()=>query.value='')`
    demo.task = transcript
      ? t('Ketik “kode” untuk menuju ujaran terakhir.', 'Type “code” to jump to the final spoken line.')
      : t(
          'Cari “Gulir” atau geser waktu untuk memilih bab.',
          'Search for “Scroll” or move the timeline to pick a chapter.',
        )
    return demo
  }
  if (n === 7 || n === 9) {
    const audio = n === 9
    return surface(
      r,
      audio ? t('Geser suara', 'Audio delay') : t('Geser teks', 'Caption offset'),
      audio ? ['−200 ms', '0 ms', '+200 ms'] : ['−1 s', '0 s', '+1 s'],
      (audio ? bars : '<div class="cue">Aa</div>') + '<div class="line"></div>' + track,
      signal +
        `.sample .rule{bottom:21%}.line{height:72%;width:2px;background:var(--accent);position:absolute;left:50%}.bars{transform:translateX(calc((var(--p) - .5)*50%))}.cue{position:absolute;left:calc(8% + var(--p)*52%);top:23%;width:32%;padding:1rem 0;background:var(--second);color:var(--ink);text-align:center;border-radius:10px;font-size:1.4rem}`,
      `const shift=Math.round((p-.5)*${audio ? 400 : 2000})
       value.textContent=(shift>0?'+':'')+shift+' ms';control.setAttribute('aria-valuetext',value.textContent)`,
    )
  }
  return surface(
    r,
    t('Ukuran teks', 'Text size'),
    ['16 px', '24 px', '32 px'],
    picture('ridge') + '<b>' + t('Senja', 'Dusk') + '</b>',
    '.sample b{background:#fffffff2;color:var(--accent-hover);padding:.2em .6em;align-self:end;margin-bottom:6%;border-radius:6px}',
    "sample.querySelector('b').style.fontSize=state.replace(' ','')",
    ['ridge'],
  )
}

function capture(r) {
  const { n, t } = r
  if (n === 0 || n === 5) {
    const gate = n === 5
    const clip = gate ? '' : picture('coast')
    return surface(
      r,
      gate ? t('Ambang mikrofon', 'Gate threshold') : t('Putar sampel', 'Sample playback'),
      gate ? ['−55 dB', '−35 dB', '−15 dB'] : ['0:00', '0:03', '0:06'],
      clip + bars + (gate ? '<div class="threshold"></div>' : track),
      signal +
        (gate
          ? '.bars{align-items:end}.threshold{position:absolute;left:4%;width:92%;bottom:calc(20% + var(--p)*60%);height:2px;background:var(--second)}'
          : '.bars{background:var(--second);border-radius:10px;padding:8px}.sample .rule{bottom:11%}'),
      gate
        ? `const db=Math.round(-55+40*p)
       value.textContent=db+" dB";control.setAttribute('aria-valuetext',value.textContent)
       sample.querySelectorAll('i').forEach(bar=>bar.style.opacity=parseFloat(bar.style.getPropertyValue('--amplitude'))<p*100?.18:1)`
        : `value.textContent='0:0'+Math.round(p*6);control.setAttribute('aria-valuetext',value.textContent)
       sample.querySelectorAll('i').forEach((bar,i)=>bar.style.backgroundColor=i/26<=p?'var(--second)':'var(--signal)')`,
      gate ? [] : ['coast'],
      t(
        'Penggeser memakai sinyal simulasi. Tidak ada rekaman atau pemutaran suara.',
        'The slider uses a simulated signal. No sound is recorded or played.',
      ),
    )
  }
  if (n === 3)
    return surface(
      r,
      t('Sumber', 'Source'),
      ['Tab', t('Jendela', 'Window'), t('Layar', 'Screen')],
      '<div class="screen"><i></i><i></i></div><div class="select"></div>',
      `.screen{width:90%;height:80%;position:relative;background:var(--line);border-radius:9px}.screen i{position:absolute;inset:10% 46% 26% 5%;background:var(--accent);border-radius:6px}
    .screen i+i{inset:24% 7% 10% 32%;background:white;border:10px solid var(--ink);border-top-width:22px}.select{position:absolute;outline:4px solid var(--second);border-radius:6px;inset:34% 11% 18% 34%}
    [data-step="0"] .select{inset:45% 16% 24% 39%}[data-step="2"] .select{inset:10% 5%}`,
    )
  if (n === 2)
    return surface(
      r,
      t('Pilih kamera', 'Camera source'),
      ['CAM 1', 'CAM 2', 'CAM 3'],
      '<div class="feeds">' + three.map(picture).join('') + '</div>' + badge,
      '.feeds{display:flex;gap:7px;width:94%;height:63%}.feeds img{flex:1;border-radius:10px}.feeds img.chosen{flex:3;outline:2px solid white}',
      `sample.querySelectorAll('img').forEach((img,i)=>img.classList.toggle('chosen',i===index));${show}`,
      three,
    )
  if (n === 4)
    return surface(
      r,
      t('Hitung mundur', 'Countdown'),
      ['3', '2', '1'],
      picture('valley') + badge,
      '.sample .readout{position:static;display:grid;place-items:center;width:76px;height:76px;border-radius:50%;font-size:2rem;outline:5px solid var(--second)}',
      show,
      ['valley'],
    )
  if (n === 6)
    return surface(
      r,
      t('Penanda', 'Marker'),
      ['M1', 'M2', 'M3'],
      '<div class="points"><b>1</b><b>2</b><b>3</b></div>' + bars + track,
      signal +
        '.sample .rule{bottom:12%}.points{position:absolute;inset:10% 6% auto;display:flex;justify-content:space-between}.points b{height:28px;width:28px;display:grid;place-items:center;background:var(--accent);color:white;border-radius:6px}',
      "sample.querySelectorAll('b').forEach((el,i)=>el.style.background=i===index?'var(--second)':'white')",
    )
  const subject = '<div class="subject-mask"><i></i></div>'
  const figure = `.subject-mask{position:absolute;bottom:0;width:52%;height:88%;overflow:hidden}.subject-mask::after{content:"";position:absolute;top:49%;width:100%;height:100%;border-radius:50%;background:var(--second)}
   .subject-mask i{position:absolute;top:5%;left:31%;width:38%;height:47%;border-radius:50%;background:var(--second);border:5px solid var(--stage)}`
  if (n === 7)
    return surface(
      r,
      t('Kaburkan latar', 'Blur background'),
      ['0 px', '4 px', '8 px'],
      picture('district') + subject,
      figure + '.sample img{filter:blur(calc(var(--p)*8px));transform:scale(1.1)}',
      "value.textContent=Math.round(8*p)+' px';control.setAttribute('aria-valuetext',value.textContent)",
      ['district'],
    )
  if (n === 8)
    return surface(
      r,
      t('Latar', 'Background'),
      t(['Laut', 'Danau', 'Gunung'], ['Sea', 'Lake', 'Peak']),
      three.map(picture).join('') + subject,
      figure,
      "sample.querySelectorAll('img').forEach((img,i)=>img.style.display=i===index?'block':'none')",
      three,
    )
  if (n === 9)
    return surface(
      r,
      t('Cermin', 'Mirror'),
      [t('Asli', 'Original'), t('Bandingkan', 'Compare'), t('Cermin', 'Flipped')],
      '<div class="pair">' + picture('coast') + picture('coast') + '</div>',
      '.pair{display:flex;gap:6px;width:100%;height:100%;min-height:0}.pair img:last-child{transform:scaleX(-1)}[data-step="0"] img:last-child,[data-step="2"] img:first-child{display:none}',
      '',
      ['coast'],
    )
  return surface(
    r,
    t('Perbesaran', 'Zoom'),
    ['1×', '1.2×', '1.4×'],
    picture('valley') + viewfinder,
    '.sample img{transform:scale(calc(1 + var(--p)*.4))}.finder{border:2px solid white;border-radius:10px;width:40%;height:58%}',
    `value.textContent=(1+p*.4).toFixed(2)+'×';control.setAttribute('aria-valuetext',value.textContent)`,
    ['valley'],
  )
}

export function mediaTools(r) {
  if (r.g === 4) return video(r)
  if (r.g === 5) return capture(r)
  return library(r)
}
function library(r) {
  const { n, t } = r
  const row = '<div class="strip">' + three.map(picture).join('') + '</div>'
  const tiles =
    '.strip{width:94%;height:68%;display:flex;gap:7px}.strip img{flex:1;border-radius:10px}.strip img.chosen{outline:3px solid var(--second);outline-offset:1px}'
  const pick =
    "sample.querySelectorAll('img').forEach((img,i)=>img.classList.toggle('chosen',i===index))"
  if (n === 0)
    return surface(
      r,
      t('Properti', 'Property'),
      ['ISO 100', '24 mm', 'f/2.8'],
      picture('district') + '<div class="meta"><b>ISO 100</b><b>24 mm</b><b>f/2.8</b></div>',
      '.sample .meta{justify-self:end;display:grid;gap:.6rem;background:var(--second);height:100%;padding:12px;align-items:center}.meta b{padding:.3rem .6rem;border-radius:6px}.meta b.current{background:var(--accent);color:white}',
      "sample.querySelectorAll('b').forEach((el,i)=>el.classList.toggle('current',i===index))",
      ['district'],
    )
  if (n === 1)
    return surface(
      r,
      t('Lintang', 'Latitude'),
      ['−6.9°', '−6.8°', '−6.7°'],
      picture('district-soft') + '<div class="pin"></div>',
      '.pin{position:absolute;left:49%;top:calc(78% - 62%*var(--p));border:5px solid white;outline:3px solid var(--stage);width:26px;height:26px;border-radius:100%;background:var(--accent)}',
      `value.textContent=(-6.9+p*.2).toFixed(2)+'°';control.setAttribute('aria-valuetext',value.textContent)`,
      ['district-soft'],
    )
  if (n === 2)
    return surface(
      r,
      t('Pasangan', 'Pair'),
      ['A = B', 'A ≠ C', 'B ≠ C'],
      '<div class="test">' + picture('ridge') + picture('ridge') + picture('valley') + '</div>' + badge,
      '.test{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;width:100%;height:100%;min-height:0}.test img[hidden]{display:none}',
      `sample.querySelectorAll('img').forEach((img,i)=>img.hidden=i===2-index);${show}`,
      ['ridge', 'valley'],
    )
  if (n === 3)
    return surface(
      r,
      t('Bingkai', 'Frame'),
      ['01 / 03', '02 / 03', '03 / 03'],
      '<div class="film"><i></i><i></i><i></i></div>',
      `.film{display:flex;width:100%;height:72%;gap:6px;padding:10px}.film i{flex:1;background:url("shore.webp") 50% 52.173913%/auto 2400% no-repeat;border-radius:8px}
    .film i:first-child{background-position:38% 34.782609%}.film i:last-child{background-position:62% 69.565217%}.film i.chosen{outline:3px solid var(--second);flex:2}`,
      pick.replace("'img'", "'i'"),
      ['shore'],
    )
  if (n === 4)
    return surface(
      r,
      t('Format', 'Format'),
      ['JPG', 'WEBP', 'RAW'],
      row,
      tiles + '.strip img:not(.chosen){opacity:.18}.strip img.chosen{flex:1.6}',
      pick,
      three,
    )
  if (n === 5)
    return surface(
      r,
      t('Keputusan', 'Decision'),
      t(['Tolak', 'Tinjau', 'Pilih'], ['Reject', 'Review', 'Keep']),
      picture('valley') + badge,
      '.sample .readout{left:auto;bottom:15px}.sample[data-step="0"] img{opacity:.27}.sample[data-step="2"]{outline:4px solid var(--accent);outline-offset:-4px}',
      show,
      ['valley'],
    )
  if (n === 6)
    return surface(
      r,
      t('Letak', 'Placement'),
      t(['Kiri', 'Tengah', 'Kanan'], ['Left', 'Center', 'Right']),
      picture('coast') + '<b class="readout">© Atlas</b>',
      '.sample .readout{left:auto;justify-self:start}.sample[data-step="1"] .readout{justify-self:center}.sample[data-step="2"] .readout{justify-self:end}',
      '',
      ['coast'],
    )
  if (n === 7)
    return surface(
      r,
      t('Awalan', 'Prefix'),
      ['A_', 'B_', 'C_'],
      '<div class="names">' +
        three.map((file) => '<div>' + picture(file) + '<b></b></div>').join('') +
        '</div>',
      '.names{width:85%;display:grid;gap:9px}.names div{display:flex;align-items:center;gap:1rem}.names img{width:35%;height:42px;border-radius:6px}',
      "sample.querySelectorAll('b').forEach((el,i)=>el.textContent=state+'0'+(i+1)+'.webp')",
      three,
    )
  if (n === 8)
    return surface(
      r,
      t('Lebar', 'Width'),
      ['640 px', '1280 px', '1920 px'],
      picture('ridge') + badge,
      '.sample img{position:static;border-radius:10px;aspect-ratio:2;height:auto;max-height:88%}',
      "sample.querySelector('img').style.width=[30,58,88][index]+'%';" + show,
      ['ridge'],
    )
  return surface(
    r,
    t('Halaman', 'Page'),
    t(['Beranda', 'Galeri', 'Artikel'], ['Home', 'Gallery', 'Article']),
    '<div class="usage">' + picture('coast') + '<i></i><i></i></div>',
    `.usage{background:white;display:grid;padding:9px;width:76%;height:76%;border-radius:9px;gap:7px;align-content:center}
     .usage i{background:var(--line);height:6px;border-radius:3px}.usage img{height:78px;border-radius:6px}
     [data-step="1"] .usage{grid-template-columns:repeat(2,1fr)}[data-step="1"] img{grid-row:span 2}
     [data-step="2"] img{order:2;width:66%;justify-self:end}`,
    '',
    ['coast'],
  )
}
