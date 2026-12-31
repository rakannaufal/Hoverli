import assert from 'node:assert/strict'
import { proEnabled } from '../src/lib/features.mjs'
import { mkdirSync, readFileSync, statSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { openAccountPanel, context, launch, site } from './browser.mjs'

assert.ok(['http://localhost:4321', 'http://localhost:4333'].includes(site))
const file = '.local/akun-uji.txt'
assert.equal(statSync(file).mode & 0o077, 0)
const rows = readFileSync(file, 'utf8').trim().split('\n')
assert.ok(['http://localhost:4321/id/masuk', 'http://localhost:4333/id/masuk'].includes(rows[1]))
const accounts = new Map(rows.slice(5).map((line) => line.split(' | ').slice(1)))
assert.equal(accounts.size, 12)
const staff = {
  support: ['support', null, ['tickets', 'vouchers', 'credits']],
  finance: ['finance', null, ['report', 'refunds', 'reviews', 'vouchers', 'credits']],
  'review-finance': [
    'reviewer',
    'finance',
    ['pending', 'report', 'refunds', 'reviews', 'vouchers', 'credits'],
  ],
  editor: ['editor', null, ['catalog']],
  'review-release': ['reviewer', 'release', ['pending']],
  access: ['access', null, ['customers', 'staff', 'pending']],
  'access-2': ['access', null, ['customers', 'staff', 'pending']],
  auditor: ['auditor', null, ['audit', 'vouchers', 'credits']],
  owner: ['owner', null, ['business', 'vouchers']],
}
const states = { free: 'free', pro: 'paid', expired: 'expired' }
const path = '/api/staff/preview-login'
const headers = { origin: site, 'x-guide': '1' }
const folder = 'test-results/roles'
mkdirSync(folder, { recursive: true })
const engine = process.env.TEST_BROWSER || 'chromium'
const full = engine === 'chromium'
const browser = await launch()
const principals = new Set()
async function exercise() {
  const { ctx, page, errors } = await context(browser, 390, 844, {
    reducedMotion: 'reduce',
  })
  try {
    page.setDefaultTimeout(15000)
    const request = ctx.request
    const staffCall = (data) => request.post('/api/staff', { headers, data })
    const post = (data, origin = site) => request.post(path, { headers: { ...headers, origin }, data })
    const status = await request.get('/api/auth/status')
    assert.equal((await status.json()).mode, 'local')
    if (full) {
      const invalid = { email: 'free@example.test', password: 'wrong' }
      assert.equal((await post(invalid, 'https://unrelated.invalid')).status(), 403)
      assert.equal((await post({ ...invalid, role: 'access' })).status(), 400)
      assert.equal((await post({ ...invalid, password: 'x'.repeat(1100) })).status(), 413)
      assert.equal((await post({ ...invalid, email: 'none@example.test' })).status(), 401)
      assert.equal((await staffCall({ action: 'session' })).status(), 401)
      assert.equal((await request.get('/api/me/profile')).status(), 401)
    }
    if (full) {
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto('/id')
      await page.locator('header .mast-login').click()
      await page.waitForURL(site + '/id/masuk')
    } else await page.goto('/id/masuk')
    const button = page.locator('#role-login button[type="submit"]')
    await page.waitForSelector('#role-login button[type="submit"]:enabled')
    await page.getByLabel('Alamat email', { exact: true }).waitFor()
    await page.getByLabel('Kata sandi', { exact: true }).waitFor()
    await page.evaluate(() => document.fonts.ready)
    for (const width of full ? [320, 390, 768, 1024, 1440, 1504] : [390, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      assert.ok((await button.boundingBox()).height >= 44)
      if ([320, 390, 1440].includes(width))
        await page.screenshot({
          path: folder + '/' + engine + '-' + width + '.png',
        })
    }
    if (full) {
      assert.equal(await page.innerText('#other-login'), 'Masuk dengan Google')
      assert.ok(await page.locator('#other-login img').evaluate((image) => image.naturalWidth > 0))
      assert.equal(await page.isVisible('#curve-replay'), false)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      for (const name of ['ease-in', 'ease-out', 'ease-in-out']) {
        await page.press('.curve-options button[value="' + name + '"]', 'Enter')
        const graph = page.locator('[data-curve="' + name + '"]:visible')
        await graph.waitFor()
        await page.click('#curve-replay')
        assert.equal(
          await graph
            .locator('.curve-distance')
            .evaluate((layer) => getComputedStyle(layer).animationTimingFunction),
          name,
        )
      }
      await page.emulateMedia({ reducedMotion: 'reduce' })
      assert.equal(
        await page
          .locator('figure:visible .curve-time')
          .evaluate((el) => el.getAnimations({ subtree: true }).length),
        0,
      )
      const result = await new AxeBuilder({ page }).include('#content').analyze()
      assert.deepEqual(
        result.violations.map((v) => v.id),
        [],
      )
      await button.click()
      assert.ok(await page.locator('#test-email:invalid').count())
      await page.fill('#test-email', 'free@example.test')
      await page.keyboard.press('Tab')
      assert.ok(await page.locator('#test-password:focus-visible').count())
      await page.keyboard.type('wrong')
      await page.click('#show-password')
      assert.equal(await page.getAttribute('#test-password', 'type'), 'text')
      assert.equal(await page.getAttribute('#show-password', 'aria-pressed'), 'true')
      await page.focus('#test-password')
      await page.keyboard.press('Enter')
      await page.waitForSelector('#role-error:focus')
      assert.match(await page.innerText('#role-error'), /tidak cocok/)
      assert.equal(await page.inputValue('#test-password'), '')
      assert.equal(await page.getAttribute('#test-password', 'type'), 'password')
      assert.equal(await page.inputValue('#test-email'), 'free@example.test')
      await ctx.setOffline(true)
      await page.fill('#test-password', 'offline')
      await button.click()
      await page.getByText('Koneksi terputus.', { exact: false }).waitFor()
      await ctx.setOffline(false)
    }
    await page.click('.language summary')
    await page.click('[data-lang]')
    await page.waitForURL('**/en/login')
    await page.getByLabel('Email address', { exact: true }).waitFor()
    await page.getByLabel('Password', { exact: true }).waitFor()
    if (full) {
      await page.press('#other-login', 'Enter')
      await page.waitForSelector('#google-choice:modal #google-email:focus')
      await page.keyboard.press('Escape')
      await page.waitForSelector('#google:focus')
      assert.equal(await page.innerText('#google'), 'Sign in with Google')
      await page.click('#password-login')
      await page.click('#code-login')
      await page.waitForSelector('#google:visible')
      assert.equal(await page.isVisible('#google-choice'), false)
      await page.click('#switch-mode')
      await page.waitForSelector('#accept:visible')
      assert.equal(await page.innerText('#google'), 'Sign up with Google')
      await page.click('#switch-mode')
      await page.waitForSelector('#email:visible')
      await page.click('#access a[href="/en/login"]')
      await page.waitForSelector('#role-login')
      for (const [entry, target] of [
        ['/id/admin/masuk', '/id/masuk'],
        ['/en/admin/login', '/en/login'],
      ]) {
        await page.goto(entry)
        assert.equal(page.url(), site + target)
        await page.waitForSelector('#role-login button[type="submit"]:enabled')
      }
    }
    await page.locator('#content a[href="/en/gallery"]').click()
    await page.waitForURL('**/en/gallery*')
    const ids = full ? [...Object.keys(states), ...Object.keys(staff)] : ['pro', 'support']
    for (const [index, id] of ids.entries()) {
      const en = index % 2 === 1
      const email = id + '@example.test'
      const password = accounts.get(email)
      assert.ok(password)
      await page.setViewportSize({
        width: [390, 1440, 320, 768, 1024, 1504][index % 6],
        height: 900,
      })
      await page.goto(en ? '/en/login' : '/id/masuk')
      await page.fill('#test-email', email)
      await page.fill('#test-password', password)
      const login = page.waitForResponse((r) => r.url() === site + path)
      await button.click()
      const response = await login
      assert.equal(response.status(), 200, id)
      assert.match(response.headers()['cache-control'], /no-store/)
      if (staff[id]) {
        const [duty, scope, fullMenu] = staff[id]
        const menu = proEnabled
          ? fullMenu
          : scope === 'finance'
            ? []
            : fullMenu.filter((key) =>
                ['tickets', 'catalog', 'staff', 'pending', 'customers', 'audit'].includes(key),
              )
        await page.waitForSelector(menu.length ? '#staff-nav a:visible' : '#staff-panel:visible')
        if (!menu.length) assert.match(await page.innerText('#staff-panel'), /dinonaktifkan|unavailable/)
        assert.deepEqual(
          await page
            .locator('#staff-nav a:visible')
            .evaluateAll((links) => links.map((a) => a.hash.slice(1))),
          menu,
        )
        const current = await staffCall({action:'session'})
        assert.equal(current.status(),200,id+' staff session')
        const {identity, binding} = await current.json()
        assert.equal(identity.duty, duty)
        assert.equal(identity.scope, scope)
        assert.ok(!principals.has(identity.principal))
        principals.add(identity.principal)
        assert.equal((await request.get('/api/me/profile')).status(), 401)
        assert.equal(
          (
            await staffCall({
              action: duty === 'access' ? 'finance-report' : 'staff',
              binding,
            })
          ).status(),
          !proEnabled && duty === 'access' ? 404 : 403,
        )
        if (!proEnabled) {
          for (const action of ['business', 'vouchers', 'refund-list', 'finance-work', 'credit-list'])
            assert.equal((await staffCall({ action, binding })).status(), 404)
          if (scope === 'finance')
            assert.equal((await staffCall({ action: 'pending', binding })).status(), 404)
        }
        if (id === 'editor') {
          await page.waitForSelector('#staff-query:enabled')
          await page.fill('#staff-query', 'a01a')
          await page.locator('[data-op="compare"]').first().click()
          await page.click('.catalog-comparison details summary')
          await page.locator('.catalog-comparison input[value=saas]').check()
          await page.click('[data-op=prepare-tags]')
          const row = JSON.parse(await page.inputValue('.catalog-comparison textarea'))
          assert.equal(row[0], 'a01a')
          const review = JSON.parse(readFileSync('examples/project-reviews.json')).find(
            (r) => r[0] === 'a01a',
          )
          assert.deepEqual(row.slice(1, 3), review.slice(1, 3))
          assert.ok(row[3].includes('saas'))
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
        }
        if (id === 'support')
          assert.equal((await staffCall({ action: 'tickets', binding })).status(), 200)
        if (proEnabled && id === 'finance')
          assert.equal((await staffCall({ action: 'refund-list', binding })).status(), 200)
        if (menu.includes('credits')) {
          await page.click('#staff-nav a[href="#credits"]')
          await page.waitForFunction(() =>
            /Menampilkan|Showing|Tidak ada tiket|No cases/.test(
              document.querySelector('#credit-feedback')?.textContent ?? '',
            ),
          )
          if (id === 'auditor') assert.equal(await page.locator('[data-op^="credit-"]').count(), 0)
        } else {
          assert.equal(
            (await staffCall({ action: 'credit-list', binding })).status(),
            proEnabled ? 403 : 404,
          )
        }
        await page.click('#staff-logout')
        await page.waitForSelector('#role-login')
        assert.equal((await staffCall({ action: 'session' })).status(), 401)
      } else {
        await page.waitForSelector('#workspace:visible')
        assert.equal(await page.textContent('#account-email'), email)
        if (!proEnabled) {
          assert.equal(
            await page.locator('#account-balance,#boards,#subscription,#history,#refunds').count(),
            0,
          )
          assert.equal((await request.get('/api/me/profile')).status(), 200)
          assert.equal((await request.get('/api/me/privacy')).status(), 200)
          assert.equal((await staffCall({ action: 'session' })).status(), 401)
          for (const path of ['me/subscription', 'me/credits', 'billing/orders', 'boards', 'me/refunds'])
            assert.equal((await request.get('/api/' + path)).status(), 404)
        } else {
          const sub = await (await request.get('/api/me/subscription')).json()
          assert.equal(sub.state, states[id])
          assert.equal(sub.active, id === 'pro')
          assert.equal(sub.readable, id !== 'free')
          const credits = await request.get('/api/me/credits')
          assert.equal(credits.status(), 200)
          assert.equal((await credits.json()).tier, id === 'pro' ? 'pro' : 'free')
          assert.equal((await staffCall({ action: 'session' })).status(), 401)
          const boards = await request.get('/api/boards')
          assert.equal(boards.status(), id === 'free' ? 403 : 200)
          if (id !== 'free') assert.ok((await boards.json()).length)
        }
        if (full && id === 'pro') {
          if (proEnabled) {
            await openAccountPanel(page, 'boards')
            await page.waitForSelector('#preview-items a')
            await page.click('#board-preview a[href="#board-name"]')
            await page.waitForSelector('#board-name:focus')
          }
          const { owner } = await (await request.get('/api/auth/status')).json()
          assert.ok(owner)
          await page.evaluate(
            (id) => localStorage.setItem('saved:' + id, JSON.stringify(['a01a', 'b01a'])),
            owner,
          )
          await page.goto('/en/account')
          await page.waitForFunction(() => document.querySelector('#saved-count')?.textContent === '2')
          await page.click('.gallery-tools a[href$="#saved"]')
          await page.waitForFunction(() => document.querySelector('#total')?.textContent === '2 results')
          await page.reload()
          await page.waitForFunction(() => document.querySelector('#total')?.textContent === '2 results')
          await page.evaluate((id) => localStorage.removeItem('saved:' + id), owner)
          await page.reload()
          await page.waitForSelector('#empty:visible')
          assert.match(await page.innerText('#empty'), /No bookmarks yet/)
          await page.click('#clear-search')
          await page.waitForSelector('#empty', { state: 'hidden' })
          await page.goto('/en/account')
          if (proEnabled) {
            await openAccountPanel(page, 'boards')
            await page.waitForSelector('#preview-items a')
          } else await page.waitForSelector('#overview:visible')
        }
        if (proEnabled && id === 'expired') await openAccountPanel(page, 'boards')
        if (id === 'expired')
          assert.equal(
            (
              await request.post('/api/boards', {
                headers,
                data: { title: 'Denied', items: [] },
              })
            ).status(),
            proEnabled ? 403 : 404,
          )
        if (full && id === 'free') {
          await page.goto('/id/masuk')
          await page.fill('#test-email', 'support@example.test')
          await page.fill('#test-password', accounts.get('support@example.test'))
          await button.click()
          await page.click('#current-session')
          await page.waitForSelector('#workspace:visible')
          assert.equal(await page.textContent('#account-email'), email)
        }
        await page.click('#logout')
        await page.waitForSelector('#login:visible')
        assert.equal(await page.locator('#preview-items a').count(), 0)
        assert.equal(await page.textContent('.account-initial'), '')
        assert.equal((await request.get('/api/me/profile')).status(), 401)
        await page.click('#new-login')
        await page.waitForSelector('#role-login')
      }
      console.log(id, 'OK')
    }
    assert.deepEqual(errors, [])
  } finally {
    await ctx.close()
  }
}
try {
  await exercise()
} finally {
  await browser.close()
}
