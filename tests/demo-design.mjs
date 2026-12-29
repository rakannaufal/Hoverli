// Compare the generated revision in both languages with the isolated player.
// Skip paint inside the actual illustration, never the controls around it.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { launch } from './browser.mjs'
import { expectedColors, rgb } from './palette.mjs'
import { projections } from '../examples/expansion/model.mjs'
import { cardViewport } from '../examples/engines.mjs'

const jobs = JSON.parse(readFileSync('.generated/sizes.json'))
const colors = expectedColors()
const textChecks = {
  b64a: '.disc',
  d64a: 'article div',
  g308a: 'section i',
  g356a: 'header span',
  g367a: '.tabs b',
  f329a: '.tiles span',
  g622a: 'button b',
}
const references = new Set([
  ...Object.keys(textChecks),
  'g58a',
  'c362a',
  ...projections
    .filter((item) => item.chapter === 4 && (item.g < 6 || item.g === 9))
    .map((item) => item.id),
  'a01a',
  'a01b',
  'a02a',
  'a03a',
  'a06a',
  'a09a',
  'a29a',
  'a10a',
  'a12a',
  'a33a',
  'a38a',
  'a60a',
  'a62a',
  'a77a',
  'a85a',
  'c54a',
  'c29b',
  'c84a',
  'b155b',
  'b104b',
  'b138b',
  'b119b',
  'b120b',
  'b121b',
  'a49a',
  'c305a',
  'g358a',
  'e300a',
  'g378a',
  'e369a',
  'e395a',
])
const pinned = new Set(['a01a', 'a29a', 't01a'])
const closeups = new Set(projections.filter((item) => item.chapter === 6).map((item) => item.id))
const browser = await launch()
const errors = []
let tables = 0
let ranges = 0
let scenes = 0

function inspectMarkup(batch) {
  const problems = []
  let tables = 0
  let ranges = 0
  for (const [key, html] of batch) {
    // Detached documents keep scripts, image loading and rendering disabled.
    const doc = new DOMParser().parseFromString(html, 'text/html')
    for (const input of doc.querySelectorAll('input[type=range]')) {
      ranges++
      const named =
        input.getAttribute('aria-label')?.trim() ||
        input
          .getAttribute('aria-labelledby')
          ?.split(/\s+/)
          .some((id) => doc.getElementById(id)?.textContent.trim()) ||
        Array.from(input.labels).some((label) => label.textContent.trim())
      if (!named) problems.push(key + ' unnamed range')
    }
    for (const table of doc.querySelectorAll('table')) {
      tables++
      if (!table.querySelector('th[scope=col],th[scope=row]')) problems.push(key + ' missing header')
      if (!table.closest('.surface,.panel')) problems.push(key + ' missing frame')
    }
  }
  return { problems, tables, ranges }
}

try {
  const page = await browser.newPage({ viewport: { width: 900, height: 480 } })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    if (!location.pathname.includes('/e395a/')) return
    const original = CanvasRenderingContext2D.prototype.fillText
    window.channelLabels = []
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      if (!document.fonts.check('700 20px "Plus Jakarta Sans"')) throw Error('Fallback on first paint')
      window.channelLabels.push(text)
      return original.call(this, text, ...args)
    }
  })
  await page.route('**/*', (route) =>
    route.request().url().startsWith('file:') ? route.continue() : route.abort(),
  )
  const active = []
  for (let i = 0; i < jobs.length; i += 96) {
    const batch = []
    for (const { key } of jobs.slice(i, i + 96)) {
      const [, id] = key.split('/')
      const dir = '.preview/' + key
      const css = readFileSync(dir + '/styles.css', 'utf8')
      const html = readFileSync(dir + '/index.html', 'utf8')
      const palette = colors.get(id)
      for (const token of [
        '--ink: ' + palette.ink,
        '--line: ' + palette.line,
        '--canvas: ' + palette.canvas,
        '--accent: ' + palette.accent,
        '--stage: ' + palette.stage,
        '--paper: #fff',
        '--radius: clamp(1.25rem, 4vw, 2rem)',
        '--field: 1rem',
        '--field-radius: 12px',
        '--button-radius: 100px',
        'plus-jakarta-sans-latin.woff2',
      ])
        assert.ok(css.includes(token), key + ' ' + token)
      if (/<table\b|type="range"/.test(html)) batch.push([key, html])
      if (references.has(id) || pinned.has(id) || closeups.has(id) || /<table\b/.test(html))
        active.push(key)
    }
    const result = await page.evaluate(inspectMarkup, batch)
    assert.deepEqual(result.problems, [])
    tables += result.tables
    ranges += result.ranges
  }

  // Test both states of each table that restructures its columns.
  for (const key of active) {
    const [, id] = key.split('/')
    const widths =
      pinned.has(id) || closeups.has(id) ? [900, 390, 320] : references.has(id) ? [900, 320] : [390]
    for (const width of widths) {
      await page.setViewportSize({
        width,
        height: width === 390 && (pinned.has(id) || closeups.has(id)) ? 330 : 480,
      })
      // Resize the same document while ScrollTrigger still owns its pin spacer.
      if (width === widths[0] || !pinned.has(id)) {
        const url = pathToFileURL('.preview/' + key + '/index.html').href + '#poster'
        const response = page.url() === url ? await page.reload() : await page.goto(url)
        assert.ok(response?.ok(), key)
      }
      if (id === 'g58a' || id === 'c362a') {
        await page.evaluate(() => document.fonts.ready)
        if (id === 'g58a') {
          await page.click('#go')
          await page.keyboard.press('Tab')
          await page.locator('nav button:focus span').waitFor()
        }
        const label = page.locator(id === 'g58a' ? 'nav button:focus span' : '.form i b')
        const fits = await label.evaluate((el, id) => {
          if (id === 'c362a') el.textContent = '100%'
          const text = document.createRange()
          text.selectNodeContents(el)
          const box = text.getBoundingClientRect()
          return text.getClientRects().length === 1 && box.left >= 0 && box.right <= innerWidth
        }, id)
        assert.ok(fits, key + ' wrapped or clipped label at ' + width)
      }
      if (textChecks[id]) {
        const ratios = await page.locator(textChecks[id]).evaluateAll((nodes) => {
          const light = (rgb) => rgb.match(/[0-9.]+/g).slice(0, 3).reduce((sum, v, i) => {
            const s = Number(v) / 255
            return sum + [0.2126, 0.7152, 0.0722][i] *
              (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
          }, 0)
          return nodes.filter((el) => el.textContent.trim()).map((el) => {
            let surface = el
            while (surface.parentElement && getComputedStyle(surface).backgroundColor.startsWith('rgba'))
              surface = surface.parentElement
            const a = light(getComputedStyle(el).color)
            const b = light(getComputedStyle(surface).backgroundColor)
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
          })
        })
        assert.ok(ratios.length && Math.min(...ratios) >= 4.5, key + ' contrast ' + ratios)
      }
      const results = await page.evaluate(
        async ({ id, accent, second, canvas, signal, closeup, crop }) => {
          await document.fonts.ready
          const issues = []
          if (id === 'e395a' && window.channelLabels?.join('') !== 'ABSC')
            issues.push('missing or repeated initial channel labels')
          if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('overflow')
          const sample = document.querySelector('.surface.page,.surface.specimen')
          if (sample && /^d3\d\da$/.test(id)) {
            // A clipped paragraph can still fit the root viewport. Measure the actual text.
            const box = sample.getBoundingClientRect()
            const nodes = document.createTreeWalker(sample, NodeFilter.SHOW_TEXT)
            const range = document.createRange()
            for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
              if (!node.textContent.trim() || node.parentElement.closest('svg')) continue
              range.selectNodeContents(node)
              for (const rect of range.getClientRects()) {
                if (
                  rect.width > 1 &&
                  (rect.left < box.left - 2 ||
                    rect.right > box.right + 2 ||
                    rect.top < box.top - 2 ||
                    rect.bottom > box.bottom + 2)
                )
                  issues.push('clipped type')
              }
            }
            if (id === 'd308a') {
              const widths = [...sample.querySelectorAll('.variants > *')].map((el) => {
                range.selectNodeContents(el)
                return range.getBoundingClientRect().width
              })
              if (widths.length !== 2 || widths[1] <= widths[0])
                issues.push('missing contextual alternate')
            }
            if (
              id === 'd334a' &&
              !/^[^\t\n]+\t\d\d:\d\d(\n[^\t\n]+\t\d\d:\d\d){2}$/.test(
                sample.querySelector('pre').textContent,
              )
            )
              issues.push('missing tab stops')
            if (id === 'd335a') {
              const word = sample.querySelector('p b')
              if (
                !word.textContent.includes('\u2011') ||
                word.getClientRects().length !== 1 ||
                getComputedStyle(word.parentElement).whiteSpace === 'nowrap'
              )
                issues.push('broken hyphenation')
            }
            if (
              id === 'd336a' &&
              (sample.querySelectorAll('wbr').length !== 3 ||
                /\s/.test(sample.querySelector('pre').textContent))
            )
              issues.push('unexpected spaces in file name')
            if (id === 'd341a') {
              const [first, last] = sample.querySelectorAll('[lang=ja] b span')
              if (
                !first ||
                !last ||
                first.getBoundingClientRect().bottom > last.getBoundingClientRect().top
              )
                issues.push('expected a two-line annotation')
            }
          }
          if (closeup) {
            if (document.documentElement.scrollHeight > innerHeight + 1) issues.push('vertical overflow')
            if (crop) {
              const target = document.querySelector(
                'main > .surface,section > .form,section > strong,section > svg',
              )
              const rect = target.getBoundingClientRect()
              if (
                !rect.width ||
                !rect.height ||
                rect.left < crop.left ||
                rect.top < crop.top ||
                rect.right > crop.left + crop.width ||
                rect.bottom > crop.top + crop.height
              )
                issues.push('clipped subject')
              if (
                document.querySelector('main > .legend').getBoundingClientRect().bottom > crop.top ||
                document.querySelector('#go').getBoundingClientRect().top < crop.top + crop.height
              )
                issues.push('caption or action inside thumbnail')
            }
          }
          if (getComputedStyle(document.body).backgroundColor !== canvas) issues.push('canvas')
          if (!getComputedStyle(document.body).fontFamily.includes('Plus Jakarta Sans'))
            issues.push('font')
          if (['g358a', 'e300a', 'g378a'].includes(id)) {
            const button = document.querySelector('main > button#go')
            const properties = getComputedStyle(button)
              .transitionProperty.split(',')
              .map((v) => v.trim())
            if (
              properties.includes('all') ||
              properties.includes('color') ||
              getComputedStyle(button).color !== 'rgb(255, 255, 255)' ||
              getComputedStyle(button).backgroundColor !== accent
            )
              issues.push('action must keep a white label over blue during hover')
          }
          if (id === 'e369a') {
            const slider = document.querySelector('#control')
            if (
              slider.max !== '2' ||
              slider.value !== '1' ||
              slider.getAttribute('aria-valuetext') !== '01:24'
            )
              issues.push('a single step must select one chapter')
          }
          const table = document.querySelector('table')
          const check = (table) => {
            for (const th of table.querySelectorAll('th')) {
              const style = getComputedStyle(th)
              if (style.color !== accent || style.backgroundColor !== second)
                issues.push('header colors')
            }
            if (!table.tHead) return
            const columns = [...table.tHead.rows[0].cells].reduce((n, c) => n + c.colSpan, 0)
            // A merged cell occupies its column on subsequent rows as well.
            for (const body of table.tBodies) {
              const until = Array(columns).fill(0)
              for (const [y, row] of [...body.rows].entries()) {
                let x = 0
                for (const cell of row.cells) {
                  while (until[x] > y) x++
                  for (let k = 0; k < cell.colSpan; k++, x++) {
                    if (x >= columns || until[x] > y) issues.push('overlapping or extra column')
                    until[x] = cell.rowSpan === 0 ? body.rows.length : y + cell.rowSpan
                  }
                }
                if (until.some((end) => end <= y || end > body.rows.length))
                  issues.push('column alignment')
              }
            }
          }
          if (table) {
            const checkAll = () => document.querySelectorAll('table').forEach(check)
            checkAll()
            const toggle = document.querySelector('#go[aria-pressed]')
            if (toggle) {
              toggle.click()
              checkAll()
              toggle.click()
              checkAll()
            }
          }
          if (id === 'a02a') {
            scrollTo(0, 500)
            if (
              table.rows.length !== 25 ||
              Math.abs(table.querySelector('th').getBoundingClientRect().top) > 1
            )
              issues.push('sticky header')
          }
          if (id === 'a06a') {
            const links = [...document.querySelectorAll('section a')]
            if (links.length !== 3 || links.some((a) => !document.querySelector(a.hash)))
              issues.push('chapter link')
            if (links.some((a) => getComputedStyle(a).backgroundColor !== signal))
              issues.push('chapter action color')
          }
          if (id === 'a09a') {
            const chapters = [...document.querySelectorAll('section .chapter')]
            if (
              chapters.length !== 3 ||
              chapters.some(
                (chapter, i) =>
                  !chapter.textContent.endsWith(`${i + 1} / 3`) ||
                  getComputedStyle(chapter).borderInlineStartColor !== signal,
              )
            )
              issues.push('reading position')
          }
          if (id === 'a29a') {
            const positions = [...document.querySelectorAll('section .panorama')]
            if (
              positions.length !== 3 ||
              positions.some((strip, i) => {
                const current = strip.querySelector('.current')
                return (
                  !strip.getAttribute('aria-label') ||
                  strip.childElementCount !== 3 ||
                  strip.querySelectorAll('.current').length !== 1 ||
                  strip.children[i] !== current ||
                  getComputedStyle(current).backgroundColor !== signal ||
                  current.offsetWidth <= strip.children[(i + 1) % 3].offsetWidth
                )
              })
            )
              issues.push('panorama position')
          }
          return issues
        },
        {
          id,
          accent: rgb(colors.get(id).accent),
          second: rgb(colors.get(id).second),
          canvas: rgb(colors.get(id).canvas),
          signal: rgb(colors.get(id).signal),
          closeup: closeups.has(id),
          crop: width === 900 && closeups.has(id) ? cardViewport('js', id) : null,
        },
      )
      assert.deepEqual(results, [], key + ' at ' + width + 'px ' + results.join(', '))
      if (id === 'a01b' || id === 'a03a') {
        for (const fraction of [0.5, 1, 0]) {
          await page.evaluate((value) => {
            scrollTo(0, Math.round((document.documentElement.scrollHeight - innerHeight) * value))
          }, fraction)
          await page.waitForFunction(
            ({ id, fraction }) => {
              if (id === 'a01b') {
                const current = document.querySelector('li[aria-current=step]')
                const dot = document.querySelector('circle.active')
                if (!dot || current !== document.querySelectorAll('li')[fraction * 2]) return false
                const coords = document.querySelector('#pin').getCTM()
                const expected = new DOMPoint(
                  dot.cx.baseVal.value,
                  dot.cy.baseVal.value,
                ).matrixTransform(dot.getCTM())
                return Math.hypot(coords.e - expected.x, coords.f - expected.y) < 1
              }
              const km = parseFloat(document.querySelector('strong').textContent.replace(',', '.'))
              const length = document.getElementById('line').getTotalLength()
              const remaining = parseFloat(document.getElementById('distance').style.strokeDashoffset)
              return (
                Math.abs(km - fraction * 12) < 0.1 && Math.abs(remaining / length + fraction - 1) < 0.01
              )
            },
            { id, fraction },
            { timeout: 5000 },
          )
        }
      }
      if (['b119b', 'b120b', 'b121b'].includes(id)) {
        const first = page.locator('.positions button').first()
        await first.focus()
        await first.press('End')
        await page.keyboard.press('ArrowLeft')
        const selected = page.locator('.positions button[aria-pressed=true]')
        assert.equal(await selected.count(), 1)
        assert.ok(
          await selected.evaluate(
            (el) => el === document.activeElement && el === el.parentElement.children[1],
          ),
        )
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.keyboard.press('Home')
        assert.equal(await first.getAttribute('aria-pressed'), 'true')
        await page.emulateMedia({ reducedMotion: 'no-preference' })
      }
      if (width === 900 && /^d39[034]a$/.test(id)) {
        await page.emulateMedia({ media: 'print' })
        try {
          assert.ok(await page.locator('.legend').isHidden())
          if (id === 'd390a') {
            assert.equal(await page.locator('table:visible').count(), 1)
            assert.equal(await page.locator('tbody tr:visible').count(), 30)
            assert.equal(
              await page.locator('thead:visible').evaluate((el) => getComputedStyle(el).display),
              'table-header-group',
            )
          }
          if (id === 'd393a') assert.ok(await page.locator('a[href="ridge.webp"]').isVisible())
          if (id === 'd394a') assert.match(await page.innerText('footer'), /Atlas 12/)
        } finally {
          await page.emulateMedia({ media: 'screen' })
        }
        if (id === 'd394a') assert.ok(await page.locator('footer').isHidden())
      }
      if (pinned.has(id) && width === 900)
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())))
      scenes++
    }
  }
  assert.deepEqual(errors, [])
  assert.ok(tables > 0 && ranges > 0 && scenes > 0)
  console.log({ packages: jobs.length, tables, ranges, scenes })
} finally {
  await browser.close()
}
