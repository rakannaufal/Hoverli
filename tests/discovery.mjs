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
    blocked = []
  p.on('request', (request) => {
    const path = new URL(request.url()).pathname
    if (/^\/(library\/index|guide\/(id|en))-[a-f\d]+\.json$/.test(path)) indexes.push(path)
    if (request.method() !== 'GET') posts.push(new URL(request.url()).pathname)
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
      if (['finder', 'crop', 'pro', 'compare'].includes(state)) {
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
    await p.click('#identify')
    await p.waitForSelector('#finder-title:visible')
    await check('finder', full)
    assert.ok(await hintFits(p.locator('.refine input')), tag + ' truncated correction hint')
    if (full) {
      for (const option of await p.locator('.finder-cues button').all()) {
        await option.click()
        assert.equal(await option.getAttribute('aria-pressed'), 'true')
        assert.ok((await p.locator('.finder-answer a').count()) >= 2)
      }
      assert.equal(indexes.length, 1, 'Clues and their text-only hints use the demo index')
      const glossary = /\/guide\/(id|en)-[a-f\d]+\.json$/
      await p.route(glossary, (route) => route.fulfill({ json: [] }), { times: 1 })
      await p.fill('.refine input', 'Hide on Scroll')
      await p.waitForSelector('.finder-answer > button')
      assert.equal(await p.inputValue('.refine input'), 'Hide on Scroll')
      assert.equal(await p.locator('.finder-answer a').count(), 0)
      assert.equal(indexes.length, 2)
      assert.match(indexes[1], /^\/guide\//)
      await p.click('.finder-answer > button')
      await p.waitForSelector('.finder-answer [data-candidate=A08]')
      assert.equal(indexes.length, 3)
      await p.fill('.refine input', await p.getAttribute('.refine input', 'placeholder'))
      await p.waitForSelector('.finder-answer [data-candidate=b86a]')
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
      await p.click('.finder-modes [value=video]')
      await p.waitForSelector('.finder-status a[href*="pro"]')
      assert.equal(await p.getAttribute('.finder-status a', 'href'), u.pro)
      assert.equal(await p.locator('#finder video').count(), 0)
    }
    await p.click('.finder-modes [value=image]')
    assert.equal(await p.locator('.finder-status a').count(), 0)
    const file = p.locator('#finder input[type=file]')
    assert.ok(await file.isDisabled())
    await p.check('.consent input')
    if (full) {
      await file.setInputFiles({ ...ref, buffer: Buffer.from('<svg></svg>') })
      await p.waitForSelector('#finder .error')
      assert.equal(await p.locator('#finder canvas').count(), 0)
    }
    await file.setInputFiles(ref)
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
      await p.locator('.finder-answer li:has([data-candidate=G36]) button').click()
      await p.selectOption('.crop-controls select', '2')
      await p.click('.crop-controls button')
      await p.waitForSelector('.finder-status a[href*="pro"]')
      assert.equal(await p.getAttribute('.finder-status a', 'href'), u.pro + '?add=G36&impl=guide')
      assert.equal(await p.locator('.finder-answer a').count(), 0)
    }
    await p.click('.finder-input .group button')
    assert.equal(await p.locator('#finder canvas').count(), 0)
    await p.click('#finder .line button')
    assert.equal(await p.getAttribute('#identify', 'aria-expanded'), 'false')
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
      await p.goto(u.gallery + '#identify')
      await p.waitForSelector('#finder-title:visible')
      await p.evaluate(() => {
        document.documentElement.style.fontSize = '200%'
      })
      await check('zoom')
    }
    assert.deepEqual(posts, [])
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
      console.error(String(e).slice(0, 460))
    }
  }
} finally {
  await browser.close()
  writeFileSync(output + '/' + engine + '-results.json', JSON.stringify({ results, failures }, null, 2))
}
assert.deepEqual(failures, [])
