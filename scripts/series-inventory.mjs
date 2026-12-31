// Export editorial worksheets outside the public build, never into public/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { routes } from '../src/lib/shared.ts'
import { engines } from '../examples/engines.mjs'
import { topics } from '../examples/topics.mjs'
import { components } from '../examples/components.mjs'
import { projections } from '../examples/expansion/model.mjs'
import { interactions } from '../examples/interactions/index.mjs'
import { examples } from '../examples/index.mjs'
import { published, retired } from '../examples/selection.mjs'
import { curated, collection } from '../examples/v8/release.mjs'

const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const { categories, total, readings, termFiles } = read('.generated/config.json')
const labelsById = new Map(components.flatMap(([, label, , ids]) => ids.map((id) => [id, label])))
const entries = read('.generated/examples.json')
const localized = new Map(entries.map(({ id, detail }) => [id, detail]))
const original = new Set(['css', 'js', 'motion', 'gsap', 'animejs'])
const folder = 'outputs/galeri-gerak/'
const selected = new Set(curated.map((item) => item.id))
const interactionIds = new Set(interactions.map(({ id }) => id))
const newScenarios = new Set(collection.map((item) => item.id))
const headers = [
  'ID',
  'ID pola',
  'Nama pola',
  'Alias Indonesia',
  'Demo',
  'Demo (EN)',
  'Teknologi',
  'Kategori',
  'Topik',
  'Komponen',
  'Pemicu',
  'Cocok untuk',
  'Use case',
  'Alasan',
  'Hindari bila',
  'Alternatif',
  'Demo Indonesia',
  'Kode',
  'Penggunaan',
  'English',
]
const byId = new Map(projections.map((item) => [item.id, item]))
const all = [headers],
  series = [headers],
  interactionRows = [headers],
  highlights = [headers],
  expansion = [['ID usulan', 'Bagian', 'Kelompok', 'Mode', 'Instruksi demo', ...headers]],
  added = [headers]
const locales = ['id', 'en']
const site = process.env.PUBLIC_SITE_URL || 'http://localhost:4321'
const base = new URL(site)
assert.ok(['http:', 'https:'].includes(base.protocol) && !base.username && !base.password)
for (const { detail: d } of entries) {
  if (d.locale !== 'id') continue
  const other = localized.get('en-' + d.id)
  assert.equal(other.pattern, d.pattern)
  assert.deepEqual(
    other.implementations.map((impl) => impl.engine),
    d.implementations.map((impl) => impl.engine),
    d.id,
  )
  const category = categories.find((item) => item.code === d.letter)
  const topic = topics.find(([key]) => key === d.topic)
  const component = labelsById.get(d.id)
  const labels = d.implementations.map((impl) => engines[impl.engine])
  const links = locales.flatMap((lang) => {
    const paths = (lang === 'id' ? ['preview', 'code', 'usage'] : ['preview']).map((tab) =>
      routes(lang).detail(d.id, tab),
    )
    const html = readFileSync('dist/client' + paths[0] + '/index.html', 'utf8')
    assert.ok(html.includes('data-id="' + d.id + '"') || html.includes('"id":"' + d.id + '"'), paths[0])
    return paths.map((path) => new URL(path, base).href)
  })
  const row = [
    d.id,
    d.pattern,
    d.name,
    d.alias,
    d.title,
    other.title,
    labels.join(' / '),
    category.name,
    topic[1],
    component,
    d.trigger,
    d.where,
    other.where,
    d.why,
    d.caution,
    d.alt,
    ...links,
  ]
  all.push(row)
  if (interactionIds.has(d.id)) {
    interactionRows.push(row)
    continue
  }
  if (newScenarios.has(d.id)) {
    series.push(row)
    if (selected.has(d.id)) highlights.push(row)
    continue
  }
  const addedItem = byId.get(d.id)
  if (addedItem)
    expansion.push([
      addedItem.key,
      addedItem.section[0],
      addedItem.group[0],
      d.previewMode,
      d.instruction,
      ...row,
    ])
  else if (!original.has(d.implementations[0].engine)) added.push(row)
}
// Keep the pattern cross-reference separate from the one-row-per-card inventory.
const scenarios = entries.filter(({ detail }) => detail.locale === 'id').map(({ detail }) => detail)
const byPattern = Map.groupBy(scenarios, (d) => d.pattern)
// An alternate implementation counts for its own technology, even if the
// corresponding card normally opens with a different implementation.
const technologies = [
  [
    'ID',
    'Teknologi',
    'Pola',
    'Demo',
    'Interaktif',
    'Otomatis',
    'Statis',
    'Demo V8',
    'Contoh',
    'Demo Indonesia',
    'Kode',
    'English',
  ],
]
for (const [engine, name] of Object.entries(engines)) {
  const items = scenarios.filter((d) => d.implementations.some((impl) => impl.engine === engine))
  assert.ok(items.length, engine)
  const picks = items.filter((d) => newScenarios.has(d.id))
  const sample = picks[0] ?? items[0]
  const counts = ['interactive', 'auto', 'static'].map(
    (mode) => items.filter((d) => d.previewMode === mode).length,
  )
  assert.equal(
    counts.reduce((sum, count) => sum + count, 0),
    items.length,
  )
  const link = (lang, tab) => new URL(routes(lang).detail(sample.id, tab, engine), base).href
  technologies.push([
    engine,
    name,
    String(new Set(items.map((d) => d.pattern)).size),
    String(items.length),
    ...counts.map(String),
    String(picks.length),
    sample.id,
    link('id', 'preview'),
    link('id', 'code'),
    link('en', 'preview'),
  ])
}
assert.equal(
  technologies.slice(1).reduce((sum, row) => sum + Number(row[3]), 0),
  scenarios.reduce((sum, row) => sum + row.implementations.length, 0),
)
const patterns = [
  [
    'ID pola',
    'Nama pola',
    'Alias Indonesia',
    'Kategori',
    'Demo',
    'ID skenario',
    'Teknologi',
    'Cocok untuk',
    'Demo Indonesia',
    'Kode',
    'English',
  ],
]
const categoryRows = [
  [
    'ID',
    'Kategori',
    'Category',
    'Pola dengan demo',
    'Demo',
    'Demo V8',
    'Panduan teks',
    'Jumlah pola unik',
    'Galeri',
    'Gallery',
  ],
]
const terms = read('public' + termFiles.id)
assert.equal(byPattern.size + readings, total)
for (const category of categories) {
  const groups = [...byPattern.values()].filter((group) => group[0].letter === category.code)
  const demos = groups.flat()
  const guides = terms.filter((term) => term.length === 6 && term[0][0] === category.code)
  assert.equal(category.n, groups.length + guides.length)
  categoryRows.push([
    category.code,
    category.name,
    category.en,
    String(groups.length),
    String(demos.length),
    String(demos.filter((d) => newScenarios.has(d.id)).length),
    String(guides.length),
    String(category.n),
    ...locales.map((lang) => new URL(routes(lang).category(category.code), base).href),
  ])
  for (const group of groups) {
    const [primary] = group
    const ids = group.map((d) => d.id)
    assert.ok(group.every((d) => !Object.hasOwn(d, 'scenarios')))
    const technologies = new Set(group.flatMap((d) => d.implementations.map((impl) => impl.label)))
    patterns.push([
      primary.pattern,
      primary.name,
      primary.alias,
      category.name,
      String(group.length),
      ids.join(', '),
      [...technologies].join(', '),
      primary.application,
      new URL(routes('id').detail(primary.id), base).href,
      new URL(routes('id').detail(primary.id, 'code'), base).href,
      new URL(routes('en').detail(primary.id), base).href,
    ])
  }
}
assert.equal(new Set(patterns.slice(1).map((row) => row[1].toLowerCase())).size, byPattern.size)
assert.equal(patterns.length - 1, byPattern.size)
function quote(value) {
  assert.equal(typeof value, 'string')
  assert.ok(value.trim())
  const safe = /^[\s=+@-]/.test(value) ? "'" + value : value
  return '"' + safe.replaceAll('"', '""') + '"'
}
assert.equal(all.length - 1, published.length)
assert.equal(series.length - 1, collection.filter((d) => !retired[d.id]).length)
assert.equal(highlights.length - 1, curated.length)
assert.equal(expansion.length - 1, 2100)
assert.equal(new Set(expansion.slice(1).map(([key]) => key)).size, byId.size)
assert.equal(added.length - 1, 567)
assert.equal(interactionRows.length - 1, interactions.length)
const redirects = [['ID lama', 'ID aktif', 'Pola', 'Judul lama', 'Demo aktif', 'Teknologi', 'Tautan']]
for (const item of examples) {
  const target = retired[item.id]
  if (!target) continue
  const primary = localized.get('id-' + target)
  assert.equal(primary.pattern, item.pattern)
  redirects.push([
    item.id,
    target,
    item.pattern,
    item.render((id) => id).title,
    primary.title,
    primary.implementations.map((i) => i.label).join(' / '),
    new URL(routes('id').detail(target), base).href,
  ])
}
assert.equal(redirects.length - 1, examples.length - published.length)
mkdirSync(folder, { recursive: true })
for (const [name, rows] of [
  ['pengalihan', redirects],
  ['demo-teknologi', added],
  ['demo-2100', expansion],
  ['demo-v8', series],
  ['demo-interaksi', interactionRows],
  ['demo-pilihan', highlights],
  ['pola-' + byPattern.size, patterns],
  ['kategori', categoryRows],
  ['teknologi', technologies],
  ['galeri-' + (all.length - 1), all],
]) {
  const file = folder + name + '.csv'
  writeFileSync(file, '\ufeff' + rows.map((fields) => fields.map(quote).join(',')).join('\r\n') + '\r\n')
  console.log(file, rows.length - 1)
}
