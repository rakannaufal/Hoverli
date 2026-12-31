import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { centerResult, context, launch, bookmarkSession } from './browser.mjs'
import { PAGE_SIZE, routes } from '../src/lib/shared.ts'
const config = JSON.parse(readFileSync('.generated/config.json'))
import { unpackIndex } from '../src/lib/search-index.mjs'
import { readIndex } from '../scripts/read-index.mjs'
const ordered = unpackIndex(readIndex(config.indexFiles.en), 'en').sort((a, b) =>
  a.letter.localeCompare(b.letter),
)
const morphPage = 1 + Math.floor(ordered.findIndex((row) => row.id === 'b01a') / PAGE_SIZE)
const browser = await launch()
try {
  const { page: p, ctx, errors } = await context(browser)
  p.setDefaultTimeout(9000)
  await p.goto('/id')
  await p.keyboard.press('/')
  await p.waitForFunction(() => document.activeElement.id === 'search')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'search')
  await p.fill('#search', 'pinned section')
  // The seven pinned-window interactions have different scroll timelines.
  const windows = Array.from({ length: 7 }, (_, index) => 'a' + (657 + index) + 'a')
  const pinned = ['a01a', 'a01b', 'a21a', 'a603a', ...windows, 't01a']
  await p.waitForFunction((n) => document.querySelectorAll('a.result').length === n, pinned.length)
  assert.deepEqual(
    await p.locator('a.result').evaluateAll((rows) => rows.map((row) => row.dataset.id)),
    pinned,
  )
  await p.fill('#search', '')
  await p.waitForFunction(() => document.querySelectorAll('a.result').length === 40)
  const closeCard = async () => {
    await p.click('#back')
    await p.waitForSelector('a.result:focus')
  }
  await p.click('a.result[data-id=a01a]')
  await p.click('#tab-code')
  await p.waitForSelector('#zip:visible')
  await closeCard()
  await p.route('**/library/id/b01a/*.json', async (route) => {
    const body = readFileSync('public' + new URL(route.request().url()).pathname)
    await new Promise((resolve) => setTimeout(resolve, 410))
    await route.fulfill({ body, contentType: 'application/json' }).catch(() => {})
  })
  await p.fill('#search', 'morph')
  await p.click('[data-id=b01a]')
  await closeCard()
  await p.fill('#search', '')
  await p.click('[data-id=a05a]')
  await closeCard()
  // The media category is now past the initial forty results.
  await p.fill('#search', 'e01a')
  await p.click('[data-id=e01a]')
  await p.click('#tab-code')
  await p.waitForSelector('#zip:visible')
  await p.waitForTimeout(520)
  assert.match(p.url(), /e01a\?tab=code$/)
  assert.match(await p.textContent('#pattern-name'), /Before/)
  assert.match(await p.getAttribute('#zip', 'href'), /\/e01a\/.*e01a.zip/)
  assert.match(await p.textContent('#source'), /Before/)
  await p.unrouteAll()
  await p.click('#tab-code')
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('Enter')
  await p.waitForSelector('#usage:visible')
  assert.equal(await p.getAttribute('#tab-usage', 'aria-selected'), 'true')
  await closeCard()
  await p.fill('#search', 'zzzzzz1234567')
  await p.waitForSelector('#empty:visible')
  assert.equal(await p.isVisible('#zip'), false)
  assert.equal(await p.isVisible('#viewer'), false)
  assert.equal(await p.locator('#frame iframe').count(), 0)
  assert.equal(await p.isVisible('#pending-title'), false)
  assert.equal(await p.locator('a.result[aria-current]').count(), 0)
  await p.click('#clear-search')
  await p.click('a.result[data-id=a01a]')
  await p.click('#tab-usage')
  await p.waitForSelector('#usage:visible')
  await p.click('#tab-preview')
  await p.waitForSelector('#stage[data-state=ready]')
  await closeCard()
  // Reopening a pending demo from another search must never show stale content.
  const pendingDemo = '**/library/id/b01a/*.json'
  let resume
  const pending = new Promise((resolve) => {
    resume = resolve
  })
  await p.route(pendingDemo, async (route) => {
    await pending
    await route.continue().catch(() => {}) // The first request may have been aborted.
  })
  try {
    const started = p.waitForRequest(pendingDemo)
    await p.fill('#search', 'morph')
    await p.click('a.result[data-id=b01a]')
    await started
    await p.waitForSelector('#frame iframe', { state: 'detached' })
    assert.equal(await p.textContent('#pending-title'), 'SVG Path Morph · Ikon putar dan jeda')
    assert.equal(await p.getAttribute('#viewer', 'aria-labelledby'), 'pending')
    assert.equal(await p.getAttribute('a.result[aria-current=true]', 'data-id'), 'b01a')
    assert.equal(await p.evaluate(() => document.activeElement.id), 'pending')
    assert.equal(await p.getAttribute('[data-lang]', 'href'), '/en/examples/b01a')
    for (const selector of ['#save', '#share', '#expand', '#tab-code', '#zip'])
      assert.equal(await p.isVisible(selector), false)
    await closeCard()
    await p.fill('#search', 'play to pause')
    await p.waitForFunction(() => document.querySelectorAll('a.result').length === 1)
    assert.equal(await p.isVisible('#detail'), false)
    assert.equal(await p.getAttribute('a.result[data-id=b01a]', 'href'), '/id/contoh/b01a')
    await p.click('a.result[data-id=b01a]')
  } finally {
    resume()
  }
  await p.waitForFunction(() => document.querySelector('#pattern-name').textContent === 'SVG Path Morph')
  assert.equal(await p.getAttribute('#viewer', 'aria-labelledby'), 'pattern-name scenario')
  await p.unroute(pendingDemo)
  await p.waitForSelector('#stage[data-state=ready]')
  // A failed language check can finish before the detail request. Keep its retry and focus.
  await p.goto(routes('id').list(morphPage))
  const language = '**/en/examples/b01a'
  let release
  const hold = new Promise((resolve) => {
    release = resolve
  })
  await p.route(language, (route) => route.fulfill({ status: 503 }))
  await p.route(pendingDemo, async (route) => {
    await hold
    await route.continue()
  })
  try {
    const started = p.waitForRequest(pendingDemo)
    await p.locator('a.result[data-id=b01a]').press('Enter')
    await started
    await p.click('#example-lang')
    await p.waitForSelector('#pending-feedback button:focus')
    assert.ok(await p.isVisible('#pending-title'))
  } finally {
    release()
  }
  await p.waitForSelector('#detail:visible')
  assert.equal(await p.textContent('#pattern-name'), 'SVG Path Morph')
  assert.ok(await p.isVisible('#pending-feedback button:focus'))
  await p.unroute(language)
  await p.unroute(pendingDemo)
  await p.keyboard.press('Enter')
  await p.waitForFunction(() => document.documentElement.lang === 'en')
  await p.waitForSelector('#pattern-name:visible')
  assert.equal(await p.textContent('#scenario'), 'Play and pause icon')
  console.log('Language retry keeps focus through the metadata response and opens the chosen example')
  await p.goto('/id/contoh/b105a')
  await p.waitForSelector('#stage[data-state=playing]')
  await p.click('#replay')
  await p.waitForSelector('#stage[data-state=playing]')
  assert.equal(await p.locator('iframe').count(), 1)
  await p.click('#stop')
  console.log('Rapid choices, tab keyboard, no matches, stale responses and playback teardown OK')
  await p.goto('/id/contoh/b01a')
  await p.route(
    '**/source.json',
    async (route) => {
      const response = await route.fetch()
      const data = await response.json()
      data.files['index.html'] = '<p>Modified</p>'
      await route.fulfill({ response, json: data })
    },
    { times: 1 },
  )
  await p.click('#tab-code')
  await p.waitForSelector('#reload-code')
  assert.equal(await p.isVisible('#zip'), false)
  assert.equal(await p.isDisabled('#copy'), true)
  await p.click('#reload-code')
  await p.waitForSelector('#zip:visible')
  // A pending response must stay retired even when the same file becomes active again.
  await p.evaluate(() => {
    window.writes = []
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: () => new Promise((resolve, reject) => window.writes.push({ resolve, reject })),
      },
    })
  })
  await p.click('#copy')
  assert.equal(await p.locator('#copy [data-icon=check]').count(), 0)
  await p.selectOption('#source-file', 'styles.css')
  assert.equal(await p.getAttribute('#copy', 'aria-label'), 'Salin styles.css')
  await p.selectOption('#source-file', 'index.html')
  await p.evaluate(() => window.writes[0].resolve())
  assert.equal(await p.locator('#copy [data-icon=check]').count(), 0)
  assert.equal(await p.innerText('#file-note'), '')
  await p.click('#copy')
  await p.click('#copy')
  await p.evaluate(() => {
    window.writes[2].resolve()
    window.writes[1].reject(new Error('late denial'))
  })
  await p.waitForSelector('#copy [data-icon=check]')
  assert.ok(await p.locator('#manual-copy').isHidden())
  await p.selectOption('#source-file', 'styles.css')
  assert.ok(await p.isVisible('#copy [data-icon=copy]'))
  await p.selectOption('#source-file', 'index.html')
  await p.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('denied')) },
      configurable: true,
    }),
  )
  await p.click('#copy')
  await p.waitForSelector('#manual-copy:visible')
  assert.equal(await p.locator('#copy [data-icon=check]').count(), 0)
  assert.equal(await p.locator('#copy [data-icon=copy]').count(), 1)
  assert.equal(
    await p.locator('#manual-copy').evaluate((el) => el.value.slice(el.selectionStart, el.selectionEnd)),
    await p.textContent('#source'),
  )
  await p.click('#share')
  await p.waitForSelector('#feedback input')
  assert.equal(await p.locator('#share [data-icon=check]').count(), 0)
  assert.equal(await p.locator('#share [data-icon=link]').count(), 1)
  assert.match(await p.inputValue('#feedback input'), /\/id\/contoh\/b01a\?tab=code$/)
  await ctx.setOffline(true)
  await p.waitForFunction(() => document.querySelector('#feedback').textContent.includes('terputus'))
  assert.ok((await p.textContent('#source')).length > 100)
  await ctx.setOffline(false)
  await p.waitForFunction(() => document.querySelector('#feedback').textContent === '')
  await p.route(
    '**/b01a/*/index.html*',
    (route) => route.fulfill({ status: 503, body: 'Unavailable', contentType: 'text/html' }),
    { times: 1 },
  )
  await p.click('#tab-preview')
  await p.waitForSelector('#demo-error:visible', { timeout: 11000 })
  await p.waitForSelector('#stages:visible')
  await p.click('#load-demo')
  await p.waitForSelector('#stage[data-state=ready]')
  await p.click('#tab-usage')
  await p.waitForSelector('#usage:visible')
  await p.click('#tab-code')
  await p.waitForSelector('#zip:visible')
  await p.click('#tab-preview')
  await p.waitForSelector('#stage[data-state=ready]')
  await p.click('#tab-usage')
  assert.equal(await p.locator('iframe').count(), 0)
  console.log('Invalid revision, manual copy, offline, failed sandbox, code recovery and retry OK')
  await p.goto('/en/gallery')
  await p.route('**/library/index-*.json', (route) => route.abort('failed'), { times: 1 })
  await p.fill('#search', 'svg')
  await p.waitForSelector('#query-status button')
  assert.equal(await p.locator('.result').count(), 40)
  await p.click('#query-status button')
  await p.waitForFunction(
    () => document.querySelector('a.result strong').textContent === 'SVG Path Morph',
  )
  await p.fill('#search', '')
  await p.click('#pages [data-page="2"]')
  await p.waitForSelector('#pages [data-page="2"][aria-current]')
  assert.equal(await p.locator('.result').count(), 40)
  await p.evaluate(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('denied')
      },
      configurable: true,
    }),
  )
  await p.click('a.result')
  await p.waitForSelector('#save:visible')
  await bookmarkSession(p)
  await p.click('#save')
  await p.waitForFunction(() => document.querySelector('#feedback').textContent.includes('blocked'))
  assert.deepEqual(errors, [])
  await ctx.close()
  const { page: q, ctx: nojs } = await context(browser, 390, 844, { javaScriptEnabled: false })
  await q.goto('/id/galeri')
  assert.equal(await q.locator('a.result').count(), 40)
  await q.click('[data-id=a01a]')
  assert.ok(await q.isVisible('#poster'))
  assert.ok(await q.isVisible('noscript a[download]'))
  assert.equal(await q.locator('noscript a[download]').count(), 2)
  assert.equal(await q.isVisible('#load-demo'), false)
  assert.ok(await q.isVisible('#stages'))
  const zip = await q.request.get(await q.locator('noscript a[download]').first().getAttribute('href'))
  assert.equal(zip.status(), 200)
  assert.equal((await zip.body()).subarray(0, 2).toString(), 'PK')
  await q.click('#back')
  assert.match(q.url(), /kategori\/gulir/)
  await nojs.close()
  console.log('Failed search retry, pagination, blocked storage, no-JS navigation and ZIP OK')
  const {
    page: m,
    ctx: mobile,
    errors: mobileErrors,
  } = await context(browser, 390, 844, { hasTouch: true })
  await m.goto(routes('en').list(morphPage))
  // A tap on a server-rendered row must update the stepper even before the index is needed.
  await m.route('**/library/en/b01a/*.json', (route) => route.abort('failed'), { times: 1 })
  await m.tap('a.result[data-id=b01a]')
  await m.waitForSelector('#retry:visible')
  assert.equal(await m.textContent('#pending-title'), 'SVG Path Morph · Play and pause icon')
  assert.match(await m.title(), /^SVG Path Morph/)
  assert.equal(await m.getAttribute('[data-lang]', 'href'), '/id/contoh/b01a')
  assert.equal(await m.getAttribute('#back', 'aria-label'), 'Close and return to results')
  assert.equal(await m.isEnabled('[data-step="-1"]'), true)
  assert.equal(await m.isVisible('#save'), false)
  await m.tap('#retry')
  await m.waitForFunction(() => document.activeElement.id === 'pattern-name')
  assert.equal(await m.isEnabled('[data-step="-1"]'), true)
  assert.equal(await m.isVisible('#save'), true)
  await m.tap('#back')
  await m.waitForFunction(() => document.activeElement.dataset.id === 'b01a')
  console.log('Loading, failure and retry keep the new title, language, steps and return focus')
  await m.selectOption('#sort', 'az')
  await m.waitForFunction(
    (name) => document.querySelector('#results li:first-child strong').textContent === name,
    ordered.map((row) => row.name).sort((a, b) => a.localeCompare(b))[0],
  )
  assert.equal(await m.locator('a.reading-card').count(), 0)
  const row = m.locator('a.result').nth(25)
  await centerResult(row)
  const offset = await m.evaluate(() => scrollY)
  const id = await row.getAttribute('data-id')
  await row.tap()
  await m.waitForSelector('#viewer:visible')
  await m.tap('#back')
  await m.waitForFunction((id) => document.activeElement.dataset.id === id, id)
  assert.equal(await m.inputValue('#sort'), 'az')
  assert.ok(Math.abs((await m.evaluate(() => scrollY)) - offset) < 5)
  assert.deepEqual(mobileErrors, [])
  await mobile.close()
  console.log('Mobile touch returns to the same sort, focus and offset')
} finally {
  await browser.close()
}
