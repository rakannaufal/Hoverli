// Triage only. Text, code and sampled traces cannot establish editorial uniqueness.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { drafts, families } from '../examples/v8/series/index.mjs'
import { v7 as examples } from '../examples/index.mjs'
import { v7Terms as items, localize, sha } from './manifest.mjs'

const dir = 'outputs/galeri-v8/'
const qa = JSON.parse(readFileSync('test-results/color-study/series/series.json'))
assert.deepEqual(qa.errors, [])
assert.deepEqual(
  qa.runs.map((r) => [r.locale, r.rows.length]),
  [
    ['id', 2960],
    ['en', 2960],
  ],
)
const evidence = new Map(
  qa.runs.flatMap((r) => r.rows.map((row) => [r.locale + '/' + row.id, row.source])),
)
const matches = new Map()
for (const { same } of qa.runs)
  for (const group of same)
    for (const id of group) {
      const other = matches.get(id) ?? new Set()
      for (const peer of group) if (peer !== id) other.add(peer)
      matches.set(id, other)
    }
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
const words = (text) =>
  new Set(
    normalize(text)
      .split(' ')
      .filter(
        (w) =>
          w.length > 1 &&
          !['with', 'the', 'dan', 'and', 'untuk', 'dari', 'ke', 'di', 'of', 'to', 'in'].includes(w),
      ),
  )
const byTerm = new Map()
for (const term of items)
  for (const name of [term.name, term.alias_id]) {
    if (!name) continue
    const token = normalize(name)
    if (!byTerm.has(token)) byTerm.set(token, new Set())
    byTerm.get(token).add(term.id)
  }
const rows = []
const postings = new Map()
const groups = {}
const sources = new Map()
for (const item of [...examples, ...drafts]) {
  const { summary: id, colors } = localize(item, 'id', 'v8')
  const {
    summary: en,
    alternatives: [impl],
  } = localize(item, 'en', 'v8')
  const signature = sha([impl.html.replace(/aria-label="[^"]*"/g, ''), impl.css, impl.js].join('\n'))
  if (!sources.has(signature)) sources.set(signature, [])
  sources.get(signature).push(item.id)
  const keywords = words([en.name, en.title, id.title, id.alias].join(' '))
  const n = rows.length
  for (const token of keywords) {
    if (!postings.has(token)) postings.set(token, [])
    postings.get(token).push(n)
  }
  const row = {
    key: item.id,
    item,
    id,
    en,
    engine: impl.engine,
    keywords,
    signature,
    palette: colors.key,
  }
  rows.push(row)
  if (!item.series) continue
  for (const locale of ['id', 'en']) assert.throws(() => localize(item, locale), /Study-only draft/)
  if (!item.pilot)
    for (const locale of ['id', 'en']) {
      const path = dir + 'demo/' + locale + '/' + item.id + '/' + impl.engine + '/'
      const read = (file) => readFileSync(path + file, 'utf8')
      const html = read('index.html').split('<body>')[1].split('</body>')[0]
      assert.equal(
        sha([html, read('styles.css'), read('main.js')].join('\n')),
        evidence.get(locale + '/' + item.id),
        'Rerun tests for ' + path,
      )
    }
  groups[item.series] ??= []
  groups[item.series].push(row)
}
assert.equal(rows.length, 8160)
const weight = new Map([...postings].map(([k, ids]) => [k, Math.log(1 + rows.length / ids.length)]))
for (const row of rows)
  row.norm = Math.sqrt([...row.keywords].reduce((v, s) => v + weight.get(s) ** 2, 0))
function nearest(row, series) {
  const scores = new Map()
  for (const word of row.keywords)
    for (const index of postings.get(word)) {
      const peer = rows[index]
      if (!!peer.item.series !== series || peer.key === row.key) continue
      scores.set(index, (scores.get(index) || 0) + weight.get(word) ** 2)
    }
  return [...scores]
    .map(([i, score]) => [rows[i], score / (row.norm * rows[i].norm)])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([r, n]) => r.key + ' ' + r.en.name + ' (' + n.toFixed(2) + ')')
    .join(' / ')
}
const headings = [
  'ID',
  'Kelompok',
  'Subkelompok',
  'Pola',
  'Skenario',
  'Scenario',
  'Pemicu',
  'Mode',
  'Palet',
  'Mesin',
  'Coba',
  'Penggunaan',
  'Use case',
  'Peringatan',
  'Alternatif',
  'Istilah identik',
  'Pembanding V7',
  'Pembanding V8',
  'Sumber sama',
  'Jejak mirip',
  'Status',
  'Buka ID',
  'Open EN',
]
const table = [headings],
  summary = [
    '# Tinjauan kandidat Hoverli V8',
    '',
    'Arsip sebelum kurasi. Di galeri studi, pilih kelompok atau ketik nomor subkelompok seperti X4.02. Lihat [usulan awal](kandidat-3000.csv), [keputusan akhir](seleksi.csv) dan [pilihan yang masuk Galeri](demo-pilihan.csv).',
    '',
    '| Kelompok | Kandidat | Prototipe | Seri lanjutan | Jejak mirip | Istilah sama |',
    '|---|---:|---:|---:|---:|---:|',
  ]
let sameCode = 0,
  sameName = 0
for (const [key, label] of Object.entries(families)) {
  const group = groups[key]
  let names = 0,
    signals = 0
  for (const row of group.toSorted((a, b) => a.item.section.localeCompare(b.item.section))) {
    const { key: id, item, id: d, en, signature, engine, palette } = row
    const peers = sources.get(signature).filter((k) => k !== id)
    const similar = matches.get(id)
    const terms = new Set(
      [en.name, en.title, d.title].flatMap((name) => [...(byTerm.get(normalize(name)) || [])]),
    )
    if (terms.size) names++
    if (similar) signals++
    if (peers.length) sameCode++
    table.push([
      id,
      key,
      item.section,
      en.name,
      d.title,
      en.title,
      item.trigger,
      item.mode,
      palette,
      engine,
      d.instruction,
      d.where,
      en.where,
      d.caution,
      d.alt,
      [...terms].join(' '),
      nearest(row, false),
      nearest(row, true),
      peers.join(' '),
      [...(similar || [])].join(' '),
      peers.length
        ? 'Periksa kode'
        : similar
          ? 'Bandingkan perilaku'
          : terms.size
            ? 'Cek istilah'
            : item.pilot
              ? 'Tinjau prototipe'
              : 'Tinjau skenario',
      'http://127.0.0.1:4358/#id/' + id,
      'http://127.0.0.1:4358/#en/' + id,
    ])
  }
  sameName += names
  const count = group.filter((r) => r.item.pilot).length
  summary.push(
    '| ' +
      key +
      ' · ' +
      label.split('|')[0] +
      ' | ' +
      [group.length, count, group.length - count, signals, names].join(' | ') +
      ' |',
  )
}
assert.equal(table.length, 3001)
for (const column of [4, 5]) assert.equal(new Set(table.slice(1).map((r) => r[column])).size, 3000)
const csv = table
  .map((row) =>
    row
      .map(
        (field) =>
          '"' +
          String(field ?? '')
            .replace(/^[=+@-]/, "'$&")
            .replaceAll('"', '""') +
          '"',
      )
      .join(','),
  )
  .join('\r\n')
writeFileSync(dir + 'kandidat-3000.csv', '\uFEFF' + csv + '\r\n')
summary.push(
  '',
  '## Urutan pemeriksaan',
  '',
  matches.size
    ? '1. Periksa ' +
        matches.size +
        ' kandidat seri dengan jejak yang sama. Kolom jejak memuat ID pasangannya. Bandingkan tugas dan hasil ketika arah dibalik.'
    : '1. Tidak ditemukan jejak yang persis sama dalam sampel keadaan seri. Tetap periksa kemiripan tugas dan hasil ketika arah dibalik. Gabungkan variasi yang hanya berbeda secara kosmetik.',
  '2. Tinjau ' +
    sameName +
    ' kandidat dengan padanan nama atau alias persis dalam 4.100 istilah. Gunakan istilah yang sama jika sesuai. Pemeriksaan karakter sumber HTML, CSS, dan JS bahasa Inggris mendeteksi ' +
    sameCode +
    ' kandidat dengan sumber sama setelah penghapusan nama aksesibel pada markup.',
  '3. Bandingkan hingga tiga tetangga dari V7 dan tiga dari V8. Urutan menggunakan kemiripan kosinus berbobot frekuensi kata pada nama, judul ID/EN dan alias. Angka dalam kurung mengukur kedekatan kata. Angka tersebut tidak menilai hasil interaksi. Bila tidak ada kata yang beririsan, kolom dibiarkan kosong.',
  '4. Tinjau semua kandidat termasuk yang tak ditandai. Catat pembeda, izin, hasil peramban dan keputusan editor sebelum membuat poster atau klip publik.',
  '',
  'Jejak dihitung untuk 2.960 skenario seri, menggunakan posisi dan atribut elemen, perubahan gaya, urutan, dan gambar mini Canvas pada sejumlah keadaan. Pengujian membandingkan jejak per bahasa. Panjang teks, kecerahan gambar dan pemilihan titik waktu dapat memengaruhi hasil. Ke-40 prototipe memiliki uji tugas terpisah. Perbandingan terhadap V7 terbatas pada nama, isi sumber dan metadata.',
  '',
  '[Bukti uji](verifikasi.md) · [Paket lokal](paket/README.md) · [Panduan](../../docs/galeri-v8.md)',
)
writeFileSync(dir + 'tinjauan.md', summary.join('\n') + '\n')
console.log({ drafts: table.length - 1, sameName, sameCode, matchingTraces: matches.size })
