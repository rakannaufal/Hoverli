import { esc, repeat, still } from './kit.mjs'
import { bars, choice, choiceBase, sample, scale } from './choice.mjs'

function clock(h, m = 0) {
  const hand = (a, length, weight) =>
    '<path d="M36 36v-' +
    length +
    '" stroke-width="' +
    weight +
    '" transform="rotate(' +
    a +
    ' 36 36)"/>'
  return (
    '<svg aria-hidden="true" viewBox="0 0 72 72" width="68" height="68" style="justify-self:center"><circle cx="36" cy="36" r="33" fill="var(--paper)" stroke="var(--accent)" stroke-width="2"/><g stroke="var(--accent)" stroke-linecap="round">' +
    hand((h + m / 60) * 30, 16, 4) +
    hand(m * 6, 24, 2) +
    '</g><circle cx="36" cy="36" r="3" fill="var(--ink)"/></svg>'
  )
}

function dates(r) {
  const { t, n } = r
  const months = t(
    'Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des',
    'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec',
  ).split(' ')
  const names = t('Sen Sel Rab Kam Jum Sab Min', 'Mon Tue Wed Thu Fri Sat Sun').split(' ')
  const slot = (a, b) => months[a] + ' – ' + months[b]
  switch (n) {
    case 0:
      return choice(
        r,
        t('Kuartal laporan', 'Report quarter'),
        ['Q1', 'Q2', 'Q3', 'Q4'],
        (v, i) =>
          sample(
            bars([25, 44, 31, 62, 54, 73, 87, 65, 42, 72, 87, 96], (j) => Math.floor(j / 3) === i),
            v + ' · ' + slot(i * 3, i * 3 + 2),
          ),
        { buttons: true },
      )
    case 1:
      return choice(
        r,
        t('Tahun buku mulai Juli', 'Fiscal year from July'),
        ['2025/26', '2026/27', '2027/28'],
        (v, i) =>
          sample(
            scale([2025, 2026, 2027, 2028], [i, i + 1]),
            '1 Jul ' + v.slice(0, 4) + ' – 30 Jun 20' + v.slice(5),
          ),
      )
    case 2:
      return choice(
        r,
        t('Ulangi tiap', 'Repeat every'),
        names,
        (v, i) => sample(scale(names, i), v + ' · 09:00'),
        {
          css: '.sample .scale{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}.scale span{padding-inline:0;font-size:.78rem}',
        },
      )
    case 3:
      return choice(
        r,
        t('Jadwal sesi', 'Session time'),
        ['09:00', '11:30', '15:00'],
        (v) => sample(clock(+v.slice(0, 2), +v.slice(3)), v + ' WIB · 30 ' + t('menit', 'min')),
        { buttons: true },
      )
    case 4:
      return choice(
        r,
        t('Jam buka', 'Opening hours'),
        ['08:00–12:00', '12:00–17:00', '17:00–20:00'],
        (v, i) => {
          const [a, b] = [
            [0, 4],
            [4, 9],
            [9, 12],
          ][i]
          return sample(
            bars(Array(12).fill(80), (j) => j >= a && j < b),
            v + ' · ' + (b - a) + t(' jam', ' hours'),
          )
        },
      )
    case 5:
      return choice(
        r,
        t('Periode laporan', 'Report period'),
        [slot(0, 2), slot(3, 8), slot(9, 11)],
        (v, i) => {
          const range = [
            [0, 2],
            [3, 8],
            [9, 11],
          ][i]
          return sample(
            scale(
              months,
              months.flatMap((_, j) => (j >= range[0] && j <= range[1] ? [j] : [])),
            ),
            v,
          )
        },
        {
          css: '.sample .scale{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}.scale span{padding-inline:0;font-size:.8rem;min-height:1.7rem}',
        },
      )
    case 6:
      return choice(
        r,
        t('Rentang hingga 18 Jun pukul 12.00', 'Window ending 18 Jun at 12:00'),
        ['1 h', '24 h', '7 d'],
        (_v, i) =>
          sample(
            bars([34, 52, 22, 76, 36, 40, 94, 67, 89, 56, 69, 44, 61, 33], (j) => j >= [13, 10, 0][i]),
            ['18 Jun 11:00', '17 Jun 12:00', '11 Jun 12:00'][i] + ' – 18 Jun 12:00',
          ),
        { buttons: true },
      )
    case 7:
      return choice(
        r,
        t('Zona waktu untuk 05:00 UTC', 'Local time for 05:00 UTC'),
        ['UTC+7', 'UTC+8', 'UTC+9'],
        (_v, i) =>
          sample(clock(12 + i), ['Jakarta', 'Makassar', 'Jayapura'][i] + ' · ' + (12 + i) + ':00'),
      )
    case 8:
      return choice(
        r,
        t('Tanggal lahir contoh', 'Sample birth date'),
        ['1998-05-01', '2000-09-12', '2002-03-20'],
        (v) => {
          const d = new Date(v)
          return sample(
            scale(names, (d.getUTCDay() + 6) % 7),
            d.toLocaleDateString(t('id-ID', 'en-GB'), {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              weekday: 'long',
              timeZone: 'UTC',
            }),
          )
        },
        {
          css: '.sample .scale{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}.scale span{padding-inline:0;font-size:.78rem}',
          simulation: true,
        },
      )
    case 9:
      return choice(
        r,
        t('Berlaku hingga', 'Valid until'),
        ['01/28', '04/29', '12/30'],
        (v) =>
          sample(
            '<b class="expiry">•••• 0421 <span>' + v + '</span></b>',
            months[+v.slice(0, 2) - 1] + ' 20' + v.slice(3),
          ),
        {
          simulation: true,
          css: '.expiry{display:flex;justify-content:space-between;background:var(--second);color:var(--accent-hover);padding:1rem;border-radius:.6rem;letter-spacing:.025em}',
        },
      )
  }
}

// Each answered question has an explicit feedback rule and an accessible text result.
function questions(r) {
  const { n, t } = r
  const design = t('Desain', 'Design'),
    speed = t('Kecepatan', 'Speed'),
    detail = t('Detail', 'Detail')
  switch (n) {
    case 0:
      return choice(
        r,
        t('Bagian untuk desain', 'Design allocation'),
        ['20%', '50%', '80%'],
        (v) =>
          sample(
            '<div class="allocation" aria-hidden="true"><i style="width:' + v + '"></i></div>',
            design + ' ' + v + ' · ' + t('Kode', 'Code') + ' ' + (100 - parseInt(v)) + '%',
          ),
        {
          buttons: true,
          css: '.allocation{background:var(--line);border-radius:8px;overflow:hidden}.allocation i{height:2.5rem;display:block;background:var(--accent)}',
        },
      )
    case 1:
      return choice(
        r,
        t('Prioritas tertinggi / terendah', 'Most / least important'),
        [speed, detail, design].flatMap((a) =>
          [speed, detail, design].filter((b) => b !== a).map((b) => a + ' / ' + b),
        ),
        (v) => {
          const [best, last] = v.split(' / ')
          return sample(
            scale(
              [speed, detail, design].map((x) => (x === best ? '+ ' + x : x === last ? '− ' + x : x)),
              [speed, detail, design].indexOf(best),
            ),
            t('Prioritas', 'Priority') + ' · ' + best,
          )
        },
      )
    case 2:
      return choice(
        r,
        t('Pilih sampul', 'Choose a cover'),
        ['A', 'B'],
        (v, i) =>
          sample(
            ['ridge', 'valley']
              .map(
                (file, j) =>
                  '<img class="cover" src="' +
                  file +
                  '.webp" alt=""' +
                  (j === i ? ' data-pick' : '') +
                  '>',
              )
              .join(''),
            t('Sampul', 'Cover') + ' ' + v,
          ),
        {
          buttons: true,
          css: '.sample{display:grid;grid-template-columns:1fr 1fr}.cover{height:4.5rem;object-fit:cover;width:100%;border-radius:.5rem;opacity:.55}.cover[data-pick]{opacity:1;outline:3px solid var(--accent)}.sample output{grid-column:1/-1}',
          assets: ['ridge.webp', 'valley.webp'],
        },
      )
    case 3:
      return choice(
        r,
        t('Kemungkinan merekomendasikan', 'Likelihood to recommend'),
        Array.from({ length: 11 }, (_, i) => String(i)),
        (v, i) =>
          sample(
            bars(
              Array.from({ length: 11 }, (_, j) => 20 + 8 * j),
              (j) => j === i,
            ),
            v +
              ' / 10 · ' +
              (i < 7
                ? t('Pengkritik', 'Detractor')
                : i < 9
                  ? t('Pasif', 'Passive')
                  : t('Promotor', 'Promoter')),
          ),
        {
          simulation: true,
          why: t(
            'Satu jawaban menentukan segmen. Skor NPS dihitung dari selisih persentase promotor dan pengkritik.',
            'Each response belongs to a segment. NPS subtracts the percentage of detractors from the percentage of promoters.',
          ),
        },
      )
    case 4:
      return choice(
        r,
        t('Seberapa mudah tugasnya?', 'How easy was the task?'),
        t(
          ['Sulit sekali', 'Sulit', 'Biasa', 'Mudah', 'Mudah sekali'],
          ['Very hard', 'Hard', 'Average', 'Easy', 'Very easy'],
        ),
        (v, i) => sample(scale([1, 2, 3, 4, 5], i), v + ' · ' + (i + 1) + ' / 5'),
      )
    case 5:
      return choice(
        r,
        t('Kepuasan pengguna', 'Customer satisfaction'),
        ['1', '2', '3', '4', '5'],
        (v, i) =>
          sample(
            '<b class="stars" aria-hidden="true">' + '★'.repeat(i + 1) + '☆'.repeat(4 - i) + '</b>',
            v + ' / 5',
          ),
        {
          buttons: true,
          css: '.stars{color:var(--accent);font-size:1.8rem;line-height:1.2;letter-spacing:.1em}.choices button{flex:1;padding:.25rem}',
        },
      )
    case 6:
      return choice(
        r,
        t('Bagian yang dilihat pertama', 'First area noticed'),
        t(['Judul', 'Foto', 'Teks'], ['Title', 'Photo', 'Text']),
        (v, i) =>
          sample(
            '<div class="areas" aria-hidden="true">' +
              repeat(
                3,
                (j) => '<i' + (i === j ? ' class="hot"' : '') + '>' + (i === j ? '◉' : '') + '</i>',
              ) +
              '</div>',
            v,
          ),
        {
          buttons: true,
          css: '.areas{display:grid;gap:.25rem;grid-template-columns:1fr 1fr;height:4rem}.areas i{display:grid;place-items:center;background:var(--paper);border-radius:.4rem}.areas i:nth-child(2){grid-column:2;grid-row:1/3}.areas .hot{background:var(--accent);color:white}',
        },
      )
    case 7:
      return choice(
        r,
        t('Masukkan “Atlas” ke kelompok', 'Group the “Atlas” card'),
        [design, t('Kode', 'Code'), 'QA'],
        (v, i) =>
          sample(
            scale([design, t('Kode', 'Code'), 'QA'], i) +
              '<div class="sorted" style="grid-column:' +
              (i + 1) +
              '">Atlas</div>',
            v + ' / Atlas',
          ),
        {
          css: '.sample{grid-template-columns:repeat(3,1fr)}.sample .scale, .sample output{grid-column:1/-1}.sorted{border:1px solid var(--accent);border-radius:.4rem;text-align:center;font-weight:700}',
        },
      )
    case 8:
      return choice(
        r,
        t('Tingkat keyakinan', 'Confidence level'),
        ['25%', '50%', '75%', '100%'],
        (v) =>
          sample(
            '<div aria-hidden="true" class="dial" style="--portion:' + v + '"></div>',
            t('Yakin ', 'Confidence ') + v,
          ),
        {
          css: '.dial{height:4.2rem;width:4.2rem;border-radius:50%;background:radial-gradient(var(--paper) 48%,transparent 50%),conic-gradient(var(--accent) var(--portion),var(--line) 0);justify-self:center}',
        },
      )
  }
}

function visualChoices(r) {
  const { n, t } = r
  const swatch = (image) =>
    '<div style="height:4.2rem;border-radius:.6rem;background:' + image + '"></div>'
  const photo = (name) =>
    '<img src="' +
    name +
    '.webp" alt="" style="width:100%;height:4.6rem;object-fit:cover;border-radius:.6rem">'
  if (n === 0)
    return choice(
      r,
      t('Gambar sampul', 'Cover image'),
      t(['Pantai', 'Lembah', 'Bukit'], ['Coast', 'Valley', 'Ridge']),
      (v, i) => sample(photo(['coast', 'valley', 'ridge'][i]), v),
      { assets: ['coast.webp', 'valley.webp', 'ridge.webp'], buttons: true },
    )
  if (n === 1)
    return choice(
      r,
      t('Inisial avatar', 'Avatar initials'),
      ['AM', 'JK', 'TM'],
      (v, i) =>
        sample(
          '<b class="initials" style="background:var(--' +
            ['accent', 'ink', 'stage'][i] +
            ')">' +
            v +
            '</b>',
          t('Avatar terpilih', 'Selected avatar') + ' · ' + v,
        ),
      {
        buttons: true,
        css: '.initials{margin:auto;display:grid;place-items:center;border-radius:50%;width:4.25rem;aspect-ratio:1;color:white;font-size:1.5rem}',
      },
    )
  if (n === 2)
    return choice(
      r,
      t('Negara', 'Country'),
      t(['Indonesia', 'Jepang', 'Prancis'], ['Indonesia', 'Japan', 'France']),
      (v, i) =>
        sample(
          '<div class="flag" aria-hidden="true">' +
            swatch(
              [
                'linear-gradient(#c92336 50%,white 50%)',
                'radial-gradient(circle,#b81638 26%,white 27%)',
                'linear-gradient(90deg,#143878 33%,white 33% 67%,#dd3035 67%)',
              ][i],
            ) +
            '</div>',
          v,
        ),
      { css: '.flag{width:6.4rem;justify-self:center}' },
    )
  if (n === 3)
    return choice(
      r,
      t('Pola permukaan', 'Surface pattern'),
      t(['Garis', 'Titik', 'Petak'], ['Stripes', 'Dots', 'Checkers']),
      (v, i) =>
        sample(
          swatch(
            [
              'repeating-linear-gradient(125deg,var(--accent) 0 5px,var(--line) 5px 12px)',
              'radial-gradient(var(--accent) 22%,var(--paper) 24%) 0 0/20px 20px',
              'repeating-conic-gradient(var(--accent) 0 25%,var(--paper) 0 50%) 0 0/32px 32px',
            ][i],
          ),
          v,
        ),
      { buttons: true },
    )
  if (n === 4)
    return choice(
      r,
      t('Bahan', 'Material'),
      t(['Kertas', 'Logam', 'Kayu'], ['Paper', 'Metal', 'Wood']),
      (v, i) =>
        sample(
          swatch(
            [
              'repeating-linear-gradient(0deg,var(--paper) 0 13px,var(--line) 13px 14px)',
              'linear-gradient(105deg,var(--muted),white 38%,var(--line) 58%,var(--muted))',
              'repeating-radial-gradient(ellipse at bottom,#b37649 0 12px,#d0a577 12px 16px,#b77a4e 16px 18px)',
            ][i],
          ),
          v,
        ),
      { buttons: true },
    )
  if (n === 5)
    return choice(
      r,
      t('Kursor', 'Cursor'),
      ['pointer', 'crosshair', 'grab'],
      (v, i) =>
        sample(
          '<svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true"><path stroke="var(--accent)" stroke-width="4" stroke-linejoin="round" fill="var(--paper)" d="' +
            [
              'M17 6v45l11-13 8 18 9-4-8-17h16Z',
              'M32 2v60M2 32h60M32 16a16 16 0 1 0 .1 0',
              'M18 49 7 31q1-6 8-1l5 6V16q4-7 8 0v13-19q4-6 8 0v19-16q4-6 8 0v18-12q4-5 8 0v20l-7 14v4H21v-5Z',
            ][i] +
            '"/></svg>',
          v,
        ),
      {
        css: '.sample svg{margin:auto}',
        change: 'views[index].style.cursor=field.value',
        task: t(
          'Pilih kursor lalu sorot bidang contoh.',
          'Choose a cursor, then hover over its sample.',
        ),
      },
    )
  if (n === 6)
    return choice(
      r,
      t('Susunan galeri', 'Gallery layout'),
      ['1 × 2', '2 × 2', '3 × 2'],
      (v, i) =>
        sample(
          '<div aria-hidden="true" class="layout" style="grid-template-columns:repeat(' +
            (i + 1) +
            ',1fr)">' +
            '<i></i>'.repeat((i + 1) * 2) +
            '</div>',
          v,
        ),
      {
        buttons: true,
        css: '.layout{display:grid;gap:.35rem}.layout i{display:block;border-radius:.4rem;height:1.65rem;background:var(--accent)}.layout i:nth-child(2n){opacity:.45}',
      },
    )
  if (n === 7)
    return choice(
      r,
      t('Huruf judul dan isi', 'Heading and body type'),
      ['Serif / Sans', 'Sans / Serif'],
      (v, i) =>
        sample(
          '<div class="pair" style="font-family:' +
            (i ? 'var(--display)' : 'ui-serif,serif') +
            '">' +
            t('Catatan pagi', 'Morning notes') +
            '</div><span style="font-family:' +
            (i ? 'ui-serif,serif' : 'var(--display)') +
            '">' +
            t('Cerita dari balik jendela.', 'Stories from the window.') +
            '</span>',
          v,
        ),
      { css: '.pair{font-size:1.7rem;font-weight:700;line-height:1.15}' },
    )
  return choice(
    r,
    t('Papan ketik', 'Keyboard layout'),
    ['QWERTY', 'AZERTY', 'Dvorak'],
    (v, i) =>
      sample(
        ['QWERTYUIOP|ASDFGHJKL', 'AZERTYUIOP|QSDFGHJKLM', "'" + ',.PYFGCRL|AOEUIDHTNS'][i]
          .split('|')
          .map((row) => scale([...row], i))
          .join(''),
        v,
      ),
    {
      css: '.sample .scale{flex-wrap:nowrap;gap:2px}.sample .scale span{padding:0;min-width:0;min-height:1.65rem;font-size:.76rem}',
    },
  )
}

function multi(r, items) {
  const { t, n } = r
  const parent = n === 0 || n === 8
  const title =
    n === 0
      ? t('Proyek UI', 'UI project')
      : n === 8
        ? t('Pilih semua', 'Select all')
        : n === 7
          ? t('Pilih maksimal 2', 'Choose up to 2')
          : t('Pilih berurutan', 'Choose in order')
  const names = parent ? [title, ...items] : items
  const content =
    '<div class="legend">' +
    esc(r.name) +
    '</div><section class="surface">' +
    (parent ? '' : '<strong>' + esc(title) + '</strong>') +
    '<div class="checks' +
    (parent ? ' parent' : '') +
    '">' +
    names
      .map(
        (v, i) =>
          '<label><input type="checkbox" value="' +
          esc(v) +
          '"' +
          (i === (parent ? 1 : 0) ? ' checked' : '') +
          '>' +
          esc(v) +
          '</label>',
      )
      .join('') +
    '</div><output></output></section>'
  const css = `.checks{display:flex;gap:.375rem;flex-wrap:wrap}.checks label{display:flex;align-items:center;justify-content:center;gap:.4rem;flex:1;font-size:.94rem;border-radius:9px;border:1px solid var(--line);padding:0 .5rem;min-height:44px;cursor:pointer}
  .checks label:has(:checked){background:var(--canvas);border-color:var(--accent)}
  .checks input[type=checkbox]{margin:0;width:1rem;height:1rem;min-height:1rem;flex:none}
  .parent label:first-child{flex:1 1 100%;justify-content:start;font-weight:700}
  output{padding:.65rem;background:var(--canvas);border-radius:var(--field);font-size:.92rem}`
  const script = `const boxes=[...document.querySelectorAll("input")]
const result=document.querySelector('output')
${
  parent
    ? `const all=boxes.shift()
all.onchange=()=>{boxes.forEach(b=>b.checked=all.checked);selection=boxes.filter(b=>b.checked);paint()}`
    : ''
}
let selection=boxes.filter(b=>b.checked)
function paint(){
  ${parent ? 'all.checked=selection.length===boxes.length;all.indeterminate=selection.length>0&&!all.checked' : ''}
  result.textContent=selection.length?selection.map((b,i)=>${n === 9 ? '(i+1)+". "+b.value' : 'b.value'}).join(" · "):${JSON.stringify(t('Tidak ada pilihan', 'Nothing selected'))}
}
for(const box of boxes)box.onchange=()=>{
  ${n === 7 ? 'if(box.checked&&selection.length>=2){box.checked=false;result.textContent=' + JSON.stringify(t('Hapus satu pilihan lebih dulu.', 'Remove one choice first.')) + ';return}' : ''}
  selection=box.checked?[...selection,box]:selection.filter(b=>b!==box)
  paint()
}
paint()`
  return {
    ...still(r, content, choiceBase + css),
    js: script,
    mode: 'interactive',
    trigger: 'input',
    task: parent
      ? t(
          'Bandingkan pilihan induk dengan tiap cabang.',
          'Compare the parent selection with its individual items.',
        )
      : t(
          'Pilih dan hapus item. Perhatikan urutannya.',
          'Select items, then clear one. Watch the order.',
        ),
  }
}

function collections(r) {
  const { n, t } = r
  if ([0, 7, 8, 9].includes(n))
    return multi(r, n === 0 ? ['Web', 'App'] : n === 9 ? ['A', 'B', 'C'] : ['HTML', 'CSS', 'JS'])
  if (n === 1) {
    const add = t('Tambah tag', 'Add tag')
    const html =
      '<div class="legend">' +
      esc(r.name) +
      '</div><section class="surface"><div class="scale"><span>UI</span><span>UX</span></div><label class="choice">' +
      add +
      '<input maxlength="16" type="text" value="Motion" autocomplete="off"></label><div class="actions"><button id="go">' +
      add +
      '</button><button id="reset">' +
      t('Atur ulang', 'Reset') +
      '</button></div><output>2 / 5</output></section>'
    return {
      ...still(
        r,
        html,
        choiceBase +
          '.surface{gap:.65rem}.scale{display:flex;gap:.4rem;flex-wrap:wrap}.scale span{flex:auto;min-width:0}.actions{display:flex;gap:.4rem;flex-wrap:wrap}.actions button{flex:auto;padding:.4rem .6rem;font-size:.92rem;min-height:44px}.surface{gap:.48rem}.scale{max-height:4.6rem;overflow:auto}',
      ),
      mode: 'interactive',
      trigger: 'input',
      task: t(
        'Tulis nama tag lalu tekan Enter. Nama ganda ditolak.',
        'Type a tag and press Enter. Duplicate names are rejected.',
      ),
      js: `const field=document.querySelector('input')
const tags=document.querySelector('.scale'),result=document.querySelector('output')
const values=['UI','UX']
function add(){
 const tag=field.value.trim()
 if(!tag||values.some(v=>v.toLowerCase()===tag.toLowerCase())){
  result.textContent=${JSON.stringify(t('Masukkan tag baru.', 'Enter a new tag.'))}
  field.focus()
  return
 }
 if(values.length===5){result.textContent=${JSON.stringify(t('Batas 5 tag tercapai.', 'Limit of 5 tags reached.'))};return}
 values.push(tag)
 const item=document.createElement('span')
 item.className="mark";item.textContent=tag;tags.append(item)
 result.textContent=values.length+' / 5'
 tags.scrollTop=tags.scrollHeight
 field.value=''
 field.focus()
}
document.querySelector('#go').onclick=add
document.querySelector('#reset').onclick=()=>{
 values.length=2
 while(tags.children.length>2) tags.lastElementChild.remove()
 field.value=field.defaultValue
 result.textContent='2 / 5'
 field.focus()
}
field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)add()}`,
    }
  }
  if (n === 2)
    return choice(
      r,
      t('Muat stasiun', 'Load stations'),
      ['Bandung', 'Bogor', 'Jakarta'],
      (v, i) =>
        sample(
          scale(
            [
              ['BD', 'KAC'],
              ['BOO', 'CLT'],
              ['GMR', 'PSE'],
            ][i],
            0,
          ),
          v + ' · ' + t('2 stasiun', '2 stations'),
        ),
      {
        simulation: true,
        setup: `const panel=document.querySelector('.views')
const pending=document.createElement('p')
pending.textContent=${JSON.stringify(t('Memuat stasiun…', 'Loading stations…'))}
pending.hidden=true
panel.append(pending)
let timer`,
        change: `if(timer!==undefined){
       clearTimeout(timer)
       views[index].hidden=true
       pending.hidden=false
       panel.setAttribute('aria-busy','true')
       timer=setTimeout(()=>{views[index].hidden=false;pending.hidden=true;panel.removeAttribute('aria-busy')},360)
     }else timer=0`,
        css: '.views{min-height:6.4rem}.views p{color:var(--accent);padding:1.2rem .4rem}',
      },
    )
  if (n === 3) {
    const groups = [t('Gambar', 'Images'), t('Video', 'Video')]
    const items = ['SVG', 'WebP', 'MP4', 'WebM']
    const data = choice(r, t('Format file', 'File type'), items, (v, i) =>
      sample(scale(items, i), groups[i < 2 ? 0 : 1] + ' / ' + v),
    )
    data.html = data.html
      .replace('<option>SVG', '<optgroup label="' + groups[0] + '"><option>SVG')
      .replace('<option>MP4', '</optgroup><optgroup label="' + groups[1] + '"><option>MP4')
      .replace('</select>', '</optgroup></select>')
    return data
  }
  if (n === 4)
    return choice(r, t('Ukuran teks', 'Type size'), ['16 px', '22 px', '30 px'], (v) =>
      sample(
        '<b style="line-height:1.1;font-size:' +
          parseInt(v) +
          'px">' +
          t('Laut pagi', 'Morning sea') +
          '</b>',
        v,
      ),
    )
  if (n === 5)
    return choice(
      r,
      t('Jenis berkas sumber', 'Source file type'),
      t(['Foto', 'Vektor'], ['Photo', 'Vector']),
      (_v, i) =>
        sample(
          '<div class="scale"><span class="mark">PNG</span><span class="' +
            (i ? 'mark' : 'unavailable') +
            '">' +
            (i ? 'SVG' : t('SVG · terkunci', 'SVG · locked')) +
            '</span></div>',
          i
            ? t('Vektor bisa diekspor ke kedua format.', 'Vectors support both formats.')
            : t('Foto hanya bisa diekspor ke PNG.', 'Photos can only be exported to PNG.'),
        ),
      {
        simulation: true,
        buttons: true,
        css: '.scale .unavailable{flex:2;border:1px dashed var(--muted);color:var(--muted)}',
      },
    )
  return choice(
    r,
    t('Saluran konfirmasi', 'Confirmation channel'),
    ['Email', 'SMS'],
    (v, i) =>
      sample(
        '<strong>' + (i ? '+62 •• 21' : 'ayu@example.org') + '</strong>',
        t('Hanya lewat ', 'Only via ') + v,
      ),
    { buttons: true, simulation: true },
  )
}

function imports(r) {
  const { t, n } = r
  const table = (rows, idx = 0) =>
    '<div class="records" aria-hidden="true">' +
    rows
      .map(
        (row, k) =>
          '<div' +
          (idx === k ? ' class="current"' : '') +
          '>' +
          row.map((v) => '<span>' + esc(v) + '</span>').join('') +
          '</div>',
      )
      .join('') +
    '</div>'
  const preview = (label, items, view) =>
    choice(r, label, items, view, {
      simulation: true,
      css: '.records{display:grid;gap:.22rem;font-size:.87rem}.records div{display:flex;gap:.5rem;padding:.26rem .4rem;background:var(--paper);border-radius:.35rem}.records span{flex:1}.records .current{background:var(--accent);color:white;font-weight:700}',
    })
  if (n === 0)
    return preview(t('Kolom judul', 'Title column'), ['id', 'title', 'date'], (v, i) =>
      sample(scale(['10', 'Atlas', '18 Jul'], i), v + ' = ' + ['10', 'Atlas', '18 Jul'][i]),
    )
  if (n === 1)
    return preview(t('Baris CSV', 'CSV row'), ['A;B;C', 'A:B:C', 'A/B/C'], (v, i) =>
      sample(
        table([v.split(v[1])]),
        t(
          ['Pemisah titik koma', 'Pemisah titik dua', 'Pemisah garis miring'],
          ['Semicolon delimiter', 'Colon delimiter', 'Slash delimiter'],
        )[i] +
          ' · ' +
          v[1],
      ),
    )
  if (n === 2)
    return preview(
      t('Pengodean “Café”', '“Café” encoding'),
      ['UTF-8', 'UTF-16LE', 'Windows-1252'],
      (_v, i) =>
        sample(
          scale(
            i === 1 ? ['43 00', '61 00', '66 00', 'E9 00'] : ['43', '61', '66', i ? 'E9' : 'C3 A9'],
            3,
          ),
          ['43 61 66 C3 A9', '43 00 61 00 66 00 E9 00', '43 61 66 E9'][i],
        ),
    )
  if (n === 3) {
    const source = [
      ['Atlas', '2026'],
      ['ID', t('Unit', 'Units')],
      ['A1', '120'],
    ]
    return preview(t('Baris kepala', 'Header row'), ['1', '2', '3'], (_v, i) =>
      sample(table(source, i), source[i].join(' · ')),
    )
  }
  if (n === 4)
    return preview(t('Nilai sumber', 'Source value'), ['42', 'Atlas', '2026-01-01'], (v, i) =>
      sample(scale(['Number', 'String', 'Date'], i), v + ' · ' + ['Number', 'String', 'Date'][i]),
    )
  if (n === 5)
    return preview(t('ID dari impor', 'Imported IDs'), ['A A B', 'A B C', 'A A A'], (v) => {
      const unique = [...new Set(v.split(' '))]
      return sample(scale(unique), unique.length + t(' ID unik', ' unique IDs'))
    })
  if (n === 6)
    return preview(t('Pratinjau CSV baris gagal', 'Error CSV preview'), ['01.csv', '02.csv'], (v, i) =>
      sample(
        table(
          i
            ? [
                [2, 'id'],
                [5, 'sku'],
              ]
            : [[4, 'date']],
        ),
        t('Isi ', 'Contents of ') + v + ' · ' + (i + 1) + t(' galat', i ? ' errors' : ' error'),
      ),
    )
  if (n === 7)
    return preview(t('Lembar kerja', 'Sheet'), ['Q1', 'Q2', 'Q3'], (v, i) =>
      sample(
        bars(
          [
            [18, 30, 59],
            [64, 53, 44],
            [72, 28, 68],
          ][i],
          () => true,
        ),
        v + ' · ' + ['Jan–Mar', 'Apr–Jun', 'Jul–Sep'][i],
      ),
    )
  return preview(
    t('Sudah ada Atlas.csv', 'Atlas.csv already exists'),
    t(['Lewati', 'Ganti', 'Gabungkan'], ['Skip', 'Replace', 'Merge']),
    (v, i) =>
      sample(
        scale(['01', '02', '03'], [[0, 1], [2], [0, 1, 2]][i]),
        v + ' · ' + [2, 1, 3][i] + t(' baris', ' rows'),
      ),
  )
}

function rules(r) {
  const { t, n } = r
  const binary = (label, items, view) => choice(r, label, items, view, { buttons: true })
  if (n === 0)
    return binary(t('Skor dibandingkan dengan 50', 'Compare score to 50'), ['>', '=', '<'], (v, i) =>
      sample(
        scale([30, 50, 80], 2 - i),
        t('Cocok', 'Match') + ' · ' + [80, 50, 30][i] + ' ' + v + ' 50',
      ),
    )
  if (n === 1)
    return binary(t('Gabungkan A dan B', 'Combine A and B'), ['AND', 'OR'], (v, i) =>
      sample(scale(['A', 'B', 'A+B'], i ? [0, 1, 2] : [2]), '(A ' + v + ' B) AND C'),
    )
  if (n === 2)
    return binary(t('Operasi', 'Operation'), ['+', '−', '×'], (v, i) =>
      sample(
        bars(
          [6, 2, [8, 4, 12][i]].map((x) => x * 8),
          (j) => j === 2,
        ),
        '6 ' + v + ' 2 = ' + [8, 4, 12][i],
      ),
    )
  if (n === 3)
    return choice(r, t('Jenis data', 'Field type'), ['String', 'Number', 'Date'], (v, i) =>
      sample(scale(['Aa', '123', 'DD/MM'], i), v + ' · ' + ['Atlas', 12, '2026-01-01'][i]),
    )
  if (n === 4)
    return binary(t('Nama properti', 'Property name'), ['theme', 'locale'], (v, i) =>
      sample(scale(['light', 'id'], i), v + ' = ' + ['light', 'id'][i]),
    )
  if (n === 5)
    return binary(t('Cabang objek', 'Object branch'), ['user', 'project'], (v, i) =>
      sample(
        '<code>{<br>&nbsp; "' + v + '": { "id": ' + (i + 1) + ' }<br>}</code>',
        v + '.id · ' + (i + 1),
      ),
    )
  if (n === 6)
    return binary(t('Ekspresi', 'Expression'), ['2 + 2', '3 × 8'], (v, i) =>
      sample(
        bars(Array(i ? 8 : 2).fill(i ? 90 : 60), () => true),
        v + ' = ' + (i ? 24 : 4),
      ),
    )
  return binary(t('Bahasa bawaan', 'Default locale'), ['ID', 'EN'], (v, i) =>
    sample(scale(['IDR', 'USD'], i), v + ' · ' + (i ? '$10' : 'Rp10.000')),
  )
}

export function formOptions(r) {
  if (r.g === 1) return dates(r)
  if (r.g === 4) return collections(r)
  if (r.g === 8) return imports(r)
  if (r.g === 9) return rules(r)
  if (r.g === 5) return visualChoices(r)
  if (r.g === 6) return questions(r)
}
