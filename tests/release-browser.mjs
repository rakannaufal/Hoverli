import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { context, launch, preview } from './browser.mjs'

const entries = JSON.parse(readFileSync('.generated/examples.json', 'utf8')).filter(
  (e) => e.detail.id === 'b01a',
)
const browser = await launch()
try {
  for (const width of [1440, 390]) {
    for (const lang of ['id', 'en']) {
      const { ctx, page, errors } = await context(browser, width, width === 390 ? 844 : 900, {
        hasTouch: width === 390,
      })
      page.setDefaultTimeout(12000)
      const { implementations } = entries.find((e) => e.detail.locale === lang).detail
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname)
      })
      for (const pass of ['cold', 'repeat']) {
        await page.goto(lang === 'id' ? '/id/galeri' : '/en/gallery')
        await page.fill('#search', 'play to pause')
        await page.waitForFunction(
          () =>
            document.querySelectorAll('a.result').length === 1 &&
            document.querySelector('a.result').dataset.id === 'b01a',
        )
        await page.click('a.result[data-id=b01a]')
        await page.waitForSelector('#stage[data-state="ready"]')
        assert.equal(await page.locator('#scenario-choice,.scenario-count').count(), 0)
        assert.ok(await page.isVisible('#scenario'))
        const url = new URL(await page.locator('#frame iframe').getAttribute('src'))
        assert.equal(url.origin, preview)
        const selected = implementations.find((e) => e.revision === url.pathname.split('/')[3])
        assert.ok(selected)
        assert.equal(url.pathname, '/' + lang + '/b01a/' + selected.revision + '/index.html')
        await page.click('#tab-code')
        await page.waitForSelector('#zip:visible')
        assert.match(await page.textContent('#source'), /<!doctype html>/i)
        const zip = await page.evaluate(async () => {
          const res = await fetch(document.querySelector('#zip').href)
          const bytes = await crypto.subtle.digest('SHA-256', await res.arrayBuffer())
          return Array.from(new Uint8Array(bytes))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('')
        })
        assert.equal(zip, selected.archiveHash)
        assert.equal(
          zip,
          createHash('sha256')
            .update(
              readFileSync('dist/client/library/' + lang + '/b01a/' + selected.revision + '/b01a.zip'),
            )
            .digest('hex'),
        )
        assert.deepEqual(errors, [])
        console.log(lang, width, pass, selected.revision, 'gallery, iframe, code and ZIP OK')
      }
      await ctx.close()
    }
  }
} finally {
  await browser.close()
}
