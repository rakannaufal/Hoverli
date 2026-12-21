import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { routes } from '../src/lib/shared.ts'
import { openAccountPanel, context, launch, site } from './browser.mjs'
import { checkButtons } from './buttons.mjs'

const browser = await launch()
const folder = 'test-results/auth-ui'
mkdirSync(folder, { recursive: true })
try {
  for (const [lang, width] of [
    ['id', 320],
    ['en', 1440],
  ]) {
    const u = routes(lang)
    const { ctx, page, errors } = await context(browser, width, 850, { reducedMotion: 'reduce' })
    const formMotion = () =>
      page.locator('.access-form').evaluate((form) => {
        const style = getComputedStyle(form)
        return [style.animationName, style.getPropertyValue('--arrival').trim()]
      })
    page.setDefaultTimeout(15000)
    const address = 'example'.repeat(8) + '@example.org'
    const orderId = 'be226b5a-5962-4332-945a-ac9852d89d85'
    const caseId = '028a7356-b183-40b2-9a63-760c4d28f447'
    const paidAt = '2026-12-01T00:00:00Z'
    const requests = []
    let orderVisible = false,
      displayName = '',
      key = '',
      submissions = 0,
      deletion = false
    let googleOnly = true,
      signedIn = false,
      requested = false,
      logout = false,
      google = false,
      resend = false
    await ctx.route('**/*', async (route) => {
      const request = route.request()
      const url = new URL(request.url())
      if (url.origin !== new URL(site).origin) return route.abort()
      if (!url.pathname.startsWith('/api/')) return route.continue()
      const ok = (json) => route.fulfill({ json })
      switch (url.pathname) {
        case '/api/auth/status':
          return ok({
            mode: 'production',
            localPreview: true,
            googleOnly,
            terms: 'ui-v1',
            signedIn,
            ...(signedIn ? { email: address, google: false, owner: 'fixture' } : {}),
          })
        case '/api/auth/google': {
          const body = request.postDataJSON()
          assert.equal(body.alias, undefined)
          assert.ok(body.accepted && body.terms === 'ui-v1' && body.language === lang)
          google = true
          return ok({ ok: true, redirect: 'https://wrong.invalid/' })
        }
        case '/api/auth/code': {
          const body = request.postDataJSON()
          assert.equal(body.alias, address)
          assert.ok(body.accepted && body.terms === 'ui-v1' && body.language === lang)
          requested = true
          return ok({ ok: true })
        }
        case '/api/auth/challenge':
          return ok({
            purpose: 'register',
            alias: address,
            destination: {},
            seconds: 300,
            resendIn: resend ? 60 : 0,
            locked: false,
          })
        case '/api/auth/resend':
          resend = true
          return ok({ ok: true })
        case '/api/auth/verify':
          signedIn = true
          await ctx.addCookies([{ url: site, name: 'guide_active', value: '1' }])
          return ok({ ok: true, destination: {} })
        case '/api/me/subscription':
          return ok({
            active: false,
            readable: false,
            state: 'free',
            months: 1,
            currentTime: new Date().toISOString(),
          })
        case '/api/me/profile':
          if (request.method() === 'POST') {
            assert.equal(request.headers()['x-guide-owner'], 'fixture')
            displayName = request.postDataJSON().name
          }
          return ok({ name: displayName })
        case '/api/me/privacy':
          return ok({ pending: deletion ? { id: caseId, dueAt: '2026-12-19T12:00:00Z' } : null })
        case '/api/me/refunds': {
          if (request.method() === 'POST') {
            assert.equal(request.headers()['x-guide-owner'], 'fixture')
            const { requestKey, ...body } = request.postDataJSON()
            assert.deepEqual(body, { orderId, amount: 20000, reason: 'mistake' })
            assert.match(requestKey, /^[a-f0-9-]{36}$/)
            submissions++
            if (submissions === 1) {
              key = requestKey
              requests.push({
                ...body,
                id: caseId,
                createdAt: paidAt,
                status: 'requested',
                decidedAt: null,
                rejection: null,
              })
              return route.fulfill({ status: 503, json: { error: 'offline' } })
            }
            assert.equal(requestKey, key)
          }
          return ok({
            orders: orderVisible
              ? [
                  {
                    orderId,
                    amount: 69000,
                    paidAt,
                    remaining: requests.length ? 49000 : 69000,
                    blocked: requests[0]?.status === 'requested',
                  },
                ]
              : [],
            requests,
          })
        }
        case '/api/billing/orders':
          return ok(
            orderVisible
              ? [{ id: orderId, created: paidAt, paidAt, status: 'paid', amount: 69000, months: 1 }]
              : [],
          )
        case '/api/auth/logout-all':
          logout = true
          signedIn = false
          await ctx.clearCookies({ name: 'guide_active' })
          return ok({ ok: true })
        default:
          errors.push(url.pathname)
          return route.abort()
      }
    })
    const check = async (state) => {
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
      await checkButtons(page, state)
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      assert.deepEqual(
        result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
      )
      // Keep all CSP assertions. WebKit screenshots inject their own inline stylesheet.
      if (browser.browserType().name() !== 'webkit') {
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
        await page.screenshot({
          path: folder + '/' + lang + '-' + state + '.png',
          animations: 'disabled',
          fullPage: true,
        })
      }
    }
    await page.goto(u.register)
    await page.waitForSelector('#access:visible')
    assert.equal(
      await page.innerText('#google'),
      lang === 'id' ? 'Daftar dengan Google' : 'Sign up with Google',
    )
    assert.equal(await page.isVisible('#curve-replay'), false)
    assert.equal((await formMotion())[0], 'none')
    assert.equal(await page.locator('.stagger-grid img').count(), 6)
    await page.press('.demo-options button[value="160"]', 'Enter')
    assert.equal(await page.innerText('.stagger-grid div:last-child span'), '800 ms')
    assert.equal(
      await page
        .locator('.access-demo')
        .evaluate((demo) => demo.getAnimations({ subtree: true }).length),
      0,
    )
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.click('.demo-options button[value="80"]')
    assert.deepEqual(
      await page.locator('.demo-options [aria-pressed="true"]').evaluate((button) =>
        button
          .getAnimations()
          .filter((animation) => ['color', 'background-color'].includes(animation.transitionProperty))
          .map((animation) => animation.transitionProperty),
      ),
      [],
    )
    await page.click('#curve-replay')
    assert.deepEqual(
      await page
        .locator('.stagger-grid img')
        .evaluateAll((tiles) => tiles.map((tile) => tile.getAnimations()[0].effect.getTiming().delay)),
      [0, 80, 160, 240, 320, 400],
    )
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.locator('#google img').evaluate((image) => image.decode())
    assert.equal(await page.getAttribute('#google img', 'alt'), '')
    assert.equal(await page.isVisible('#request-code'), false)
    assert.equal(await page.isVisible('#email'), false)
    await page.click('#google')
    assert.equal(google, false)
    assert.ok(await page.locator('#accept:invalid').count())
    for (const path of [u.terms, u.privacy]) {
      const [legal] = await Promise.all([
        page.waitForEvent('popup'),
        page.locator(`.legal-links a[href="${path}"]`).click(),
      ])
      await legal.waitForURL(new URL(path, site).href)
      await legal.waitForSelector('h1')
      await legal.close()
    }
    await page.focus('#accept')
    await page.keyboard.press('Space')
    await page.press('#google', 'Enter')
    await page.waitForSelector('#message:visible')
    assert.ok(google && !requested)
    assert.ok(await page.locator('#message:focus').count())
    assert.match(await page.innerText('#message'), /akun Google yang diizinkan|approved Google account/)
    await check('google-only')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.click('#switch-mode')
    await page.waitForURL(new URL(u.login, site).href)
    await page.waitForSelector('#google:visible')
    assert.equal(
      await page.innerText('#google'),
      lang === 'id' ? 'Masuk dengan Google' : 'Sign in with Google',
    )
    assert.equal(await page.locator('.curve-plot:visible').count(), 1)
    assert.deepEqual(await formMotion(), ['switch-form', '-18px'])
    assert.equal(await page.locator('.stagger-grid').count(), 0)
    await page.locator('#google img').evaluate((image) => image.decode())
    assert.equal(await page.isVisible('.legacy'), false)
    await page.click('#switch-mode')
    await page.waitForURL(new URL(u.register, site).href)
    assert.deepEqual(await formMotion(), ['switch-form', '18px'])
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(u.verify)
    await page.waitForURL(new URL(u.login, site).href)
    await page.waitForSelector('#google:visible')
    assert.equal(await page.isVisible('#email'), false)
    googleOnly = false
    google = false
    await page.goto(u.register)
    await page.waitForSelector('#request-code:visible')
    assert.match(
      await page.innerText('#purpose'),
      /alamat email penguji|approved Google account or its email/,
    )
    await page.uncheck('#accept')
    assert.equal(await page.isVisible('.sandbox'), false)
    await page.click('#google')
    assert.equal(google, false)
    await page.check('#accept')
    await page.click('#google')
    await page.waitForSelector('#message:visible')
    assert.ok(google && !(await page.isVisible('#google-choice')))
    await check('register')
    await page.fill('#email', address)
    await page.press('#email', 'Enter')
    await page.waitForSelector('#challenge:visible')
    assert.ok(requested && !(await page.isVisible('.inbox')))
    await page.click('#resend')
    await page.waitForFunction(() => document.querySelector('#resend')?.textContent?.includes(' s)'))
    assert.ok(resend && !(await page.isVisible('.inbox')))
    await check('verify')
    await page.fill('#otp', '123456')
    await page.press('#otp', 'Enter')
    await openAccountPanel(page, 'methods')
    await page.waitForSelector('#logout-all:visible')
    await page.locator('#toggle-google img').scrollIntoViewIfNeeded()
    // Firefox schedules the offscreen logo's lazy request after scrolling.
    await page.waitForFunction(() => {
      const image = document.querySelector('#toggle-google img')
      return image?.complete && image.naturalWidth > 0
    })
    await page.locator('#toggle-google img').evaluate((image) => image.decode())
    assert.ok(
      signedIn && !(await page.isVisible('#clock-controls')) && !(await page.isVisible('.test-notice')),
    )
    await check('account')
    assert.equal(await page.locator('#orders li').count(), 0)
    assert.equal(await page.isVisible('#alerts'), false)
    if (width < 500) {
      await page.selectOption('#jump', 'profile')
      await page.click('#jump-go')
    } else await page.click('.account-links a[href="#profile"]')
    await page.waitForURL('**#profile')
    await page.waitForFunction(() => document.querySelector('[data-lang]').hash === '#profile')
    await page.fill('#profile-name', 'Hidden\u202ename')
    await page.click('#save-name')
    assert.equal(displayName, '')
    assert.ok(await page.locator('#profile-name').evaluate((field) => !field.validity.valid))
    const nickname = 'Hoverli'.repeat(11)
    await page.fill('#profile-name', ' ' + nickname + ' ')
    await page.press('#profile-name', 'Enter')
    await page.waitForFunction(
      (value) => document.querySelector('#display-name').textContent === value,
      nickname,
    )
    orderVisible = true
    await openAccountPanel(page, 'subscription')
    await page.click('#refresh')
    await openAccountPanel(page, 'history')
    await page.waitForSelector('[data-refund]:visible')
    assert.equal(await page.inputValue('#profile-name'), nickname)
    await page.click('[data-refund]')
    await page.fill('#refund-amount', '69001')
    await page.selectOption('#refund-reason', 'mistake')
    await page.click('#send-refund')
    assert.ok(await page.locator('#refund-amount').evaluate((field) => !field.validity.valid))
    assert.equal(submissions, 0)
    await page.click('#cancel-refund')
    assert.equal(await page.isVisible('#refund-form'), false)
    await page.click('[data-refund]')
    await page.fill('#refund-amount', '20000')
    await page.selectOption('#refund-reason', 'mistake')
    await check('refund')
    await page.click('#send-refund')
    await page.waitForSelector('#confirm:visible')
    await page.keyboard.press('Escape')
    assert.equal(submissions, 0)
    await page.click('#send-refund')
    await page.click('#confirm #accept')
    await page.waitForSelector('#recover:visible')
    assert.equal(await page.inputValue('#refund-amount'), '20000')
    await page.click('#send-refund')
    await page.click('#confirm #accept')
    await page.waitForSelector('#refund-list li:visible')
    assert.equal(submissions, 2)
    assert.equal(await page.locator('#refund-list li').count(), 1)
    assert.match(await page.innerText('#refund-list'), new RegExp(caseId))
    assert.equal(await page.locator('[data-refund]').count(), 0)
    requests[0].status = 'approved'
    await page.click('#check-refunds')
    await page.waitForFunction(() => !document.querySelector('main').hasAttribute('aria-busy'))
    await openAccountPanel(page, 'history')
    await page.waitForSelector('[data-refund]:visible')
    await openAccountPanel(page, 'refunds')
    assert.match(await page.innerText('#refund-list'), /belum terkonfirmasi|not yet confirmed/)
    await openAccountPanel(page, 'history')
    await page.click('[data-refund]')
    assert.equal(await page.inputValue('#refund-amount'), '49000')
    await page.click('#cancel-refund')
    requests[0].status = 'rejected'
    requests[0].rejection = 'evidence'
    deletion = true
    await openAccountPanel(page, 'subscription')
    await page.click('#refresh')
    await openAccountPanel(page, 'boards')
    await page.waitForSelector('#board-pause:visible')
    assert.match(await page.innerText('#refund-list'), /belum memadai|Insufficient evidence/)
    await page.click('#board-pause')
    assert.ok(await page.isVisible('#privacy-state'))
    await check('refund-decision')
    await openAccountPanel(page, 'methods')
    await page.click('#logout-all')
    await page.waitForSelector('#confirm:visible')
    await page.keyboard.press('Escape')
    assert.equal(logout, false)
    await page.click('#logout-all')
    await page.click('#confirm #accept')
    await page.waitForSelector('#new-login:visible')
    assert.ok(logout && !(await page.isVisible('#workspace')))
    assert.equal(await page.inputValue('#profile-name'), '')
    assert.equal(await page.locator('#refund-list li').count(), 0)
    assert.equal(await page.textContent('#account-email'), '')
    assert.deepEqual(errors, [])
    console.log(
      lang,
      width,
      'registration, Google rejection, OTP resend, keyboard, confirmation, logout-all, axe and overflow passed',
    )
    await ctx.close()
  }
} finally {
  await browser.close()
}
