// Site measurements are local artifacts. Editorial decisions are pinned to both locales.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { projectOptions } from '../src/lib/project-options.ts'
import { hasAlternative, recordAlternatives } from './project-alternatives.mjs'
const load = (path) => JSON.parse(readFileSync(path, 'utf8'))
const entries = new Map(load('.generated/examples.json').map((e) => [e.id, e]))
const sizes = new Map(load('.generated/sizes.json').map((s) => [s.key, s.total]))
const metrics = load('examples/project-measurements.json')
const tags = projectOptions((id) => id)
const decisions = load('examples/project-reviews.json')
const reviews = new Map(decisions.map(([id, ...r]) => [id, r]))
assert.equal(reviews.size, decisions.length, 'Duplicate project review')
const dest = 'examples/project-index.json'
const csv = [
  [
    'ID',
    'Pola',
    'Nama',
    'Teknologi',
    'Revisi ID',
    'Revisi EN',
    'Proyek',
    'Gerak',
    'Gaya',
    'Bita maksimum',
    'P90 ‰',
    'Puncak ‰',
    'Frame',
    'Rentang tonal',
    'Sinyal input',
    'Pengurangan gerak di sumber',
    'Tugas',
    'Alasan',
    'Batasan',
    'Alternatif',
    'Bukti',
    'Status',
    'Peninjau',
    'Rekomendasi',
    'Yang perlu diperiksa',
    'Demo ID',
    'Demo EN',
  ],
]
const index = {}
const coverage = load('examples/project-checks.json')
const verified = process.argv.includes('--record')
const alternatives = process.argv.includes('--alternatives')
assert.ok(!alternatives || verified, 'Use --alternatives with --record')
if (verified) {
  const controls = load('test-results/projects/inputs.json')
  const include = process.env.ONLY_EXAMPLES ? new RegExp(process.env.ONLY_EXAMPLES) : null
  const { passed, failures } = load(
    'test-results/projects/frames' + (include ? '-subset' : '') + '.json',
  )
  assert.equal(failures.length, 0, 'Resolve preview failures before recording evidence')
  const expected = metrics
    .filter(([id]) => reviews.has(id) && (!include || include.test(id)))
    .reduce((n, row) => n + row.length - 4, 0)
  assert.ok(expected)
  const batch = {}
  assert.equal(controls.length, 2 * expected)
  assert.equal(passed.length, 2 * expected)
  const inputs = new Set()
  const checked = new Set(passed.map((e) => [e.locale, e.id, e.engine, e.revision].join('/')))
  const clicks = new Set(
    passed
      .filter((e) => e.locale === 'en' && e.events.some((a) => a.event === 'click'))
      .map((e) => e.revision),
  )
  for (const [id, engine, rev, device, fit, works] of controls) {
    const idRev = entries
      .get('id-' + id)
      .detail.implementations.find((m) => m.engine === engine).revision
    const key = [id, engine, idRev, rev].join('/')
    const pass =
      checked.has('en/' + id + '/' + engine + '/' + rev) &&
      checked.has('id/' + id + '/' + engine + '/' + idRev)
    const current = entries.get('en-' + id).detail.implementations.find((m) => m.engine === engine)
    assert.ok(
      reviews.has(id) && (!include || include.test(id)) && pass && current?.revision === rev,
      'Stale or incomplete preview evidence: ' + key,
    )
    assert.ok(['keyboard', 'mobile'].includes(device) && !inputs.has(key + '/' + device), key)
    inputs.add(key + '/' + device)
    batch[key] ??= { both: pass, devices: clicks.has(rev) ? ['pointer'] : [] }
    if (fit && works) batch[key].devices.push(device)
  }
  assert.equal(Object.keys(batch).length, expected)
  if (alternatives) {
    recordAlternatives(batch, entries, load('test-results/projects/alternatives.json'))
  } else {
    for (const [key, proof] of Object.entries(batch)) {
      if (coverage[key]?.alternative) proof.alternative = coverage[key].alternative
    }
  }
  Object.assign(coverage, batch)
}
const seen = new Set()
const stats = { reviewed: 0, eligible: 0, corporate: 0 }
for (const [id, idVersion, enVersion, mode, ...implementations] of metrics) {
  const local = entries.get('id-' + id),
    en = entries.get('en-' + id)
  assert.equal(local.version, idVersion, id + ' outdated ID')
  assert.equal(en.version, enVersion, id + ' outdated EN')
  assert.equal(mode, en.detail.previewMode)
  assert.ok(!Object.hasOwn(index, id))
  assert.equal(implementations.length, en.detail.implementations.length)
  const d = local.detail
  const review = reviews.get(id)
  if (review) {
    assert.deepEqual(review.slice(0, 2), [idVersion, enVersion], id + ' needs visual review')
    assert.ok(review[2].length && review[2].every((v) => Object.hasOwn(tags.project, v)), id)
    assert.ok(
      review[3].every((v) => Object.hasOwn(tags.style, v)),
      id,
    )
    assert.ok(review[4] === '' || Object.hasOwn(tags.intensity, review[4]), id)
    stats.reviewed++
    if (review[2].includes('corporate')) stats.corporate++
  }
  index[id] = implementations.map(([engine, bytes, p90, peak, frames, flags, range]) => {
    const [idRev, enRev] = [local, en].map(
      (e) => e.detail.implementations.find((m) => m.engine === engine).revision,
    )
    const key = [id, engine, idRev, enRev].join('/')
    assert.ok(!seen.has(key))
    seen.add(key)
    assert.equal(
      bytes,
      Math.max(sizes.get('id/' + id + '/' + idRev), sizes.get('en/' + id + '/' + enRev)),
      key,
    )
    assert.ok(frames >= 2 && peak >= p90 && p90 >= 0 && peak <= 1000 && bytes > 0, key)
    const proof = coverage[key]
    const projects = review?.[2] ?? []
    const styles = review?.[3] ?? []
    const intensity =
      review?.[4] ||
      (mode === 'static' && peak <= 1
        ? 'static'
        : p90 >= 120 || peak >= 300
          ? 'expressive'
          : p90 >= 40 || peak >= 90
            ? 'moderate'
            : 'subtle')
    const equivalent = hasAlternative(proof, d.trigger)
    const device = []
    if (flags & 1 || equivalent) device.push('keyboard')
    if (flags & 2 || equivalent) device.push('mobile')
    if (['press', 'hover', 'drag', 'input', 'scroll'].includes(d.trigger)) device.push('pointer')
    const tested = proof?.devices ?? []
    const pending = [
      !review && 'Tinjau hierarki visual, tugas dan gaya',
      !proof?.both && 'Uji interaksi ID dan EN',
      !(flags & 4) && 'Konfirmasi alternatif minim gerak',
      !tested.length && 'Periksa kontrol utama atau catat jika tanpa kontrol',
      d.trigger === 'hover' && !equivalent && 'Konfirmasi alternatif tanpa hover',
      d.trigger === 'drag' && !equivalent && 'Konfirmasi alternatif tanpa seret',
    ].filter(Boolean)
    const eligible = pending.length === 0
    if (eligible) stats.eligible++
    csv.push([
      id,
      d.pattern,
      d.name,
      engine,
      idRev,
      enRev,
      projects.join(' / '),
      intensity,
      styles.join(' / '),
      bytes,
      p90,
      peak,
      frames,
      range,
      device.join(' / '),
      flags & 4 ? 'ada' : 'belum terdeteksi',
      d.where,
      d.why,
      d.caution,
      d.alt,
      [
        'Poster desktop + ponsel, klip EN 8 fps, sumber dan ukuran build',
        proof?.both ? 'Uji demo ID + EN' : '',
        tested.length ? 'Kontrol pertama EN: ' + tested.join(' / ') : '',
        equivalent ? 'Hasil tugas ID + EN dengan keyboard dan ketukan' : '',
      ]
        .filter(Boolean)
        .join(' · '),
      review ? 'Ditinjau visual' : 'Terukur, menunggu kurasi',
      review ? 'Codex · tinjauan poster' : 'Otomatis',
      eligible ? 'Memenuhi syarat awal' : 'Ditahan',
      pending.join(' · '),
      '/id/contoh/' + id,
      '/en/examples/' + id,
    ])
    return [
      engine,
      bytes,
      intensity,
      device,
      projects,
      styles,
      eligible ? 1 : 0,
      tested,
      eligible ? { id: [d.where, d.caution], en: [en.detail.where, en.detail.caution] } : null,
    ]
  })
}
assert.equal(entries.size, metrics.length * 2)
assert.equal(stats.reviewed, reviews.size)
const packed = JSON.stringify(index) + '\n'
assert.ok(gzipSync(packed).length <= 160 * 1024)
if (process.argv.includes('--check'))
  assert.equal(readFileSync(dest, 'utf8') === packed, true, 'Run npm run projects:audit')
else {
  if (verified) writeFileSync('examples/project-checks.json', JSON.stringify(coverage, null, 1) + '\n')
  writeFileSync(dest, packed)
  mkdirSync('outputs/hoverli', { recursive: true })
  const quote = (value) =>
    '"' +
    String(value)
      .replace(/^[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"'
  writeFileSync(
    'outputs/hoverli/audit-proyek.csv',
    '\ufeff' + csv.map((row) => row.map(quote).join(',')).join('\r\n') + '\r\n',
  )
}
console.log(
  metrics.length,
  'demos,',
  seen.size,
  'implementations,',
  stats,
  gzipSync(packed).length,
  'bytes gzip on demand',
)
