import { launch, context, site } from './browser.mjs'
import { checkButtons } from './buttons.mjs'
import { createHash } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { services, origin, enabled } from '../src/server/local.mjs'
import assert from 'node:assert/strict'
import { AxeBuilder } from '@axe-core/playwright'
assert.ok(enabled && origin === site, 'Local sandbox required')
const browser = await launch()
const { pool } = services()
const testAccounts = []
let scans = 0
const results = []
const captures = {
  Verification: 'verification',
  Checkout: 'checkout',
  Pending: 'pending',
  Paid: 'paid',
  'Saved board': 'board',
  'Review selection': 'review-board',
  'Read-only presentation': 'shared',
  'Read-only period': 'expired',
  'Failed payment': 'failed',
}
mkdirSync('test-results', { recursive: true })
if (process.env.REVIEW_UI) mkdirSync('.impeccable/review', { recursive: true })
async function check(page, state) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const issues = result.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])])
  if (issues.length) console.error(JSON.stringify(issues).slice(0, 700))
  assert.deepEqual(issues, [], state + ' failed accessibility check')
  scans++
  const overflow = await page.evaluate(() => {
    const root = document.documentElement
    const width = root.scrollWidth - root.clientWidth
    const boxes = [...document.querySelectorAll('button,select,a,textarea,input')].filter(
      (e) => e.getClientRects().length && e.closest('main,dialog') && !e.closest('details:not([open])'),
    )
    const clipped = boxes
      .filter(
        (e) => e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < 0,
      )
      .map((e) => e.id || e.tagName)
    return { width, clipped }
  })
  assert.deepEqual(overflow, { width: 0, clipped: [] }, state + ' must fit the window')
  const width = page.viewportSize().width
  const buttons = await checkButtons(page, state)
  results.push({
    state,
    width,
    buttons,
    lang: await page.getAttribute('html', 'lang'),
    axe: issues,
    overflow,
  })
  if (process.env.REVIEW_UI && captures[state]) {
    const prefix = width < 500 ? 'mobile-' : ''
    await page.screenshot({
      path: '.impeccable/review/' + prefix + captures[state] + '.png',
      animations: 'disabled',
      fullPage: true,
      mask: [
        page.locator('.inbox #receipt:visible'),
        page.locator('#otp:visible'),
        page.locator('#share-url:visible'),
      ],
      maskColor: '#c8d7e5',
    })
  }
}
try {
  for (const [lang, width] of [
    ['id', 1440],
    ['en', 390],
  ]) {
    const { page: p, errors, ctx } = await context(browser, width, 850, { hasTouch: width < 500 })
    await p.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (value) => {
            window.lastWrite = value
          },
        },
      }),
    )
    const root = '/' + lang
    const account = root + (lang === 'id' ? '/akun' : '/account')
    p.setDefaultTimeout(8500)
    p.on('response', (r) => {
      if (r.status() >= 400 && r.url().includes('/api/'))
        console.error('API', new URL(r.url()).pathname.split('/').slice(0, 3).join('/'), r.status())
    })
    await p.goto(root + '/pro?add=b01a&impl=gsap')
    assert.equal(await p.locator('.presentation li').count(), 3)
    assert.equal(await p.locator('.offers .offer').count(), 3)
    await p.waitForSelector('a[data-months="6"][href*="' + (lang === 'id' ? 'masuk' : 'login') + '"]')
    await p.click('a[data-months="6"]')
    await p.waitForSelector('#access:visible')
    await check(p, 'Sign in')
    await p.locator('.legacy summary').click()
    await checkButtons(p, 'Legacy sign in')
    await p.locator('.legacy summary').click()
    assert.equal(await p.locator('.footer [data-session=out]:visible').count(), 2)
    assert.equal(await p.locator('.footer [data-session=in]:visible').count(), 0)
    await p.click('#switch-mode')
    await p.waitForSelector('#accept:visible')
    const alias = 'account-' + Date.now() + '@example.test'
    await p.fill('#email', alias)
    await p.click('#request-code')
    assert.equal(await p.isVisible('#identify'), true)
    await p.check('#accept')
    await check(p, 'Register')
    await p.click('#request-code')
    await p.waitForSelector('#challenge:visible')
    const device = (await ctx.cookies()).find((c) => c.name === 'guide_device').value
    testAccounts.push(
      createHash('sha256')
        .update('mail:' + device + ':' + alias)
        .digest('hex')
        .slice(0, 52) + '@example.test',
    )
    await p.click('.inbox summary')
    assert.ok(await p.isDisabled('#resend'))
    await check(p, 'Verification')
    await p.click('#fill-code')
    await p.click('#confirm-code')
    await p.waitForSelector('#checkout:visible')
    assert.match(await p.textContent('#total'), /372[.,]000/)
    await p.check('input[value="flex"]')
    await p.check('input[value="automatic"]')
    assert.equal(await p.isChecked('#consent'), false)
    await check(p, 'Checkout')
    assert.equal(await p.locator('.footer [data-session=out]:visible').count(), 0)
    const links = await p
      .locator('.footer [data-session=in]:visible')
      .evaluateAll((items) => items.map((link) => link.getAttribute('href')))
    assert.deepEqual(links, [account + '#subscription', account + '#methods'])
    await p.check('#terms')
    await p.click('#submit')
    assert.ok(await p.isVisible('#checkout'))
    await p.check('#consent')
    await p.check('input[value="single"]')
    assert.equal(await p.isChecked('#consent'), false)
    assert.ok(!(await p.isVisible('#consent')))
    await p.check('input[value="recurring"]')
    await p.check('#terms')
    await p.check('#consent')
    await p.click('#submit')
    await p.waitForSelector('#simulation:visible')
    assert.equal(await p.isVisible('#editor'), false)
    await check(p, 'Pending')
    await p.click('[data-action=failed]')
    await p.waitForSelector('#again:visible')
    assert.equal(await p.isVisible('#editor'), false)
    await check(p, 'Failed payment')
    await p.click('#again')
    await p.check('input[value="recurring"]')
    await p.check('#terms')
    await p.check('#consent')
    await p.click('#submit')
    await p.waitForSelector('#simulation:visible')
    await p.click('[data-action=success]')
    await p.waitForSelector('#receipt:visible')
    await check(p, 'Paid')
    const file = p.waitForEvent('download')
    await p.click('#receipt')
    assert.match((await file).suggestedFilename(), /^guide-.*\.txt$/)
    await p.click('#boards')
    await p.waitForURL('**' + account + '?add=b01a&impl=gsap')
    await p.fill('#board-name', 'Blue hillside')
    await p.waitForSelector('#items li textarea')
    assert.equal(await p.locator('#items li').count(), 1)
    await p.locator('#items textarea').first().fill('Client reason')
    await p.locator('#items textarea').nth(1).fill('Test confidential')
    await p.selectOption('#item-select', 'e01a-js')
    await p.click('#add-item')
    await p.click('#add-item')
    assert.equal(await p.locator('#items li').count(), 2)
    await p.locator('#items li').nth(1).locator('button.error').click()
    assert.equal(await p.locator('#items li').count(), 1)
    await p.click('#add-item')
    await p.locator('#items li').first().locator('button').nth(1).click()
    assert.match(await p.locator('#items li').first().innerText(), /Before/)
    await p.locator('#items li').first().locator('button').nth(1).click()
    await p.locator('#items li').nth(1).locator('button').first().click()
    assert.match(await p.locator('#items li').nth(0).innerText(), /Before/)
    await p.click('#save-board')
    await p.waitForSelector('#project-actions:visible')
    await p.waitForFunction(() => !document.querySelector('#present').disabled)
    await check(p, 'Saved board')
    await p.click('#present')
    await check(p, 'Review selection')
    assert.ok(!(await p.innerText('#review')).includes('Test confidential'))
    await p.locator('#selection input').nth(1).check()
    await p.click('#create-link')
    await p.waitForSelector('#share-url:visible')
    const shareUrl = await p.inputValue('#share-url')
    await p.click('#copy-share')
    assert.equal(
      await p.evaluate(() => window.lastWrite === document.querySelector('#share-url').value),
      true,
    )
    const popup = p.waitForEvent('popup')
    await p.click('#visit')
    const preview = await popup
    await preview.waitForSelector('.presentation li')
    assert.equal(await preview.evaluate(() => window.opener === null), true)
    assert.equal((await preview.innerText('body')).includes('Test confidential'), false)
    await preview.close()
    const clientContext = await browser.newContext({ viewport: { width, height: 800 } })
    const client = await clientContext.newPage()
    assert.equal((await client.goto(shareUrl)).status(), 200)
    assert.ok((await client.innerText('body')).includes('Client reason'))
    assert.ok(!(await client.content()).includes('Test confidential'))
    assert.equal(await client.locator('li').count(), 1)
    await check(client, 'Read-only presentation')
    await client.click('.mast .action')
    assert.notEqual(await client.getAttribute('html', 'lang'), lang)
    await p.click('#close-review')
    await p.click('#links button')
    await p.click('#accept')
    await p.waitForSelector('#links button', { state: 'detached' })
    assert.equal((await client.reload()).status(), 404)
    await clientContext.close()
    await p.click('#duplicate')
    await p.waitForFunction(() => document.querySelectorAll('#board-list button').length === 2)
    const exported = await p.request.get(await p.getAttribute('#export', 'href'))
    assert.equal((await exported.json()).items[1].note, 'Test confidential')
    await p.click('#new-board')
    await p.waitForFunction(() => document.activeElement.id === 'board-name')
    await p.fill('#board-name', 'Draft')
    await p.locator('#board-list button').last().click()
    await p.click('button[value=back]')
    assert.equal(await p.inputValue('#board-name'), 'Draft')
    await p.locator('#board-list button').last().click()
    await p.click('#accept')
    await p.waitForSelector('#duplicate:visible')
    await p.click('#delete-board')
    await p.click('#accept')
    await p.waitForFunction(() => document.querySelectorAll('#board-list button').length === 1)
    await p.click('#refresh')
    await p.waitForSelector('#board-name:visible')
    await p.click('#clock-controls summary')
    await p.click('[data-operation=renew]')
    await p.waitForFunction(() => !document.querySelector('main').hasAttribute('aria-busy'))
    await p.click('[data-operation=decline]')
    await p.click('#order-link')
    await p.waitForSelector('#simulation:visible')
    await check(p, 'Payment recovery')
    await p.click('[data-action=success]')
    await p.waitForSelector('#receipt:visible')
    await p.click('#boards')
    await p.click('#cancel-plan')
    await p.click('#accept')
    await p.waitForSelector('#cancel-plan', { state: 'hidden' })
    await p.click('#logout')
    await p.waitForSelector('#new-login')
    await p.click('#new-login')
    await p.fill('#email', alias)
    await p.click('#request-code')
    await p.waitForSelector('#challenge:visible')
    await p.click('.inbox summary')
    await p.click('#fill-code')
    await p.click('#confirm-code')
    await p.waitForFunction(() => document.querySelectorAll('#board-list button').length === 1)
    assert.equal(await p.isVisible('#cancel-plan'), false)
    if (!(await p.locator('#clock-controls').evaluate((el) => el.open)))
      await p.click('#clock-controls summary')
    await p.click('[data-operation=expire]')
    await p.click('#accept')
    await p.waitForSelector('#checkout-area:visible')
    await p.waitForFunction(() => !document.querySelector('main').hasAttribute('aria-busy'))
    await p.waitForSelector('#export:visible')
    assert.equal(await p.isVisible('#save-board'), false)
    assert.equal(await p.isVisible('#present'), false)
    await check(p, 'Read-only period')
    assert.deepEqual(errors, [])
    console.log(
      lang,
      width,
      'test login, renewal consent, board, reorder, private note, export, read-only share, revoke, cancel, restore OK',
    )
    await ctx.close()
  }
  console.log(scans, 'account accessibility checks OK')
} finally {
  writeFileSync('test-results/account.json', JSON.stringify({ scans, results }, null, 2) + '\n')
  await browser.close()
  for (const email of testAccounts) await pool.query('DELETE FROM "user" WHERE email=$1', [email])
  await pool.end()
}
