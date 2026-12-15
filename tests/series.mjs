// Check canonical outputs once per scenario. Locale translations and alternate
// engines are deliberately outside the uniqueness count.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { examples } from '../examples/index.mjs'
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
for (const item of examples) {
  const { id } = item
  for (const lang of ['id', 'en']) {
    const entry = byLocale.get(lang + '-' + id)
    assert.ok(entry, id + ' ' + lang)
    assert.equal(entry.title, localize(item, lang).summary.title)
    check(lang, entry.title, id)
  }
  const { engine, revision } = byLocale.get('id-' + id).implementations[0]
  const { html, js, css } = localize(item, 'id').alternatives[0]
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
const baseline = Object.entries(engineTotals).reduce(
  (sum, [key, n]) => sum + (original.has(key) ? n : 0),
  0,
)
const report = {
  baseline,
  added: examples.length - baseline,
  total: examples.length,
  engineTotals,
  problems,
  sharedPosters: Array.from(seen.poster.values()).filter((list) => list.length > 1),
}
mkdirSync('test-results', { recursive: true })
writeFileSync('test-results/series.json', JSON.stringify(report, null, 2))
console.log({ ...report, sharedPosters: report.sharedPosters.length })
assert.equal(byLocale.size, examples.length * 2)
assert.deepEqual(problems, [])
