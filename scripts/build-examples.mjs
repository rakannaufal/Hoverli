import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { validate, localize, buildPackage, items, categories, sha } from './manifest.mjs'
import { examples } from '../examples/index.mjs'
import { cardViewport } from '../examples/engines.mjs'
import { topics, topicFor } from '../examples/topics.mjs'
import { packIndex, unpackIndex } from '../src/lib/search-index.mjs'
import { glyphFor, rowIcons } from '../examples/row-icons.mjs'
import { components } from '../examples/components.mjs'
import { record, provenance, finish } from './provenance.mjs'
import { creditedFile, noticeDocument } from './credits.mjs'

const checking = process.argv.includes('--check')
const refreshPosters = new Set(process.env.REFRESH_POSTERS?.split(','))
const bridge = readFileSync('scripts/bridge.js')
const compressed = (source) => gzipSync(source, { level: 9 }).length
const bridgeSize = compressed(bridge)
const locales = ['id', 'en']
const jobs = []
const entries = []
const list = []
const sizeReport = []
const engineFiles = new Set()
const save = (p, data) => {
  mkdirSync(join(p, '..'), { recursive: true })
  if (!existsSync(p) || !readFileSync(p).equals(Buffer.from(data))) writeFileSync(p, data)
  record(p)
}
validate(examples)
const credits = noticeDocument()
const subjects = new Map()
const componentLabels = components.map(([key, id, en, ids]) => {
  assert.ok(key && id && en && ids.length, 'Incomplete component group')
  for (const example of ids) {
    assert.ok(!subjects.has(example), 'Duplicate component assignment: ' + example)
    subjects.set(example, { key, id, en, order: subjects.size })
  }
  return { key, id, en }
})
assert.equal(new Set(componentLabels.map((c) => c.key)).size, componentLabels.length)
assert.equal(subjects.size, examples.length, 'Map one primary component per gallery example')
for (const id of rowIcons.keys()) assert.ok(subjects.has(id), 'Unknown example for row icon: ' + id)
const order = [
  'a01a',
  'b01a',
  'a05a',
  'b118a',
  'e01a',
  'b02a',
  'b105a',
  'o01a',
  'a09a',
  'd13a',
  'n01a',
  't24a',
]
const sorted = [...examples].sort(
  (a, b) => (order.indexOf(a.id) + 1 || 1000) - (order.indexOf(b.id) + 1 || 1000),
)
for (const [rank, item] of sorted.entries()) {
  const component = subjects.get(item.id)
  assert.ok(component, 'Missing component: ' + item.id)
  const topic = topicFor(item, component.key)
  const glyph = glyphFor(item)
  assert.ok(
    topics.some(([key]) => key === topic),
    'Missing topic: ' + item.id,
  )
  const pair = { copy: {} }
  for (const locale of locales) {
    const { summary, t, alternatives, aliases, tags } = localize(item, locale)
    const implementations = []
    for (const data of alternatives) {
      const { meta, source, archive, contents, vendors, runtime, styles } = await buildPackage(
        summary,
        data,
        t,
        locale,
      )
      const key = `${locale}/${item.id}/${meta.revision}`
      const output = `public/library/${key}`
      const target = `.preview/${key}`
      // Count the actual iframe document and bridge, including all declared artwork on a cold load.
      const entry = source.files['index.html']
        .replaceAll('src="node_modules/', 'src="../../../runtime/')
        .replaceAll('href="node_modules/', 'href="../../../runtime/')
        .replace('<head>', '<head><script src="../../../bridge.js"></script>')
      let js = runtime + bridgeSize
      let css = styles
      for (const path of vendors) {
        const { bytes, extra } = creditedFile(meta.engine, path)
        if (path.endsWith('.css')) css += extra
        else js += extra
        if (checking || engineFiles.has(path)) continue
        engineFiles.add(path)
        save('.preview/runtime/' + path, bytes)
      }
      const bundled = contents['vendor.js']
        ? 'vendor.js'
        : contents['auto-animate.js']
          ? 'auto-animate.js'
          : null
      const vendor = bundled && creditedFile(meta.engine, bundled, contents[bundled])
      if (vendor) js += vendor.extra
      const assetBytes = meta.assets.reduce(
        (sum, path) => sum + (path === 'vendor.js' ? 0 : contents[path].byteLength),
        0,
      )
      const total = js + css + compressed(entry) + compressed(contents['styles.css']) + assetBytes
      assert.ok(js <= 90 * 1024, key + ' preview JS: ' + js)
      assert.ok(total <= 250 * 1024, key + ' preview size: ' + total)
      sizeReport.push({ key, js, total, zip: archive.length, engine: meta.engine })
      implementations.push(meta)
      if (checking) continue
      for (const [file, buf] of Object.entries(contents)) {
        if (file === 'index.html') save(join(target, file), entry)
        else if (/\.(js|css|webp|avif|svg|woff2)$/.test(file)) {
          save(join(target, file), file === bundled ? vendor.bytes : buf)
          if (meta.assets.includes(file) && !file.endsWith('.woff2') && file !== 'vendor.js')
            save(join(target, file + '.json'), readFileSync('examples/art/' + file + '.json'))
        }
      }
      save(output + '/source.json', JSON.stringify(source))
      save(`${output}/${item.id}.zip`, archive)
      mkdirSync('examples/posters', { recursive: true })
      for (const [suffix, width, height] of [
        ['', 900, 480],
        ['-mobile', 390, 330],
      ]) {
        const poster = `examples/posters/${meta.revision}${suffix}.webp`
        const dest = output + '/poster' + suffix + '.webp'
        record(dest)
        record(poster)
        const prompt = `Original local browser rendering of UI/UX Guide ${item.id} (${locale}, ${meta.engine}), source revision ${meta.revision}. Captured at ${width} x ${height} by scripts/build-examples.mjs.`
        provenance(dest, prompt)
        provenance(poster, prompt)
        if (existsSync(poster) && !refreshPosters.has(meta.engine)) copyFileSync(poster, dest)
        else
          jobs.push({
            file: join(target, 'index.html'),
            engine: meta.engine,
            poster,
            dest,
            width,
            height,
          })
      }
    }
    const detail = { ...summary, topic, glyph, locale, implementations, rank }
    const body = JSON.stringify(detail)
    const version = sha(body).slice(0, 12)
    if (!checking) save(`public/library/${locale}/${item.id}/${version}.json`, body)
    assert.ok(gzipSync(body).length < 20 * 1024)
    entries.push({ id: locale + '-' + item.id, exampleId: item.id, version, detail })
    pair.copy[locale] = {
      title: summary.title,
      alias: summary.alias,
      description: summary.description,
      where: summary.where,
      version,
      revisions: implementations.map((impl) => impl.revision),
    }
    if (locale === 'id')
      Object.assign(pair, {
        id: item.id,
        name: summary.name,
        letter: summary.letter,
        aliases,
        topic,
        glyph,
        component: component.key,
        componentOrder: component.order,
        tags: [
          tags,
          component.id,
          component.en,
          ...topics.find(([key]) => key === topic).slice(1, 3),
        ].join(' '),
        goal: item.goal,
        trigger: item.trigger,
        engines: implementations.map((m) => m.engine),
      })
    else
      assert.deepEqual(
        pair.engines,
        implementations.map((m) => m.engine),
      )
  }
  list.push(pair)
}
// Keep both searchable titles, but only ship the active locale's detail and asset keys.
const indexes = {}
const glossaries = {}
const demonstrated = new Set(examples.map((item) => item.pattern))
for (const locale of locales) {
  const other = locale === 'id' ? 'en' : 'id'
  const terms = items.map((r) => [
    r.id,
    ...(demonstrated.has(r.id)
      ? []
      : [r.name, r.alias_id, locale === 'id' ? r.description : r.description_en]),
    locale === 'id' ? r.use_case : r.use_case_en,
    locale === 'id' ? r.technique : r.technique_en,
  ])
  // Include the text-only comparisons and split-screen recording hint without a second index.
  const facts = terms.filter(([id]) => demonstrated.has(id) || ['G36', 'N51', 'A24'].includes(id))
  indexes[locale] = JSON.stringify({ ...packIndex(list, locale), facts })
  assert.deepEqual(
    unpackIndex(JSON.parse(indexes[locale]), locale),
    list.map(({ copy, ...row }) => ({
      ...row,
      copy: {
        [locale]: copy[locale],
        [other]: { title: copy[other].title, alias: copy[other].alias },
      },
    })),
  )
  glossaries[locale] = JSON.stringify(terms)
  const bytes = [compressed(indexes[locale]), compressed(glossaries[locale])]
  console.log(locale, 'independent search indexes (gallery, glossary):', bytes, 'B gzip')
  assert.ok(Math.max(...bytes) <= 160 * 1024, 'Search index exceeds budget')
}
const indexBytes = Math.max(...locales.map((lang) => compressed(indexes[lang])))
console.log(
  `${examples.length} examples, ${sizeReport.length} localized packages; index ${indexBytes} B gzip; peak preview JS ${Math.max(...sizeReport.map((s) => s.js))} B gzip; largest preview ${Math.max(...sizeReport.map((s) => s.total))} B.`,
)

async function buildPosters() {
  let browser
  try {
    browser = await chromium.launch(
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
        ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
        : { channel: 'chrome' },
    )
    await Promise.all(
      Array.from({ length: Math.min(2, jobs.length) }, async () => {
        const page = await browser.newPage({
          viewport: { width: 900, height: 480 },
          deviceScaleFactor: 1,
          reducedMotion: 'no-preference',
        })
        page.setDefaultTimeout(90000)
        const errors = []
        page.on('pageerror', (e) => errors.push(e.message))
        page.on('requestfailed', (r) => errors.push(r.url()))
        await page.route('**/*', (route) =>
          route.request().url().startsWith('file:') ? route.continue() : route.abort(),
        )
        while (jobs.length) {
          const job = jobs.shift()
          await page.setViewportSize({ width: job.width, height: job.height })
          await page.goto(pathToFileURL(job.file).href + '#poster', { waitUntil: 'load' })
          await page.evaluate(async () => {
            await document.fonts.ready
            await Promise.all(
              [...document.images].filter((i) => i.hasAttribute('src')).map((i) => i.decode()),
            )
          })
          // Scroll timelines have no wall clock. Sample a representative in-between
          // state instead of flattening every layer to its final pose.
          const scrollSample = await page.evaluate(async () => {
            if (document.querySelector('canvas')?.hidden) throw Error('Demo renderer unavailable')
            const art = document.querySelector('[data-scroll-sample]')
            if (!art || !CSS.supports('animation-timeline:scroll(root block)')) return false
            scrollTo(
              0,
              (document.documentElement.scrollHeight - innerHeight) * Number(art.dataset.scrollSample),
            )
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            return true
          })
          // Reveal what differs between navigation transitions, not their common resting view.
          if (job.engine === 'barba') {
            await page.evaluate(async () => {
              document.querySelector('#go').click()
              await new Promise((resolve) => requestAnimationFrame(resolve))
              const animations = document.getAnimations()
              if (!animations.length) throw Error('Missing page transition')
              for (const animation of animations) {
                animation.pause()
                animation.currentTime = animation.effect.getTiming().duration * 0.24
              }
            })
          }
          const sample = scrollSample || job.engine === 'barba' || job.engine === 'waapi'
          const shot = await page.screenshot({ animations: sample ? 'allow' : 'disabled' })
          if (job.file.includes('/a01a/')) {
            assert.ok(
              await page.evaluate(
                () =>
                  document.querySelector('header').offsetWidth === document.documentElement.clientWidth,
              ),
              'Opening illustration must fill the frame',
            )
          }
          assert.equal(errors.length, 0, job.file + ' ' + errors.join('\n'))
          let bytes
          for (let quality = 86; quality >= 30; quality -= 7) {
            bytes = await sharp(shot).webp({ quality, effort: 5 }).toBuffer()
            if (bytes.length <= 28 * 1024) break
          }
          // Two-tone screen patterns often compress better without a lossy transform.
          if (bytes.length >= 32 * 1024) {
            const lossless = await sharp(shot).webp({ lossless: true, effort: 5 }).toBuffer()
            if (lossless.length < bytes.length) bytes = lossless
          }
          if (bytes.length >= 32 * 1024)
            bytes = await sharp(shot).webp({ quality: 18, effort: 6 }).toBuffer()
          assert.ok(bytes.length < 32 * 1024, job.file)
          save(job.poster, bytes)
          copyFileSync(job.poster, job.dest)
        }
        await page.close()
      }),
    )
  } finally {
    await browser?.close()
  }
}
if (!checking) {
  save('public/guide/third-party-notices.txt', credits)
  save('.preview/bridge.js', bridge)
  if (jobs.length) {
    console.log('Rendering missing posters:', jobs.length)
    await buildPosters()
  }
  // On opt-in media builds record only absent revisions. Feed the staged
  // manifest directly, before publishing it for Astro and the verifier.
  if (process.env.RECORD_CLIPS === '1') {
    const missing = entries.filter(({ detail }) =>
      detail.implementations.some(({ revision }) => !existsSync('examples/clips/' + revision + '.mp4')),
    )
    if (missing.length)
      execFileSync(process.execPath, ['scripts/clips.mjs'], {
        input: JSON.stringify(missing),
        stdio: ['pipe', 'inherit', 'inherit'],
        env: { ...process.env, CLIP_MANIFEST_STDIN: '1', CLIP_ENGINE: '' },
      })
  }
  for (const { detail } of entries) {
    for (const { revision, engine } of detail.implementations) {
      const output = 'public/library/' + detail.locale + '/' + detail.id + '/' + revision
      const thumb = output + '/card.webp'
      const clip = 'examples/clips/' + revision + '.mp4'
      if (!existsSync(thumb) || refreshPosters.has(engine)) {
        const poster = sharp(output + '/poster.webp')
        const region = cardViewport(engine)
        if (region) poster.extract(region)
        poster.resize(450, 240)
        let bytes = await poster.webp({ quality: 73 }).toBuffer()
        if (bytes.length > 4608) bytes = await poster.webp({ quality: 47 }).toBuffer()
        if (bytes.length > 4608) bytes = await poster.resize(360, 192).webp({ quality: 40 }).toBuffer()
        if (bytes.length > 4608 && region)
          bytes = await poster.resize(270, 144).webp({ quality: 30 }).toBuffer()
        save(thumb, bytes)
      }
      record(thumb)
      if (existsSync(clip)) save(output + '/preview.mp4', readFileSync(clip))
    }
  }
  const indexFiles = {}
  const termFiles = {}
  for (const locale of locales) {
    const index = indexes[locale]
    indexFiles[locale] = `/library/index-${sha(index).slice(0, 12)}.json`
    save('public' + indexFiles[locale], index)
    const data = glossaries[locale]
    const path = `/guide/${locale}-${sha(data).slice(0, 12)}.json`
    termFiles[locale] = path
    save('public' + path, data)
  }
  save('.generated/examples.json', JSON.stringify(entries))
  save('.generated/sizes.json', JSON.stringify(sizeReport))
  save(
    '.generated/config.json',
    JSON.stringify({
      categories,
      components: componentLabels,
      indexFiles,
      termFiles,
      readings: items.length - demonstrated.size,
      total: items.length,
    }),
  )
  finish()
  console.log('Built bilingual gallery and preview artifacts.')
}
