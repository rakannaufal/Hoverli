// Verify the actual ZIP, in isolation, before generating thousands of assets.
// After a build also require that every published ZIP is byte-identical.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { unzipSync } from 'fflate'
import { launch } from './browser.mjs'
import { actionKey, interact } from './curated-actions.mjs'
import { cardViewport } from '../examples/engines.mjs'
import { curated, variations } from '../examples/v8/release.mjs'
import { localize, buildPackage, sha } from '../scripts/manifest.mjs'

const sourceOnly = process.argv.includes('--source')
const extra = process.argv.includes('--additional-pilots')
const cases = extra ? variations.filter((demo) => demo.pilot) : curated
assert.equal(cases.length, extra ? 9 : 36)
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const browser = await launch()
const engine = browser.browserType().name()
const output =
  'test-results/curated' +
  (extra ? '-additional' : '') +
  (sourceOnly ? '-source' : '') +
  (engine === 'chromium' ? '' : '-' + engine)
const temp = mkdtempSync(join(tmpdir(), 'hoverli-curated-'))
const passed = [],
  errors = []
mkdirSync(output, { recursive: true })

function inspect({ crop, id }) {
  const issues = []
  const root = document.documentElement
  const stage = document.querySelector('.scene')
  const box = stage.getBoundingClientRect()
  if (root.scrollWidth > innerWidth + 1 || root.scrollHeight > innerHeight + 1)
    issues.push(['overflow', root.scrollWidth, root.scrollHeight])
  if (
    crop &&
    (box.top < crop.top ||
      box.bottom > crop.top + crop.height ||
      box.left < crop.left ||
      box.right > crop.left + crop.width)
  )
    issues.push(['scene outside card', box.toJSON()])
  for (const control of document.querySelectorAll('button,input,select')) {
    const rect = control.getBoundingClientRect()
    if (!rect.width || control.closest('[inert]')) continue
    if (rect.width < 43.9 || rect.height < 43.9 || rect.left < -1 || rect.right > innerWidth + 1)
      issues.push(['target', control.id, rect.toJSON()])
    // This exercise intentionally moves the prints out of view. A separate
    // keyboard check brings each print back into view before activation.
    if (id === 'g622a' && stage.contains(control)) continue
    if (rect.top < -1 || rect.bottom > innerHeight + 1) issues.push(['cut off', control.id])
    if (crop && !stage.contains(control) && rect.top < crop.top + crop.height)
      issues.push(['outside control visible on card', control.id])
  }
  return issues
}

try {
  const queue = []
  for (const demo of cases)
    for (const lang of ['id', 'en']) {
      const { summary, t, alternatives } = localize(demo, lang)
      assert.equal(alternatives.length, 1)
      const { meta, archive } = await buildPackage(summary, alternatives[0], t, lang)
      const key = [lang, demo.id, meta.revision].join('/')
      if (!sourceOnly)
        assert.equal(
          sha(readFileSync('public/library/' + key + '/' + demo.id + '.zip')),
          sha(archive),
          key,
        )
      const dir = join(temp, key)
      mkdirSync(dir, { recursive: true })
      for (const [file, bytes] of Object.entries(unzipSync(archive))) {
        assert.match(file, /^[\w-]+\.[a-z0-9]+$/i)
        writeFileSync(join(dir, file), bytes)
      }
      queue.push({ demo, key, lang, meta, url: pathToFileURL(join(dir, 'index.html')).href + '#poster' })
    }
  for (const [width, height] of [
    [900, 480],
    [390, 330],
  ]) {
    const mobile = width < 400
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: mobile,
      reducedMotion: mobile ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(7000)
    let name = ''
    page.on('pageerror', (e) => errors.push([name, e.message]))
    page.on('requestfailed', (r) =>
      errors.push([name, r.url().split('/').at(-1), r.failure()?.errorText]),
    )
    await page.route('**/*', (r) =>
      r
        .request()
        .url()
        .startsWith(pathToFileURL(temp + '/').href)
        ? r.continue()
        : r.abort(),
    )
    for (const { demo, key, meta, url, lang } of queue) {
      name = key + ' ' + width
      try {
        await page.goto(url)
        await page.evaluate(async () => {
          await document.fonts.ready
          await Promise.all(
            Array.from(document.images)
              .filter((img) => img.src)
              .map((img) => img.decode()),
          )
        })
        assert.equal(await page.locator('html').getAttribute('lang'), lang)
        const crop = mobile ? null : cardViewport(meta.engine, demo.id)
        const issues = await page.evaluate(inspect, { id: demo.id, crop })
        if (issues.length) errors.push([name, issues])
        await page.addScriptTag({ path: axe })
        const violations = await page.evaluate(async () => {
          const r = await window.axe.run({
            preload: false,
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
          })
          return r.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])])
        })
        if (violations.length) errors.push([name, violations])
        // Confirm that partial results become visible before the slow request
        // resolves. A single batch render at the end would skip those states.
        if (demo.id === 'c628a') {
          await page.evaluate(() => {
            const progress = document.querySelector('progress')
            window.deliveries = []
            new MutationObserver(() => {
              window.deliveries.push([
                progress.value,
                Array.from(document.querySelectorAll('li span'), (node) =>
                  node.textContent.endsWith('✓'),
                ),
              ])
            }).observe(progress, { attributes: true, attributeFilter: ['value'] })
          })
        }
        await interact(page, actionKey(demo), mobile)
        if (demo.id === 'c628a') {
          assert.deepEqual(await page.evaluate(() => window.deliveries), [
            [1, [true, false, false]],
            [2, [true, false, true]],
            [3, [true, true, true]],
          ])
          await page.locator('#action').evaluate((button) => {
            button.click()
            button.click()
          })
          await page.waitForSelector('li .failed')
          assert.deepEqual(await page.locator('small').allTextContents(), ['1×', '1×', '1×'])
          assert.equal(await page.locator('[aria-busy=true]').count(), 0)
        }
        await page.evaluate(() =>
          Promise.all(
            Array.from(document.images)
              .filter((img) => img.src)
              .map((img) => img.decode()),
          ),
        )
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
        passed.push(name)
      } catch (e) {
        errors.push([name, e.message.slice(0, 300)])
        console.error(name, e.message.slice(0, 160))
      }
      if (passed.length % 24 === 0)
        console.log(passed.length, 'actions checked', errors.length, 'errors')
    }
    await page.close()
  }
} finally {
  await browser.close()
  rmSync(temp, { recursive: true, force: true })
  writeFileSync(
    output + '/checks.json',
    JSON.stringify({ engine, version: browser.version(), passed, errors }, null, 2),
  )
}
console.log(passed.length, 'flows', errors.length, 'issues')
assert.deepEqual(errors, [])
assert.equal(passed.length, 4 * cases.length)
