import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { marks } from '../src/lib/technology-marks.ts'
import { previewBrandFiles, showPreviewBrandMarks } from './brand-policy.mjs'

const sha = (data) => createHash('sha256').update(data).digest('hex')
const hashFile = (path) => sha(readFileSync(path))
const read = (path) => readFileSync(path, 'utf8')
const json = (path) => JSON.parse(read(path))
const previewBrandPattern = new RegExp(
  [
    ...previewBrandFiles,
    '0 0 123.46 69.92',
    ...Object.values(marks).map((mark) => mark.path.slice(0, 70)),
  ]
    .map((part) => part.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('|'),
)

export function assertNoPreviewBrandMarkup(body, file) {
  assert.ok(!previewBrandPattern.test(body), 'Preview brand artwork in public release: ' + file)
}

export function assertNoPreviewBrandFiles(client) {
  for (const name of previewBrandFiles)
    assert.ok(!existsSync(join(client, name)), 'Preview brand file in public release: ' + name)
}

// Bind the historical source comparison and the current geometry separately.
// A documented artwork license is still subject to trademark and placement review.
export function markInventory() {
  const { date, review } = json('scripts/mark-evidence.json')
  const geometry = new Map(Object.entries(marks).map(([key, mark]) => [key, JSON.stringify(mark)]))
  const sal = read('src/components/TechnologyStrip.astro').match(/<svg[^>]+>[\s\S]*?<\/svg>/)?.[0]
  assert.equal(sal?.match(/<rect /g)?.length, 3, 'Review Sal.js artwork')
  geometry.set('sal', sal)
  const symbols = read('public/brand/social.svg').matchAll(/<symbol id="([^"]+)"[\s\S]*?<\/symbol>/g)
  for (const [symbol, id] of symbols) {
    assert.ok(!geometry.has(id), id)
    geometry.set(id, symbol)
  }
  assert.deepEqual([...geometry.keys()].sort(), review.map((m) => m.id).sort(), 'Review mark list')
  const terms = {
    css: 'CC BY 3.0',
    webgpu: 'CC BY 4.0',
    js: 'MIT',
    svgjs: 'MIT',
    babylon: 'CC BY-ND 4.0',
  }
  return review.map((mark) => {
    assert.ok(['priority', 'pending', 'license-documented'].includes(mark.copyrightReview))
    const id = mark.id
    const social = geometry.get(id).startsWith('<symbol')
    return {
      ...mark,
      comparisonDate: date,
      sha256: sha(geometry.get(id)),
      artworkTerms: terms[id] ?? null,
      placement: social
        ? 'footer'
        : id === 'webgl'
          ? 'technology strip: WebGL and GLSL'
          : 'technology strip',
      commercialDisplay: 'unverified',
      svgRedistribution: 'unverified',
      publicRepository: 'unverified',
    }
  })
}

export function generateRights({ release = process.env.GUIDE_RELEASE } = {}) {
  const preview = showPreviewBrandMarks(release)
  const logos = preview
    ? [
        ...markInventory(),
        {
          id: 'google',
          name: 'Google G',
          sha256: hashFile('public/art/google-g.png'),
          placement: 'sign-in and account linking',
          artworkTerms: null,
          copyrightReview: 'pending',
          commercialDisplay: 'unverified',
          svgRedistribution: 'unverified',
          publicRepository: 'unverified',
        },
      ]
    : []
  if (!preview) {
    assertNoPreviewBrandFiles('dist/client')
    for (const name of ['index.html', 'id/index.html', 'en/index.html'])
      assertNoPreviewBrandMarkup(read('dist/client/' + name), name)
  }
  const files = [
    'public/favicon.ico',
    'public/favicon.svg',
    'public/apple-touch-icon.png',
    ...['public/art', 'public/brand', 'public/fonts', 'examples/art'].flatMap((dir) =>
      readdirSync(dir)
        .filter((name) => !name.startsWith('.'))
        .map((name) => dir + '/' + name),
    ),
    'public/technology-marks.txt',
    'public/guide/third-party-notices.txt',
    'src/lib/technology-marks.ts',
    'src/lib/brand.mjs',
    'scripts/brand-policy.mjs',
    'src/components/TechnologyStrip.astro',
    'src/components/Brand.astro',
    'src/components/GoogleMark.astro',
    'src/layouts/Site.astro',
    'src/styles/base.css',
    'src/styles/home.css',
    'src/styles/tokens.css',
    'src/styles/foundation.css',
  ]
    .filter((path) => preview || !previewBrandFiles.some((name) => path === 'public/' + name))
    .sort()
  const sources = Object.fromEntries(files.map((path) => [path, hashFile(path)]))
  const remaining = new Set(
    json('.generated/release.json').filter(
      (file) => file.startsWith('public/library/') && /\.(zip|webp|mp4)$/.test(file),
    ),
  )
  const packages = []
  for (const {
    detail: { id, locale, implementations },
    version,
  } of json('.generated/examples.json')) {
    assert.match(id, /^[a-z][0-9]+[a-z]$/)
    assert.ok(locale === 'id' || locale === 'en')
    for (const { engine, revision, archiveHash, spec } of implementations) {
      assert.match(revision, /^[0-9a-f]{12}$/)
      const path = 'public/library/' + locale + '/' + id + '/' + revision + '/'
      const source = readFileSync(path + 'source.json')
      const data = JSON.parse(source)
      assert.deepEqual(
        [data.id, data.locale, data.engine, data.revision],
        [id, locale, engine, revision],
      )
      const contents = data.hashes
      assert.equal(sha(JSON.stringify(contents, null, 2) + '\n').slice(0, 12), revision, path)
      assert.equal(contents['OFL.txt'], sources['public/fonts/OFL.txt'], path)
      assert.equal(sha(data.files['LICENSE.txt']), contents['LICENSE.txt'], path)
      assert.match(data.files['LICENSE.txt'], /latihan lokal|local practice/)
      const files = {}
      for (const name of [
        id + '.zip',
        'poster.webp',
        'poster-mobile.webp',
        'card.webp',
        'preview.mp4',
      ]) {
        assert.ok(remaining.delete(path + name), 'Missing or duplicate release entry: ' + path + name)
        files[name] = hashFile(path + name)
      }
      assert.equal(files[id + '.zip'], archiveHash, path)
      files['source.json'] = sha(source)
      for (const name of ['poster.webp.json', 'poster-mobile.webp.json'])
        files[name] = hashFile(path + name)
      packages.push({ path, locale, id, version, engine, spec, revision, files, contents })
    }
  }
  assert.ok(packages.length)
  assert.equal(remaining.size, 0, 'Unreviewed media in release manifest')
  const count = packages.length
  const summary = {
    archives: count,
    posters: 2 * count,
    clips: count,
    cards: count,
    marks: logos.length,
    outstanding: logos.filter((m) => m.copyrightReview !== 'license-documented').length,
    priorities: logos.filter((m) => m.copyrightReview === 'priority').map((m) => m.name),
  }
  const manifest = {
    schema: 1,
    summary,
    scope: {
      originalCodeAndArt: 'Local practice only. No additional commercial license with Pro.',
      ownerEvidence: 'Unverified. Match each revision to private contributor and rights records.',
      thirdParty: 'See each LICENSE.txt, OFL.txt, third-party notices and mark credits.',
      reviewRequired: [
        'public display',
        'commercial use',
        'ZIP redistribution',
        'SVG redistribution',
        'public repository',
      ],
    },
    sources,
    marks: logos,
    packages,
  }
  return { sha256: sha(JSON.stringify(manifest)), summary, manifest }
}

if (import.meta.main) {
  const out = process.argv[2]?.match(/^--out=(.+)$/)?.[1]
  assert.ok(out && process.argv.length === 3, 'Usage: node scripts/rights.mjs --out=path.json')
  const { sha256, summary, manifest } = generateRights()
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, JSON.stringify(manifest), { flag: 'wx', mode: 0o600 })
  console.log({ sha256, summary, out })
}
