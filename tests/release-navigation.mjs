import assert from 'node:assert/strict'
import { proEnabled } from '../src/lib/features.mjs'
import { mkdirSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { launch, context } from './browser.mjs'
import { routes } from '../src/lib/shared.ts'
import { socialLinks, supportEmail } from '../src/lib/brand.mjs'

const folder = 'test-results/release-navigation'
mkdirSync(folder, { recursive: true })
const browser = await launch()
// Playwright injects an inline style to synchronize WebKit screenshots.
// Capture the reference images in Chromium and enforce CSP in every browser.
const capture = browser.browserType().name() === 'chromium'
const galleryOnly = process.env.GUIDE_RELEASE === 'gallery'
try {
  for (const [lang, width] of [
    ['id', 390],
    ['en', 1440],
    ['id', 1440],
    ['en', 320],
  ]) {
    const u = routes(lang)
    const { page, ctx, errors } = await context(browser, width, 880, {
      reducedMotion: 'reduce',
      hasTouch: width < 500,
    })
    const tag = lang + '-' + width
    const checkWidth = async () =>
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), tag)
    page.setDefaultTimeout(12000)
    const writes = []
    page.on('request', (req) => {
      if (req.method() === 'POST') writes.push(new URL(req.url()).pathname)
    })
    const status = galleryOnly
      ? { mode: 'disabled', signedIn: false }
      : { mode: 'production', signedIn: false, payments: 'live' }
    await page.route('**/api/auth/status*', (route) => route.fulfill({ json: status }))
    await page.goto(u.gallery)
    const footer = page.locator('.footer')
    const profiles = Object.values(socialLinks).filter((url) => url.trim())
    assert.equal(await footer.locator('.footer-social > *').count(), profiles.length)
    assert.equal(await footer.locator('.footer-social').count(), Number(profiles.length > 0))
    assert.equal(await page.locator('.mast-login').getAttribute('href'), galleryOnly ? 'mailto:' + (process.env.PUBLIC_SUPPORT_EMAIL || supportEmail) : u.login)
    for (const path of [u.account, u.login, u.register]) {
      const links = page.locator(`.mast a[href^="${path}"], .footer a[href^="${path}"]`)
      assert.equal((await links.count()) > 0, !galleryOnly)
    }
    if (width < 500) {
      await page.locator('.mobile-nav summary').press('Enter')
      assert.ok(await page.locator('.mobile-nav nav').isVisible())
      await page.keyboard.press('Escape')
      assert.ok(await page.locator('.mobile-nav summary:focus').count())
    }
    if (capture) await footer.screenshot({ path: folder + '/' + tag + '-footer.png' })
    await checkWidth()
    if (!proEnabled) {
      assert.equal(await page.locator('button#identify,#add-board').count(), 0)
      assert.ok(await page.locator('#finder').isHidden())
      const link = footer.locator('a[href="' + u.donate + '"]')
      await link.press('Enter')
      await page.waitForURL((url) => url.pathname === u.donate)
      await checkWidth()
      const audit = await new AxeBuilder({ page })
        .include('main')
        .include('.footer')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      assert.deepEqual(
        audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
      )
    } else {
      await page
        .getByRole('switch', {
          name: lang === 'id' ? 'Kenali pola' : 'Identify patterns',
          exact: true,
        })
        .press('Enter')
      await page.waitForSelector('#finder-title:visible')
      const finder = page.locator('#finder')
      assert.doesNotMatch(await finder.innerText(), /simulasi|simulated pro|test plans/i)
      await finder.locator('.finder-modes [value=video]').press('Enter')
      const offer = finder.locator('.recording-preview .finder-status')
      await offer.locator('a').first().waitFor()
      assert.equal(await offer.locator('a').first().getAttribute('href'), u.pro)
      assert.equal(await offer.locator('a').count(), galleryOnly ? 1 : 2)
      assert.doesNotMatch(await finder.innerText(), /akun uji|test account|simulasi|test plans/i)
      if (!galleryOnly)
        assert.equal(await offer.locator('a').last().getAttribute('href'), u.login + '?identify=video')
      await checkWidth()
      if (capture) await finder.screenshot({ path: folder + '/' + tag + '-finder.png' })
      const audit = await new AxeBuilder({ page })
        .include('#finder')
        .include('.footer')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      assert.deepEqual(
        audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
      )
      await offer.locator('a').first().press('Enter')
      await page.waitForURL((url) => url.pathname === u.pro)
      const plans = page.locator('[data-months]:visible')
      await plans.first().waitFor()
      assert.equal(await plans.count(), 3)
      assert.match(
        await plans.first().innerText(),
        galleryOnly ? /Simulasi|Simulate/ : /Beli Pro|Buy Pro/,
      )
      if (galleryOnly) {
        await plans.first().press('Enter')
        await page.waitForSelector('#guard[data-preview]:visible')
        assert.ok(await page.locator('#manage').isHidden())
        assert.ok(await page.locator('#submit').isHidden())
        await page.goto(u.status)
        await page.waitForSelector('#guard:visible')
        assert.equal(await page.getAttribute('#leave-payment', 'href'), u.pro)
        await page.locator('#leave-payment').press('Enter')
        await page.waitForURL((url) => url.pathname === u.pro)
        const plain = await context(browser, width, 880, { javaScriptEnabled: false })
        await plain.page.goto(u.status)
        assert.equal(await plain.page.getAttribute('#leave-payment', 'href'), u.pro)
        assert.ok(await plain.page.locator('#manage').isHidden())
        await plain.ctx.close()
      }
    }
    for (const url of proEnabled ? [u.faq, u.help] : [u.faq]) {
      await page.goto(url)
      assert.doesNotMatch(
        await page.locator('main').textContent(),
        /simulasi lokal|local simulation|test debit|debit uji/i,
      )
      if (galleryOnly) {
        assert.equal(await page.locator(`main a[href^="${u.account}"]`).count(), 0)
        assert.ok(await page.locator('.availability').isVisible())
      }
      await checkWidth()
    }
    if (process.env.PUBLIC_OPERATOR_NAME) {
      for (const url of [u.contact, u.terms, u.privacy]) {
        await page.goto(url)
        const details = page.locator('[data-policy-version]')
        assert.equal(await details.getAttribute('data-policy-version'), process.env.GUIDE_TERMS_VERSION)
        assert.equal(
          await details.locator('a').getAttribute('href'),
          'mailto:' + process.env.PUBLIC_SUPPORT_EMAIL,
        )
        assert.equal(await details.locator('strong').innerText(), process.env.PUBLIC_OPERATOR_NAME)
        // Firefox rounds each edge in Playwright's boundingBox. Read the CSS height directly.
        const email = await details.locator('a').evaluate((link) => {
          const { height, left, right } = link.getBoundingClientRect()
          return { height, left, right }
        })
        assert.ok(email.height >= 44 && email.left >= 0 && email.right <= width, tag + ' ' + url)
        await checkWidth()
      }
    }
    await page.route('**/api/auth/status*', (route) => route.fulfill({ json: {}, status: 503 }))
    if (proEnabled) {
      await page.goto(u.pro)
      const plans = page.locator('[data-months]:visible')
      await page.waitForSelector('#pro-next:visible')
      assert.equal(await plans.count(), 0)
      assert.match(await page.locator('#pro-status').innerText(), /Muat ulang|Reload/)
      if (galleryOnly) {
        await page.goto(u.status)
        await page.waitForSelector('#issue:visible')
        assert.equal(await page.getAttribute('#leave-payment', 'href'), u.pro)
        assert.ok(await page.locator('#manage').isHidden())
      }
    } else {
      await page.goto(u.donate)
      await page.waitForSelector('#copy-gallery:visible')
      assert.equal(await page.locator('[data-months]').count(), 0)
    }
    assert.deepEqual(errors, [])
    assert.deepEqual(writes, [])
    await ctx.close()
    console.log(
      tag,
      galleryOnly ? 'gallery' : 'accounts',
      'navigation, copy, layout, keyboard and axe OK',
    )
  }
} finally {
  await browser.close()
}
