import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { context, launch } from './browser.mjs'
import { checkButtons } from './buttons.mjs'
import { routes } from '../src/lib/shared.ts'
import { money } from '../src/lib/pro.ts'
const folder = 'test-results/comparison'
mkdirSync(folder, { recursive: true })
const browser = await launch()
try {
  for (const [lang, width] of [
    ['id', 1440],
    ['id', 390],
    ['en', 320],
  ]) {
    const {
      page: p,
      ctx,
      errors,
    } = await context(browser, width, 860, {
      reducedMotion: width < 500 ? 'reduce' : 'no-preference',
      hasTouch: width < 500,
    })
    p.setDefaultTimeout(13000)
    const urls = routes(lang)
    const shot = async (id) => {
      await p.evaluate(() => document.fonts.ready)
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await p.screenshot({ path: folder + '/' + id + '-' + width + '.png' })
      await checkButtons(p, id)
    }
    const check = async (selector) => {
      const findings = await new AxeBuilder({ page: p })
        .include(selector)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
      assert.deepEqual(
        findings.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
      )
    }
    await p.goto(urls.gallery)
    const controls = p.locator('#results [data-compare]')
    await controls.first().waitFor()
    const checkCompareIcon = async (selected) => {
      const button = controls.first()
      assert.equal(await button.getAttribute('aria-pressed'), String(selected))
      const icon = button.locator('[data-icon=compare]')
      assert.ok(await icon.isVisible())
      const state = await icon.evaluate(async (svg) => {
        await Promise.all(svg.getAnimations({ subtree: true }).map((a) => a.finished))
        const [fold, left, right] = svg.children
        const button = getComputedStyle(svg.parentElement)
        const tip = (path) =>
          path.getPointAtLength(path.getTotalLength() / 2).matrixTransform(path.getScreenCTM()).x
        return {
          background: button.backgroundColor,
          radius: button.borderRadius,
          accent: getComputedStyle(fold.firstElementChild).fill,
          strokes: [left, right].map((path) => getComputedStyle(path).stroke),
          gap: Math.abs(tip(left) - tip(right)),
          panels: fold.getBoundingClientRect().width,
          arm: left.getBoundingClientRect().height,
          duration: parseFloat(getComputedStyle(left).transitionDuration),
        }
      })
      assert.equal(state.background, 'rgb(227, 241, 250)')
      assert.equal(state.radius, '50%')
      assert.equal(state.accent, 'rgb(9, 95, 146)')
      assert.ok(state.strokes.every((stroke) => stroke === (selected ? state.accent : state.background)))
      assert.equal(state.duration > 0, width >= 500)
      if (selected) assert.ok(state.gap < 0.1 && state.panels < 0.1 && Math.abs(state.arm - 12) < 0.1)
      else assert.ok(state.gap > 14 && state.panels > 20 && state.arm > 4)
    }
    const trayPosition = () =>
      p.locator('#compare-tray').evaluate((tray) => {
        const box = tray.getBoundingClientRect()
        return {
          fixed: getComputedStyle(tray).position,
          center: Math.round(box.x + box.width / 2),
          bottom: Math.round(innerHeight - box.bottom),
          controls: [tray, ...tray.querySelectorAll(':scope > button')].map((el) => {
            const { x, y, width, height } = el.getBoundingClientRect()
            return [x, y, width, height].map(Math.round)
          }),
        }
      })
    await checkCompareIcon(false)
    if (width === 1440) {
      // Reproduce the scroll position where the first row passes behind the sticky toolbar.
      const point = await controls.first().evaluate(async (button) => {
        await document.fonts.ready
        const entrance = document.querySelector('main').getAnimations()
        await Promise.all(entrance.map((a) => a.finished))
        const tools = document.querySelector('.tools')
        const top = document.querySelector('.mast').getBoundingClientRect().bottom
        const box = button.getBoundingClientRect()
        window.scrollBy(0, box.top + box.height / 2 - top - tools.offsetHeight / 2)
        await new Promise(requestAnimationFrame)
        const rect = button.getBoundingClientRect()
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      })
      await p.mouse.click(point.x, point.y)
      assert.ok(await p.locator('#search:focus').count(), 'Search must receive the click')
      const next = p.locator('#results a.result').nth(1)
      await next.evaluate((link) => link.focus({ preventScroll: true }))
      const macWebKit = browser.browserType().name() === 'webkit' && process.platform === 'darwin'
      await p.keyboard.press(macWebKit ? 'Alt+Shift+Tab' : 'Shift+Tab')
      const visible = await controls.first().evaluate((button) => {
        const bar = document.querySelector('.tools').getBoundingClientRect()
        return button === document.activeElement && button.getBoundingClientRect().top >= bar.bottom
      })
      assert.ok(visible, 'Keyboard focus must reveal the compare button below the toolbar')
      await p.evaluate(() => window.scrollTo(0, 0))
    }
    assert.ok(
      await controls.evaluateAll((buttons) =>
        buttons.every((button) => {
          const card = button.parentElement.querySelector('a.result')
          const box = card.getBoundingClientRect()
          const icon = button.getBoundingClientRect()
          const clear = [...card.querySelectorAll('.card-media, .result-text > *')].every((el) => {
            const text = el.getBoundingClientRect()
            return text.right <= icon.left || text.bottom <= icon.top
          })
          return clear && icon.right <= box.right && icon.bottom <= box.bottom &&
            icon.width >= 44 && icon.height >= 44
        }),
      ),
      'Compare targets must stay clear of wrapped captions',
    )
    const first = await controls.first().getAttribute('data-compare')
    await controls.first().press('Enter')
    await p.waitForSelector('#compare-open:disabled')
    await checkCompareIcon(true)
    const anchor = await trayPosition()
    assert.equal(anchor.fixed, 'fixed')
    assert.equal(anchor.center, Math.round(width / 2))
    assert.equal(anchor.bottom, 16)
    await p.evaluate(() => window.scrollBy(0, innerHeight))
    assert.deepEqual(await trayPosition(), anchor)
    await controls.first().press('Space')
    await p.waitForSelector('#compare-tray', { state: 'hidden' })
    await checkCompareIcon(false)
    await controls.first().click()
    await p.waitForSelector('#compare-open:disabled')
    await checkCompareIcon(true)
    await p.locator('#pages a[data-page="2"]').click()
    await p.waitForSelector('#pages a[data-page="2"][aria-current]')
    await controls.first().click()
    await p.waitForSelector('#compare-open:enabled')
    assert.deepEqual(await trayPosition(), anchor)
    await p.click('#compare-open')
    await p.waitForSelector('#compare-dialog[open] article:nth-child(2)')
    assert.equal(await p.locator('#compare-dialog article').count(), 2)
    assert.equal(await p.locator('#compare-dialog article .device-mark').count(), 2)
    await p.keyboard.press('Escape')
    await p.waitForSelector('#compare-open:focus')
    await controls.nth(1).click()
    assert.deepEqual(await trayPosition(), anchor)
    await controls.nth(2).click()
    assert.deepEqual(await trayPosition(), anchor)
    await p.waitForSelector('#compare-tray>div button:nth-child(3)')
    assert.equal(await p.locator('#compare-tray>div button').count(), 3)
    await shot('selected')
    await p.click('#compare-open')
    await p.waitForSelector('#compare-dialog[open] article:nth-child(3)')
    const clips = p.locator('#compare-dialog article button:first-child')
    await clips.first().click()
    await p.waitForSelector('#compare-dialog video.playing')
    await clips.nth(1).click()
    await p.waitForSelector('#compare-dialog article:nth-child(2) video.playing')
    assert.equal(await p.locator('video').count(), 1)
    await clips.nth(1).click()
    await p.locator('#compare-dialog article').first().scrollIntoViewIfNeeded()
    await p.waitForTimeout(250)
    await shot('dialog')
    await check('#compare-dialog')
    await p.locator('#compare-dialog article .primary').first().click()
    await p.waitForSelector('#viewer[open] #pattern-name:visible')
    assert.ok(p.url().includes(first))
    await p.keyboard.press('Escape')
    await p.waitForSelector('#viewer[open]', { state: 'detached' })
    await p.locator('#compare-tray>div button').first().click()
    assert.equal(await p.locator('#compare-tray>div button').count(), 2)
    assert.deepEqual(await trayPosition(), anchor)
    await p.click('#compare-clear')
    await p.waitForSelector('#compare-tray', { state: 'hidden' })
    await p.click('#identify')
    const finder = p.locator('.finder-answer [data-compare]')
    await finder.first().waitFor()
    await finder.first().click()
    await finder.nth(1).click()
    await p.waitForSelector('#compare-open:enabled')
    await shot('finder')
    assert.equal(
      await finder.first().evaluate((b) => {
        const a = b.getBoundingClientRect(),
          c = b.parentElement.querySelector('.compare-copy').getBoundingClientRect()
        return a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top
      }),
      false,
    )
    assert.equal(await p.locator('.finder-answer [data-chosen]').count(), 0)
    await p.click('#compare-clear')
    await p.goto(urls.gallery)
    if (await p.locator('#sort option[value="recommended"]').count()) {
      await p.selectOption('#sort', 'recommended')
      await p.waitForSelector('.project-reason')
      assert.ok(
        await p.locator('.project-reason').evaluateAll((notes) =>
          notes.every((note) => {
            const item = note.parentElement
            const bottom = item.querySelector('[data-compare]').getBoundingClientRect().bottom
            return bottom <= item.querySelector('a.result').getBoundingClientRect().bottom &&
              bottom < note.getBoundingClientRect().top
          }),
        ),
        'Project notes stay outside the card and below the compare target',
      )
    }
    await p.route('**/api/auth/status', (route) =>
      route.fulfill({ json: { mode: 'disabled', signedIn: false } }),
    )
    await p.goto(urls.checkout + '?months=1')
    await p.waitForSelector('#demo-voucher input')
    const coupon = p.locator('#demo-voucher input')
    await coupon.fill('BADCODE')
    await coupon.press('Enter')
    await p.waitForSelector('#demo-voucher [aria-invalid=true]')
    await p.click('#demo-start')
    assert.ok(await p.isVisible('#terms-preview'))
    await p.click('#demo-voucher [data-example]')
    assert.ok((await p.innerText('#guard-title')).includes(money(15200, lang)))
    await shot('voucher')
    await check('#payment-demo')
    await p.locator('#terms-preview input[type=radio]').last().check()
    assert.ok((await p.innerText('#guard-title')).includes(money(153600, lang)))
    await p.locator('#demo-voucher button').first().click()
    assert.ok((await p.innerText('#guard-title')).includes(money(192000, lang)))
    await coupon.fill('hoverli20')
    await coupon.press('Enter')
    await p.click('#demo-start')
    await p.check('#demo-methods [value=wallet]')
    await p.click('#demo-review')
    assert.ok((await p.innerText('#demo-balance')).includes(money(96400, lang)))
    await p.click('#demo-confirm')
    await p.waitForSelector('#demo-result[data-state=paid]')
    assert.ok((await p.innerText('#demo-discount')).includes(money(-38400, lang)))
    assert.deepEqual(errors, [])
    console.log(
      lang,
      width,
      'comparison across pages, limit, playback, details, finder, voucher totals, axe OK',
    )
    await ctx.close()
  }
} finally {
  await browser.close()
}
