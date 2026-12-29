// One result per behavior. Saved or shared IDs survive illustration-only deduplication.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { routes, other, zipFor, imageFor } from '../src/lib/shared.ts'
import { collection, curated } from '../examples/v8/release.mjs'
import { centerResult, context, launch, bookmarkSession, waitForSearchRows } from './browser.mjs'
import { capture } from './capture.mjs'

const browser = await launch()
const engine = browser.browserType().name()
const output = 'test-results/scenarios-' + engine
mkdirSync(output, { recursive: true })
const details = new Map(
  JSON.parse(readFileSync('.generated/examples.json')).map(({ detail }) => [
    detail.locale + '/' + detail.id,
    detail,
  ]),
)
const examples = [
  ['kartu foto mendekat', 'a601a'],
  ['kartu berjajar melengkung', 'e602a'],
  ['kilau tulisan saat loading', 'c609a'],
  ['menu berbalik', 'h610a'],
  ['muat ulang bagian gagal', 'c628a'],
  ['scrubbing preview', 'e06a'],
  ['waveform display', 'e96a'],
  ['photos zoom on scroll', 'a601a'],
  ['stretching page dots', 'h612a'],
  ['kolom foto berlawanan arah', 'g622a'],
  ['falling letters', 'o616a'],
  ['preview video without seeking', 'e06a'],
  ['retry failed section', 'c628a'],
  ['compress sound waves', 'e96a'],
]
const reelExamples = [
  ['Tracking Expand', 'a325a'],
  ['huruf buram jadi jelas', 'd673a'],
  ['Text Knockout', 'e895a'],
  ['Slice Shift', 'n657a'],
  ['Matrix Scramble', 'n720a'],
]
const card = (id) => '#results .result[data-id="' + id + '"]'
const obsolete = '#scenario-choice, .scenario-picker, .scenario-count'
const activeV8 = collection.filter((row) => details.has('id/' + row.id))
const flagged = 'a.result[aria-current=true]'
const pending = '#detail:not([hidden]) '
async function checkCollection(page, lang, cards, touch) {
  for (const entry of curated) assert.ok(cards.includes(entry.id), entry.id)
  const playback =
    !touch &&
    (await page.evaluate(
      () => !!document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'),
    ))
  for (const id of cards) {
    const row = page.locator(card(id))
    const detail = details.get(lang + '/' + id)
    const poster = imageFor(detail, detail.implementations[0])
    await centerResult(row)
    const img = row.locator('.card-media img[src]')
    assert.equal(await img.getAttribute('src'), poster.replace('poster.webp', 'card.webp'))
    // Gecko may defer the image request until the frame following scrollIntoView.
    await page.waitForFunction(
      (selector) => {
        const image = document.querySelector(selector)
        return image?.complete && image.naturalWidth > 0 && image.naturalHeight > 0
      },
      card(id) + ' .card-media img',
    )
    const displayed = await img.evaluate(async (node) => {
      await node.decode()
      return new URL(node.currentSrc).pathname
    })
    assert.equal(displayed, poster.replace('poster.webp', 'card.webp'), id)
    assert.ok(
      await row
        .locator('.thumb use')
        .evaluate((el) => !!document.querySelector(el.getAttribute('href'))),
      id + ' icon',
    )
    if (playback) {
      await row.hover()
      const clip = row.locator('video.playing')
      await clip.waitFor()
      assert.equal(await page.locator('video').count(), 1)
      const playing = await clip.evaluate((video) => ({
        path: new URL(video.currentSrc).pathname,
        silent: video.muted,
        loop: video.loop,
        paused: video.paused,
        size: [video.videoWidth, video.videoHeight],
      }))
      assert.deepEqual(
        playing,
        {
          path: poster.replace('poster.webp', 'preview.mp4'),
          silent: true,
          loop: true,
          paused: false,
          size: [900, 480],
        },
        id,
      )
    }
  }
  if (playback) await page.mouse.move(0, 0)
  await page.waitForSelector('video', { state: 'detached' })
  assert.equal(await page.locator('iframe').count(), 0)
  await page.evaluate(async () => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    await document.fonts.ready
    // Content visibility skips offscreen captions. Wait for the first cards to paint again.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
  await page.waitForFunction(() => {
    const icon = document.querySelector('#results .thumb use')
    return icon.getBBox().width > 0
  })
  await capture(page, {
    path: output + '/' + lang + '-collection-' + (touch ? 'mobile' : 'desktop') + '.png',
    animations: 'disabled',
  })
  console.log(lang, cards.length, playback ? 'hover videos and posters' : 'posters', 'OK')
}
async function checkScenario(page, lang, id, tab, engine = '') {
  const detail = details.get(lang + '/' + id)
  const implementation = engine
    ? detail.implementations.find((entry) => entry.engine === engine)
    : detail.implementations[0]
  const url = routes(lang).detail(id, tab, engine)
  await page.waitForURL(new URL(url, page.url()).href)
  // On a language change, the server renders the requested scenario before
  // the client restores the selected tab and implementation from history.
  await page.waitForFunction(
    ({ title, lang, tab, engine }) =>
      document.documentElement.lang === lang &&
      document.querySelector('#detail:not([hidden]) #scenario')?.textContent === title &&
      document.querySelector('#tab-' + tab)?.getAttribute('aria-selected') === 'true' &&
      document.querySelector('#implementation')?.value === engine,
    { title: detail.title, lang, tab, engine: implementation.engine },
  )
  assert.equal(await page.locator(obsolete).count(), 0)
  assert.ok(await page.isVisible('#scenario'))
  assert.equal(await page.textContent('#pattern-name'), detail.name)
  assert.equal(await page.getAttribute('#tab-' + tab, 'aria-selected'), 'true')
  assert.equal(await page.locator('#viewer [role=tab][aria-selected=true]').count(), 1)
  assert.ok(await page.isVisible('#' + tab))
  assert.equal(
    await page.getAttribute('#example-lang', 'href'),
    routes(other(lang)).detail(id, tab, engine),
  )
  assert.equal(await page.inputValue('#implementation'), implementation.engine)
  const multiple = detail.implementations.length > 1
  assert.equal(await page.isVisible('#implementation'), multiple)
  assert.equal(await page.isVisible('#single-tech'), !multiple)
  if (!multiple) assert.equal(await page.textContent('#single-tech'), implementation.label)
  assert.equal(await page.locator('video').count(), 0)
  if (tab === 'code') {
    await page.waitForSelector('#zip:visible')
    assert.equal(await page.getAttribute('#zip', 'href'), zipFor(detail, implementation))
    assert.equal(await page.locator('iframe').count(), 0)
  }
  assert.ok(await page.locator('.viewer').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  assert.ok(await page.locator('#scenario').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
}
async function gallery(lang, width) {
  const touch = width < 700
  const { page, ctx, errors } = await context(browser, width, touch ? 844 : 960, {
    hasTouch: touch,
    reducedMotion: touch ? 'reduce' : 'no-preference',
  })
  await bookmarkSession(page)
  page.setDefaultTimeout(12000)
  const click = (selector) => (touch ? page.tap(selector) : page.click(selector))
  const u = routes(lang)
  const requests = []
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(res.status() + ' ' + new URL(res.url()).pathname)
  })
  page.on('request', (req) => {
    if (req.url().endsWith('/preview.mp4')) requests.push(req.url())
  })
  try {
    await page.goto(u.gallery)
    await page.fill('#search', 'V8')
    await page.waitForSelector(card('a601a'))
    await waitForSearchRows(page)
    const curatedCards = await page
      .locator('#results a.result')
      .evaluateAll((anchors) => anchors.map((anchor) => anchor.dataset.id))
    for (const [, id] of examples) assert.ok(curatedCards.includes(id))
    assert.equal(new Set(curatedCards).size, 40)
    const share = u.gallery + '#v8'
    await page.waitForURL(new URL(share, page.url()).href)
    assert.equal(await page.getAttribute('[data-lang]', 'href'), routes(other(lang)).gallery + '#v8')
    await page.reload()
    await page.waitForSelector(card('a601a'))
    assert.equal(await page.inputValue('#search'), 'V8')
    assert.equal(await page.locator('#gallery-title:focus').count(), 0)
    assert.deepEqual(
      await page
        .locator('#results a.result')
        .evaluateAll((nodes) => nodes.map((item) => item.dataset.id)),
      curatedCards,
    )
    await checkCollection(page, lang, curatedCards, touch)
    const seen = new Set(curatedCards)
    for (const n of [2, 3]) {
      const next = '.page-numbers a[data-page="' + n + '"]'
      const path = u.list(n) + '#v8'
      assert.equal(await page.getAttribute(next, 'href'), path)
      await click(next)
      await page.waitForURL(new URL(path, page.url()).href)
      await page.reload()
      await page.waitForFunction(
        (count) =>
          document.querySelector('#search').value === 'V8' &&
          parseInt(document.querySelector('#total').textContent, 10) === count,
        activeV8.length,
      )
      const more = await page
        .locator('#results a.result')
        .evaluateAll((nodes) => nodes.map((node) => node.dataset.id))
      assert.equal(more.length, 40)
      assert.equal(await page.getAttribute('[data-lang]', 'href'), routes(other(lang)).list(n) + '#v8')
      for (const id of more) seen.add(id)
    }
    assert.equal(seen.size, 120)
    assert.ok([...seen].every((id) => activeV8.some((row) => row.id === id)))
    for (const [query, ids] of [
      ['A03', ['a03a', 'a03b']],
      ['A32', ['a32a', 'a32b', 'a32n']],
    ]) {
      await page.fill('#search', query)
      await page.waitForSelector(card(ids[1]))
      assert.deepEqual(
        await page.locator('#results a.result').evaluateAll((nodes) => nodes.map((el) => el.dataset.id)),
        ids,
      )
      await click(card(ids[1]))
      await checkScenario(page, lang, ids[1], 'preview')
      await page.waitForSelector('#stage[data-state=ready]')
      // Let the native touch highlight fade before capturing the dialog.
      if (touch) await page.waitForTimeout(350)
      await capture(page, {
        path: output + '/' + lang + '-' + query + '-' + width + '.png',
        animations: 'disabled',
      })
      await click('#back')
      await page.waitForSelector(card(ids[1]) + ':focus')
    }
    await page.fill('#search', 'A52')
    await page.waitForSelector(card('a52a'))
    await waitForSearchRows(page)
    assert.equal(await page.locator('#results a.result').count(), 40)
    assert.equal(parseInt(await page.textContent('#total'), 10), 63)
    await page.fill('#search', 'p684a')
    await page.waitForSelector(card('p642a'))
    await click(card('p642a'))
    await checkScenario(page, lang, 'p642a', 'preview')
    await page.waitForSelector('#stage[data-state=ready]')
    assert.equal(await page.locator('iframe').count(), 1)
    const postcard = page.frameLocator('#frame iframe')
    await postcard.locator('#location0').waitFor({ state: 'visible' })
    await postcard.locator('.scene').evaluate(async (el) => {
      await Promise.all(
        [...el.querySelectorAll('img')].filter((img) => img.src).map((img) => img.decode()),
      )
      await document.fonts.ready
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
    await capture(page, {
      path: output + '/' + lang + '-variations-' + width + '.png',
      animations: 'disabled',
    })
    await click('#tab-code')
    await checkScenario(page, lang, 'p642a', 'code')
    await click('#back')
    await page.waitForSelector(card('p642a') + ':focus')
    await page.fill('#search', 'a641a')
    await click(card('a641a'))
    await click('#tab-code')
    await checkScenario(page, lang, 'a641a', 'code')
    await click('#back')
    await page.waitForSelector(card('a641a') + ':focus')
    for (const [query, id] of [...examples, ...reelExamples]) {
      await page.fill('#search', query)
      await page.waitForFunction(
        (id) => document.querySelector('#results a.result')?.dataset.id === id,
        id,
      )
      await waitForSearchRows(page)
      const ids = await page
        .locator('#results a.result')
        .evaluateAll((nodes) => nodes.map((el) => el.dataset.id))
      assert.equal(ids.length, new Set(ids).size)
    }
    await page.waitForURL(new URL(u.gallery, page.url()).href)
    await page.fill('#search', 'A01')
    await page.waitForSelector(card('a01a'))
    assert.equal(await page.locator('#results a.result').count(), 2)
    await click('#technologies')
    await page.check('input[name=engines][value=js]')
    await click('#apply')
    const result = page.locator(card('a01b'))
    await page.waitForSelector(card('a01a'), { state: 'detached' })
    await result.waitFor()
    await centerResult(result)
    assert.equal(await page.locator('#results a.result').count(), 1)
    assert.match(await result.textContent(), /JavaScript/)
    const poster = await result.locator('img').getAttribute('src')
    assert.ok(poster.includes(details.get(lang + '/a01b').implementations[0].revision))
    if (touch) {
      await result.focus()
      await page.waitForTimeout(300)
      assert.deepEqual(requests, [])
      await result.tap()
    } else {
      await result.hover()
      const canPlay = await page.evaluate(
        () => !!document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'),
      )
      if (canPlay) {
        await page.waitForSelector('video.playing')
        assert.equal(await page.locator('video').count(), 1)
        assert.ok(await page.locator('video').evaluate((el) => el.muted && el.loop && !el.paused))
        assert.ok(requests.at(-1).endsWith(poster.replace('card.webp', 'preview.mp4')))
      }
      await result.press('Enter')
    }
    await checkScenario(page, lang, 'a01b', 'preview')
    await page.waitForSelector('#stage[data-state=ready]')
    assert.equal(await page.locator('iframe').count(), 1)
    assert.ok((await page.getAttribute('iframe', 'src')).includes('/' + lang + '/a01b/'))
    // Allow the browser's touch highlight on the previous card to disappear before capture.
    if (touch) await page.waitForTimeout(300)
    await capture(page, { path: output + '/' + lang + '-' + width + '.png' })
    await click('#save')
    await page.waitForSelector('#save[aria-pressed=true]')
    await click('#tab-code')
    await checkScenario(page, lang, 'a01b', 'code')
    assert.ok(await page.isDisabled('[data-step="-1"]'))
    assert.ok(await page.isDisabled('[data-step="1"]'))
    await click('#back')
    await page.waitForSelector(card('a01b') + ':focus')
    await click('#chips button')
    await page.waitForSelector(card('a01a'))
    await click(card('a01b'))
    await checkScenario(page, lang, 'a01b', 'preview')
    await click('#tab-code')
    await click('[data-step="-1"]')
    await checkScenario(page, lang, 'a01a', 'code')
    assert.equal(await page.getAttribute('#save', 'aria-pressed'), 'false')
    assert.equal(await page.getAttribute(flagged, 'data-id'), 'a01a')
    assert.ok(await page.isDisabled('[data-step="-1"]'))
    assert.ok(await page.isEnabled('[data-step="1"]'))
    await page.selectOption('#implementation', 'gsap')
    await checkScenario(page, lang, 'a01a', 'code', 'gsap')
    await click('#save')
    await page.waitForSelector('#save[aria-pressed=true]')
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('saved:gallery-test'))), [
      'a01a',
      'a01b',
    ])
    if (touch) await click('#back')
    else await page.keyboard.press('Escape')
    await page.waitForSelector(card('a01b') + ':focus')
    assert.equal(await page.inputValue('#search'), 'A01')
    assert.equal(await page.locator('#results a.result').count(), 2)
    await page.goForward()
    await checkScenario(page, lang, 'a01a', 'code', 'gsap')
    await click('#example-lang')
    await checkScenario(page, other(lang), 'a01a', 'code', 'gsap')
    await page.goto(u.gallery + '#saved')
    await page.waitForSelector('#chips button')
    assert.equal(await page.locator('#results a.result').count(), 2)
    await click(card('a01a'))
    await checkScenario(page, lang, 'a01a', 'preview')
    await click('#save')
    await page.waitForSelector('#search:focus')
    assert.equal(await page.locator('#results a.result').count(), 1)
    assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('saved:gallery-test'))), [
      'a01b',
    ])
    if (!touch) {
      // Saving all variations must not silently discard the oldest ones on the next edit.
      const ids = [...details.values()].filter((item) => item.locale === lang).map((item) => item.id)
      const last = ids.at(-1)
      assert.ok(ids.length > 5000)
      await page.evaluate((ids) => localStorage.setItem('saved:gallery-test', JSON.stringify(ids)), ids)
      await page.reload()
      await page.waitForSelector('#chips button')
      await page.fill('#search', last)
      await page.waitForSelector(card(last))
      await click(card(last))
      await page.waitForSelector('#save[aria-pressed=true]')
      await click('#save')
      await page.waitForSelector('#viewer', { state: 'hidden' })
      assert.deepEqual(
        await page.evaluate(() => JSON.parse(localStorage.getItem('saved:gallery-test'))),
        ids.slice(0, -1),
      )
    }
    assert.deepEqual(errors, [])
    console.log(lang, width, 'search, separate cards, player, code, bookmarks, history and language OK')
  } finally {
    await ctx.close()
  }
}
async function searchRecovery(lang) {
  const { page, ctx, errors } = await context(browser, 390, 844, { hasTouch: true })
  page.setDefaultTimeout(12000)
  try {
    let attempts = 0
    await page.route(/\/_astro\/search\.[\w-]+\.js$/, (route) => {
      attempts++
      return attempts === 1 ? route.abort() : route.continue()
    })
    await page.goto(routes(lang).gallery)
    assert.equal(attempts, 0, 'Search code must wait for the first lookup')
    const query = lang === 'id' ? 'judul ikut menempel saat digulir' : 'Pinned Heading'
    await page.fill('#search', query)
    await page.waitForSelector('#query-status button')
    assert.equal(attempts, 1)
    assert.equal(await page.inputValue('#search'), query)
    await page.tap('#query-status button')
    await page.waitForFunction(() => document.querySelector('#results a.result')?.dataset.id === 'a02a')
    assert.equal(attempts, 2)
    assert.equal(await page.inputValue('#search'), query)
    assert.ok(await page.locator('#query-status').isHidden())
    assert.deepEqual(errors, [])
    console.log(lang, 'search module loaded on demand, retried without losing input')
  } finally {
    await ctx.close()
  }
}
async function recovery(lang) {
  const { page, ctx, errors } = await context(browser, 390, 844)
  await bookmarkSession(page)
  page.setDefaultTimeout(12000)
  const u = routes(lang)
  try {
    await page.goto(u.detail('a01b', 'code'))
    await checkScenario(page, lang, 'a01b', 'code')
    await page.route('**/library/index-*.json', (route) => route.abort(), { times: 1 })
    await page.click('[data-step="1"]')
    await page.waitForFunction(() => !!document.querySelector('#feedback')?.textContent)
    await checkScenario(page, lang, 'a01b', 'code')
    // A wrong version block must not silently fall through to another demo.
    await page.route('**/library/versions-*.json', (route) => route.fulfill({ json: 'AAAAAAAA' }), {
      times: 1,
    })
    await page.click('[data-step="1"]')
    await page.waitForSelector('#retry:visible')
    assert.equal(await page.isVisible('#detail'), false)
    assert.equal(await page.locator('iframe').count(), 0)
    await page.click('#retry')
    await page.waitForSelector(pending + '#zip:visible')
    await checkScenario(page, lang, 'a02a', 'code')
    await page.click('[data-step="-1"]')
    await checkScenario(page, lang, 'a01b', 'code')
    for (const [oldId, id] of [
      ['a03c', 'a03b'],
      ['a03f', 'a03b'],
      ['a32c', 'a32b'],
    ]) {
      await page.goto(u.detail(oldId, 'code'))
      await checkScenario(page, lang, id, 'code')
    }
    await page.evaluate(() =>
      localStorage.setItem('saved:gallery-test', JSON.stringify(['a03b', 'a03c', 'a03f', 'a32c'])),
    )
    await page.goto(u.gallery + '#saved')
    await page.waitForSelector('#chips button')
    assert.deepEqual(
      await page
        .locator('#results a.result')
        .evaluateAll((nodes) => nodes.map((el) => el.dataset.id).sort()),
      ['a03b', 'a32b'],
    )
    assert.deepEqual(errors, [])
    console.log(lang, 'failed index, integrity, retry, previous and next pattern OK')
  } finally {
    await ctx.close()
  }
}
async function noScript(lang) {
  const { page, ctx, errors } = await context(browser, 320, 640, { javaScriptEnabled: false })
  const u = routes(lang)
  try {
    await page.goto(u.detail('a01b'))
    assert.equal(await page.locator(obsolete).count(), 0)
    assert.equal(await page.locator('#viewer iframe').count(), 0)
    assert.equal(await page.textContent('#scenario'), details.get(lang + '/a01b').title)
    assert.equal(await page.locator('#detail noscript a[download]:visible').count(), 1)
    await page.goto(u.gallery)
    for (const id of ['a01a', 'a01b'])
      assert.equal(await page.getAttribute(card(id), 'href'), u.detail(id))
    await page.locator(card('a01a')).click()
    await page.waitForURL('**' + u.detail('a01a'))
    assert.equal(await page.locator('#detail noscript a[download]:visible').count(), 2)
    assert.deepEqual(errors, [])
    console.log(lang, 'no-script card navigation and both ZIP links OK')
  } finally {
    await ctx.close()
  }
}
try {
  for (const lang of ['id', 'en']) {
    for (const width of [1440, 320]) await gallery(lang, width)
    await searchRecovery(lang)
    await recovery(lang)
    await noScript(lang)
  }
} finally {
  await browser.close()
}
