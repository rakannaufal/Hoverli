// A short-lived browser per batch keeps GPU contexts and JS caches bounded.
// A restart checks existing revisions before capturing more frames.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { statfsSync } from 'node:fs'
import { v7 } from '../examples/index.mjs'
import { retired } from '../examples/selection.mjs'
import { interactions } from '../examples/interactions/index.mjs'
import { curated, variations } from '../examples/v8/release.mjs'

const scope = process.argv[2] || 'all'
assert.ok(['all', 'expansion', 'legacy', 'curated', 'variations', 'interactions'].includes(scope))
const env = { CLIP_WORKERS: '2', POSTER_WORKERS: '2', EXPANSION_WORKERS: '2', ...process.env }
const queue = []
if (scope === 'all' || scope === 'variations') {
  for (const key of new Set(variations.map((d) => d.series))) {
    assert.match(key, /^[RX]\d$/)
    queue.push(['scripts/expansion-media.mjs', '^' + key + '\\.', 'v8-' + key, '--variations'])
  }
}
if (scope === 'all' || scope === 'expansion') {
  const chapters = new Set(v7.filter((d) => d.chapter).map((d) => d.key.split('-')[0]))
  for (const key of chapters) {
    assert.match(key, /^H\d{2}$/)
    queue.push(['scripts/expansion-media.mjs', '^' + key + '-', 'v8-' + key])
  }
}
if (scope === 'all' || scope === 'legacy') {
  const ids = v7.filter((d) => !d.chapter && !retired[d.id]).map((d) => d.id)
  for (let i = 0; i < ids.length; i += 100)
    queue.push(['scripts/build-examples.mjs', '--media', ...ids.slice(i, i + 100)])
}
if (scope === 'all' || scope === 'curated')
  queue.push(['scripts/build-examples.mjs', '--media', ...curated.map((d) => d.id)])

if (scope === 'all' || scope === 'interactions')
  queue.push(['scripts/build-examples.mjs', '--media', ...interactions.map((d) => d.id)])

const failures = []
for (const [i, args] of queue.entries()) {
  const { bsize, bavail } = statfsSync('.')
  assert.ok(bsize * bavail > 768 * 1024 * 1024, 'Low disk space. Resume with npm run content:media.')
  const label = i + 1 + '/' + queue.length + ' ' + args[2]
  console.log(new Date().toISOString(), label)
  // Let the first group run on one worker on small machines. Subsequent
  // batches start with a clean browser and a bounded source cache.
  const batchEnv =
    i === 0 && scope === 'legacy' ? { ...env, POSTER_WORKERS: '1', CLIP_WORKERS: '1' } : env
  const child = spawnSync(process.execPath, args, { env: batchEnv, stdio: 'inherit' })
  if (child.error) throw child.error
  if (child.signal) throw Error('Interrupted ' + label + ': ' + child.signal)
  if (child.status) failures.push(label)
}
assert.deepEqual(failures, [], 'Unfinished media batches: ' + failures.join(', '))
console.log('Media capture complete:', scope)
