import { openAccountPanel, launch, context, site } from './browser.mjs'
import { createHash, randomUUID } from 'node:crypto'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { services, origin, enabled } from '../src/server/local.mjs'
assert.ok(
  enabled && origin === site && new URL(site).hostname === 'localhost',
  'Use the local sandbox only',
)
const { pool } = services()
const browser = await launch()
const created = new Set(),
  passed = []
const pass = (message) => {
  passed.push(message)
  console.log(message)
}
const alias = () => 'qa-' + randomUUID() + '@example.test'
const status = async (page) => (await page.request.get('/api/auth/status')).json()
async function remember(page, address) {
  const device = (await page.context().cookies()).find((c) => c.name === 'guide_device')?.value
  assert.ok(device)
  const email =
    createHash('sha256')
      .update('mail:' + device + ':' + address)
      .digest('hex')
      .slice(0, 52) + '@example.test'
  created.add(email)
}
async function google(page, address, signup = false) {
  await page.waitForSelector('#access:visible')
  await remember(page, address)
  if (signup) await page.check('#accept')
  await page.click('#google')
  await page.fill('#google-email', address)
  await page.click('#google-form button.action')
}
async function verify(page) {
  await page.waitForSelector('#challenge:visible')
  await page.click('.inbox summary')
  await page.click('#fill-code')
  await page.click('#confirm-code')
}
async function changeLanguage(page) {
  const url = await page.getAttribute('[data-lang]', 'href')
  await page.click('.language summary')
  await page.click('[data-lang]')
  await page.waitForURL(new URL(url, site).href)
}
async function account(page) {
  await page.waitForSelector('#workspace:visible')
  await page.waitForFunction(() => !document.querySelector('#content').hasAttribute('aria-busy'))
}
async function logout(page) {
  await page.click('#logout')
  await page.waitForSelector('#login:visible')
  assert.equal((await status(page)).signedIn, false)
}
try {
  const { ctx, page: p, errors } = await context(browser, 390, 844, { hasTouch: true })
  ctx.setDefaultTimeout(11000)
  const first = alias(),
    second = alias()
  await p.goto('/id/pro?add=b01a&impl=gsap')
  await p.click('[data-months="12"][href*="masuk"]')
  await p.click('#switch-mode')
  await p.waitForSelector('#access:visible')
  assert.match(await p.innerText('#purpose'), /1 tahun/)
  await p.click('#google')
  assert.ok(!(await p.isVisible('#google-choice')))
  await p.check('#accept')
  await p.click('#google')
  await p.keyboard.press('Escape')
  assert.equal((await status(p)).signedIn, false)
  await google(p, first, true)
  await p.waitForSelector('#checkout:visible')
  const owner = (await status(p)).owner
  assert.ok(owner)
  assert.equal(await p.locator('input[name=method]:checked').count(), 0)
  await p.check('input[value=flex]')
  assert.equal(await p.locator('input[name=renewal]:checked').count(), 0)
  await p.check('input[value=manual]')
  await p.check('#terms')
  await changeLanguage(p)
  await p.waitForSelector('#checkout:visible')
  assert.equal(await p.isChecked('input[value=manual]'), true)
  assert.equal(await p.isChecked('#terms'), false)
  assert.equal(await p.isVisible('#consent'), false)
  assert.match(await p.textContent('#submit'), /192[.,]000/)
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth === innerWidth), true)
  pass(
    'Google cancellation and registration, annual manual price, language change preserves selection and clears consent',
  )
  let ordered = false
  await p.route(
    '**/api/billing/checkout',
    async (route) => {
      const response = await route.fetch()
      ordered = response.status() === 200
      await route.abort('failed')
    },
    { times: 1 },
  )
  await p.check('#terms')
  await p.click('#submit')
  await p.waitForSelector('#issue:visible')
  assert.ok(ordered)
  assert.match(await p.innerText('#message'), /check this order/i)
  assert.equal(await p.isVisible('#submit'), false)
  await p.click('#check')
  await p.waitForSelector('#simulation:visible')
  const reference = await p.textContent('#reference')
  const pending = await p.request.get('/api/billing/orders')
  assert.equal((await pending.json()).length, 1)
  const current = new URL(p.url())
  current.searchParams.set('success', '1')
  await p.goto(current.href)
  await p.waitForSelector('#simulation:visible')
  assert.equal(await p.isVisible('#receipt'), false)
  await changeLanguage(p)
  await p.waitForSelector('#simulation:visible')
  assert.equal(await p.textContent('#reference'), reference)
  await p.click('[data-action=success]')
  await p.waitForSelector('#receipt:visible')
  assert.equal(await p.textContent('#order-renewal'), 'Manual')
  assert.match(await p.textContent('#entitlement'), /aktif sampai/i)
  assert.equal((await (await p.request.get('/api/billing/orders')).json()).length, 1)
  pass(
    'Lost response recovers the same order. A success parameter grants no access. One manual period is confirmed.',
  )
  await p.click('#boards')
  await account(p)
  await openAccountPanel(p, 'subscription')
  assert.equal(await p.isVisible('#cancel-plan'), false)
  await openAccountPanel(p, 'boards')
  assert.equal(await p.inputValue('#item-select'), 'b01a-gsap')
  await p.fill('#board-name', 'Temporary test draft')
  await p.locator('#items textarea').last().fill('PRIVATE DRAFT')
  const remote = await p.request.post('/api/auth/logout', {
    headers: { origin: site, 'x-guide': '1' },
    data: {},
  })
  assert.equal(remote.status(), 200)
  await p.click('#save-board')
  await p.waitForSelector('#session-note:visible')
  assert.equal(await p.inputValue('#board-name'), '')
  assert.equal(await p.locator('#items textarea').count(), 0)
  assert.equal(await p.getAttribute('#new-login', 'target'), '_blank')
  const next = ctx.waitForEvent('page')
  await p.click('#new-login')
  const signIn = await next
  await google(signIn, first)
  await account(signIn)
  assert.equal((await status(p)).owner, owner)
  await p.click('#recover')
  await account(p)
  assert.equal(await p.inputValue('#board-name'), 'Temporary test draft')
  assert.ok((await p.locator('#items textarea').last().inputValue()) === 'PRIVATE DRAFT')
  await p.click('#save-board')
  await p.waitForSelector('#export:visible')
  await p.fill('#board-name', 'Second draft')
  await logout(signIn)
  await p.waitForSelector('#session-note:visible')
  assert.equal(await p.inputValue('#board-name'), '')
  await signIn.goto('/id/daftar')
  await google(signIn, second, true)
  await account(signIn)
  assert.notEqual((await status(p)).owner, owner)
  await p.click('#recover')
  await account(p)
  assert.equal(await p.isVisible('#editor'), false)
  assert.equal(await p.inputValue('#board-name'), '')
  assert.equal(await p.locator('#items li').count(), 0)
  assert.equal(await p.locator('#orders li').count(), 0)
  await signIn.close()
  pass(
    'New-tab login recovers an in-memory draft only for its owner. Cross-tab logout clears private state.',
  )
  await logout(p)
  await p.goto('/id/galeri#identify')
  await p.fill('.refine input', 'Bento Grid')
  await p.locator('.finder-answer li:has([data-candidate=G36]) button').click()
  await p.click('.finder-project button')
  await p.click('.finder-status a[href*="/id/masuk"]')
  await p.waitForURL('**/id/masuk?add=G36&impl=guide')
  await google(p, first)
  await account(p)
  assert.equal((await status(p)).owner, owner)
  assert.equal(await p.inputValue('#item-select'), 'G36-guide')
  assert.equal(await p.getAttribute('#gallery-return', 'href'), '/id/galeri#G36')
  assert.equal(await p.getAttribute('[data-lang]', 'href'), '/en/account?add=G36&impl=guide')
  await p.click('#gallery-return')
  await p.waitForSelector('#viewer.reading[open]')
  assert.equal(await p.textContent('#pattern-name'), 'Bento Grid')
  pass(
    'A confirmed text guide survives sign-in, loads as a project choice and reopens its gallery definition.',
  )
  assert.deepEqual(errors, [])
  await ctx.close()

  const { page: q, ctx: other, errors: otherErrors } = await context(browser, 1280, 800)
  q.setDefaultTimeout(11000)
  const third = alias()
  await q.goto('/en/register')
  await q.waitForSelector('#access:visible')
  await remember(q, third)
  await q.fill('#email', third)
  await q.check('#accept')
  await q.click('#request-code')
  await q.waitForSelector('#challenge:visible')
  await q.click('#switch-mode')
  await q.waitForSelector('#access:visible')
  assert.equal((await q.request.get('/api/auth/challenge')).status(), 410)
  await q.fill('#email', third)
  await q.check('#accept')
  await q.click('#request-code')
  await q.waitForSelector('#challenge:visible')
  await q.reload()
  await q.waitForSelector('#challenge:visible')
  assert.equal(await q.isDisabled('#resend'), true)
  await verify(q)
  await account(q)
  const original = (await status(q)).owner
  assert.ok(original && !(await status(q)).google)
  await openAccountPanel(q, 'methods')
  await q.click('#toggle-google')
  await q.click('#accept')
  await q.waitForSelector('#challenge:visible')
  await changeLanguage(q)
  await verify(q)
  await account(q)
  assert.match(q.url(), /\/id\/akun#methods$/)
  assert.equal((await status(q)).google, true)
  await logout(q)
  await q.click('#new-login')
  await google(q, third)
  await account(q)
  assert.equal((await status(q)).owner, original)
  await openAccountPanel(q, 'methods')
  await q.click('#toggle-google')
  await q.click('#accept')
  await verify(q)
  await account(q)
  assert.equal((await status(q)).google, false)
  assert.equal((await status(q)).owner, original)
  pass(
    'Cancel challenge, reload OTP, link Google with fresh code, switch language, Google login, unlink without losing identity',
  )
  await logout(q)
  assert.deepEqual(otherErrors, [])
  await other.close()
} finally {
  await browser.close()
  for (const email of created) {
    await pool.query('DELETE FROM login_challenges WHERE target=$1', [email])
    await pool.query('DELETE FROM "user" WHERE email=$1', [email])
  }
  await pool.end()
  mkdirSync('test-results', { recursive: true })
  writeFileSync(
    'test-results/journeys.json',
    JSON.stringify({ environment: 'local', passed }, null, 2) + '\n',
  )
}
