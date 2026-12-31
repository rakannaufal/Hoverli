import { repeat, still, slider, esc, toggle } from './kit.mjs'
import { editor } from './fields.mjs'
export function access(r) {
  const { type, g, n, t, name } = r
  const title = '<div class="legend">' + esc(name) + '</div>'
  const word = t('Cahaya di tepi danau', 'Light by the lake')
  const sentence = t(
    'Jalur ini melintasi hutan. Di ujungnya ada danau.',
    'The trail runs through the woods. A lake lies at the end.',
  )
  if (r.id === 'q331a') {
    const notes = t(
      ['Jalur hutan · 3 km', 'Tepi danau · 1 km'],
      ['Forest trail · 3 km', 'Lake shore · 1 km'],
    )
    const links = t(
      'Pilih <a href="#forest">jalur hutan</a> atau <a href="#lake">tepi danau</a>',
      'Choose the <a href="#forest">forest trail</a> or the <a href="#lake">lake shore</a>',
    )
    const view = toggle(
      r,
      title +
        `<div class="surface"><p>${links}</p><div class="notes">${notes.map((text, i) => `<span tabindex="-1" id="${i ? 'lake' : 'forest'}">${text}</span>`).join('')}</div></div>`,
      `p{margin:0 0 .7rem;line-height:1.7;font-weight:600;font-size:clamp(1rem,4vw,1.35rem)}
      a{color:var(--accent);text-decoration:underline;text-underline-offset:.15em}
      .active a{background:var(--accent);color:white;text-decoration-thickness:3px;border-radius:4px}
      .notes{display:flex;flex-wrap:wrap;gap:.5rem;font-size:.85rem}
      .notes span{border-inline-start:3px solid var(--line);padding:.15rem .55rem}
      .notes span:focus{background:var(--canvas);outline:2px solid var(--accent);outline-offset:1px}`,
      t('Pertegas tautan', 'Emphasize links'),
      t('Tampilan awal', 'Original style'),
    )
    return {
      ...view,
      task: t(
        'Pertegas kedua tautan, lalu pilih satu untuk membaca jaraknya.',
        'Emphasize both links, then open one to check the distance.',
      ),
      why: t(
        'Perbedaan ketebalan garis membantu mengenali tautan dalam paragraf.',
        'Thicker underlines help readers identify links in running text.',
      ),
      caution: t(
        'Pertahankan penanda fokus saat mengubah gaya tautan.',
        'Keep keyboard focus visible in both styles.',
      ),
      js:
        view.js +
        `
        for(const link of document.querySelectorAll("a")){
          link.addEventListener("click",event=>{
            event.preventDefault()
            document.getElementById(link.hash.slice(1)).focus()
          })
        }`,
    }
  }
  if (r.id === 'q338a') {
    const words = sentence.split(' ')
    return {
      ...slider(
        r,
        title +
          `<div class="surface"><p>${words.map((part) => '<span>' + esc(part) + '</span>').join(' ')}</p></div>`,
        `p{margin:0;font-size:clamp(1.025rem,4vw,1.58rem);line-height:1.75;font-weight:650}
        p span{border-radius:5px;padding-block:.08em}
        span[aria-current]{background:var(--accent);color:white;text-decoration:underline;text-underline-offset:.2em}`,
        `const words=[...document.querySelectorAll("p span")]
        function paint(p){
          const cursor=Math.round(p*(words.length-1))
          for(const [index,word] of words.entries()){
            if(index===cursor)word.setAttribute('aria-current','location')
            else word.removeAttribute('aria-current')
          }
          value.textContent=(cursor+1)+" / "+words.length
          control.setAttribute('aria-valuetext',value.textContent+" · "+words[cursor].textContent)
        }`,
        t('Kata aktif', 'Active word'),
        2,
        [],
        words.length - 1,
      ),
      simulation: true,
      task: t(
        'Gunakan panah untuk menelusuri kata demi kata tanpa suara.',
        'Use the arrow keys to follow one word at a time without audio.',
      ),
      why: t(
        'Satu penanda bergerak bersama posisi baca tanpa menggeser kalimat.',
        'A single highlight follows the reading position without shifting the sentence.',
      ),
      caution: t(
        'Saat memakai audio, ikuti penanda waktu rekaman.',
        'Use the actual recording timestamps when pairing with audio.',
      ),
      alt: t(
        'Tandai satu kalimat jika urutan per kata terlalu cepat.',
        'Highlight a sentence at a time for faster speech.',
      ),
    }
  }
  if (type === 'S') {
    const locale = t('id-ID', 'en-US')
    const day = new Date('2026-06-18T12:00:00Z')
    const value =
      g === 6
        ? [
            day.toLocaleDateString(locale, { dateStyle: 'long', timeZone: 'UTC' }),
            new Intl.ListFormat(locale).format(['Ayu', 'Nia', 'Rio']),
            ['Ørn', 'Äsa', 'Ana'].sort(new Intl.Collator(locale).compare).join(' · '),
            new Intl.NumberFormat(locale, { style: 'unit', unit: 'kilometer' }).format(1250.2),
            new Intl.NumberFormat(locale, { style: 'currency', currency: 'IDR' }).format(25000),
            day.toLocaleDateString(locale, { calendar: 'islamic', timeZone: 'UTC' }),
            t('Minggu', 'Sunday'),
            t('2 jam 15 menit', '2 hours 15 minutes'),
            'id-ID → id → en',
            'Ayu W. / W., Ayu',
          ][n]
        : t(
            [
              'Email · nama@example.org',
              'Alamat · isi kota dan kode pos',
              '* Nama wajib diisi',
              'Simpan tersedia setelah memilih tanggal',
              'Periksa nama dan jumlah sebelum lanjut',
            ],
            [
              'Email · name@example.org',
              'Address · enter city and postal code',
              '* Name is required',
              'Save is available after choosing a date',
              'Review your name and quantity before continuing',
            ],
          )[n]
    return still(
      r,
      title +
        '<div class="surface"><p class="note">' +
        t(...r.group) +
        '</p><strong class="lead">' +
        esc(value) +
        '</strong></div>',
    )
  }
  if (g === 8 && n === 5)
    return editor(r, word, 'v.length+" / 40"', { label: name, example: t('Senja', 'Dusk') })
  if (g === 0 || g === 1) {
    const css = [
      'outline-offset:4px',
      'outline-style:double',
      'outline-offset:2px',
      'outline-style:dashed',
      'outline-width:5px',
      'border-radius:40px',
      'box-shadow:0 0 0 6px #dbe4eb',
      'border-style:dotted',
      'font-size:1.4rem',
      'text-decoration:underline',
    ]
    const letters = g === 0 && n >= 5 ? 'QWERTYUIO' : '123456789'
    const art =
      title + '<div class="surface">' + repeat(9, (i) => '<span>' + letters[i] + '</span>') + '</div>'
    const visual =
      'div.surface{display:grid;gap:.6rem;grid-template-columns:repeat(3,1fr)}.surface span{border:1px solid var(--field-line);padding:.5rem .4rem;text-align:center;border-radius:10px}.surface .current{background:var(--second);color:var(--accent);font-weight:750;outline:2px solid var(--accent);' +
      css[n] +
      '}'
    const target =
      g === 1
        ? [
            'Math.floor(p*4)*2',
            'Math.round(8*p*p)',
            'p<.5?0:7',
            'Math.round(8*p)',
            'p<.5?1:4',
            'Math.round(2*p)+6',
            '2-Math.round(2*p)',
            'Math.floor(8*p)',
            'p>.8?8:0',
          ][n]
        : n === 1
          ? 'Math.floor(p*2.99)*3'
          : 'Math.round(8*p)'
    return {
      ...slider(
        r,
        art,
        visual + (n === 8 ? '@media(max-height:380px){.subject{gap:.6rem;margin-block:.5rem}}' : ''),
        `function paint(p){const next=${target};document.querySelectorAll('.surface span').forEach((el,i)=>el.classList.toggle('current',${g === 0 && n === 1 ? 'i>=next&&i<next+3' : 'i===next'}));value.textContent=${(g === 0 && [3, 4, 6, 7, 8].includes(n)) || (g === 1 && n === 0) ? '(100+Math.round(p*1200))+" ms"' : '"' + letters + '"[next]'}}`,
        t('Posisi', 'Position'),
      ),
      simulation: true,
    }
  }
  if (g === 7 && n === 1)
    return slider(
      r,
      title +
        '<section class="surface"><svg viewBox="0 0 320 140" role="img" aria-label="' +
        t('Teks hitam di atas abu-abu', 'Black text on grey') +
        '"><rect width="320" height="140" rx="12"/><text x="160" y="85" text-anchor="middle" fill="black" font-size="50">Aa</text></svg></section>',
      'section svg{width:100%}',
      `const background=document.querySelector("rect")
       function paint(p){
         const c=Math.round(255*p),s=c/255
         const luminance=s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4)
         background.setAttribute("fill","rgb("+c+","+c+","+c+")")
         value.textContent=((luminance+.05)/.05).toFixed(2)+" : 1"
       }`,
      t('Tingkat', 'Level'),
    )
  if ((g === 5 && [3, 4, 6, 9].includes(n)) || (g === 9 && [2, 3].includes(n))) {
    const caption = g === 5 ? word : 'Atlas'
    const style =
      g === 9
        ? n === 2
          ? 'transform:translateX(calc((var(--p) - .5)*70px))'
          : 'width:calc(62% + 32%*var(--p))'
        : n === 3
          ? 'background:rgb(169 215 252 / calc(.15 + .85*var(--p,.35)))'
          : n === 4
            ? 'font-size:calc(16px + 14px*var(--p))'
            : n === 6
              ? 'width:calc(50% + var(--p)*50%)'
              : 'transform:translateX(calc((var(--p) - .5)*60px))'
    return slider(
      r,
      title + '<section class="surface"><p>' + caption + '</p></section>',
      'section p{background:var(--second);border:1px solid var(--line);border-radius:var(--field);padding:1.2rem;color:var(--ink);margin:auto;width:72%;text-align:center;' +
        style +
        '}',
      `function paint(p){main.style.setProperty('--p',p);}`,
      t('Tingkat', 'Level'),
    )
  }
  const variants = {
    2: [
      'border-inline-start:5px solid',
      'cursor:crosshair;font-size:1.4em',
      null, // Link Emphasis uses working links.
      'border-bottom:2px solid',
      'background:var(--ink);color:var(--paper)',
      'background:var(--line)',
    ],
    3: [
      'background:var(--selected)',
      'font-style:italic',
      'font-weight:700',
      null, // Word Tracking uses the reading position.
      'letter-spacing:.12em',
      'font-size:1.34rem;line-height:1.8',
      'font-size:2rem',
      'font-family:serif',
    ],
    4: [
      'font-size:1.3rem',
      'border-left:4px solid',
      'font-style:italic',
      'background:var(--selected)',
      'border:2px dotted',
      'font-weight:700',
      'letter-spacing:.03em',
    ],
    5: [
      'font-weight:700',
      'font-style:italic',
      'transform:translateY(-18px)',
      '',
      '',
      'border-top:2px solid',
      '',
      'letter-spacing:.05em',
      'text-align:right',
    ],
    7: [
      'filter:grayscale(1)',
      '',
      'outline:2px solid',
      'font-weight:700',
      'outline:3px dashed var(--accent)',
      'border:2px solid',
      'font-family:monospace',
      'text-decoration:line-through',
    ],
    8: ['', '', '', '', '', '', 'background:var(--selected)'],
    9: [
      'border:2px dotted',
      'font-weight:700',
      '',
      '',
      'outline:3px solid var(--ink)',
      'background:var(--selected)',
      'font-size:1rem',
    ],
  }
  const result = {
    2: [
      '│ ' + word,
      '↖ ' + word,
      null,
      t('Perahu di tepi danau', 'Boat by the lake'),
      'Aa · #FFE363',
      word,
    ],
    3: [
      '▶ ' + sentence,
      t('Suara 2', 'Voice 2'),
      sentence.split('. ')[1],
      null,
      t('da-nau', 'wa-ter'),
      word,
      '△ ' + t('Gunung', 'Mountain'),
      t('da-nau', '/leɪk/'),
    ],
    4: [
      word,
      '2 / 3',
      t('Contoh · Bandung', 'Example · Bandung'),
      '2 min',
      '18 Jun · 09:00',
      t('Tepian · pinggir danau', 'Shore · edge of the lake'),
      '✓ 1   ✓ 2   ○ 3',
    ],
    5: ['Ayu · ' + word, t('[angin]', '[wind]'), word, '', '', 'Atlas.vtt · 00:08', '', word, '♪ →'],
    7: [
      word,
      '',
      '01   →   02   →   03',
      'H1 › H2 › H3',
      '44 × 44 px',
      'main › article',
      'alt · ' + word,
      '0 ms',
    ],
    8: ['', '', '', '', '', '', '2 / 3 · ' + t('Alamat', 'Address')],
    9: ['Ⅱ   10:15', '2 / 4', '', '', '#A34916', '✓ Aa · 24 px', 'Aa · 16 px'],
  }[g][n]
  const html =
    title +
    '<section class="surface"><p>' +
    sentence +
    '</p><output aria-live="polite"></output></section>'
  return {
    ...toggle(
      r,
      html,
      'p{padding:.5rem;color:var(--accent)}.active p{' + variants[g][n] + '}',
      t('Terapkan', 'Apply'),
      t('Pulihkan', 'Restore'),
      'document.querySelector("output").textContent=active?' + JSON.stringify(result) + ':""',
    ),
    simulation: true,
  }
}
