import { launch, context, preview } from './browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await launch()
const checks = [],
  timings = []
const ok = (message) => {
  checks.push(message)
  console.log(message)
}
try {
  const { page: p, ctx, errors } = await context(browser, 1440, 900)
  p.setDefaultTimeout(10000)
  const current = () => p.frames().find((f) => f.parentFrame() === p.mainFrame())
  const wait = (state) => p.waitForSelector('#stage[data-state="' + state + '"]')
  const count = () => p.locator('iframe').count()
  const state = () => p.getAttribute('#stage', 'data-state')
  const activate = async (id, mode = 'ready') => {
    await p.goto('/id/contoh/' + id)
    await wait(mode)
    assert.equal(await count(), 1)
    return current()
  }
  await p.addInitScript(() => {
    if (self !== top) {
      window.demoStarts = 0
      addEventListener('example:start', () => window.demoStarts++)
      return
    }
    window.starts = []
    window.times = []
    window.maxFrames = 0
    const observe = new MutationObserver((records) => {
      window.maxFrames = Math.max(window.maxFrames, document.querySelectorAll('iframe').length)
      for (const record of records)
        if (record.attributeName === 'data-state' && record.target.id === 'stage') {
          const state = record.target.dataset.state
          if (state === 'playing') window.starts.push(performance.now())
          window.times.push([state, performance.now()])
        }
    })
    observe.observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-state'],
      childList: true,
    })
  })
  await p.goto('/id/galeri')
  const setHidden = (hidden) =>
    p.evaluate((hide) => {
      if (hide) Object.defineProperty(document, 'hidden', { configurable: true, value: true })
      else delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await p.fill('#search', 'outline trace')
  await p.waitForSelector('a.result[data-id=b105a]')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'search')
  assert.equal(await count(), 0)
  // Move the stage partly outside the dialog before the autoplay delay expires.
  await p.click('a.result[data-id=b105a]')
  await p.locator('#stage:visible').evaluate((el) => {
    const view = document.querySelector('#viewer').getBoundingClientRect()
    const rect = el.getBoundingClientRect()
    el.style.translate = '0 ' + (view.bottom - rect.top - rect.height * 0.35) + 'px'
    window.dispatchEvent(new Event('resize'))
  })
  await p.waitForSelector('#stage[data-mode=auto][data-state=ready]')
  const ratio = await p.locator('#stage').evaluate((el) => {
    const r = el.getBoundingClientRect()
    return (
      (document.querySelector('#viewer').getBoundingClientRect().bottom - r.top) /
      Math.min(innerHeight, r.height)
    )
  })
  assert.ok(ratio > 0 && ratio < 0.6, 'Exercise partial visibility before the toolbar sticks')
  await p.waitForTimeout(420)
  assert.equal(await state(), 'ready', 'Partially visible example must wait for the reader')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'pattern-name')
  const exposed = await p.evaluate(() => {
    document.querySelector('#stage').style.translate = ''
    window.dispatchEvent(new Event('resize'))
    return performance.now()
  })
  await wait('playing')
  const elapsed = await p.evaluate((start) => Math.round(window.starts[0] - start), exposed)
  assert.ok(elapsed >= 190 && elapsed < 1000, 'Time from visibility to autoplay ' + elapsed)
  timings.push({ id: 'b105a', visibleToPlay: elapsed })
  await setHidden(true)
  await p.waitForSelector('#stage[data-paused]')
  await current().waitForFunction(() => window.gsap.globalTimeline.paused())
  const pos = await current().evaluate(() => gsap.globalTimeline.time())
  // Updating network information must not re-announce or replay a paused animation.
  await p.evaluate(() => navigator.connection?.dispatchEvent(new Event('change')))
  await p.waitForTimeout(370)
  assert.equal(await current().evaluate(() => gsap.globalTimeline.time()), pos)
  await setHidden(false)
  await wait('ended')
  await p.setViewportSize({ width: 1200, height: 840 })
  await p.waitForTimeout(340)
  assert.equal(await state(), 'ended')
  assert.equal(await current().evaluate(() => window.demoStarts), 1)
  assert.equal(await p.evaluate(() => window.starts.length), 1)
  await p.click('#replay')
  await wait('playing')
  await p.click('#stop')
  await wait('stopped')
  assert.equal(await count(), 0)
  await p.click('#tab-usage')
  await p.click('#tab-preview')
  await p.waitForTimeout(370)
  assert.equal(await state(), 'stopped')
  assert.equal(await count(), 0)
  assert.equal(await p.evaluate(() => window.maxFrames), 1)
  ok(
    '60% visibility, search focus, one start, network change, background pause, replay, stop, resize and return',
  )
  await p.setViewportSize({ width: 1440, height: 900 })
  await p.goto('/id/galeri')
  await p.fill('#search', 'huruf acak jadi kata')
  await p.click('a[data-id=d14a] svg.topic-icon')
  await p.waitForSelector('#stage[data-mode=auto][data-state=playing]')
  const board = current()
  await p.waitForURL('**/id/contoh/d14a')
  await wait('ended')
  assert.equal(current(), board)
  assert.equal(await board.evaluate(() => window.demoStarts), 1)
  assert.deepEqual(await board.locator('h1 b').allTextContents(), ['PASAR', 'SENEN'])
  assert.equal(await board.textContent('time'), '08.45')
  await p.goBack()
  await p.waitForFunction(() => document.activeElement?.dataset.id === 'd14a')
  await p.fill('#search', 'j01a')
  await p.locator('a[data-id=j01a]').press('Enter')
  await p.waitForFunction(
    () =>
      document.querySelector('#detail:not([hidden]) #scenario') &&
      document.querySelector('.result[aria-current]')?.dataset.id === 'j01a',
  )
  await wait('ready')
  const draft = current()
  await draft.fill('input', 'retained@example.test')
  await p.focus('#pattern-name')
  await p.waitForURL('**/id/contoh/j01a')
  assert.equal(current(), draft)
  assert.equal(await draft.inputValue('input'), 'retained@example.test')
  await p.keyboard.press('Escape')
  await p.waitForSelector('a[data-id=j01a]:focus')
  assert.equal(await count(), 0)
  ok(
    'Opening a card starts one animation, keeps input on focus changes and restores card focus on close',
  )
  // Holding a key can deliver over 100 inputs without changing the leading match.
  const query = 'j01a' + ' '.repeat(110)
  await p.fill('#search', 'j01a')
  await p.locator('#search').pressSequentially(' '.repeat(110))
  await p.waitForFunction((value) => history.state?.query === value, query)
  assert.equal(await p.evaluate(() => document.activeElement.id), 'search')
  assert.equal(await count(), 0)
  assert.equal(new URL(p.url()).search, '')
  ok('Rapid typing saves the last query without losing focus or starting the player')
  const loading = await activate('c02a', 'playing')
  await loading.waitForSelector('article[aria-busy=true]')
  await setHidden(true)
  await p.waitForSelector('#stage[data-paused]')
  await p.waitForTimeout(1420)
  assert.equal(await loading.getAttribute('article', 'aria-busy'), 'true')
  await setHidden(false)
  await wait('ended')
  assert.equal(await loading.getAttribute('article', 'aria-busy'), 'false')
  ok(
    'Skeleton timer freezes when the example is covered, then completes without leaving a duplicate button',
  )
  const editor = await activate('j01a')
  const input = editor.locator('input')
  await input.fill('draft@example.test')
  await p.click('#expand')
  await p.waitForSelector('#wide:popover-open')
  assert.equal(await input.inputValue(), 'draft@example.test')
  await input.focus()
  await p.keyboard.press('Escape')
  await p.waitForSelector('#wide:popover-open', { state: 'detached' })
  assert.equal(current(), editor)
  assert.equal(await input.inputValue(), 'draft@example.test')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'expand')
  await p.focus('#skip-demo')
  await p.keyboard.press('Enter')
  await p.waitForFunction(() => document.activeElement.id === 'instruction')
  const dialogs = await activate('i02a')
  await p.click('#expand')
  await dialogs.click('#go')
  await dialogs.waitForSelector('dialog[open]')
  await p.keyboard.press('Escape')
  await dialogs.waitForSelector('dialog[open]', { state: 'hidden' })
  assert.equal(await p.isVisible('#wide:popover-open'), true)
  await p.keyboard.press('Escape')
  await p.waitForSelector('#wide:popover-open', { state: 'hidden' })
  ok('Form continuity, skip link, nested Escape, focus restoration')
  // A delayed result may replace the initiating control. Respect a newer focus choice.
  for (const [id, destination, ready] of [
    ['c70b', '#share', '.row:not([hidden])'],
    ['c69a', '#share', '#go:not([aria-busy])'],
    ['c69a', 'input[type=checkbox]', '#go:not([aria-busy])'],
    ['c78a', '#share', '#retry[hidden]'],
    ['c78a', '#period', '#retry[hidden]'],
    ['c95a', '#share', 'li:nth-child(3)'],
    ['g94b', '#share', '#records .current'],
  ]) {
    const frame = await activate(id)
    if (id === 'g94b') await frame.locator('#records button').first().press('Enter')
    await frame.locator('#go').press('Enter')
    if (id === 'c78a' || id === 'c95a') {
      await frame.waitForSelector('#retry:visible')
      await frame.locator('#retry').press('Enter')
    }
    const next = destination === '#share' ? p.locator(destination) : frame.locator(destination)
    await next.focus()
    await frame.waitForSelector(ready, { state: 'attached' })
    assert.ok(await next.evaluate((el) => document.hasFocus() && document.activeElement === el), id)
  }
  ok('Delayed results and list restoration respect newer focus inside and outside the demo')
  const data = await context(browser, 390, 844)
  await data.page.addInitScript(() =>
    Object.defineProperty(navigator, 'connection', {
      value: Object.assign(new EventTarget(), { saveData: true }),
    }),
  )
  const requested = []
  data.page.on('request', (request) => {
    if (request.url().startsWith(preview + '/')) requested.push(request.url())
  })
  await data.page.goto('/en/examples/b09a')
  await data.page.waitForSelector('#load-demo:visible')
  assert.equal(requested.length, 0)
  await data.page.click('#load-demo')
  await data.page.waitForSelector('#stage[data-state=ended]')
  assert.equal(requested.filter((url) => url.includes('/index.html')).length, 1)
  await data.page.selectOption('#implementation', 'gsap')
  await data.page.waitForSelector('#load-demo:visible')
  assert.equal(requested.filter((url) => url.includes('/index.html')).length, 1)
  await data.page.click('#load-demo')
  await data.page.waitForSelector('#stage[data-state=playing]')
  await data.page.emulateMedia({ reducedMotion: 'reduce' })
  await data.page.waitForSelector('#stage[data-state=stopped]')
  await data.page.waitForSelector('#stages:visible')
  await data.page.emulateMedia({ reducedMotion: 'no-preference' })
  await data.page.waitForTimeout(350)
  assert.equal(await data.page.locator('iframe').count(), 0)
  assert.deepEqual(data.errors, [])
  await data.ctx.close()
  ok(
    'Data saver waits for an explicit load per variant, Anime.js and GSAP, live motion preference stops playback',
  )
  await p.emulateMedia({ reducedMotion: 'reduce' })
  const palette = await activate('b09a')
  await p.waitForTimeout(350)
  assert.equal(await state(), 'ready')
  assert.equal(await palette.locator('i:visible').count(), 7)
  assert.equal(await p.isVisible('#replay'), false)
  const scrub = await activate('t24a')
  const point = () => scrub.locator('i').evaluate((o) => o.getBoundingClientRect().x)
  const start = await point()
  await scrub.locator('input').press('End')
  assert.ok((await point()) > start)
  await scrub.locator('input').press('Home')
  assert.ok(Math.abs((await point()) - start) < 1)
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  ok('Reduced-motion results stay visible and timeline position remains directly adjustable')
  const tiles = await activate('g04a')
  await tiles.locator('button').last().press('Space')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.waitForSelector('#stages:visible')
  await tiles.waitForFunction(() => {
    const [a, b] = document.querySelectorAll('button')
    return (
      b.matches('[aria-pressed=true]:focus') &&
      b.offsetWidth > a.offsetWidth &&
      getComputedStyle(b).position !== 'absolute'
    )
  })
  assert.equal(current(), tiles)
  await tiles.locator('button').first().press('Space')
  assert.equal(await tiles.locator('button:first-child[aria-pressed=true]:focus').count(), 1)
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.waitForSelector('#stages', { state: 'hidden' })
  assert.equal(current(), tiles)
  const request = await activate('p66a')
  await request.locator('#go').press('Enter')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.waitForSelector('#stages:visible')
  await request.waitForFunction(
    () => document.querySelector('[role=status]').textContent === 'Satu pesan baru.',
  )
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.waitForSelector('#stages', { state: 'hidden' })
  assert.equal(current(), request)
  ok('Live reduced motion preserves GSAP focus and selection and lets a pending Motion refresh finish')
  const sound = await activate('b01b')
  assert.equal(await sound.evaluate(() => typeof ctx === 'undefined'), true)
  await sound.check('input')
  await sound.click('button')
  await sound.waitForFunction(() => document.querySelector('button').textContent === 'Jeda')
  await setHidden(true)
  await sound.waitForFunction(() => document.querySelector('button').textContent === 'Putar')
  await setHidden(false)
  assert.equal(await sound.textContent('output'), 'Dijeda')
  ok('No automatic audio context. Muted playback stops on suspension and does not restart.')
  await p.goto('/en/examples/b118a?tab=code')
  await p.waitForSelector('#zip:visible')
  assert.equal(await count(), 0)
  await p.click('#tab-preview')
  await wait('ready')
  const spring = current()
  await spring.locator('button').click()
  await spring.locator('button').click()
  assert.equal(await spring.getAttribute('button', 'aria-checked'), 'false')
  await p.goto('/en/examples/b105a')
  await wait('playing')
  await setHidden(true)
  await p.waitForSelector('#stage[data-paused]')
  await current().waitForFunction(() => gsap.globalTimeline.paused())
  await setHidden(false)
  await wait('ended')
  ok('No frame on Code, rapid spring reversal, simulated hidden page pauses and resumes')
  await p.goto('/id/galeri')
  assert.equal(await count(), 0)
  const seen = []
  const details = []
  p.on('request', (r) => {
    if (r.url().includes('/index.html')) seen.push(new URL(r.url()).pathname.split('/')[2])
    const match = new URL(r.url()).pathname.match(/^\/library\/id\/([^/]+)\/[a-f0-9]{12}\.json$/)
    if (match) details.push(match[1])
  })
  await p.fill('#search', 'morph')
  await p.fill('#search', 'outline trace')
  await p.fill('#search', 'skeleton screen')
  await p.waitForSelector('a.result[data-id=c02a]')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'search')
  assert.deepEqual(seen, [])
  assert.deepEqual(details, [])
  await p.click('a.result[data-id=c02a]')
  await p.waitForFunction(
    () => document.querySelector('#pattern-name').textContent === 'Skeleton Screen',
  )
  await p.waitForSelector('#stage[data-mode=auto][data-state=ready]')
  assert.deepEqual(seen, ['c02a'])
  assert.deepEqual(details, ['c02a'])
  assert.equal(await p.evaluate(() => document.activeElement.id), 'pattern-name')
  ok('Only the opened card requests metadata and mounts a preview')
  assert.deepEqual(errors, [])
  await ctx.close()
} finally {
  mkdirSync('test-results', { recursive: true })
  writeFileSync(
    'test-results/player.json',
    JSON.stringify({ browser: browser.version(), checks, timings }, null, 2) + '\n',
  )
  await browser.close()
}
