// Exercise the real local origin with sandbox headers and the same assets used by the viewer.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import sharp from 'sharp'
import { seriesItems } from '../examples/v8/series/index.mjs'
import { launch } from './browser.mjs'

const folder = 'test-results/color-study/series'
mkdirSync(folder, { recursive: true })
const rev = JSON.parse(readFileSync('outputs/galeri-v8/revisions.json'))
const records = new Map(rev.map((row) => [row.locale + '/' + row.id, row]))
const targets = Object.values(Object.groupBy(seriesItems, (d) => d.section)).map((items) => items[0])
assert.equal(targets.length, 79)
const issues = [],
  checks = []
const browser = await launch()
try {
  for (const [locale, width] of [
    ['id', 900],
    ['en', 320],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 540 },
      reducedMotion: width === 320 ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(4500)
    page.on('pageerror', (err) => issues.push([page.url(), err.message]))
    page.on('response', (r) => {
      if (!r.ok()) issues.push([r.url(), r.status()])
    })
    page.on('console', (msg) => {
      if (msg.type() === 'error') issues.push([page.url(), msg.text().slice(0, 160)])
    })
    const layers = []
    for (const [i, d] of targets.entries()) {
      const ref = records.get(locale + '/' + d.id)
      try {
        const path =
          'http://127.0.0.1:4358/demo/' + locale + '/' + d.id + '/' + ref.engine + '/index.html#poster'
        await page.goto(path)
        await page.evaluate(() => document.fonts.ready)
        if (d.series === 'X2') await page.click('#item3')
        else if (d.series === 'R4') {
          if (await page.isVisible('#open')) await page.click('#open')
          await page.focus('#n0')
          await page.keyboard.press('ArrowRight')
          await page.keyboard.press('Enter')
        } else if (d.series === 'R3' || d.series === 'R9') await page.click('#action')
        else if (d.series === 'R6') await page.click('#location1')
        else if (d.series === 'X1' || d.series === 'X5') await page.click('.strip button:nth-child(2)')
        else if (await page.isVisible('#level')) {
          await page.focus('#level')
          await page.keyboard.press('Home')
          await page.keyboard.press('PageUp')
          await page.keyboard.press('PageUp')
          await page.keyboard.press('PageUp')
          await page.keyboard.press('PageUp')
        }
        await page.evaluate(async () => {
          await Promise.all(
            Array.from(document.images)
              .filter((img) => img.src)
              .map((img) => img.decode()),
          )
          await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})))
        })
        const faults = await page.evaluate(() => {
          const issues = []
          if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('overflow')
          for (const el of document.querySelectorAll('button,input,select')) {
            const box = el.getBoundingClientRect()
            if (!box.width) continue
            if (box.left < 0 || box.right > innerWidth + 1) issues.push('control overflow ' + el.id)
            if (!el.labels?.length && !el.textContent.trim() && !el.getAttribute('aria-label'))
              issues.push('missing label ' + el.id)
          }
          return issues
        })
        if (faults.length) issues.push([locale, d.id, ...faults])
        checks.push([locale, d.id, d.section, ref.revision])
        const shot = await page.screenshot()
        const input = await sharp(shot)
          .resize({ width: width === 900 ? 312 : 190, height: 226, fit: 'contain', background: 'white' })
          .png()
          .toBuffer()
        const left = (i % 5) * 320,
          top = Math.floor(i / 5) * 254
        layers.push({ input, left: left + (width === 900 ? 4 : 65), top: top + 22 })
        const title = d.section + '   ' + d.id + '   ' + d.draftTerm.name
        layers.push({
          input: Buffer.from(
            `<svg width="314" height="22"><text x="6" y="16" font-size="13" font-family="Arial" fill="#111">${title}</text></svg>`,
          ),
          top,
          left,
        })
      } catch (e) {
        issues.push([locale, d.id, e.message.slice(0, 190)])
      }
    }
    await sharp({ create: { width: 1600, height: 254 * 16, channels: 3, background: 'white' } })
      .composite(layers)
      .png()
      .toFile(folder + '/' + width + '.png')
    console.log(locale, checks.length, issues.length)
    await page.close()
  }
} finally {
  await browser.close()
}
writeFileSync(folder + '/smoke.json', JSON.stringify({ checks, issues }))
console.log(issues.slice(0, 15))
assert.equal(issues.length, 0)
assert.equal(checks.length, 158)
