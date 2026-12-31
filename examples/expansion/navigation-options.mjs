import { esc, slider, still } from './kit.mjs'
import { choice, choiceBase, sample, scale, bars } from './choice.mjs'

const breadcrumbs = (path, active) =>
  '<div class="crumbs">' +
  path
    .map(
      (part, i) =>
        '<span' + (i === active ? ' aria-current="location"' : '') + '>' + esc(part) + '</span>',
    )
    .join('') +
  '</div>'
const crumbStyle =
  '.crumbs{display:flex;gap:.4rem;align-items:center;flex-wrap:wrap;font-size:.93rem;font-weight:650}.crumbs span+span:before{content:"/";padding-right:.4rem;color:var(--muted)}.crumbs [aria-current]{color:var(--accent);text-decoration:underline;text-underline-offset:.25em}'
const keyStyle =
  '.keycaps{display:flex;align-items:center;gap:.35rem;flex-wrap:wrap}.keycaps kbd{display:grid;place-items:center;background:var(--paper);color:var(--ink);padding:.3rem .55rem;min-width:2rem;min-height:2.2rem;border:1px solid var(--field-line);border-bottom-width:3px;border-radius:8px;font-weight:700;font-size:.95rem}.keycaps .mark{background:var(--accent);color:white;border-color:var(--accent-hover)}'
function caps(keys, active) {
  return (
    '<div class="keycaps">' +
    keys
      .map((key, i) => '<kbd' + (i === active ? ' class="mark"' : '') + '>' + esc(key) + '</kbd>')
      .join('') +
    '</div>'
  )
}
function scene(r, body, js, task, css = '') {
  const html =
    '<div class="legend">' + esc(r.name) + '</div><section class="surface">' + body + '</section>'
  return {
    ...still(r, html, choiceBase + css),
    js,
    mode: 'interactive',
    trigger: 'press',
    task,
    simulation: true,
  }
}
function switchers(r) {
  const { t, n } = r
  const design = t('Desain', 'Design'),
    code = t('Kode', 'Code'),
    page = t('Halaman', 'Pages')
  const path = ['Atlas', 'UI', 'Forms']
  if (n === 0)
    return choice(
      r,
      t('Organisasi', 'Organization'),
      ['Forma', 'Atlas', 'Studio'],
      (v, i) =>
        sample(
          breadcrumbs([v, ['UI', 'Docs', 'Photo'][i]], 0),
          [6, 3, 8][i] + t(' anggota', ' members'),
        ),
      { css: crumbStyle, simulation: true },
    )
  if (n === 1)
    return choice(
      r,
      t('Proyek', 'Project'),
      ['Studio', 'Portfolio', 'Store'],
      (v, i) =>
        sample(breadcrumbs([v, page, 'Index'], 0), ['Intro', 'Work', 'Catalog'][i] + ' · index.html'),
      { css: crumbStyle, buttons: true },
    )
  if (n === 2)
    return choice(
      r,
      t('Lingkungan contoh', 'Sample environment'),
      ['Local', 'Staging', 'Production'],
      (v, i) =>
        sample(
          scale(['DEV', 'QA', 'LIVE'], i),
          v + ' · ' + ['localhost', 'preview.example.test', 'example.test'][i],
        ),
      { simulation: true },
    )
  if (n === 3)
    return choice(
      r,
      t('Versi dokumentasi', 'Documentation version'),
      ['v1', 'v2', 'v3'],
      (v, i) =>
        sample(
          breadcrumbs(['Docs', v, 'Layout'], 1),
          [
            '.row { display: flex }',
            '.row { display: grid }',
            '.row { grid-template-columns: subgrid }',
          ][i],
        ),
      { css: crumbStyle, buttons: true },
    )
  if (n === 4)
    return choice(
      r,
      t('Pemilik akun', 'Account owner'),
      ['AM', 'JK', 'TM'],
      (v, i) =>
        sample(breadcrumbs([v, ...path], 0), t('Milik ', 'Owned by ') + ['Ayu', 'Jack', 'Tara'][i]),
      { css: crumbStyle, buttons: true, simulation: true },
    )
  if (n === 5) {
    const html =
      '<label class="choice">' +
      t('Lokasi contoh', 'Sample path') +
      '<input type="text" value="/Atlas/UI" maxlength="48" autocomplete="off" spellcheck="false"></label><div class="sample"><div class="crumbs"></div><output></output></div><button type="button" id="go">' +
      t('Ganti lokasi', 'Switch path') +
      '</button>'
    const js = `const input=document.querySelector('input')
const crumbs=document.querySelector('.crumbs')
const status=document.querySelector('output')
function update(){
 const parts=input.value.trim().split('/').filter(Boolean)
 crumbs.replaceChildren()
 for(const part of parts){
   const item=document.createElement('span')
   item.textContent=part
   crumbs.append(item)
 }
 crumbs.lastElementChild?.setAttribute('aria-current','location')
 status.textContent=parts.length?parts.length+${JSON.stringify(t(' tingkat', ' levels'))}:'/'
}
input.oninput=update
document.querySelector('#go').onclick=()=>{
 input.value=input.value==='/Atlas/UI/Forms'?'/Atlas/UI':'/Atlas/UI/Forms'
 update()
}
update()`
    return scene(
      r,
      html,
      js,
      t(
        'Sunting lokasi dengan tanda / untuk memisahkan nama folder.',
        'Edit the path. Separate folder names with /.',
      ),
      crumbStyle + '.sample{min-height:4.25rem}.crumbs{max-height:4.5rem;overflow:auto}',
    )
  }
  if (n === 6)
    return choice(
      r,
      t('Pindah ke folder induk', 'Go to parent folder'),
      [...path].reverse(),
      (_v, i) => sample(breadcrumbs([...path, 'Input'], 2 - i), '/' + path.slice(0, 3 - i).join('/')),
      { css: crumbStyle },
    )
  if (n === 7)
    return choice(r, t('Tampilan tersimpan', 'Saved view'), [design, code, 'QA'], (_v, i) =>
      sample(
        scale(
          [
            ['SVG', 'PNG'],
            ['CSS', 'JS'],
            ['WCAG', 'ARIA'],
          ][i],
          [0, 1],
        ),
        [16, 21, 8][i] + t(' hasil', ' results'),
      ),
    )
  return choice(
    r,
    t('Grup tab', 'Tab group'),
    ['CSS', 'JS', 'SVG'],
    (v, i) =>
      sample(
        scale(
          [
            ['Grid', 'Flex'],
            ['Map', 'Filter', 'Find'],
            ['Path', 'ViewBox'],
          ][i],
          0,
        ),
        v + ' · ' + [2, 3, 2][i] + t(' tab', ' tabs'),
      ),
    { buttons: true },
  )
}

function keyboard(r) {
  const { t, n } = r
  const save = t('Simpan', 'Save'),
    find = t('Cari', 'Find'),
    print = t('Cetak', 'Print')
  if (n < 2) {
    const chord = n === 0
    const keys = chord ? ['Ctrl + K', 'Ctrl + C'] : ['G', 'D']
    const finish = chord
      ? t('Baris dijadikan komentar', 'Line commented out')
      : t('Dokumentasi terbuka', 'Documentation opened')
    const html =
      sample(caps(keys, 0), t('Langkah 1 / 2', 'Step 1 / 2')) +
      '<button type="button" id="go">' +
      keys[0] +
      '</button>'
    return scene(
      r,
      html,
      `const button=document.querySelector('#go')
const result=document.querySelector('output')
const caps=document.querySelectorAll('kbd')
let index=0
function advance(){
 index=(index+1)%3
 caps.forEach((key,i)=>key.classList.toggle('mark',index===2||i===index))
 result.textContent=index===2?${JSON.stringify(finish)}:${JSON.stringify(t('Langkah ', 'Step '))}+(index+1)+' / 2'
 button.textContent=index===2?${JSON.stringify(t('Ulangi', 'Reset'))}:caps[index].textContent
}
button.onclick=advance
button.onkeydown=event=>{
 if(event.repeat||event.isComposing||event.metaKey||event.altKey||event.shiftKey)return
 if(event.ctrlKey===${chord}&&event.key.toUpperCase()===${JSON.stringify(chord ? ['K', 'C'] : keys)}[index]){
  event.preventDefault()
  advance()
 }
}`,
      t(
        'Tekan tombol contoh dua kali atau ketik urutannya saat tombol mendapat fokus.',
        'Activate the sample button twice, or type the sequence while it has focus.',
      ),
      keyStyle,
    )
  }
  if (n === 2) {
    const html =
      sample(caps(['Alt', 'J'], 1), t('Pintasan contoh', 'Sample shortcut')) +
      '<button type="button" id="go">' +
      t('Rekam pintasan', 'Record shortcut') +
      '</button>'
    const js = `const button=document.querySelector('#go')
const keys=document.querySelector('.keycaps')
const status=document.querySelector('output')
let armed=false
function setActive(value){
 armed=value
 button.textContent=value?${JSON.stringify(t('Batalkan', 'Cancel'))}:${JSON.stringify(t('Rekam pintasan', 'Record shortcut'))}
 status.textContent=value?${JSON.stringify(t('Tekan kombinasi huruf', 'Press a letter combination'))}:${JSON.stringify(t('Pintasan saat ini', 'Current shortcut'))}
 keys.classList.toggle('waiting',value)
}
button.onclick=()=>{button.focus();setActive(!armed)}
button.onblur=()=>setActive(false)
button.onkeydown=e=>{
 if(!armed||e.isComposing||e.repeat)return
 if(e.key==='Escape'){e.stopPropagation();setActive(false);return}
 if(!/^[a-z0-9]$/i.test(e.key)||(!e.ctrlKey&&!e.altKey&&!e.shiftKey&&!e.metaKey))return
 e.preventDefault()
 keys.replaceChildren()
 for(const key of [e.ctrlKey&&'Ctrl',e.altKey&&'Alt',e.shiftKey&&'Shift',e.metaKey&&'Meta',e.key.toUpperCase()].filter(Boolean)){
  const cap=document.createElement('kbd')
  cap.textContent=key
  keys.append(cap)
 }
 keys.lastElementChild.className='mark'
 setActive(false)
}`
    return scene(
      r,
      html,
      js,
      t(
        'Tekan Rekam lalu Shift + P. Hanya berlaku pada tombol ini.',
        'Choose Record, then press Shift + P. Only this button listens.',
      ),
      keyStyle +
        '.waiting kbd{border-style:dashed}.waiting .mark{background:var(--paper);color:var(--ink)}',
    )
  }
  if (n === 3)
    return choice(
      r,
      t('Cek pintasan', 'Check shortcut'),
      ['Ctrl + S', 'Alt + P', 'Ctrl + F'],
      (v, i) =>
        sample(
          caps(v.split(' + '), 1),
          i === 1
            ? t('Tersedia', 'Available')
            : t('Sudah dipakai untuk ', 'Already used for ') + (i ? find : save),
        ),
      { css: keyStyle, simulation: true },
    )
  if (n === 4) {
    const items = [find, save, print]
    const html =
      sample(scale(items, 0), t('Terakhir dipakai', 'Last used') + ' · ' + find) +
      '<div class="choices">' +
      [save, print, find]
        .map((x) => '<button type="button" aria-pressed="' + (x === find) + '">' + x + '</button>')
        .join('') +
      '</div>'
    return scene(
      r,
      html,
      `const buttons=document.querySelectorAll('button')
const list=document.querySelector('.scale')
for(const button of buttons)button.onclick=()=>{
 const name=button.textContent
 for(const el of buttons)el.setAttribute('aria-pressed',el===button)
 for(const item of [...list.children]){
   item.classList.toggle('mark',item.textContent===name)
   if(item.textContent===name)list.prepend(item)
 }
 document.querySelector('output').textContent=${JSON.stringify(t('Terakhir dipakai', 'Last used'))}+' · '+name
}`,
      t('Pilih perintah dan lihat urutan terbaru.', 'Choose a command to move it to the front.'),
    )
  }
  if (n === 5)
    return choice(
      r,
      t('Perintah favorit', 'Favorite command'),
      [find, print, save],
      (v, i) =>
        sample(
          scale(
            [find, print, save].map((x, j) => (i === j ? '★ ' + x : x)),
            i,
          ),
          t('Disematkan', 'Pinned') + ' · ' + v,
        ),
      { buttons: true, simulation: true },
    )
  if (n === 6)
    return choice(
      r,
      t('Pratinjau ekspor', 'Export preview'),
      ['PDF', 'CSV', 'TXT'],
      (v, i) =>
        sample(
          '<code>' + ['A4 · 210 × 297 mm', 'id,name<br>01,Atlas', 'Atlas<br>18 Jun'][i] + '</code>',
          'Atlas.' + v.toLowerCase(),
        ),
      { buttons: true, simulation: true },
    )
  if (n === 7)
    return choice(
      r,
      t('Objek terpilih', 'Selection'),
      ['SVG', t('Teks', 'Text'), t('Foto', 'Photo')],
      (v, i) =>
        sample(
          scale(
            [
              ['Fill', 'Stroke'],
              ['Aa', 'Bold'],
              ['Crop', 'Filter'],
            ][i],
            0,
          ),
          v + ' · ' + t('2 alat', '2 tools'),
        ),
      { buttons: true, simulation: true },
    )
  return choice(
    r,
    t('Mode navigasi', 'Navigation mode'),
    t(['Papan ketik', 'Penunjuk'], ['Keyboard', 'Pointer']),
    (v, i) =>
      sample(
        i
          ? '<strong>' + t('Klik untuk membuka', 'Click to open') + '</strong>'
          : caps(['Tab', 'Enter'], 0),
        v + ' · ' + (i ? t('Pintasan mati', 'Shortcuts off') : t('Pintasan aktif', 'Shortcuts on')),
      ),
    { buttons: true, simulation: true, css: keyStyle },
  )
}

const listStyle =
  '.score{height:1.6rem;background:var(--line);overflow:hidden;border-radius:.4rem}.score i{display:block;height:100%;background:var(--accent)}.matches{display:grid;gap:.25rem;font-size:.91rem}.matches div{display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.38rem .5rem;background:var(--paper);border-radius:.4rem}.matches b{color:var(--accent-hover);font-size:.87rem}.matches .picked{border-inline-start:.35rem solid var(--accent)}.matches .picked b{font-weight:800}'
function results(rows, status, highlight) {
  const list =
    '<div class="matches">' +
    rows
      .map(
        ([item, meta], i) =>
          '<div' +
          (i === highlight ? ' class="picked"' : '') +
          '><span>' +
          esc(item) +
          '</span><b>' +
          esc(meta) +
          '</b></div>',
      )
      .join('') +
    '</div>'
  return sample(list, status)
}
function filters(r) {
  const { n, t } = r
  const all = t('Semua', 'All'),
    missing = t('Kosong', 'Missing')
  if (n === 0) {
    const data = [4, 8, 12, 21, 15, 28, 10, 17, 5, 9]
    return slider(
      r,
      '<div class="legend">' +
        esc(r.name) +
        '</div><section class="surface">' +
        bars(
          data.map((x) => x * 3.5),
          (i) => i < 5,
        ) +
        '<output id="count"></output></section>',
      choiceBase,
      `const heights=${JSON.stringify(data)}
const parts=document.querySelectorAll('.pieces i')
const count=document.querySelector('#count')
function paint(p){
 const limit=Math.round(p*10)
 parts.forEach((part,i)=>part.classList.toggle('mark',i<limit))
 value.textContent='0 – '+limit*10
 count.textContent=heights.slice(0,limit).reduce((a,b)=>a+b,0)+${JSON.stringify(t(' hasil', ' results'))}
}`,
      t('Batas atas', 'Upper limit'),
      5,
      [],
      10,
    )
  }
  const view = (label, items, fn, buttons = true) =>
    choice(r, label, items, fn, { css: listStyle, buttons })
  if (n === 1)
    return view(t('Status harga', 'Price status'), [all, missing, t('Terisi', 'Set')], (v, i) => {
      const rows = [
        ['Atlas', '12'],
        ['Forma', missing],
        ['Studio', '36'],
      ].filter(([, val]) => !i || (val === missing) === (i === 1))
      return results(rows, v + ' · ' + rows.length + ' / 3')
    })
  if (n === 2)
    return view(t('Rata-rata 20', 'Average 20'), ['< 20', '> 20'], (_v, i) => {
      const values = [4, 16, 24, 36]
      return sample(
        bars(
          values.map((x) => x * 2.7),
          (j) => (i ? values[j] > 20 : values[j] < 20),
        ),
        t('Rata-rata 20', 'Average 20') + ' · ' + values.filter((x) => (i ? x > 20 : x < 20)).join(', '),
      )
    })
  if (n === 3)
    return view(t('Filter dengan nilai sel', 'Filter by cell value'), ['#UI', '#UX', '#CSS'], (v, i) =>
      results(
        [
          [
            ['Grid', '#UI'],
            ['Tabs', '#UI'],
          ],
          [['Survey', '#UX']],
          [
            ['Clamp', '#CSS'],
            ['Flex', '#CSS'],
          ],
        ][i],
        t('Sel terpilih', 'Selected cell') + ' · ' + v,
        0,
      ),
    )
  if (n === 4)
    return view(t('Filter induk', 'Parent filter'), ['Web', 'App'], (v, i) =>
      results(
        [
          ['UI', v + ' / ' + (i ? 'iOS' : 'CSS')],
          ['UX', v + ' / ' + (i ? 'Android' : 'HTML')],
        ],
        t('Diturunkan dari ', 'Inherited from ') + v,
      ),
    )
  if (n === 5)
    return view(t('Sematkan filter', 'Pin filter'), ['CSS', 'SVG', 'JS'], (v, i) =>
      results(
        [
          ['★ ' + v, [12, 18, 30][i]],
          [['SVG', 'CSS', 'CSS'][i], [18, 12, 12][i]],
        ],
        t('Tersemat', 'Pinned') + ' · ' + v,
        0,
      ),
    )
  if (n === 6)
    return view(
      t('Urutkan hasil PNG', 'Sort PNG results'),
      t(['Nama', 'Terbaru'], ['Name', 'Latest']),
      (_v, i) => {
        const rows = [
          ['Atlas.png', '18 Jun'],
          ['Forma.png', '24 Jun'],
        ]
        return results(i ? rows.reverse() : rows, t('Filter terkunci', 'Locked filter') + ' · PNG')
      },
    )
  if (n === 7)
    return view(t('Bandingkan kelompok', 'Compare groups'), ['A', 'B'], (_v, i) =>
      sample(
        bars([60, 90], (j) => j === i),
        ['A · CSS · 12 / 30', 'B · SVG · 18 / 30'][i],
      ),
    )
  const html =
    sample(scale(['UI', 'UX', 'CSS'], [0, 2]), 'UI + CSS · 4') +
    '<button type="button" id="go">' +
    t('Batalkan filter', 'Undo filter') +
    '</button>'
  return scene(
    r,
    html,
    `const button=document.querySelector('#go')
const subject=document.querySelector('.scale span:last-child')
const status=document.querySelector('output')
button.onclick=()=>{
 const include=subject.classList.toggle('mark')
 button.textContent=include?${JSON.stringify(t('Batalkan filter', 'Undo filter'))}:${JSON.stringify(t('Terapkan lagi', 'Redo filter'))}
 status.textContent=include?'UI + CSS · 4':'UI · 12'
}`,
    t('Batalkan filter CSS lalu terapkan lagi.', 'Undo the CSS filter and reapply it.'),
  )
}

function searchResults(r) {
  const { n, t } = r
  const all = t('Semua', 'All'),
    ad = t('Iklan', 'Ad')
  const view = (label, items, fn) =>
    choice(r, label, items, fn, { css: listStyle, buttons: true, simulation: true })
  if (n === 0)
    return choice(
      r,
      t('Kata kunci', 'Keyword'),
      ['blue', 'sky'],
      (v, i) => {
        const lines = i
          ? [
              ['Blue', 'at sea'],
              ['Clear', 'today'],
            ]
          : [
              ['Deep', 'sky'],
              ['Pale', 'water'],
            ]
        return sample(
          '<div class="context">' +
            lines
              .map(
                ([before, after]) =>
                  '<div><span>' +
                  before +
                  '</span><mark>' +
                  v +
                  '</mark><span>' +
                  after +
                  '</span></div>',
              )
              .join('') +
            '</div>',
          t('2 kecocokan', '2 matches') + ' · ' + v,
        )
      },
      {
        buttons: true,
        css: '.context{display:grid;gap:.35rem;font-size:.92rem}.context div{display:grid;grid-template-columns:1fr 3.2rem 1fr;align-items:center;gap:.45rem}.context span:first-child{text-align:right}.context mark{background:var(--accent);color:white;text-align:center;font-weight:700;padding:.25rem;border-radius:.4rem}',
      },
    )
  if (n === 1)
    return view(t('Salinan', 'Copies'), [all, t('Unik', 'Unique')], (_v, i) =>
      results(
        i
          ? [
              ['Grid', 'Atlas × 2'],
              ['Flex', 'Forma'],
            ]
          : [
              ['Grid', 'Atlas'],
              ['Grid', 'Atlas'],
              ['Flex', 'Forma'],
            ],
        (i ? 2 : 3) + t(' hasil', ' results'),
      ),
    )
  if (n === 2)
    return view(t('Sumber', 'Source'), [all, t('Beragam', 'Diverse')], (_v, i) =>
      results(
        [['Grid', 'Atlas'], i ? ['Flex', 'Forma'] : ['Tabs', 'Atlas']],
        [1, 2][i] + t(' sumber', i ? ' sources' : ' source'),
      ),
    )
  if (n === 3)
    return view(t('Jenis hasil', 'Result type'), [all, t('Organik', 'Organic')], (v, i) =>
      results(
        i
          ? [['Forms', 'Atlas']]
          : [
              ['UI Kit', ad],
              ['Forms', 'Atlas'],
            ],
        v + ' · ' + (i ? 1 : 2),
        i ? undefined : 0,
      ),
    )
  if (n === 4)
    return view(t('Pencarian', 'Search'), ['Blue', 'Red'], (v, i) =>
      results(
        [
          [i ? 'Red Sun' : 'Blue Sky', t('Judul', 'Title')],
          ['Atlas', t('Tag', 'Tag') + ' · ' + v],
        ],
        t('Mengandung ', 'Contains ') + v,
        0,
      ),
    )
  if (n === 5)
    return view(t('Kueri', 'Query'), ['CSS', 'UI', 'Web'], (v, i) =>
      sample(
        '<div class="score"><i style="width:' + [84, 71, 55][i] + '%"></i></div>',
        v + ' · ' + t('Kecocokan ', 'Match ') + [84, 71, 55][i] + '%',
      ),
    )
  if (n === 6)
    return view(t('Sematkan hasil', 'Pin result'), ['SVG', 'PNG', 'WebP'], (v) =>
      results(
        [
          ['★ ' + v, t('Teratas', 'Pinned')],
          ...['SVG', 'PNG', 'WebP'].filter((x) => x !== v).map((x, j) => [x, j + 2]),
        ],
        v + ' · 1 / 3',
        0,
      ),
    )
  if (n === 7)
    return view(t('Sembunyikan hasil', 'Hide result'), [all, 'Studio', 'Atlas'], (v, i) =>
      results(
        [
          ['Studio', 'UI'],
          ['Atlas', 'UX'],
        ].filter(([a]) => a !== v),
        i ? t('Disembunyikan · ', 'Hidden · ') + v : t('2 hasil', '2 results'),
      ),
    )
  return view(
    t('Apakah hasil ini membantu?', 'Was this helpful?'),
    t(['Lewati', 'Ya', 'Tidak'], ['Skip', 'Yes', 'No']),
    (v, i) =>
      results(
        [
          ['Grid', 'Atlas'],
          ['Flex', 'Forma'],
        ],
        v + ' · ' + t('Tanggapan lokal', 'Local feedback'),
        i ? 0 : undefined,
      ),
  )
}

function pagination(r) {
  const { t, n } = r
  const page = t('Halaman', 'Page')
  const view = (label, items, fn, style = {}) =>
    choice(r, label, items, fn, { buttons: true, css: listStyle, ...style })
  if (n === 0)
    return view(t('Huruf awal', 'Initial'), ['A', 'B', 'C'], (v, i) =>
      results(
        [
          ['Atlas', 'Aster'],
          ['Bay', 'Blue'],
          ['Clay', 'Coast'],
        ][i].map((x) => [x, v]),
        v + ' · 2 ' + t('hasil', 'results'),
      ),
    )
  if (n === 1)
    return view(t('Tanggal terbit', 'Release date'), ['18 Jun', '19 Jun', '20 Jun'], (v, i) =>
      sample(
        bars(
          [3, 8, 5].map((k) => k * 12),
          (j) => j === i,
        ),
        v + ' · ' + [3, 8, 5][i] + t(' entri', ' entries'),
      ),
    )
  if (n === 2)
    return view(
      t('Ke ujung daftar', 'Jump to either end'),
      t(['Pertama', 'Terakhir'], ['First', 'Last']),
      (_v, i) => sample(scale([1, 2, '…', 27, 28], i ? 4 : 0), page + ' ' + (i ? 28 : 1) + ' / 28'),
    )
  if (n === 3) {
    const html =
      sample(scale([1, 2, 3, 4, 5, 6, 7, 8], [0, 1, 2]), page + ' 1 – 3') +
      '<label class="choice">' +
      t('Rentang 1–8', 'Range from 1 to 8') +
      '<input type="text" maxlength="12" value="1-3" autocomplete="off"></label><button id="go">' +
      t('Ganti rentang', 'Switch range') +
      '</button>'
    return scene(
      r,
      html,
      `const field=document.querySelector('input')
const status=document.querySelector('output')
const numbers=document.querySelectorAll('.scale span')
function update(){
 const range=/^([1-8])\\s*[-–]\\s*([1-8])$/.exec(field.value.trim())
 const valid=range&&+range[1]<=+range[2]
 field.setAttribute('aria-invalid',String(!valid))
 numbers.forEach((node,i)=>node.classList.toggle('mark',!!valid&&i+1>=+range[1]&&i+1<=+range[2]))
 status.textContent=valid?${JSON.stringify(page + ' ')}+range[1]+' – '+range[2]:${JSON.stringify(t('Gunakan format 2-4.', 'Use the format 2-4.'))}
}
field.oninput=update
document.querySelector('#go').onclick=()=>{field.value=field.value==='5-8'?'1-3':'5-8';update()}`,
      t(
        'Ketik rentang seperti 3-5 atau coba contoh lain.',
        'Enter a range such as 3-5 or try another sample.',
      ),
      '.sample .scale{flex-wrap:nowrap}.sample span{padding-inline:0;min-width:0}.sample{min-height:4.5rem}',
    )
  }
  if (n === 4) {
    const html =
      sample(scale([1, 2, 3, '…'], 0), page + ' 1 · 1–8') +
      '<button type="button" id="go">' +
      t('Selanjutnya', 'Next') +
      '</button>'
    return scene(
      r,
      html,
      `let page=1
const button=document.querySelector('#go')
const items=document.querySelectorAll('.scale span')
button.onclick=()=>{
 page=page%3+1
 items.forEach((node,i)=>node.classList.toggle('mark',i===page-1))
 items[3].hidden=page===3
 document.querySelector('output').textContent=${JSON.stringify(t('Halaman ', 'Page '))}+page+' · '+(8*page-7)+'–'+Math.min(19,page*8)
 button.textContent=page===3?${JSON.stringify(t('Kembali ke awal', 'Start over'))}:${JSON.stringify(t('Selanjutnya', 'Next'))}
}`,
      t(
        'Lanjutkan sampai hasil terakhir untuk mengetahui jumlahnya.',
        'Continue until the last page to discover the total.',
      ),
      '.scale span[hidden]{display:none}',
    )
  }
  if (n === 5)
    return view(t('Pratinjau halaman', 'Page preview'), ['1', '2', '3'], (v, i) =>
      results(
        [
          [
            ['Atlas', '01'],
            ['Bold', '02'],
          ],
          [
            ['City', '03'],
            ['Dusk', '04'],
          ],
          [
            ['Echo', '05'],
            ['Forma', '06'],
          ],
        ][i],
        t('Pratinjau', 'Preview') + ' · ' + page + ' ' + v,
      ),
    )
  if (n === 6) {
    const html =
      '<div tabindex="0" role="region" aria-label="' +
      t('Hasil', 'Results') +
      '" class="feed"></div><output></output><button id="go">' +
      t('Muat lagi', 'Load more') +
      '</button>'
    return scene(
      r,
      html,
      `const items=document.querySelector('.feed')
const status=document.querySelector('output')
const button=document.querySelector('#go')
const rows=['Atlas','Bay','City','Dawn','Echo','Forma','Glow','Hue','Ink','June','Key','Loop']
let count=0
function append(){
 const start=count?items.scrollHeight:0
 for(const name of rows.slice(count,count+3)){
  const row=document.createElement('div')
  row.textContent=String(++count).padStart(2,'0')+' · '+name
  items.append(row)
 }
 items.scrollTop=start
 status.textContent=count+' / '+rows.length
 if(count===rows.length)button.textContent=${JSON.stringify(t('Mulai dari awal', 'Start over'))}
}
items.onscroll=()=>{
 if(count%6!==0&&items.scrollTop+items.clientHeight>=items.scrollHeight-2)append()
}
button.onclick=()=>{
 if(count===rows.length){items.replaceChildren();count=0;button.textContent=${JSON.stringify(t('Muat lagi', 'Load more'))}}
 append()
}
append()`,
      t(
        'Gulir untuk menambah hasil. Setiap enam baris, tekan Muat lagi.',
        'Scroll to append results. Every six rows, choose Load more.',
      ),
      '.feed{height:5rem;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable}.feed div{padding:.5rem .7rem;line-height:1.5rem;border-radius:.35rem;font-size:.95rem;font-weight:650}.feed div:nth-child(odd){background:var(--canvas)}',
    )
  }
  if (n === 7)
    return view(
      t('Batas antarhalaman', 'Page break'),
      ['1 / 2', '2 / 3'],
      (v, i) =>
        sample(
          '<div class="boundary">' +
            (i ? '04 · Dusk' : '02 · Bay') +
            '<b>' +
            page +
            ' ' +
            (i + 2) +
            '</b>' +
            (i ? '05 · Echo' : '03 · City') +
            '</div>',
          v,
        ),
      {
        css: '.boundary{display:grid;gap:.4rem}.boundary b{color:var(--accent);border-top:2px solid var(--accent);font-size:.88rem}',
      },
    )
  return view(t('Dari edisi terbaru', 'From newest edition'), ['12', '11', '10'], (v, i) =>
    sample(scale([12, 11, 10, '…', 1], i), page + ' ' + v + ' · ' + [20, 19, 18][i] + ' Jun'),
  )
}

export function navigationOptions(r) {
  return { 1: switchers, 2: keyboard, 5: filters, 6: searchResults, 8: pagination }[r.g](r)
}
