import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  constants,
  copyFileSync,
  mkdtempSync,
  rmSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { validate, localize, buildPackage, items, categories, sha } from './manifest.mjs'
import { examples } from '../examples/index.mjs'
import { published, retired } from '../examples/selection.mjs'
import { variations } from '../examples/v8/release.mjs'
import { cardViewport } from '../examples/engines.mjs'
import { topics, topicFor } from '../examples/topics.mjs'
import {
  packIndex,
  unpackIndex,
  compactIndex,
  expandIndex,
  versionBlock,
  inlineMedia,
} from '../src/lib/search-index.mjs'
import { searchBudget } from './read-index.mjs'
import { reading } from '../src/lib/shared.ts'
import { glyphFor, rowIcons } from '../examples/row-icons.mjs'
import { components } from '../examples/components.mjs'
import { record, provenance, finish } from './provenance.mjs'
import { creditedFile, noticeDocument } from './credits.mjs'
import { formerPages } from './former-pages.mjs'

const checking = process.argv.includes('--check')
// Capture from the exact preview documents without replacing the live catalogue mid-render.
const rerecord = process.argv[2] === '--rerecord'
const capturing = rerecord || process.argv[2] === '--media'
const selection = new Set(capturing ? process.argv.slice(3) : [])
if (rerecord) assert.ok(selection.size, 'Specify the individual demos to record again')
const previews = capturing ? mkdtempSync(join(tmpdir(), 'hoverli-media-')) : '.preview'
if (capturing) process.on('exit', () => rmSync(previews, { recursive: true, force: true }))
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
const changedPosters = new Set()
// Prefer independent copy-on-write files when the filesystem offers them.
function publishMedia(source, destination, bytes) {
  record(destination)
  if (existsSync(destination) && readFileSync(destination).equals(bytes ?? readFileSync(source)))
    return false
  mkdirSync(join(destination, '..'), { recursive: true })
  copyFileSync(source, destination, constants.COPYFILE_FICLONE)
  return true
}
const save = (p, data) => {
  mkdirSync(join(p, '..'), { recursive: true })
  if (!existsSync(p) || !readFileSync(p).equals(Buffer.from(data))) writeFileSync(p, data)
  record(p)
}
validate(examples)
const expansionMedia = new Set(variations.map((item) => item.id))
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
const sorted = [...published].sort(
  (a, b) => (order.indexOf(a.id) + 1 || 1000) - (order.indexOf(b.id) + 1 || 1000),
)
for (const [rank, item] of sorted.entries()) {
  const separatelyRecorded = item.chapter || expansionMedia.has(item.id)
  if (capturing && (separatelyRecorded || (selection.size && !selection.has(item.id)))) continue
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
      const target = join(previews, key)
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
        save(join(previews, 'runtime', path), bytes)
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
      const crop = cardViewport(meta.engine, item.id)
      sizeReport.push({ key, js, total, zip: archive.length, engine: meta.engine, crop })
      implementations.push(meta)
      if (checking) continue
      for (const [file, buf] of Object.entries(contents)) {
        if (file === 'index.html') save(join(target, file), entry)
        else if (file.endsWith('.woff2'))
          publishMedia(join('public/fonts', file), join(target, file), buf)
        else if (meta.assets.includes(file) && file !== 'vendor.js') {
          publishMedia(join('examples/art', file), join(target, file), buf)
          save(join(target, file + '.json'), readFileSync('examples/art/' + file + '.json'))
        } else if (/\.(js|css)$/.test(file))
          save(join(target, file), file === bundled ? vendor.bytes : buf)
      }
      if (!capturing) {
        save(output + '/source.json', JSON.stringify(source))
        save(`${output}/${item.id}.zip`, archive)
      }
      mkdirSync('examples/posters', { recursive: true })
      for (const [suffix, width, height] of [
        ['', 900, 480],
        ['-mobile', 390, 330],
      ]) {
        const poster = `examples/posters/${meta.revision}${suffix}.webp`
        const dest = output + '/poster' + suffix + '.webp'
        record(poster)
        const useCapture =
          separatelyRecorded &&
          existsSync(poster) &&
          existsSync(poster + '.json') &&
          !refreshPosters.has(meta.engine)
        const prompt = useCapture
          ? JSON.parse(readFileSync(poster + '.json', 'utf8')).prompt
          : `Original local browser rendering of UI/UX Guide ${item.id} (${locale}, ${meta.engine}), source revision ${meta.revision}. Captured at ${width} x ${height} by scripts/build-examples.mjs.`
        if (!capturing) provenance(dest, prompt)
        provenance(poster, prompt)
        if (existsSync(poster) && !refreshPosters.has(meta.engine)) {
          if (!capturing && publishMedia(poster, dest) && !suffix) changedPosters.add(dest)
        } else
          jobs.push({
            id: item.id,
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
    entries.push({ id: locale + '-' + item.id, exampleId: item.id, version: '', detail })
    pair.copy[locale] = {
      title: summary.title,
      alias: summary.alias,
      description: summary.description,
      where: summary.application,
      version: '',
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
function renderClips() {
  const queue = rerecord
    ? entries
    : entries.filter(({ detail }) =>
        detail.implementations.some(
          ({ revision }) => !existsSync('examples/clips/' + revision + '.mp4'),
        ),
      )
  if (queue.length)
    execFileSync(process.execPath, ['scripts/clips.mjs', ...(rerecord ? selection : [])], {
      input: JSON.stringify(queue),
      stdio: ['pipe', 'inherit', 'inherit'],
      env: { ...process.env, CLIP_MANIFEST_STDIN: '1', CLIP_PREVIEWS: previews, CLIP_ENGINE: '' },
    })
}
if (capturing) {
  assert.ok(entries.length, 'No matching demos for capture')
  for (const id of selection)
    assert.ok(
      entries.some((row) => row.exampleId === id),
      id,
    )
  save(join(previews, 'bridge.js'), bridge)
  console.log(entries.length, 'localized demos;', jobs.length, 'posters to render')
  if (jobs.length) await buildPosters()
  renderClips()
  process.exit(0)
}
for (const entry of entries) {
  const d = entry.detail
  const body = JSON.stringify(d)
  entry.version = sha(body).slice(0, 12)
  list[d.rank].copy[d.locale].version = entry.version
  assert.ok(gzipSync(body).length < 20 * 1024)
  if (!checking) save(`public/library/${d.locale}/${d.id}/${entry.version}.json`, body)
}
// Keep both searchable titles, but only ship the active locale's detail and asset keys.
const indexes = {}
const chunks = {}
const choiceFiles = {}
const glossaries = {}
const termsByLocale = {}
const demonstrated = new Set(published.map((item) => item.pattern))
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
  termsByLocale[locale] = terms
  // Include the text-only comparisons and split-screen recording hint without a second index.
  const facts = terms.filter(([id]) => demonstrated.has(id) || ['G36', 'N51', 'A24'].includes(id))
  const packed = { ...packIndex(list, locale), facts }
  function blocks(source) {
    const versions = []
    for (let start = 0; start < source.length; start += versionBlock * 8) {
      const bytes = JSON.stringify(source.slice(start, start + versionBlock * 8))
      const path = '/library/versions-' + sha(bytes).slice(0, 12) + '.json'
      chunks[path] = bytes
      versions.push(path)
    }
    return versions
  }
  const versions = blocks(packed.version)
  const media = blocks(packed.revisions.slice(inlineMedia * 8))
  const data = compactIndex(packed, versions)
  data.revisions = packed.revisions.slice(0, inlineMedia * 8)
  indexes[locale] = JSON.stringify({ ...data, media })
  const { media: paths, ...unpacked } = expandIndex(JSON.parse(indexes[locale]))
  unpacked.revisions += paths.map((path) => JSON.parse(chunks[path])).join('')
  assert.equal(unpacked.revisions, packed.revisions)
  assert.deepEqual(unpacked.facts.slice().sort(), facts.slice().sort())
  assert.deepEqual(
    unpackIndex(
      { ...unpacked, version: versions.map((path) => JSON.parse(chunks[path])).join('') },
      locale,
    ),
    list.map(({ copy, ...row }) => ({
      ...row,
      copy: {
        [locale]: copy[locale],
        [other]: { title: copy[other].title, alias: copy[other].alias },
      },
    })),
  )
  glossaries[locale] = JSON.stringify(terms)
  const total = searchBudget(indexes[locale], (path) => chunks[path])
  const glossary = compressed(glossaries[locale])
  console.log(locale, 'search bytes gzip', { total, glossary })
  assert.ok(glossary <= 160 * 1024, 'Glossary exceeds budget')
}
// Also used to recover by ID when an open gallery outlives its version blocks.
for (const locale of locales) {
  const other = locale === 'id' ? 'en' : 'id'
  const choices = list.map(({ id, name, copy, engines }) => [
    id,
    name + ' · ' + copy[locale].title,
    copy[locale].version,
    engines,
    copy[locale].revisions,
    copy[other].revisions,
  ])
  const guideHash = (term) => sha(JSON.stringify(reading(term))).slice(0, 12)
  for (const [i, term] of termsByLocale[locale].entries()) {
    if (term.length !== 6) continue
    choices.push([
      term[0],
      term[1],
      '',
      ['guide'],
      [guideHash(term)],
      [guideHash(termsByLocale[other][i])],
    ])
  }
  const data = JSON.stringify(choices)
  const path = '/library/choices-' + sha(data).slice(0, 12) + '.json'
  choiceFiles[locale] = path
  chunks[path] = data
}
const indexBytes = Math.max(...locales.map((lang) => compressed(indexes[lang])))
if (checking) {
  mkdirSync('test-results', { recursive: true })
  writeFileSync('test-results/content-revisions.json', JSON.stringify(sizeReport))
}
console.log(
  `${published.length} examples, ${sizeReport.length} localized packages; index ${indexBytes} B gzip; peak preview JS ${Math.max(...sizeReport.map((s) => s.js))} B gzip; largest preview ${Math.max(...sizeReport.map((s) => s.total))} B.`,
)

async function buildPosters() {
  let browser
  try {
    const workers = Number(process.env.POSTER_WORKERS || 4)
    assert.ok(Number.isInteger(workers) && workers >= 1 && workers <= 4)
    browser = await chromium.launch(
      process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
        ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
        : { channel: 'chrome' },
    )
    await Promise.all(
      Array.from({ length: Math.min(workers, jobs.length) }, async () => {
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
          // Chromium keeps the previous document for an identical fragment URL.
          // Mobile and desktop must start before any simulated interaction.
          const url = pathToFileURL(job.file).href + '#poster'
          const response = page.url() === url ? await page.reload() : await page.goto(url)
          assert.ok(response?.ok(), 'Poster document did not load: ' + job.file)
          await page.evaluate(async () => {
            await document.fonts.ready
            await Promise.all(
              [...document.images].filter((i) => i.hasAttribute('src')).map((i) => i.decode()),
            )
          })
          // Scroll timelines have no wall clock. Sample a representative in-between
          // state instead of flattening every layer to its final pose.
          const scrollSample = await page.evaluate(async (id) => {
            if (document.querySelector('canvas')?.hidden) throw Error('Demo renderer unavailable')
            const art = document.querySelector('[data-scroll-sample]')
            const progress = { a01b: 0.5, a03a: 0.61, a33a: 0.61, a38a: 0.12, a62a: 1 }[id]
            if (id === 'a10a') {
              const last = document.querySelector('article:last-child')
              scrollBy(0, last.getBoundingClientRect().top - innerHeight * 0.28)
            } else if (id === 'a02a') {
              document.querySelector('tbody tr:nth-child(4)').scrollIntoView()
            } else if (id === 'c29b' || id === 'c84a') {
              document.querySelector('#go').click()
            } else {
              if (
                progress === undefined &&
                (!art || !CSS.supports('animation-timeline:scroll(root block)'))
              )
                return false
              scrollTo(
                0,
                (document.documentElement.scrollHeight - innerHeight) *
                  (progress ?? Number(art.dataset.scrollSample)),
              )
            }
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            if (id === 'a01b') for (const a of document.getAnimations()) a.finish()
            return true
          }, job.id)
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
          // Show the state that teaches the pattern, even on a fast local drive.
          if (job.id === 'c02a') {
            await page.locator('#go').evaluate((button) => {
              button.click()
              const article = document.querySelector('article[aria-busy=true]')
              const timer = article?.getAnimations()[0]
              if (!timer) throw Error('Skeleton did not enter its loading state')
              timer.pause()
              timer.currentTime = 400
            })
          }
          if (job.id === 'c609a' || job.id === 'c628a') {
            await page.locator('#action').evaluate((button) => button.click())
            if (job.id === 'c628a') {
              await page.waitForSelector('li .failed', { timeout: 5000 })
              assert.deepEqual(await page.locator('li small').allTextContents(), ['1×', '1×', '1×'])
              await page.locator('#action').blur()
            } else {
              await page.locator('.busy').evaluate((node) => {
                const [shine] = node.getAnimations()
                shine.pause()
                shine.currentTime = 360
              })
            }
          }
          if (job.id === 'e857a' || job.id === 'e624a') await page.evaluate(() => window.paint(0.66))
          const sample =
            scrollSample ||
            job.id === 'c02a' ||
            job.id === 'c609a' ||
            job.engine === 'barba' ||
            job.engine === 'waapi'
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
          if (!capturing && publishMedia(job.poster, job.dest)) changedPosters.add(job.dest)
          if (jobs.length && jobs.length % 500 === 0) console.log(jobs.length, 'posters left')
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
    if (process.env.VERCEL === '1') {
      const missing = jobs.slice(0, 24).map(({ id, engine, poster }) => ({ id, engine, poster }))
      throw Error('Missing recorded Vercel posters: ' + JSON.stringify(missing))
    }
    console.log('Rendering missing posters:', jobs.length)
    await buildPosters()
  }
  // On opt-in media builds record only absent revisions. Feed the staged
  // manifest directly, before publishing it for Astro and the verifier.
  if (process.env.RECORD_CLIPS === '1') renderClips()
  // A crop is presentation metadata. It can change without changing the ZIP revision.
  const previousCrops = new Map()
  if (existsSync('.generated/sizes.json'))
    for (const { key, crop } of JSON.parse(readFileSync('.generated/sizes.json')))
      if (crop) previousCrops.set(key, JSON.stringify(crop))
  for (const { detail } of entries) {
    for (const { revision, engine } of detail.implementations) {
      const key = detail.locale + '/' + detail.id + '/' + revision
      const output = 'public/library/' + key
      const region = cardViewport(engine, detail.id)
      const thumb = output + '/card.webp'
      const clip = 'examples/clips/' + revision + '.mp4'
      // A retake can change the still without changing the lesson revision.
      if (
        !existsSync(thumb) ||
        previousCrops.get(key) !== JSON.stringify(region) ||
        changedPosters.has(output + '/poster.webp') ||
        refreshPosters.has(engine)
      ) {
        const poster = sharp(output + '/poster.webp')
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
      assert.ok(
        existsSync(clip),
        'Missing ' + clip + ' for ' + detail.id + '. Run npm run content:media.',
      )
      const bytes = readFileSync(clip)
      assert.ok(bytes.length > 1000 && bytes.length <= 160 * 1024, clip)
      assert.equal(bytes.toString('ascii', 4, 8), 'ftyp', clip)
      publishMedia(clip, output + '/preview.mp4', bytes)
    }
  }
  const indexFiles = {}
  const termFiles = {}
  for (const [path, data] of Object.entries(chunks)) save('public' + path, data)
  for (const locale of locales) {
    const index = indexes[locale]
    indexFiles[locale] = `/library/index-${sha(index).slice(0, 12)}.json`
    save('public' + indexFiles[locale], index)
    const data = glossaries[locale]
    const path = `/guide/${locale}-${sha(data).slice(0, 12)}.json`
    termFiles[locale] = path
    save('public' + path, data)
  }
  save('public/library/current.json', JSON.stringify(choiceFiles))
  save('.generated/examples.json', JSON.stringify(entries))
  save('.generated/sizes.json', JSON.stringify(sizeReport))
  save(
    '.generated/config.json',
    JSON.stringify({
      categories,
      components: componentLabels,
      indexFiles,
      choiceFiles,
      termFiles,
      retired,
      movedPages: formerPages(list, termsByLocale.id),
      readings: items.length - demonstrated.size,
      total: items.length,
    }),
  )
  finish()
  console.log('Built bilingual gallery and preview artifacts.')
}
