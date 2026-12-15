import { createHash } from 'node:crypto'
import { readdirSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import assert from 'node:assert/strict'
const run = promisify(execFile)
const dir = 'examples/clips/'
const sha = (data) => createHash('sha256').update(data).digest('hex')
// Locales may have byte-identical footage. Decode each distinct stream once.
const decoded = new Map()
async function decode(file) {
  const { stdout, stderr } = await run('ffmpeg', [
    '-v',
    'error',
    '-threads',
    '1',
    '-i',
    dir + file,
    '-f',
    'framemd5',
    '-',
  ])
  assert.equal(stderr, '', file)
  assert.match(stdout, /900x480/)
  assert.doesNotMatch(stdout, /audio/)
  const frames = stdout.split('\n').filter((line) => line.startsWith('0,'))
  const pixels = frames.map((line) => line.split(',').at(-1).trim())
  return { frames: frames.length, unique: new Set(pixels).size, sequence: sha(pixels.join('')) }
}
const files = () => readdirSync(dir).filter((file) => file.endsWith('.mp4'))
const checked = []
const recorded = new Map()
async function check(jobs) {
  while (jobs.length) {
    const file = jobs.pop()
    const bytes = readFileSync(dir + file)
    const hash = sha(bytes)
    if (!decoded.has(hash)) decoded.set(hash, decode(file))
    checked.push({ file, bytes: bytes.length, ...(await decoded.get(hash)) })
    recorded.set(file, hash)
    if (checked.length % 500 === 0) console.log(checked.length, 'clips checked')
  }
}
async function runBatch(jobs) {
  await Promise.all([check(jobs), check(jobs), check(jobs)])
}
await runBatch(files())
// Include new revisions recorded during a long scan. Reject changed or missing streams.
await runBatch(files().filter((file) => !recorded.has(file)))
const entries = JSON.parse(readFileSync('.generated/examples.json'))
const release = entries.flatMap(({ detail }) =>
  detail.implementations.map(({ revision }) => revision + '.mp4'),
)
for (const file of release) assert.ok(recorded.has(file), 'Missing active clip ' + file)
for (const [file, hash] of recorded) assert.equal(sha(readFileSync(dir + file)), hash, file)
mkdirSync('test-results', { recursive: true })
writeFileSync('test-results/clip-files.json', JSON.stringify(checked, null, 2))
const byFile = new Map(checked.map((item) => [item.file, item]))
for (const locale of ['id', 'en']) {
  const sequences = new Map()
  for (const { detail } of entries) {
    if (detail.locale !== locale) continue
    const file = detail.implementations[0].revision + '.mp4'
    const { sequence } = byFile.get(file)
    assert.ok(!sequences.has(sequence), [locale, detail.id, sequences.get(sequence)].join(' '))
    sequences.set(sequence, detail.id)
  }
  console.log(locale, sequences.size, 'distinct primary frame sequences')
}
writeFileSync(
  'test-results/current-clips.json',
  JSON.stringify(
    release.map((name) => byFile.get(name)),
    null,
    2,
  ),
)
const issues = checked.filter((r) => r.unique < 2 || r.frames !== 32 || r.bytes > 160 * 1024)
console.log({
  checked: checked.length,
  active: release.length,
  decoded: decoded.size,
  total: checked.reduce((n, r) => n + r.bytes, 0),
  peak: Math.max(...checked.map((r) => r.bytes)),
  issues,
})
assert.deepEqual(issues, [])
