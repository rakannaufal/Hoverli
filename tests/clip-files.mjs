import { createHash } from 'node:crypto'
import { readdirSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { cardViewport } from '../examples/engines.mjs'
import { published as examples } from '../examples/selection.mjs'
import { localize } from '../scripts/manifest.mjs'
const run = promisify(execFile)
const dir = 'examples/clips/'
const sha = (data) => createHash('sha256').update(data).digest('hex')
const workers = Number(process.env.MEDIA_CHECK_WORKERS || 3)
assert.ok(Number.isInteger(workers) && workers > 0 && workers <= 3)
const planned = process.argv.includes('--planned')
const activeOnly = planned || process.argv.includes('--active')
// Validate the next revision without changing the live manifest or refreshing any files.
function stagedEntries() {
  const rows = JSON.parse(readFileSync('test-results/content-revisions.json'))
  assert.ok(rows.length > 0)
  const groups = new Map()
  for (const { key, engine } of rows) {
    assert.match(key, /^(id|en)\/[a-t]\d{2,3}[a-z]\/[0-9a-f]{12}$/)
    const [locale, id, revision] = key.split('/')
    const name = locale + '/' + id
    if (!groups.has(name)) groups.set(name, { detail: { locale, id, implementations: [] } })
    groups.get(name).detail.implementations.push({ revision, engine })
  }
  assert.equal(
    groups.size,
    examples.length * 2,
    'Incomplete content plan. Run npm run content:check first.',
  )
  for (const item of examples) {
    for (const lang of ['id', 'en']) {
      const name = lang + '/' + item.id
      assert.deepEqual(
        groups.get(name)?.detail.implementations.map((impl) => impl.engine),
        localize(item, lang).alternatives.map((impl) => impl.engine || (impl.js ? 'js' : 'css')),
        name,
      )
    }
  }
  return [...groups.values()]
}
const subset = process.env.ONLY_EXAMPLES && new RegExp(process.env.ONLY_EXAMPLES)
if (subset) assert.ok(activeOnly, 'Select --active or --planned when testing specific demos')
const catalog = planned ? stagedEntries() : JSON.parse(readFileSync('.generated/examples.json'))
const entries = subset ? catalog.filter(({ detail }) => subset.test(detail.id)) : catalog
assert.ok(entries.length, 'No matching demos')
const release = entries.flatMap(({ detail }) =>
  detail.implementations.map(({ revision }) => revision + '.mp4'),
)
assert.equal(new Set(release).size, release.length)
const regions = new Map()
for (const { detail } of entries) {
  for (const { revision, engine } of detail.implementations) {
    const region = cardViewport(engine, detail.id)
    const area = region
      ? [region.width, region.height, region.left, region.top].join(':')
      : '900:480:0:0'
    regions.set(revision + '.mp4', area)
  }
}
async function inspectPosters(file) {
  const revision = file.slice(0, -4)
  const hashes = []
  for (const [suffix, width, height] of [
    ['', 900, 480],
    ['-mobile', 390, 330],
  ]) {
    const path = 'examples/posters/' + revision + suffix + '.webp'
    const bytes = readFileSync(path)
    assert.ok(bytes.length > 0 && bytes.length <= 32 * 1024, path)
    assert.ok(JSON.parse(readFileSync(path + '.json')).prompt.includes(revision), path)
    const image = sharp(bytes)
    const meta = await image.metadata()
    assert.deepEqual([meta.format, meta.width, meta.height], ['webp', width, height], path)
    // Decode the image as well as its header. Flat fields can signal a missing scene.
    const pixels = await image.resize(60, 36, { fit: 'fill' }).removeAlpha().raw().toBuffer()
    assert.ok(
      pixels.some((channel, i) => channel !== pixels[i % 3]),
      'Blank poster ' + path,
    )
    hashes.push(sha(bytes))
  }
  return hashes
}
// Locales may have byte-identical footage. Decode each distinct stream once.
const decoded = new Map()
async function decode(file) {
  const area = regions.get(file)
  // A change below the card crop (e.g. the caption or the scrubber alone)
  // does not make a usable hover preview. Inspect its actual visible region.
  const projections = area
    ? [
        '-filter_complex_threads',
        '1',
        '-filter_complex',
        '[0:v]split[full][panel];[panel]crop=' + area + ':exact=1,scale=270:144:flags=area[card]',
        '-map',
        '[full]',
        '-map',
        '[card]',
        '-map',
        '0:a?',
        '-threads',
        '1',
      ]
    : []
  const { stdout, stderr } = await run('ffmpeg', [
    '-v',
    'error',
    '-threads',
    '1',
    '-i',
    dir + file,
    ...projections,
    '-f',
    'framemd5',
    '-',
  ])
  assert.equal(stderr, '', file)
  assert.match(stdout, /900x480/)
  if (area) assert.match(stdout, /#tb 0: 1\/15\b/, file)
  assert.doesNotMatch(stdout, /audio/)
  const frames = stdout.split('\n').filter((line) => line.startsWith('0,'))
  const pixels = frames.map((line) => line.split(',').at(-1).trim())
  const stats = { frames: frames.length, unique: new Set(pixels).size, sequence: sha(pixels.join('')) }
  if (area) {
    assert.match(stdout, /#dimensions 1: 270x144/, file)
    const card = stdout
      .split('\n')
      .filter((line) => line.startsWith('1,'))
      .map((line) => line.split(',').at(-1).trim())
    assert.equal(card.length, 32, file)
    stats.cardUnique = new Set(card).size
    stats.cardSequence = sha(card.join(''))
  }
  return stats
}
const files = () => readdirSync(dir).filter((file) => file.endsWith('.mp4'))
const checked = []
const recorded = new Map()
async function check(jobs) {
  while (jobs.length) {
    const file = jobs.pop()
    const bytes = readFileSync(dir + file)
    const posters = regions.has(file) ? await inspectPosters(file) : undefined
    const hash = sha(bytes)
    const key = hash + ':' + (regions.get(file) ?? 'archive')
    if (!decoded.has(key)) decoded.set(key, decode(file))
    checked.push({ file, bytes: bytes.length, hash, posters, ...(await decoded.get(key)) })
    recorded.set(file, hash)
    if (checked.length % 500 === 0) console.log(checked.length, 'clips checked')
  }
}
async function runBatch(jobs) {
  await Promise.all(Array.from({ length: workers }, () => check(jobs)))
}
await runBatch(activeOnly ? [...release] : files())
// Include new revisions recorded during a long scan. Reject changed or missing streams.
if (!activeOnly) await runBatch(files().filter((file) => !recorded.has(file)))
for (const file of release) assert.ok(recorded.has(file), 'Missing active clip ' + file)
for (const [file, hash] of recorded) assert.equal(sha(readFileSync(dir + file)), hash, file)
mkdirSync('test-results', { recursive: true })
if (!activeOnly) writeFileSync('test-results/clip-files.json', JSON.stringify(checked, null, 2))
const byFile = new Map(checked.map((item) => [item.file, item]))
for (const locale of ['id', 'en']) {
  const sequences = new Map()
  const cards = new Map()
  for (const { detail } of entries) {
    if (detail.locale !== locale) continue
    const file = detail.implementations[0].revision + '.mp4'
    const { sequence, cardSequence } = byFile.get(file)
    assert.ok(!sequences.has(sequence), [locale, detail.id, sequences.get(sequence)].join(' '))
    sequences.set(sequence, detail.id)
    assert.ok(
      !cards.has(cardSequence),
      [locale, 'Same card video', detail.id, cards.get(cardSequence)].join(' '),
    )
    cards.set(cardSequence, detail.id)
  }
  console.log(locale, sequences.size, 'distinct primary frame sequences')
}
const issues = checked.filter(
  (r) => r.unique < 2 || r.cardUnique < 2 || r.frames !== 32 || r.bytes > 160 * 1024,
)
console.log({
  checked: checked.length,
  posters: release.length * 2,
  active: release.length,
  cardCrops: checked.filter((r) => r.cardUnique !== undefined).length,
  decoded: decoded.size,
  total: checked.reduce((n, r) => n + r.bytes, 0),
  peak: Math.max(...checked.map((r) => r.bytes)),
  issues,
})
assert.deepEqual(issues, [])
writeFileSync(
  'test-results/' + (planned ? 'planned' : 'current') + '-clips' + (subset ? '-subset' : '') + '.json',
  JSON.stringify(
    release.map((name) => byFile.get(name)),
    null,
    2,
  ),
)
