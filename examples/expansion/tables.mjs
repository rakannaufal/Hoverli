import { tableEdit } from './table-edits.mjs'
import { stage } from './motion.mjs'
import { esc, still } from './kit.mjs'
import { reports } from './reports.mjs'
export function tables(r) {
  const { g, n, name, t } = r
  if (g < 4) return tableEdit(r)
  if (g === 5 || g === 6 || g === 7) return reports(r)
  if (g === 9)
    return stage(
      r,
      [
        'row(80,i=>{const j=i*.16+a;dot(44+i*5,128+38*sin(j)+24*cos(3*j),4,i>72?light:blue)})',
        'row(6,i=>{rect(230,24+i*36,(i%2?-1:1)*(45+130*abs(sin(i+p))),25,i%2?blue:dim);label((19+p+i/9).toFixed(2),i%2?278:183,37+i*36,14)})',
        'row(36,i=>rect(26+i*12,124+48*cos(a+i*.4),9,82-48*cos(a+i*.4),i<10+18*p&&i>18*p?light:dim))',
        'line(58,165,412,165);row(6,i=>{dot(66+i*68,165,10,i/6<p?light:dim);if(i===floor(p*6))label("! 0"+(i+1),66+i*68,88,23)})',
        'line(42,Y,438,Y,4);row(60,i=>dot(53+6*i,215-i*3*p,4,i*p>29?light:dim))',
        'row(6,i=>tile(i*86+38-86*p,128,73,88))',
        'row(6,i=>{dot(54+74*i,Y,9);ring(54+74*i,Y,48*(p+i/6)%48,3,dim)})',
      ][n],
    )

  const head = '<div class="legend">' + esc(name) + '</div>'
  const style = `.surface{display:grid;gap:.8rem}
 table{border-spacing:0;width:100%;table-layout:fixed;font-variant-numeric:tabular-nums}
 td,th{padding:.6rem .4rem;line-height:1.35}
 th:first-child{width:37%}
 td:last-child,th:last-child{width:26%;text-align:right}
 tbody th{font-weight:650}
 .lead{display:flex;justify-content:space-between;align-items:center;gap:.6rem}
 .lead b{font-size:1.6rem;color:var(--accent)}
 .lead span{font-size:.98rem}
 .row-meter{display:block;height:.78rem;border-radius:.25rem;background:var(--line);overflow:hidden}
 .row-meter i{display:block;height:100%;background:var(--accent)}
 .row-meter .reference{background:var(--ink)}
 @media(max-width:28rem),(max-height:360px){.subject{gap:.55rem}.surface{padding:.85rem;gap:.58rem}table{font-size:.86rem}td,th{padding:.42rem .25rem}.lead span{font-size:.9rem}.lead b{font-size:1.25rem}}`
  const period = t('Bulan', 'Month'),
    group = t('Grup', 'Group'),
    channel = t('Kanal', 'Channel')
  const goals = t('Target', 'Target'),
    actual = t('Aktual', 'Actual')
  const metrics = [
    [
      t('Unduhan', 'Downloads'),
      '84%',
      t('Status', 'Status'),
      [
        [actual, 84],
        [goals, 100],
      ],
    ],
    [
      t('Perubahan', 'Change'),
      '+14 pp',
      t('Tahap', 'Step'),
      [
        [t('Awal', 'Start'), 70],
        [t('Naik', 'Gain'), 24],
        [t('Turun', 'Loss'), 10],
        [t('Akhir', 'End'), 84],
      ],
    ],
    [
      t('Target tercapai', 'Target reached'),
      '78%',
      goals,
      [
        [t('Selesai', 'Done'), 78],
        [t('Sisa', 'Left'), 22],
      ],
    ],
    [
      t('Selisih', 'Gap'),
      '18%',
      goals,
      [
        [actual, 82],
        [goals, 100],
      ],
    ],
    [
      t('Rerata 3 bulan', '3-month mean'),
      '80%',
      period,
      [
        ['Jan', 70],
        ['Feb', 84],
        ['Mar', 86],
      ],
    ],
    [
      t('Selisih tahunan', 'Annual change'),
      '+13 pp',
      t('Tahun', 'Year'),
      [
        ['2025', 72],
        ['2026', 85],
      ],
    ],
    [
      t('Total Januari–Maret', 'Jan–Mar total'),
      '74%',
      period,
      [
        ['Jan', 18],
        ['Feb', 42],
        ['Mar', 74],
      ],
    ],
    [
      t('Selisih acuan', 'Difference'),
      '+8 pp',
      group,
      [
        [t('Acuan', 'Baseline'), 64],
        ['Atlas', 72],
      ],
    ],
    [
      t('Selisih ramalan', 'Forecast gap'),
      '−6 pp',
      t('Jenis', 'Type'),
      [
        [t('Prediksi', 'Forecast'), 84],
        [actual, 78],
      ],
    ],
    [
      t('Kuartil atas', 'Top quartile'),
      '89%',
      group,
      [
        ['Q1', 24],
        ['Q2', 46],
        ['Q3', 62],
        ['Q4', 89],
      ],
    ],
  ]
  const audience = [
    [
      t('Kohort Januari', 'January cohort'),
      '38%',
      t('Hari', 'Day'),
      [
        ['D1', 85],
        ['D7', 62],
        ['D30', 38],
      ],
    ],
    [
      t('Konversi tertinggi', 'Top conversion'),
      'Web',
      channel,
      [
        ['Web', 74],
        ['App', 52],
        ['SEO', 21],
      ],
    ],
    [
      t('Penurunan terbesar', 'Largest drop'),
      '−38 pp',
      t('Tahap', 'Step'),
      [
        [t('Lihat', 'View'), 100],
        [t('Coba', 'Try'), 84],
        [t('Simpan', 'Save'), 46],
      ],
    ],
    [
      t('Jalur pembaca', 'Reader path'),
      '52%',
      t('Laman', 'Page'),
      [
        [t('Beranda', 'Home'), 100],
        [t('Galeri', 'Gallery'), 78],
        [t('Kode', 'Code'), 52],
      ],
    ],
    [
      t('Pemakaian fitur', 'Feature adoption'),
      'Pro',
      t('Fitur', 'Feature'),
      [
        [t('Simpan', 'Save'), 92],
        [t('Papan', 'Board'), 76],
        ['ZIP', 40],
      ],
    ],
    [
      t('Aktivitas per pekan', 'Weekly activity'),
      '2×',
      t('Sesi', 'Sessions'),
      [
        ['1×', 24],
        ['2×', 50],
        ['3×+', 26],
      ],
    ],
    [
      t('Durasi terbanyak', 'Most common duration'),
      '1–5 m',
      t('Menit', 'Minutes'),
      [
        ['< 1', 26],
        ['1–5', 56],
        ['> 5', 18],
      ],
    ],
    [
      t('Sumber terbesar', 'Largest source'),
      'SEO',
      channel,
      [
        [t('Langsung', 'Direct'), 25],
        ['SEO', 55],
        [t('Iklan', 'Ads'), 20],
      ],
    ],
    [
      t('Pengunjung kembali', 'Returning visitors'),
      '68%',
      t('Tipe', 'Type'),
      [
        [t('Baru', 'New'), 32],
        [t('Kembali', 'Returning'), 68],
      ],
    ],
    [
      t('Waktu ke demo pertama', 'Time to first demo'),
      '< 1 m',
      t('Menit', 'Minutes'),
      [
        ['< 1', 65],
        ['1–3', 26],
        ['> 3', 9],
      ],
    ],
  ]
  const [label, summary, key, rows] = (g === 4 ? metrics : audience)[n]
  const bar = (amount, i) =>
    '<span class="row-meter" aria-hidden="true"><i ' +
    (i === 0 && rows.length === 2 ? 'class="reference" ' : '') +
    'style="width:' +
    amount +
    '%"></i></span>'
  const table =
    '<table aria-label="' +
    esc(name) +
    '"><thead><tr><th scope="col">' +
    esc(key) +
    '</th><th scope="col">' +
    t('Skala', 'Scale') +
    '</th><th scope="col">%</th></tr></thead><tbody>' +
    rows
      .map(
        ([key, v], i) =>
          '<tr><th scope="row">' + esc(key) + '</th><td>' + bar(v, i) + '</td><td>' + v + '%</td></tr>',
      )
      .join('') +
    '</tbody></table>'
  return still(
    r,
    head +
      '<section class="surface"><div class="lead"><span>' +
      esc(label) +
      '</span><b>' +
      esc(summary) +
      '</b></div>' +
      table +
      '</section>',
    style,
  )
}
