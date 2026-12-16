import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { readFileSync, mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { unzipSync } from 'fflate'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import assert from 'node:assert/strict'
import { launch } from './browser.mjs'
import { sha, json, packageName } from '../scripts/manifest.mjs'
import { lessonRuntime } from '../scripts/bundles.mjs'
import { termsFor } from '../scripts/credits.mjs'
const readJSON = (file) => JSON.parse(readFileSync(file, 'utf8'))
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const access = []
async function checkPoster(page, group) {
  assert.equal(await page.locator('.stage.playing').count(), 0)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  await scan(page, group, 'initial')
}
async function scan(page, group, state) {
  await page.addScriptTag({ path: axe })
  const issues = await page.evaluate(async () => {
    // Chrome does not allow a second CSSOM fetch from an opaque file:// origin.
    // Keep the loaded stylesheet and evaluate the rendered nodes directly.
    const report = await window.axe.run({
      preload: false,
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    })
    return report.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => [n.target, n.failureSummary]),
    }))
  })
  access.push({ group, state, issues })
  if (issues.length) console.error(group, state, issues.map((issue) => issue.id).join(', '))
}
const jobs = readJSON('.generated/examples.json').flatMap(({ detail }) =>
  detail.implementations.map((impl) => ({ detail, impl })),
)
const match = process.env.ONLY_EXAMPLES
const queue = jobs.filter(({ detail }) => !match || new RegExp(match).test(detail.id))
assert.ok(queue.length)
const workers = Number(process.env.PACKAGE_WORKERS || 4)
assert.ok(Number.isInteger(workers) && workers >= 1 && workers <= 4, 'Use 1 to 4 package workers')
const browser = await launch(),
  tmp = mkdtempSync(join(tmpdir(), 'guide-test-'))
const reports = [],
  failures = []
const cmd = promisify(execFile)
const npm = process.env.npm_execpath
async function testCase(page, { detail, impl }, errors) {
  const { id, locale } = detail
  const group = locale + '/' + id + '/' + impl.revision
  const dir = join(tmp, group),
    folder = join('public/library', group)
  const source = readJSON(join(folder, 'source.json'))
  const zip = readFileSync(join(folder, id + '.zip'))
  assert.equal(sha(zip), impl.archiveHash)
  assert.equal(sha(json(source.hashes)).slice(0, 12), impl.revision)
  const files = unzipSync(zip)
  assert.deepEqual(Object.keys(files).sort(), Object.keys(source.hashes).sort())
  mkdirSync(dir, { recursive: true })
  for (const [name, contents] of Object.entries(files)) {
    const isFont = name === 'plus-jakarta-sans-latin.woff2'
    if (isFont) {
      assert.equal(detail.pattern, 'D03')
      assert.ok(impl.assets.includes(name))
      assert.equal(sha(contents), sha(readFileSync('public/fonts/' + name)))
      assert.equal(sha(files['OFL.txt']), sha(readFileSync('public/fonts/OFL.txt')))
    } else {
      assert.match(name, /^[a-z0-9_-]+\.[a-z]+$/i)
      if (name === 'vendor.js') assert.equal(sha(contents), sha(lessonRuntime(impl.engine).bytes))
      else if (impl.assets.includes(name)) assert.ok(name.endsWith('.webp'))
      else assert.equal(source.files[name], Buffer.from(contents).toString())
    }
    assert.equal(sha(contents), source.hashes[name])
    writeFileSync(join(dir, name), contents)
    if (['index.html', 'styles.css', 'main.js', 'auto-animate.js', ...impl.assets].includes(name)) {
      const preview = readFileSync(join('.preview', group, name))
      if (name === 'index.html')
        assert.equal(
          preview
            .toString()
            .replace('<script src="../../../bridge.js"></script>', '')
            .replaceAll('src="../../../runtime/', 'src="node_modules/'),
          source.files[name].replaceAll('href="node_modules/', 'href="../../../runtime/'),
        )
      else if (name === 'vendor.js' || name === 'auto-animate.js') {
        const notice = termsFor(impl.engine)
        assert.ok(source.files['LICENSE.txt'].includes(notice.split('\n').slice(1).join('\n')))
        const header = Buffer.from('/*!\n' + notice.replaceAll('*/', '* /') + '\n*/\n')
        assert.deepEqual(preview.subarray(0, header.length), header)
        assert.equal(sha(preview.subarray(header.length)), source.hashes[name])
      } else assert.equal(sha(preview), source.hashes[name])
    }
  }
  assert.ok(readFileSync(join(folder, 'poster.webp')).byteLength < 32768)
  assert.ok(readFileSync(join(folder, 'poster-mobile.webp')).byteLength < 32768)
  if (files['package.json']) {
    const pkg = readJSON(join(dir, 'package.json'))
    assert.deepEqual(Object.keys(pkg.dependencies), [packageName(impl.engine)])
    assert.ok(!pkg.scripts)
    await cmd(
      process.execPath,
      [
        npm,
        'ci',
        '--ignore-scripts',
        '--no-fund',
        '--no-audit',
        ...(process.env.INSTALL_ONLINE === '1' ? [] : ['--offline']),
      ],
      { cwd: dir, timeout: 45000 },
    )
  }
  const url = pathToFileURL(join(dir, 'index.html')).href
  // A fade passes through translucent frames. Audit both readable states and check that it really runs.
  if (impl.engine === 'animatecss') {
    await page.goto(url + '#poster')
    await checkPoster(page, group)
    await page.goto('about:blank')
  }
  await page.goto(url)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].filter((img) => img.hasAttribute('src')).map((img) => img.decode()),
    )
  })
  if (detail.pattern === 'D03') {
    assert.equal(
      await page.evaluate(() =>
        [...document.fonts].some(
          (face) => face.family.includes('Plus Jakarta Sans') && face.status === 'loaded',
        ),
      ),
      true,
    )
  }
  assert.equal(await page.locator('html').getAttribute('lang'), locale)
  assert.equal(await page.locator('main').count(), 1)
  const checkWidth = async () => {
    const state = await page.evaluate(() => ({
      w: document.documentElement.scrollWidth,
      v: innerWidth,
      html: document.body.innerHTML.includes('undefined'),
      ids: [...document.querySelectorAll('[id]')].map((x) => x.id),
    }))
    assert.equal(state.html, false)
    assert.equal(new Set(state.ids).size, state.ids.length)
    assert.ok(state.w <= state.v + 1, 'Horizontal overflow ' + state.w + ' / ' + state.v)
  }
  await checkWidth()
  if (impl.engine === 'animatecss') {
    await page.waitForFunction(() => window.finishedExample)
    assert.ok(
      await page.evaluate(() =>
        document.getAnimations().some((a) => a instanceof CSSAnimation && a.playState === 'finished'),
      ),
    )
    await scan(page, group, 'finished')
  } else await scan(page, group, 'initial')
  if (['d11a', 'd12a', 'd13a'].includes(id)) {
    await page.waitForFunction(() => window.headline?.finished)
    const stats = await page.evaluate(() => window.headline)
    assert.ok(stats.frames > 0 && stats.moving, 'Masked headline needs a real transition')
    assert.equal(stats.min, 1, 'Revealed text must stay fully opaque throughout the transition')
  }
  const interact = async () => {
    if (id === 'b01b') await page.locator('input').check()
    await page.evaluate(async () => {
      const first = (selector) =>
        Array.from(document.querySelectorAll(selector)).find(
          (e) => e.getClientRects().length && !e.disabled,
        )
      const range = first('input[type=range]')
      if (range) {
        range.value = String(Number(range.max || 100) * 0.8)
        range.dispatchEvent(new Event('input', { bubbles: true }))
      }
      const input = first('input[type=search],input:not([type]),textarea')
      if (input) {
        input.value = 'a'
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }
      const select = first('select')
      if (select) {
        select.selectedIndex = 1
        select.dispatchEvent(new Event('change', { bubbles: true }))
      }
      const btn = first("button,summary,a[href^='#'],input[type=checkbox],input[type=radio]")
      if (btn) {
        btn.focus()
        btn.click()
      }
      if (document.documentElement.scrollHeight > innerHeight * 1.5)
        window.scrollTo(0, innerHeight * 0.7)
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
  }
  await interact()
  if (id === 'b01a') {
    assert.match(await page.innerText('#toggle'), /Jeda|Pause/)
    await page.locator('#toggle').click()
    assert.match(await page.innerText('#toggle'), /Putar|Play/)
  }
  await checkWidth()
  await page.setViewportSize({ width: 720, height: 420 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await interact()
  await checkWidth()
  if (['c04a', 'c11a', 'c12a'].includes(id)) {
    for (const value of await page
      .locator('#look option')
      .evaluateAll((nodes) => nodes.map((x) => x.value))) {
      await page.selectOption('#look', value)
      assert.equal(await page.locator('.stage.complete svg.' + value).isVisible(), true)
      assert.equal(await page.locator('.stage[aria-busy=true]').count(), 0)
      assert.equal(await page.evaluate(() => document.getAnimations().length), 0)
      if (id === 'c04a') {
        assert.equal(await page.locator('#meter').isVisible(), true)
        assert.equal(await page.textContent('[role=status]'), '8 / 8 MiB')
      }
    }
  }
  await scan(page, group, 'reduced-after-input')
  await page.goto('about:blank')
  await page.setViewportSize({ width: 280, height: 380 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  assert.deepEqual(errors, [])
  reports.push({ group, engine: impl.engine, hash: impl.archiveHash })
}
try {
  await Promise.all(
    Array.from({ length: workers }, async () => {
      const page = await browser.newPage({
        viewport: { width: 280, height: 380 },
        reducedMotion: 'no-preference',
      })
      page.setDefaultTimeout(4500)
      await page.addInitScript(() => {
        addEventListener(
          'example:end',
          () => {
            window.finishedExample = true
          },
          { once: true },
        )
        if (!/\/d1[123]a\//.test(location.pathname)) return
        const stats = { min: 1, frames: 0, moving: false, finished: false }
        window.headline = stats
        function sample() {
          const spans = document.querySelectorAll('h1 div')
          if (spans.length) stats.frames++
          for (const span of spans) {
            const style = getComputedStyle(span)
            stats.min = Math.min(stats.min, Number(style.opacity))
            stats.moving ||= style.transform !== 'none'
          }
          if (!stats.finished) requestAnimationFrame(sample)
        }
        addEventListener('example:start', () => requestAnimationFrame(sample), { once: true })
        addEventListener(
          'example:end',
          () => {
            stats.finished = true
          },
          { once: true },
        )
      })
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('requestfailed', (req) => errors.push(req.url()))
      await page.route('**/*', (route) => {
        const url = new URL(route.request().url())
        if (url.protocol === 'file:' && fileURLToPath(url).startsWith(resolve(tmp) + '/'))
          return route.continue()
        errors.push('Unexpected request ' + url.origin)
        return route.abort()
      })
      while (queue.length) {
        const job = queue.shift()
        try {
          await testCase(page, job, errors)
        } catch (e) {
          const message = [
            job.detail.locale,
            job.detail.id,
            job.impl.engine,
            e.message.slice(0, 400),
            errors.slice(0, 2),
          ].join(' ')
          failures.push(message)
          console.error(message)
          await page.goto('about:blank')
          await page.setViewportSize({ width: 280, height: 380 })
          await page.emulateMedia({ reducedMotion: 'no-preference' })
        }
        errors.length = 0
      }
      await page.close()
    }),
  )
} finally {
  await browser.close()
  rmSync(tmp, { force: true, recursive: true })
}
mkdirSync('test-results', { recursive: true })
writeFileSync(
  'test-results/archives' + (match ? '-subset' : '') + '.json',
  json({ reports, failures, access }),
)
console.log(
  access.length,
  'accessibility scans,',
  access.filter((r) => r.issues.length).length,
  'with issues',
)
console.log(reports.length, 'verified archives,', failures.length, 'failures')
assert.equal(failures.length, 0)
assert.ok(access.every((result) => !result.issues.length))
