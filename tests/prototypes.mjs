import { interact } from './curated-actions.mjs'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { unzipSync } from 'fflate'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import { launch } from './browser.mjs'
import { pilots } from '../examples/v8/index.mjs'
import { gzipSync } from 'node:zlib'

const sample = process.argv.includes('--sample')
const root = sample ? 'test-results/color-sample' : 'outputs/galeri-v8'
const out = 'test-results/color-study/prototypes'
const origin = 'http://127.0.0.1:' + (sample ? 4359 : 4358)
const records = JSON.parse(readFileSync(root + '/revisions.json'))
mkdirSync(out, { recursive: true })
const browser = await launch()
const errors = [],
  checked = [],
  sizes = []
try {
  for (const [width, locale] of [
    [900, 'id'],
    [320, 'en'],
  ]) {
    const mobile = width === 320
    const page = await browser.newPage({
      viewport: { width, height: 480 },
      reducedMotion: mobile ? 'reduce' : 'no-preference',
      hasTouch: mobile,
    })
    let name = ''
    const sheets = []
    page.setDefaultTimeout(3000)
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push([name, m.text().slice(0, 175)])
    })
    page.on('pageerror', (e) => errors.push([name, e.message]))
    page.on('response', (r) => {
      if (!r.ok()) errors.push([name, r.url()])
    })
    for (const [i, item] of pilots.entries()) {
      name = locale + '/' + item.pilot
      const record = records.find((r) => r.locale === locale && r.id === item.id)
      const dir = '/demo/' + locale + '/' + record.id + '/' + record.engine + '/'
      const archive = unzipSync(readFileSync(root + dir + item.id + '.zip'))
      const folder = out + '/unpacked/' + name + '/' + record.revision + '/'
      mkdirSync(folder, { recursive: true })
      for (const [key, bytes] of Object.entries(archive)) {
        assert.match(key, /^[\w.-]+$/)
        if (key === '.' || key === '..') throw Error('Unexpected path')
        writeFileSync(folder + key, bytes)
        if (['main.js', 'styles.css'].includes(key))
          assert.deepEqual(Buffer.from(bytes), readFileSync(root + dir + key))
      }
      const size = gzipSync(archive['main.js']).length
      sizes.push(size)
      assert.ok(size <= 90 * 1024)
      try {
        await page.goto(origin + dir + 'index.html#poster')
        await page.evaluate(() => document.fonts.ready)
        await page.waitForFunction(() =>
          Array.from(document.images).every((img) => !img.src || img.complete),
        )
        const faults = await page.evaluate(() => {
          const issues = []
          if (document.documentElement.scrollWidth > innerWidth) issues.push('overflow')
          for (const el of document.querySelectorAll('button,input')) {
            const b = el.getBoundingClientRect()
            if (
              b.width &&
              b.height &&
              (b.width < 43.9 || b.height < 43.9 || b.left < -0.1 || b.right > innerWidth + 0.1)
            )
              issues.push([el.id, b.left, b.width, b.height])
          }
          return issues
        })
        if (faults.length) errors.push([name, faults])
        const png = await page.screenshot({ fullPage: true })
        const w = mobile ? 210 : 300,
          h = mobile ? 315 : 160,
          left = (i % 5) * (w + 8) + 8,
          top = Math.floor(i / 5) * (h + 26) + 8
        sheets.push(
          {
            input: await sharp(png)
              .resize(w, h, { fit: 'contain', background: '#fff' })
              .png()
              .toBuffer(),
            left,
            top,
          },
          {
            input: Buffer.from(
              `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="24"><text x="0" y="16" font-size="12" font-family="Helvetica" fill="#11182c">${item.pilot}  ${item.draftTerm.name.replaceAll('&', '&amp;')}</text></svg>`,
            ),
            left,
            top: top + h,
          },
        )
        await interact(page, i + 1, mobile)
        await page.goto(pathToFileURL(folder + 'index.html').href)
        await page.waitForSelector('main .scene')
        assert.equal(await page.evaluate(() => document.documentElement.lang), locale)
        assert.ok(
          await page.evaluate(() =>
            Array.from(document.images).every((img) => !img.src || img.naturalWidth > 0),
          ),
        )
        checked.push(name)
      } catch (e) {
        errors.push([name, e.message.slice(0, 300)])
        console.warn(name, e.message.slice(0, 300))
      }
    }
    const w = mobile ? 210 : 300,
      h = mobile ? 315 : 160
    await sharp({
      create: { width: (w + 8) * 5 + 8, height: (h + 26) * 8 + 8, channels: 3, background: '#fff' },
    })
      .composite(sheets)
      .png()
      .toFile(out + '/' + width + '.png')
    await page.close()
  }
} finally {
  await browser.close()
}
const report = { checked, errors, maxJsGzip: Math.max(...sizes) }
writeFileSync(out + '/report.json', JSON.stringify(report, null, 2))
console.log(checked.length, 'checks', report.maxJsGzip, 'bytes max JS gzip', errors)
assert.deepEqual(errors, [])
assert.equal(checked.length, 80)
