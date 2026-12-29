// Check the shipped documents, downloads and recordings, not just the generator.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { unzipSync } from 'fflate'
import sharp from 'sharp'
import { cardViewport } from '../examples/engines.mjs'
import { hoverli, demoTheme, contour } from '../examples/hoverli.mjs'
import { published } from '../examples/selection.mjs'
import { sha, json } from '../scripts/manifest.mjs'

const load = (path) => JSON.parse(readFileSync(path, 'utf8'))
// A CSS token check alone misses an opaque nested scene. Inspect the visible
// card crop and phone poster too. Dark type is allowed, large dark fills are not.
const lightScenes = new Set([
  'a22a', 'a32a', 'a34a', 'a37a', 'a44a', 'a49a', 'a07b', 'b111a',
  'b168a', 'd84a', 'g92a', 'm315a', 'p300a', 's300a', 'p08a', 'c08a', 'p34a',
  'a43b', 'l92a', 'l108a', 'l109a', 'q311a', 'q354a', 'l456a', 'o339a', 'g396a',
  'b06a', 's05a', 'l06a',
])
const croppedScenes = new Set([
  'p08a', 'p34a', 'c08a', 'b62a', 'b66a', 'b68a', 'b72a', 'a48a',
  'c17a', 'o31a', 'o32a', 'o33a', 'o34a', 'o35a', 'o36a', 'o37a', 'o38a',
  'o45a', 'o46a', 'o48a', 'o49a', 'o50a', 'o51a', 'o52a', 'o54a', 'o98a',
])

// The body texture can be correct while an opaque slide covers the entire crop.
// Sample both corners after decoding the actual, lossy desktop poster.
async function checkContour(path, crop) {
  assert.ok(crop, path + ' expected a card crop')
  const pixels = await sharp(path).extract(crop).resize(300, 160).removeAlpha().raw().toBuffer()
  for (const [left, top] of [[0, 95], [202, 0]]) {
    let marks = 0
    for (let y = top; y < top + 65; y++) {
      for (let x = left; x < left + 98; x++) {
        const i = (y * 300 + x) * 3
        const red = pixels[i], green = pixels[i + 1], blue = pixels[i + 2]
        if (red >= 184 && red < 235 && blue - red > 12 && green > 208 && green <= 244 && blue >= 232)
          marks++
      }
    }
    assert.ok(marks >= 95, path + ' missing contour at ' + left + ',' + top)
  }
}

async function checkLightScene(path) {
  const pixels = await sharp(path).resize(150, 80, { fit: 'fill' }).removeAlpha().raw().toBuffer()
  let dark = 0
  for (let i = 0; i < pixels.length; i += 3) {
    if (pixels[i] + 2 * pixels[i + 1] + pixels[i + 2] < 312) dark++
  }
  assert.ok(dark < 150 * 80 * 0.12, path + ' has a large dark panel')
}
const entries = load('.generated/examples.json')
const pairs = new Map()
const engines = new Set()
const rows = [
  'ID,Language,Technology,Revision,Canvas,Ink,Accent,Stage,Texture,ZIP,Preview,Posters,Video',
]
const roles = [...demoTheme.matchAll(/--([\w-]+):\s*(#[a-f\d]{6});/gi)]
assert.ok(roles.length >= 17)
const luminance = (hex) =>
  hex
    .slice(1)
    .match(/../g)
    .reduce((n, pair, i) => {
      const s = parseInt(pair, 16) / 255
      return n + [0.2126, 0.7152, 0.0722][i] * (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
    }, 0)
const colors = Object.fromEntries(roles.map(([, key, value]) => [key, value]))
function checkContrast(light, dark, min) {
  const ratio = (luminance(colors[light]) + 0.05) / (luminance(colors[dark]) + 0.05)
  assert.ok(ratio >= min, [light, dark, ratio].join('/'))
}
for (const light of ['paper', 'canvas', 'selected', 'hover', 'second']) {
  for (const dark of ['ink', 'muted', 'accent', 'accent-hover', 'red', 'success'])
    checkContrast(light, dark, 4.5)
}
for (const light of ['paper', 'canvas']) checkContrast(light, 'field-line', 3)
for (const light of ['signal', 'second', 'paper']) checkContrast(light, 'stage', 4.5)
for (const { detail, version } of entries) {
  const { id, locale, implementations } = detail
  const base = 'public/library/' + locale + '/' + id + '/'
  assert.deepEqual(load(base + version + '.json'), detail)
  const group = pairs.get(id) ?? {}
  assert.ok(!group[locale])
  group[locale] = implementations.map((impl) => impl.engine)
  pairs.set(id, group)
  for (const { revision, engine, archiveHash } of implementations) {
    const dir = base + revision + '/'
    const key = [locale, id, revision].join('/')
    const source = load(dir + 'source.json')
    assert.deepEqual(
      [source.revision, source.engine, source.locale, source.id],
      [revision, engine, locale, id],
      key,
    )
    assert.equal(sha(json(source.hashes)).slice(0, 12), revision, key)
    const bytes = readFileSync(dir + id + '.zip')
    assert.equal(sha(bytes), archiveHash, key)
    const css = source.files['styles.css']
    assert.equal(sha(css), source.hashes['styles.css'], key)
    assert.equal(readFileSync('.preview/' + key + '/styles.css', 'utf8'), css, key)
    const zip = unzipSync(bytes, { filter: (file) => file.name === 'styles.css' })
    assert.equal(Buffer.from(zip['styles.css']).toString(), css, key)
    for (const [, role, expected] of roles) {
      const values = [...css.matchAll(new RegExp('--' + role + ':\\s*([^;]+);', 'g'))]
      assert.equal(values.at(-1)?.[1], expected, key + ' --' + role)
    }
    assert.ok(css.includes('--texture: url("' + contour + '")'), key)
    assert.ok(
      css.includes('background-image: var(--texture)') &&
        css.includes('background-size: 100% 100svh') &&
        css.includes('background-repeat: no-repeat'),
      key,
    )
    if (id === 'n01a')
      assert.ok(
        css.lastIndexOf('url(ridge.webp)') > css.lastIndexOf('background-image: var(--texture)'),
        key,
      )
    if (['a01a', 'a05a', 'a09a'].includes(id)) {
      assert.match(css + source.files['index.html'], /(?:url\(|src=)["']?(valley|ridge)\.webp/, key)
      assert.ok(
        Object.keys(source.hashes).some((file) => /(?:ridge|valley)\.webp$/.test(file)),
        key,
      )
    }
    assert.doesNotMatch(css, /#(?:20190e|ffc52c|302615|2c1c00|faf6ee)\b/i, key)
    assert.ok(css.includes('plus-jakarta-sans-latin.woff2'), key)
    for (const suffix of ['', '-mobile']) {
      const name = 'poster' + suffix + '.webp'
      assert.ok(
        readFileSync(dir + name).equals(readFileSync('examples/posters/' + revision + suffix + '.webp')),
        key,
      )
      assert.ok(load(dir + name + '.json').prompt.includes(revision), key)
    }
    const clip = readFileSync(dir + 'preview.mp4')
    assert.equal(clip.toString('ascii', 4, 8), 'ftyp', key)
    assert.ok(clip.equals(readFileSync('examples/clips/' + revision + '.mp4')), key)
    assert.equal(readFileSync(dir + 'card.webp').toString('ascii', 8, 12), 'WEBP', key)
    if (lightScenes.has(id)) {
      await checkLightScene(dir + 'card.webp')
      await checkLightScene(dir + 'poster-mobile.webp')
    }
    if (engine === 'barba' || croppedScenes.has(id))
      await checkContour(dir + 'poster.webp', cardViewport(engine, id))
    engines.add(engine)
    rows.push(
      [
        id,
        locale,
        engine,
        revision,
        hoverli.canvas,
        hoverli.ink,
        hoverli.accent,
        hoverli.stage,
        id === 'n01a' ? 'photo' : 'kontur-tipis',
        'OK',
        'OK',
        'OK',
        'OK',
      ].join(','),
    )
  }
}
assert.equal(entries.length, published.length * 2)
assert.deepEqual(new Set(pairs.keys()), new Set(published.map((item) => item.id)))
for (const [id, pair] of pairs) {
  assert.ok(pair.id?.length && pair.en?.length, id)
  assert.deepEqual(pair.id, pair.en, id)
}
mkdirSync('outputs/hoverli', { recursive: true })
writeFileSync('outputs/hoverli/audit-warna-demo.csv', rows.join('\r\n') + '\r\n')
console.log(
  pairs.size,
  'demos,',
  engines.size,
  'technologies,',
  rows.length - 1,
  'localized implementations',
)
