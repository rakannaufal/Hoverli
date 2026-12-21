import { choice, sample, bars } from './choice.mjs'
import { esc } from './kit.mjs'

// The same small data set drives the compact summaries and their detail views.
const counts = [64, 32]
const total = counts.reduce((sum, x) => sum + x, 0)
const percent = (x) => Math.round((x * 1000) / total) / 10 + '%'
const styles = `.sample{min-height:8.5rem;gap:.78rem}
.choices button{flex:1 0 auto;white-space:nowrap}
.sample output{font-weight:650}
.sample table{font-variant-numeric:tabular-nums;table-layout:fixed;background:var(--paper)}
.sample th,.sample td{padding:.48rem .36rem;font-size:.94rem;text-align:left}
.sample td:last-child,.sample th:last-child{text-align:right}
.sample th{font-weight:750}
.sample tr.strong td{color:var(--paper);background:var(--accent);font-weight:750}
.sample code{color:var(--ink);background:var(--paper);padding:.52rem;border-radius:.45rem;white-space:pre-wrap}
.sample .report{display:grid;gap:.5rem}
.sample .widget{position:relative;overflow:hidden;display:grid;gap:.45rem;min-width:0;background:var(--paper);padding:.75rem;border-radius:var(--field)}
.widget b{font-size:1.45rem;font-variant-numeric:tabular-nums}
.widget .pieces{height:2.4rem}
.widget strong{font-size:.9rem}
.widget .pieces i{background:var(--line)}
.widget .pieces i.mark{background:var(--accent)}
.two{grid-template-columns:repeat(2,minmax(0,1fr))}
.sheet-wrap{position:relative}
.stamp{position:absolute;inset:0;display:grid;place-items:center;transform:rotate(-10deg);pointer-events:none}
.stamp strong{padding:.35em .65em;border:2px solid var(--accent);background:var(--paper);color:var(--accent)}
.break{padding:.35em;border-block:2px dashed currentColor;text-align:center;font-size:.85rem;font-weight:700}
@media(max-width:28rem),(max-height:360px){
 .choices button{padding-inline:.3rem;font-size:.84rem}
 .subject{gap:.5rem}.surface{gap:.5rem;padding:.7rem}.sample{gap:.35rem;min-height:6rem}.sample th,.sample td{font-size:.85rem;line-height:1.22;padding:.22rem .25rem}.sample output{font-size:.86rem}.break{padding:.08em;border-width:1px;line-height:1.2}
 .sample .widget{padding:.55rem;gap:.3rem}.widget .pieces{height:1.85rem}.widget b{font-size:1.16rem}.choice select{min-height:44px}
}`
function grid(headers, rows, emphasis = -1) {
  return (
    '<table><thead><tr>' +
    headers.map((h) => '<th scope="col">' + esc(h) + '</th>').join('') +
    '</tr></thead><tbody>' +
    rows
      .map(
        (row, i) =>
          '<tr' +
          (i === emphasis ? ' class="strong"' : '') +
          '>' +
          row.map((v) => '<td>' + esc(v) + '</td>').join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table>'
  )
}
function widget(title, value, data, wide = false) {
  return (
    '<div class="widget"' +
    (wide ? ' style="grid-column:1/-1"' : '') +
    '><strong>' +
    esc(title) +
    '</strong><b>' +
    esc(value) +
    '</b>' +
    bars(data, (i) => data[i] === Math.max(...data)) +
    '</div>'
  )
}
function select(r, labels, view, options = {}) {
  return choice(r, r.name, labels, view, {
    buttons: labels.every((s) => s.length <= 10) && labels.length <= 3,
    simulation: true,
    css: styles,
    ...options,
  })
}
function dashboard(r) {
  const { t, n } = r
  const sessions = t('Sesi', 'Sessions'),
    saves = t('Simpan', 'Saves'),
    downloads = t('Unduhan', 'Downloads')
  const values = [
    [32, 52, 40, 68, 72],
    [26, 39, 58, 44, 84],
    [96, 54, 78, 59, 90],
  ]
  const main = widget(sessions, 512, values[0])
  const secondary = widget(downloads, total, values[1])
  const pair = (a, b) => '<div class="report two">' + a + b + '</div>'
  if (n === 0)
    return select(r, [sessions, downloads, saves], (title, i) =>
      sample(
        widget(title, [512, total, 47][i], values[i]),
        t('Pilih modul', 'Choose a widget') + ' · ' + (i + 1) + ' / 3',
      ),
    )
  if (n === 1)
    return select(r, [t('Separuh', 'Half'), t('Penuh', 'Full')], (_, i) =>
      sample(pair(widget(sessions, 512, values[0], !!i), ''), i ? '2 / 2' : '1 / 2'),
    )
  if (n === 2)
    return select(r, [t('Total', 'Total'), t('Per hari', 'Daily')], (_, i) =>
      sample(
        widget(downloads, i ? 32 : total, i ? [28, 40, 28] : [28, 68, 96]),
        i ? '28 + 40 + 28' : '28 · 68 · 96',
      ),
    )
  if (n === 3)
    return select(r, [t('Asli', 'Original'), t('Salin', 'Duplicate')], (_, i) =>
      sample(
        pair(main, i ? main : ''),
        i ? t('Konfigurasi sama · 2 modul', 'Same settings · 2 widgets') : t('Satu modul', 'One widget'),
      ),
    )
  if (n === 4)
    return select(r, ['7 ' + t('hari', 'days'), '30 ' + t('hari', 'days')], (label, i) =>
      sample(
        i
          ? pair(widget(sessions, '2 425', values[2]), widget(downloads, 394, [78, 57, 94, 85, 80]))
          : pair(main, secondary),
        t('Kedua laporan', 'Both reports') + ' · ' + label,
      ),
    )
  if (n === 5)
    return select(r, [t('Gabungan', 'Combined'), 'Web', 'App'], (label, i) =>
      sample(
        pair(widget(sessions, [512, 360, 152][i], values[i]), secondary),
        t('Filter sesi', 'Session filter') + ' · ' + label,
      ),
    )
  if (n === 6)
    return select(r, [t('Langsung', 'Live'), t('Tersimpan', 'Saved')], (label, i) =>
      sample(
        widget(sessions, i ? 486 : 512, i ? [32, 52, 40, 68] : values[0]),
        (i ? '10:00' : '10:15') + ' · ' + label,
      ),
    )
  if (n === 7)
    return select(r, [t('Panel', 'Dashboard'), t('Presentasi', 'Present')], (_, i) =>
      sample(
        i ? main : pair(main, secondary),
        i ? sessions + ' · 1 / 2' : t('Tampilkan panel utama', 'Show the main panel'),
      ),
    )
  if (n === 8)
    return select(r, [t('Ringkasan', 'Summary'), t('Rincian', 'Details')], (_, i) =>
      sample(
        i
          ? grid(
              [t('Kanal', 'Channel'), downloads],
              [
                ['Web', 64],
                ['App', 32],
              ],
            )
          : secondary,
        i ? '64 + 32 = 96' : t('Dua kanal', 'Two channels'),
      ),
    )
  return select(r, [t('Jumlah', 'Count'), t('Rasio', 'Rate')], (label, i) =>
    sample(
      widget(
        label,
        i ? ((100 * total) / 512).toFixed(2) + '%' : total,
        i ? [24, 48, 32, 55, 91] : values[1],
      ),
      i ? downloads + ' / ' + sessions : downloads,
    ),
  )
}

function report(r) {
  const { t, n } = r
  const month = t('Bulan', 'Month'),
    quantity = t('Jumlah', 'Count')
  const monthly = grid(
    [month, quantity],
    [
      ['Jan', 64],
      ['Feb', 32],
    ],
  )
  const packageLabel = t('Ringkasan', 'Summary')
  if (n === 0)
    return select(r, [packageLabel, t('Tambah data', 'Add data')], (_, i) =>
      sample(
        '<strong>' + quantity + ' · ' + total + '</strong>' + (i ? monthly : ''),
        i ? t('Dua bagian', 'Two sections') : t('Satu bagian', 'One section'),
      ),
    )
  if (n === 1)
    return select(r, ['Jan', 'Feb', t('Triwulan 1', 'Quarter 1')], (label, i) =>
      sample(
        i === 2 ? monthly : grid([month, quantity], [[label, counts[i]]]),
        'Σ ' + (counts[i] ?? total),
      ),
    )
  if (n === 2)
    return select(r, [t('Satu', 'One'), t('Dua', 'Two')], (_, i) =>
      sample(
        i
          ? grid([month, quantity], [['Jan', 64]]) +
              '<div class="break">' +
              t('Halaman 2', 'Page 2') +
              '</div>' +
              grid([month, quantity], [['Feb', 32]])
          : monthly,
        i ? '2 / 2' : '1 / 1',
      ),
    )
  if (n === 3)
    return select(
      r,
      [t('Harian', 'Daily'), t('Mingguan', 'Weekly'), t('Bulanan', 'Monthly')],
      (label, i) =>
        sample(
          grid([label, t('Berikutnya', 'Next')], [['09:00 UTC', ['19 Jun', '22 Jun', '1 Jul'][i]]]),
          t('Jadwal contoh, tanpa pengiriman', 'Sample only, no delivery'),
        ),
    )
  if (n === 4)
    return select(r, ['UI', 'QA', 'UI + QA'], (label, i) =>
      sample(
        grid(
          [t('Tim', 'Team'), t('Penerima', 'Recipient')],
          [
            ['UI', 'Ayu'],
            ['QA', 'Rio'],
          ].filter((_, j) => i === 2 || j === i),
        ),
        t('Draf', 'Draft') + ' · ' + label,
      ),
    )
  if (n === 5)
    return select(r, [t('Bersih', 'Plain'), t('Internal', 'Internal')], (label, i) =>
      sample(
        '<div class="sheet-wrap">' +
          monthly +
          (i ? '<div class="stamp"><strong>' + t('Rahasia', 'Confidential') + '</strong></div>' : '') +
          '</div>',
        label + ' · PDF',
      ),
    )
  if (n === 6)
    return select(r, ['v1', 'v2', t('Bandingkan', 'Compare')], (_, i) =>
      sample(
        i === 2
          ? grid(
              [month, 'v1', 'v2'],
              [
                ['Jan', 64, 64],
                ['Feb', 26, 32],
              ],
              1,
            )
          : grid(
              [month, quantity],
              [
                ['Jan', 64],
                ['Feb', i ? 32 : 26],
              ],
            ),
        i === 2 ? 'Feb · +6' : 'Σ ' + (i ? 96 : 90),
      ),
    )
  if (n === 7) {
    const rows = [
      [month, quantity],
      ['Jan', 64],
      ['Feb', 32],
    ]
    return select(
      r,
      [t('Koma', 'Comma'), t('Titik koma', 'Semicolon'), 'Tab'],
      (label, i) => {
        const csv = rows.map((row) => row.join([',', ';', '\t'][i])).join('\n')
        return sample('<pre><code>' + esc(csv) + '</code></pre>', 'CSV · UTF-8 · ' + label)
      },
      { css: styles + '.sample pre{margin:0;min-width:0}.sample code{display:block;tab-size:8}' },
    )
  }
  return select(r, ['Jan', 'Feb'], (month, i) =>
    sample(
      grid(
        [t('Transaksi', 'Transaction'), quantity],
        i
          ? [
              ['#204', 12],
              ['#205', 20],
            ]
          : [
              ['#202', 41],
              ['#203', 23],
            ],
      ),
      month + ' · ' + counts[i],
    ),
  )
}

function pivot(r) {
  const { t, n } = r
  const summary = t('Ringkasan', 'Summary')
  const team = t('Tim', 'Team'),
    value = t('Nilai', 'Value'),
    time = t('Bulan', 'Month')
  const rows = [
    ['UI', 64],
    ['QA', 32],
  ]
  const plain = grid([team, value], rows)
  if (n === 0)
    return select(
      r,
      [team, time],
      (label, i) =>
        sample(
          i
            ? grid(
                [time, value],
                [
                  ['Jan', 53],
                  ['Feb', 43],
                ],
              )
            : plain,
          t('Baris', 'Rows') + ' · ' + label,
        ),
      {
        task: t(
          'Seret Tim atau Bulan ke tabel, atau aktifkan tombolnya.',
          'Drag Team or Month to the table or activate its button.',
        ),
        setup: `buttons.forEach((button,index)=>{
   button.draggable=true
   button.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',String(index)))
  })
  const panel=document.querySelector('.views')
  panel.addEventListener('dragover',e=>e.preventDefault())
  panel.addEventListener('drop',e=>{
   e.preventDefault()
   const key=e.dataTransfer.getData('text/plain')
   if(key==='0'||key==='1')show(Number(key))
  })`,
      },
    )
  if (n === 1)
    return select(r, [value, t('Pajak', 'Tax')], (_, i) =>
      sample(
        i
          ? grid(
              [team, value, '12%'],
              rows.map(([label, num]) => [label, num, (num * 0.12).toFixed(2)]),
            )
          : plain,
        i ? t('Nilai × 0,12', 'Value × 0.12') : 'Σ ' + total,
      ),
    )
  if (n === 2)
    return select(r, [t('Jumlah', 'Sum'), t('Rerata', 'Mean')], (label, i) =>
      sample(plain, label + ' · ' + (i ? total / counts.length : total)),
    )
  if (n === 3)
    return select(r, ['10', '20', '50'], (label, i) => {
      const step = Number(label)
      const data = [12, 16, 28, 31, 42]
      const buckets = Array.from({ length: Math.floor(42 / step) + 1 }, (_, j) => [
        j * step + '–' + ((j + 1) * step - 1),
        data.filter((x) => Math.floor(x / step) === j).length,
      ]).filter((row) => row[1])
      return sample(
        grid([t('Rentang', 'Interval'), 'n'], buckets),
        i === 2 ? '12 · 16 · 28 · 31 · 42' : t('Ukuran grup', 'Bin size') + ' · ' + label,
      )
    })
  if (n === 4)
    return select(r, [t('Tahun', 'Year'), time, t('Hari', 'Day')], (label, i) =>
      sample(
        grid(
          [label, value],
          [
            [['2026', total]],
            [
              ['Jan', 64],
              ['Feb', 32],
            ],
            [
              ['01 Jan', 36],
              ['02 Jan', 28],
            ],
          ][i],
        ),
        i === 2 ? 'Jan 2026' : '2026',
      ),
    )
  if (n === 5)
    return select(r, [value, '%'], (_, i) =>
      sample(
        i
          ? grid(
              [team, '%'],
              rows.map(([label, x]) => [label, percent(x)]),
            )
          : plain,
        i ? 'Σ 100%' : 'Σ ' + total,
      ),
    )
  if (n === 6)
    return select(r, [t('Tim', 'Team'), t('Proyek', 'Projects')], (_, i) =>
      sample(
        i
          ? grid(
              [team, value],
              [
                ['UI · Atlas', 44],
                ['UI · Forma', 20],
                ['QA', 32],
              ],
            )
          : plain,
        i ? 'UI · 44 + 20' : 'UI · 64',
      ),
    )
  if (n === 7)
    return select(r, [t('Baris', 'Rows'), 'Σ ' + total], (_, i) =>
      sample(
        i ? grid([team, value], [...rows, ['Σ', total]], 2) : plain,
        i ? t('Total ditampilkan', 'Grand total shown') : t('Tanpa total', 'Grand total hidden'),
      ),
    )
  if (n === 8)
    return select(r, [summary, 'UI', 'QA'], (label, i) =>
      sample(
        i
          ? grid(
              [t('Berkas', 'File'), value],
              i === 1
                ? [
                    ['a.svg', 20],
                    ['b.svg', 44],
                  ]
                : [['c.svg', 32]],
            )
          : plain,
        i ? label + ' · ' + counts[i - 1] : summary,
      ),
    )
  return select(r, [team, time], (label, i) =>
    sample(
      i
        ? grid(
            [time, 'UI', 'QA'],
            [
              ['Jan', 42, 11],
              ['Feb', 22, 21],
            ],
          )
        : grid(
            [team, 'Jan', 'Feb'],
            [
              ['UI', 42, 22],
              ['QA', 11, 21],
            ],
          ),
      t('Kolom pertama', 'First column') + ' · ' + label,
    ),
  )
}
export function reports(r) {
  return r.g === 5 ? dashboard(r) : r.g === 6 ? report(r) : pivot(r)
}
