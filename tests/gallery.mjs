import assert from 'node:assert/strict'
import { launch, context, bookmarkSession } from './browser.mjs'
const browser = await launch()
try {
  const { page, ctx, errors } = await context(browser)
  await bookmarkSession(page)
  for (const route of [
    '/',
    '/en',
    '/en/gallery',
    '/id/galeri',
    '/id/kamus',
    '/en/glossary',
    '/id/contoh/a01a',
    '/en/examples/b01a',
    '/id/kategori/gulir',
    '/id',
  ]) {
    const res = await page.goto(route)
    const redirected = { '/id/kamus': '/id/galeri', '/en/glossary': '/en/gallery' }[route]
    if (redirected) {
      assert.equal(new URL(page.url()).pathname, redirected)
      assert.ok([200, 304].includes(res.status()), route)
      assert.equal(await page.getAttribute('html', 'lang'), route.split('/')[1])
      await page.locator('#results a.result').first().waitFor()
    } else assert.equal(res.status(), 200, route)
    assert.equal(
      await page.evaluate(() => {
        const ids = [...document.querySelectorAll('[id]')].map((el) => el.id)
        return new Set(ids).size === ids.length
      }),
      true,
      route + ' has duplicate IDs',
    )
    if (await page.locator('.gallery.is-detail').count()) {
      await page.locator('#frame iframe').waitFor()
      assert.equal(await page.locator('iframe').count(), 1)
      assert.equal(await page.locator('#start').count(), 0)
    } else assert.equal(await page.locator('iframe').count(), 0)
    if (route === '/id/galeri') {
      await page.click('.language summary')
      await page.hover('.language [data-lang]')
      assert.equal(
        await page
          .locator('.language [aria-current]')
          .evaluate((el) => getComputedStyle(el).backgroundColor),
        'rgba(0, 0, 0, 0)',
      )
      await page.keyboard.press('Escape')
      await page.waitForSelector('.language summary:focus')
      if (
        await page.locator('#sort').evaluate((el) => getComputedStyle(el).appearance === 'base-select')
      ) {
        await page.click('#sort')
        const options = page.locator('#sort option')
        await options.nth(1).hover()
        const rows = await options.evaluateAll((items) =>
          items.map((el) => ({
            selected: el.selected,
            highlighted: getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)',
            top: el.getBoundingClientRect().top,
            bottom: el.getBoundingClientRect().bottom,
          })),
        )
        assert.ok(rows[0].selected && rows[1].highlighted)
        assert.equal(rows.filter((row) => row.highlighted).length, 1)
        assert.ok(rows.slice(1).every((row, i) => row.top - rows[i].bottom >= 4))
        await page.keyboard.press('Escape')
        assert.equal(await page.inputValue('#sort'), 'rank')
      }
    }
  }
  assert.equal((await page.request.get('/id/contoh/xx98')).status(), 404)
  console.log('Pages and 404 OK')
  await page.click('[data-focus-search]')
  await page.waitForFunction(() => document.activeElement.id === 'search')
  assert.equal(await page.evaluate(() => document.activeElement.id), 'search')
  await page.fill('#search', 'gambar diam teks jalan')
  await page.waitForFunction(() => document.querySelectorAll('.result').length === 1)
  assert.match(await page.textContent('#results'), /Pinned Section/)
  await page.fill('#search', 'play to pause')
  await page.waitForFunction(
    () =>
      document.querySelectorAll('a.result').length === 1 &&
      document.querySelector('a.result').dataset.id === 'b01a',
  )
  await page.click('[data-id=b01a]')
  await page.waitForFunction(
    () => document.querySelector('#pattern-name').textContent === 'SVG Path Morph',
  )
  await page.waitForSelector('#stage[data-state="ready"]')
  const frame = page.frameLocator('#frame iframe')
  const play = frame.getByRole('button', { name: 'Putar' })
  await play.hover()
  await play.click()
  await frame.getByRole('button', { name: 'Jeda' }).waitFor()
  assert.match(await frame.locator('button').textContent(), /Jeda/)
  await frame.locator('button').click()
  await page.click('#tab-code')
  assert.equal(await page.locator('iframe').count(), 0)
  await page.waitForSelector('#zip:visible')
  assert.match(await page.textContent('#source'), /<!doctype html>/i)
  await page.selectOption('#source-file', 'main.js')
  assert.match(await page.textContent('#source'), /requestAnimationFrame/)
  await page.selectOption('#implementation', 'gsap')
  await page.waitForFunction(() => document.querySelector('#source').textContent.includes('gsap.min.js'))
  assert.match(page.url(), /tab=code&impl=gsap/)
  await page.click('#example-lang')
  await page.waitForURL('**/en/examples/b01a?tab=code&impl=gsap')
  await page.waitForFunction(
    () =>
      document.documentElement.lang === 'en' &&
      document.querySelector('#search').value === 'play to pause',
  )
  await page.waitForSelector('#zip:visible')
  assert.equal(await page.inputValue('#search'), 'play to pause')
  await page.click('#tab-preview')
  await page.waitForSelector('#stage[data-state="ready"]')
  const englishPlay = frame.getByRole('button', { name: 'Play' })
  await englishPlay.hover()
  await englishPlay.click()
  await frame.getByRole('button', { name: 'Pause' }).waitFor()
  assert.match(await frame.locator('button').textContent(), /Pause/)
  await page.click('#tab-usage')
  assert.equal(await page.locator('iframe').count(), 0)
  console.log('Native and GSAP demo, code, URL and language OK')
  await page.goto('/id/galeri')
  await page.fill('#search', 'pinnd secton')
  await page.click('#suggestion')
  assert.equal(await page.inputValue('#search'), 'Pinned Section')
  await page.fill('#search', '')
  await page.click('#filters')
  await page.check('input[value=gsap]')
  await page.check('input[value=scroll]')
  await page.click('#apply')
  await page.click('a.result[data-id=a01a][href*="impl=gsap"]')
  await page.waitForFunction(() => document.querySelector('#implementation').value === 'gsap')
  await page.waitForSelector('#save[aria-label="Simpan di perangkat"]')
  const saveName = await page.getAttribute('#save', 'aria-label')
  assert.equal(saveName, 'Simpan di perangkat')
  assert.equal(await page.getAttribute('#save', 'aria-pressed'), 'false')
  await page.click('#save')
  await page.waitForSelector('#save[aria-pressed=true]')
  assert.equal(await page.getAttribute('#save', 'aria-pressed'), 'true')
  assert.equal(await page.getAttribute('#save', 'aria-label'), saveName)
  assert.equal(
    await page
      .locator('#save svg')
      .evaluate((svg) => getComputedStyle(svg).fill === getComputedStyle(svg).color),
    true,
  )
  assert.equal(await page.getAttribute('#save', 'title'), 'Hapus dari tersimpan')
  assert.ok(await page.isVisible('#save [data-icon=bookmark]'))
  await page.click('#tab-usage')
  assert.ok(await page.isVisible('#expand [data-icon=expand]'))
  await page.click('#expand')
  assert.ok(await page.isVisible('[data-close-wide] [data-icon=shrink]'))
  assert.match(await page.innerText('#wide'), /Hindari saat/)
  await page.keyboard.press('Escape')
  assert.ok(await page.isVisible('#expand [data-icon=expand]'))
  assert.equal(await page.evaluate(() => document.activeElement.id), 'expand')
  await page.click('#tab-preview')
  // Give the compositor a frame after scrolling past the cross-origin preview.
  const still = page.locator('#still')
  await still.scrollIntoViewIfNeeded()
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  await still.click()
  assert.equal(await still.getAttribute('aria-expanded'), 'true')
  assert.ok(await page.isVisible('#stages'))
  assert.equal(await page.locator('#frame iframe').count(), 0)
  assert.equal(await page.isVisible('#start'), false)
  await still.click()
  assert.equal(await still.getAttribute('aria-expanded'), 'false')
  assert.equal(await page.isVisible('#stages'), false)
  await page.waitForSelector('#stage[data-state="ready"]')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForSelector('#stages:visible')
  await page.waitForSelector('#stage[data-state=ready]')
  assert.equal(await page.locator('iframe').count(), 1)
  await frame.locator('header a').click()
  assert.equal(await page.isVisible('#start'), false)
  console.log('Suggestion, filters, bookmark, wide dialog and reduced motion OK')
  await page.goto('/en/glossary#B01')
  await page.waitForSelector('#usage:visible')
  assert.match(await page.innerText('#pattern-name'), /SVG Path Morph/)
  await page.click('#back')
  await page.waitForSelector('a.result:focus')
  await page.fill('#search', 'pinned section')
  await page.click('a.result[data-id=a01a]')
  await page.waitForURL('**/en/examples/a01a')
  assert.deepEqual(errors, [])
  await ctx.close()
  const phone = await context(browser, 390, 844, { hasTouch: true })
  const p = phone.page
  await p.goto('/id/galeri')
  await p.fill('#search', 'undo archive')
  await p.waitForSelector('[data-id=m02a]')
  await p.click('[data-id=m02a]')
  await p.waitForSelector('.viewer:visible')
  await p.click('#tab-code')
  await p.click('#back')
  await p.waitForSelector('#search:visible')
  assert.equal(await p.inputValue('#search'), 'undo archive')
  await p.waitForFunction(() => document.activeElement?.getAttribute('data-id') === 'm02a')
  assert.deepEqual(phone.errors, [])
  console.log('Term redirect, mobile back and focus OK')
} finally {
  await browser.close()
}
