import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { context, launch } from './browser.mjs'
import { checkButtons } from './buttons.mjs'
import { routes } from '../src/lib/shared.ts'
import { money } from '../src/lib/pro.ts'

const browser = await launch()
const folder = 'test-results/pricing'
mkdirSync(folder, { recursive: true })
try {
  for (const [lang, width] of [
    ['id', 1440],
    ['en', 1024],
    ['id', 768],
    ['en', 390],
    ['id', 320],
  ]) {
    const { ctx, page, errors } = await context(browser, width, 960, {
      reducedMotion: 'reduce',
      hasTouch: width < 800,
    })
    page.setDefaultTimeout(12000)
    const u = routes(lang)
    const requests = []
    let account = { mode: 'production', payments: 'off', signedIn: false }
    let sub = {}
    await ctx.route('**/api/**', (r) => {
      const url = new URL(r.request().url())
      if (r.request().method() === 'GET' && url.pathname === '/api/auth/status')
        return r.fulfill({ json: account })
      if (r.request().method() === 'GET' && url.pathname === '/api/me/subscription')
        return r.fulfill({ json: sub })
      requests.push(url.pathname)
      return r.abort()
    })
    const visit = async () => {
      await page.goto(u.pro + '#plans')
      await page.waitForSelector('[data-months]:visible')
      await page.evaluate(() => document.fonts.ready)
    }
    await visit()
    const validate = async () => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
      await checkButtons(page, lang + '-' + width)
    }
    await validate()
    const section = page.locator('#plans')
    assert.equal(await section.locator('.offer').count(), 3)
    assert.equal(await section.locator('[data-months]:visible').count(), 3)
    const plans = [
      [1, 19000],
      [6, 102000],
      [12, 192000],
    ]
    const buttons = section.locator('[data-months]')
    if (width >= 768) {
      const prices = await section
        .locator('.amount')
        .evaluateAll((list) => list.map((el) => Math.round(el.getBoundingClientRect().top)))
      assert.equal(new Set(prices).size, 1)
      const y = await buttons.evaluateAll((list) =>
        list.map((el) => Math.round(el.getBoundingClientRect().top)),
      )
      assert.equal(new Set(y).size, 1)
    }
    if (browser.browserType().name() === 'chromium') {
      await section.screenshot({ path: folder + '/' + lang + '-' + width + '.png' })
      const scan = await new AxeBuilder({ page })
        .include('#plans')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
      assert.deepEqual(
        scan.violations.map((x) => [x.id, x.nodes.map((y) => y.target)]),
        [],
      )
    }
    const totals =
      lang === 'id'
        ? ['Rp\u00a019.000', 'Rp\u00a0102.000', 'Rp\u00a0192.000']
        : ['IDR\u00a019,000', 'IDR\u00a0102,000', 'IDR\u00a0192,000']
    for (const [idx, [months, amount]] of plans.entries()) {
      const button = buttons.nth(idx)
      assert.equal(money(amount, lang), totals[idx])
      assert.equal(await button.getAttribute('href'), u.checkout + '?months=' + months)
      assert.ok((await section.locator('.amount').nth(idx).textContent()).includes(money(amount, lang)))
      if (months > 1) {
        const card = section.locator('.offer').nth(idx)
        assert.ok((await card.innerText()).includes(money(amount / months, lang)))
        assert.ok((await card.innerText()).includes(money(19000 * months - amount, lang)))
      }
      assert.match(await button.textContent(), lang === 'id' ? /Simulasi/ : /Simulate/)
      if (width <= 390) await button.tap()
      else {
        await button.focus()
        await page.keyboard.press('Enter')
      }
      await page.waitForSelector('#guard:visible #guard-title:not(:empty)')
      assert.equal(new URL(page.url()).searchParams.get('months'), String(months))
      const title = await page.textContent('#guard-title')
      assert.ok(title.includes(money(amount, lang)), `${title} should include ${money(amount, lang)}`)
      const fields = page.locator('#terms-preview input[type=radio]')
      assert.equal(
        await page.locator('#guard .decision #demo-voucher input[type=text]:visible').count(),
        1,
      )
      assert.equal(await fields.count(), 3)
      assert.equal(await fields.nth(idx).isChecked(), true)
      assert.equal(await page.locator('.term-track .filled').count(), months)
      assert.match(await page.innerText('#payment-mode'), lang === 'id' ? /belum dibuka/ : /closed/)
      assert.equal(await page.isVisible('#submit'), false)
      await validate()
      if (idx === 0) {
        await page.screenshot({
          path: folder + '/checkout-' + lang + '-' + width + '.png',
          fullPage: true,
        })
        const scan = await new AxeBuilder({ page })
          .include('main')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
        assert.deepEqual(
          scan.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          [],
        )
        if (width < 800) await fields.nth(1).locator('..').tap()
        else await fields.first().press('ArrowDown')
        assert.equal(await fields.nth(1).isChecked(), true)
        assert.equal(await page.locator('.term-track .filled').count(), 6)
        assert.ok((await page.textContent('#guard-title')).includes(totals[1]))
        assert.equal(new URL(page.url()).searchParams.get('months'), '6')
        assert.equal(
          await page.locator('[data-lang]').getAttribute('href'),
          routes(lang === 'id' ? 'en' : 'id').checkout + '?months=6',
        )
        assert.equal(await page.locator('#purchase').isVisible(), false)
      }
      await page.click('#proceed')
      await page.waitForSelector('[data-months]:visible')
    }
    account = { mode: 'production', payments: 'test', signedIn: false }
    await page.reload()
    await page.waitForSelector('[data-months]:visible')
    for (const [idx, [months]] of plans.entries())
      assert.equal(await buttons.nth(idx).getAttribute('href'), u.login + '?months=' + months)
    account.signedIn = true
    for (const state of [{ active: true }, { pendingOrder: 'pending' }, { review: true }]) {
      sub = state
      await page.reload()
      await page.waitForSelector('#pro-next[href*="subscription"]:visible')
      assert.equal(await page.locator('[data-months]:visible').count(), 0)
    }
    assert.deepEqual(requests, [])
    assert.deepEqual(errors, [])
    console.log(lang, width, 'pricing OK')
    await ctx.close()
  }
} finally {
  await browser.close()
}
