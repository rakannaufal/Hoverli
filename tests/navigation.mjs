import assert from 'node:assert/strict'
import { proEnabled } from '../src/lib/features.mjs'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { launch, context, bookmarkSession } from './browser.mjs'
import { unzipSync } from 'fflate'
import { PAGE_SIZE, routes } from '../src/lib/shared.ts'

const config = JSON.parse(readFileSync('.generated/config.json'))
const demoCount = JSON.parse(readFileSync('.generated/examples.json')).filter(
  (entry) => entry.detail.locale === 'id',
).length
const lastPage = Math.ceil(demoCount / PAGE_SIZE)
const firstGlossary = routes('en').list(lastPage + 1)
const browser = await launch()
try {
  const { page: p, errors, ctx } = await context(browser)
  p.setDefaultTimeout(9000)
  const clip = () => p.evaluate(() => window.lastCopy)
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.lastCopy = text
        },
      },
      configurable: true,
    })
  })
  const download = async (selector) => {
    const pending = p.waitForEvent('download')
    await p.click(selector)
    const file = await pending
    return readFileSync(await file.path())
  }
  await p.goto('/id')
  assert.ok(
    await p.locator('.mast-login').evaluate((link) => {
      const style = getComputedStyle(link)
      return (
        style.color === 'rgb(255, 255, 255)' &&
        style.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
        !link.getAnimations().some((effect) => effect.transitionProperty === 'color')
      )
    }),
    'The sign-in link must start with its final contrast on a cold page load',
  )
  const logo = p.locator('.mast > .brand')
  assert.equal(await logo.getAttribute('href'), '/id')
  await logo.hover()
  await p.mouse.down()
  assert.equal(await logo.evaluate((el) => getComputedStyle(el).filter), 'none')
  // Keep the current document alive long enough to inspect click feedback.
  await logo.evaluate((el) =>
    el.addEventListener('click', (event) => event.preventDefault(), { once: true }),
  )
  await p.mouse.up()
  assert.equal(await logo.evaluate((el) => el.getAnimations({ subtree: true }).length), 0)
  await p.click('.hero [data-gallery]')
  await p.waitForURL('**/id/galeri')
  assert.equal(await p.locator('.hero').count(), 0)
  if (proEnabled) {
    await p.locator('#identify').press('Enter')
    await p.waitForSelector('#finder-title:focus')
  } else assert.equal(await p.locator('button#identify').count(), 0)
  assert.equal(await p.locator('.mast [data-gallery][aria-current=page]').count(), 2)
  await p.click('.main-nav [data-gallery]')
  assert.equal(await p.isVisible('#finder'), false)
  assert.equal(await p.locator('.mast [data-gallery][aria-current=page]').count(), 2)
  await p.click('[data-focus-search]')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'search')
  const first = p.locator('[data-id=a01a]')
  for (const result of [first, first, p.locator('a.result').nth(1)]) {
    await result.press('Enter')
    await p.waitForFunction(() => document.activeElement.id === 'pattern-name')
    assert.equal(new URL(p.url()).pathname, '/id/contoh/' + (await result.getAttribute('data-id')))
    await p.click('#back')
    await p.waitForSelector('a.result:focus')
  }
  await first.click()
  await p.waitForURL('**/id/contoh/a01a')
  await p.waitForSelector('#detail:visible')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'pattern-name')
  assert.equal(await p.locator('#scenario-choice').count(), 0)
  await p.keyboard.press('Escape')
  await p.waitForSelector('a.result[data-id=a01a]:focus')
  await p.locator('a.result[data-id=a01b]').press('Enter')
  await p.waitForURL('**/id/contoh/a01b')
  await p.waitForSelector('#detail:not([hidden]) #scenario:visible')
  assert.equal(await p.textContent('#scenario'), 'Peta perjalanan')
  await p.keyboard.press('Escape')
  await p.waitForSelector('a.result[data-id=a01b]:focus')
  await p.click('.mast .brand')
  assert.equal(await p.locator('.mast .categories, .mast [data-category-link]').count(), 0)
  const directory = p.locator('.directory')
  assert.equal(await directory.locator('a').count(), 21)
  assert.equal(await directory.locator('.directory-intro a').getAttribute('href'), '/id/galeri#v8')
  const menu = directory.locator('li a[href^="/id/kategori/"]')
  assert.equal(await menu.count(), 20)
  assert.equal(new Set(await menu.evaluateAll((links) => links.map((a) => a.href))).size, 20)
  await menu.first().click()
  await p.waitForURL('**/id/kategori/gulir')
  await p.waitForSelector('#chips button')
  assert.equal(await p.locator('.hero').count(), 0)
  assert.equal(await p.locator('a.result:not([data-pattern^=A])').count(), 0)
  await p.click('#chips button')
  await p.waitForSelector('#chips button', { state: 'detached' })
  await p.waitForFunction(() => document.querySelectorAll('a.result').length === 40)
  assert.equal(await p.title(), 'Galeri pola | Hoverli')
  assert.equal(await p.getAttribute('[data-lang]', 'href'), '/en/gallery')
  await p.click('#categories')
  await p.check('input[value=A]')
  await p.check('input[value=B]')
  await p.click('#apply')
  await p.waitForFunction(() => document.querySelectorAll('#chips button').length === 2)
  assert.equal(await p.locator('.result:not([data-pattern^=A]):not([data-pattern^=B])').count(), 0)
  await p.click('#filters')
  await p.check('input[value=gsap]')
  await p.click('#apply')
  await p.click('a.result[data-id=a01a][href*="impl=gsap"]')
  await p.waitForFunction(() => document.querySelector('#implementation').value === 'gsap')
  assert.ok((await p.getAttribute('[data-id=b01a]', 'href')).includes('impl=gsap'))
  await bookmarkSession(p)
  await p.click('#save')
  await p.waitForSelector('#save[aria-pressed=true]')
  await p.click('#back')
  await p.waitForSelector('a.result:focus')
  await p.click('#filters')
  await p.click('#reset')
  await p.check('[data-saved] input')
  await p.click('#apply')
  await p.waitForFunction(() => document.querySelectorAll('a.result').length === 1)
  assert.equal(await p.getAttribute('a.result', 'data-id'), 'a01a')
  await p.click('a.result')
  await p.click('#save')
  await p.waitForSelector('#empty:visible')
  await p.click('#clear-search')
  await p.waitForSelector('a.result')
  assert.equal(await p.isVisible('#viewer'), false)
  assert.equal(await p.getAttribute('#pages [rel=prev]', 'href'), null)
  await p.locator('#pages [rel=next]').press('Enter')
  await p.waitForURL('**/id/halaman/2')
  assert.equal(await p.getAttribute('#pages [aria-current]', 'aria-label'), 'Halaman 2')
  await p.click('#pages [rel=prev] svg')
  await p.waitForURL('**/id/galeri')
  await p.click('#pages [data-page="' + lastPage + '"]')
  await p.waitForURL('**/id/halaman/' + lastPage)
  await p.waitForSelector('a.result[data-version]')
  assert.equal(await p.locator('a.reading-card').count(), 0)
  assert.equal(await p.getAttribute('#pages [rel=next]', 'href'), null)
  await p.click('#pages [data-page="1"]')
  await p.click('#pages [data-page="2"]')
  await p.waitForURL('**/id/halaman/2')
  assert.equal(await p.getAttribute('[data-lang]', 'href'), '/en/page/2')
  await p.click('.result')
  assert.match(p.url(), /\/id\/contoh\//)
  let release
  const pendingIndex = new Promise((resolve) => {
    release = resolve
  })
  await p.route(
    '**/library/index-*.json',
    async (route) => {
      await pendingIndex
      await route.continue()
    },
    { times: 1 },
  )
  await p.goto('/id/galeri')
  await p.click('#pages [rel=next]')
  await p.waitForSelector('#results[aria-busy=true]')
  await p.fill('#search', 'd14a')
  release()
  await p.waitForSelector('a.result[data-id=d14a]')
  assert.equal(await p.isVisible('#viewer'), false)
  assert.equal(await p.evaluate(() => document.activeElement.id), 'search')
  assert.equal(await p.isVisible('#pages'), false)
  assert.equal(new URL(p.url()).pathname, '/id/galeri')
  console.log(
    'Hero, navigation, categories, OR filters, variant links, saved-only filter and page URLs OK',
  )
  await p.goto('/id/contoh/b01a?tab=code&impl=gsap')
  await p.waitForSelector('#zip:visible')
  await p.selectOption('#source-file', 'main.js')
  await p.click('#copy')
  assert.ok((await clip()).includes('gsap'))
  assert.ok(await p.isVisible('#copy [data-icon=check]'))
  assert.equal(await p.locator('#copy svg').count(), 1)
  const zip = unzipSync(await download('#zip'))
  assert.equal(Buffer.from(zip['main.js']).toString(), await clip())
  await p.check('#wrap')
  assert.equal(await p.locator('pre').evaluate((el) => getComputedStyle(el).whiteSpace), 'pre-wrap')
  await p.click('#share')
  assert.equal(await clip(), p.url())
  assert.ok(await p.isVisible('#share [data-icon=check]'))
  assert.equal(await p.locator('#share svg').count(), 1)
  await p.click('#tab-usage')
  assert.equal(await p.locator('#related a').count(), 4)
  await p.click('#correction-link')
  await p.waitForURL('**/id/tentang?example=b01a&impl=gsap#correction')
  await p.waitForSelector('#correction[open] #report:visible')
  assert.equal(await p.inputValue('#subject'), 'b01a')
  assert.equal(await p.inputValue('#tech'), 'gsap')
  await p.fill('#note', '    ')
  await p.click('#report button')
  assert.equal(await p.locator('#note').evaluate((el) => el.checkValidity()), false)
  await p.fill('#note', 'Test a path on a small screen.')
  const report = (await download('#report button')).toString()
  assert.ok(report.includes('b01a?impl=gsap') && report.includes('Test a path on a small screen.'))
  await p.click('.language summary')
  await p.click('[data-lang]')
  await p.waitForURL('**/en/about?example=b01a&impl=gsap#correction')
  await p.waitForFunction(() => document.querySelector('#subject').value === 'b01a')
  console.log('Successful file copy matches ZIP, wrap, share, comparison and local correction note OK')
  await p.goto('/id/galeri')
  await p.click('#filters')
  await p.check('input[value=explain]')
  await p.click('[data-cancel]')
  await p.click('#filters')
  assert.equal(await p.isChecked('input[value=explain]'), false)
  await p.check('input[value=explain]')
  await p.click('#apply')
  await p.waitForSelector('#chips button')
  await p.click('#chips button')
  await p.waitForSelector('#chips button', { state: 'detached' })
  await p.goto('/id/contoh/b01a?impl=gsap')
  await p.waitForSelector('#frame iframe:visible')
  const originalFrame = p.frames()[1]
  await p.click('#expand')
  await p.waitForSelector('#wide:popover-open iframe')
  await originalFrame.locator('#toggle').click()
  await p.click('[data-close-wide]')
  await p.waitForFunction(
    () => document.activeElement.id === 'expand' && document.querySelector('iframe'),
  )
  assert.equal(p.frames()[1], originalFrame)
  assert.match(await originalFrame.locator('#toggle').textContent(), /Jeda/)
  await p.click('[data-usage]')
  await p.waitForSelector('#usage:visible')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'tab-usage')
  await p.click('#related a[href="/id/contoh/b196a"]')
  await p.waitForURL('**/id/contoh/b196a')
  await p.click('#tab-usage')
  await p.waitForSelector('#term-technique:visible')
  assert.match(await p.textContent('#term-code'), /^B196/)
  assert.match(await p.textContent('#term-technique'), /MotionPathPlugin/)
  await p.click('.language summary')
  await p.click('[data-lang]')
  await p.waitForURL('**/en/examples/b196a?tab=usage')
  await p.waitForSelector('#term-technique:visible')
  assert.match(await p.textContent('#term-code'), /^B196/)
  console.log('Cancelled filter draft, goal filter, expanded player continuity and translated usage OK')
  await p.route('**/guide/en-*.json', (r) => r.fulfill({ status: 503 }), { times: 1 })
  await p.goto('/en/glossary')
  await p.waitForURL('**/en/gallery')
  await p.click('[data-format=text]')
  await p.click('#query-status button')
  await p.waitForSelector('a.reading-card')
  assert.equal(parseInt(await p.textContent('#total')), config.readings)
  await p.click('[data-format=demo]')
  await p.waitForSelector('[data-format=demo][aria-pressed=true]')
  await p.waitForSelector('#results:not([aria-busy]) a.result[data-id=a01a] .card-media img')
  assert.equal(parseInt(await p.textContent('#total')), demoCount)
  await p.click('#categories')
  await p.check('[name=letter][value=T]')
  await p.click('#apply')
  assert.equal(await p.locator('a.result:not([data-id^=t])').count(), 0)
  await p.click('#chips button')
  await p.click('#pages [rel=next]')
  await p.waitForSelector('#pages [data-page="2"][aria-current]')
  await p.click('#pages [rel=prev]')
  await p.fill('#search', 'zzzzz1212')
  await p.waitForSelector('#empty:visible')
  assert.equal(await p.locator('a.result').count(), 0)
  await p.click('#clear-search')
  if (proEnabled) {
    await p.locator('.footer a[href="/en/pro"]').click()
    await p.waitForSelector('#sample')
    await p.click('.pro a[href="#sample"]')
    assert.equal(JSON.parse((await download('#sample a[download]')).toString()).items.length, 3)
    await p.click('#sample li a')
    await p.waitForURL(/\/en\/examples\/a01b/)
    await p.click('.main-nav a[href="/en/pro"]')
    await p.click('[data-return]')
    await p.waitForURL(/\/en\/examples\/a01b/)
  } else {
    await p.locator('.footer a[href="/en/support"]').click()
    await p.waitForSelector('#copy-gallery')
  }
  // Let the browser finish scrolling past the cross-origin player before dispatching the click.
  const topLink = p.locator('.footer a[href="#top"]')
  await topLink.scrollIntoViewIfNeeded()
  assert.ok(
    await topLink.evaluate((link) => {
      const { left, top, width, height } = link.getBoundingClientRect()
      return document.elementFromPoint(left + width / 2, top + height / 2) === link
    }),
  )
  await topLink.click()
  await p.waitForFunction(() => window.scrollY === 0)
  await p.click('.footer a[href="/en/gallery"]')
  await p.waitForSelector('#search:visible')
  console.log(
    'Gallery formats, pagination, empty state and footer links OK',
  )
  await p.route(
    '**/api/auth/status',
    (route) => route.fulfill({ status: 503, json: { error: 'offline' } }),
    { times: 1 },
  )
  await ctx.clearCookies({ name: 'guide_active' })
  await p.goto('/en/account')
  await p.waitForSelector('#recover:visible')
  await p.click('#recover')
  await p.waitForSelector('#login:visible, #offline:visible')
  await p.click('#gallery-return')
  await p.waitForSelector('#search:visible')
  await p.fill('#search', 'morph')
  await p.click('a.result[data-id=b01a]')
  await p.waitForFunction(() => document.querySelector('#pattern-name').textContent === 'SVG Path Morph')
  await p.click('#tab-code')
  await p.waitForSelector('#zip:visible')
  assert.ok((await download('#zip')).length > 500)
  await p.route(
    '**/id/contoh/b01a?tab=code',
    (route) => route.fulfill({ status: 503, body: 'Unavailable' }),
    { times: 1 },
  )
  await p.click('#example-lang')
  await p.waitForSelector('#feedback button')
  assert.equal(await p.getAttribute('html', 'lang'), 'en')
  await p.click('#feedback button')
  await p.waitForFunction(() => document.documentElement.lang === 'id')
  await p.waitForSelector('#zip:visible')
  await p.goto('/id/galeri')
  await p.fill('#search', 'morph')
  await p.route(
    '**/library/id/b01a/*.json',
    async (route) => {
      const body = JSON.parse(readFileSync('public' + new URL(route.request().url()).pathname))
      body.title = 'Incorrect revision'
      await route.fulfill({ json: body })
    },
    { times: 1 },
  )
  await p.click('[data-id=b01a]')
  await p.waitForSelector('#retry:visible')
  assert.equal(await p.isVisible('#detail'), false)
  assert.equal(await p.textContent('#pending-title'), 'SVG Path Morph · Ikon putar dan jeda')
  assert.equal(await p.getAttribute('[data-lang]', 'href'), '/en/examples/b01a')
  assert.equal(await p.getAttribute('a.result[aria-current=true]', 'data-id'), 'b01a')
  assert.equal(await p.isVisible('#tab-code'), false)
  await p.click('#retry')
  await p.waitForSelector('#detail:visible')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'pattern-name')
  assert.equal(await p.textContent('#scenario'), 'Ikon putar dan jeda')
  await p.waitForSelector('#stage[data-state=ready]')
  const frame = p.frameLocator('#frame iframe')
  await frame.locator('#toggle').focus()
  await p.keyboard.press('Tab')
  await p.waitForFunction(() => document.activeElement.id === 'still')
  await p.click('#still')
  await p.waitForSelector('#stages:visible')
  assert.equal(await p.locator('iframe').count(), 0)
  await p.click('#still')
  await p.selectOption('#implementation', 'gsap')
  if ((await p.getAttribute('#save', 'aria-pressed')) === 'false') await p.click('#save')
  if (proEnabled) {
    await p.locator('#add-board').scrollIntoViewIfNeeded()
    assert.equal(await p.getAttribute('#add-board', 'href'), '/id/akun?add=b01a&impl=gsap')
    await p.click('#add-board')
    await p.waitForURL('**/id/akun?add=b01a&impl=gsap')
    await p.waitForSelector('#return-choice:visible')
    assert.match(await p.innerText('#return-choice'), /GSAP/)
    await p.click('#gallery-return')
    await p.waitForURL('**/id/contoh/b01a?impl=gsap')
    await p.waitForFunction(() => document.querySelector('#implementation').value === 'gsap')
    await p.click('.main-nav a[href="/id/pro"]')
    await p.click('.pro a[href="/id/akun#subscription"]')
    await p.waitForURL('**/id/akun#subscription')
  } else {
    assert.equal(await p.locator('#add-board').count(), 0)
    await p.goto('/id/akun#subscription')
    assert.equal(await p.locator('#subscription').count(), 0)
  }
  await p.waitForSelector('#login:visible, #offline:visible')
  console.log('Account recovery, GSAP selection and subscription visibility OK')
  assert.deepEqual(errors, [])
  await ctx.close()
  console.log(
    'Public access, failed language switch, stale detail and frame keyboard exit OK',
  )
  const {
    page: m,
    ctx: mobile,
    errors: mobileErrors,
  } = await context(browser, 320, 700, { hasTouch: true })
  await m.emulateMedia({ reducedMotion: 'no-preference' })
  await m.addInitScript(() => {
    window.entrance = false
    document.addEventListener('animationstart', (event) => {
      if (event.target.matches('main')) window.entrance = true
    })
    window.addEventListener('click', (event) => {
      const toggle = event.target.closest('.mobile-nav summary')
      if (!toggle) return
      window.menuPress = {
        animated: toggle.getAnimations({ subtree: true }).length > 0,
        width: toggle.getBoundingClientRect().width,
      }
    })
  })
  await m.goto('/en')
  await m.tap('.mobile-nav summary')
  assert.deepEqual(await m.evaluate(() => window.menuPress), { animated: true, width: 44 })
  if (proEnabled)
    await m.route('**/library/index-*.json', (r) => r.fulfill({ status: 503 }), { times: 1 })
  await m.tap('.mobile-nav [data-gallery]')
  await m.waitForURL('**/en/gallery')
  await m.waitForFunction(() => window.entrance)
  if (proEnabled) {
    await m.tap('#identify')
    await m.waitForSelector('#finder button:focus')
    await m.getByRole('button', { name: 'Try again', exact: true }).tap()
    await m.waitForSelector('#finder-title:focus')
    await m.tap('.mobile-nav summary')
    await m.tap('.mobile-nav [data-gallery]')
    await m.waitForSelector('#finder', { state: 'hidden' })
  } else assert.equal(await m.locator('button#identify').count(), 0)
  await m.tap('.mobile-nav summary')
  await m.tap('.mobile-nav a[data-focus-search]')
  await m.waitForFunction(() => document.activeElement.id === 'search')
  assert.equal(await m.evaluate(() => document.activeElement.id), 'search')
  await m.tap('a.result')
  await m.waitForSelector('#viewer:visible')
  assert.equal(await m.isDisabled('[data-step="-1"]'), true)
  await m.tap('[data-step="1"]')
  await m.waitForFunction(
    () => document.querySelector('#pattern-name').textContent === 'Parallax Scrolling',
  )
  assert.match(m.url(), /\/en\/examples\/a05a$/)
  await m.tap('[data-step="-1"]')
  await m.waitForFunction(() => document.querySelector('#pattern-name').textContent === 'Pinned Section')
  await m.tap('#back')
  await m.waitForSelector('#search:visible')
  await m.goto('/en/examples/j01a')
  await m.tap('#back')
  await m.waitForURL('**/en/categories/forms')
  await m.tap('.mobile-nav summary')
  await m.tap('.mobile-nav a[href="/en/about"]')
  await m.waitForURL('**/en/about')
  await m.emulateMedia({ reducedMotion: 'reduce' })
  await m.tap('.mobile-nav summary')
  assert.deepEqual(await m.evaluate(() => window.menuPress), { animated: false, width: 44 })
  await m.tap('.mobile-nav a[href="/en/docs"]')
  await m.waitForURL('**/en/docs')
  assert.equal(await m.evaluate(() => window.entrance), false)
  assert.deepEqual(mobileErrors, [])
  await mobile.close()
  console.log('Mobile menu, direct category return and previous/next controls OK')
  const checks = []
  for (const [width, height, paths] of [
    [
      344,
      469,
      [
        '/id',
        '/id/galeri#search',
        '/id/kategori/gsap',
        '/id/contoh/b01a?tab=usage',
        proEnabled ? '/id/pro' : '/id/dukung',
        '/en/docs#share',
      ],
    ],
    [
      1440,
      778,
      [
        '/id/galeri#search',
        '/id/kategori/gsap',
        '/id',
        firstGlossary,
        '/en/docs#share',
        '/id/docs#code',
        '/en/faq',
      ],
    ],
  ]) {
    const { page, errors, ctx } = await context(browser, width, height, { hasTouch: width < 900 })
    page.setDefaultTimeout(12000)
    for (const path of paths) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      if (path === firstGlossary) await page.waitForSelector('a.reading-card')
      if (path.endsWith('#search'))
        await page.waitForFunction(() => document.activeElement.id === 'search')
      const snapshot = async () =>
        page.evaluate(() => {
          const mast = document.querySelector('.mast'),
            nav = mast.getBoundingClientRect()
          const brand = mast.querySelector('.brand').getBoundingClientRect()
          const target = location.hash && document.getElementById(location.hash.slice(1))
          return {
            x: nav.x,
            y: nav.y,
            width: nav.width,
            height: nav.height,
            scroll: scrollY,
            sticky: getComputedStyle(mast).position,
            brand: mast.contains(document.elementFromPoint(brand.x + 5, brand.y + 10)),
            anchor: target ? target.getBoundingClientRect().top : null,
          }
        })
      const before = await snapshot()
      if (before.anchor !== null)
        assert.ok(
          before.anchor >= before.height - 1 && before.anchor < height,
          JSON.stringify({ path, before }),
        )
      await page.evaluate(() => window.scrollTo(0, 400))
      await page.waitForFunction(() => window.scrollY > 0)
      const after = await snapshot()
      for (const state of [before, after]) {
        assert.equal(state.sticky, 'sticky', path)
        assert.equal(state.y, 0, path)
        assert.equal(state.x, 0, path)
        assert.equal(state.width, width, path)
        assert.ok(state.brand, path)
      }
      assert.equal(before.height, after.height)
      const menu = page.locator(width < 900 ? '.mobile-nav summary' : '.language summary')
      await menu.press('Enter')
      assert.ok(await menu.evaluate((el) => el.parentElement.open))
      await page.keyboard.press('Escape')
      assert.ok(await menu.evaluate((el) => !el.parentElement.open && document.activeElement === el))
      checks.push({ width, height, path, before, after })
    }
    assert.deepEqual(errors, [])
    await ctx.close()
  }
  mkdirSync('test-results', { recursive: true })
  writeFileSync(
    'test-results/navbar-' + browser.browserType().name() + '.json',
    JSON.stringify(checks, null, 2) + '\n',
  )
  console.log(checks.length, 'pinned headers, anchor clearance and menu keyboard interactions OK')
} finally {
  await browser.close()
}
