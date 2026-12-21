// Draft output only. Never change the released manifest or reuse a V7 clip for a new revision.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { unzipSync } from 'fflate'
import { examples as published, v7 as examples } from '../examples/index.mjs'
import { drafts, families } from '../examples/v8/series/index.mjs'
import { studyAliases } from '../examples/v8/aliases.mjs'
import { buildPackage, localize, sha, validate } from './manifest.mjs'
import { creditedFile, noticeDocument } from './credits.mjs'

const sample = process.argv.includes('--sample')
const output = sample ? 'test-results/color-sample' : 'outputs/galeri-v8'
const save = (name, bytes) => {
  const path = join(output, name)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, bytes)
}
const font = 'plus-jakarta-sans-latin.woff2'
const face = readFileSync('public/fonts/' + font)
const vendors = new Set()
const csv = [
  [
    'ID',
    'Pola',
    'Nama',
    'Skenario',
    'Scenario',
    'Mode',
    'Palet',
    'Kanvas',
    'Tinta',
    'Pemisah',
    'Aksi',
    'Panggung',
    'Sinyal',
    'Sekunder',
    'Implementasi',
    'Pratinjau ID',
    'Pratinjau EN',
  ],
]
const list = []
const revisions = []
const first = [
  'a10a',
  'c330a',
  'd31a',
  'h41a',
  'o318a',
  'd15a',
  'd39a',
  'c11a',
  'a01a',
  'd13a',
  'b01a',
  'c305a',
  'b118a',
  'd14a',
  'h342a',
  'c325a',
  'a47a',
  'n473a',
  'b42a',
  'n381a',
  'o05a',
  'a05a',
  'j05a',
  'c26a',
  'd20a',
  'd25a',
  'o365a',
  'b169a',
  'c65a',
  'n424a',
  'c75a',
]
validate(published)
assert.equal(drafts.filter((d) => d.pilot).length, 40)
const collection = [...drafts, ...examples]
assert.equal(new Set(collection.map((item) => item.id)).size, collection.length)
save('demo/OFL.txt', readFileSync('public/fonts/OFL.txt'))
save('demo/' + font, face)
save('demo/notices.txt', noticeDocument())
// Opaque file: frames cannot fetch fonts using CORS. The preview uses the same OFL bytes.
save(
  'demo/font.css',
  `@font-face{font-family:"Plus Jakarta Sans";font-weight:200 800;src:url(data:font/woff2;base64,${face.toString('base64')}) format("woff2")}`,
)
save('demo/aliases.js', 'window.studyAliases = ' + JSON.stringify(studyAliases))
for (const file of ['index.html', 'study.css', 'study.js', 'play.js'])
  copyFileSync('scripts/color-study/' + file, join(output, file))
copyFileSync('public/brand/hoverli.svg', join(output, 'hoverli.svg'))
const ordered = examples.toSorted(
  (a, b) => (first.indexOf(a.id) + 1 || 1000) - (first.indexOf(b.id) + 1 || 1000),
)
for (const item of [...drafts, ...ordered]) {
  if (sample && item.series && (item.subject || item.operation)) continue
  if (sample && !item.draftTerm && !first.includes(item.id)) continue
  const record = { key: item.id }
  for (const locale of ['id', 'en']) {
    const { summary: s, alternatives, t, colors: p } = localize(item, locale, 'v8')
    const engines = []
    for (const data of alternatives) {
      const { meta, contents, archive, source, vendors: files } = await buildPackage(s, data, t, locale)
      const { engine, revision } = meta
      const key = 'demo/' + locale + '/' + item.id + '/' + engine + '/'
      const zipped = unzipSync(archive)
      assert.deepEqual(Object.keys(zipped).sort(), Object.keys(contents).sort())
      for (const [file, bytes] of Object.entries(contents))
        assert.equal(sha(zipped[file]), sha(bytes), key + file)
      for (const file of files) {
        if (vendors.has(file)) continue
        save('demo/runtime/' + file, creditedFile(engine, file).bytes)
        vendors.add(file)
      }
      const html = source.files['index.html']
        .replaceAll('="node_modules/', '="../../../runtime/')
        .replace(
          '</head>',
          '<link rel="stylesheet" href="../../../font.css"><script defer src="../../../../play.js"></script></head>',
        )
      save(key + 'index.html', html)
      for (const [file, bytes] of Object.entries(contents)) {
        if (file === 'index.html' || file === font || !/(?:\.js|\.css|\.webp|\.avif|\.svg)$/.test(file))
          continue
        save(key + file, file === 'vendor.js' ? creditedFile(engine, file, bytes).bytes : bytes)
      }
      save(key + item.id + '.zip', archive)
      revisions.push({ id: item.id, locale, engine, revision, archive: meta.archiveHash })
      engines.push([engine, meta.label])
    }
    record[locale] = [s.title, s.instruction, s.where]
    if (item.draftTerm) {
      record.series = item.series
      record.section = item.section
      record.pilot = item.pilot
      record.cue = { P11: 'Label Tab Expand', P24: 'Polaroid Develop' }[item.pilot]
      record[locale].push(s.why, s.caution, s.alt)
    }
    if (locale === 'id') {
      Object.assign(record, { name: s.name, engines, palette: p.key, accent: p.accent })
    } else {
      assert.deepEqual(engines, record.engines)
      assert.equal(p.key, record.palette)
      csv.push([
        item.id,
        item.pattern,
        s.name,
        record.id[0],
        s.title,
        s.previewMode,
        p.key,
        p.canvas,
        p.ink,
        p.line,
        p.accent,
        p.stage,
        p.signal,
        p.second,
        engines.map(([, label]) => label).join(' / '),
        'index.html#id/' + item.id,
        'index.html#en/' + item.id,
      ])
    }
  }
  list.push(record)
  if (list.length % 500 === 0) console.log('Compiled', list.length)
}
// Keep both languages searchable offline. Reuse repeated instructions and notes.
const strings = new Map()
function intern(value) {
  if (!strings.has(value)) strings.set(value, strings.size)
  return strings.get(value)
}
for (const row of list)
  if (row.series) for (const lang of ['id', 'en']) row[lang] = row[lang].map(intern)
save(
  'demo/list.js',
  'const lessons = ' +
    JSON.stringify(list) +
    '\nwindow.studyFamilies=' +
    JSON.stringify(families) +
    '\n{const copy=' +
    JSON.stringify([...strings.keys()]) +
    ';for(const row of lessons)if(row.series)for(const lang of ["id","en"])row[lang]=row[lang].map(i=>copy[i])}\n',
)
save('revisions.json', JSON.stringify(revisions) + '\n')
save(
  'warna.csv',
  '\uFEFF' +
    csv
      .map((row) => row.map((cell) => '"' + String(cell).replaceAll('"', '""') + '"').join(','))
      .join('\r\n') +
    '\r\n',
)
console.log(output, list.length, 'scenarios', revisions.length, 'verified archives')
