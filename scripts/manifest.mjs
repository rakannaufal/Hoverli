import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { zipSync, strToU8 } from 'fflate'
import { format } from 'prettier'
import { Script } from 'node:vm'
import { transformSync } from 'esbuild'
import { lessonRuntime } from './bundles.mjs'
import assert from 'node:assert/strict'
import { modes, playbackCue, playback } from '../examples/playback.mjs'
import { cardViewport, engines as labels } from '../examples/engines.mjs'
import { steps, inclusive } from '../examples/reading.mjs'
import { application } from '../examples/contexts.mjs'
import { siteName } from '../src/lib/brand.mjs'
import { additions } from '../examples/expansion/index.mjs'
import { colorStyles, paletteFor } from '../examples/colors.mjs'
import { interactionTerms } from '../examples/interactions/index.mjs'
import { releaseTerms } from '../examples/v8/release.mjs'

// Ship the same design tokens in the gallery and in every standalone lesson.
const font = 'plus-jakarta-sans-latin.woff2'
const typeface = readFileSync('public/fonts/' + font)
const fontLicense = readFileSync('public/fonts/OFL.txt', 'utf8')
const baseStyle =
  readFileSync('src/styles/foundation.css', 'utf8').replace('/fonts/' + font, font) +
  readFileSync('examples/theme.css', 'utf8').replace(/\/\* biome-ignore .*?\*\/\n/g, '')

const catalogPath = 'examples/catalog.json'
export const { items: v7Terms, categories } = JSON.parse(readFileSync(catalogPath, 'utf8'))
v7Terms.push(...additions)
export const items = interactionTerms(releaseTerms(v7Terms, categories), categories)
for (const row of categories) row.n = items.filter((item) => item.id[0] === row.code).length
const terms = new Map(items.map((term) => [term.id, term]))
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8')).packages
export const runtimeFiles = {
  gsap: 'gsap/dist/gsap.min.js',
  motion: 'motion/dist/motion.js',
  animejs: 'animejs/dist/bundles/anime.umd.min.js',
  animatecss: 'animate.css/animate.min.css',
  tweenjs: '@tweenjs/tween.js/dist/tween.umd.js',
  svgjs: '@svgdotjs/svg.js/dist/svg.min.js',
  matterjs: 'matter-js/build/matter.min.js',
  typedjs: 'typed.js/dist/typed.umd.js',
  lenis: 'lenis/dist/lenis.min.js',
  locomotive: 'locomotive-scroll/bundled/locomotive-scroll.min.js',
  aos: 'aos/dist/aos.js',
  scrollmagic: 'scrollmagic/scrollmagic/minified/ScrollMagic.min.js',
  rellax: 'rellax/rellax.min.js',
  sal: 'sal.js/dist/sal.js',
  velocity: 'velocity-animate/velocity.min.js',
  popmotion: 'popmotion/dist/popmotion.min.js',
  mojs: '@mojs/core/dist/mo.umd.js',
  lottie: 'lottie-web/build/player/lottie_light.min.js',
  autoanimate: '@formkit/auto-animate/index.min.js',
}
export function packageName(engine) {
  const path = runtimeFiles[engine]
  if (!path) return
  return path
    .split('/')
    .slice(0, path.startsWith('@') ? 2 : 1)
    .join('/')
}
const vendorSizes = new Map()
function vendorSize(path) {
  if (!vendorSizes.has(path))
    vendorSizes.set(path, gzipSync(readFileSync('node_modules/' + path), { level: 9 }).length)
  return vendorSizes.get(path)
}
export const sha = (s) => createHash('sha256').update(s).digest('hex')
export function json(value) {
  return JSON.stringify(value, null, 2) + '\n'
}
const safe = (text) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const cache = new Map()
// Opaque iframe origins and local file: ZIPs cannot import ES modules.
// Keep the exact pinned ESM library in its own classic script with the MIT notice.
let standaloneAnimate
function autoAnimateScript() {
  if (!standaloneAnimate) {
    const input = readFileSync('node_modules/' + runtimeFiles.autoanimate, 'utf8')
    standaloneAnimate = transformSync(input, {
      format: 'iife',
      globalName: 'FormKit',
      minify: true,
    }).code
    new Script(standaloneAnimate)
  }
  return standaloneAnimate
}
function tidy(code, parser) {
  // Keep shared templates hot without retaining thousands of one-off sources.
  if (cache.size >= 512 && !cache.has(code)) cache.delete(cache.keys().next().value)
  if (!cache.has(code))
    cache.set(
      code,
      format(code, { parser, printWidth: 95, semi: false, htmlWhitespaceSensitivity: 'ignore' }),
    )
  return cache.get(code)
}
export function dependencyTree(engine) {
  const deps = {}
  function include(id, parent = '') {
    let key = 'node_modules/' + id
    while (parent) {
      if (lock[parent + '/' + key]) {
        key = parent + '/' + key
        break
      }
      parent = parent.split('/node_modules/').slice(0, -1).join('/node_modules/')
    }
    if (deps[key]) return
    const row = lock[key]
    assert.ok(
      row?.integrity && row.resolved.startsWith('https://registry.npmjs.org/') && !row.hasInstallScript,
      key,
    )
    const { dev, optional, ...pkg } = row
    deps[key] = pkg
    for (const dep of Object.keys(row.dependencies || {})) include(dep, key)
  }
  include(engine)
  return deps
}
function packages(name, engine) {
  const deps = dependencyTree(engine)
  const pkg = {
    name,
    version: '1.0.0',
    private: true,
    dependencies: { [engine]: deps['node_modules/' + engine].version },
  }
  return {
    'package.json': json(pkg),
    'package-lock.json': json({
      name,
      version: pkg.version,
      lockfileVersion: 3,
      requires: true,
      packages: { '': pkg, ...deps },
    }),
  }
}

export function validate(examples) {
  const sources = [new Map(), new Map()]
  const titles = [new Map(), new Map()]
  assert.equal(new Set(examples.map((item) => item.id)).size, examples.length, 'Duplicate example ID')
  assert.equal(terms.size, items.length, 'Duplicate term')
  for (const item of examples) {
    assert.ok(modes.has(item.id), item.id + ' missing playback mode')
    assert.match(item.id, /^[a-t]\d{2,3}[a-z]$/)
    assert.ok(terms.has(item.pattern), item.pattern)
    assert.ok(
      ['scroll', 'press', 'input', 'hover', 'drag', 'view', 'focus'].includes(item.trigger),
      item.id,
    )
    assert.ok(
      [
        'explain',
        'feedback',
        'navigate',
        'prevent',
        'recover',
        'compare',
        'explore',
        'organize',
      ].includes(item.goal),
      item.id,
    )
    for (const i of [0, 1]) {
      const data = item.render((...pair) => pair[i])
      for (const key of ['title', 'instruction', 'why', 'caution', 'alt', 'html']) {
        assert.ok(
          typeof data[key] === 'string' && data[key].trim() && !data[key].includes('undefined'),
          item.id + ' missing ' + key,
        )
      }
      if (data.variant) assert.notEqual(data.variant.engine, data.engine)
      // Ignore accessibility labels, formatting and palette-only edits. The
      // rendered interaction is checked separately against decoded video.
      const key = sha(
        [data.html.replace(/\saria-label="[^"]*"/g, ''), data.css, data.js]
          .join('\n')
          .replace(/#[0-9a-f]{6}\b/gi, '#color')
          .replace(/\s+/g, ' ')
          .trim(),
      )
      const previous = sources[i].get(key)
      assert.ok(!previous, 'Duplicate demo source: ' + previous + ' and ' + item.id)
      sources[i].set(key, item.id)
      const title = data.title.trim()
      assert.ok(!titles[i].has(title), 'Ambiguous scenario title: ' + title)
      titles[i].set(title, item.id)
    }
  }
  assert.equal(modes.size, examples.length, 'Every demo needs one playback mode')
}

export function localize(item, locale, edition = 'published') {
  const t = (id, en) => (locale === 'id' ? id : en)
  if (item.draftTerm && edition !== 'v8') throw Error('Study-only draft: ' + item.id)
  const term = item.draftTerm ?? terms.get(item.pattern)
  const colors =
    edition !== 'classic'
      ? paletteFor(item, term.name, edition === 'v8' ? item.render((_, en) => en).title : '', edition)
      : undefined
  const data = item.render(t, colors)
  const previewMode = item.draftTerm ? item.mode : modes.get(item.id)
  if (previewMode === 'auto') {
    if (!item.mode) data.instruction = playbackCue(item.id, t)
    data.access = t(
      'Siapkan hasil akhir yang dapat dibaca tanpa gerak. Biarkan pengguna memilih kapan mengulang.',
      'Keep the final state readable with reduced motion. Let the viewer choose when to replay.',
    )
  }
  const summary = {
    previewMode,
    id: item.id,
    pattern: item.pattern,
    name: term.name,
    letter: item.pattern[0],
    title: data.title,
    alias: t(term.alias_id, term.name),
    description: t(term.description, term.description_en),
    application: t(term.use_case, term.use_case_en),
    technique: t(term.technique, term.technique_en),
    where: data.where || application(item.id, t),
    trigger: item.trigger,
    goal: item.goal,
    instruction: data.instruction,
    why: data.why,
    caution: data.caution,
    alt: data.alt,
    stages: steps(item, data, term, t),
    access: data.access || inclusive(item.trigger, t),
  }
  const alternatives = [data]
  if (data.variant)
    alternatives.push({
      ...data,
      ...data.variant,
      css: (data.css || '') + '\n' + (data.variant.css || ''),
    })
  const tags = [
    term.category,
    term.category_en,
    term.group,
    term.group_en,
    term.kind,
    term.kind_en,
    ...(data.plugins || []),
    ...(data.variant?.plugins || []),
  ].join(' ')
  if (colors) {
    for (const example of alternatives) {
      const css = example.css || ''
      example.css = css + '\n' + colorStyles(item.id, colors, css, example.html)
      // A close-up must show the same two corners as the full-size lesson.
      // Keep the crop in one place for cards, videos and standalone examples.
      if (colors.key === 'hoverli' && !item.series && (!item.chapter || item.chapter === 6)) {
        const engine = example.engine || (example.js ? 'js' : 'css')
        const crop = cardViewport(engine, item.id)
        if (crop && crop.width <= 600 && !css.includes('var(--texture')) {
          const { top, width, height } = crop
          example.css += `
  @media screen and (min-width: 44rem) and (min-height: 25rem) {
    body {background-size:${width}px ${height}px;background-position:center calc(50svh - ${240 - top}px)}
  }`
        }
      }
    }
  }
  return { summary, alternatives, aliases: data.aliases || '', tags, t, colors }
}

export async function buildPackage(summary, data, t, locale) {
  const engine = data.engine || (data.js ? 'js' : 'css')
  assert.ok(Object.hasOwn(labels, engine))
  const bundled = engine === 'autoanimate'
  const module = lessonRuntime(engine)
  const vendors = runtimeFiles[engine] && !bundled ? [runtimeFiles[engine]] : []
  const dependency = bundled ? undefined : packageName(engine)
  for (const plugin of data.plugins || []) {
    assert.match(plugin, /^[a-zA-Z0-9]+$/)
    vendors.push(`gsap/dist/${plugin}.min.js`)
  }
  const assets = {}
  if (module) assets['vendor.js'] = module.bytes
  for (const file of data.assets || []) {
    assert.match(file, /^[a-z0-9-]+\.(webp|avif|svg)$/)
    assets[file] = readFileSync('examples/art/' + file)
  }
  assets[font] = typeface
  const scripts = module
    ? '<script defer src="vendor.js"></script>'
    : bundled
      ? '<script defer src="auto-animate.js"></script>'
      : vendors
          .map((url) =>
            url.endsWith('.css')
              ? `<link rel="stylesheet" href="node_modules/${url}">`
              : `<script defer src="node_modules/${url}"></script>`,
          )
          .join('')
  const html = `<!doctype html>
    <html lang="${locale}"><head><meta charset="UTF-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${safe(summary.name)} · ${safe(summary.title)}</title>
    <link rel="stylesheet" href="styles.css">
    ${scripts}${data.js ? '<script defer src="main.js"></script>' : ''}</head><body>${data.html}</body></html>`
  assert.ok(
    !/https?:\/\/(?!www\.w3\.org\/2000\/svg)|javascript:|<iframe|<object|<embed|onerror=/i.test(html),
    summary.id + ' external page',
  )
  const version = module
    ? module.version
    : bundled
      ? lock['node_modules/@formkit/auto-animate'].version
      : dependency && lock['node_modules/' + dependency]?.version
  const spec = [labels[engine], version, ...(data.plugins || [])].filter(Boolean).join(' · ')
  const steps = vendors.length
    ? t(
        'Jalankan npm ci --ignore-scripts di folder ini, lalu buka index.html.',
        'Run npm ci --ignore-scripts in this folder and open index.html.',
      )
    : t(
        'Buka index.html di browser. Tidak perlu instalasi.',
        'Open index.html in a browser. No install needed.',
      )
  const license = (name) =>
    t(
      `Kode dan ilustrasi asli ${name} untuk latihan lokal. Ketentuan distribusi publik dan penggunaan komersial belum ditetapkan.`,
      `Original ${name} code and artwork for local practice. Public redistribution and commercial terms are pending.`,
    ) +
    (vendors.length
      ? '\n' +
        spec +
        ' · ' +
        (engine === 'gsap'
          ? 'https://gsap.com/community/standard-license/'
          : 'MIT · https://www.npmjs.com/package/' + dependency)
      : '') +
    (bundled ? '\n' + spec + ' · MIT · https://www.npmjs.com/package/@formkit/auto-animate' : '') +
    (module
      ? '\n' + spec + ' · ' + module.license + ' · https://www.npmjs.com/package/' + module.name
      : '') +
    '\nPlus Jakarta Sans · SIL Open Font License 1.1 · OFL.txt'
  const files = {
    'index.html': await tidy(html, 'html'),
    'styles.css': await tidy(baseStyle + '\n' + (data.css || ''), 'css'),
  }
  if (data.js) {
    const auto = summary.previewMode === 'auto'
    assert.equal(data.js.includes('setupPlayback('), auto, summary.id + ' playback registration')
    files['main.js'] = await tidy('"use strict"\n' + (auto ? playback : '') + data.js, 'babel')
    new Script(files['main.js'])
  }
  if (dependency) Object.assign(files, packages('ui-guide-' + summary.id, dependency))
  files['README.md'] =
    `# ${summary.name} · ${summary.title}\n\n${spec}\n\n${steps}\n\n${summary.instruction}\n\n${summary.why}\n\n${summary.caution}\n\n${summary.alt}\n\n${summary.access}\n\n${summary.stages.map((s, i) => i + 1 + '. ' + s).join('\n')}\n`
  // Keep original attribution in the source archives. The file hash identifies the recorded demo.
  files['LICENSE.txt'] = license('UI/UX Guide') + '\n'
  if (module) files['LICENSE.txt'] += module.notices
  if (bundled) {
    files['auto-animate.js'] = autoAnimateScript()
    files['LICENSE.txt'] += readFileSync('node_modules/@formkit/auto-animate/LICENSE', 'utf8')
  }
  if (engine === 'locomotive') {
    files['LICENSE.txt'] +=
      '\n' +
      readFileSync('examples/licenses/locomotive-scroll.txt', 'utf8') +
      '\n' +
      readFileSync('node_modules/lenis/LICENSE', 'utf8')
  } else if (
    dependency &&
    (dependency !== engine || ['aos', 'rellax', 'lenis', 'popmotion', 'scrollmagic'].includes(engine))
  ) {
    const name = ['svgjs', 'typedjs'].includes(engine)
      ? 'LICENSE.txt'
      : ['velocity', 'mojs', 'lottie', 'scrollmagic', 'popmotion'].includes(engine)
        ? 'LICENSE.md'
        : 'LICENSE'
    files['LICENSE.txt'] += '\n' + readFileSync('node_modules/' + dependency + '/' + name, 'utf8')
  }
  files['OFL.txt'] = fontLicense
  const dataFiles = Object.fromEntries(
    Object.entries(files).map(([file, content]) => [file, strToU8(content)]),
  )
  const contents = { ...dataFiles, ...assets }
  const hashes = Object.fromEntries(Object.entries(contents).map(([file, bytes]) => [file, sha(bytes)]))
  const revision = sha(json(hashes)).slice(0, 12)
  const source = { id: summary.id, locale, engine, revision, files, hashes }
  const archive = zipSync(
    { ...contents, [font]: [typeface, { level: 0 }] },
    { level: 8, mtime: new Date('2024-01-01T12:00:00') },
  )
  const meta = {
    engine,
    label: labels[engine],
    revision,
    spec,
    steps: data.technique
      ? steps + ' ' + t('Teknik demo', 'Demo technique') + ' · ' + data.technique
      : steps,
    license: license(siteName),
    assets: Object.keys(assets),
    archiveHash: sha(archive),
  }
  const runtime =
    (module?.size || 0) +
    (bundled ? gzipSync(standaloneAnimate, { level: 9 }).length : 0) +
    vendors.filter((p) => p.endsWith('.js')).reduce((n, p) => n + vendorSize(p), 0) +
    (files['main.js'] ? gzipSync(files['main.js'], { level: 9 }).length : 0)
  assert.ok(runtime < 90 * 1024, summary.id + ' runtime ' + runtime)
  const styles = vendors.filter((p) => p.endsWith('.css')).reduce((n, p) => n + vendorSize(p), 0)
  return { meta, archive, contents, source, vendors, runtime, styles }
}
