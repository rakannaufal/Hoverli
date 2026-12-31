// Local review pack, deliberately outside the public and preview server roots.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { zipSync, unzipSync, strToU8 } from 'fflate'
import { pilots } from '../examples/v8/index.mjs'
import { buildPackage, localize, sha } from './manifest.mjs'

const root = 'outputs/galeri-v8/'
const revisions = JSON.parse(readFileSync(root + 'revisions.json'))
const pack = {}
const notes = [
  '# Hoverli V8 · 40 prototipe / 40 prototypes',
  '',
  'Ekstrak seluruh ZIP. Pilih folder id atau en, lalu buka index.html di dalam folder contoh. Baca README.md untuk petunjuk. Kode dan aset untuk latihan lokal sesuai LICENSE.txt dan OFL.txt di tiap contoh.',
  '',
  'Extract the entire ZIP. Choose id or en and open index.html in a sample folder. See README.md for guidance. Code and assets are for local practice under the LICENSE.txt and OFL.txt in each example.',
  '',
  '| Demo | Indonesia | English |',
  '|---|---|---|',
]
assert.equal(pilots.length, 40)
for (const item of pilots) {
  const row = [item.pilot + ' · ' + item.draftTerm.name]
  for (const lang of ['id', 'en']) {
    const { summary, alternatives, t } = localize(item, lang, 'v8')
    const { engine } = alternatives[0]
    const record = revisions.find((r) => r.id === item.id && r.locale === lang && r.engine === engine)
    const zip = readFileSync(
      root + 'demo/' + lang + '/' + item.id + '/' + engine + '/' + item.id + '.zip',
    )
    assert.equal(sha(zip), record.archive)
    const { meta } = await buildPackage(summary, alternatives[0], t, lang)
    assert.equal(meta.revision, record.revision, 'Rebuild the study before bundling ' + item.id)
    const path = lang + '/' + item.pilot + '-' + item.id + '/'
    const files = unzipSync(zip)
    for (const key of ['index.html', 'styles.css', 'main.js', 'README.md', 'LICENSE.txt', 'OFL.txt'])
      assert.ok(files[key])
    for (const [key, data] of Object.entries(files)) {
      assert.match(key, /^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]+$/)
      pack[path + key] = data
    }
    row.push('[' + summary.title + '](' + path + 'index.html)')
  }
  notes.push('| ' + row.join(' | ') + ' |')
}
pack['README.md'] = strToU8(notes.join('\n') + '\n')
const bundle = zipSync(pack, { level: 6 })
const check = unzipSync(bundle)
assert.deepEqual(Object.keys(check).sort(), Object.keys(pack).sort())
for (const [key, data] of Object.entries(pack)) assert.equal(sha(check[key]), sha(data), key)
assert.equal(Object.keys(check).filter((k) => k.endsWith('/index.html')).length, 80)
writeFileSync(root + 'prototipe-40.zip', bundle)
console.log(Object.keys(check).length, 'files verified,', bundle.length, 'bytes')
