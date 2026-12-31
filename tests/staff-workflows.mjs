// Exercise synthetic roles without granting access, changing tickets or authorizing payments.
import assert from 'node:assert/strict'
import { readFileSync, lstatSync, mkdirSync } from 'node:fs'
import { launch, context, site } from './browser.mjs'
assert.equal(site, 'http://localhost:4321')
const file = '.local/akun-uji.txt'
const info = lstatSync(file)
assert.ok(info.isFile() && !(info.mode & 0o077))
const accounts = new Map(
  readFileSync(file, 'utf8')
    .trim()
    .split('\n')
    .slice(5)
    .map((row) => row.split(' | ').slice(1)),
)
const headers = { origin: site, 'x-guide': '1' }
const browser = await launch()
const dir = 'test-results/workspace'
mkdirSync(dir, { recursive: true })
async function visit(role, work) {
  const { ctx, page, errors } = await context(browser, 1280, 850)
  page.setDefaultTimeout(20000)
  try {
    if (role) {
      const email = role + '@example.test'
      const login = await ctx.request.post('/api/staff/preview-login', {
        headers,
        data: { email, password: accounts.get(email) },
        maxRedirects: 0,
      })
      assert.equal(login.status(), 200, role)
      await page.goto('/id/admin')
      await page.waitForSelector('#staff-panel tbody tr')
    }
    await work(page, ctx.request)
    assert.deepEqual(errors, [])
    console.log(role || 'gallery', 'OK')
  } finally {
    await ctx.close()
  }
}
try {
  await visit('', async (page, request) => {
    const post = (data, origin = site) =>
      request.post('/api/usage', { data, headers: { ...headers, origin } })
    assert.equal((await post({ event: 'search_empty', query: 'test' })).status(), 400)
    assert.equal((await post({ event: 'demo:unknown-example' })).status(), 400)
    assert.equal((await post({ event: 'search_empty' }, 'https://foreign.invalid')).status(), 403)
    await page.goto('/id/galeri')
    await page.locator('a.result').first().waitFor()
    const capture = async (event, work) => {
      const [response] = await Promise.all([
        page.waitForResponse((r) => r.url() === site + '/api/usage'),
        work(),
      ])
      assert.equal(response.status(), 204)
      const req = response.request()
      assert.deepEqual(req.postDataJSON(), { event })
      const sent = await req.allHeaders()
      assert.equal(sent.cookie, undefined)
      assert.equal(sent.referer, undefined)
    }
    await capture('search_empty', () => page.fill('#search', 'zzunmatchedzz'))
    await capture('search_found', () => page.fill('#search', 'pinned section'))
    await capture('demo:a01a', () => page.click('a.result[data-id=a01a]'))
  })
  await visit('owner', async (page, request) => {
    const session = await (
      await request.post('/api/staff', { data: { action: 'session' }, headers })
    ).json()
    for (const days of ['7', '90', '30']) {
      const [response] = await Promise.all([
        page.waitForResponse(
          (r) => r.url() === site + '/api/staff' && r.request().postDataJSON().action === 'business',
        ),
        page.selectOption('#business-days', days),
      ])
      const { result } = await response.json()
      assert.equal(result.provider, 'local')
      assert.equal(result.months.length, 6)
      assert.equal(result.refunds.paid, null)
      assert.ok(result.searches >= 2 && result.empty >= 1)
      assert.ok(result.popular.some((row) => row.demo === 'a01a'))
      assert.doesNotMatch(
        JSON.stringify(result),
        /example.test|principal|payment_id|owner_id|requester|reply_to|zzunmatchedzz/,
      )
      await page.waitForSelector('#business-days:enabled')
    }
    for (const [action, target, decision, status] of [
      ['business', '31', '', 400],
      ['business', '7', 'doku-live', 400],
      ['customers', '', 'all:', 403],
      ['tickets', '', '', 403],
      ['finance-report', '', '', 403],
    ]) {
      const response = await request.post('/api/staff', {
        headers,
        data: { action, target, decision, binding: session.binding },
      })
      assert.equal(response.status(), status, action)
    }
    await page.screenshot({ path: dir + '/owner-report.png', fullPage: true })
  })
  await visit('support', async (page) => {
    await page.click('[data-op=tickets-mine]')
    await page.locator('[data-op=ticket]').first().click()
    await page.selectOption('#support-team', 'finance')
    assert.ok(await page.isEnabled('[data-op=escalate]'))
    await page.click('[data-op=hide-ticket]')
    assert.equal(await page.getAttribute('[data-op=tickets-mine]', 'aria-pressed'), 'true')
    await page.click('[data-op=tickets-unassigned]')
    await page.waitForSelector('[data-op=tickets-unassigned]:enabled')
    assert.equal(await page.locator('[data-op=ticket]').count(), 0)
  })
  await visit('finance', async (page) => {
    for (const [job, op] of [
      ['refund', 'refund'],
      ['review', 'review'],
      ['unsettled', 'unsettled'],
    ]) {
      const work = '[data-op=work-' + job + ']'
      await page.click(work)
      await page
        .locator('[data-op=' + op + '-detail]')
        .first()
        .click()
      await page.click('[data-op=finance-back]')
      await page.click('[data-op=work-back]')
      assert.equal(await page.inputValue('#report-provider'), 'local')
      assert.ok(await page.locator(work).evaluate((el) => document.activeElement === el))
    }
    await page.selectOption('#report-provider', 'doku-live')
    await page.click('[data-op=work-review]')
    await page.waitForSelector('[data-op=work-back]')
    assert.equal(await page.locator('[data-op=review-detail]').count(), 0)
    await page.click('[data-op=work-back]')
    assert.equal(await page.inputValue('#report-provider'), 'doku-live')
  })
  await visit('review-finance', async (page) => {
    assert.equal(await page.getAttribute('#staff-nav [aria-current]', 'href'), '#pending')
    await page.locator('[data-op=refund-reject]').first().click()
    await page.selectOption('#refund-reason', 'evidence')
    await page.keyboard.press('Escape')
    await page.waitForSelector('[data-op=refund-approve]')
    assert.ok(await page.isVisible('[data-op=approve]'))
  })
  await visit('review-release', async (page) => {
    assert.ok((await page.locator('[data-op=approve]:disabled').count()) >= 1)
    assert.ok((await page.locator('[data-op=approve]:enabled').count()) >= 1)
  })
  await visit('editor', async (page) => {
    await page.locator('[data-op=compare]').first().click()
    await page.waitForFunction(
      () =>
        document.querySelectorAll('.staff-pair img').length === 2 &&
        Array.from(document.querySelectorAll('.staff-pair img')).every((i) => i.naturalWidth > 0),
    )
    await page.screenshot({ path: dir + '/editor-compare.png' })
    await page.click('[data-op=close-compare]')
    for (const choice of ['language', 'returned', 'license', ''])
      await page.selectOption('#staff-check', choice)
    await page.locator('[data-op=compare]').first().waitFor()
  })
  await visit('auditor', async (page) => {
    await page.selectOption('#audit-kind', 'access-changes')
    await page.click('[data-op=filter-audit]')
    await page.locator('[data-op=audit-trace]').first().click()
    await page.waitForSelector('[data-op=filter-audit]:enabled')
    assert.ok(await page.inputValue('#audit-target'))
    await page.fill('#audit-from', '2026-02-02')
    await page.fill('#audit-to', '2026-01-01')
    await page.click('[data-op=filter-audit]')
    assert.match(await page.innerText('#staff-operations-status'), /Tanggal akhir/)
  })
} finally {
  await browser.close()
}
