import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { ref } from './reference-fixture.mjs'
import { launch, context } from './browser.mjs'
import { checkButtons } from './buttons.mjs'
import { routes } from '../src/lib/shared.ts'

const screens = process.env.DISCOVERY_REVIEW
const output = '.impeccable/review/discovery/' + (screens || 'checks')
mkdirSync(output, { recursive: true })
const engine = process.env.TEST_BROWSER || 'chromium'
const browser = await launch()
const results = []
const failures = []
async function run(lang, width, height, full) {
  const {
    page: p,
    ctx,
    errors,
  } = await context(browser, width, height, {
    hasTouch: width <= 390,
    reducedMotion: 'reduce',
    deviceScaleFactor: width === 344 ? 2 : 1,
  })
  const u = routes(lang)
  const id = lang === 'id'
  const tag = engine + '-' + lang + '-' + width
  p.setDefaultTimeout(12000)
  const posts = [],
    indexes = [],
    finderStyles = [],
    blocked = []
  p.on('request', (request) => {
    const path = new URL(request.url()).pathname
    if (request.resourceType() === 'stylesheet' && /\/finder(?:[.-][^/]+)?\.css$/.test(path))
      finderStyles.push(path)
    if (/^\/(library\/index|guide\/(id|en))-[a-f\d]+\.json$/.test(path)) indexes.push(path)
    if (path === '/api/usage' && request.method() === 'POST') {
      const data = request.postDataJSON()
      if (
        Object.keys(data).join() !== 'event' ||
        !/^(search_found|search_empty|demo:[a-t]\d{2,3}[a-z])$/.test(data.event) ||
        request.url().includes('?') ||
        request.headers().referer
      )
        blocked.push('Unexpected analytics content')
    } else if (request.method() !== 'GET') posts.push(path)
    if (request.url().includes(ref.name)) blocked.push('Filename in URL')
  })
  p.on('response', (res) => {
    if (res.status() >= 400) blocked.push([res.status(), new URL(res.url()).pathname])
  })
  await p.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value) => {
          if (window.denyCopy) throw Error('disabled')
          window.lastCopy = value
        },
      },
    }),
  )
  const check = async (state, scan = false) => {
    await p.evaluate(() => document.fonts.ready)
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    const actions = await checkButtons(p, tag + state).catch((error) => {
      failures.push([tag, state, error.message.slice(0, 460)])
    })
    const result = { tag, state, overflow, actions }
    if (overflow > 1) failures.push([tag, state, 'overflow', overflow])
    if (scan && engine === 'chromium') {
      const report = await new AxeBuilder({ page: p })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      result.issues = report.violations.map((v) => [
        v.id,
        v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
      ])
      if (result.issues.length) failures.push([tag, state, result.issues])
    }
    if (screens && engine === 'chromium') {
      await p.screenshot({ path: output + '/' + tag + '-' + state + '.png', animations: 'disabled' })
      if (['finder', 'image', 'recording', 'crop', 'pro', 'compare'].includes(state)) {
        const area = state === 'pro' ? '.brief-intro' : state === 'compare' ? '#suggested' : '#finder'
        await p.locator(area).screenshot({
          path: output + '/' + tag + '-' + state + '-section.png',
          animations: 'disabled',
        })
      }
    }
    results.push(result)
  }
  try {
    console.log(tag, 'visiting gallery')
    await p.goto(u.root)
    await check('home')
    await p.click('.hero-buttons .primary')
    await p.waitForFunction(() => document.activeElement.id === 'search')
    await p.evaluate(() => document.fonts.ready)
    const searchPosition = await p.evaluate(() => {
      const rect = (selector) => document.querySelector(selector).getBoundingClientRect()
      return {
        headingGap: rect('#gallery-title').top - rect('.mast').bottom,
        inputGap: innerHeight - rect('#search').bottom,
      }
    })
    assert.ok(searchPosition.headingGap >= 0, tag + ' gallery title obscured by the sticky header')
    assert.ok(searchPosition.inputGap >= 0, tag + ' search field below the viewport')
    await check('gallery')
    const input = p.locator('#search')
    const hintFits = (field) =>
      field.evaluate((el) => {
        const style = getComputedStyle(el)
        const hint = getComputedStyle(el, '::placeholder')
        const measure = document.createElement('canvas').getContext('2d')
        measure.font = [hint.fontWeight, hint.fontSize, hint.fontFamily].join(' ')
        const width = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        return measure.measureText(el.placeholder).width <= width
      })
    assert.ok(await hintFits(input), tag + ' truncated search hint')
    if (full) {
      await p.evaluate(() => window.scrollTo(0, 1600))
      assert.ok(
        await p.evaluate(() => document.querySelector('.gallery').getBoundingClientRect().top < 0),
      )
    }
    await input.fill(
      id
        ? 'pas scroll gambarnya diem tapi tulisannya jalan'
        : 'the picture sticks while you scroll past the text',
    )
    await p.waitForSelector('#suggested a')
    assert.deepEqual(await p.locator('#suggested strong').allTextContents(), [
      'Pinned Section',
      'Parallax Scrolling',
      'Sticky Header',
    ])
    assert.ok(
      await p.evaluate(() => {
        const top = document.querySelector('#suggested h2').getBoundingClientRect().top
        const bottom = document.querySelector('.tools').getBoundingClientRect().bottom
        return top >= bottom - 1
      }),
      'The comparison question must be visible below the search controls',
    )
    await check('compare', full)
    if (full) {
      await p.locator('#suggested a').first().press('Enter')
      await p.waitForSelector('#viewer[open] #pattern-name:visible')
      await p.click('#tab-usage')
      await p.click('#copy-name')
      assert.equal(await p.evaluate(() => window.lastCopy), 'Pinned Section')
      await p.click('#copy-brief')
      assert.match(await p.evaluate(() => window.lastCopy), /a01a/)
      await p.evaluate(() => {
        window.denyCopy = true
      })
      await p.click('#copy-brief')
      await p.waitForSelector('#brief-copy:visible')
      assert.match(await p.inputValue('#brief-copy'), /Pinned Section/)
      await p.evaluate(() => {
        window.denyCopy = false
      })
      await p.click('#tab-code')
      await p.waitForSelector('#zip:visible')
      assert.equal(
        await p.getAttribute('#code a[href*="third-party"]', 'href'),
        '/guide/third-party-notices.txt',
      )
      await p.keyboard.press('Escape')
      await p.waitForSelector('#viewer[open]', { state: 'detached' })
      await p.waitForSelector('#suggested a[data-candidate=a01a]:focus')
      assert.ok((await input.inputValue()).includes(id ? 'gambarnya' : 'picture'))
      await input.fill(id ? 'kotak beda ukuran' : 'a collection of different size tiles')
      await p.waitForSelector('#suggested a[href$="#G36"]')
      await p.click('#suggested a[href$="#G36"]')
      await p.waitForSelector('#viewer.reading[open]')
      assert.equal(await p.textContent('#pattern-name'), 'Bento Grid')
      await p.click('#copy-brief')
      assert.match(await p.evaluate(() => window.lastCopy), /#G36/)
      assert.equal(await p.locator('iframe').count(), 0)
      await p.click('#back')
      await p.waitForSelector('#viewer[open]', { state: 'detached' })
      await p.waitForSelector('#suggested a[data-candidate=G36]:focus')
      await input.fill('tombol tidak ikut kursor')
      await p.waitForSelector('#empty:visible')
      assert.equal(await p.locator('#suggested:visible').count(), 0)
      await input.fill(await input.getAttribute('placeholder'))
      await p.waitForSelector('#suggested [data-candidate=a01a]')
    }
    await input.fill('')
    assert.equal(indexes.length, 1, 'Do not download the glossary for comparison hints or misses')
    assert.match(indexes[0], /^\/library\/index-/)
    const identify = p.getByRole('switch', {
      name: id ? 'Kenali pola' : 'Identify patterns',
      exact: true,
    })
    const checkSwitch = async (active) => {
      assert.equal(await identify.getAttribute('aria-checked'), String(active))
      assert.equal(await identify.getAttribute('aria-expanded'), String(active))
      assert.equal(await p.isVisible('#finder'), active)
    }
    await checkSwitch(false)
    assert.equal(finderStyles.length, 0, 'Finder styles must wait for the first activation')
    await identify.click()
    await p.waitForSelector('#finder-title:visible')
    assert.equal(finderStyles.length, 1)
    await checkSwitch(true)
    await check('finder', full)
    assert.ok(await hintFits(p.locator('.refine input')), tag + ' truncated correction hint')
    if (full) {
      const cues = p.locator('.finder-cues button')
      assert.equal(await cues.count(), 9)
      assert.ok(
        await cues.evaluateAll((buttons) =>
          buttons.every((button) => button.querySelector('svg use')?.getBBox().width > 0),
        ),
        tag + ' clue icons must reference visible gallery symbols',
      )
      const firstMatch = p.locator('.finder-answer a').first()
      await firstMatch.hover()
      await p.waitForTimeout(220)
      assert.equal(await p.locator('#finder video').count(), 0, 'Honor reduced motion in the finder')
      await p.getByRole('button', { name: id ? 'Warna' : 'Color', exact: true }).click()
      assert.deepEqual(await p.locator('.finder-answer strong').allTextContents(), [
        'Monochrome',
        'Duotone',
        'Gradient Mesh',
      ])
      assert.doesNotMatch(await p.innerText('.finder-answer'), /bayangan|shadow/i)
      for (const option of await cues.all()) {
        await option.click()
        assert.equal(await option.getAttribute('aria-pressed'), 'true')
        assert.equal(await p.locator('.finder-cues [aria-pressed=true] .finder-marker').count(), 1)
        assert.equal(await option.evaluate((el) => el.getAnimations({ subtree: true }).length), 0)
        assert.ok((await p.locator('.finder-answer a').count()) >= 2)
      }
      const photoPatterns = await p.locator('.finder-answer strong').allTextContents()
      assert.equal(indexes.length, 1, 'Clues and their text-only hints use the demo index')
      const glossary = /\/guide\/(id|en)-[a-f\d]+\.json$/
      await p.route(glossary, (route) => route.fulfill({ json: [] }), { times: 1 })
      await p.fill('.refine input', 'Sticky Sidebar')
      await p.waitForSelector('.finder-answer > button')
      assert.equal(await p.inputValue('.refine input'), 'Sticky Sidebar')
      assert.equal(await p.locator('.finder-answer a').count(), 0)
      assert.equal(indexes.length, 2)
      assert.match(indexes[1], /^\/guide\//)
      await p.click('.finder-answer > button')
      await p.waitForSelector('.finder-answer [data-candidate=A11]')
      assert.equal(indexes.length, 3)
      await p.fill('.refine input', await p.getAttribute('.refine input', 'placeholder'))
      await p.waitForSelector('.finder-answer [data-candidate=b86a]')
      assert.equal(await p.locator('.finder-cues [aria-pressed=true]').count(), 0)
      await p.fill('.refine input', '')
      assert.deepEqual(await p.locator('.finder-answer strong').allTextContents(), photoPatterns)
      assert.equal(await cues.last().getAttribute('aria-pressed'), 'true')
      assert.ok(await p.locator('.refine input:focus').count())
      await p.fill('.refine input', 'xyqzvnotacluezzzz')
      await p.locator('.finder-answer > button').click()
      assert.equal(await p.inputValue('.refine input'), '')
      assert.deepEqual(await p.locator('.finder-answer strong').allTextContents(), photoPatterns)
      assert.ok(await p.locator('.refine input:focus').count())
      await p.fill('.refine input', 'Glassmorphism')
      await p.waitForSelector('.finder-answer [data-candidate=n01a]')
      assert.equal(indexes.length, 3, 'Further corrections must reuse the loaded glossary')
      await p.locator('.finder-answer a').first().press('Enter')
      await p.waitForSelector('#viewer[open] #pattern-name:visible')
      await p.keyboard.press('Escape')
      await p.waitForSelector('.finder-answer a[data-candidate=n01a]:focus')
      const firstCard = p.locator('a.result').first()
      const firstId = await firstCard.getAttribute('data-id')
      await firstCard.press('Enter')
      await p.waitForSelector('#viewer[open] #pattern-name:visible')
      await p.keyboard.press('Escape')
      await p.waitForSelector('a.result[data-id="' + firstId + '"]:focus')
      await p.locator('.finder-answer button').first().click()
      assert.equal(await p.locator('.chosen strong').first().innerText(), 'Glassmorphism')
      assert.equal(await p.getAttribute('.finder-answer [data-chosen]', 'data-choice'), 'n01a')
      assert.equal(await p.locator('.confirmed h3:focus').count(), 1)
      await p.locator('.chosen .group button').first().click()
      assert.equal(await p.evaluate(() => window.lastCopy), 'Glassmorphism')
      await p.locator('.chosen .group button').last().click()
      assert.match(await p.evaluate(() => window.lastCopy), /n01a/)
      await p.locator('.finder-project button').click()
      await p.waitForSelector('.finder-status a[href*="pro"]')
      const selected = new URL(
        await p
          .locator('.finder-status a')
          .first()
          .evaluate((a) => a.href),
      )
      assert.equal(selected.pathname, u.pro)
      assert.deepEqual([...selected.searchParams.keys()], ['add', 'impl'])
      assert.equal(selected.searchParams.get('add'), 'n01a')
      await p.click('.chosen .line button')
      assert.equal(await p.locator('.finder-answer [data-chosen]').count(), 0)
    }
    await p.click('.finder-modes [value=video]')
    await p.waitForSelector('.recording-preview .finder-status a[href*="pro"]')
    assert.equal(await p.getAttribute('.finder-status a', 'href'), u.pro)
    assert.equal(await p.getAttribute('.finder-modes [value=video]', 'aria-pressed'), 'true')
    assert.equal(await p.locator('#finder video, #finder input[type=file], .media-pick').count(), 0)
    await check('recording', full)
    if (full) {
      if (engine === 'chromium') {
        await p.click('.sample-frame button')
        await p.waitForFunction(() => {
          const video = document.querySelector('.sample-frame video')
          return video?.muted && video.controls && video.currentTime > 0
        })
      }
      await p.locator('.recording-sample figcaption button').press('Enter')
      await p.waitForSelector('#viewer[open] #pattern-name:visible')
      assert.equal(await p.textContent('#pattern-name'), 'Parallax Scrolling')
      assert.equal(
        await p.locator('.sample-frame video').evaluateAll((videos) => videos.every((v) => v.paused)),
        true,
      )
      await p.keyboard.press('Escape')
      await p.waitForSelector('.recording-sample figcaption button:focus')
    }
    await p.click('.finder-modes [value=image]')
    const file = p.locator('#finder input[type=file]')
    await p.waitForSelector('#finder canvas')
    assert.equal(await file.count(), 0)
    await p.click('.crop-controls button')
    await p.waitForSelector('.finder-answer h3')
    assert.deepEqual(posts, [])
    await p.click('.finder-modes [value=cues]')
    const credits = { tier: 'free', remaining: { image: 20, video: 2 }, resetAt: '2027-02-01T00:00:00Z' }
    await p.route('**/api/auth/status', (r) => r.fulfill({ json: { signedIn: true, mode: 'local' } }))
    await p.route('**/api/me/credits', (r) => r.fulfill({ json: credits }))
    await p.route('**/api/me/subscription', (r) => r.fulfill({ json: { active: false } }))
    await p.route('**/api/me/image', (r) => {
      const payload = r.request().postDataJSON()
      assert.deepEqual(Object.keys(payload).sort(), ['mediaKey', 'observation', 'requestKey'])
      assert.equal(payload.observation, 'aligned')
      return r.fulfill({
        json: {
          ...credits,
          remaining: { image: 19, video: 2 },
          charged: true,
          result: { patterns: ['G36', 'G03', 'G04'], scenes: [] },
        },
      })
    })
    await p.click('.finder-modes [value=image]')
    await file.waitFor({ state: 'attached' })
    assert.ok(await file.isEnabled())
    assert.equal(await p.locator('#finder input[type=checkbox]').count(), 0)
    assert.equal(await p.getAttribute('.media-privacy a', 'href'), u.privacy + '#references')
    assert.match(await p.innerText('#media-notice'), id ? /perangkat ini/ : /this device/)
    await check('image', full)
    if (full) {
      const picker = p.waitForEvent('filechooser')
      await p.locator('.media-pick').press('Enter')
      await (await picker).setFiles({ ...ref, buffer: Buffer.from('<svg></svg>') })
      await p.waitForSelector('#finder .error')
      assert.equal(await p.locator('#finder canvas').count(), 0)
      const transfer = await p.evaluateHandle(
        ({ bytes, name, type }) => {
          const data = new DataTransfer()
          data.items.add(new File([new Uint8Array(bytes)], name, { type }))
          return data
        },
        { bytes: [...ref.buffer], name: ref.name, type: ref.mimeType },
      )
      await p.dispatchEvent('.media-drop', 'drop', { dataTransfer: transfer })
      await transfer.dispose()
    } else {
      const picker = p.waitForEvent('filechooser')
      await p.click('.media-pick')
      await (await picker).setFiles(ref)
    }
    await p.waitForSelector('#finder canvas')
    if (full) {
      await p.locator('#finder canvas').scrollIntoViewIfNeeded()
      const area = await p.locator('#finder canvas').boundingBox()
      const { x, y, width: w, height: h } = area
      await p.mouse.move(x + w * 0.15, y + h * 0.1)
      await p.mouse.down()
      await p.mouse.move(x + w * 0.85, y + h * 0.9, { steps: 4 })
      await p.mouse.up()
      assert.equal(await p.inputValue('.crop-controls select'), 'custom')
      assert.ok(Number(await p.locator('.bounds input').first().inputValue()) > 0)
      await p.click('.finder-modes [value=video]')
      await p.waitForSelector('#finder input[accept*="video"]', { state: 'attached' })
      assert.ok(await p.locator('.crop-frame').isHidden())
      await p.click('.finder-modes [value=image]')
      await p.waitForSelector('#finder input[accept*="image"]', { state: 'attached' })
      assert.equal(await file.inputValue(), '')
      await file.setInputFiles(ref)
      await p.waitForSelector('#finder canvas')
      assert.ok(await file.isEnabled())
      await p.selectOption('.crop-controls select', '0')
    }
    await p.locator('.crop-controls summary').click()
    await p.locator('.bounds input').first().press('ArrowRight')
    assert.equal(await p.locator('.bounds input').first().inputValue(), '1')
    await p.selectOption('.crop-controls select', '0')
    await p.locator('.crop-controls summary').click()
    await check('crop', full)
    await p.click('.crop-controls button')
    await p.waitForSelector('.finder-answer h3')
    if (!(await p.locator('.finder-answer a[href$="#G36"]').count()))
      failures.push([tag, 'image', await p.innerText('.finder-answer')])
    if (full) {
      const context = p.locator('.finder-input > label select')
      await context.selectOption('layout')
      await p.waitForSelector('.finder-answer [data-candidate=g06a]')
      await context.selectOption('press')
      assert.equal(await p.locator('.finder-answer a').count(), 0)
      await context.selectOption('')
      await p.locator('.finder-answer li:has([data-candidate=G36]) button').click()
      await p.selectOption('.crop-controls select', '2')
      await p.click('.crop-controls button')
      await p.waitForSelector('.finder-status a[href*="pro"]')
      assert.equal(await p.getAttribute('.finder-status a', 'href'), u.pro + '?add=G36&impl=guide')
      assert.equal(await p.locator('.finder-answer a').count(), 0)
    }
    await p.click('.media-remove')
    assert.equal(await p.locator('#finder canvas').count(), 0)
    assert.equal(await file.inputValue(), '')
    assert.equal(await p.locator('.media-pick:focus').count(), 1)
    await p.click('#finder .line button')
    assert.equal(await p.getAttribute('#identify', 'aria-expanded'), 'false')
    await checkSwitch(false)
    assert.equal(await p.locator('#identify:focus').count(), 1)
    await identify.press('Space')
    await p.waitForSelector('#finder-title:focus')
    assert.equal(finderStyles.length, 1, 'Reopening must reuse the loaded stylesheet')
    await checkSwitch(true)
    await identify.press('Enter')
    await checkSwitch(false)
    assert.equal(await p.locator('iframe').count(), 0)
    await p.goto(u.pro)
    await check('pro', full)
    assert.equal(await p.locator('.offer').count(), 3)
    if (full) {
      const download = p.waitForEvent('download')
      await p.click('.brief-intro a[download]')
      const data = readFileSync(await (await download).path(), 'utf8')
      assert.ok(data.includes('Pinned Section') && data.includes('Before–After Slider'))
      await p.goto(u.pro + '?add=G36&impl=guide')
      await p.waitForSelector('[data-return][href$="#G36"]')
      assert.ok((await p.getAttribute('[data-lang]', 'href')).endsWith('?add=G36&impl=guide'))
      await p.click('[data-return]')
      await p.waitForSelector('#viewer.reading[open]')
      assert.equal(await p.textContent('#pattern-name'), 'Bento Grid')
      await p.goto(u.license)
      await check('license')
      const notice = await p.request.get('/guide/third-party-notices.txt')
      assert.match(notice.headers()['content-type'], /text\/plain/)
      assert.match(await notice.text(), /GreenSock/)
      await p.emulateMedia({ reducedMotion: 'no-preference' })
      await p.goto(u.gallery + '#identify')
      await p.waitForSelector('#finder-title:visible')
      await checkSwitch(true)
      const motion = await p.evaluate(() => {
        const moving = (selector) => document.querySelector(selector).getAnimations().length > 0
        const toggle = document.querySelector('#identify')
        document.querySelectorAll('.finder-cues button')[3].click()
        const cue = moving('.finder-cues .finder-marker')
        document.querySelector('.finder-modes [value=image]').click()
        const mode = moving('.finder-modes .finder-marker')
        toggle.click()
        const closing = moving('.finder-slot') && document.querySelector('#finder').inert
        toggle.click()
        return { cue, mode, closing }
      })
      assert.deepEqual(motion, { cue: true, mode: true, closing: true })
      await p.waitForSelector('#finder-title:focus')
      await p.waitForSelector('.finder-slot:not([data-folding])')
      await checkSwitch(true)
      assert.equal(await p.locator('.finder-modes [aria-pressed=true]').getAttribute('value'), 'cues')
      await p.emulateMedia({ reducedMotion: 'reduce' })
      await p.evaluate(() => {
        document.documentElement.style.fontSize = '200%'
      })
      await check('zoom')
    }
    assert.deepEqual(posts, ['/api/me/image'])
    assert.deepEqual(blocked, [])
    assert.deepEqual(errors, [])
    console.log(tag, 'flows OK')
  } finally {
    await ctx.close()
  }
}
try {
  for (const [lang, width, height, full] of [
    ['id', 1440, 900, true],
    ['en', 390, 844, true],
    ['id', 320, 740, false],
    ['en', 344, 478, false],
    ['id', 768, 980, false],
    ['en', 1024, 768, false],
    ['id', 1504, 940, false],
  ]) {
    if (process.env.QUICK && !full) continue
    try {
      await run(lang, width, height, full)
    } catch (e) {
      failures.push([lang, width, String(e).slice(0, 460)])
      console.error((e.stack || String(e)).slice(0, 640))
    }
  }
} finally {
  await browser.close()
  writeFileSync(output + '/' + engine + '-results.json', JSON.stringify({ results, failures }, null, 2))
}
assert.deepEqual(failures, [])
