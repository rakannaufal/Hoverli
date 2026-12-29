import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { context, launch, site } from './browser.mjs'
import { origin, sandbox, services } from '../src/server/local.mjs'
import { PAGE_SIZE, routes } from '../src/lib/shared.ts'
import { ref } from './reference-fixture.mjs'
assert.ok(sandbox && origin === site, 'Local sandbox required')
const browser = await launch()
const { pool } = services()
const testAccounts = []
const folder = 'test-results/projects/'
mkdirSync(folder, { recursive: true })
try {
  for (const [lang, width] of [
    ['id', 1440],
    ['en', 390],
  ]) {
    const u = routes(lang)
    const { page, ctx, errors } = await context(browser, width, 850, {
      hasTouch: width < 500,
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(25000)
    let media = 0,
      profiles = false
    page.on('request', (r) => {
      if (r.url().includes('project-index')) profiles = true
      if (r.method() === 'POST' && /me\/(motion|image)/.test(r.url())) {
        media++
        assert.doesNotMatch(r.postData(), /data:|\.png|pixels|file|video\//)
      }
    })
    const capture = async (name) => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      await page.screenshot({ path: folder + lang + name + '.png' })
    }
    try {
      await page.goto(u.gallery)
      const status = await ctx.request.get('/api/auth/status')
      assert.equal((await status.json()).mode, 'local')
      await page.waitForSelector('#filters:visible')
      assert.equal(profiles, false)
      const results = page.locator('#results a.result')
      await page.fill('#search', 'button')
      await page.waitForFunction(
        (size) =>
          history.state?.query === 'button' &&
          document.querySelectorAll('#results a.result').length === size,
        PAGE_SIZE,
      )
      await page.fill('#search', 'animasi')
      await page.fill('#search', 'a02a')
      await page.waitForFunction(
        () =>
          document.querySelectorAll('#results a.result').length === 1 &&
          document.querySelector('#results a.result').dataset.id === 'a02a',
      )
      // Wait past the previous query's deferred render to catch stale cards.
      await page.waitForTimeout(240)
      assert.equal(await results.count(), 1)
      assert.equal(await results.first().getAttribute('data-id'), 'a02a')
      await page.fill('#search', '')
      assert.equal(await results.count(), PAGE_SIZE)
      assert.equal(profiles, false)
      await page.click(width > 800 ? '#projects-filter' : '#filters')
      await page.waitForSelector('#filter-dialog[open]')
      await page.locator('[name=project][value=corporate]').check()
      await capture('filter')
      await page.click('#apply')
      await page.waitForSelector('#chips button')
      await page.click('#filters')
      await page.check('[name=intensity][value=subtle]')
      await page.check('[name=intensity][value=static]')
      await page.click('#apply')
      await page.waitForSelector('#results [data-id="a02a"]')
      await capture('project')
      await page.selectOption('#sort', 'recommended')
      await page.waitForSelector('.project-reason')
      const n = await page.locator('#results a.result').count()
      assert.ok(n > 0 && n <= 3)
      const first = page.locator('#results a.result').first()
      const selected = await first.getAttribute('data-id')
      await capture('ranking')
      await first.press('Enter')
      await page.click('#tab-usage')
      await page.waitForSelector('#project-fit:not([hidden])')
      assert.match(await page.innerText('#project-fit'), /Corporate/)
      await page.keyboard.press('Escape')
      await page.waitForSelector('#viewer:not([open])', { state: 'attached' })
      assert.equal(await page.locator('#results a.result').first().getAttribute('data-id'), selected)
      await page.click('#filters')
      await page.check('[name=style][value=glass]')
      await page.click('#apply')
      await page.waitForSelector('#relax-filter:visible')
      await page.click('#relax-filter')
      await page.waitForSelector('.project-reason')
      console.log(lang, 'filters, ranking, zero results and detail OK')
      await page.click('#identify')
      await page.click('.finder-modes [value=image]')
      await page.waitForSelector('#finder canvas')
      assert.equal(await page.locator('#finder input[type=file]').count(), 0)
      await page.click('.crop-controls button')
      await page.waitForSelector('.finder-answer h3')
      await capture('sample')
      await page.click('.finder-modes [value=video]')
      await page.click('.recording-preview .finder-status button')
      await page.click('.media-content > button')
      await page.waitForSelector('#finder .segments button')
      assert.equal(media, 0)
      await page.click('.finder-modes [value=image]')
      await page.click('#finder a[href*="identify=image"]')
      await page.waitForURL('**?identify=image')
      if (await page.locator('#code-login').count()) await page.click('#code-login')
      await page.click('#switch-mode')
      await page.waitForSelector('#accept:visible')
      const alias = 'qa-credit-' + crypto.randomUUID().slice(0, 10) + '@example.test'
      await page.fill('#email', alias)
      await page.check('#accept')
      await page.click('#request-code')
      await page.waitForSelector('#otp:visible')
      const device = (await ctx.cookies()).find((c) => c.name === 'guide_device').value
      testAccounts.push(
        createHash('sha256')
          .update('mail:' + device + ':' + alias)
          .digest('hex')
          .slice(0, 52) + '@example.test',
      )
      await page.click('.inbox summary')
      await page.click('#fill-code')
      await page.press('#otp', 'Enter')
      await page.waitForURL('**' + u.gallery + '?identify=image#identify')
      await page.waitForSelector('#finder .credit-summary')
      const remaining = () => page.locator('#finder .credit-summary strong').allTextContents()
      assert.deepEqual(await remaining(), ['20 / 20', '2 / 2'])
      const file = page.locator('#finder input[type=file]')
      await file.setInputFiles({ ...ref, buffer: Buffer.from('bad') })
      await page.waitForSelector('#finder .error')
      await file.setInputFiles(ref)
      await page.waitForSelector('#finder canvas')
      assert.equal(media, 0)
      await page.click('.crop-controls button')
      await page.waitForSelector('.finder-answer h3')
      await page.click('.crop-controls button')
      assert.equal(media, 1)
      assert.deepEqual(await remaining(), ['19 / 20', '2 / 2'])
      await capture('credit')
      await page.selectOption('.crop-controls select', '2')
      await page.click('.crop-controls button')
      await page.waitForSelector('.finder-status a[href*="pro"]')
      assert.equal(media, 1)
      await page.goto(u.account)
      await page.waitForSelector('#account-balance strong')
      assert.equal(await page.locator('#credit-history li').count(), 1)
      await page.click('#credit-activity > summary')
      await page.click('#credit-history summary')
      await page.selectOption('#credit-history select', 'unavailable')
      await page.click('#credit-history button')
      await page.waitForSelector('#credit-history li:not(:has(details))')
      assert.match(await page.innerText('#credit-history'), /Diterima|Received/)
      assert.equal(await page.locator('#account-balance strong').first().textContent(), '19 / 20')
      await capture('account')
      assert.deepEqual(errors, [])
      console.log(lang, 'guest samples, login redirect, bad files, single charge, history OK')
    } catch (error) {
      console.log(
        page.url(),
        (
          await page
            .locator('#finder')
            .innerText()
            .catch(() => '')
        ).slice(0, 450),
      )
      await page.screenshot({ path: folder + lang + 'failed.png' })
      throw error
    } finally {
      await ctx.close()
    }
  }
} finally {
  await browser.close()
  for (const email of testAccounts) await pool.query('DELETE FROM "user" WHERE email=$1', [email])
  await pool.end()
}
