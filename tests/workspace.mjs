// Local role preview only. Inspect the queues without committing any decisions.
import assert from 'node:assert/strict'
import { lstatSync, mkdirSync, readFileSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { launch, context, site, openAccountPanel } from './browser.mjs'
import { checkButtons } from './buttons.mjs'

assert.equal(site, 'http://localhost:4321')
const file = '.local/akun-uji.txt'
const info = lstatSync(file)
assert.ok(info.isFile() && !(info.mode & 0o077))
const accounts = new Map(
  readFileSync(file, 'utf8')
    .trim()
    .split('\n')
    .slice(5)
    .map((line) => line.split(' | ').slice(1)),
)
assert.equal(accounts.size, 12)
const folder = 'test-results/workspace'
mkdirSync(folder, { recursive: true })
const engine = process.env.TEST_BROWSER || 'chromium'
const full = engine === 'chromium'
const browser = await launch()
const headers = { origin: site, 'x-guide': '1' }
const failures = []
const staffPanels = {
  support: ['tickets', 'vouchers'],
  finance: ['report', 'refunds', 'reviews', 'vouchers'],
  'review-finance': ['pending', 'report', 'refunds', 'reviews', 'vouchers'],
  editor: ['catalog'],
  'review-release': ['pending'],
  access: ['customers', 'staff', 'pending'],
  'access-2': ['customers', 'staff', 'pending'],
  auditor: ['audit', 'vouchers'],
  owner: ['business', 'vouchers'],
}

async function checkVoucherPanel(page, id) {
  const panel = page.locator('#staff-panel .voucher-panel')
  const query = panel.locator('#voucher-query')
  const support = id === 'support'
  await query.waitFor()
  assert.equal(await query.evaluate((input) => input.required), support)
  assert.equal(await panel.locator('[data-op=voucher-reset]').isVisible(), !support)
  assert.equal(await panel.locator('.voucher-create').count(), id === 'finance' ? 1 : 0)
  if (support) assert.equal(await panel.locator('table').count(), 0)

  await query.fill('HOVERLI20')
  await query.press('Enter')
  await panel.locator('table tbody tr td:first-child strong').filter({ hasText: /^HOVERLI20$/ }).waitFor()
  const headers = panel.locator('table thead th')
  assert.equal(await headers.count(), support ? 3 : 5)
  assert.equal(
    await panel.locator('[data-op=voucher-pause],[data-op=voucher-resume]').count(),
    id === 'finance' ? 1 : 0,
  )
  if (id !== 'review-finance')
    assert.equal(await panel.locator('[data-op=voucher-approve],[data-op=voucher-reject]').count(), 0)
}
async function check(page, key, screenshot = true) {
  await page.evaluate(async () => {
    await document.fonts.ready
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
  // Elements inside closed details may never start their animation in Chromium.
  await page.waitForFunction(() =>
    document
      .querySelector('.workspace-grid')
      .getAnimations({ subtree: true })
      .every(
        (a) =>
          a.effect.getTiming().iterations !== 1 ||
          a.playState === 'finished' ||
          !a.effect.target.checkVisibility(),
      ),
  )
  for (const width of full && screenshot ? [1504, 1024, 768, 344, 320, 390, 1440] : [390, 1440]) {
    await page.setViewportSize({ width, height: width === 344 ? 478 : width === 390 ? 844 : 950 })
    const excess = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (excess > 0) failures.push([key, width, 'overflow', excess])
    if (full && width === 768) {
      const scaled = await page.evaluate(() => {
        const root = document.documentElement
        root.style.fontSize = '200%'
        const excess = root.scrollWidth - innerWidth
        root.style.removeProperty('font-size')
        return excess
      })
      if (scaled > 0) failures.push([key, width, '200% overflow', scaled])
    }
    if (full && [320, 390, 1440].includes(width)) {
      try {
        await checkButtons(page, key)
      } catch (e) {
        failures.push([key, width, e.actual])
      }
      if (screenshot) await page.screenshot({ path: folder + '/' + key + '-' + width + '.png' })
    }
  }
  if (full && screenshot) {
    const { violations } = await new AxeBuilder({ page }).include('#content').analyze()
    for (const v of violations) failures.push([key, v.id, v.nodes.slice(0, 2).map((n) => n.target)])
  }
}
async function inspect(id, email, password) {
  const { page, ctx, errors } = await context(browser, 1440, 950, { hasTouch: true })
  page.setDefaultTimeout(12000)
  try {
    const login = await ctx.request.post('/api/staff/preview-login', {
      headers,
      data: { email, password },
      maxRedirects: 0,
    })
    assert.equal(login.status(), 200)
    const staff = (await login.json()).area === 'staff'
    const en = engine === 'webkit'
    await page.goto(staff ? (en ? '/en/admin' : '/id/admin') : en ? '/en/account' : '/id/akun')
    await page.evaluate(() => {
      document.addEventListener('animationstart', (event) => {
        if (event.animationName === 'workspace-enter') document.body.dataset.panelEntered = 'true'
      })
    })
    const nav = staff ? '#staff-nav' : '.account-links'
    await page.waitForSelector(nav + ' a[aria-current]')
    const keys = await page
      .locator(nav + ' a:visible')
      .evaluateAll((nodes) => nodes.map((n) => n.hash.slice(1)))
    assert.ok(keys.length)
    if (staff) {
      assert.equal(await page.textContent('#staff-principal'), email)
      assert.deepEqual([...keys].sort(), [...staffPanels[id]].sort(), id)
    } else assert.equal(keys.length, 9)
    for (const [index, key] of keys.entries()) {
      const name = id + '-' + key
      if (staff) {
        if (index) await page.press(nav + ' a[href="#' + key + '"]', 'Enter')
        await page.waitForSelector(nav + ' a[aria-current][href="#' + key + '"]')
        if (key === 'vouchers') await checkVoucherPanel(page, id)
        else await page.waitForSelector('#staff-panel tbody tr')
        assert.equal(await page.locator('#staff-panel > div').count(), 1)
      } else {
        if (index) await openAccountPanel(page, key)
        if (key === 'overview')
          await page.waitForSelector(id === 'free' ? '#recent-sample' : '#recent-patterns a')
        if (key === 'boards' && id !== 'free') {
          assert.equal(await page.locator('#board-name').evaluate((n) => n.readOnly), id === 'expired')
          assert.ok((await page.locator('#preview-items a').count()) >= 2)
          assert.ok(
            await page
              .locator('#items textarea')
              .evaluateAll(
                (inputs) => inputs.length >= 4 && inputs.every((input) => input.value.trim()),
              ),
          )
        }
        if (key === 'history' && id !== 'free') await page.waitForSelector('#orders li')
        if (key === 'refunds' && id === 'expired') await page.waitForSelector('#refund-list li')
      }
      assert.equal(await page.locator(nav + ' a[aria-current]').count(), 1)
      await check(page, name, staff || id === 'pro' || key === 'overview' || key === 'boards')
      if (key === 'tickets') {
        await page.locator('[data-op=ticket]').first().click()
        await page.click('[data-op=hide-ticket]')
        await page.click('[data-op=tickets-closed]')
        await page.waitForSelector('[data-op=reopen]')
        await page.click('[data-op=support-report]')
        await page.waitForSelector('#staff-support-report tbody tr')
      }
      if (key === 'catalog') {
        await page.click('[data-op=go-to-release]')
        await page.waitForSelector('#staff-scope:focus')
        await page.selectOption('#staff-scope', 'gallery')
        for (const field of ['artifact', 'evidence'])
          await page.click('[data-op=sample-staff-' + field + ']')
        await page.click('[data-op=review-release]')
        await page.click('[data-op=edit-release]')
      }
      if (key === 'report') {
        assert.equal(await page.inputValue('#report-provider'), 'local')
        assert.equal(await page.locator('.financials th:visible').count(), 2)
        await page.selectOption('#report-provider', 'all')
        assert.ok((await page.locator('.financials th:visible').count()) > 2)
        await page.click('[data-op=finance-report]')
        await page.waitForSelector('#report-provider')
        assert.equal(await page.inputValue('#report-provider'), 'all')
      }
      if (staff && (key === 'refunds' || key === 'reviews')) {
        await page
          .locator(key === 'refunds' ? '[data-op=refund-detail]' : '[data-op=review-detail]')
          .first()
          .click()
        await page.click('[data-op=finance-back]')
        if (id === 'review-finance' && key === 'refunds') {
          const proposed = page.locator('#staff-panel tbody tr').filter({ hasText: /12[.,]000/ })
          await proposed.locator('[data-op=refund-detail]').click()
          await page.click('[data-op=refund-approve]')
          await page.click('[data-op=sample-staff-finance-evidence]')
          assert.match(await page.inputValue('#staff-finance-evidence'), /^[0-9a-f]{64}$/)
          await page.click('[data-op=finance-cancel]')
          await page.click('[data-op=finance-back]')
        }
        if (key === 'reviews') {
          await page.click('[data-op=unsettled]')
          await page.waitForSelector('[data-op=unsettled-detail]')
          if (id === 'finance') {
            await page.locator('[data-op=unsettled-detail]').first().click()
            await page.click('[data-op=settlement]')
            await page.click('[data-op=sample-staff-transaction]')
            assert.ok(
              await page.locator('#staff-transaction').evaluate((input) => input.checkValidity()),
            )
            await page.click('[data-op=finance-cancel]')
            await page.click('[data-op=finance-back]')
          }
        }
      }
      if (key === 'staff') {
        await page.click('[data-op=sample-staff-target]')
        assert.match(await page.inputValue('#staff-target'), /^demo_trainee_[a-f0-9]{12}$/)
        await page.selectOption('#staff-role', 'support')
        await page.click('[data-op=grant]')
        await page.click('[data-op=cancel]')
      }
      if (key === 'staff' || key === 'audit') {
        const details = page.locator('.record-id').first()
        await details.locator('summary').press('Enter')
        await details.locator('code').waitFor()
        await details.locator('summary').press('Enter')
      }
      if (key === 'pending') {
        const approve = page.locator('[data-op=approve]').first()
        await approve.click()
        await page.click('[data-op=sample-staff-proof]')
        assert.match(await page.inputValue('#staff-proof'), /^[0-9a-f]{64}$/)
        await page.keyboard.press('Escape')
        assert.ok(await approve.evaluate((n) => document.activeElement === n))
      }
      console.log(name, 'OK')
    }
    if (full && keys.length > 1)
      assert.equal(await page.getAttribute('body', 'data-panel-entered'), 'true')
    if (id === 'pro') {
      await openAccountPanel(page, 'boards')
      const title = await page.inputValue('#board-name')
      await page.fill('#board-name', 'Navigation draft')
      await page.evaluate(() => {
        for (const id of ['profile', 'overview', 'boards'])
          document.querySelector('.account-links a[href="#' + id + '"]').click()
      })
      assert.equal(await page.inputValue('#board-name'), 'Navigation draft')
      assert.equal(await page.locator('.account-panels > section:visible').count(), 1)
      await page.fill('#board-name', title)
      await openAccountPanel(page, 'assistance')
    }
    if (!staff) {
      await page.setViewportSize({ width: 390, height: 844 })
      await openAccountPanel(page, 'profile')
      await page.goBack()
      await page.waitForSelector('#assistance:visible')
      await page.goForward()
      await page.waitForSelector('#profile:visible')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await openAccountPanel(page, 'overview')
      assert.equal(await page.locator('#overview').evaluate((n) => n.getAnimations().length), 0)
    }
    await page.click(staff ? '#staff-logout' : '#logout')
    if (id === 'pro') await page.click('#confirm #accept')
    await page.waitForSelector(staff ? '#role-login' : '#login:visible')
    assert.deepEqual(errors, [])
  } finally {
    await ctx.close()
  }
}
try {
  for (const [email, password] of accounts) {
    const id = email.split('@')[0]
    if (!/^[a-z0-9-]+@example\.test$/.test(email)) throw Error('Local account required')
    if (process.env.CHECK_ROLE && !process.env.CHECK_ROLE.split(',').includes(id)) continue
    try {
      await inspect(id, email, password)
    } catch (e) {
      failures.push([id, e.message.slice(0, 350)])
      console.error(id, e.message.slice(0, 350))
    }
  }
} finally {
  await browser.close()
}
if (failures.length) {
  console.error(JSON.stringify(failures, null, 2))
  process.exitCode = 1
}
