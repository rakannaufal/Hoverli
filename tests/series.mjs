// Check canonical outputs once per scenario. Locale translations and alternate
// engines are deliberately outside the uniqueness count.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { examples, v7 } from '../examples/index.mjs'
import { interactions } from '../examples/interactions/index.mjs'
import { published, retired, behaviorKey } from '../examples/selection.mjs'
import { curated, collection } from '../examples/v8/release.mjs'
import { localize } from '../scripts/manifest.mjs'
import { engines } from '../examples/engines.mjs'

const rows = JSON.parse(readFileSync('.generated/examples.json'))
const byLocale = new Map(rows.map(({ detail }) => [detail.locale + '-' + detail.id, detail]))
const original = new Set(['css', 'js', 'gsap', 'motion', 'animejs'])
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')
const seen = { id: new Map(), en: new Map(), code: new Map(), video: new Map(), poster: new Map() }
const problems = []
const engineTotals = {}
function check(field, value, id) {
  const map = seen[field]
  const prior = map.get(value)
  if (prior) problems.push({ field, prior, id })
  else map.set(value, id)
}
const representatives = new Map(published.map((item) => [behaviorKey(item), item.id]))
assert.equal(representatives.size, published.length)
assert.equal(examples.length, published.length + Object.keys(retired).length)
for (const item of examples)
  assert.equal(representatives.get(behaviorKey(item)), retired[item.id] ?? item.id, item.id)
// Different artwork and control chrome must never restore a duplicate.
for (const [target, aliases] of [
  ['a03b', 'a03c a03d a03e a03f a03g a03h a03i a03j a03k'],
  ['a32b', 'a32c a32d a32e a32f a32g a32h a32i a32j a32k a32l a32m'],
  ['a32n', 'a32o a32p a32q a32r a32s a32t a32u a32v a32w'],
  ['c641a', 'c665a'],
  ['m664a', 'm671a'],
  ['f710a', 'f717a'],
  ['p642a', 'p684a'],
]) {
  for (const alias of aliases.split(' ')) assert.equal(retired[alias], target, alias)
}
for (const id of ['a03a', 'a03b', 'a32a', 'a32b', 'a32n', 't666a', 't686a']) {
  assert.ok(byLocale.has('id-' + id) && byLocale.has('en-' + id), id)
}
for (const item of published) {
  const { id } = item
  for (const lang of ['id', 'en']) {
    const entry = byLocale.get(lang + '-' + id)
    assert.ok(entry, id + ' ' + lang)
    assert.equal(entry.title, localize(item, lang).summary.title)
    check(lang, entry.title, id)
  }
  const { engine, revision } = byLocale.get('id-' + id).implementations[0]
  const { html, js, css, assets } = localize(item, 'id').alternatives[0]
  // These files contain 24 vertically stacked frames. Still scenes need coast.webp.
  if (assets?.some((file) => ['shore.webp', 'crossing.webp'].includes(file))) {
    if (engine === 'canvas') {
      assert.deepEqual(assets, ['shore.webp'])
      assert.match(html, /<canvas\b/)
      assert.match(js, /ctx\.drawImage\(first,0,152\*n,360,152,x,y,w,h\)/, id)
      assert.doesNotMatch(html + css, /shore\.webp/, id)
    } else assert.match(css, /2400%/, 'A filmstrip cannot be displayed as a single photo: ' + id)
  }
  const folder = 'public/library/id/' + id + '/' + revision + '/'
  engineTotals[engine] = (engineTotals[engine] || 0) + 1
  check('code', sha([html.replace(/aria-label="[^"]*"/g, ''), js, css].join('\n')), id)
  check('video', sha(readFileSync('examples/clips/' + revision + '.mp4')), id)
  // Shared stills are valid for different transitions. Count, but never use
  // a changed still or changed labels as evidence of a new interaction.
  const poster = sha(readFileSync(folder + 'card.webp'))
  if (!seen.poster.has(poster)) seen.poster.set(poster, [])
  seen.poster.get(poster).push(id)
}
assert.deepEqual(Object.keys(engineTotals).sort(), Object.keys(engines).sort())
const legacy = v7.filter((item) => !item.chapter)
const liveLegacy = legacy.filter((item) => !retired[item.id])
const baseline = liveLegacy.filter((item) =>
  original.has(byLocale.get('id-' + item.id).implementations[0].engine),
).length
assert.equal(baseline, 358)
assert.equal(legacy.length, 3060)
assert.equal(v7.length - legacy.length, 2100)
assert.equal(curated.length, 36)
assert.equal(collection.length, 3000)
assert.equal(interactions.length, 25 + 141 + 40 + 120)
assert.equal(examples.length, v7.length + collection.length + interactions.length)
for (const { id } of interactions) {
  assert.ok(byLocale.has('id-' + id) && byLocale.has('en-' + id), id)
  assert.equal(retired[id], undefined, id)
}
const report = {
  baseline,
  added: liveLegacy.length - baseline,
  expansion: v7.length - legacy.length,
  interactions: interactions.length,
  curated: curated.length,
  additionalScenarios: collection.filter((i) => !retired[i.id]).length - curated.length,
  retired: Object.keys(retired).length,
  total: published.length,
  engineTotals,
  problems,
  sharedPosters: Array.from(seen.poster.values()).filter((list) => list.length > 1),
}
mkdirSync('test-results', { recursive: true })
writeFileSync('test-results/series.json', JSON.stringify(report, null, 2))
console.log({ ...report, sharedPosters: report.sharedPosters.length })
assert.equal(byLocale.size, published.length * 2)
assert.deepEqual(problems, [])
