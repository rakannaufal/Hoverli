import assert from 'node:assert/strict'
import { proEnabled } from '../src/lib/features.mjs'
import { context, launch, site } from './browser.mjs'

const base = new URL(site)
assert.ok(['localhost', '127.0.0.1'].includes(base.hostname), 'Only test local servers')
const browser = await launch()
try {
  const { ctx, page, errors } = await context(browser, 390, 844, { hasTouch: true })
  page.setDefaultTimeout(15000)
  const status = await page.request.get('/api/auth/status')
  assert.equal(status.status(), 200)
  assert.deepEqual(await status.json(), { mode: 'disabled', signedIn: false })
  assert.match(status.headers()['cache-control'], /no-store/)
  assert.equal(status.headers()['content-encoding'], undefined)
  const staff = await page.request.post('/api/staff', {
    headers: { origin: site, 'x-guide': '1' },
    data: { action: 'session' },
  })
  assert.equal(staff.status(), 503)
  assert.match(staff.headers()['cache-control'], /no-store/)
  await page.goto('/id/admin/masuk')
  await page.waitForSelector('#staff-retry:visible')
  assert.equal(await page.locator('#staff-code').isVisible(), false)
  assert.match(await page.innerText('#staff-status'), /belum tersedia/)
  const compressed = await page.request.get('/id', { headers: { 'accept-encoding': 'gzip' } })
  const identity = await page.request.get('/id', { headers: { 'accept-encoding': 'identity' } })
  assert.equal(compressed.headers()['content-encoding'], 'gzip')
  assert.match(compressed.headers().vary, /Accept-Encoding/i)
  assert.equal(identity.headers()['content-encoding'], undefined)
  assert.match(compressed.headers()['content-security-policy'], /default-src 'none'/)
  assert.equal(await compressed.text(), await identity.text())
  assert.equal(
    (
      await page.request.post('/api/auth/code', { headers: { origin: site, 'x-guide': '1' }, data: {} })
    ).status(),
    503,
  )
  for (const path of [
    '/AGENT.MD',
    '/HAK-DAN-MEREK.md',
    '/outputs/hoverli/arah-bisnis/brief-id.txt',
    '/.impeccable/review/discovery/verdict.md',
    '/outputs/katalog-uiux.json',
    '/examples/catalog.json',
    '/references/hero-ocean.png',
    '/scripts/migrations/001-sandbox.sql',
    '/tests/pro.mjs',
    '/.local/sandbox.json',
    '/.env',
  ]) {
    const response = await page.request.get(path)
    assert.ok(
      [403, 404].includes(response.status()),
      path + ' must be private (' + response.status() + ')',
    )
  }
  await page.goto('/id/akun')
  await page.waitForSelector('#offline:visible')
  if (!proEnabled) {
    assert.equal(await page.locator('a[href^="/id/pro"]').count(), 0)
    await page.click('#gallery-return')
  } else {
    await page.click('#offline a')
    await page.waitForSelector('#sample')
    await page.waitForSelector('#pro-next[href="#sample"]:visible')
    assert.equal(await page.locator('.offer').count(), 3)
    assert.equal(await page.locator('[data-months]:visible').count(), 3)
    for (const [months, price] of [
      [1, '19.000'],
      [6, '102.000'],
      [12, '192.000'],
    ]) {
      await page.click('[data-months="' + months + '"]')
      await page.waitForSelector('#guard:visible #guard-title:not(:empty)')
      assert.ok((await page.textContent('#guard-title')).includes(price))
      assert.equal(await page.isVisible('#submit'), false)
      await page.goBack()
      await page.waitForSelector('#pro-next:visible')
    }
    const split = page.getByRole('slider', { name: 'Persentase gambar berwarna' })
    await split.press('Home')
    const boundary = () =>
      page.locator('.landscape').evaluate((scene) => {
        const bounds = scene.getBoundingClientRect()
        const line = scene.querySelector('.handle').getBoundingClientRect()
        return (line.left + line.width / 2 - bounds.left) / bounds.width
      })
    assert.ok((await boundary()) < 0.01)
    await split.press('End')
    assert.ok((await boundary()) > 0.99)
    await split.tap({ position: { x: 80, y: 60 } })
    assert.ok((await boundary()) > 0.1 && (await boundary()) < 0.5)
    await page.tap('.brief-intro a[href="#plans"]')
    await page.waitForURL('**/pro#plans')
    await page.tap('#pro-next')
    await page.waitForURL('**/pro#sample')
    console.log('Public Pro pricing, keyboard and touch comparison, sample board without checkout OK')
    await page.click('[data-return]')
  }
  await page.tap('a.result')
  await page.waitForSelector('#stage[data-state=ready]')
  const listDepth = await page.evaluate(() => history.length)
  await page.frameLocator('iframe').locator('header a').tap()
  await page
    .frameLocator('iframe')
    .locator('header')
    .evaluate((e) => {
      if (e.getBoundingClientRect().top >= 0)
        throw Error('Pinned example did not respond to the first tap')
    })
  assert.equal(await page.evaluate(() => history.length), listDepth)
  await page.tap('#tab-code')
  await page.waitForSelector('#zip:visible')
  assert.ok(await page.isChecked('#wrap'))
  const href = await page.getAttribute('#zip', 'href')
  assert.equal((await page.request.get(href)).status(), 200)
  await page.setViewportSize({ width: 1024, height: 575 })
  assert.ok(await page.isVisible('#results'))
  assert.ok(await page.isVisible('#code'))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.tap('#back')
  await page.waitForSelector('.result:visible')
  await page.goto('/en/examples/b01a')
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await page.waitForSelector('#stages')
  await page.keyboard.press('Tab')
  await page.locator('#tab-preview').focus()
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.evaluate(() => document.activeElement.id), 'tab-code')
  assert.equal(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle), 'solid')
  await page.keyboard.press('Enter')
  await page.waitForSelector('#zip:visible')
  assert.deepEqual(errors, [])
  console.log(
    'Disabled account API, private paths, free preview and ZIP, rotation, forced colors, keyboard and reduced motion OK',
  )
  await ctx.close()
} finally {
  await browser.close()
}
