// Verify the visible card, including the crop and video teardown. A valid MP4 alone
// cannot prove that a particular search result played the correct recording.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { cardViewport } from '../examples/engines.mjs'
import { engines, folder, routes, PAGE_SIZE } from '../src/lib/shared.ts'
import { centerResult, checkBatch, checkLocales, context, launch } from './browser.mjs'

const subset = process.env.ONLY_EXAMPLES && new RegExp(process.env.ONLY_EXAMPLES)
const catalog = JSON.parse(readFileSync('.generated/examples.json')).filter(
  ({ detail }) => !subset || subset.test(detail.id),
)
assert.ok(catalog.length, 'No matching examples')
const records = new Map(catalog.map(({ detail }) => [detail.locale + '/' + detail.id, detail]))
const demos = new Set(catalog.map(({ detail }) => detail.id))
const count = Math.ceil(demos.size / PAGE_SIZE)
const pilot = process.argv.includes('--pilot')
assert.ok(!pilot || !subset, 'Choose either --pilot or ONLY_EXAMPLES')
// Filtered runs find each card by ID, independent of the order of the full gallery.
const pages = subset
  ? []
  : pilot
    ? new Set([1, Math.ceil(count / 2), count])
    : Array.from({ length: count }, (_, i) => i + 1)

async function measure(video) {
  const start = video.currentTime
  const moved = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), 3500)
    function frame() {
      if (video.currentTime !== start && video.readyState >= 2) {
        clearTimeout(timer)
        resolve(true)
      } else if (video.isConnected) video.requestVideoFrameCallback(frame)
    }
    video.requestVideoFrameCallback(frame)
  })
  await Promise.all(video.getAnimations().map((animation) => animation.finished))
  const rect = video.getBoundingClientRect()
  const media = video.closest('.card-media').getBoundingClientRect()
  return {
    src: new URL(video.currentSrc).pathname,
    playing:
      moved &&
      video.isConnected &&
      !video.paused &&
      !video.error &&
      Number(getComputedStyle(video).opacity) === 1,
    silent:
      video.muted && video.loop && video.playsInline && video.getAttribute('aria-hidden') === 'true',
    width: video.videoWidth,
    height: video.videoHeight,
    videos: document.querySelectorAll('video').length,
    frames: document.querySelectorAll('iframe').length,
    scale: rect.width / media.width,
    left: ((media.x - rect.x) / rect.width) * 900,
    top: ((media.y - rect.y) / rect.height) * 480,
  }
}

async function checkCard(page, detail, number, impl = detail.implementations[0]) {
  const { id, pattern, locale } = detail
  const { engine, revision } = impl
  const region = cardViewport(engine, id)
  const scale = region ? 900 / region.width : 1
  const row = page.locator('#results a.result[data-id="' + id + '"]')
  const base = '/library' + folder(detail, impl)
  await centerResult(row)
  const image = row.locator('.card-media img[src]')
  const poster = await image.evaluate(async (img) => {
    await img.decode()
    if (!img.naturalWidth || !img.naturalHeight) throw Error('Empty poster')
    return new URL(img.currentSrc).pathname
  })
  assert.equal(poster, base + '/card.webp')
  await row.hover()
  const video = await row.locator('video.playing').elementHandle()
  try {
    const state = await video.evaluate(measure)
    assert.equal(state.src, base + '/preview.mp4')
    assert.ok(
      state.playing && state.silent && state.videos === 1 && state.frames === 0,
      JSON.stringify(state),
    )
    assert.equal(state.width, 900)
    assert.equal(state.height, 480)
    assert.ok(
      Math.abs(state.scale - scale) < 0.01 &&
        Math.abs(state.left - (region?.left || 0)) < 1 &&
        Math.abs(state.top - (region?.top || 0)) < 1,
      JSON.stringify({ region, state }),
    )
    await page.mouse.move(0, 0)
    await page.waitForSelector('video', { state: 'detached' })
    assert.ok(await video.evaluate((v) => v.paused && !v.hasAttribute('src') && !v.isConnected), id)
    return {
      locale,
      page: number,
      pattern,
      id,
      engine,
      revision,
      scale: state.scale,
      width: state.width,
      height: state.height,
    }
  } finally {
    await video.dispose()
  }
}

const browser = await launch()
const report = {
  engine: browser.browserType().name(),
  version: browser.version(),
  cards: [],
  variants: [],
}
const failures = []
async function openPage() {
  const session = await context(browser, 1440, 960, { reducedMotion: 'no-preference' })
  session.page.setDefaultTimeout(10000)
  session.page.on('response', (response) => {
    if (response.status() >= 400)
      session.errors.push(response.status() + ' ' + new URL(response.url()).pathname)
  })
  return session
}

// Alternate scenarios and engines intentionally share one catalog slot. Verify
// that a targeted search replaces both the poster and the recording together.
async function checkVariants(locale) {
  const shown = new Set(
    report.cards.filter((row) => row.locale === locale).map(({ revision }) => revision),
  )
  const searches = { ...engines, css: 'CSS', motion: 'Motion.js' }
  const sampled = new Set()
  const sampledCrops = new Set()
  const jobs = []
  for (const { detail } of catalog) {
    if (detail.locale !== locale) continue
    for (const impl of detail.implementations) {
      if (shown.has(impl.revision)) continue
      if (pilot && impl === detail.implementations[0]) {
        // A new crop may affect a single example outside the sampled pages.
        const crop = JSON.stringify(cardViewport(impl.engine, detail.id))
        const variant = !sampled.has(impl.engine)
        if (!variant && sampledCrops.has(crop)) continue
        sampledCrops.add(crop)
        if (variant) sampled.add(impl.engine)
      }
      jobs.push({ detail, impl })
    }
  }
  for (let offset = 0; offset < jobs.length; offset += PAGE_SIZE) {
    let query
    try {
      const rows = await checkBatch(locale + ' variants ' + offset, openPage, async (page) => {
        const batch = []
        const res = await page.goto(routes(locale).gallery)
        assert.equal(res.status(), 200)
        for (const { detail, impl } of jobs.slice(offset, offset + PAGE_SIZE)) {
          query = detail.id + ' ' + searches[impl.engine]
          await page.fill('#search', query)
          await page.waitForFunction(
            ([id, engine]) => {
              const results = document.querySelectorAll('#results a.result')
              return (
                results.length === 1 &&
                results[0].dataset.id === id &&
                results[0].querySelector('.card-media').dataset.engine === engine
              )
            },
            [detail.id, impl.engine],
          )
          const card = await checkCard(page, detail, 1, impl)
          batch.push({ ...card, query })
        }
        return batch
      })
      report.variants.push(...rows)
      if (offset % (PAGE_SIZE * 5) === 0 || offset + PAGE_SIZE >= jobs.length)
        console.log(
          locale,
          Math.min(offset + PAGE_SIZE, jobs.length),
          jobs.length,
          'filtered previews checked',
        )
    } catch (error) {
      const failure = { locale, query, message: error.message.slice(0, 420) }
      failures.push(failure)
      console.error(failure)
    }
  }
}
try {
  await checkLocales(browser, async (locale) => {
    const seen = new Set()
    for (const number of pages) {
      let current
      try {
        const rows = await checkBatch(locale + ' page ' + number, openPage, async (page) => {
          const batch = []
          const res = await page.goto(routes(locale).list(number))
          assert.equal(res.status(), 200)
          const ids = await page
            .locator('#results a.result')
            .evaluateAll((list) => list.map((a) => a.dataset.id))
          assert.equal(ids.length, Math.min(PAGE_SIZE, demos.size - (number - 1) * PAGE_SIZE))
          for (const id of ids) {
            current = id
            const detail = records.get(locale + '/' + id)
            assert.ok(detail && !seen.has(detail.id), id)
            batch.push(await checkCard(page, detail, number))
          }
          assert.equal(new Set(batch.map((card) => card.id)).size, batch.length)
          return batch
        })
        report.cards.push(...rows)
        for (const card of rows) seen.add(card.id)
        if (number % 5 === 0 || number === count || pilot)
          console.log(locale, number, count, seen.size, 'hover playback checked')
      } catch (error) {
        const failure = { locale, number, current, message: error.message.slice(0, 420) }
        failures.push(failure)
        console.error(failure)
      }
    }
    if (!pilot && !subset && !failures.some((failure) => failure.locale === locale))
      assert.deepEqual(seen, demos)
    await checkVariants(locale)
  })
  assert.deepEqual(failures, [])
  // Preserve deterministic page order for downstream evidence and CSVs.
  for (const rows of [report.cards, report.variants])
    rows.sort((a, b) => Number(a.locale === 'en') - Number(b.locale === 'en'))
  const all = [...report.cards, ...report.variants]
  const revisions = new Set(all.map(({ revision }) => revision))
  assert.equal(revisions.size, all.length)
  if (!pilot) {
    assert.equal(report.cards.length, subset ? 0 : 2 * demos.size)
    assert.deepEqual(
      revisions,
      new Set(catalog.flatMap(({ detail }) => detail.implementations.map((impl) => impl.revision))),
    )
  }
  mkdirSync('test-results', { recursive: true })
  writeFileSync(
    'test-results/playback-' + report.engine + (pilot ? '-pilot' : subset ? '-subset' : '') + '.json',
    JSON.stringify(report),
  )
  console.log(report.cards.length, 'cards and', report.variants.length, 'variants played and released')
} finally {
  await browser.close()
}
