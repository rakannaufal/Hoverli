// Decisions are based on primary implementations. A shared name suggests
// a parent card, never a reason to throw away a distinct interaction.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { v7, examples } from '../examples/index.mjs'
import { interactions } from '../examples/interactions/index.mjs'
import { drafts } from '../examples/v8/series/index.mjs'
import { curated, collection } from '../examples/v8/release.mjs'
import { items, localize, v7Terms, validate } from './manifest.mjs'
import { routes } from '../src/lib/shared.ts'
import { patternKey } from '../src/lib/pattern-key.mjs'

const normalize = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
validate(examples)
const known = new Set(
  v7Terms
    .flatMap((t) => [t.name, t.alias_id])
    .filter(Boolean)
    .map(normalize),
)
const byDraft = new Map(collection.map((item) => [item.sourceId, item]))
const highlights = new Set(curated.map((item) => item.id))
const previous = new Set(v7.map((item) => item.pattern))
const terms = new Map(items.map((t) => [t.id, t]))
const groups = Map.groupBy(examples, (item) => item.pattern)
const current = Map.groupBy(collection, (item) => item.pattern)
const root = new URL(process.env.PUBLIC_SITE_URL || 'http://localhost:4321')
assert.ok(['http:', 'https:'].includes(root.protocol) && !root.username && !root.password)
const link = (id, lang) => new URL(routes(lang).detail(id), root.origin).href
const rows = [
  [
    'ID kandidat',
    'Seri',
    'Nama kandidat',
    'Skenario',
    'Nama atau alias sudah ada',
    'ID demo',
    'ID pola',
    'Kartu',
    'Perbedaan',
    'Halaman ID',
    'Halaman EN',
    'Sorotan',
  ],
]
assert.equal(byDraft.size, drafts.length)
assert.equal(collection.length, 3000)
assert.equal(examples.length, v7.length + collection.length + interactions.length)
assert.equal(new Set(items.map((t) => normalize(t.name))).size, items.length)
for (const item of examples) assert.equal(patternKey(item.id).toUpperCase(), item.pattern, item.id)
let names = 0
for (const draft of drafts) {
  const demo = byDraft.get(draft.id)
  assert.ok(demo, draft.id)
  const { summary } = localize(demo, 'id')
  const name = draft.draftTerm.name
  const match = [name, draft.render((s) => s).title, draft.render((_, en) => en).title].some((s) =>
    known.has(normalize(s)),
  )
  if (match) names++
  rows.push([
    draft.id,
    draft.section,
    name,
    summary.title,
    match ? 'Ya' : 'Tidak',
    demo.id,
    demo.pattern,
    summary.name,
    summary.why,
    link(demo.id, 'id'),
    link(demo.id, 'en'),
    highlights.has(demo.id) ? 'Ya' : 'Tidak',
  ])
}
assert.equal(names, 849)
const path = 'outputs/galeri-v8'
mkdirSync(path, { recursive: true })
const quote = (s) => '"' + (/^[\s=+@-]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"'
writeFileSync(
  path + '/seleksi.csv',
  '\ufeff' + rows.map((r) => r.map(quote).join(',')).join('\r\n') + '\r\n',
)
const cards = [...current].map(([code, demos]) => {
  const term = terms.get(code)
  const source = previous.has(code)
    ? 'Kartu lama'
    : v7Terms.some((t) => t.id === code)
      ? 'Panduan menjadi demo'
      : 'Pola baru'
  return (
    '| ' +
    [
      code,
      '[' + term.name + '](' + link(demos[0].id, 'id') + ')',
      source,
      demos.length,
      groups.get(code).length,
    ].join(' | ') +
    ' |'
  )
})
writeFileSync(
  path + '/seleksi.md',
  [
    '# Seleksi skenario V8',
    '',
    'Dari ' +
      drafts.length.toLocaleString('id') +
      ' kandidat, ' +
      names +
      ' cocok dengan nama atau alias lama. Kesamaan nama hanya membantu pengelompokan. Setiap pilihan memiliki alamat sendiri dan dapat dibuka tanpa melewati kartu utama.',
    '',
    'Pemeriksaan sumber membandingkan HTML, CSS dan JavaScript utama dalam dua bahasa setelah menetralkan label aksesibilitas, spasi dan warna heksadesimal enam digit. Pemeriksaan gerak dan interaksi dijalankan terpisah. Hasil yang berbeda secara teknis masih dapat terlihat serupa.',
    '',
    '[Rincian setiap kandidat dan tautan demo](seleksi.csv)',
    '',
    '| ID | Kartu | Asal | Tambahan V8 | Semua skenario pada kartu |',
    '|---|---|---|---:|---:|',
    ...cards,
    '',
  ].join('\n'),
)
console.log({
  scenarios: examples.length,
  patterns: groups.size,
  additions: collection.length,
  interactions: interactions.length,
  v8Cards: current.size,
  sharedNames: names,
  multi: [...groups.values()].filter((g) => g.length > 1).length,
})
