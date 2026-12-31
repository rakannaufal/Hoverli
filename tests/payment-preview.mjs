import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { context, launch, site } from './browser.mjs'
import { routes } from '../src/lib/shared.ts'

assert.ok(['localhost', '127.0.0.1'].includes(new URL(site).hostname))
mkdirSync('test-results', { recursive: true })
const browser = await launch()
try {
  for (const [locale, width] of [
    ['id', 320],
    ['en', 1440],
  ]) {
    const { ctx, page, errors } = await context(browser, width, 900, { reducedMotion: 'reduce' })
    const u = routes(locale)
    const id = randomUUID()
    const start = new Date().toISOString()
    const end = new Date(Date.now() + 86400000 * 30).toISOString()
    const plan = {
      provider: locale === 'id' ? 'doku-test' : 'xendit-test',
      months: 1,
      amount: 19000,
      version: 4,
      offer: 'pro-1m-v4',
      terms: 'sample-v1',
      fee: 0,
      tax: 0,
      currency: 'IDR',
      validUntil: Date.now() + 600000,
      startsAt: start,
      endsAt: end,
      methods: { single: ['manual'] },
      token: 'a'.repeat(43),
    }
    const checkoutUrl =
      locale === 'id'
        ? 'https://staging.doku.com/checkout-link-v2/SYNTHETIC'
        : 'https://dev.xen.to/SYNTHETIC'
    let reviewChecks = 0,
      status = '',
      submitted = 0,
      visited = 0
    await ctx.route('**/*', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.href === checkoutUrl) {
        visited++
        return route.fulfill({ contentType: 'text/html', body: '<title>Provider fixture</title>' })
      }
      if (url.origin !== new URL(site).origin) return route.abort()
      if (!url.pathname.startsWith('/api/')) return route.continue()
      const send = (json) => route.fulfill({ json })
      switch (url.pathname) {
        case '/api/auth/status':
          return send({ mode: 'production', payments: 'test', signedIn: true, owner: 'fixture' })
        case '/api/me/subscription':
          return send({
            pendingOrder: ['pending', 'review'].includes(status) ? id : null,
            review: status === 'review',
            readable: status === 'paid',
            active: status === 'paid',
            paidThrough: status === 'paid' ? end : null,
          })
        case '/api/billing/quote':
          if (url.searchParams.get('months') === '12')
            return route.fulfill({ status: 409, json: { error: 'quote' } })
          if (url.searchParams.get('months') === '6')
            return send({
              ...plan,
              months: 6,
              offer: 'pro-6m-v4',
              amount: 102000,
              token: 'b'.repeat(43),
              endsAt: new Date(Date.now() + 180 * 86400000).toISOString(),
            })
          return send(plan)
        case '/api/billing/checkout': {
          const data = request.postDataJSON()
          assert.equal(data.offer, plan.offer)
          assert.equal(data.token, plan.token)
          assert.equal(data.accepted, true)
          assert.equal(data.renewal, 'manual')
          assert.equal(data.renewalConsent, false)
          submitted++
          status = 'pending'
          return send({ orderId: id })
        }
        case '/api/billing/orders/' + id:
          return send({
            ...plan,
            id,
            status,
            start,
            end,
            created: start,
            expires: end,
            paidAt: status === 'paid' ? start : null,
            renewal: 'manual',
            method: 'single',
            number: 1,
          })
        case '/api/billing/refresh':
          if (status === 'review' && ++reviewChecks === 2) status = 'paid'
          return send({ checkoutUrl })
        case '/api/billing/void':
          status = 'cancelled'
          return send({ checkoutUrl: null })
        default:
          errors.push('Unexpected API ' + url.pathname)
          return route.abort()
      }
    })
    await page.goto(u.pro + '#plans')
    await page.click('[data-months="1"]')
    await page.waitForSelector('#purchase:not([hidden]) #checkout:visible')
    assert.equal(await page.isVisible('#terms-preview'), false)
    assert.match(await page.innerText('#total'), /19[.,]000/)
    assert.equal(await page.locator('input[name=method]').count(), 1)
    assert.equal(await page.isVisible('#consent'), false)
    // Changing terms invalidates acceptance. A failed quote keeps the last confirmed offer.
    const terms = page.locator('#account-plan input[type=radio]')
    await page.check('#terms')
    await terms.nth(1).click()
    await page.waitForURL('**?months=6')
    assert.match(await page.innerText('#total'), /102[.,]000/)
    assert.equal(await page.isChecked('#terms'), false)
    await terms.last().click()
    await page.waitForSelector('#issue:visible')
    assert.ok(await terms.nth(1).isChecked())
    assert.equal(new URL(page.url()).searchParams.get('months'), '6')
    assert.match(await page.innerText('#total'), /102[.,]000/)
    await terms.first().click()
    await page.waitForURL('**?months=1')
    assert.equal(await page.isVisible('#issue'), false)
    assert.match(await page.innerText('#total'), /19[.,]000/)
    await page.click('#submit')
    assert.equal(submitted, 0)
    await page.focus('input[value=single]')
    await page.keyboard.press('Space')
    await page.focus('#terms')
    await page.keyboard.press('Space')
    await page.focus('#submit')
    await page.keyboard.press('Enter')
    await page.waitForSelector('#pay-provider:visible')
    assert.equal(submitted, 1)
    assert.equal(await page.isVisible('#simulation'), false)
    assert.equal(await page.isVisible('#receipt'), false)
    if (width < 500) {
      const status = await page.locator('#status').boundingBox()
      const details = await page.locator('.summary').boundingBox()
      assert.ok(status.y + status.height <= details.y, 'Mobile order actions precede the breakdown')
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    // Playwright inserts an inline stylesheet for WebKit screenshots. Keep CSP checks enabled.
    if (browser.browserType().name() !== 'webkit')
      await page.screenshot({ path: 'test-results/payment-preview-' + locale + '.png', fullPage: true })
    assert.match(await page.textContent('#pay-provider'), locale === 'id' ? /DOKU/ : /Xendit/)
    await page.click('#pay-provider')
    await page.waitForURL(checkoutUrl)
    assert.equal(visited, 1)
    await page.goto(u.status + '?order=' + id + '&success=1')
    await page.waitForSelector('#pay-provider:visible')
    assert.equal(await page.isVisible('#receipt'), false)
    await page.click('#void')
    await page.waitForSelector('#again:visible')
    assert.equal(await page.isVisible('#pay-provider'), false)
    await page.click('#again')
    await page.waitForSelector('#checkout:visible')
    status = plan.provider === 'doku-test' ? 'review' : 'paid'
    await page.goto(u.status + '?order=' + id)
    if (plan.provider === 'doku-test') {
      await page.waitForSelector('#refresh:visible')
      assert.equal(await page.isVisible('#pay-provider'), false)
      assert.equal(await page.isVisible('#void'), false)
      assert.equal(reviewChecks, 1)
      await page.click('#refresh')
    }
    await page.waitForSelector('#receipt:visible')
    assert.equal(submitted, 1)
    const file = page.waitForEvent('download')
    await page.click('#receipt')
    assert.equal((await file).suggestedFilename(), 'guide-' + id + '.txt')
    assert.equal(await page.isVisible('#pay-provider'), false)
    assert.deepEqual(errors, [])
    await ctx.close()
    console.log(
      'Hosted checkout UI, mocked transport, keyboard consent, single order, cancel and receipt',
      locale,
      width,
    )
  }
} finally {
  await browser.close()
}
