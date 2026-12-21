import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { startStaffSandbox } from '../scripts/staff-sandbox.mjs'
import { routes } from '../src/lib/shared.ts'
import { context, launch, site } from './browser.mjs'
import { checkButtons } from './buttons.mjs'

const folder = 'test-results/staff'
const menus = {
  support: ['tickets', 'vouchers'],
  finance: ['report', 'refunds', 'reviews', 'vouchers'],
  editor: ['catalog'],
  reviewer: ['pending'],
  'reviewer-finance': ['pending', 'report', 'refunds', 'reviews', 'vouchers'],
  access: ['customers', 'staff', 'pending'],
  auditor: ['audit', 'vouchers'],
  owner: ['business', 'vouchers'],
}
const views = [
  { lang: 'id', width: 320, height: 800 },
  { lang: 'en', width: 1440, height: 900 },
]

async function api(ctx, action, fields, status, origin = new URL(site).origin) {
  const response = await ctx.request.post('/api/staff', {
    headers: { origin, 'x-guide': '1' },
    data: { action, ...fields },
    maxRedirects: 0,
  })
  assert.equal(response.status(), status, action)
  assert.match(response.headers()['cache-control'] ?? '', /no-store/)
  const data = await response.json()
  if (status !== 200) assert.ok(Object.keys(data).length === 1 && data.error === 'staff')
  return data
}

const proof = () => randomBytes(32).toString('hex')
async function signIn(ctx, sandbox, duty) {
  const { identity, binding, mode, expiresAt } = await api(
    ctx,
    'login',
    { code: await sandbox.issue(duty) },
    200,
  )
  assert.ok(mode === 'sandbox' && identity.principal.startsWith('fixture_'))
  assert.ok(Date.now() < expiresAt && expiresAt <= Date.parse(identity.expires))
  return {
    principal: identity.principal,
    act: (action, fields = {}, status = 200) => api(ctx, action, { binding, ...fields }, status),
  }
}

async function checkGrants(browser, sandbox) {
  const contexts = []
  async function login(duty) {
    const ctx = await browser.newContext({ baseURL: site })
    contexts.push(ctx)
    return signIn(ctx, sandbox, duty)
  }
  try {
    const proposer = await login('access')
    const approver = await login('access')
    for (const restore of [false, true]) {
      const support = await login('support')
      const target = support.principal
      await support.act('tickets')
      await proposer.act('revoke', { target, evidence: proof() })
      if (restore) {
        // Re-grant the same duty before the old browser makes another request.
        const { result } = await proposer.act('grant', {
          target,
          decision: 'support',
          evidence: proof(),
        })
        assert.ok(typeof result === 'string' && result.length === 36)
        await proposer.act('approve', { target: result, evidence: proof() }, 409)
        await approver.act('approve', { target: result, evidence: proof() })
      }
      await support.act('tickets', {}, 401)
    }
    console.log('Staff revocation, independent approval and stale sessions after re-grant passed')
  } finally {
    await Promise.all(contexts.map((ctx) => ctx.close()))
  }
}

async function capture(page, state) {
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  const webkit = page.context().browser()?.browserType().name() === 'webkit'
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), state)
  await checkButtons(page, state)
  const result = await new AxeBuilder({ page })
    .setLegacyMode(webkit)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  assert.deepEqual(
    result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
    [],
    state,
  )
  // Playwright toggles a forbidden inline stylesheet on every WebKit screenshot.
  if (!webkit) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.screenshot({
      path: folder + '/' + state + '.png',
      fullPage: true,
      animations: 'disabled',
    })
  }
}

async function submit(page, action, trigger) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) =>
        new URL(r.url()).pathname === '/api/staff' &&
        r.request().method() === 'POST' &&
        r.request().postDataJSON().action === action,
    ),
    trigger(),
  ])
  assert.equal(response.status(), 200, action)
  return (await response.json()).result
}

async function load(page, action) {
  const control = '#staff-panel [data-op="' + action + '"]'
  await submit(page, action, () => page.click(control))
  await page.waitForSelector(control + ':enabled')
}

async function confirmOperation(page, action, target, evidence) {
  await page.waitForSelector('#staff-proof:focus')
  assert.ok((await page.innerText('#staff-panel form:has(#staff-proof) p')).includes(target))
  await page.fill('#staff-proof', evidence)
  const receipt = await submit(page, action, () => page.press('[data-op=confirm]', 'Enter'))
  // The mutation completes before its table reload. Wait for the new rows and receipt.
  const list = action === 'grant' || action === 'revoke' ? 'staff' : 'pending'
  await page.waitForSelector('[data-op="' + list + '"]:enabled:focus')
  assert.ok((await page.innerText('#staff-operations-status')).includes(receipt))
  return receipt
}

async function viewReference(row, evidence) {
  const summary = row.locator('details:not(.record-id) summary')
  const code = row.locator('details:not(.record-id) code')
  assert.ok(!(await code.isVisible()))
  await summary.press('Enter')
  await code.waitFor()
  assert.ok((await code.textContent()) === evidence)
  await summary.press('Space')
  await code.waitFor({ state: 'hidden' })
}

async function checkGrantControls(browser, sandbox) {
  const sessions = []
  async function open(duty, module) {
    const session = await context(browser, 1280, 900, {
      reducedMotion: 'reduce',
    })
    sessions.push(session)
    const { page, ctx } = session
    page.setDefaultTimeout(15000)
    const actor = await signIn(ctx, sandbox, duty)
    await page.goto(routes('en').admin + '#' + module)
    await page.waitForSelector('[data-op="' + module + '"]:enabled')
    return { ...actor, page }
  }
  try {
    const { principal: target, page: support } = await open('support', 'tickets')
    const { page: manager, act } = await open('access', 'staff')
    const { page: reviewer, principal } = await open('access', 'pending')
    const staff = manager.locator('#staff-panel tbody tr').filter({ hasText: target })
    const revoke = staff.locator('[data-op=revoke]')
    await revoke.press('Enter')
    await manager.waitForSelector('#staff-proof:focus')
    await manager.keyboard.press('Escape')
    assert.ok(await revoke.evaluate((button) => button === document.activeElement))
    await load(support, 'tickets')
    await revoke.press('Space')
    assert.equal(await confirmOperation(manager, 'revoke', target, proof()), target)
    assert.match(await staff.innerText(), /Revoked/)
    await support.reload()
    await support.waitForURL((url) => url.pathname === routes('en').staffLogin)
    await support.waitForSelector('#staff-code:enabled')

    const pending = reviewer.locator('#staff-panel tbody tr').filter({ hasText: target })
    const decisionProof = proof()
    let previous
    for (const action of ['decline', 'approve']) {
      await manager.fill('#staff-target', target)
      await manager.selectOption('#staff-role', 'editor')
      await manager.press('[data-op=grant]', 'Enter')
      await manager.fill('#staff-proof', 'invalid')
      await manager.press('[data-op=confirm]', 'Enter')
      assert.ok(
        await manager.locator('#staff-proof').evaluate((field) => field.validity.patternMismatch),
      )
      const evidence = proof()
      const id = await confirmOperation(manager, 'grant', target, evidence)
      assert.ok(typeof id === 'string' && id.length === 36 && id !== previous)
      previous = id
      await load(reviewer, 'pending')
      await viewReference(pending, evidence)
      await pending.locator('[data-op="' + action + '"]').press('Enter')
      const started = Date.now()
      assert.equal(
        await confirmOperation(reviewer, action, id, action === 'approve' ? decisionProof : proof()),
        id,
      )
      assert.equal(await pending.count(), 0)
      await load(manager, 'staff')
      if (action === 'decline') assert.match(await staff.innerText(), /Revoked/)
      else {
        assert.match(await staff.innerText(), /Editor/)
        assert.ok(await revoke.isVisible())
        const { result } = await act('staff')
        const grant = result.find((item) => item.principal === target)
        const grantedAt = Date.parse(grant.expires_at) - 30 * 86400000
        assert.ok(grantedAt >= started - 1000 && grantedAt <= Date.now() + 1000)
      }
    }
    const { page: audit } = await open('auditor', 'audit')
    const entry = audit
      .locator('#staff-panel tbody tr')
      .filter({ hasText: previous })
      .filter({ hasText: principal })
    // Earlier runs may have filled several audit pages. Match this approval only.
    for (let i = 0; i < 50 && !(await entry.count()); i++) {
      if (!(await audit.isVisible('[data-op=next]'))) break
      await submit(audit, 'audit', () => audit.press('[data-op=next]', 'Enter'))
      await audit.waitForSelector('[data-op=audit]:enabled')
    }
    assert.equal(await entry.count(), 1)
    assert.match(await entry.innerText(), /approve/)
    await viewReference(entry, decisionProof)
    for (const { errors } of sessions) assert.deepEqual(errors, [])
    console.log('Staff keyboard, revoke, decline, independent grant, expiry and audit references passed')
  } finally {
    await Promise.all(sessions.map(({ ctx }) => ctx.close()))
  }
}

async function exercise(page, module, lang) {
  if (module === 'vouchers') {
    await page.waitForSelector('#voucher-query:enabled')
    if (await page.locator('#voucher-query').evaluate((field) => field.required))
      await page.fill('#voucher-query', 'CHECK123')
    await load(page, 'vouchers')
  } else if (module === 'catalog') {
    await page.waitForSelector('#staff-query:enabled')
    await page.waitForSelector('#staff-catalog tbody a[hreflang="' + lang + '"]')
  } else if (module === 'tickets') {
    for (const action of ['tickets', 'tickets-closed', 'support-report']) {
      await load(page, action)
      await page.waitForSelector('[data-op="' + action + '"][aria-pressed=true]')
    }
  } else if (module === 'report') {
    await load(page, 'finance-report')
    await page.waitForSelector('#staff-panel table tbody tr')
  } else if (module === 'refunds' || module === 'reviews') {
    if (module === 'reviews') await load(page, 'unsettled')
    await load(page, module === 'refunds' ? 'refund-list' : 'reviews')
    assert.match(
      await page.innerText('#staff-finance-status'),
      /Antrean kosong|Queue empty|Entri ditampilkan|Entries shown/,
    )
  } else await load(page, module)
}

async function run(browser, sandbox, duty, index) {
  const [first, second] = index % 2 ? [...views].reverse() : views
  const { ctx, page, errors } = await context(browser, first.width, first.height, {
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(15000)
  try {
    await api(ctx, 'session', {}, 401)
    await page.goto(routes(first.lang).staffLogin)
    await page.waitForSelector('#staff-code:enabled')
    if (index < 2) await capture(page, first.lang + '-login')
    const code = await sandbox.issue(duty)
    await page.fill('#staff-code', code)
    await page.press('#staff-submit', 'Enter')
    await page.waitForURL((url) => url.pathname === routes(first.lang).admin)
    await page.waitForSelector('#staff-logout:visible')
    const { identity, binding, token, mode } = await api(ctx, 'session', {}, 200)
    assert.ok(
      mode === 'sandbox' &&
        identity.principal.startsWith('fixture_') &&
        !token &&
        /^[a-f0-9]{64}$/.test(binding),
    )
    if (index === 0) {
      await api(ctx, 'logout', {}, 403, 'https://foreign.invalid')
      await api(ctx, 'tickets', {}, 400)
      await api(ctx, 'tickets', { binding: '0'.repeat(64) }, 401)
      await api(ctx, 'tickets', { binding }, 200)
    }
    assert.equal(identity.duty, duty === 'reviewer-finance' ? 'reviewer' : duty)
    if (identity.duty === 'reviewer')
      assert.equal(identity.scope, duty === 'reviewer' ? 'release' : 'finance')
    await api(
      ctx,
      duty === 'access' || duty === 'reviewer' ? 'finance-report' : 'staff',
      { binding },
      403,
    )

    for (const { lang, width, height } of [first, second]) {
      if (lang !== first.lang) {
        await page.setViewportSize({ width, height })
        await page.goto(routes(lang).admin)
      }
      await page.waitForSelector('#staff-nav a:visible')
      assert.equal(await page.getAttribute('html', 'lang'), lang)
      const links = await page
        .locator('#staff-nav a:visible')
        .evaluateAll((items) => items.map((link) => link.hash.slice(1)))
      assert.deepEqual(links, menus[duty], duty)
      for (const module of links) {
        if (module !== links[0]) await page.click('#staff-nav a[href="#' + module + '"]')
        await page.waitForSelector('#staff-title:visible')
        await exercise(page, module, lang)
        await capture(page, lang + '-' + duty + '-' + module)
      }
    }
    const staffCookie = (await ctx.cookies()).find((cookie) => cookie.name === 'guide_staff_local')
    assert.ok(
      staffCookie?.httpOnly && staffCookie.sameSite === 'Strict' && staffCookie.path === '/api/staff',
    )
    await page.click('#staff-logout')
    await page.waitForSelector('#staff-code:enabled')
    assert.equal(await page.inputValue('#staff-code'), '')
    await api(ctx, 'session', {}, 401)
    if (index === 0) {
      await ctx.addCookies([staffCookie])
      await api(ctx, 'session', {}, 401)
      await ctx.clearCookies()
      await api(ctx, 'login', { code }, 401)
      await api(ctx, 'session', {}, 401)
    }
    assert.deepEqual(errors, [])
    console.log(duty, 'staff permissions, ID mobile, EN desktop, axe and logout passed')
  } finally {
    await ctx.close()
  }
}

mkdirSync(folder, { recursive: true })
const sandbox = await startStaffSandbox()
try {
  const browser = await launch()
  try {
    for (const [index, duty] of Object.keys(menus).entries()) await run(browser, sandbox, duty, index)
    await checkGrants(browser, sandbox)
    await checkGrantControls(browser, sandbox)
  } finally {
    await browser.close()
  }
} finally {
  await sandbox.close()
}
