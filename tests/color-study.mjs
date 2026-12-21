import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { launch } from './browser.mjs'
import { palettes } from '../examples/colors.mjs'
import { v7 as released } from '../examples/index.mjs'
import { pilots } from '../examples/v8/index.mjs'
import { drafts } from '../examples/v8/series/index.mjs'
const examples = [...released, ...drafts]
import { localize } from '../scripts/manifest.mjs'

const sample = process.argv.includes('--sample')
const root = sample ? 'test-results/color-sample' : 'outputs/galeri-v8'
const base = 'http://127.0.0.1:' + (sample ? '4359' : '4358')
const out = 'test-results/color-study'
mkdirSync(out, { recursive: true })
function luminance(hex) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)
    .map((c) => parseInt(c, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return r * 0.2126 + g * 0.7152 + b * 0.0722
}
let lowest = Infinity
for (const p of Object.values(palettes)) {
  for (const [surfaces, inks] of [
    [
      [p.canvas, '#ffffff'],
      [p.ink, p.accent, '#384154', '#a31034', '#00613c'],
    ],
    [[p.line], [p.ink]],
    [
      [p.signal, p.second],
      [p.stage, p.ink],
    ],
    [['#ffffff'], [p.stage]],
  ]) {
    for (const surface of surfaces)
      for (const ink of inks) {
        const ratio = (luminance(surface) + 0.05) / (luminance(ink) + 0.05)
        assert.ok(ratio >= 4.5, [surface, ink, ratio].join(' '))
        lowest = Math.min(lowest, ratio)
      }
  }
}
const revisions = JSON.parse(readFileSync(root + '/revisions.json'))
for (const [index, pilot] of pilots.entries()) {
  assert.equal(pilot.pilot, 'P' + String(index + 1).padStart(2, '0'))
  assert.throws(() => localize(pilot, 'id'), /Study-only draft/)
}
const keys = new Set(revisions.map((r) => [r.locale, r.id, r.engine].join('/')))
assert.equal(keys.size, revisions.length)
if (!sample) assert.equal(new Set(revisions.map((r) => r.id)).size, examples.length)
for (const item of examples) {
  if (sample && !revisions.some((r) => r.id === item.id)) continue
  for (const locale of ['id', 'en']) {
    const { alternatives, colors } = localize(item, locale, 'v8')
    for (const impl of alternatives) {
      const key = locale + '/' + item.id + '/' + (impl.engine || (impl.js ? 'js' : 'css'))
      assert.ok(keys.delete(key), key)
      const css = readFileSync(root + '/demo/' + key + '/styles.css', 'utf8')
      assert.ok(css.includes('--accent: ' + colors.accent), key)
    }
  }
}
assert.equal(keys.size, 0)
const browser = await launch()
const errors = []
const checks = []
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(5000)
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 240))
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (!r.ok() && !r.url().endsWith('favicon.ico')) errors.push(r.url())
  })
  await page.goto(base)
  await page.click('#drafts')
  assert.equal(await page.textContent('#status'), (sample ? 119 : 3000).toLocaleString('id') + ' demo')
  await page.selectOption('#series', 'X4')
  assert.match(await page.textContent('#status'), sample ? /^7 / : /^130 /)
  await page.fill('#search', 'X4.02')
  await page.locator('#results a').first().click()
  await page.waitForFunction(() => document.querySelector('#scenario').textContent.startsWith('X4.02'))
  await page.click('#lang')
  await page.waitForSelector('html[lang=en]')
  assert.equal(await page.inputValue('#series'), 'X4')
  assert.equal(await page.locator('#notes dd').count(), 3)
  await page.click('#lang')
  await page.waitForSelector('html[lang=id]')
  await page.fill('#search', '')
  await page.click('#pilots')
  assert.match(await page.textContent('#status'), /^40 /)
  await page.fill('#search', 'P40')
  await page.locator('#results a').first().click()
  await page.waitForSelector('#notes:not([hidden])')
  await page.waitForFunction(() => document.querySelector('#scenario').textContent.startsWith('P40'))
  assert.equal(await page.locator('#notes dd').count(), 3)
  await page.fill('#search', 'Polaroid Develop')
  assert.equal(await page.locator('#results a').first().getAttribute('href'), '#id/e624a')
  await page.click('#all')
  const face = await page.request.get(base + '/demo/en/d31a/js/plus-jakarta-sans-latin.woff2')
  assert.equal(face.status(), 200)
  assert.equal(face.headers()['access-control-allow-origin'], '*')
  assert.deepEqual(await face.body(), readFileSync('public/fonts/plus-jakarta-sans-latin.woff2'))
  const css = await page.request.get(base + '/demo/en/d31a/js/styles.css')
  assert.equal(css.headers()['access-control-allow-origin'], undefined)
  for (const path of ['/revisions.json', '/referensi.md', '/.env', '/package.json']) {
    const res = await page.request.get(base + path)
    assert.equal(res.status(), 404)
  }
  assert.equal((await page.request.post(base + '/')).status(), 404)
  const queries = await page.evaluate(() =>
    Object.entries(window.studyAliases).flatMap(([key, words]) => words.map((word) => [key, word])),
  )
  for (const [key, word] of queries) {
    if (sample && !revisions.some((r) => r.id === key)) continue
    await page.fill('#search', word)
    assert.equal(await page.locator('#results a').first().getAttribute('href'), '#id/' + key)
  }
  const frame = page.frameLocator('#frame')
  async function select(id) {
    await page.fill('#search', id)
    await page.locator('nav [href$="/' + id + '"]').click()
    await page.waitForFunction((id) => document.querySelector('iframe').src.includes('/' + id + '/'), id)
    await frame.locator('main').first().waitFor({ state: 'attached' })
  }
  for (const width of [1360, 390, 320]) {
    await page.setViewportSize({ width, height: width === 1360 ? 840 : 820 })
    await page.emulateMedia({ reducedMotion: width === 320 ? 'reduce' : 'no-preference' })
    await page.goto(base + '/#id/' + pilots[0].id)
    await page.fill('#search', '')
    await page.click('#next')
    assert.match(await page.textContent('#position'), /^2 /)
    await page.click('#prev')
    await page.fill('#search', 'unmatched-name-6789')
    assert.equal(await page.locator('nav a').count(), 0)
    await select('d31a')
    await frame.locator('#go').click()
    await frame.locator('h1.offset').waitFor()
    await page.fill('#search', '')
    await page.waitForTimeout(450)
    await page.screenshot({ path: out + '/' + width + '.png', fullPage: true })
    await page.click('#lang')
    await page.waitForSelector('html[lang=en]')
    await page.click('#replay')
    await frame.locator('html[lang=en]').waitFor()
    await page.click('#lang')
    await select('c305a')
    await frame.locator('#go').focus()
    await page.keyboard.press('Enter')
    await frame.locator('#go[aria-pressed=true]').waitFor()
    await select('h41a')
    await frame.locator('#go').click()
    await frame.locator('#tools button').first().click()
    await select('a01a')
    if (await page.isVisible('#engine')) {
      await page.selectOption('#engine', { index: 1 })
      await frame.locator('header').waitFor()
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    checks.push(width)
  }
  await select('c330a')
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#zip')])
  assert.equal(dl.suggestedFilename(), 'c330a.zip')
  const [tab] = await Promise.all([page.waitForEvent('popup'), page.click('#open')])
  await tab.locator('canvas').waitFor()
  await tab.close()
  await page.goto(pathToFileURL(root + '/index.html').href)
  assert.ok(await page.isVisible('#fallback'))
  const report = {
    lowest,
    checks,
    aliases: queries.length,
    archives: revisions.length,
    errors: [...new Set(errors)],
  }
  writeFileSync(out + '/report.json', JSON.stringify(report, null, 2))
  console.log(report)
  assert.deepEqual(report.errors, [])
} finally {
  await browser.close()
}
