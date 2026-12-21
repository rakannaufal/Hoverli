import { repeat, still } from './kit.mjs'

const paper = `
.proof{display:grid;gap:.75rem;align-items:stretch;min-height:208px}
.proof>*{min-width:0}
.proof h2,.proof p{margin:0}
.sheet{display:grid;grid-template-rows:auto 1fr auto;gap:1rem;padding:clamp(.88rem,4vw,1.3rem);font-size:clamp(.89rem,4.2vw,1.05rem);line-height:1.45}
.sheet h2{font-size:1.16em}
.sheet b,.sheet footer,.sheet small{color:var(--accent);font-weight:700}
.sheet footer{border-top:1px solid var(--line);padding-top:.5rem}
.sheet small{font-size:.88rem}
.spread{grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(.34rem,1.8vw,.75rem)}
.spread .sheet{padding:clamp(.5rem,2vw,1rem);font-size:clamp(.88rem,3.9vw,1.04rem)}
@media(max-height:380px){.subject{margin-block:.6rem;gap:.55rem}.proof{min-height:178px}.sheet{gap:.7rem}}
@media print{
 @page{margin:14mm}
 html,body{display:block;min-height:0;background:white}
 main.subject{display:block;width:auto;margin:0}
 .legend,.screen{display:none}
 .proof{display:block;min-height:0}
 .sheet{border:0;padding:0;border-radius:0;font-size:12pt}
 .sheet + .sheet{break-before:page}
}
`

function example({ n, t }, title, text) {
  const atlas = t('Atlas alam', 'Nature atlas')
  const shore = t('Tepian', 'Shore')
  const hills = t('Bukit', 'Hills')
  const first = t('Air danau mulai tenang.', 'The lake grows still.')
  const second = t('Bukit memantulkan cahaya.', 'The hills catch the light.')
  const single = (s) => '<article class="sheet surface">' + s + '</article>'
  const page = (heading, body, note) =>
    single('<h2>' + heading + '</h2><p>' + body + '</p><footer>' + note + '</footer>')
  switch (n) {
    case 0:
      return [
        page(title, text, '12'),
        '.sheet footer{font-size:1.35em;text-align:right}@media print{.sheet{min-height:85vh}}',
        t('Cari nomor halaman di tepi bawah lembar.', 'Find the page number on the outer edge.'),
      ]
    case 1:
      return [
        page(shore, first, atlas + ' · 12') + page(hills, second, atlas + ' · 13'),
        '@media print{.sheet{min-height:85vh}}',
        t(
          'Dua halaman berbeda memakai nama terbitan di posisi yang sama.',
          'Both pages carry the publication name in the same position.',
        ),
        'spread',
      ]
    case 2:
      return [
        page(shore, first, '12') + page(hills, second, '13'),
        '.spread .sheet:first-child{border-right:clamp(.6rem,3vw,1.6rem) solid var(--line)}.spread .sheet+article{border-left:clamp(.6rem,3vw,1.6rem) solid var(--line)}article+article footer{text-align:right}@media print{.spread .sheet:nth-child(n){border:0}.sheet:first-child{margin-right:14mm}.sheet+article{margin-left:14mm}}',
        t(
          'Bandingkan margin jilid di sisi dalam dan nomor di sisi luar.',
          'Compare the inner binding margins and outer page numbers.',
        ),
        'spread',
      ]
    case 3:
      return [
        single(
          '<small>' + t('Bab', 'Chapter') + ' 04</small><h2>' + title + '</h2><p>' + first + '</p>',
        ),
        '.sheet{grid-template-rows:auto auto auto;align-content:end;padding-top:3rem}.sheet h2{font-size:clamp(1.7rem,7.4vw,2.6rem);max-width:9em}.sheet small{justify-self:start;border-bottom:3px solid;padding-bottom:.2em}@media print{.sheet{break-before:right;padding-top:28mm}}',
        t(
          'Bab baru dimulai lebih rendah pada halaman kanan bila peramban mendukungnya.',
          'The chapter opens lower on a right-hand page where supported.',
        ),
      ]
    case 4:
      return [
        single(
          '<h2>' +
            title +
            '</h2><figure><img src="coast.webp" alt="' +
            t('Tepian danau', 'Lakeside') +
            '"><figcaption>' +
            first +
            '</figcaption></figure>',
        ),
        '.sheet{grid-template-rows:auto auto}figure{break-inside:avoid;margin:0}img{width:100%;height:112px;display:block;object-fit:cover;border-radius:8px}figcaption{margin-top:.45rem;color:var(--accent);font-size:.9rem}@media print{.sheet{display:block}figure{margin-top:8mm}img{height:48mm}}',
        t(
          'Gambar dan keterangannya dicetak sebagai satu blok.',
          'The image and its caption stay together on paper.',
        ),
        '',
        ['coast.webp'],
      ]
    case 5: {
      const records = t(
        ['Danau', 'Pantai', 'Padang', 'Hutan', 'Muara', 'Teluk'],
        ['Lake', 'Beach', 'Field', 'Forest', 'Estuary', 'Bay'],
      )
      const heading =
        '<thead><tr><th scope="col">' +
        t('Lokasi', 'Site') +
        '</th><th scope="col">' +
        t('Jarak', 'Dist.') +
        '</th></tr></thead>'
      const row = (i) =>
        '<tr><td>' + records[i % records.length] + '</td><td>' + (i + 1) + ' km</td></tr>'
      const table = (start, rows, extra) =>
        '<table aria-label="' +
        t('Rute', 'Route') +
        ' ' +
        (start + 1) +
        '">' +
        heading +
        '<tbody>' +
        repeat(rows, (i) => row(start + i)) +
        '</tbody>' +
        extra +
        '</table>'
      return [
        single(table(0, 3, '<tbody class="more">' + repeat(27, (i) => row(i + 3)) + '</tbody>')) +
          single(table(3, 3, '')),
        '.sheet{grid-template-rows:auto;align-content:center}th,td{padding:.5em .07em;font-size:clamp(.77rem,3.9vw,1rem)}th:last-child,td:last-child{text-align:right;white-space:nowrap}.more{display:none}@media print{.sheet{display:block}.sheet+article{display:none}.more{display:table-row-group}thead{display:table-header-group}tr{break-inside:avoid}th,td{padding:4mm;font-size:12pt}}',
        t(
          'Lihat judul di kedua halaman. Pada cetak, satu tabel panjang mengulang thead.',
          'Compare both headers. In print, one long table repeats its thead.',
        ),
        'spread',
      ]
    }
    case 6:
    case 7: {
      const bleed = n === 7
      return [
        '<div class="surface trim"><div class="print"><img src="ridge.webp" alt="' +
          t('Pegunungan saat senja', 'Mountains at dusk') +
          '"></div></div>',
        '.trim{display:grid;place-items:center;padding:1.5rem}.print{position:relative;width:86%;max-width:310px;height:148px;--bleed:' +
          (bleed ? '11px' : '0px') +
          '}.print img{display:block;position:absolute;inset:calc(-1 * var(--bleed));width:calc(100% + 2 * var(--bleed));height:calc(100% + 2 * var(--bleed));object-fit:cover}.print::before{content:"";position:absolute;inset:-17px;--marks:linear-gradient(var(--ink),var(--ink));background:var(--marks) left 17px top/1px 13px,var(--marks) right 17px top/1px 13px,var(--marks) left 17px bottom/1px 13px,var(--marks) right 17px bottom/1px 13px,var(--marks) top 17px left/13px 1px,var(--marks) bottom 17px left/13px 1px,var(--marks) top 17px right/13px 1px,var(--marks) bottom 17px right/13px 1px;background-repeat:no-repeat}' +
          (bleed
            ? '.print::after{content:"";position:absolute;inset:0;outline:2px dashed white;box-shadow:0 0 0 2px var(--ink)}@media print{.print{--bleed:3mm}.print::after{display:none}}'
            : '') +
          '@media print{.trim{border:0;print-color-adjust:exact}.print{width:82mm;height:49mm}}',
        bleed
          ? t(
              'Gambar melewati batas potong sejauh 3 mm saat dicetak.',
              'The image extends 3 mm beyond the trim line in print.',
            )
          : t(
              'Ikuti tanda pada keempat sudut untuk menemukan batas potong.',
              'Follow the marks in the four corners to find the trim area.',
            ),
        '',
        ['ridge.webp'],
      ]
    }
    case 8:
      return [
        single(
          '<h2>' +
            title +
            '</h2><p>' +
            first +
            '</p><p class="screen">' +
            t('Versi cetak', 'Print preview') +
            ' · <b>' +
            hills +
            '</b> (ridge.webp)</p><p class="on-paper"><a href="ridge.webp">' +
            hills +
            '</a></p>',
        ),
        '.screen{border-top:1px solid var(--line);padding-top:1em}.on-paper{display:none}@media print{.on-paper{display:block}a[href]::after{content:" (" attr(href) ")"}}',
        t(
          'Pratinjau menampilkan jalur gambar. Saat dicetak, CSS mengambil alamat dari href.',
          'The sample shows the image path. In print, CSS reads the address from href.',
        ),
        '',
        ['ridge.webp'],
      ]
    case 9:
      return [
        single(
          '<h2>' +
            title +
            '</h2><p>' +
            text +
            '</p><span class="screen">' +
            t('Layar · tanpa catatan kaki', 'On screen · no footnote') +
            '</span><footer>' +
            t('Hanya saat dicetak', 'Print only') +
            ' · Atlas 12</footer>',
        ),
        '.screen{color:var(--accent);font-size:.9em;font-weight:600}footer{display:none}@media print{footer{display:block}}',
        t(
          'Buka pratinjau cetak dari HTML dalam ZIP untuk melihat catatan Atlas 12.',
          'Print the HTML in the ZIP to reveal the Atlas 12 note.',
        ),
      ]
  }
}

export function pagedMedia(r, caption, title, body) {
  const [html, css, task, layout = '', assets = []] = example(r, title, body)
  return {
    ...still(
      r,
      caption + '<div class="proof' + (layout ? ' ' + layout : '') + '">' + html + '</div>',
      paper + css,
      assets,
    ),
    task,
  }
}
