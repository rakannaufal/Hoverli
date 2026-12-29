// Offline evidence from shipped Hoverli assets only. Never accepts a visitor's media.
import { readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
import assert from 'node:assert/strict'

const run = promisify(execFile)
const load = (path) => JSON.parse(readFileSync(path, 'utf8'))
const entries = load('.generated/examples.json')
const sizes = new Map(load('.generated/sizes.json').map((row) => [row.key, row.total]))
const byKey = new Map(entries.map((e) => [e.id, e]))
const records = entries.filter((e) => e.detail.locale === 'en')
const dest = 'examples/project-measurements.json'
const cache = new Map()
mkdirSync('test-results/projects', { recursive: true })
const progress = 'test-results/projects/frames.jsonl'
try {
  for (const line of readFileSync(progress, 'utf8').trim().split('\n')) {
    const [digest, ...metrics] = JSON.parse(line)
    cache.set(digest, metrics)
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}
async function motion(path) {
  const digest = createHash('sha256').update(readFileSync(path)).digest('hex')
  if (cache.has(digest)) return cache.get(digest)
  const { stdout: bytes } = await run(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-threads',
      '1',
      '-i',
      path,
      '-an',
      '-filter_threads',
      '1',
      '-vf',
      'fps=8,scale=48:27',
      '-pix_fmt',
      'gray',
      '-f',
      'rawvideo',
      '-',
    ],
    { encoding: 'buffer', timeout: 20000 },
  )
  const frame = 48 * 27
  assert.ok(bytes.length >= frame * 2 && bytes.length % frame === 0, path)
  const ratios = []
  for (let i = frame; i < bytes.length; i += frame) {
    let changed = 0
    for (let j = i; j < i + frame; j++) if (Math.abs(bytes[j] - bytes[j - frame]) >= 18) changed++
    ratios.push(Math.round((changed * 1000) / frame))
  }
  ratios.sort((a, b) => b - a)
  const metrics = [ratios[Math.floor(ratios.length / 10)], ratios[0], ratios.length + 1]
  cache.set(digest, metrics)
  writeFileSync(progress, JSON.stringify([digest, ...metrics]) + '\n', { flag: 'a' })
  return metrics
}
async function measure(entry) {
  const { exampleId: id, detail } = entry
  const other = byKey.get('id-' + id)
  assert.ok(other && other.detail.pattern === detail.pattern)
  const samples = []
  for (const { engine, revision } of detail.implementations) {
    const alt = other.detail.implementations.find((m) => m.engine === engine)
    const base = 'public/library/en/' + id + '/' + revision + '/'
    const size = Math.max(
      sizes.get('en/' + id + '/' + revision),
      sizes.get('id/' + id + '/' + alt.revision),
    )
    assert.ok(size > 0)
    const files = load(base + 'source.json').files
    const html = files['index.html']
    const css = files['styles.css']
    const js = files['main.js'] || ''
    const native = /<(button|input|summary|select|textarea|a\s[^>]*href=)|tabindex="0"/i.test(html)
    // Self-contained interactions mount their native controls from a local template.
    const keys = native || /keydown|keyup|<(button|input|select|textarea)\b/i.test(js)
    const touch =
      detail.trigger !== 'hover' &&
      (detail.trigger !== 'drag' || /pointerdown|touchstart|type="range"/i.test(js + html))
    const reduce = /prefers-reduced-motion|reducedMotion|reduce-motion/i.test(js + css + html)
    const mobile = await sharp(base + 'poster-mobile.webp').metadata()
    const pixels = await sharp(base + 'poster.webp')
      .resize(48, 27)
      .greyscale()
      .raw()
      .toBuffer()
    const light = Array.from(pixels).sort((a, b) => a - b)
    const range = light.at(-14) - light[13]
    const glass = /backdrop-filter:\s*blur/.test(css)
    const clay = /inset[^;]*,\s*inset/.test(css) && /border-radius:\s*(?:[2-9]\dpx|[2-9]rem)/.test(css)
    const editorial = /font-family:[^;]*(?:Georgia|Times New Roman|,\s*serif\b)/i.test(css)
    const flags =
      Number(keys) +
      2 * Number(touch && mobile.width > 0) +
      4 * Number(reduce) +
      8 * Number(glass) +
      16 * Number(clay) +
      32 * Number(editorial)
    const [p90, peak, count] = await motion(base + 'preview.mp4')
    samples.push([engine, size, p90, peak, count, flags, range])
  }
  return [id, other.version, entry.version, detail.previewMode, ...samples]
}
let index = 0
const result = []
await Promise.all(
  [0, 1].map(async () => {
    while (index < records.length) {
      const slot = index++
      result[slot] = await measure(records[slot])
      if (slot % 250 === 0) console.log(slot, '/', records.length)
    }
  }),
)
assert.equal(new Set(result.map((r) => r[0])).size, records.length)
writeFileSync(dest + '.tmp', '[\n' + result.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n')
renameSync(dest + '.tmp', dest)
console.log(
  'Measured',
  result.length,
  'demos',
  result.reduce((n, r) => n + r.length - 4, 0),
  'implementations',
)
