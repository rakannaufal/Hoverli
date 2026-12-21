import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { AxeBuilder } from '@axe-core/playwright'
import { context, launch, site } from './browser.mjs'
import { checkButtons } from './buttons.mjs'
import { routes } from '../src/lib/shared.ts'
import { duration, money, plans } from '../src/lib/pro.ts'

const browser = await launch()
try {
  for (const [lang, width] of [
    ['id', 1440],
    ['en', 320],
    ['id', 390],
  ]) {
    const narrow = width < 500
    const { ctx, page, errors } = await context(browser, width, 850, {
      hasTouch: narrow,
      reducedMotion: narrow ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(12000)
    const u = routes(lang)
    const forbidden = []
    let mode = 'disabled'
    await ctx.route('**/*', (route) => {
      const req = route.request()
      const url = new URL(req.url())
      if (req.method() === 'GET' && url.origin === new URL(site).origin) {
        if (url.pathname === '/api/auth/status')
          return route.fulfill({ json: { mode, signedIn: false, payments: 'off' } })
        if (!url.pathname.startsWith('/api/')) return route.continue()
      }
      forbidden.push([req.method(), url.pathname])
      return route.abort()
    })
    const activate = async (id) => {
      const control = page.locator('#' + id)
      if (narrow) await control.tap()
      else await control.press('Enter')
    }
    const verify = async (step, scan = false) => {
      const item = page.locator('#payment-demo ol [aria-current="step"]')
      assert.equal(await item.locator('b').textContent(), String(step))
      assert.equal(await page.isVisible('#purchase'), false)
      assert.equal(await page.isVisible('#submit'), false)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
      await checkButtons(page, lang + '-' + step)
      if (scan && browser.browserType().name() === 'chromium') {
        const report = await new AxeBuilder({ page })
          .include('main')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
        assert.deepEqual(
          report.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
          [],
        )
      }
    }
    await page.goto(u.checkout + '?success=1')
    await page.waitForSelector('#demo-start')
    assert.equal(await page.isVisible('#demo-result'), false)
    assert.equal(await page.isVisible('#demo-download'), false)
    await verify(1)
    await activate('demo-start')
    await activate('demo-plan')
    assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'LEGEND')
    const method = page.locator('#demo-methods input')
    for (const [i, plan] of plans.entries()) {
      await page.locator('#terms-preview input[type=radio]').nth(i).check()
      await activate('demo-start')
      await verify(2, i === 0)
      assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'LEGEND')
      if (narrow) await method.nth(i).locator('..').tap()
      else if (i > 0) await method.first().press(i === 1 ? 'ArrowDown' : 'ArrowUp')
      assert.ok(await method.nth(i).isChecked())
      const label = await method.nth(i).locator('..').locator('strong').textContent()
      assert.equal(await page.textContent('#demo-method'), label)
      await activate('demo-review')
      await verify(3, i === 0)
      assert.ok((await page.innerText('#demo-confirm')).includes(money(plan.amount, lang)))
      assert.equal(await page.innerText('#demo-pay h2'), label)
      assert.equal(
        await page.getAttribute('[data-instrument]:visible', 'data-instrument'),
        ['qr', 'bank', 'wallet'][i],
      )
      if (i === 0) {
        await activate('demo-change')
        await activate('demo-review')
        await activate('demo-cancel')
        await page.waitForSelector('#demo-result[data-state="cancelled"]')
        await verify(4)
        assert.equal(await page.isVisible('#demo-download'), false)
        await activate('demo-reset')
        await activate('demo-start')
        await activate('demo-review')
        await activate('demo-fail')
        await page.waitForSelector('#demo-result[data-state="failed"]')
        await verify(4, true)
        assert.equal(await page.isVisible('#demo-download'), false)
        await activate('demo-retry')
        await activate('demo-review')
      }
      await page.locator('#demo-confirm').evaluate((button) => {
        button.click()
        button.click()
      })
      assert.equal(await page.getAttribute('#demo-result', 'data-state'), 'processing')
      assert.equal(await page.isVisible('#demo-confirm'), false)
      await page.waitForSelector('#demo-result[data-state="paid"]')
      await verify(4, i === 0)
      const reference = await page.innerText('#demo-reference')
      assert.match(reference, /^DEMO-[0-9A-F]{8}$/)
      const file = page.waitForEvent('download')
      await activate('demo-download')
      const download = await file
      assert.equal(download.suggestedFilename(), 'hoverli-demo-' + lang + '.txt')
      const content = await readFile(await download.path(), 'utf8')
      for (const expected of [
        reference,
        label,
        duration(plan.months, lang),
        money(plan.amount, lang),
        money(0, lang),
        lang === 'id' ? 'Bukan bukti transaksi' : 'Not proof of payment',
      ])
        assert.ok(content.includes(expected), expected)
      if (i === 2) {
        await activate('demo-board')
        await page.waitForURL('**' + u.pro + '#sample')
        await page.waitForSelector('#sample')
      } else {
        await activate('demo-reset')
        assert.equal(await page.isVisible('#demo-download'), false)
        assert.ok(await page.isVisible('#demo-start'))
      }
    }
    mode = 'production'
    await page.goto(u.checkout + '?months=6')
    await activate('demo-start')
    await activate('demo-review')
    await activate('demo-confirm')
    await page.reload()
    await page.waitForSelector('#demo-start')
    assert.equal(await page.isVisible('#demo-download'), false)
    assert.equal(await page.isVisible('#demo-result'), false)
    assert.deepEqual(forbidden, [])
    assert.deepEqual(errors, [])
    await ctx.close()
    console.log(
      lang,
      width,
      'all plans, methods, cancel, retry, receipt, keyboard/touch, reset, sample board, no payment requests OK',
    )
  }
} finally {
  await browser.close()
}
