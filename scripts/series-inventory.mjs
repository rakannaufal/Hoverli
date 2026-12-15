// Export editorial worksheets outside the public build, never into public/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { routes } from '../src/lib/shared.ts'
import { engines } from '../examples/engines.mjs'
import { topics } from '../examples/topics.mjs'
import { components } from '../examples/components.mjs'

const read = (path) => JSON.parse(readFileSync(path, 'utf8'))
const { categories } = read('.generated/config.json')
const labelsById = new Map(components.flatMap(([, label, , ids]) => ids.map((id) => [id, label])))
const entries = read('.generated/examples.json')
const localized = new Map(entries.map(({ id, detail }) => [id, detail]))
const original = new Set(['css', 'js', 'motion', 'gsap', 'animejs'])
const folder = 'outputs/galeri-v6/'
const headers = [
  'ID',
  'ID pola',
  'Nama pola',
  'Alias Indonesia',
  'Skenario',
  'Scenario',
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
const all = [headers],
  added = [headers]
const locales = ['id', 'en']
const site = process.env.PUBLIC_SITE_URL || 'http://localhost:4321'
const base = new URL(site)
assert.ok(['http:', 'https:'].includes(base.protocol) && !base.username && !base.password)
for (const { detail: d } of entries) {
  if (d.locale !== 'id') continue
  const other = localized.get('en-' + d.id)
  assert.equal(other.pattern, d.pattern)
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
  if (!original.has(d.implementations[0].engine)) added.push(row)
}
function quote(value) {
  assert.equal(typeof value, 'string')
  assert.ok(value.trim())
  const safe = /^[\s=+@-]/.test(value) ? "'" + value : value
  return '"' + safe.replaceAll('"', '""') + '"'
}
assert.equal(all.length - 1, 3060)
assert.equal(added.length - 1, 2700)
mkdirSync(folder, { recursive: true })
for (const [name, rows] of [
  ['demo-2700', added],
  ['galeri-3060', all],
]) {
  const file = folder + name + '.csv'
  writeFileSync(file, '\ufeff' + rows.map((fields) => fields.map(quote).join(',')).join('\r\n') + '\r\n')
  console.log(file, rows.length - 1)
}
