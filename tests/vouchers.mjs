import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { startStaffSandbox } from '../scripts/staff-sandbox.mjs'
import { context, launch, site } from './browser.mjs'
import { sandbox, services, origin } from '../src/server/local.mjs'
import { money } from '../src/lib/pro.ts'
import { checkButtons } from './buttons.mjs'
import { AxeBuilder } from '@axe-core/playwright'

assert.ok(sandbox && site === origin && process.env.GUIDE_STAFF_PORTAL === 'sandbox')
const folder = 'test-results/vouchers'
mkdirSync(folder, { recursive: true })
const prefix = 'QA' + randomBytes(6).toString('hex').toUpperCase()
const aliases = []
const { pool } = services()
const broker = await startStaffSandbox()
const browser = await launch()
const headers = { origin, 'x-guide': '1' }
const quote = 'billing/quote'
const checkout = 'billing/checkout'
async function client(width = 1440) {
  const { ctx, page, errors } = await context(browser, width, 900, { reducedMotion: 'reduce' })
  page.setDefaultTimeout(13000)
  async function send(path, data, status = 200) {
    const response = await ctx.request.fetch('/api/' + path, {
      headers,
      method: data ? 'POST' : 'GET',
      data,
      maxRedirects: 0,
    })
    const result = await response.json()
    assert.match(response.headers()['cache-control'] || '', /no-store/)
    if (status === null) return { status: response.status(), result }
    assert.equal(
      response.status(),
      status,
      [path, data?.action, status, response.status(), result.error].join(' '),
    )
    return result
  }
  return { send, page, ctx, errors }
}
async function staff(role, width) {
  const user = await client(width)
  const { binding } = await user.send('staff', { action: 'login', code: await broker.issue(role) })
  const act = async (action, target = '', decision = '', status = 200) =>
    (await user.send('staff', { binding, action, target, decision }, status)).result
  return { ...user, act }
}
async function customer() {
  const user = await client(390)
  const alias = 'v-' + randomBytes(10).toString('hex') + '@example.test'
  aliases.push(alias)
  await user.send('auth/code', {
    alias,
    purpose: 'register',
    accepted: true,
    destination: { months: 1 },
  })
  await user.send('auth/verify', { otp: (await user.send('auth/challenge')).code })
  return user
}
async function capture(user, section, file) {
  const { page, errors } = user
  await page.evaluate(() => document.fonts.ready)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.screenshot({ path: folder + '/' + file + '.png', fullPage: true })
  await checkButtons(page, file)
  const axe = await new AxeBuilder({ page })
    .include(section)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  assert.deepEqual(
    axe.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    [],
  )
  assert.deepEqual(errors, [])
}
function order({ offer, version, terms, validUntil, token, voucher }) {
  return {
    offer,
    version,
    terms,
    validUntil,
    token,
    voucher,
    requestKey: randomUUID(),
    accepted: true,
    locale: 'id',
    method: 'single',
    renewal: 'manual',
    renewalConsent: false,
  }
}
try {
  const {
    rows: [info],
  } = await pool.query('select current_database() as db,inet_server_addr() as host')
  assert.deepEqual(info, { db: 'guide_test', host: null })
  const anon = await client()
  const promo = { months: 1, voucher: prefix }
  await anon.send(quote, promo, 401)
  const finance = await staff('finance')
  const reviewer = await staff('reviewer-finance', 390)
  const support = await staff('support')
  const auditor = await staff('auditor')
  const owner = await staff('owner')
  const a = await customer(),
    b = await customer()
  const now = Math.floor(Date.now() / 1000)
  const range = [now - 60, now + 86400].join('|')
  const config = 'percent|20|0|1|' + range
  for (const role of ['access', 'reviewer', 'editor']) {
    const user = await staff(role)
    await user.act('vouchers', '', '0', 403)
    await user.act('voucher-create', prefix, config, 403)
  }
  await support.act('vouchers', '', '0', 403)
  await owner.act('voucher-create', prefix, config, 403)
  await auditor.act('voucher-create', prefix, config, 403)
  await finance.act('voucher-create', prefix, 'fixed|9001|0|1|' + range, 409)
  await finance.act('voucher-create', prefix, 'percent|20|1|1|' + (now - 120) + '|' + (now - 60), 409)
  await finance.act('voucher-create', prefix, 'percent|20|1|1|0|0', 400)
  const p = finance.page
  await p.goto('/id/admin#vouchers')
  await p.fill('#voucher-query', prefix)
  await p.click('[data-op=vouchers]')
  await p.waitForSelector('#voucher-feedback:text("Tidak ada voucher")')
  await p.click('[data-op=voucher-reset]')
  assert.equal(await p.inputValue('#voucher-query'), '')
  await p.click('.voucher-create summary')
  await p.fill('#voucher-code', prefix)
  await p.fill('#voucher-quota', '1')
  await capture(finance, '#staff-panel', 'create')
  await p.click('[data-op=voucher-create]')
  await p.waitForSelector('.voucher-panel tbody tr')
  const [pending] = await finance.act('vouchers', prefix, '0')
  assert.equal(pending.state, 'pending')
  const id = pending.id
  await a.send(quote, promo, 409)
  await finance.act('voucher-create', prefix, config, 409)
  await finance.act('voucher-approve', id, '', 403)
  await support.act('voucher-approve', id, '', 403)
  await reviewer.act('voucher-create', prefix, config, 403)
  await reviewer.page.goto('/id/admin#vouchers')
  await reviewer.page.fill('#voucher-query', prefix)
  await reviewer.page.click('[data-op=vouchers]')
  await reviewer.page.click('[data-op=voucher-approve]')
  await capture(reviewer, '#staff-panel', 'review')
  await reviewer.page.click('[data-op=confirm-voucher]')
  await reviewer.page.waitForSelector('#voucher-feedback:text("Status voucher diperbarui")')
  await reviewer.act('voucher-approve', id, '', 409)
  const [status] = await support.act('vouchers', prefix, '0')
  assert.equal(status.status, 'active')
  for (const name of ['paid', 'reserved', 'sales', 'discount', 'quota', 'creator', 'reviewer', 'id'])
    assert.ok(!(name in status), `Support response exposed ${name}`)
  const q1 = await a.send(quote, { ...promo, voucher: prefix.toLowerCase() })
  assert.equal(q1.amount, 15200)
  assert.equal(q1.discount, 3800)
  assert.equal(q1.tax + q1.fee, 0)
  assert.deepEqual(q1.methods, { single: ['manual'] })
  await a.send(quote, { ...promo, amount: 1 }, 400)
  const payload = order(q1)
  await a.send(checkout, { ...payload, amount: 1 }, 400)
  await a.send(checkout, { ...payload, voucher: undefined }, 409)
  await a.send(
    checkout,
    { ...payload, renewal: 'automatic', method: 'recurring', renewalConsent: true },
    409,
  )
  await b.send(checkout, payload, 409)
  await p.click('[data-op=vouchers]')
  await p.click('.voucher-panel tbody summary')
  await p.waitForSelector('.voucher-panel tbody details[open]')
  await p.click('[data-op=voucher-pause]')
  await p.click('[data-op=cancel-voucher]')
  await p.waitForSelector('[data-op=voucher-pause]:focus')
  await p.click('[data-op=voucher-pause]')
  await p.click('[data-op=confirm-voucher]')
  await p.waitForSelector('[data-op=voucher-resume]')
  await a.send(checkout, payload, 409)
  await p.click('[data-op=voucher-resume]')
  await p.click('[data-op=confirm-voucher]')
  await p.waitForSelector('[data-op=voucher-pause]')
  const pendingOrder = await a.send(checkout, payload)
  assert.equal((await a.send(checkout, payload)).orderId, pendingOrder.orderId)
  await b.send(quote, promo, 409)
  assert.equal((await owner.act('vouchers', prefix, '0'))[0].reserved, 1)
  await a.send('billing/void', { orderId: pendingOrder.orderId })
  const [released] = await auditor.act('vouchers', prefix, '0')
  assert.deepEqual(
    [released.reserved, released.paid, released.sales, released.discount, released.status],
    [0, 0, 0, 0, 'active'],
  )
  const buyers = [a, b]
  const quotes = await Promise.all(buyers.map((u) => u.send(quote, promo)))
  const attempts = await Promise.all(buyers.map((u, i) => u.send(checkout, order(quotes[i]), null)))
  assert.deepEqual(attempts.map((x) => x.status).sort(), [200, 409])
  const winner = attempts.findIndex((r) => r.status === 200)
  const sub = attempts[winner].result
  const paid = buyers[winner].send
  const orderId = sub.orderId
  const active = await paid('billing/simulate', {
    action: 'success',
    cycle: sub.cycle,
    id: sub.id,
    orderId,
  })
  assert.ok(active.active)
  const receipt = await paid('billing/orders/' + orderId)
  assert.equal(receipt.amount, 15200)
  assert.equal(receipt.discount, 3800)
  await buyers[1 - winner].send('billing/orders/' + orderId, undefined, 404)
  await paid('me/refunds', { orderId, reason: 'mistake', amount: 15201, requestKey: randomUUID() }, 409)
  assert.equal((await paid('me/refunds')).orders[0].remaining, 15200)
  const [report] = await auditor.act('vouchers', prefix, '0')
  assert.deepEqual(
    [report.paid, report.reserved, report.sales, report.discount, report.status],
    [1, 0, 15200, 3800, 'full'],
  )
  const log = await auditor.act('audit', id, '0||||')
  assert.deepEqual(
    log.map((x) => x.action),
    ['voucher-create', 'voucher-approve', 'voucher-pause', 'voucher-resume'],
  )
  const fixed = prefix + 'F'
  const otherId = await finance.act('voucher-create', fixed, 'fixed|5000|6|2|' + range)
  await reviewer.act('voucher-approve', otherId)
  const other = buyers[1 - winner]
  await other.send(quote, { voucher: fixed, months: 1 }, 409)
  const otherQuote = await other.send(quote, { voucher: fixed, months: 6 })
  assert.equal(otherQuote.amount, 97000)
  const page = other.page
  await page.goto('/id/pembayaran?months=6')
  await page.check('#methods [value=single]')
  await page.check('#terms')
  await page.fill('#voucher input', fixed)
  await page.press('#voucher input', 'Enter')
  await page.waitForSelector('#discount:visible')
  assert.equal(await page.isChecked('#terms'), false)
  assert.equal(await page.textContent('#total'), money(97000, 'id'))
  assert.ok(!page.url().includes(fixed))
  await capture(other, '#purchase', 'checkout')
  await page.check('#terms')
  await page.click('#submit')
  await page.waitForSelector('#status:visible')
  const current = await other.send('me/subscription')
  assert.equal(current.amount, 97000)
  await other.send('billing/simulate', {
    action: 'failed',
    id: current.id,
    cycle: current.cycle,
    orderId: current.pendingOrder,
  })
  const again = await other.send(quote, { voucher: fixed, months: 6 })
  const second = await other.send(checkout, order(again))
  const completed = await other.send('billing/simulate', {
    action: 'success',
    id: second.id,
    cycle: second.cycle,
    orderId: second.orderId,
  })
  await other.send('billing/simulate', { action: 'expire', id: completed.id, cycle: completed.cycle })
  await other.send(quote, { voucher: fixed, months: 6 }, 409)
  assert.equal((await other.send(quote + '?months=6')).amount, 102000)
  const reject = await finance.act('voucher-create', prefix + 'X', config)
  await reviewer.page.fill('#voucher-query', prefix + 'X')
  await reviewer.page.click('[data-op=vouchers]')
  await reviewer.page.click('[data-op=voucher-reject]')
  await reviewer.page.click('[data-op=confirm-voucher]')
  await reviewer.page.waitForSelector('.voucher-panel tbody :text("Ditolak")')
  await reviewer.act('voucher-approve', reject, '', 409)
  const delayed = await finance.act(
    'voucher-create',
    prefix + 'D',
    'percent|5|1|5|' + (now + 3600) + '|' + (now + 7200),
  )
  await reviewer.act('voucher-approve', delayed)
  await other.send(quote, { voucher: prefix + 'D', months: 1 }, 409)
  const [scheduled] = await auditor.act('vouchers', prefix + 'D', '0')
  assert.equal(scheduled.status, 'scheduled')
  await finance.act(
    'voucher-create',
    prefix + 'E',
    'percent|5|1|5|' + (now - 7200) + '|' + (now - 3600),
    409,
  )
  assert.deepEqual(await auditor.act('vouchers', prefix + 'E', '0'), [])
  for (let i = 0; i < 17; i++) await finance.act('voucher-create', prefix + '-' + i, config)
  await p.click('[data-op=voucher-reset]')
  await p.waitForSelector('[data-op=voucher-next]')
  const pageCodes = () => p.locator('.voucher-panel tbody tr td:first-child strong').allTextContents()
  const firstPage = await pageCodes()
  assert.equal(firstPage.length, 20)
  await p.click('[data-op=voucher-next]')
  await p.waitForSelector('[data-op=voucher-prev]')
  const secondPage = await pageCodes()
  assert.ok(secondPage.length && secondPage.every((code) => !firstPage.includes(code)))
  await p.click('[data-op=voucher-prev]')
  await p.waitForSelector('[data-op=voucher-prev]', { state: 'detached' })
  assert.deepEqual(await pageCodes(), firstPage)
  console.log('Voucher reports: next, previous, distinct rows and stable order OK')
  console.log(
    'Voucher staff review, permissions, audit, signed quote, consent, concurrent last slot, cancellation, rejection, refund limits, once per account, fixed and percentage discounts OK',
  )
} finally {
  await browser.close()
  await broker.close()
  await pool.query(
    'DELETE FROM "user" WHERE id IN (SELECT owner_id FROM local_identities WHERE alias=ANY($1::text[]))',
    [aliases],
  )
  await pool.query(
    "DELETE FROM price_catalog WHERE voucher_id IN (SELECT id FROM vouchers WHERE provider='local' AND code LIKE $1)",
    [prefix + '%'],
  )
  await pool.query("DELETE FROM vouchers WHERE provider='local' AND code LIKE $1", [prefix + '%'])
  await pool.end()
}
