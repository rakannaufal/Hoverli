import { patternKey } from '../src/lib/pattern-key.mjs'
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { launch, context, site } from './browser.mjs'
import { PAGE_SIZE, routes } from '../src/lib/shared.ts'
import { compactIndex, packIndex, unpackIndex } from '../src/lib/search-index.mjs'
import { readIndex } from '../scripts/read-index.mjs'

const browser = await launch('chromium')
const config = JSON.parse(readFileSync('.generated/config.json'))
const sources = Object.fromEntries(
  ['id', 'en'].map((lang) => [lang, unpackIndex(readIndex(config.indexFiles[lang]), lang)]),
)
const KiB = 1024,
  zip = (data) => gzipSync(data, { level: 9 }).byteLength
const summary = (values) => {
  const sorted = [...values].sort((a, b) => a - b)
  const n = sorted.length
  return {
    n,
    median: sorted[Math.floor(n / 2)],
    p95: sorted[Math.ceil(0.95 * n) - 1],
    worst: sorted[n - 1],
  }
}
const report = {
  browser: browser.version(),
  profile: { latencyMs: 150, downMbps: 1.6, upKbps: 750, cpuSlowdown: 4 },
  routes: [],
  search: [],
  budgets: {},
  firstSearch: Object.fromEntries(
    ['id', 'en'].map((lang) => {
      const core = readFileSync('public' + config.indexFiles[lang])
      const total = JSON.parse(core).parts.reduce(
        (sum, part) => sum + zip(readFileSync('public' + part)),
        zip(core),
      )
      return [lang, { total, target: 160 * KiB, withinTarget: total <= 160 * KiB }]
    }),
  ),
  index: Math.max(
    ...['id', 'en'].map((lang) =>
      Math.max(
        zip(readFileSync('public' + config.indexFiles[lang])),
        ...JSON.parse(readFileSync('public' + config.indexFiles[lang])).parts.map((part) =>
          zip(readFileSync('public' + part)),
        ),
        zip(readFileSync('public' + config.termFiles[lang])),
      ),
    ),
  ),
  errors: [],
}
const check = (valid, message) => {
  if (!valid) report.errors.push(message)
}

function budget(resources, pageType, expectFrame) {
  const group = () => ({ js: 0, css: 0, html: 0, images: 0, fonts: 0, index: 0, total: 0 })
  const shell = group(),
    demo = group()
  const frameEntry = resources.find((r) => r.frame && r.path.endsWith('/index.html'))
  for (const { path, frame, body } of resources) {
    const out = frame ? demo : shell
    const extension = path.match(/\.(js|css|html)$/)
    const key = /\.woff2?$/.test(path)
      ? 'fonts'
      : extension
        ? extension[1]
        : /\.(?:svg|webp|avif)$/.test(path)
          ? 'images'
          : 'html'
    const bytes = key === 'images' || key === 'fonts' ? body.byteLength : zip(body)
    if (!frame && key === 'js')
      assert.doesNotMatch(
        body.toString(),
        /MotionPathPlugin|ScrollTrigger|node_modules\/gsap|AnimeJS|MotionValue|better-auth|Duplicate row icon/,
        path,
      )
    if (key === 'fonts') {
      // The UI alternates must never change a standalone lesson's font or revision.
      const font = frame ? 'plus-jakarta-sans-latin.woff2' : 'hoverli-lipat.woff2'
      if (frame) assert.ok(expectFrame && frameEntry)
      assert.equal(path, frame ? frameEntry.path.replace(/index\.html$/, font) : '/fonts/' + font)
      assert.ok(body.equals(readFileSync('public/fonts/' + font)))
    }
    if (
      !frame &&
      !(pageType === 'account' && path === '/api/auth/status') &&
      !(pageType === 'contact' && path === '/api/contact')
    )
      check(!/\/api\/|\/runtime\/|\.json$/.test(path), 'Unexpected shell request ' + path)
    if (frame && pageType !== 'heavy' && pageType !== 'motion')
      check(!path.startsWith('/runtime/'), 'Unexpected animation runtime ' + path)
    out[key] += bytes
    out.total += bytes
  }
  assert.ok(!resources.some((r) => r.path.includes('/art/sea-')))
  assert.equal(
    resources.filter((r) => r.path === '/art/controls.webp').length,
    Number(['home', 'contact'].includes(pageType)),
  )
  const fonts = resources.filter((r) => r.path.endsWith('.woff2'))
  assert.equal(fonts.filter((r) => !r.frame).length, 1)
  assert.equal(fonts.filter((r) => r.frame).length, Number(expectFrame))
  check(demo.fonts <= 28 * KiB, pageType + ' demo fonts exceed limit')
  assert.equal(
    resources.some((r) => r.path.startsWith('/guide/')),
    false,
  )
  assert.equal(
    resources.filter((r) => r.path.includes('/poster')).length,
    pageType === 'home' ? 3 : Number(expectFrame),
  )
  assert.equal(
    resources.some((r) => r.path.endsWith('.mp4')),
    false,
  )
  if (['gallery', 'category'].includes(pageType))
    assert.ok(resources.some((r) => r.path.endsWith('/card.webp')))
  assert.equal(
    resources.filter((r) => r.frame && r.path.endsWith('/index.html')).length,
    Number(expectFrame),
  )
  assert.equal(resources.filter((r) => r.frame && r.path === '/bridge.js').length, Number(expectFrame))
  for (const [key, limit] of Object.entries({
    js: 35,
    css: 15,
    html: 40,
    images: 80,
    fonts: 28,
    index: 160,
    total: 180,
  }))
    check(shell[key] <= limit * KiB, pageType + ' shell ' + key + ' exceeds limit')
  check(demo.js <= 90 * KiB && demo.total <= 250 * KiB, pageType + ' demo runtime exceeds budget')
  const total = shell.total + demo.total
  if (pageType === 'home') check(total <= 180 * KiB, 'Landing page exceeds limit')
  return { shell, demo, total }
}
async function capture(response, readBody) {
  const { origin, pathname: path } = new URL(response.url())
  const frame = origin !== new URL(site).origin
  assert.ok(
    response.status() === 200 || (!readBody && response.status() === 304),
    'Unexpected HTTP status ' + response.status() + ' for ' + path,
  )
  const body = readBody ? await response.body() : null
  await response.finished()
  const { responseHeadersSize, responseBodySize } = await response.request().sizes()
  return {
    frame,
    path,
    body,
    wire: responseHeadersSize + (response.status() === 304 ? 0 : responseBodySize),
  }
}
async function profiles(width, lang, pageType) {
  const urls = routes(lang)
  const pathName = {
    home: urls.root,
    account: urls.account,
    contact: urls.contact,
    readings: urls.list(1 + Math.ceil(sources[lang].length / PAGE_SIZE)),
    gallery: urls.gallery,
    category: urls.category('A'),
    detail: urls.detail('a01a'),
    heavy: urls.detail('a29a', 'preview', 'gsap'),
    motion: urls.detail('b118a', 'preview', 'motion'),
  }[pageType]
  const expectFrame = ['detail', 'heavy', 'motion'].includes(pageType)
  const samples = { cold: [], warm: [] }

  for (let i = 0; i < 5; i++) {
    const { ctx, page, errors } = await context(browser, width, width === 390 ? 844 : 900)
    const session = await ctx.newCDPSession(page)
    await session.send('Network.enable')
    await session.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: 1600000 / 8,
      uploadThroughput: 750000 / 8,
      connectionType: 'cellular4g',
    })
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await page.addInitScript(() => {
      window.guidePerf = { lcp: 0, cls: 0, longest: 0 }
      for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask'])
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (type === 'largest-contentful-paint') window.guidePerf.lcp = Math.round(e.startTime)
            if (type === 'layout-shift' && !e.hadRecentInput) window.guidePerf.cls += e.value
            if (type === 'longtask')
              window.guidePerf.longest = Math.max(window.guidePerf.longest, e.duration)
          }
        }).observe({ type, buffered: true })
    })

    for (const cache of ['cold', 'warm']) {
      const readBody = i === 0 && cache === 'cold'
      const requests = []
      const collect = (response) =>
        requests.push(capture(response, readBody).catch((error) => ({ error })))
      page.on('response', collect)
      if (cache === 'cold') await page.goto(pathName, { timeout: 30000 })
      else await page.reload({ timeout: 30000 })
      if (expectFrame) await page.waitForSelector('#stage[data-state=ready]', { timeout: 12000 })
      const readyMs = expectFrame ? await page.evaluate(() => Math.round(performance.now())) : null
      await page.waitForFunction(() => window.guidePerf.lcp > 0, null, { timeout: 10000 })
      await page.waitForTimeout(350)
      assert.equal(await page.locator('audio,video').count(), 0)
      assert.equal(await page.locator('iframe').count(), Number(expectFrame))
      page.off('response', collect)
      const resources = await Promise.all(requests)
      const failed = resources.find((r) => r.error)
      if (failed) throw failed.error
      const origin = expectFrame ? await page.getAttribute('.gallery', 'data-preview') : null
      if (expectFrame) assert.ok(page.frames().some((f) => f.url().startsWith(origin + '/')))
      else assert.ok(!resources.some((r) => r.frame))
      const sample = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0]
        return { ...window.guidePerf, load: Math.round(nav.loadEventEnd) }
      })
      sample.ready = readyMs
      sample.shellTransfer = resources.filter((r) => !r.frame).reduce((n, r) => n + r.wire, 0)
      sample.demoTransfer = resources.filter((r) => r.frame).reduce((n, r) => n + r.wire, 0)
      sample.transfer = sample.shellTransfer + sample.demoTransfer
      samples[cache].push(sample)
      if (readBody) {
        const result = budget(resources, pageType, expectFrame, lang)
        report.budgets[pageType + '-' + lang + '-' + width] = {
          ...result,
          requests: resources.map(({ frame, path, wire }) => ({ frame, path, wire })),
        }
        console.log(pathName, width, 'budget bytes', JSON.stringify(result))
      }
    }
    assert.deepEqual(errors, [])
    await ctx.close()
  }
  const route = { lang, width, pageType, pathName, samples }
  for (const cache of Object.keys(samples))
    route[cache] = Object.fromEntries(
      [
        'load',
        'lcp',
        'cls',
        'longest',
        'transfer',
        'shellTransfer',
        'demoTransfer',
        ...(expectFrame ? ['ready'] : []),
      ].map((k) => [k, summary(samples[cache].map((s) => s[k]))]),
    )
  console.log(
    pathName,
    width,
    'cold and warm LCP',
    route.cold.lcp,
    route.warm.lcp,
    'CLS max',
    route.cold.cls.worst,
  )
  check(
    route.cold.cls.worst < 0.1 && route.warm.cls.worst < 0.1,
    'Layout shift exceeds 0.1 on ' + pathName + ' at ' + width,
  )
  check(route.cold.lcp.p95 < 2500, 'Cold LCP exceeds 2.5s on ' + pathName + ' at ' + width)
  if (['home', 'account', 'contact'].includes(pageType))
    check(
      route.cold.transfer.worst < 180 * KiB,
      'HTTP transfer exceeds 180 KiB on ' + pathName + ' at ' + width,
    )
  report.routes.push(route)
}
async function benchmark(lang, count) {
  const source = sources[lang]
  const { ctx, page, errors } = await context(browser, lang === 'id' ? 1440 : 390, 860)
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url())
  })
  if (count > source.length) {
    const originals = new Map()
    const facts = readIndex(config.indexFiles[lang]).facts
    const terms = new Map(facts.map(([id, use, technique]) => [id, [use, technique]]))
    const synthetic = Array.from({ length: count }, (_, i) => {
      const original = source[i % source.length]
      if (i < source.length) return original
      const index = i - source.length
      const id = 'Z' + String(10000 + index) + 'z'
      facts.push([patternKey(id), ...terms.get(patternKey(original.id).toUpperCase())])
      originals.set(id.toLowerCase(), original.id)
      return { ...original, id: id.toLowerCase(), name: original.name + ' ' + index }
    })
    await page.route('**/library/index-*.json', (route) =>
      route.fulfill({
        json: compactIndex(
          {
            ...packIndex(synthetic, lang),
            facts,
          },
          JSON.parse(readFileSync('public' + config.indexFiles[lang])).versions,
        ),
      }),
    )
    // Synthetic scenarios reuse the original revision and its real thumbnail.
    await page.route('**/library/**/card.webp', (route) => {
      const url = new URL(route.request().url())
      const path = url.pathname.split('/')
      const original = originals.get(path[3])
      if (!original) return route.continue()
      path[3] = original
      url.pathname = path.join('/')
      return route.continue({ url: url.href })
    })
  }
  await page.goto(routes(lang).gallery)
  await page.evaluate((size) => {
    document.querySelector('.gallery').dataset.total = size
  }, count)
  const start = performance.now()
  await page.fill('#search', 'pinned')
  await page.waitForFunction(
    () =>
      document.querySelector('#query-status').hidden &&
      !document.querySelector('#results').hasAttribute('aria-busy') &&
      document.querySelector('#results').textContent.includes('Pinned Section'),
  )
  const firstMs = Math.round(performance.now() - start)
  const result = await page.evaluate(
    async ({ lang }) => {
      const labels =
        lang === 'id'
          ? ['gulir', 'animasi', 'tombol', 'daftar', 'panel', 'pola', 'teks', 'layar', 'ubah', 'bentuk']
          : [
              'scroll',
              'motion',
              'button',
              'list',
              'panel',
              'design',
              'text',
              'screen',
              'change',
              'morph',
            ]
      const output = []
      const list = document.querySelector('#results')
      const field = document.querySelector('#search')
      for (let i = 0; i < 50; i++) {
        const value = labels[i % labels.length]
        const start = performance.now()
        const done = new Promise((resolve) => {
          const observer = new MutationObserver(() => {
            observer.disconnect()
            requestAnimationFrame(() => resolve(performance.now() - start))
          })
          observer.observe(list, { childList: true })
        })
        field.value = value
        field.dispatchEvent(new Event('input', { bubbles: true }))
        output.push(Math.round(await done))
        const rows = list.querySelectorAll('a.result').length
        if (rows > 40) throw Error('Too many rows')
        if (document.querySelectorAll('#pages a[href]').length > 7)
          throw Error('Too many pagination controls')
      }
      return output
    },
    { lang },
  )
  const item = {
    section: 'gallery',
    count,
    lang,
    firstMs,
    ...summary(result),
  }
  report.search.push(item)
  console.log('Search', item)
  check(item.p95 < 100, lang + ' p95 ' + count + ' rows, ' + item.p95 + 'ms')
  assert.deepEqual(errors, [])
  await ctx.close()
}
async function swaps() {
  const { ctx, page, errors } = await context(browser)
  const cdp = await ctx.newCDPSession(page)
  await page.goto('/id/contoh/a01a')

  await page.waitForSelector('#stage[data-state=ready]')
  const origin = await page.getAttribute('.gallery', 'data-preview')
  const assetSizes = []
  const collect = (r) => {
    if (new URL(r.url()).origin === origin) assetSizes.push(capture(r, true))
  }
  page.on('response', collect)
  await page.selectOption('#implementation', 'gsap')
  await page.waitForSelector('#stage[data-state=ready]')
  page.off('response', collect)
  const assets = await Promise.all(assetSizes)
  assert.ok(assets.some((a) => a.path.includes('ScrollTrigger')))

  const activation = { js: 0, total: 0 }
  for (const { path, body } of assets) {
    const size = /\.(?:js|css|html)$/.test(path) ? zip(body) : body.byteLength
    if (path.endsWith('.js')) activation.js += size
    activation.total += size
  }
  check(activation.js <= 90 * KiB && activation.total <= 250 * KiB, 'Runtime exceeds budget')
  report.activation = activation
  const frames = await page.locator('iframe').elementHandle()
  const frame = await frames.contentFrame()
  const trace = await frame.evaluate(async () => {
    const samples = [],
      longTasks = []
    const watch = new PerformanceObserver((l) =>
      longTasks.push(...l.getEntries().map((e) => Math.round(e.duration))),
    )
    watch.observe({ type: 'longtask' })
    const start = performance.now()
    let previous = start
    return new Promise((resolve) => {
      function tick(now) {
        samples.push(Math.round(now - previous))
        previous = now
        const elapsed = now - start
        window.scrollTo(
          0,
          (document.documentElement.scrollHeight - innerHeight) *
            (0.5 - Math.cos((elapsed * Math.PI) / 2500) * 0.5),
        )
        if (elapsed < 10000) {
          requestAnimationFrame(tick)
          return
        }
        watch.disconnect()
        resolve({
          frames: samples.length,
          worst: Math.max(...samples),
          over33ms: samples.filter((x) => x > 33).length,
          longTasks,
        })
      }
      requestAnimationFrame(tick)
    })
  })
  await page.click('#tab-usage')
  assert.equal(await page.locator('iframe').count(), 0)
  await page.goto('/id/galeri')
  // Category A now spans pages. Bring both native variants onto one page without forcing GSAP.
  await page.selectOption('#sort', 'technology')
  await page.waitForSelector('a.result[data-id=b01a]')
  for (const id of ['a01a', 'b01a']) {
    assert.equal(
      await page.locator('a.result[data-id=' + id + ']').getAttribute('href'),
      routes('id').detail(id),
    )
  }
  await page.evaluate(() => {
    window.maxFrames = 0
    window.extraObserver = new MutationObserver(() => {
      window.maxFrames = Math.max(window.maxFrames, document.querySelectorAll('iframe').length)
    })
    window.extraObserver.observe(document.querySelector('#frame'), { childList: true })
  })
  const closeCard = async () => {
    await page.click('#back')
    await page.waitForSelector('a.result:focus')
    assert.equal(await page.locator('iframe').count(), 0)
  }
  const timings = []
  for (const id of ['b01a', 'a01a']) {
    await page.locator('[data-id=' + id + ']').click()
    await page.waitForSelector('#stage[data-state=ready]')
    await closeCard()
  }
  await page.evaluate(() => {
    window.selectionSamples = []
    document.querySelector('#results').addEventListener('click', (event) => {
      const row = event.target.closest('a.result')
      if (!row) return
      const start = performance.now()
      const name = row.querySelector('strong').textContent
      const scenario = row.querySelector('.result-scenario').textContent
      // The first paint must identify the choice regardless of network latency.
      requestAnimationFrame(() => {
        const pending = document.querySelector('#pending-title')
        const heading = document.querySelector('#pattern-name')
        const preview = pending.getClientRects().length
          ? pending.textContent === name + ' · ' + scenario
          : heading.getClientRects().length > 0 &&
            heading.textContent === name &&
            document.querySelector('#scenario').textContent === scenario
        window.selectionSamples.push({
          valid: row.matches('[aria-current=true]') && preview,
          ms: Math.round(performance.now() - start),
        })
      })
    })
  })
  // Compare two closed galleries with the same initialized controls and instrumentation.
  await page.waitForTimeout(400)
  await cdp.send('HeapProfiler.collectGarbage')
  const before = await cdp.send('Memory.getDOMCounters')
  for (let i = 0; i < 50; i++) {
    const id = i % 2 === 0 ? 'b01a' : 'a01a'
    const start = performance.now()
    await page.locator('[data-id=' + id + ']').click()
    await page.waitForSelector('#detail:visible')
    await page.waitForSelector('#stage[data-state=ready]')
    timings.push(Math.round(performance.now() - start))
    assert.ok(page.frames().some((f) => f.url().startsWith(origin + '/id/' + id + '/')))
    assert.equal(await page.locator('iframe').count(), 1)
    await closeCard()
  }
  await page.waitForSelector('#frame iframe', { state: 'detached' })
  const maxFrames = await page.evaluate(() => {
    window.extraObserver.disconnect()
    return window.maxFrames
  })
  assert.equal(maxFrames, 1)
  await page.waitForTimeout(400)
  await cdp.send('HeapProfiler.collectGarbage')
  const after = await cdp.send('Memory.getDOMCounters')
  const readyMs = summary(timings)
  const selections = await page.evaluate(() => window.selectionSamples)
  assert.equal(selections.length, timings.length)
  assert.ok(
    selections.every((sample) => sample.valid),
    'Stale selection at first paint',
  )
  const selectionMs = summary(selections.map((sample) => sample.ms))
  check(selectionMs.worst <= 100, 'Selection title or feedback took over 100ms')
  check(readyMs.p95 < 1000, 'Warm interaction not ready in 1s')
  report.swaps = {
    selectionMs,
    readyMs,
    trace,
    activation,
    before,
    after,
    maxFrames,
    remainingFrames: page.frames().length - 1,
  }
  check(page.frames().length === 1, 'Frame after stop')
  check(after.documents <= before.documents + 2, 'Retained documents after 50 swaps')
  check(after.jsEventListeners <= before.jsEventListeners + 12, 'Unreleased listeners after 50 swaps')
  console.log('50 swaps', report.swaps)
  assert.deepEqual(errors, [])
  await ctx.close()
}
mkdirSync('test-results', { recursive: true })
try {
  if (!process.env.SWAPS_ONLY) {
    for (const lang of ['id', 'en']) {
      const actual = sources[lang].length
      for (const count of [actual, ...[1000, 2000, 5000].filter((n) => n > actual)])
        await benchmark(lang, count)
    }
  }
  if (!process.env.SEARCH_ONLY) await swaps()
  if (!process.env.SEARCH_ONLY && !process.env.SWAPS_ONLY) {
    for (const pageType of ['readings', 'home', 'gallery', 'category', 'detail', 'account', 'contact'])
      for (const width of [390, 1440])
        for (const lang of ['id', 'en']) await profiles(width, lang, pageType)
    await profiles(1440, 'id', 'heavy')
    await profiles(390, 'en', 'motion')
  }
  check(report.index <= 160 * KiB, 'Index exceeds limit')
  for (const [lang, index] of Object.entries(report.firstSearch))
    check(index.withinTarget, lang + ' combined search index exceeds limit: ' + index.total)
} finally {
  await browser.close()
  writeFileSync(
    'test-results/performance' +
      (process.env.SWAPS_ONLY ? '-swaps' : process.env.SEARCH_ONLY ? '-search' : '') +
      '.json',
    JSON.stringify(report, null, 2),
  )
}
assert.deepEqual(report.errors, [])
