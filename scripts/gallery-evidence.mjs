// Keep this report local. Refuse subsets, stale revisions and mismatched media.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { engines, PAGE_SIZE, routes } from '../src/lib/shared.ts'
import { cardViewport } from '../examples/engines.mjs'

const read = (path) => JSON.parse(readFileSync(path))
const hashFile = (path) => createHash('sha256').update(readFileSync(path)).digest('hex')
const result = (name) => read('test-results/' + name + '.json')
const sizes = read('.generated/sizes.json')
const catalog = read('.generated/examples.json')
const verified = result('release')
const archives = result('archives')
const frames = result('frames')
const library = result('library-chromium')
const playback = result('playback-chromium')
const byRevision = ({ locale, lang, id, revision }) => [locale ?? lang, id, revision].join('/')
function complete(rows, key, name) {
  const index = new Map(rows.map((r) => [key(r), r]))
  assert.equal(rows.length, sizes.length, 'Incomplete ' + name)
  assert.equal(index.size, sizes.length, 'Duplicate key in ' + name)
  return index
}
assert.equal(verified.packages, sizes.length)
assert.deepEqual(archives.failures, [])
assert.deepEqual(frames.failures, [])
assert.equal(library.engine, 'chromium')
assert.equal(playback.engine, 'chromium')
const records = new Map(catalog.map(({ detail }) => [detail.locale + '/' + detail.id, detail]))
const patterns = new Set(catalog.map(({ detail }) => detail.locale + '/' + detail.pattern))
assert.equal(records.size, verified.examples * 2, 'Incomplete scenario metadata')
assert.equal(patterns.size, verified.patterns * 2, 'Incomplete pattern metadata')
const unplayed = new Set(records.keys())
assert.equal(playback.cards.length, unplayed.size, 'Incomplete gallery pagination')
const searches = { ...engines, css: 'CSS', motion: 'Motion.js' }
const played = [
  [
    'Bahasa',
    'Halaman',
    'Pola',
    'ID',
    'Teknologi',
    'Revisi',
    'Skala video',
    'Lebar video',
    'Tinggi video',
    'Sumber',
  ],
]
const playbackRows = complete([...playback.cards, ...playback.variants], byRevision, 'playback')
for (const card of playbackRows.values()) {
  const { locale, page, pattern, id, engine, revision, scale, width, height } = card
  const key = locale + '/' + id
  const detail = records.get(locale + '/' + id)
  assert.equal(detail?.pattern, pattern, key)
  if (card.query) {
    assert.ok(searches[engine], key)
    assert.equal(card.query, id + ' ' + searches[engine], 'Wrong variant search ' + key)
    assert.equal(page, 1)
  } else {
    assert.ok(unplayed.delete(key), 'Duplicate card ' + key)
    assert.equal(detail.implementations[0].revision, revision, key)
    assert.equal(detail.implementations[0].engine, engine, key)
  }
  const crop = cardViewport(engine, id)
  assert.ok(Math.abs(scale - 900 / (crop?.width ?? 900)) < 0.01, key)
  assert.equal(width, 900, key)
  assert.equal(height, 480, key)
  assert.ok(Number.isInteger(page) && page > 0, key)
  played.push([
    locale,
    page,
    pattern,
    id,
    engine,
    revision,
    scale.toFixed(4),
    width,
    height,
    card.query || 'Galeri',
  ])
}
assert.equal(unplayed.size, 0, 'Missing card playback')
for (const lang of ['id', 'en']) {
  const cards = playback.cards.filter((card) => card.locale === lang)
  for (const [i, card] of cards.entries()) assert.equal(card.page, 1 + Math.floor(i / PAGE_SIZE))
}
const plan = complete(result('content-revisions'), (r) => r.key, 'plan')
for (const size of sizes) assert.deepEqual(size, plan.get(size.key), size.key)
const planned = complete(result('planned-clips'), (r) => r.file, 'planned clips')
const current = complete(result('current-clips'), (r) => r.file, 'current clips')
const zipped = complete(archives.reports, (r) => r.group, 'ZIP')
const embedded = complete(frames.passed, byRevision, 'preview')
const code = complete(library.examples, byRevision, 'code')
const scans = Map.groupBy(archives.access, (r) => r.group)
const seen = new Set()
const totals = { packages: 0, files: 0, controls: 0, actions: 0, events: 0, scans: 0 }
let codeBytes = 0
// The isolated player records control labels, never values typed by a visitor.
const actions = [['Bahasa', 'ID', 'Teknologi', 'Revisi', 'Urutan', 'Peristiwa', 'Elemen', 'Label']]
const csv = [
  [
    'Bahasa',
    'Pola',
    'Nama',
    'Skenario',
    'Teknologi',
    'Revisi',
    'Mode',
    'Poster desktop (B)',
    'Poster ponsel (B)',
    'Gambar kartu (B)',
    'Video (B)',
    'Bingkai',
    'Bingkai kartu berbeda',
    'ZIP (B)',
    'Berkas kode',
    'Kontrol',
    'Tindakan uji',
    'Peristiwa',
    'Pemeriksaan axe',
    'SHA-256 ZIP',
    'SHA-256 poster desktop',
    'SHA-256 poster ponsel',
    'SHA-256 gambar kartu',
    'SHA-256 video',
    'URL demo',
  ],
]
const origin = new URL(process.env.PUBLIC_SITE_URL || 'http://localhost:4321')
assert.ok(['http:', 'https:'].includes(origin.protocol) && !origin.username && !origin.password)
for (const { detail } of catalog) {
  const { locale, id, pattern, name, previewMode } = detail
  for (const impl of detail.implementations) {
    const { engine, revision, archiveHash } = impl
    const key = [locale, id, revision].join('/')
    assert.ok(!seen.has(key), key)
    seen.add(key)
    const file = revision + '.mp4'
    const folder = 'dist/client/library/' + key + '/'
    const clip = current.get(file)
    const packet = zipped.get(key)
    const frame = embedded.get(key)
    const files = code.get(key)
    const checks = scans.get(key)
    for (const row of [plan.get(key), packet, frame, files, playbackRows.get(key)])
      assert.equal(row?.engine, engine, key)
    assert.equal(frame.mode, previewMode, key)
    assert.equal(frame.title, detail.title, key)
    assert.equal(frame.trigger, detail.trigger, key)
    assert.ok(Number.isInteger(files.files) && files.files > 0, 'Missing source files ' + key)
    assert.ok(Number.isInteger(files.bytes) && files.bytes > 0, 'Missing source bytes ' + key)
    codeBytes += files.bytes
    assert.equal(packet.hash, archiveHash, key)
    assert.equal(hashFile(folder + id + '.zip'), archiveHash, key)
    assert.ok(clip && clip.frames === 32 && clip.unique > 1 && clip.cardUnique > 1, key)
    assert.equal(clip.bytes, statSync(folder + 'preview.mp4').size, key)
    assert.deepEqual(clip, planned.get(file), key)
    assert.equal(hashFile(folder + 'preview.mp4'), clip.hash, key)
    assert.deepEqual(
      [hashFile(folder + 'poster.webp'), hashFile(folder + 'poster-mobile.webp')],
      clip.posters,
      key,
    )
    const expectedStates = ['initial', 'reduced-after-input']
    if (engine === 'animatecss') expectedStates.push('finished')
    assert.deepEqual(checks?.map((r) => r.state).sort(), expectedStates.sort(), 'Scan states ' + key)
    assert.ok(
      checks.every((r) => !r.issues.length),
      key,
    )
    const images = ['poster', 'poster-mobile', 'card'].map(
      (file) => statSync(folder + file + '.webp').size,
    )
    assert.ok(
      images.every((size) => size > 0),
      key,
    )
    const zipBytes = statSync(folder + id + '.zip').size
    assert.equal(zipBytes, plan.get(key).zip, key)
    const url = new URL(
      routes(locale).detail(id, 'preview', impl === detail.implementations[0] ? '' : engine),
      origin,
    ).href
    assert.ok(Number.isInteger(frame.controls) && frame.controls >= 0, key)
    assert.ok(
      Number.isInteger(frame.actions) && frame.actions >= frame.controls,
      'Untried control ' + key,
    )
    assert.ok(frame.events.length >= frame.actions, 'Missing event ' + key)
    for (const [index, event] of frame.events.entries()) {
      assert.ok(['click', 'input', 'change', 'focusin'].includes(event.event), key)
      const element = event.id ? event.tag + '#' + event.id : event.tag
      actions.push([locale, id, engine, revision, index + 1, event.event, element, event.label])
    }
    csv.push([
      locale,
      pattern,
      name,
      id,
      impl.label,
      revision,
      previewMode,
      ...images,
      clip.bytes,
      clip.frames,
      clip.cardUnique,
      zipBytes,
      files.files,
      frame.controls,
      frame.actions,
      frame.events.length,
      checks.length,
      archiveHash,
      ...clip.posters,
      hashFile(folder + 'card.webp'),
      clip.hash,
      url,
    ])
    totals.packages++
    totals.files += files.files
    totals.controls += frame.controls
    totals.actions += frame.actions
    totals.events += frame.events.length
    totals.scans += checks.length
  }
}
assert.equal(totals.packages, sizes.length)
assert.equal(totals.scans, archives.access.length)
assert.equal(totals.files, library.files)
assert.equal(codeBytes, library.bytes, 'Source byte count')
assert.equal(totals.events, actions.length - 1)
function quote(value) {
  assert.ok(value !== undefined && value !== null && String(value).trim())
  const text = String(value)
  return '"' + (/^[\s=+@-]/.test(text) ? "'" : '') + text.replaceAll('"', '""') + '"'
}
const folder = 'outputs/galeri-gerak/'
mkdirSync(folder, { recursive: true })
for (const [name, rows] of [
  ['validasi', csv],
  ['pemutaran', played],
  ['aksi-demo', actions],
]) {
  writeFileSync(
    folder + name + '.csv',
    '\ufeff' + rows.map((row) => row.map(quote).join(',')).join('\r\n') + '\r\n',
  )
}
console.log(folder + 'pemutaran.csv', {
  cards: playback.cards.length,
  variants: playback.variants.length,
})
console.log(folder + 'validasi.csv', totals)
