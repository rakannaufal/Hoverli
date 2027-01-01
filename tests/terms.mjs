import assert from 'node:assert/strict'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { context, launch, site, waitForSearchRows } from './browser.mjs'
import { routes, PAGE_SIZE } from '../src/lib/shared.ts'
import { patternKey } from '../src/lib/pattern-key.mjs'
import { items } from '../scripts/manifest.mjs'
import { checkButtons } from './buttons.mjs'

const config = JSON.parse(readFileSync('.generated/config.json'))
const examples = JSON.parse(readFileSync('.generated/examples.json'))
const demonstrated = new Set(examples.map((e) => e.detail.pattern))
const firstReading = items
  .filter((item) => !demonstrated.has(item.id))
  .map((item) => item.name)
  .sort((a, b) => a.localeCompare(b))[0]
const demoPages = Math.ceil(examples.filter((e) => e.detail.locale === 'id').length / PAGE_SIZE)
const browser = await launch()
const engine = browser.browserType().name()
const dir = 'test-results/terms-' + engine
mkdirSync(dir, { recursive: true })
const report = []
async function formerPages(lang) {
  const u = routes(lang)
  const moves = Object.entries(config.movedPages).filter(([from]) => from.startsWith('/' + lang + '/'))
  assert.equal(moves.length, 30)
  assert.ok(!config.movedPages[u.list(162)])
  assert.equal(config.movedPages[u.category('B', 41)], u.category('B', 17))
  assert.match(
    readFileSync('dist/client' + u.category('B', 17) + '/index.html', 'utf8'),
    /data-pattern="B07"/,
  )
  for (const [i, [from, target]] of moves.entries()) {
    const response = await fetch(new URL(from + '?unused=1', site), {
      method: i % 2 ? 'HEAD' : 'GET',
      redirect: 'manual',
    })
    await response.body?.cancel()
    assert.equal(response.status, 302, from)
    assert.equal(new URL(response.headers.get('location'), site).href, new URL(target, site).href, from)
    assert.ok(target.startsWith('/' + lang + '/'))
    assert.ok(!config.movedPages[target], target)
    const html = readFileSync('dist/client' + target + '/index.html', 'utf8')
    assert.match(html, /id="results"/)
  }
  for (const path of [
    u.list(demoPages + Math.ceil(config.readings / PAGE_SIZE) + 1),
    u.category('B', 42),
  ]) {
    const response = await fetch(new URL(path, site), { method: 'HEAD', redirect: 'manual' })
    assert.equal(response.status, 404, path)
  }
  console.log(lang, moves.length, 'former page URLs redirected once in the original language')
}
function coverage(lang) {
  const localized = examples.filter((e) => e.detail.locale === lang)
  const scenarios = new Map(localized.map((e) => [e.detail.pattern, e.detail]))
  const terms = JSON.parse(readFileSync('public' + config.termFiles[lang]))
  assert.equal(terms.length, items.length)
  const u = routes(lang)
  const ids = []
  for (let page = 1; page <= demoPages + Math.ceil(config.readings / PAGE_SIZE); page++) {
    const html = readFileSync('dist/client' + u.list(page) + '/index.html', 'utf8')
    const cards = [
      ...html
        .slice(html.indexOf('id="results"'))
        .matchAll(/<a class="result(?: reading-card)?" [^>]*data-id="([^"]+)"/g),
    ].map((match) => match[1])
    assert.ok(cards.length && cards.length <= PAGE_SIZE)
    assert.ok(
      cards.every((value) =>
        page > demoPages ? /^[A-T]\d+$/.test(value) : /^[a-t]\d+[a-z]$/.test(value),
      ),
    )
    ids.push(...cards)
    assert.doesNotMatch(html, /href="\/(id\/kamus|en\/glossary)/)
  }
  assert.equal(new Set(ids).size, ids.length)
  const patterns = new Set(ids.map((id) => (/^[A-Z]/.test(id) ? id : patternKey(id).toUpperCase())))
  assert.equal(ids.length, localized.length + config.readings)
  assert.deepEqual(
    new Set(ids.filter((key) => /^[a-z]/.test(key))),
    new Set(localized.map((e) => e.exampleId)),
  )
  assert.deepEqual(patterns, new Set(items.map((term) => term.id)))
  for (const [i, item] of items.entries()) {
    const expected = [
      item.id,
      item.name,
      item.alias_id,
      ...(lang === 'id'
        ? [item.description, item.use_case, item.technique]
        : [item.description_en, item.use_case_en, item.technique_en]),
    ]
    const entry = terms[i]
    const d = scenarios.get(item.id)
    if (d) {
      assert.deepEqual(entry, [item.id, ...expected.slice(4)])
      assert.deepEqual(
        [d.name, d.description, d.application, d.technique],
        [item.name, ...expected.slice(3)],
      )
      assert.equal(d.alias, lang === 'id' ? item.alias_id : item.name)
      assert.ok(!ids.includes(item.id))
    } else assert.deepEqual(entry, expected)
  }
  report.push({
    lang,
    patterns: patterns.size,
    cards: ids.length,
    demos: localized.length,
    readings: config.readings,
  })
  console.log(
    lang,
    patterns.size,
    'patterns,',
    ids.length,
    'distinct cards, all definitions, applications and techniques verified',
  )
}
async function check(lang, width) {
  const u = routes(lang),
    id = lang === 'id',
    touch = width < 600
  const { ctx, page: p, errors } = await context(browser, width, touch ? 844 : 900, { hasTouch: touch })
  p.setDefaultTimeout(10000)
  const open = (selector) => (touch ? p.tap(selector) : p.click(selector))
  const shot = async (name) => {
    await p.evaluate(() => document.fonts.ready)
    await p
      .locator('#formats')
      .evaluate((el) =>
        Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {}))),
      )
    const scope = p.locator('#viewer:modal').or(p.locator('.gallery:not(.is-detail)'))
    assert.ok(await scope.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await checkButtons(p, name)
    if (engine === 'chromium')
      await p.screenshot({ path: dir + '/' + lang + '-' + width + '-' + name + '.png' })
  }
  const old = id ? '/id/kamus' : '/en/glossary'
  try {
    const redirect = await p.request.get(old, { maxRedirects: 0 })
    assert.equal(redirect.status(), 301)
    assert.equal(
      new URL(redirect.headers().location, p.url().startsWith('http') ? p.url() : site).pathname,
      u.gallery,
    )
    await p.goto(old)
    assert.equal(new URL(p.url()).pathname, u.gallery)
    assert.equal(await p.locator('a[href*="/kamus"],a[href*="/glossary"]').count(), 0)
    const lookup = p.locator('#search')
    const formats = p.locator('#formats')
    assert.deepEqual(
      await formats.locator('button').allTextContents(),
      id ? ['Galeri', 'Kamus'] : ['Gallery', 'Glossary'],
    )
    assert.equal(await p.getAttribute('[data-format=demo]', 'aria-pressed'), 'true')
    assert.equal(await p.locator('.reading-card').count(), 0)
    await shot('gallery')
    await p.keyboard.press('/')
    assert.ok(await lookup.evaluate((el) => document.activeElement === el))
    await lookup.fill(id ? 'judul ikut menempel saat digulir' : 'Pinned Heading')
    await p.waitForFunction(() => document.querySelector('#results a.result')?.dataset.id === 'a02a')
    assert.match(await p.innerText('#total'), id ? /hasil terkait/ : /related result/)
    await lookup.fill('Pinned Section')
    await p.waitForSelector('#suggested a[data-candidate=a01a]:visible')
    await lookup.fill('Column Split')
    await p.waitForSelector('#results a[data-id=c629a]')
    assert.deepEqual(
      await p.locator('#results a.result').evaluateAll((links) => links.map((a) => a.dataset.id)),
      id ? ['l313a', 'c629a'] : ['l313a', 'c629a', 'm669a', 'm683a'],
    )
    assert.equal(await p.locator('#suggested:visible').count(), 0, 'Duplicate of the first card')
    await lookup.fill('3D Extrude')
    await p.waitForSelector('#other-format:visible')
    assert.match(await p.innerText('#empty h3'), id ? /Kamus/ : /glossary/)
    assert.equal(await p.locator('#suggestion:visible').count(), 0)
    await open('#other-format')
    await p.waitForSelector('a.result[data-id=O90]')
    assert.equal(await lookup.inputValue(), '3D Extrude')
    await open('[data-format=demo]')
    await p.waitForSelector('[data-format=demo][aria-pressed=true]')
    await lookup.fill('A08')
    await p.waitForSelector('a.result[data-id=a08a] .card-media img')
    await lookup.fill('A11')
    await p.waitForSelector('#other-format:visible')
    await open('#other-format')
    await p.waitForSelector('a[data-id=A11]')
    assert.equal(await lookup.inputValue(), 'A11')
    assert.equal(await p.getAttribute('[data-format=text]', 'aria-pressed'), 'true')
    for (const [query, expected] of [
      ['A11', 'A11'],
      ['Sticky Sidebar', 'A11'],
      ['Panel samping melekat', 'A11'],
      ['T70', 'T70'],
    ]) {
      await lookup.fill(query)
      assert.equal(await p.locator('a.result').first().getAttribute('data-id'), expected, query)
    }
    await lookup.fill('C21')
    await open('#other-format')
    assert.equal(await lookup.inputValue(), 'C21')
    assert.equal(await p.getAttribute('[data-format=demo]', 'aria-pressed'), 'true')
    await lookup.fill('')
    await lookup.pressSequentially('morph')
    assert.equal(await p.locator('a.result').first().getAttribute('data-id'), 'b01a')
    await lookup.evaluate((el) => {
      el.value = 'sticky'
      el.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: true }))
    })
    assert.equal(await p.locator('a.result').first().getAttribute('data-id'), 'b01a')
    await lookup.dispatchEvent('compositionend')
    assert.equal(await p.locator('a.result').first().getAttribute('data-id'), 'a02a')
    await lookup.press('Escape')
    for (const [query, expected] of [
      ['gambar diam teks jalan', 'a01a'],
      ['play to pause', 'b01a'],
      ['b196', 'b196a'],
    ]) {
      await lookup.fill(query)
      assert.equal(await p.locator('a.result').first().getAttribute('data-id'), expected, query)
    }
    await lookup.fill('C21')
    await waitForSearchRows(p)
    assert.deepEqual(
      await p
        .locator('a.result[data-pattern=C21]')
        .evaluateAll((els) => els.map((el) => el.dataset.id).sort()),
      [...Array.from({ length: 20 }, (_, i) => 'b' + (735 + i) + 'a'), 'c21a', 'c21b', 'c21c'],
    )
    await open('a.result[data-id=c21c]')
    await p.waitForURL('**/c21c')
    await p.waitForSelector('#detail:not([hidden]) #scenario:visible')
    assert.equal(await p.locator('#scenario-choice').count(), 0)
    await open('#back')
    await p.waitForSelector('a.result[data-id=c21c]:focus')
    await lookup.fill(id ? 'kualitas gambar bertahap' : 'preview quality ladder')
    assert.equal(await p.locator('a.result').first().getAttribute('data-id'), 'c21c')
    await lookup.fill('')
    const initialBox = await formats.boundingBox()
    await open('[data-format=text]')
    await p.waitForSelector('.reading-card')
    assert.equal(await p.locator('[data-facet]:visible').count(), 1)
    assert.equal(await p.locator('#features:visible,#animations:visible').count(), 0)
    assert.equal(await p.getByRole('button', { name: id ? 'Topik' : 'Topics', exact: true }).count(), 0)
    assert.equal(await p.isVisible('#categories'), true)
    assert.equal(await p.locator('.result:not(.reading-card)').count(), 0)
    assert.equal(await p.locator('.result').count(), 40)
    assert.equal(parseInt(await p.textContent('#total')), config.readings)
    await shot('guides')
    const endBox = await formats.boundingBox()
    assert.ok(
      Math.abs(initialBox.x - endBox.x) < 1 && Math.abs(initialBox.y - endBox.y) < 1,
      'The track must stay in place',
    )
    const indicator = await formats.evaluate((el) => {
      const s = getComputedStyle(el, '::before')
      return {
        x: new DOMMatrixReadOnly(s.transform).m41,
        width: parseFloat(s.width),
        duration: s.transitionDuration,
      }
    })
    assert.ok(indicator.width > 44 && Math.abs(indicator.x - indicator.width) < 1)
    assert.equal(indicator.duration, '0.24s')
    await p.selectOption('#sort', 'az')
    assert.equal(await p.locator('a.reading-card strong').first().textContent(), firstReading)
    await p.selectOption('#sort', 'rank')
    await open('#pages [rel=next]')
    await p.waitForSelector('[data-page="2"][aria-current]')
    assert.equal(new URL(p.url()).pathname, u.list(demoPages + 2))
    await p.reload()
    await p.waitForSelector('[data-format=text][aria-pressed=true]')
    assert.equal(await p.getAttribute('#pages [aria-current]', 'data-page'), '2')
    const card = p.locator('a.result').first()
    const selected = await card.getAttribute('data-id')
    await card.press('Enter')
    await p.waitForSelector('#viewer.reading:modal #usage:visible')
    await p.keyboard.press('Escape')
    await p.waitForSelector('[data-id="' + selected + '"]:focus')
    assert.equal(await p.getAttribute('#pages [aria-current]', 'data-page'), '2')
    await open('#categories')
    await p.check('[name=letter][value=A]')
    await open('#apply')
    assert.equal(await p.locator('a.result:not([data-id^=A])').count(), 0)
    await lookup.fill('position: sticky')
    await open('a.result[data-id=A11]')
    await p.waitForSelector('#viewer.reading:modal #usage:visible')
    assert.equal(await p.textContent('#pattern-name'), 'Sticky Sidebar')
    assert.equal(await p.textContent('#term-technique'), 'position: sticky')
    assert.equal(
      await p.locator('iframe, video, #tab-code:visible,#save:visible,#expand:visible').count(),
      0,
    )
    assert.equal(await p.getAttribute('#example-lang', 'href'), routes(id ? 'en' : 'id').term('A11'))
    assert.equal(
      await p.textContent('#term-application'),
      id ? 'Filter katalog' : items.find((t) => t.id === 'A11').use_case_en,
    )
    assert.ok(!p.url().includes('sticky'))
    await shot('reading')
    assert.ok(await p.locator('#viewer').evaluate((el) => el.clientHeight < innerHeight * 0.8))
    await p.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (value) => {
            window.copiedTerm = value
          },
        },
      })
    })
    await open('#share')
    await p.waitForFunction(() => window.copiedTerm)
    assert.equal(await p.evaluate(() => window.copiedTerm), new URL(u.term('A11'), p.url()).href)
    await open('#back')
    await p.waitForSelector('[data-id=A11]:focus')
    assert.equal(await lookup.inputValue(), 'position: sticky')
    await p.goForward()
    await p.waitForSelector('#viewer.reading:modal #usage:visible')
    await open('#example-lang')
    await p.waitForFunction((lang) => document.documentElement.lang !== lang, lang)
    await p.waitForSelector('#viewer.reading:modal #usage:visible')
    assert.equal(await p.textContent('#pattern-name'), 'Sticky Sidebar')
    await p.goto(old + '#B196')
    await p.waitForSelector('#usage:visible')
    assert.equal(await p.textContent('#pattern-name'), 'Motion Path')
    assert.match(await p.textContent('#term-code'), /^B196/)
    assert.equal(await p.textContent('#term-technique'), 'GSAP MotionPathPlugin')
    assert.equal(await p.locator('iframe').count(), 0)
    await shot('usage')
    await open('#back')
    await p.waitForSelector('a.result:focus')
    await lookup.fill('morph')
    await open('[data-format=demo]')
    assert.equal(await p.locator('.reading-card').count(), 0)
    await lookup.fill('A11')
    await p.waitForSelector('#empty:visible')
    await open('#clear-search')
    await p.waitForSelector('[data-format=demo][aria-pressed=true]')
    await p.evaluate(() => {
      location.hash = 'A11'
    })
    await p.waitForSelector('#viewer.reading:modal')
    assert.equal(await p.textContent('#pattern-name'), 'Sticky Sidebar')
    await p.evaluate(() => {
      location.hash = 'A08'
    })
    await p.waitForSelector('#viewer:not(.reading) #usage:visible')
    await p.waitForFunction(() => document.querySelector('#term-code').textContent.startsWith('A08'))
    assert.equal(await p.textContent('#pattern-name'), 'Hide on Scroll')
    await p.evaluate(() => {
      location.hash = 'B196'
    })
    await p.waitForFunction(() => document.querySelector('#term-code').textContent.startsWith('B196'))
    assert.equal(await p.textContent('#pattern-name'), 'Motion Path')
    await p.goto(u.list(demoPages + 1))
    await p.waitForSelector('a.reading-card')
    await open('a.reading-card')
    await p.waitForSelector('#viewer.reading:modal')
    assert.equal(await p.isDisabled('[data-step="-1"]'), true)
    await open('[data-step="1"]')
    await p.waitForFunction(() => document.querySelector('#term-code').textContent.startsWith('A13'))
    await open('[data-step="-1"]')
    await p.waitForFunction(() => document.querySelector('#term-code').textContent.startsWith('A11'))
    assert.equal(await p.locator('iframe').count(), 0)
    await open('#back')
    await p.waitForSelector('a.reading-card:focus')
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.locator('[data-format=demo]').press('Enter')
    assert.equal(await p.locator('#features:visible,#animations:visible').count(), 2)
    assert.equal(
      await formats.evaluate((el) => getComputedStyle(el, '::before').transitionDuration),
      '0s',
    )
    await lookup.fill('a01a')
    await p.waitForSelector('a.result[data-id=a01a] .card-media img')
    if (engine === 'chromium') {
      await p.emulateMedia({ forcedColors: 'active' })
      await p.locator('[data-format=text]').press('Space')
      await p.waitForSelector('[data-format=text][aria-pressed=true]')
    }
    assert.deepEqual(errors, [])
    report.push({ lang, width, selected })
    console.log(
      lang,
      width,
      'sliding selector, reduced motion, search, filters, modal, history, translated terms, redirects and separate pagination OK',
    )
  } finally {
    await ctx.close()
  }
}
try {
  for (const lang of ['id', 'en']) {
    coverage(lang)
    await formerPages(lang)
    for (const width of [1440, 390]) await check(lang, width)
    const { ctx, page } = await context(browser, 390, 844, { javaScriptEnabled: false })
    try {
      await page.goto(routes(lang).gallery)
      await page.click('.gallery-heading noscript a')
      const card = page.locator('a.reading-card').first()
      assert.match(await card.innerText(), /Sticky Sidebar/)
      assert.ok(
        (await card.innerText()).includes(
          items.find((item) => item.id === 'A11')[lang === 'id' ? 'use_case' : 'use_case_en'],
        ),
      )
      await page.click('#pages [rel=next]')
      await page.waitForSelector('#pages [aria-current][data-page="2"]')
      await page.click('.gallery-heading noscript a')
      await page.waitForSelector('.card-media img')
      await page.goto(routes(lang).detail('a01a'))
      assert.match(await page.locator('#detail').innerText(), /ScrollTrigger pin/)
    } finally {
      await ctx.close()
    }
  }
} finally {
  await browser.close()
  writeFileSync(dir + '/checks.json', JSON.stringify(report, null, 2))
}
