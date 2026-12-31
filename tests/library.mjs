import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { unzipSync } from 'fflate'
import { engines, routes, other, zipFor } from '../src/lib/shared.ts'
import { checkBatch, checkLocales, context, launch } from './browser.mjs'

const catalog = JSON.parse(readFileSync('.generated/examples.json'))
const browser = await launch()
const engine = browser.browserType().name()
const report = { engine, version: browser.version(), examples: [], files: 0, bytes: 0 }
const searches = { ...engines, css: 'CSS', motion: 'Motion.js' }
const subset = process.env.ONLY_EXAMPLES && new RegExp(process.env.ONLY_EXAMPLES)
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex')

async function checkUsage(page, detail) {
  await page.waitForSelector('#usage:visible')
  const fields = await page
    .locator('#usage [data-field]')
    .evaluateAll((nodes) =>
      Object.fromEntries(nodes.map((node) => [node.dataset.field, node.textContent])),
    )
  for (const key of ['where', 'why', 'caution', 'alt', 'access']) assert.equal(fields[key], detail[key])
  assert.equal(await page.textContent('#description'), detail.description)
  assert.ok((await page.textContent('#term-code')).startsWith(detail.pattern + ' · '))
  assert.equal(await page.textContent('#term-application'), detail.application)
  assert.equal(await page.textContent('#term-technique'), detail.technique)
}

async function checkCode(page, detail, impl) {
  const download = page.locator('#zip')
  await download.waitFor({ state: 'visible' })
  const href = await download.getAttribute('href')
  assert.equal(href, zipFor(detail, impl))
  assert.equal(
    await download.getAttribute('download'),
    [detail.id, impl.engine, detail.locale].join('-') + '.zip',
  )
  assert.equal(await page.textContent('#requirements'), impl.spec)
  assert.ok((await page.textContent('#setup')).startsWith(impl.steps))
  assert.equal(await page.textContent('#license'), impl.license)
  const response = await page.request.get(href)
  assert.equal(response.status(), 200)
  const archive = await response.body()
  await response.dispose()
  assert.equal(sha(archive), impl.archiveHash)
  const files = unzipSync(archive)
  const names = await page
    .locator('#source-file option')
    .evaluateAll((options) => options.map((o) => o.value))
  assert.deepEqual([...names, ...impl.assets].sort(), Object.keys(files).sort())
  assert.equal(names[0], 'index.html')
  let size = 0
  for (const name of names) {
    await page.selectOption('#source-file', name)
    assert.equal(await page.isEnabled('#copy'), true)
    assert.equal(
      await page.getAttribute('#copy', 'aria-label'),
      (detail.locale === 'id' ? 'Salin ' : 'Copy ') + name,
    )
    const visible = await page.textContent('#source')
    assert.equal(sha(visible), sha(files[name]), href + ' ' + name)
    size += files[name].byteLength
  }
  return { files: names.length, bytes: size }
}

// Alternate the starting tab. Each result must support switching in both directions
// without loading the player or showing an edition from the preceding row.
async function runBatch(page, lang, jobs, offset, total) {
  const u = routes(lang)
  const alternate = routes(other(lang))
  const rows = []
  const previews = []
  page.setDefaultTimeout(10000)
  page.on('request', (r) => {
    if (r.isNavigationRequest() && r.frame() !== page.mainFrame()) previews.push(r.url())
  })
  let tab = 'usage'
  // Data saver keeps the live demo dormant while we inspect the code and usage tabs.
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'connection', {
      value: Object.assign(new EventTarget(), { saveData: true }),
    }),
  )
  await page.goto(u.gallery)
  for (const [i, { detail, impl }] of jobs.entries()) {
    const { id } = detail
    const edition = impl === detail.implementations[0] ? '' : impl.engine
    const label = id + ' ' + searches[impl.engine]
    try {
      await page.fill('#search', label)
      await page.waitForFunction((id) => {
        const results = document.querySelectorAll('a.result')
        return results.length === 1 && results[0].dataset.id === id
      }, id)
      await page.locator('a.result').press('Enter')
      await page.waitForSelector('#detail:visible')
      await page.click('#tab-' + tab)
      assert.equal(await page.textContent('#pattern-name'), detail.name)
      assert.equal(await page.textContent('#scenario'), detail.title)
      assert.equal(await page.inputValue('#implementation'), impl.engine)
      assert.equal(await page.getAttribute('a.result[aria-current=true]', 'data-id'), id)
      let sample
      for (let pass = 0; pass < 2; pass++) {
        const path = u.detail(id, tab, edition)
        assert.equal(page.url(), new URL(path, page.url()).href)
        assert.equal(await page.getAttribute('[data-lang]', 'href'), alternate.detail(id, tab, edition))
        assert.equal(await page.getAttribute('a.result', 'href'), u.detail(id, 'preview', edition))
        assert.equal(await page.getAttribute('#tab-' + tab, 'aria-selected'), 'true')
        assert.equal(await page.locator('iframe').count(), 0)
        if (tab === 'usage') await checkUsage(page, detail)
        else sample = await checkCode(page, detail, impl)
        if (pass === 0) {
          tab = tab === 'usage' ? 'code' : 'usage'
          await page.click('#tab-' + tab)
        }
      }
      assert.ok(sample)
      rows.push({ lang, id, engine: impl.engine, revision: impl.revision, ...sample })
      await page.click('#back')
      await page.waitForSelector('a.result:focus')
    } catch (error) {
      console.error('Problem with', lang, label, 'on', tab, page.url())
      throw error
    }
    if ((offset + i + 1) % 50 === 0 || offset + i + 1 === total)
      console.log(lang, offset + i + 1, 'of', total, 'code and usage checked')
  }
  assert.deepEqual(previews, [])
  return rows
}
try {
  await checkLocales(browser, async (lang) => {
    const jobs = catalog
      .filter((r) => r.detail.locale === lang && (!subset || subset.test(r.detail.id)))
      .flatMap(({ detail }) => detail.implementations.map((impl) => ({ detail, impl })))
    assert.ok(jobs.length > 0)
    // Each case navigates to a new detail, switches tabs and preserves back history.
    // Bound WebKit sessions below 100 history writes per 10 seconds at test speed.
    // Close old pages and release the download cache throughout a full catalog pass.
    const batch = engine === 'webkit' ? 16 : 100
    for (let i = 0; i < jobs.length; i += batch) {
      const rows = await checkBatch(
        lang + ' library ' + i,
        () => context(browser, 1440, 900),
        (page) => runBatch(page, lang, jobs.slice(i, i + batch), i, jobs.length),
      )
      for (const row of rows) {
        report.examples.push(row)
        report.files += row.files
        report.bytes += row.bytes
      }
    }
  })
  if (!subset)
    assert.equal(
      report.examples.length,
      catalog.reduce((n, r) => n + r.detail.implementations.length, 0),
    )
  console.log(
    report.examples.length,
    'archives,',
    report.files,
    'source files,',
    report.bytes,
    'bytes checked',
  )
} finally {
  await browser.close()
  report.examples.sort((a, b) => Number(a.lang === 'en') - Number(b.lang === 'en'))
  mkdirSync('test-results', { recursive: true })
  writeFileSync(
    'test-results/library-' + engine + (subset ? '-subset' : '') + '.json',
    JSON.stringify(report, null, 2),
  )
}
