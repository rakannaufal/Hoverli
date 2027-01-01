import { patternKey } from '../src/lib/pattern-key.mjs'
import { launch, context } from './browser.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { PAGE_SIZE } from '../src/lib/shared.ts'
import { galleryGroups } from '../src/lib/gallery-facets.ts'
import { topics } from '../examples/topics.mjs'
import assert from 'node:assert/strict'
const config = JSON.parse(readFileSync('.generated/config.json'))
import { unpackIndex } from '../src/lib/search-index.mjs'
import { readIndex } from '../scripts/read-index.mjs'
const rows = unpackIndex(readIndex(config.indexFiles.id), 'id')
const profiles = JSON.parse(readFileSync('examples/project-index.json'))
const profileFields = {
  intensity: (p) => [p[2]],
  device: (p) => p[3],
  project: (p) => p[4],
  style: (p) => p[5],
  weight: (p) => [p[1] <= 51200 ? 'small' : p[1] <= 153600 ? 'medium' : 'large'],
}
const cards = rows
const browser = await launch()
// On macOS WebKit, Option+Tab includes buttons when Full Keyboard Access is off.
const modifier = browser.browserType().name() === 'webkit' && process.platform === 'darwin' ? 'Alt+' : ''
const checks = []
try {
  for (const lang of ['id', 'en']) {
    const url = lang === 'id' ? '/id/galeri' : '/en/gallery'
    const { ctx, page, errors } = await context(browser, 1280, 800)
    page.setDefaultTimeout(12000)
    let indexes = 0
    let unblock
    const blocked = new Promise((resolve) => {
      unblock = resolve
    })
    await page.route('**/library/index-*.json', async (route) => {
      indexes++
      if (indexes === 1) {
        await blocked
        return route.fulfill({ status: 503, body: 'Unavailable' })
      }
      await route.continue()
    })
    await page.goto(url)
    assert.equal(await page.locator('#viewer[open],iframe').count(), 0)
    assert.equal(indexes, 0)
    const toolbar = () => page.locator('.tools').evaluate((el) => el.offsetHeight)
    const height = await toolbar()
    await page.locator('#features').press('Enter')
    await page.waitForSelector('#query-status:visible')
    assert.equal(await page.getAttribute('#results', 'aria-busy'), 'true')
    assert.equal(await page.isVisible('#total'), false)
    assert.equal(await toolbar(), height)
    assert.equal(await page.locator('.result').count(), 40)
    unblock()
    await page.waitForSelector('#query-status button:visible')
    assert.equal(await page.getAttribute('#results', 'aria-busy'), null)
    await page.locator('#query-status button').press('Enter')
    await page.waitForSelector('#filter-dialog[open]')
    assert.equal(await page.locator('[data-group]:visible').getAttribute('data-group'), 'feature')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#filter-dialog', { state: 'hidden' })
    assert.equal(indexes, 2)
    assert.equal(await page.isVisible('#query-status'), false)
    assert.equal(await page.isVisible('#total'), true)
    assert.equal(await toolbar(), height)
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'features')
    checks.push({
      lang,
      action: 'deferred index, failed first response, keyboard retry reopens requested menu',
    })
    await page.click('[data-format=demo]')
    await page.waitForSelector('[data-format=demo][aria-pressed=true]')
    await page.locator('#filters').press('Enter')
    await page.waitForSelector('#filter-dialog[open]')
    const options = await page
      .locator('#filter-dialog input')
      .evaluateAll((items) =>
        items.map((el) => [el.name, el.value, el.labels[0].querySelector('span').textContent]),
      )
    assert.equal(
      options.length,
      1 +
        new Set(rows.flatMap((row) => row.engines)).size +
        7 +
        config.components.length +
        config.categories.length +
        8 +
        topics.length +
        20 + // Features
        8 + // Effects
        5 +
        4 +
        6 +
        3 +
        3,
    )
    for (const [name, v, label] of options) {
      const input = page.locator('input[name="' + name + '"][value="' + v + '"]')
      const list = rows.filter((r) =>
        name === 'saved'
          ? false
          : name === 'engines'
            ? r.engines.includes(v)
            : name === 'feature' || name === 'animation'
              ? galleryGroups(r)[name].includes(v)
              : Object.hasOwn(profileFields, name)
              ? profiles[r.id].some((p) => profileFields[name](p).includes(v))
              : r[name] === v,
      )
      const count = await input.evaluate((el) => Number(el.labels[0].querySelector('small').textContent))
      assert.equal(count, list.length, name + ':' + label)
      const icon = await input.evaluate((el) => {
        const svg = el.nextElementSibling
        const box = svg.getBoundingClientRect()
        const symbol = document.querySelector(svg.querySelector('use').getAttribute('href'))
        return (
          svg.matches('svg.topic-icon[aria-hidden=true]') &&
          svg.nextElementSibling.tagName === 'SPAN' &&
          box.width === 20 &&
          box.height === 20 &&
          svg.getBBox().width > 4 &&
          !!symbol?.querySelector('path[d]') &&
          getComputedStyle(svg).stroke === getComputedStyle(svg).color
        )
      })
      assert.ok(icon, name + ':' + label)
      if (name === 'topic') {
        const glyph = page.locator('label:has([name=topic][value="' + v + '"]) use')
        assert.equal(await glyph.getAttribute('href'), '#topic-' + topics.find(([key]) => key === v)[3])
        assert.ok(await glyph.evaluate((el) => el.getBBox().width > 4))
      }
      if (name === 'style' && !list.length) {
        assert.equal(count, 0)
        assert.equal(await input.isDisabled(), true)
        continue
      }
      await input.check()
      assert.equal(
        Number((await page.textContent('#apply')).match(/\d+/)[0]),
        list.length,
        name + ':' + label,
      )
      await input.uncheck()
      assert.equal(Number((await page.textContent('#apply')).match(/\d+/)[0]), cards.length)
      checks.push({ lang, name, v, label, count })
    }
    for (const value of ['A', 'B', 'C', 'T']) await page.check('[name=letter][value=' + value + ']')
    await page.click('#apply')
    await page.waitForSelector('#chips button:visible')
    assert.equal(await page.locator('#chips button').count(), 1)
    assert.match(await page.textContent('#chips button'), /4/)
    await page.click('#chips button')
    assert.equal(await page.locator('[name=letter]:checked').count(), 4)
    await page.keyboard.press('Escape')
    await page.waitForSelector('#filter-dialog', { state: 'hidden' })
    assert.ok(await page.locator('#chips button').evaluate((el) => el === document.activeElement))
    await page.keyboard.press('Enter')
    await page.waitForSelector('#filter-dialog[open]')
    await page.click('#reset')
    await page.click('#apply')
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'filters')
    checks.push({ lang, action: 'summary focus on cancel, permanent filter focus when summary removed' })
    await page.click('#filters')
    await page.check('input[name=topic][value=loading]')
    await page.click('#apply')
    await page.waitForSelector('#chips button:visible')
    await page.selectOption('#sort', 'topic')
    await page.locator('a.result').first().press('Enter')
    await page.waitForFunction(() => document.querySelector('a.result')?.matches('[aria-current=true]'))
    const latest = await page.locator('a.result').first().getAttribute('data-id')
    await page.waitForSelector('#pattern-name:visible')
    assert.equal(await page.textContent('#pattern-name'), rows.find((r) => r.id === latest).name)
    for (const [id, icon] of [
      ['c25a', 'clock'],
      ['c12a', 'meter'],
      ['c44a', 'again'],
      ['m66a', 'close'],
    ]) {
      const symbol = page.locator('a.result[data-id=' + id + '] .thumb use')
      assert.equal(await symbol.getAttribute('href'), '#topic-' + icon)
      assert.ok(await symbol.evaluate((el) => el.getBBox().height > 2))
    }
    await page.goto(page.url())
    await page.focus('#save')
    await page.keyboard.press(modifier + 'Tab')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'share')
    assert.match(
      await page.locator('#share').evaluate((el) => getComputedStyle(el, '::after').content),
      /tautan|link/i,
    )
    await page.keyboard.press('Escape')
    assert.equal(
      await page.locator('#share').evaluate((el) => getComputedStyle(el, '::after').content),
      'none',
    )
    assert.equal(await page.evaluate(() => document.activeElement.id), 'share')
    await page.keyboard.press(modifier + 'Tab')
    await page.keyboard.press(modifier + 'Shift+Tab')
    assert.equal(await page.evaluate(() => document.activeElement.id), 'share')
    assert.match(
      await page.locator('#share').evaluate((el) => getComputedStyle(el, '::after').content),
      /tautan|link/i,
    )
    await page.goto(url)
    await page.click('[data-format=demo]')
    await page.waitForSelector('[data-format=demo][aria-pressed=true]')
    await page.click('#filters')
    await page.check('input[name=topic][value=loading]')
    await page.click('#apply')
    await page.click('#chips button')
    await page.selectOption('#sort', 'rank')
    checks.push({
      lang,
      action:
        'first result after grouping, distinct loading symbols, dismiss keyboard hint without losing focus',
    })
    for (const [label, facet, key, engine, tech] of [
      [
        lang === 'id' ? 'Animasi gulir GSAP' : 'GSAP Scroll animation',
        'topic',
        'scroll',
        'gsap',
        'GSAP',
      ],
      [
        lang === 'id' ? 'Motion Animasi teks' : 'Text animation Motion',
        'topic',
        'type',
        'motion',
        'Motion',
      ],
      [lang === 'id' ? 'Kartu GSAP' : 'GSAP Card', 'component', 'card', 'gsap', 'GSAP'],
      [
        lang === 'id' ? 'Transisi dan gerak JS' : 'Transitions and motion JS',
        'topic',
        'motion',
        'js',
        'JavaScript',
      ],
    ]) {
      const expected = rows.filter((r) => r[facet] === key && r.engines.includes(engine))
      await page.fill('#search', label)
      await page.waitForFunction(
        (count) => document.querySelectorAll('.result').length === count,
        expected.length,
      )
      const ids = await page.locator('.result').evaluateAll((items) => items.map((r) => r.dataset.id))
      assert.deepEqual(ids.sort(), expected.map((row) => row.id).sort())
      for (const name of await page.locator('.result-tech').allTextContents())
        assert.equal(name, '· ' + tech)
    }
    checks.push({
      lang,
      action: 'Topic or component with an engine in either order agrees with filters',
    })
    await page.fill('#search', 'button javascript')
    await page.waitForFunction(
      (n) => document.querySelectorAll('.result').length === n,
      Math.min(
        PAGE_SIZE,
        rows.filter((r) => r.component === 'button' && r.engines.includes('js')).length,
      ),
    )
    assert.equal(indexes, 3) // Includes the fresh gallery after the initial retry.
    assert.ok(!page.url().includes('javascript'))
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.querySelectorAll('.result').length === 40)
    assert.equal(await page.isVisible('#detail'), false)
    await page.fill('#search', 'morph')
    await page.locator('a.result[data-id=b01a]').click()
    await page.waitForFunction(
      () => document.querySelector('#pattern-name').textContent === 'SVG Path Morph',
    )
    assert.equal(await page.locator('.result[aria-current]').getAttribute('data-id'), 'b01a')
    await page.click('#back')
    await page.waitForSelector('a.result:focus')
    await page.fill('#search', '')
    await page.waitForSelector('a.result[data-id=a01a]')
    await page.locator('#filters').press('Space')
    await page.check('input[name=component][value=button]')
    await page.check('input[name=engines][value=gsap]')
    await page.locator('#apply').press('Enter')
    await page.click('a.result[data-id=b01a][href*="impl=gsap"]')
    await page.waitForFunction(() => document.querySelector('#implementation').value === 'gsap')
    assert.equal(await page.textContent('#pattern-name'), 'SVG Path Morph')
    assert.equal(await page.locator('.result[aria-current]').getAttribute('data-id'), 'b01a')
    checks.push({
      lang,
      action: 'keep valid selection when refining, switch to matching GSAP implementation',
    })
    await page.goto(url)
    assert.equal(await page.locator('#viewer[open],iframe').count(), 0)
    await page.keyboard.press(modifier + 'Tab')
    await page.focus('#filters')
    assert.ok(
      await page.locator('#filters').evaluate((el) => getComputedStyle(el).outlineStyle !== 'none'),
    )
    await page.keyboard.press('Space')
    await page.locator('#filter-dialog[open] input[name=component][value=button]').press('Space')
    await page.locator('#apply').press('Enter')
    await page.waitForSelector('#filters.filtered')
    assert.equal(await page.locator('.result').first().getAttribute('data-id'), 'c01a')
    await page.waitForFunction(
      () => document.querySelector('a.result strong').textContent === 'Button State Transition',
    )
    await page.locator('#animations').press('Enter')
    await page.locator('#filter-dialog[open] input[name=engines][value=gsap]').press('Space')
    await page.locator('#apply').press('Enter')
    await page.waitForFunction(
      () => document.querySelector('a.result strong').textContent === 'Hover Lift',
    )
    assert.equal(
      await page.locator('a.result').count(),
      rows.filter((r) => r.component === 'button' && r.engines.includes('gsap')).length,
    )
    assert.equal(await page.locator('.result-tech').first().textContent(), '· GSAP')
    await page.locator('.result[data-id=b01a]').press('Enter')
    await page.waitForFunction(() => document.activeElement?.id === 'pattern-name')
    assert.match(page.url(), /b01a\?impl=gsap$/)
    await page.click('#tab-code')
    await page.waitForSelector('#zip:visible')
    assert.match(await page.textContent('#requirements'), /GSAP/)
    assert.equal(await page.locator('iframe').count(), 0)
    assert.deepEqual(errors, [])
    await ctx.close()
    checks.push({
      lang,
      action:
        '4 chips summary, reset, text search, Space/Enter, GSAP button example, implementation and code',
    })
    console.log(
      lang,
      options.length,
      'facet controls, counts, multi-selection, keyboard, retry, example code OK',
    )
    const nojs = await context(browser, 390, 844, { javaScriptEnabled: false })
    const all = []
    for (let n = 1; n <= Math.ceil(cards.length / PAGE_SIZE); n++) {
      if (n === 1) await nojs.page.goto(url)
      else if (n === 2) await nojs.page.click('#pages [rel=next]')
      else await nojs.page.click('#pages [data-page="' + n + '"]')
      assert.equal(
        await nojs.page.getAttribute('#pages [aria-current]', 'aria-label'),
        (lang === 'id' ? 'Halaman ' : 'Page ') + n,
      )
      const data = await nojs.page.locator('.result-group').evaluateAll((groups) =>
        groups.map((g) => ({
          name: g.querySelector('.group-title').firstChild.textContent.trim(),
          entries: [...g.querySelectorAll('.result')].map((a) => a.dataset.id),
          hasLabels: [...g.querySelectorAll('.result-tech')].every(
            (el) => el.textContent.trim().length > 2,
          ),
        })),
      )
      // The two-column phone layout keeps the device mark and hides decorative thumbnails.
      assert.equal(await nojs.page.locator('a.result .thumb:visible').count(), 0)
      assert.equal(
        await nojs.page.locator('a.result:has(.result-meta svg:visible)').count(),
        await nojs.page.locator('a.result').count(),
      )
      await nojs.page.setViewportSize({ width: 1280, height: 844 })
      const rendered = await nojs.page.locator('a.result').evaluateAll((links) =>
        links.map((link) => {
          const icon = link.querySelector('.thumb use')
          const box = icon.getBBox()
          return [link.dataset.id, icon.getAttribute('href'), box.width > 1 && box.height > 1]
        }),
      )
      await nojs.page.setViewportSize({ width: 390, height: 844 })
      for (const [id, target, visible] of rendered) {
        const glyph = rows.find((r) => r.id === id).glyph
        assert.equal(target, glyph ? '#topic-' + glyph : null, id)
        if (glyph) assert.ok(visible, 'Missing row icon ' + id)
      }
      for (const group of data) {
        for (const id of group.entries) {
          const letter = patternKey(id)[0].toUpperCase()
          const category = config.categories.find((c) => c.code === letter)
          assert.equal(group.name, category[lang === 'id' ? 'name' : 'en'], lang + ' ' + id)
        }
        assert.ok(group.hasLabels)
        all.push(...group.entries)
      }
      assert.equal(
        await nojs.page.locator('.quick-filters:visible,.list-filters:visible,iframe').count(),
        0,
      )
    }
    assert.deepEqual(
      all,
      cards.toSorted((a, b) => a.letter.localeCompare(b.letter)).map((r) => r.id),
    )
    checks.push({
      lang,
      action: 'no JavaScript, all pages, titles and technology labels',
      count: all.length,
    })
    console.log(lang, 'no-JS group headings, all pages and labels OK')
    await nojs.ctx.close()
    const phone = await context(browser, 390, 844, { hasTouch: true })
    const mobile = phone.page
    mobile.setDefaultTimeout(12000)
    for (const action of ['switch', 'input', 'cancel']) {
      let release
      const waiting = new Promise((resolve) => {
        release = resolve
      })
      let requests = 0
      await mobile.route('**/library/index-*.json', async (route) => {
        requests++
        await waiting
        await route.continue()
      })
      await mobile.goto(url)
      await mobile.evaluate(() => document.fonts.ready)
      const height = () => mobile.locator('.tools').evaluate((el) => el.offsetHeight)
      const before = await height()
      await mobile.tap('#animations')
      await mobile.waitForSelector('#query-status:visible')
      assert.equal(await height(), before)
      if (action === 'switch') await mobile.tap('#features')
      if (action === 'input') await mobile.fill('#search', 'd14a')
      if (action === 'cancel') await mobile.keyboard.press('Escape')
      release()
      await mobile.waitForSelector('#results:not([aria-busy])')
      if (action === 'switch') {
        await mobile.waitForSelector('#filter-dialog[open]')
        assert.equal(
          await mobile.locator('[data-group]:visible').getAttribute('data-group'),
          'feature',
        )
        await mobile.keyboard.press('Escape')
        await mobile.waitForSelector('#filter-dialog', { state: 'hidden' })
        assert.equal(await mobile.evaluate(() => document.activeElement.id), 'features')
      } else {
        if (action === 'input') {
          await mobile.waitForSelector('a.result[data-id=d14a]')
          assert.equal(await mobile.locator('a.result').count(), 1)
          assert.equal(await mobile.evaluate(() => document.activeElement.id), 'search')
        }
        assert.equal(await mobile.isVisible('#filter-dialog'), false)
      }
      assert.equal(requests, 1)
      assert.equal(await mobile.isVisible('#query-status'), false)
      await mobile.unrouteAll({ behavior: 'wait' })
    }
    assert.deepEqual(phone.errors, [])
    await phone.ctx.close()
    checks.push({
      lang,
      action:
        'stable toolbar on a slow connection, last menu wins, input or Escape cancels pending open',
    })
    console.log(lang, 'Delayed filters, quick touch, input and keyboard cancellation OK')
  }
} finally {
  await browser.close()
  writeFileSync(
    'test-results/facets-' + browser.browserType().name() + '.json',
    JSON.stringify(checks, null, 2) + '\n',
  )
}
