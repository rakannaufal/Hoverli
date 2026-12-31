import assert from 'node:assert/strict'
import { AxeBuilder } from '@axe-core/playwright'
import { launch, context, site } from './browser.mjs'
import { routes } from '../src/lib/shared.ts'
import { donationProfile } from '../src/lib/donations.mjs'
import { proEnabled } from '../src/lib/features.mjs'

assert.equal(proEnabled, false, 'Run this suite on the free build')
const browser = await launch()
const profile = donationProfile(process.env.GUIDE_DONATION_URL)
try {
  for (const [lang, width] of [
    ['id', 390],
    ['en', 1360],
  ]) {
    const u = routes(lang)
    const { page, ctx, errors } = await context(browser, width, 860, {
      hasTouch: width < 500,
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(30000)
    page.setDefaultNavigationTimeout(120000)
    const paidCalls = []
    page.on('request', (req) => {
      const { pathname, origin } = new URL(req.url())
      if (
        /^\/api\/(billing|boards|me\/(credits|image|motion|subscription|refunds))/.test(pathname) ||
        (origin.startsWith('https://') && origin !== site)
      )
        paidCalls.push(pathname)
    })
    const check = async () => {
      assert.equal(
        await page
          .locator(
            'a[href*="#identify"],a[href*="#boards"],a[href*="#subscription"],#add-board,button#identify',
          )
          .count(),
        0,
      )
      for (const path of [u.pro, u.status, u.help, u.checkout])
        assert.equal(await page.locator('a[href^="' + path + '"]').count(), 0)
      assert.doesNotMatch(
        await page.locator('body').innerText(),
        /\bPro\b|Kenali pola|Identify patterns|\bDOKU\b|langganan|subscriptions?\b/i,
      )
      assert.deepEqual(errors, [])
    }
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (value) => {
            if (window.denyCopy) throw Error('denied')
            window.copied = value
          },
        },
      })
    })
    await page.goto(u.donate)
    await check()
    assert.equal(
      await page.getAttribute('[data-lang]', 'href'),
      routes(lang === 'en' ? 'id' : 'en').donate,
    )
    if (profile) {
      const link = page.locator('.funds a')
      assert.equal(await link.getAttribute('href'), profile.url)
      assert.equal(await link.getAttribute('rel'), 'noopener noreferrer')
      assert.ok((await link.innerText()).includes(profile.provider))
    } else {
      assert.equal(await page.locator('.funds a,.funds button,.funds form').count(), 0)
      assert.match(
        await page.innerText('.funds h2'),
        /Dukungan dana belum dibuka|Donations aren’t open yet/,
      )
    }
    const audit = await new AxeBuilder({ page })
      .include('main')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    assert.deepEqual(
      audit.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      [],
    )
    for (const w of [320, 344, 390, 768, 1024, 1360, 1440, 1504, width]) {
      await page.setViewportSize({ width: w, height: 860 })
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        lang + ' ' + w,
      )
    }
    await page.locator('#copy-gallery').press('Enter')
    await page.waitForSelector('#copy-feedback:not(:empty)')
    assert.equal(await page.evaluate(() => window.copied), site + u.gallery)
    await page.evaluate(() => {
      window.denyCopy = true
    })
    await page.locator('#copy-gallery').press('Space')
    await page.waitForSelector('#gallery-url:focus')
    assert.equal(await page.inputValue('#gallery-url'), site + u.gallery)
    await page.locator('.actions a').first().click()
    await page.waitForFunction(() => document.querySelector('select#topic')?.value === 'correction')
    await check()
    console.log(lang, 'support, contrast, widths, copy fallback and correction OK')
    await page.goto(u.gallery + '?identify=video#identify')
    await page.waitForSelector('a.result')
    await check()
    assert.ok(await page.locator('#finder').isHidden())
    await page.fill('#search', 'play to pause')
    await page.waitForSelector('a.result[data-id="b01a"]:visible')
    await page.click('a.result[data-id="b01a"]')
    await page.waitForSelector('#stage[data-state="ready"]')
    await page.click('#tab-code')
    await page.waitForSelector('#zip:visible')
    await check()
    assert.equal((await page.request.get(await page.getAttribute('#zip', 'href'))).status(), 200)
    console.log(lang, 'legacy gallery link, search, demo and ZIP OK')
    let signedIn = true
    await page.route('**/api/auth/status*', (route) =>
      route.fulfill({
        json: { mode: 'local', signedIn, owner: 'test-owner', email: 'free@example.test' },
      }),
    )
    await page.route('**/api/me/profile', (route) => route.fulfill({ json: { name: 'Test user' } }))
    await page.route('**/api/me/privacy', (route) =>
      route.fulfill({ json: { pending: null, retained: false } }),
    )
    await page.route('**/api/auth/logout', (route) => {
      signedIn = false
      return route.fulfill({ json: { ok: true } })
    })
    await page.goto(u.account + '?add=b01a&impl=guide#subscription')
    await page.waitForSelector('#overview:visible')
    await check()
    assert.equal(
      await page.locator('#boards,#subscription,#account-balance,#refunds,#history').count(),
      0,
    )
    for (const id of ['profile', 'methods', 'privacy-tools', 'assistance', 'overview']) {
      await page.evaluate((hash) => {
        location.hash = hash
      }, id)
      await page.waitForSelector('#' + id + ':visible')
      await check()
    }
    await page.click('#logout')
    await page.waitForSelector('#login:visible')
    await check()
    assert.deepEqual(paidCalls, [])
    console.log(lang, 'synthetic signed-in profile, security, privacy, support and logout OK')
    for (const path of [u.pro, u.checkout, u.status, u.help])
      assert.equal((await page.request.get(path, { timeout: 120000 })).status(), 404, path)
    for (const path of [
      'me/credits',
      'me/credits/report',
      'me/subscription',
      'me/image',
      'me/motion',
      'me/refunds',
      'boards',
      'billing/checkout',
      'billing/orders',
      'billing/quote',
      'billing/refresh',
      'billing/simulate',
      'webhooks/doku',
      'webhooks/xendit',
    ]) {
      const response = await page.request.fetch('/api/' + path, {
        method: ['me/credits', 'me/subscription', 'billing/orders', 'boards'].includes(path)
          ? 'GET'
          : 'POST',
        timeout: 120000,
      })
      assert.equal(response.status(), 404, path)
      assert.match(response.headers()['cache-control'], /no-store/)
    }
    assert.equal((await page.request.get('/share/inactive')).status(), 404)
    console.log(lang, 'closed pages, direct API and shares OK')
    await ctx.close()
  }
} finally {
  await browser.close()
}
