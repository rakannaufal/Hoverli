// Offline review packs share no dependencies with the running site.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { zipSync, unzipSync, strToU8 } from 'fflate'
import { drafts, families } from '../examples/v8/series/index.mjs'
import { json, localize, sha } from './manifest.mjs'

const root = 'outputs/galeri-v8/'
const dir = root + 'paket/'
mkdirSync(dir, { recursive: true })
const rev = new Map(
  JSON.parse(readFileSync(root + 'revisions.json')).map((row) => [
    row.locale + '/' + row.id + '/' + row.engine,
    row,
  ]),
)
const index = [
  '# Hoverli V8 · Paket latihan lokal',
  '',
  '3.000 skenario dalam 14 paket, masing-masing berisi bahasa Indonesia dan Inggris. Setiap skenario memuat HTML, CSS, JavaScript, aset lokal, panduan dan ketentuan.',
  '',
  'Ekstrak satu paket, buka README.md dan pilih judul. Bisa juga membuka index.html di folder id atau en. Coba tanpa koneksi. Periksa LICENSE.txt dan OFL.txt sebelum menggunakan berkas di luar latihan lokal.',
  '',
  '| Kelompok | Skenario | Halaman ID + EN | Ukuran | Unduh |',
  '|---|---:|---:|---:|---|',
]
const stats = []
const group = Object.groupBy(drafts, (d) => d.series)
for (const [key, family] of Object.entries(families)) {
  const contents = {}
  const heading = family.split('|').join(' / ')
  const notes = [
    '# Hoverli · ' + heading,
    '',
    'Ekstrak semuanya, pilih judul atau buka index.html dari folder yang diinginkan. Baca README.md, LICENSE.txt dan OFL.txt di tiap demo untuk petunjuk dan batas latihan lokal.',
    '',
    'Extract the entire pack. Pick a title or open index.html in an example folder. Each example contains README.md, LICENSE.txt and OFL.txt for instructions and local practice terms.',
    '',
    '| ID | Pola / Pattern | Indonesia | English |',
    '|---|---|---|---|',
  ]
  const rows = group[key].toSorted((a, b) => a.section.localeCompare(b.section))
  for (const item of rows) {
    const row = [item.id, item.draftTerm.name]
    for (const locale of ['id', 'en']) {
      const {
        summary,
        alternatives: [{ engine }],
      } = localize(item, locale, 'v8')
      const path = locale + '/' + item.id + '/' + engine,
        ref = rev.get(path)
      const bytes = readFileSync(root + 'demo/' + path + '/' + item.id + '.zip')
      assert.equal(sha(bytes), ref.archive, path)
      const files = unzipSync(bytes)
      const hashes = Object.fromEntries(Object.entries(files).map(([name, data]) => [name, sha(data)]))
      assert.equal(sha(json(hashes)).slice(0, 12), ref.revision, path)
      const folder = locale + '/' + item.section + '/' + item.id + '/'
      for (const name of ['index.html', 'main.js', 'styles.css', 'LICENSE.txt', 'README.md', 'OFL.txt'])
        assert.ok(files[name], path)
      for (const [name, data] of Object.entries(files)) {
        assert.match(name, /^[\w-]+\.[a-zA-Z0-9]+$/)
        if (name === 'main.js' || name === 'styles.css')
          assert.equal(sha(readFileSync(root + 'demo/' + path + '/' + name)), hashes[name], path)
        contents[folder + name] = data
      }
      row.push('[' + summary.title + '](' + folder + 'index.html)')
    }
    notes.push('| ' + row.join(' | ') + ' |')
  }
  contents['README.md'] = strToU8(notes.join('\n') + '\n')
  const zip = zipSync(
    Object.fromEntries(
      Object.entries(contents).map(([name, data]) => [
        name,
        /\.(?:woff2|webp)$/.test(name) ? [data, { level: 0 }] : data,
      ]),
    ),
    { level: 4, mtime: new Date('2024-01-01T12:00:00') },
  )
  const check = unzipSync(zip)
  assert.deepEqual(Object.keys(check).sort(), Object.keys(contents).sort())
  for (const [name, bytes] of Object.entries(contents)) assert.equal(sha(check[name]), sha(bytes), name)
  const pages = Object.keys(contents).filter((name) => name.endsWith('/index.html')).length
  assert.equal(pages, rows.length * 2)
  const file = 'Hoverli-' + key + '.zip'
  writeFileSync(dir + file, zip)
  stats.push({ file, pages, bytes: zip.length, files: Object.keys(contents).length, sha256: sha(zip) })
  index.push(
    '| ' +
      key +
      ' · ' +
      family.split('|')[0] +
      ' | ' +
      rows.length +
      ' | ' +
      pages +
      ' | ' +
      (zip.length / 1048576).toFixed(1) +
      ' MiB | [ZIP](' +
      file +
      ') |',
  )
  console.log(file, pages, zip.length)
}
assert.equal(
  stats.reduce((n, s) => n + s.pages, 0),
  6000,
)
writeFileSync(dir + 'arsip.json', json(stats))
writeFileSync(dir + 'README.md', index.join('\n') + '\n')
