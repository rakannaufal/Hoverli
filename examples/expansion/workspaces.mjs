import { esc, repeat, toggle } from './kit.mjs'

// Each switch changes one workspace decision. All illustrations live in the sample
// document, so changing a simulated window never resizes the real browser.
const panes = [
  [
    'Tambatkan ke kanan',
    'Dock on the right',
    'Panel alat tetap terlihat saat konten berganti sisi.',
    'The tool panel stays visible while the canvas changes sides.',
  ],
  [
    'Lepas panel',
    'Detach panel',
    'Panel warna bisa mengambang tanpa mengubah ukuran kanvas.',
    'The color panel can float without resizing the canvas.',
  ],
  [
    'Buka sketsa',
    'Open sketch',
    'Dua tab berbagi satu area. Hanya dokumen terpilih yang terlihat.',
    'Two tabs share one surface. Only the selected document is shown.',
  ],
  [
    'Bagi vertikal',
    'Tile vertically',
    'Ubah arah pembagian. Semua jendela tetap terlihat tanpa bertumpuk.',
    'Switch the split direction. All windows stay visible without overlap.',
  ],
  [
    'Bawa A ke depan',
    'Bring A forward',
    'Bilah judul yang tersisa menandai letak jendela di belakang.',
    'The exposed titles identify windows in the stack.',
  ],
  [
    'Pakai susunan kedua',
    'Use second layout',
    'Bentuk miniatur menunjukkan letak jendela sebelum diterapkan.',
    'The thumbnails show the position of each window before placement.',
  ],
  [
    'Pisahkan editor',
    'Split editor',
    'Bandingkan dua bagian berkas tanpa kehilangan baris yang sedang dibaca.',
    'Compare two sections of one file without losing the current line.',
  ],
  [
    'Maksimalkan grafik',
    'Maximize chart',
    'Grafik memenuhi ruang kerja. Kembalikan susunan untuk melihat panel lain.',
    'The chart fills the workspace. Restore the layout to see the other panes.',
  ],
  [
    'Mode tinjauan',
    'Review mode',
    'Susunan kedua memberi lebih banyak ruang pada hasil dan catatan.',
    'The second preset gives the result and notes more space.',
  ],
]

const panelCSS = `
.desk{display:grid;gap:7px;background:var(--second);border-radius:16px;overflow:hidden;height:214px;padding:10px;position:relative;isolation:isolate;grid-auto-columns:minmax(0,1fr);grid-auto-rows:minmax(0,1fr)}
.pane{position:relative;min-width:0;background:white;border-radius:8px;display:grid;align-content:center;gap:.5rem;padding:10px;font-size:clamp(.75rem,2.7vw,.875rem);font-weight:700;overflow:hidden}
.pane b{font-size:.82rem;line-height:1.3}
.pane i{display:block;height:5px;border-radius:4px;background:var(--line)}
.pane i:nth-child(2){width:85%;background:var(--accent)}
.pane i:nth-child(3){width:66%}
.pane i:nth-child(4){width:76%}
.pane.dark{background:var(--accent);color:white}
.pane.dark i{background:white}
.pane.dark i:nth-child(2){background:var(--second)}
.photo{background:var(--line) url(coast.webp) center/cover}
.swatches{display:flex;flex-wrap:wrap;gap:6px}
.swatches span{display:block;width:clamp(15px,5vw,23px);aspect-ratio:1;border-radius:50%;background:var(--ink)}
.swatches span:nth-child(2){background:var(--line)}
.swatches span:last-child{background:var(--accent)}
`
const pane = (label, type = '') =>
  '<div class="pane ' + type + '"><b>' + esc(label) + '</b><i></i><i></i><i></i></div>'
const photo = '<div class="pane photo"></div>'
const swatches = (label) =>
  '<div class="pane colors"><b>' +
  label +
  '</b><div class="swatches"><span></span><span></span><span></span></div></div>'

function workspace(r) {
  const { t, n } = r
  const [id, en, why, whyEn] = panes[n]
  const names = t(
    ['Alat', 'Warna', 'Foto', 'Sketsa', 'Catatan', 'Hasil', 'Kode'],
    ['Tools', 'Colors', 'Photo', 'Sketch', 'Notes', 'Result', 'Code'],
  )
  const [tools, color, photoName, sketch, notes, result, code] = names
  const windows = pane('A', 'dark') + pane('B') + pane('C')
  const chart =
    '<div class="pane chart"><svg aria-hidden="true" viewBox="0 0 200 90"><path d="M6 71 46 38 81 57 120 24 158 47 194 9V85H6Z" fill="var(--line)"/><path d="M6 71 46 38 81 57 120 24 158 47 194 9" fill="none" stroke="var(--accent)" stroke-width="5"/></svg></div>'
  const [html, css] = [
    [
      pane(tools) + photo,
      '.desk{grid-template-columns:1fr 2fr}.active .desk{grid-template-columns:2fr 1fr}.active .photo{order:-1}',
    ],
    [
      photo + swatches(color),
      '.photo{grid-area:1/1}.colors{grid-area:1/1;align-self:stretch;justify-self:end;width:42%;border:2px solid var(--ink)}.active .colors{justify-self:start;align-self:end;margin:5%;width:50%;height:58%}',
    ],
    [
      '<div class="tabs"><b>' +
        photoName +
        '</b><b>' +
        sketch +
        '</b></div>' +
        photo +
        '<div class="sketch"></div>',
      `.desk{grid-template-rows:auto 1fr}.tabs{display:flex;gap:.5rem;font-size:.85rem}.tabs b{color:var(--accent-hover);padding:4px 12px;border-radius:10px}
      main:not(.active) .tabs b:first-child,.active .tabs b:last-child{color:white;background:var(--accent);text-decoration:underline;text-underline-offset:.18em}
      .sketch{background:white url(coast.webp) center/cover;filter:grayscale(1) contrast(2);border-radius:8px}
      main:not(.active) .sketch,.active .photo{display:none}`,
    ],
    [
      windows,
      '.pane:first-child{grid-row:span 2}.pane:nth-child(2),.pane:nth-child(3){grid-column:2}.active .pane{grid-area:auto}.active .desk{grid-template-columns:repeat(3,minmax(0,1fr))}',
    ],
    [
      windows,
      `.pane{position:absolute;inset:10px 25% 36% 10px;border:2px solid var(--stage);align-content:start}.pane:nth-child(2){transform:translate(15%,29%)}.pane:nth-child(3){transform:translate(30%,57%)}.active .pane:first-child{z-index:1}`,
    ],
    [
      '<div class="choices"><i></i><i></i></div>' + windows,
      `.desk .pane{gap:4px;padding:7px}.choices{display:flex;gap:12px;grid-column:1/4;height:32px;justify-content:center}
      .choices i{width:50px;border:2px solid white;border-radius:4px;background:linear-gradient(90deg,transparent 47%,white 47% 53%,transparent 53%)}
      .choices i:last-child{background:linear-gradient(white 6%,transparent 6% 44%,white 44% 54%,transparent 54%)}
      main:not(.active) .choices i:first-child,.active .choices i:last-child{outline:2px solid var(--second);outline-offset:2px}
      .desk{grid-template-rows:auto 1fr 1fr}.pane:nth-child(2){grid-area:2/1/4/3}.active .pane:nth-child(2){grid-area:2/1/3/4}.active .pane:last-child{grid-column:span 2}`,
    ],
    [
      pane('main.js · 12') + pane('main.js · 64', 'dark'),
      '.pane{align-content:start}.pane i{margin-top:10px}.pane:nth-child(2){display:none}.active .pane:nth-child(2){display:grid;grid-column:2}',
    ],
    [
      pane('A', 'dark') + chart + pane('B'),
      '.desk{grid-template-columns:1fr 2fr}.chart{grid-area:1/2/3/3}.chart svg{width:100%;max-height:172px}.active .pane:not(.chart){display:none}.active .chart{grid-area:1/1/3/3}',
    ],
    [
      pane(code, 'dark') + photo + pane(notes),
      '.desk{grid-template-columns:3fr 2fr}.dark{grid-row:span 2}.active .dark{display:none}.active .photo{grid-row:span 2}.active .pane:last-child{grid-row:span 2}',
    ],
  ][n]
  const status = [
    t('Kiri', 'Left'),
    t('Tetap', 'Docked'),
    photoName,
    'A / B / C',
    'C',
    '01',
    'main.js',
    'A + B',
    code,
  ][n]
  const after = [
    t('Kanan', 'Right'),
    t('Mengambang', 'Floating'),
    sketch,
    'A | B | C',
    'A',
    '02',
    '12 + 64',
    '100%',
    result,
  ][n]
  const title = '<div class="legend">' + esc(r.name) + '<output>' + esc(status) + '</output></div>'
  const demo = toggle(
    r,
    title + '<div class="desk" aria-hidden="true">' + html + '</div>',
    panelCSS.replace('url(coast.webp)', html.includes('photo') ? 'url(coast.webp)' : 'none') +
      css +
      '@media(max-height:380px){.subject{gap:10px;margin:8px auto}.desk{height:200px}}',
    t(id, en),
    t('Pulihkan', 'Restore'),
    'main.querySelector("output").textContent=active?' +
      JSON.stringify(after) +
      ':' +
      JSON.stringify(status),
    html.includes('photo') ? ['coast.webp'] : [],
  )
  return { ...demo, why: t(why, whyEn), simulation: [1, 4, 5, 7, 8].includes(n) }
}

const devices = [
  [
    'Terapkan area aman',
    'Apply safe area',
    'Poni menutupi bagian tengah. Sisakan ruang di atas isi penting.',
    'A cutout covers the center. Leave space above important content.',
  ],
  [
    'Sembunyikan bilah',
    'Hide browser bar',
    'Unit dvh mengikuti tinggi layar yang berubah saat bilah browser bergeser.',
    'The dvh unit follows the available height as browser chrome moves.',
  ],
  [
    'Tampilkan bilah',
    'Show browser bar',
    'Unit svh menyisakan tempat untuk bilah. Tombol akhir tetap terlihat.',
    'The svh unit reserves room for browser chrome so the final action stays visible.',
  ],
  [
    'Sembunyikan bilah',
    'Hide browser bar',
    'Unit lvh memakai tinggi terbesar. Bilah dapat menutup tepi bawah.',
    'The lvh unit uses the largest height. Browser chrome can cover the lower edge.',
  ],
  [
    'Buka papan ketik',
    'Open keyboard',
    'Saat mengetik, pindahkan isian di atas papan ketik tanpa menutup catatan.',
    'When typing, raise the field above the keyboard without covering the note.',
  ],
  [
    'Buka lipatan',
    'Unfold',
    'Pisahkan dua bidang baca agar engsel tidak memotong isi.',
    'Split the reading surface so the hinge never cuts through content.',
  ],
  [
    'Pindahkan navigasi',
    'Move navigation',
    'Letakkan navigasi di satu layar dan detail di layar sebelahnya.',
    'Keep navigation on one screen and the detail on the other.',
  ],
  [
    'Putar layar',
    'Rotate screen',
    'Di layar mendatar, letakkan kontrol pada sisi video.',
    'In landscape, place controls beside the video.',
  ],
  [
    'Sisakan ruang',
    'Reserve space',
    'Judul tidak boleh tertutup tombol jendela sistem.',
    'The heading must clear the system window controls.',
  ],
  [
    'Buka sebagai aplikasi',
    'Open as app',
    'Ketika aplikasi berdiri sendiri, bilah alamat tidak memakai ruang konten.',
    'When running standalone, the address bar no longer uses content space.',
  ],
]
function viewport(r) {
  const { n, t } = r
  const [id, en, why, whyEn] = devices[n]
  const unit = ['inset', 'dvh', 'svh', 'lvh', 'inset', '2×', 'A / B', '16:9', 'inset', 'PWA'][n]
  const strip = '<div class="strip"></div>'
  const shot = '<div class="land"></div>'
  const dotbar = '<div class="dots"><i></i><i></i><i></i></div>'
  const keyboard = repeat(3, () => '<div>' + repeat(9, () => '<i></i>') + '</div>')
  const [html, css] = [
    [
      '<div class="cut"></div><b>Atlas</b>' + shot,
      `.cut{background:var(--second);position:absolute;width:44%;height:22px;left:28%;top:0;border-radius:0 0 12px 12px}.device b{text-align:center;background:white;display:block;padding:4px 0;position:relative;z-index:1}.land{flex:1}.active .device{padding-top:22px}.active .cut{outline:2px solid var(--second)}`,
    ],
    [
      shot + '<b class="marker">100dvh</b>' + strip,
      `.device{background:white;padding-bottom:34px}.active .device{padding-bottom:0}.land{height:100%;background-position:top}.active .strip{display:none}`,
    ],
    [
      '<div class="fixed">' + shot + '<b>100svh</b></div>' + strip,
      `.fixed{height:100%;margin-bottom:34px;background:white;display:grid;grid-template-rows:1fr auto;text-align:center}.fixed b{background:var(--accent);color:white;padding:.4rem}.device{background:var(--line)}main:not(.active) .strip{display:none}`,
    ],
    [
      shot + '<b class="marker">100lvh</b>' + strip,
      '.land{height:100%}.marker{position:absolute;bottom:0;left:0;right:0}.active .strip{display:none}',
    ],
    [
      '<div class="chat"><i></i><i></i><i></i></div><b>' +
        t('Tulis pesan', 'Write a message') +
        '</b><div class="keys">' +
        keyboard +
        '</div>',
      `.device{width:min(200px,100%);padding:10px;background:white;gap:9px}.chat{flex:1;display:grid;gap:5px;align-content:start}.chat i{height:15px;border-radius:7px;background:var(--line);width:65%}.chat i:nth-child(2){justify-self:end;width:84%;background:var(--accent)}.device b{padding:4px;border:1px solid var(--accent);border-radius:10px;font-size:.8rem}.keys{display:none}.active .keys{display:grid;gap:3px}.keys div{display:flex;gap:3px}.keys i{height:13px;flex:1;background:var(--line);border-radius:2px}`,
    ],
    [
      shot + '<div class="hinge"></div>' + shot,
      `.device{display:grid;grid-template-columns:1fr 10px 1fr;width:min(248px,100%);height:185px}.hinge{background:var(--second)}.land:last-child{background-position:80% center}.active .device{width:100%;height:160px}`,
    ],
    [
      dotbar + '<div class="hinge"></div>' + shot,
      `.device{display:grid;width:min(342px,100%);grid-template-columns:1fr 8px 2fr;height:166px}.dots{display:flex;flex-direction:column;justify-content:center;gap:12px;align-items:center;background:white}.dots i{height:18px;width:60%;background:var(--line);border-radius:5px}.dots i:first-child{background:var(--accent)}.hinge{background:var(--second)}.active .device{grid-template-columns:2fr 8px 1fr}.active .dots{grid-area:1/3}.active .land{grid-area:1/1}.active .hinge{grid-area:1/2}`,
    ],
    [
      shot + dotbar,
      `.land{flex:1}.dots{display:flex;justify-content:center;align-items:center;gap:13px;padding:12px;background:white}.dots i{border-radius:50%;width:14px;height:14px;background:var(--accent)}.dots i:nth-child(2){border-radius:2px;width:19px}.active .device{width:min(344px,100%);height:163px;flex-direction:row}.active .dots{flex-direction:column}`,
    ],
    [
      '<div class="title"><b>Atlas</b>' + dotbar + '</div>' + shot,
      `.device{width:min(372px,100%);height:178px;border-radius:14px}.land{flex:1}.title{display:flex;background:white;align-items:center;justify-content:center;padding:8px;position:relative}.dots{display:flex;gap:4px;position:absolute;inset-inline-start:9px}.dots i{background:var(--accent);width:12px;height:12px;border-radius:100%}.active .title{justify-content:flex-start;padding-left:72px}`,
    ],
    [
      strip + '<b>Atlas</b>' + shot,
      `.strip{position:relative;flex-shrink:0}.land{flex:1}.active .strip{display:none}.device b{background:var(--accent);color:white;font-size:.9rem;padding:.4rem .7rem}`,
    ],
  ][n]
  const legend = '<div class="legend">' + esc(r.name) + '<span>' + unit + '</span></div>'
  const base = `.frame{height:226px;display:grid;place-items:center}.device{position:relative;background:var(--line);border:6px solid var(--stage);border-radius:20px;display:flex;flex-direction:column;overflow:hidden;height:222px;width:min(164px,100%)}.strip{height:34px;background:white;position:absolute;inset:auto 0 0;display:grid;place-items:center}.strip::before{content:"";width:70%;height:12px;border-radius:6px;background:var(--line)}.land{background:url(${['coast', 'ridge', 'valley', 'district'][n % 4]}.webp) center/cover}.marker{padding:5px;text-align:center;color:white;background:var(--accent);line-height:1.25}`
  const short =
    '@media(max-height:370px){.subject{gap:10px;margin:8px auto}.frame{height:212px}.device{max-height:210px}}'
  const art = ['coast', 'ridge', 'valley', 'district'][n % 4] + '.webp'
  return {
    ...toggle(
      r,
      legend + '<div class="frame" aria-hidden="true"><div class="device">' + html + '</div></div>',
      (n === 4 ? base.replace('url(' + art + ')', 'none') : base) + css + short,
      t(id, en),
      t('Pulihkan', 'Restore'),
      '',
      n === 4 ? [] : [art],
    ),
    simulation: true,
    why: t(why, whyEn),
    caution: t(
      'Ukuran ini disimulasikan. Periksa juga di perangkat sasaran.',
      'These dimensions are simulated. Also test on the target device.',
    ),
    alt: t(
      'Pertahankan urutan baca dan biarkan halaman bergulir.',
      'Keep reading order intact and let the page scroll.',
    ),
  }
}

export function layoutControls(r) {
  if (r.g === 7) return workspace(r)
  if (r.g === 8) return viewport(r)
  const { t } = r
  const count = t('Tambah satu item', 'Add one item')
  const cells = repeat(4, (i) => '<i>' + (i + 1) + '</i>')
  const html =
    '<div class="legend">Quantity Queries<output>4</output></div><div class="items">' + cells + '</div>'
  return toggle(
    r,
    html,
    `.items{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;height:200px}.items:has(>:nth-child(5)){grid-template-columns:repeat(3,1fr)}
    .items i{display:grid;place-items:center;background:var(--line);border-radius:12px;font-style:normal;font-weight:700}.items i:last-child{color:white;background:var(--accent)}`,
    count,
    t('Hapus item terakhir', 'Remove last item'),
    `const list=main.querySelector('.items')
     if(active){const next=document.createElement('i');next.textContent='5';list.append(next)}
     else list.lastElementChild.remove()
     main.querySelector('output').textContent=list.childElementCount`,
  )
}
