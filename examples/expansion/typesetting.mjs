import { still } from './kit.mjs'

// Keep the page and type scale fixed so that only the convention changes.
const sheet = `
.page{display:grid;align-content:center;min-height:218px;gap:.65rem;padding:clamp(1rem,5vw,2rem);font-size:clamp(.91rem,4vw,1.05rem);line-height:1.55;overflow-wrap:normal}
.page>*{margin:0;min-width:0}
.page h2{font-size:clamp(1.45rem,6.4vw,2.1rem);line-height:1.12;letter-spacing:-.045em;overflow-wrap:normal}
.page b,.page strong,.page header{color:var(--accent)}
.page header{font-size:.9rem;font-weight:700}
.page .rule{border-block-end:1px solid var(--line);padding-bottom:.6em;display:flex;justify-content:space-between;gap:.6em}
@media(max-height:380px){.subject{gap:.6rem;margin-block:.6rem}.page{min-height:180px;padding:1rem;gap:.5rem}}
`

function editorial({ n, t }, title, body) {
  const head = '<h2>' + title + '</h2>'
  const story = '<p>' + body + '</p>'
  const shore = t('Tepian', 'Shore')
  const region = t('Catatan alam', 'Field notes')
  const deck = t('Mengikuti sisa cahaya di tepian air.', 'Following the last light along the shore.')
  const evening = t('Menjelang senja', 'At dusk')
  switch (n) {
    case 0:
      return [
        '<header>' + region + '</header>' + head + story,
        'header{text-transform:uppercase;letter-spacing:.15em}',
        t('Cari label rubrik tepat sebelum judul.', 'Find the section label above the headline.'),
      ]
    case 1:
      return [
        head + '<p class="deck">' + deck + '</p>' + story,
        '.deck{font-size:1.18em;line-height:1.32;color:var(--accent);font-weight:600}.deck+p{font-size:.91em}',
        t('Baca ringkasan singkat di bawah judul.', 'Read the short summary beneath the headline.'),
      ]
    case 2:
      return [
        '<header class="rule"><span>' + region + '</span><span>04 / 12</span></header>' + story,
        'header{letter-spacing:.055em}.page{gap:1.3rem}',
        t(
          'Lihat rubrik dan nomor halaman di atas isi.',
          'Look for the section and page number above the text.',
        ),
      ]
    case 3:
      return [
        '<strong>' + shore + '</strong>' + story,
        '.page{grid-template-columns:auto minmax(0,1fr);align-items:start;gap:clamp(.75rem,4vw,1.4rem);font-size:clamp(.9rem,3.9vw,1.05rem)}strong{border-right:2px solid var(--line);padding-right:.7em}',
        t('Perhatikan subjudul di margin kiri.', 'Find the subheading in the left margin.'),
      ]
    case 4:
      return [
        '<p><b>' + evening + '.</b> ' + body + '</p>',
        '.page p{font-size:1.08em}.page b{font-weight:800}',
        t('Baca subjudul dan isi pada baris yang sama.', 'Read the heading and body on the same line.'),
      ]
    case 5:
      return [
        '<h2>' + t('Danau<br>di kaki<br>bukit', 'Lake<br>below the<br>hills') + '</h2>',
        '.page{border-inline-start:8px solid var(--accent)}.page h2{font-size:clamp(2.35rem,12vw,3.8rem);line-height:1.02;letter-spacing:-.055em}.page h2::first-line{color:var(--accent)}',
        t(
          'Amati potongan judul. Tiap baris berakhir pada kata utuh.',
          'Each line ends on a whole word.',
        ),
      ]
    case 6:
      return [
        '<h2><span>' +
          t('Danau biru', 'Still water') +
          '</span><span>' +
          t('Kala senja', 'After dusk') +
          '</span></h2>',
        '.page h2{width:min(100%,5.65em);justify-self:center;font-size:clamp(1.9rem,10.5vw,3.5rem);font-weight:800}.page span{display:block;text-align:justify;text-align-last:justify;text-wrap:nowrap}.page span+span{color:var(--accent);border-top:2px solid var(--line);margin-top:.1em}',
        t('Bandingkan sisi kiri dan kanan kedua baris.', 'Compare both edges of the two lines.'),
      ]
    case 7:
      return [
        story,
        '.page p{margin-left:1.35em;border-inline-start:1px solid var(--line);padding-inline-start:.4em}.page p::first-letter{margin-left:-1.25em;font-size:1.35em;line-height:1;color:var(--accent);font-weight:800}',
        t(
          'Cari huruf pertama di luar batas kiri paragraf.',
          'Look for the initial outside the paragraph margin.',
        ),
      ]
    case 8:
      return [
        story,
        '.page p::first-letter{float:left;font:700 3.2em/.96 serif;background:var(--accent);color:var(--paper);padding:.08em .16em;margin:.06em .18em .06em 0;border:3px double var(--paper);border-radius:.14em}',
        t('Perhatikan inisial hias pada awal teks.', 'Look for the decorated initial at the beginning.'),
      ]
    case 9:
      return [
        head + '<p class="author">' + t('Oleh', 'By') + ' <b>Hoverli</b></p>' + story,
        '.author{padding-block-end:.72em;border-bottom:1px solid var(--line);font-size:.93em}.page b{font-weight:750}',
        t(
          'Temukan nama penulis tepat di bawah judul.',
          'Find the author’s name directly below the title.',
        ),
      ]
  }
}

function paragraph({ n, t }, body) {
  const region = t('Catatan alam', 'Field notes')
  const rows = t(['Danau', 'Hutan', 'Bukit'], ['Lake', 'Forest', 'Hills'])
  switch (n) {
    case 0:
    case 1:
      return [
        '<header>' + region + '</header><p>' + body + '</p>',
        '.page p{border-inline:1px solid var(--line);padding-inline:.55em;max-width:31ch;text-align:' +
          (n ? 'justify' : 'left') +
          '}',
        n
          ? t(
              'Perhatikan jarak antarkata pada setiap baris penuh.',
              'Compare word spacing on the full lines.',
            )
          : t('Amati tepi kanan yang tidak rata.', 'Follow the uneven line endings on the right.'),
      ]
    case 2:
      return [
        '<header>' +
          t('Daftar isi', 'Contents') +
          '</header>' +
          rows
            .map(
              (word, i) =>
                '<p><span>' +
                word +
                '</span><i aria-hidden="true"></i><b>' +
                [8, 21, 106][i] +
                '</b></p>',
            )
            .join(''),
        '.page p{display:flex;align-items:baseline;gap:.6em;font-size:1.15em}.page i{flex:1;border-bottom:2px dotted var(--accent)}',
        t(
          'Ikuti titik dari judul bab ke nomor halaman.',
          'Trace the dots from chapter titles to page numbers.',
        ),
      ]
    case 3: {
      const separator = t(',', '.')
      return [
        '<header>' +
          t('Jarak tempuh', 'Distance') +
          '</header>' +
          rows
            .map(
              (word, i) =>
                '<p><span>' +
                word +
                '</span><b>' +
                [8, 123, 97][i] +
                '</b><span class="decimal">' +
                separator +
                ['03', '1', '825'][i] +
                '</span><small>km</small></p>',
            )
            .join(''),
        '.page p{display:grid;grid-template-columns:1fr auto 2.65em 2em;font-size:1.08em;font-variant-numeric:tabular-nums;align-items:baseline}.decimal{border-left:1px solid var(--line);color:var(--accent);font-weight:700}',
        t(
          'Amati posisi koma meski jumlah digit berbeda.',
          'Compare the decimal points across numbers of different lengths.',
        ),
      ]
    }
    case 4:
      return [
        '<header>' +
          t('Rute pagi', 'Morning route') +
          '</header><pre>' +
          rows.map((word, i) => word + '\t' + ['07:00', '08:20', '10:15'][i]).join('\n') +
          '</pre>',
        'pre{tab-size:9;white-space:pre;font:600 clamp(1rem,5.5vw,1.65rem)/1.56 ui-monospace,monospace;letter-spacing:0}',
        t('Lihat jam yang sejajar setelah satu karakter tab.', 'Each time starts at the same tab stop.'),
      ]
    case 5: {
      const term = t('lumba‑lumba', 'well‑known')
      return [
        '<header>' +
          t('Di pesisir', 'On the coast') +
          '</header><p>' +
          t('Dari dermaga, dua ', 'From the pier, a ') +
          '<b>' +
          term +
          '</b> ' +
          t('tampak di dekat perahu.', 'landmark comes into view.') +
          '</p>',
        '.page p{width:min(100%,21ch);font-size:1.13em}.page b{background:var(--canvas);hyphens:none}',
        t(
          'Tanda hubung U+2011 menjaga kedua bagian kata tetap sebaris.',
          'The U+2011 hyphen keeps both parts of the word on one line.',
        ),
      ]
    }
    case 6:
      // Preformatted source prevents the HTML formatter inserting spaces around wbr.
      return [
        '<header>' +
          t('Nama berkas', 'File name') +
          '</header><pre>' +
          t(
            'Panorama<wbr>Danau<wbr>Menjelang<wbr>Senja.webp',
            'Panorama<wbr>Mountain<wbr>Lake<wbr>AtDusk.webp',
          ) +
          '</pre>',
        'pre{width:min(100%,17ch);font:700 clamp(1.03rem,5.5vw,1.5rem)/1.42 var(--display);white-space:normal;overflow-wrap:normal;word-break:keep-all;color:var(--accent);border-inline-end:2px solid var(--line);hyphens:none}',
        t(
          'Ubah lebar tampilan. Elemen wbr memberi pilihan tempat pindah baris.',
          'Resize the sample. The wbr elements offer optional line breaks.',
        ),
      ]
    case 7:
      return [
        '<p><i aria-hidden="true"></i>' + body + '</p>',
        '.page i{float:left;width:clamp(4.5rem,21vw,7.75rem);aspect-ratio:1;shape-outside:circle(50%);shape-margin:.65em;border-radius:50%;margin-right:.8em;background:radial-gradient(circle at 63% 30%,var(--second) 0 12%,transparent 12.5%),linear-gradient(160deg,var(--line) 49%,var(--accent) 49.5% 68%,var(--ink) 68.5%)}.page p{display:flow-root}',
        t('Ikuti teks yang mengalir di sisi lingkaran.', 'Follow the text wrapping around the circle.'),
      ]
    case 8:
      return [
        '<p>' + body + '</p>',
        '.page p::first-letter{float:left;font-weight:800;font-size:3.32em;line-height:.93;margin-right:.14em;color:var(--accent)}@supports (initial-letter:2){.page p::first-letter{float:none;font-size:inherit;initial-letter:2}}',
        t(
          'Bandingkan dasar inisial dan baris kedua.',
          'Compare the initial’s baseline with the second line.',
        ),
      ]
  }
}

function multilingual({ n, t }) {
  const ja = (text) => '<div lang="ja">' + text + '</div>'
  const common =
    '.page{justify-items:center;font-size:clamp(1.2rem,6.6vw,2rem);gap:1rem}.page [lang]{letter-spacing:normal}.page b{color:var(--accent)}'
  const [content, css, hint] = [
    [
      ja('令和<b>12</b>年'),
      '[lang=ja]{writing-mode:vertical-rl;line-height:1.25;text-orientation:upright}b{text-combine-upright:all}',
      t(
        'Dua angka terbaca mendatar dalam kolom vertikal.',
        'Read the two digits horizontally in the vertical column.',
      ),
    ],
    [
      ja(
        '<ruby>山<rt>' +
          t('gunung', 'mountain') +
          '</rt></ruby><ruby>川<rt>' +
          t('sungai', 'river') +
          '</rt></ruby>',
      ),
      '[lang=ja]{display:flex;gap:1.8em;font-size:1.55em}rt{color:var(--accent);font:600 .35em/1.4 var(--display)}',
      t('Baca arti di atas tiap aksara Jepang.', 'Read the meaning above each Japanese character.'),
    ],
    [
      ja('湖<b><span>山の</span><span>ふもと</span></b>の風'),
      '[lang=ja]{display:flex;align-items:center}.page b{display:inline-grid;gap:.15em;font-size:.54em;text-align:center;line-height:1.08;margin-inline:.45em;border-inline:1px solid var(--line);padding-inline:.55em}',
      t(
        'Catatan kecil mengisi dua baris di tengah kalimat.',
        'A two-line note sits inside the sentence.',
      ),
    ],
    [
      ja('春の静かな朝、湖に光が差す。'),
      '[lang=ja]{line-break:strict;word-break:normal;width:6.35em;font-size:.86em;line-height:1.6;border-inline-end:2px solid var(--line);padding-right:.25em}',
      t(
        'Tanda baca Jepang tetap bersama huruf sebelumnya.',
        'Japanese punctuation stays with the preceding character.',
      ),
    ],
    [
      ja('第12章のUI設計'),
      '[lang=ja]{text-autospace:normal;color:var(--accent)}',
      t(
        'Amati jarak antara aksara Jepang, angka, dan huruf Latin di peramban yang mendukung text-autospace.',
        'Compare the gaps around the Latin letters and numbers in a browser with text-autospace support.',
      ),
    ],
    [
      ja('山　川　海'),
      '[lang=ja]{padding-inline:1em;border-inline:2px solid var(--accent);font-size:1.25em}',
      t(
        'Di antara aksara terdapat satu spasi penuh U+3000.',
        'A full ideographic space (U+3000) separates each character.',
      ),
    ],
    [
      '<div lang="ar" dir="rtl">الفن العربي</div><div lang="ar" dir="rtl"><b>الفـــن العــربــي</b></div>',
      '[lang=ar]{font-size:1.37em;line-height:1.3}',
      t(
        'Perhatikan sambungan yang dipanjangkan pada baris kedua.',
        'Notice the longer letter joins in the second line.',
      ),
    ],
    [
      '<div lang="ar" dir="rtl">بحيرة <b>(جبال)</b></div><div lang="ar" dir="rtl">صورة <b>[12]</b></div>',
      '[lang=ar]{font-size:1.25em;line-height:1.4}',
      t(
        'Amati kurung dalam teks yang dibaca dari kanan ke kiri.',
        'Notice how brackets appear in right-to-left text.',
      ),
    ],
    [
      '<div class="glyphs"><div><span lang="ja">骨</span><small>ja</small></div><div><span lang="zh-Hans">骨</span><small>zh-Hans</small></div></div>',
      '.glyphs{display:flex;gap:1.4em}.glyphs div{display:grid;justify-items:center}.glyphs span{font:1.9em/1.3 serif}.glyphs small{font-size:.94rem;font-weight:650;color:var(--accent)}',
      t(
        'Bandingkan bentuk bagian atas. Hasil bergantung pada font lokal.',
        'Compare the upper strokes. The result depends on installed fonts.',
      ),
    ],
  ][n]
  return [content, common + css, hint]
}

export function typesetting(r, caption, title, body) {
  const [content, css, task] =
    r.g === 2 ? editorial(r, title, body) : r.g === 3 ? paragraph(r, body) : multilingual(r)
  return {
    ...still(r, caption + '<article class="surface page">' + content + '</article>', sheet + css),
    task,
  }
}
