// Test the discovery flow with actual published IDs in both locales.
import assert from 'node:assert/strict'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { unzipSync, strFromU8 } from 'fflate'
import { launch, context, centerResult } from './browser.mjs'
import { projections } from '../examples/expansion/model.mjs'
import { checkLesson } from './lesson-outcomes.mjs'
import { sha } from '../scripts/manifest.mjs'
const source = JSON.parse(readFileSync('.generated/examples.json'))
const available = new Map(source.map(({ id, detail }) => [id, detail]))
const deliveryLessons = new Set([
  'H01-004',
  'H01-005',
  'H01-010',
  'H01-014',
  'H01-015',
  'H01-018',
  'H01-058',
  'H01-061',
  'H01-062',
  'H01-066',
  'H01-078',
  'H01-085',
  'H01-089',
  'H01-092',
  'H01-094',
  'H20-022',
  'H20-029',
])
const samples = [
  'H01-001',
  'H01-002',
  'H01-003',
  ...deliveryLessons,
  'H01-007',
  'H01-009',
  'H01-023',
  'H01-025',
  'H02-040',
  'H03-060',
  'H04-068',
  'H04-071',
  'H04-073',
  'H04-074',
  'H04-076',
  'H05-011',
  'H05-059',
  'H05-079',
  'H05-081',
  'H06-001',
  'H06-020',
  ...Array.from({ length: 14 }, (_, i) => 'H06-0' + (68 + i)),
  'H06-086',
  'H07-024',
  'H07-064',
  'H08-015',
  'H09-024',
  'H10-005',
  'H10-010',
  'H10-011',
  'H10-020',
  'H10-041',
  'H10-042',
  'H10-053',
  'H10-067',
  'H10-072',
  'H10-084',
  'H10-088',
  'H11-007',
  'H11-024',
  'H11-027',
  'H11-040',
  'H11-041',
  'H11-042',
  'H11-043',
  'H11-045',
  'H11-047',
  'H11-049',
  'H11-069',
  'H11-070',
  'H11-072',
  'H11-074',
  'H11-076',
  'H12-005',
  'H12-013',
  'H12-017',
  'H12-019',
  'H12-045',
  'H12-055',
  ...Array.from({ length: 8 }, (_, i) => 'H12-0' + (63 + i)),
  'H12-074',
  'H12-077',
  'H13-001',
  'H13-005',
  'H13-016',
  'H13-018',
  'H13-035',
  'H13-052',
  'H13-053',
  'H13-065',
  'H13-067',
  'H13-076',
  'H14-078',
  'H14-079',
  'H15-003',
  'H17-053',
  'H18-015',
  'H18-017',
  'H18-047',
  'H18-055',
  'H18-065',
  'H19-019',
  'H21-001',
  'H21-063',
  'H22-010',
]
const browser = await launch()
const folder = 'test-results/expansion-ui'
mkdirSync(folder, { recursive: true })
const report = []
// Inspect the ink, not the canvas box. A zoomed word can fit its canvas and still
// lose the space separating adjacent letters.
function inkBounds(frame) {
  return frame.locator('.art canvas').evaluate(async (el) => {
    await document.fonts.ready
    const { width, height } = el
    const { data } = el.getContext('2d').getImageData(0, 0, width, height)
    let x1 = width,
      x2 = 0,
      y1 = height,
      y2 = 0,
      count = 0,
      runs = 0,
      previous = false
    for (let x = 0; x < width; x++) {
      let marked = false
      for (let y = 0; y < height; y++) {
        if (data[(y * width + x) * 4 + 3] < 128) continue
        marked = true
        count++
        x1 = Math.min(x1, x)
        x2 = Math.max(x2, x)
        y1 = Math.min(y1, y)
        y2 = Math.max(y2, y)
      }
      if (marked && !previous) runs++
      previous = marked
    }
    return {
      runs,
      count,
      width: x2 - x1,
      height: y2 - y1,
      margin: Math.min(x1, y1, width - x2, height - y2),
    }
  })
}
async function checkTypeInput(page, frame, id, touch) {
  const range = frame.locator('#control')
  const canvas = frame.locator('canvas')
  if (id === 'd372a') {
    const panel = frame.locator('.art[role=region]')
    const initial = await inkBounds(frame)
    const peak = await panel.evaluate(async (el) => {
      el.scrollTo({ top: el.scrollHeight, behavior: 'instant' })
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      return document.querySelector('#control').valueAsNumber
    })
    assert.ok(peak > 0)
    await frame.locator('#value').filter({ hasText: /^0%$/ }).waitFor()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    try {
      await range.press('End')
      const tall = await inkBounds(frame)
      assert.ok(tall.height > initial.height * 2 && Math.abs(tall.width - initial.width) < 4)
      assert.equal(
        await panel.evaluate(async (el) => {
          el.scrollTo({ top: 0, behavior: 'instant' })
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          return el.scrollTop
        }),
        0,
      )
      assert.equal(await range.inputValue(), '100')
    } finally {
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
    return
  }
  const { width, height } = await canvas.boundingBox()
  for (const x of [0.2, 0.8]) {
    const position = { x: width * x, y: height * (1 - x) }
    if (touch) await canvas.tap({ position })
    else await canvas.hover({ position })
    assert.ok(Math.abs(Number(await range.inputValue()) - x * 100) <= 1)
    if (id === 'd373a')
      assert.ok(Math.abs(Number(await frame.locator('#weight').inputValue()) - (200 + x * 600)) <= 10)
  }
  if (id === 'd373a') {
    const weight = frame.locator('#weight')
    await weight.press('Home')
    const thin = await inkBounds(frame)
    await weight.press('End')
    const bold = await inkBounds(frame)
    assert.ok(bold.count > thin.count * 1.5)
    await range.press('Home')
    assert.ok((await inkBounds(frame)).width < bold.width * 0.7)
  } else {
    await range.press('Home')
    const left = await canvas.evaluate((el) => el.toDataURL())
    await range.press('End')
    assert.notEqual(await canvas.evaluate((el) => el.toDataURL()), left)
  }
}
// Each channel has 100 bars. Sample their full heights instead of comparing
// PNG encodings, as canvas readback can change edge antialiasing in Chrome.
function sampleMix(frame) {
  return frame.locator('canvas').evaluate(async (canvas) => {
    await document.fonts.ready
    const ctx = canvas.getContext('2d')
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
    return [96, 256, 416].map((y) =>
      Array.from({ length: 100 }, (_, index) => {
        const x = 132 + index * 7
        let alpha = 0
        for (let row = y - 69; row < y + 69; row++) alpha += data[(row * canvas.width + x) * 4 + 3]
        return alpha / 255
      }),
    )
  })
}
function checkChannel(actual, expected) {
  assert.ok(
    actual.every((level, i) => Math.abs(level - expected[i]) <= 1),
    'Channel shape changed',
  )
}
async function checkAction(page, frame, id, touch) {
  const button = frame.locator('#go')
  const output = frame.locator('output')
  const first = await output.innerText()
  if (['p368a', 'p370a', 'p375a'].includes(id)) {
    await button.focus()
    await page.keyboard.down('Space')
    try {
      assert.equal(await button.getAttribute('aria-pressed'), 'true')
      assert.notEqual(await output.innerText(), first)
      if (id === 'p368a') await frame.locator('output', { hasText: /× [3-9]/ }).waitFor()
    } finally {
      await page.keyboard.up('Space')
    }
    assert.equal(await button.getAttribute('aria-pressed'), 'false')
    if (id !== 'p368a') assert.equal(await output.innerText(), first)
    if (touch) await button.tap()
    else {
      await button.hover()
      await page.mouse.down()
      try {
        assert.equal(await button.getAttribute('aria-pressed'), 'true')
        await page.mouse.move(2, 2)
      } finally {
        await page.mouse.up()
      }
    }
    // On release outside the iframe the parent cancels the press over MessageChannel.
    await frame.locator('#go[aria-pressed="false"]').waitFor({ timeout: 800 })
    assert.equal(await button.getAttribute('aria-pressed'), 'false')
    const after = await output.innerText()
    if (id === 'p368a') {
      await page.waitForTimeout(250)
      assert.equal(await output.innerText(), after, 'Repeat must stop on release')
    } else assert.equal(after, first)
    return
  }
  const activate = () => (touch ? button.tap() : button.press('Enter'))
  if (id === 'p372a') await button.press('Control+s')
  else await activate()
  assert.notEqual(await output.innerText(), first)
  if (id === 'p369a') assert.equal(await frame.locator('#target').isVisible(), true)
  const tracks = frame.locator('.queue > *')
  if (id === 'p377a') assert.deepEqual(await tracks.allTextContents(), ['A', 'C', 'B'])
  if (id === 'p379a') assert.deepEqual(await tracks.allTextContents(), ['A'])
  if (id === 'p380a') {
    await page.waitForTimeout(280)
    await activate()
    assert.match(await output.innerText(), /^\d+ BPM$/)
    return
  }
  if (id === 'p374a') {
    assert.deepEqual(await tracks.allTextContents(), ['A', 'B', 'C'])
    assert.equal(await frame.locator('.queue > .playing').count(), 3)
    await activate()
    assert.deepEqual(await tracks.allTextContents(), ['A', 'A', 'A'])
    assert.equal(await frame.locator('.queue > .playing').count(), 1)
  }
  await activate()
  assert.equal(await output.innerText(), first)
  if (id === 'p374a') assert.deepEqual(await tracks.allTextContents(), ['A', 'B', 'C'])
  if (id === 'p369a') assert.equal(await frame.locator('#target').isVisible(), false)
}
try {
  for (const [lang, width] of [
    ['id', 1440],
    ['en', 390],
  ]) {
    const { page, ctx, errors } = await context(browser, width, width > 400 ? 900 : 844, {
      hasTouch: width < 400,
    })
    try {
      page.setDefaultTimeout(18000)
      const gallery = lang === 'id' ? '/id/galeri' : '/en/gallery'
      await page.goto(gallery)
      const search = page.locator('#search')
      for (const key of samples) {
        const item = projections.find((r) => r.key === key)
        const { id } = item
        console.log('Checking', lang, key, id)
        const detail = available.get(lang + '-' + id)
        const impl = detail.implementations[0]
        const q =
          key === 'H01-001'
            ? 'lazy loading'
            : key === 'H01-025'
              ? 'skull loading'
              : key === 'H02-040'
                ? lang === 'id'
                  ? 'tema website'
                  : 'web theme'
                : item.name
        await search.fill(q)
        const row = page.locator('a.result[data-id="' + id + '"]')
        await row.waitFor()
        await centerResult(row)
        if (key === 'H01-001' || key === 'H02-040') {
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
          await page.waitForFunction(() =>
            [...document.querySelectorAll('a.result img')]
              .slice(0, 3)
              .every((i) => i.complete && i.naturalWidth),
          )
          await page.screenshot({
            path: folder + '/' + lang + '-' + key + '-search.png',
            animations: 'disabled',
          })
        }
        if (width > 400) {
          // Keep the previous modal's pointer away from the grid during keyboard navigation.
          await page.mouse.move(0, 0)
          await search.press('Tab')
          await centerResult(row)
          await row.focus()
          assert.ok(await row.evaluate((el) => el.matches(':focus-visible')))
          await page.waitForSelector('a.result[data-id="' + id + '"] video.playing')
          assert.equal(await row.locator('video').evaluate((video) => video.muted), true)
          await page.keyboard.press('Enter')
        } else await row.tap()
        await page.waitForSelector('#viewer:modal #frame iframe:visible')
        const frame = page.frameLocator('#frame iframe')
        const main = frame.locator('main')
        await main.waitFor()
        assert.equal(await page.locator('iframe').count(), 1)
        assert.equal(await page.locator('video').count(), 0)
        assert.equal(await page.textContent('#pattern-name'), detail.name)
        assert.equal(await page.locator('#frame iframe').getAttribute('sandbox'), 'allow-scripts')
        assert.equal(await page.locator('#stage').getAttribute('data-mode'), detail.previewMode)
        if (detail.previewMode === 'auto') {
          await page.waitForSelector('#stage[data-state=ended]')
          if (id === 'd367a' || id === 'd370a') {
            const ink = await inkBounds(frame)
            assert.ok(ink.margin >= 30, id)
            // The width study has two vertical guides and five distinct letters.
            assert.equal(ink.runs, id === 'd370a' ? 2 : 7, id)
          }
          if (key === 'H06-001') {
            const letters = await frame.locator('strong span').evaluateAll((nodes) =>
              nodes.map((node) => {
                const { x, y } = node.getBoundingClientRect()
                return { x, y }
              }),
            )
            assert.ok(letters.length > 1)
            assert.ok(
              letters.every(
                ({ x, y }, i) => Math.abs(y - letters[0].y) <= 1 && (!i || x > letters[i - 1].x),
              ),
              'Button copy must stay on one line',
            )
          }
          const slots = frame.locator('strong > span')
          const mask = ['•', '•', '•', '•', '•']
          if (key === 'H06-086') assert.deepEqual(await slots.allTextContents(), mask)
          await page.click('#replay')
          if (key === 'H06-086') {
            await frame.locator('strong .current').waitFor()
            const letters = await slots.allTextContents()
            assert.equal(letters.length, 5)
            assert.equal(letters.filter((letter) => letter !== '•').length, 1)
            const index = letters.findIndex((letter) => letter !== '•')
            assert.equal(letters[index], 'Atlas'[index])
          }
          await page.waitForSelector('#stage[data-state=ended]')
          if (key === 'H06-086') assert.deepEqual(await slots.allTextContents(), mask)
        } else if (detail.previewMode === 'interactive') {
          const range = frame.locator('#control')
          if (deliveryLessons.has(key)) {
            await checkLesson(frame, id)
          } else if (['d372a', 'd373a', 'd375a'].includes(id)) {
            await checkTypeInput(page, frame, id, width < 400)
          } else if (/^p(36[7-9]|37\d|380)a$/.test(id)) {
            await checkAction(page, frame, id, width < 400)
          } else if (id === 's352a') {
            const input = frame.locator('#entry')
            assert.equal(await input.getAttribute('data-example'), 'Nia Putri')
            await input.fill('Nia Putri')
            assert.equal(await frame.locator('output').innerText(), 'Atlas · Nia Putri')
          } else if (id === 'e308a') {
            const branch = frame.locator('details')
            assert.equal(await branch.locator('img').count(), 0)
            for (const open of [true, false, true]) {
              await branch.locator('summary').press('Enter')
              await branch.locator('img').waitFor({ state: open ? 'visible' : 'hidden' })
              assert.equal(await branch.locator('img').count(), 1)
            }
          } else if (id === 'e369a' || id === 'e370a') {
            const query = frame.locator('#query')
            await query.fill('zzzzzzzz')
            assert.equal(await frame.locator('.current').count(), 0)
            assert.equal(
              await frame.locator('#value').textContent(),
              lang === 'id' ? 'Tidak ditemukan' : 'No match',
            )
            await query.fill(
              id === 'e369a' ? (lang === 'id' ? 'Gulir' : 'Scroll') : lang === 'id' ? 'kode' : 'code',
            )
            assert.equal(
              await frame.locator('.current b').textContent(),
              id === 'e369a' ? '01:24' : '04:33',
            )
            await range.press('Home')
            assert.equal(await query.inputValue(), '')
            assert.equal(
              await frame.locator('.current b').textContent(),
              id === 'e369a' ? '00:00' : '00:04',
            )
          } else if (id === 'j339a') {
            const all = frame.locator('.checks input').first()
            assert.equal(await all.evaluate((el) => el.indeterminate), true)
            await all.press('Space')
            assert.equal(await frame.locator('input:checked').count(), 3)
            await all.press('Space')
            assert.equal(await frame.locator('input:checked').count(), 0)
          } else if (id === 'j340a') {
            const field = frame.locator('input')
            for (const tag of ['Motion', 'motion', '<test>', 'Web', 'extra']) {
              await field.fill(tag)
              await field.press('Enter')
            }
            assert.deepEqual(await frame.locator('.scale span').allTextContents(), [
              'UI',
              'UX',
              'Motion',
              '<test>',
              'Web',
            ])
            assert.equal(await frame.locator('test').count(), 0)
            assert.equal(await field.inputValue(), 'extra')
            await frame.locator('#reset').click()
            assert.deepEqual(await frame.locator('.scale span').allTextContents(), ['UI', 'UX'])
            assert.equal(await field.inputValue(), 'Motion')
          } else if (id === 'j341a') {
            const select = frame.locator('select')
            await select.selectOption('Bogor')
            await select.selectOption('Jakarta')
            const result = frame.locator('.views:not([aria-busy]) output:visible')
            await result.waitFor()
            assert.match(await result.textContent(), /Jakarta/)
            assert.deepEqual(await frame.locator('.scale:visible span').allTextContents(), [
              'GMR',
              'PSE',
            ])
          } else if (id === 'j344a') {
            assert.equal(await frame.locator('.unavailable:visible').count(), 1)
            await frame.locator('button').last().click()
            assert.equal(await frame.locator('.unavailable:visible').count(), 0)
            assert.equal(await frame.locator('.scale:visible .mark').count(), 2)
          } else if (id === 'j346a' || id === 'j348a') {
            const boxes = frame.locator('input')
            await boxes.last().click()
            await boxes.nth(1).click()
            if (id === 'j346a') {
              assert.equal(await boxes.nth(1).isChecked(), false)
              assert.equal(await frame.locator('input:checked').count(), 2)
              await boxes.first().click()
              await boxes.nth(1).click()
              assert.equal(await frame.locator('output').textContent(), 'JS · CSS')
            } else assert.equal(await frame.locator('output').textContent(), '1. A · 2. C · 3. B')
          } else if (id === 'h314a') {
            const stops = frame.locator('nav button')
            const offset = () => frame.locator('nav').evaluate((el) => el.scrollTop)
            assert.equal(await offset(), 0)
            await stops.first().press('End')
            assert.ok((await offset()) > 0)
            assert.ok(await stops.last().evaluate((el) => el.matches(':focus-visible')))
            assert.equal(await frame.locator('[aria-current]').getAttribute('data-place'), '0')
            if (width < 400) await stops.last().tap()
            else await stops.last().press('Enter')
            assert.equal(await frame.locator('output').textContent(), lang === 'id' ? 'Kota' : 'City')
            await stops.last().press('Home')
            assert.equal(await offset(), 0)
            await stops.first().press('ArrowDown')
            await page.keyboard.press('Enter')
            assert.equal(
              await frame.locator('output').textContent(),
              lang === 'id' ? 'Lembah' : 'Valley',
            )
          } else if (id === 'h322a') {
            await frame.locator('input').fill('/Docs//UI/<h1>')
            assert.deepEqual(await frame.locator('.crumbs span').allTextContents(), [
              'Docs',
              'UI',
              '<h1>',
            ])
            assert.equal(await frame.locator('.crumbs h1').count(), 0)
          } else if (id === 'h326a') {
            const go = frame.locator('#go')
            await go.press('Enter')
            assert.equal(await go.textContent(), 'Ctrl + C')
            await go.press('Control+c')
            assert.equal(await frame.locator('kbd.mark').count(), 2)
            await go.click()
            assert.equal(await go.textContent(), 'Ctrl + K')
          } else if (id === 'h328a') {
            const go = frame.locator('#go')
            const keys = frame.locator('kbd')
            await go.press('Shift+p')
            assert.deepEqual(await keys.allTextContents(), ['Alt', 'J'])
            await go.click()
            await go.press('Shift+p')
            assert.deepEqual(await keys.allTextContents(), ['Shift', 'P'])
            await go.click()
            await go.evaluate((el) => el.blur())
            await go.press('Shift+a')
            assert.deepEqual(await keys.allTextContents(), ['Shift', 'P'])
          } else if (id === 'k319a') {
            for (const [key, expected] of [
              ['Home', 0],
              ['End', 10],
            ]) {
              await range.press(key)
              assert.equal(await frame.locator('.pieces .mark').count(), expected)
            }
            assert.match(await frame.locator('#count').textContent(), /^129 /)
          } else if (id === 'k329a') {
            const items = frame.locator('.matches:visible div')
            assert.equal(await items.count(), 3)
            await frame.locator('.choices button').last().click()
            assert.equal(await items.count(), 2)
            assert.match(await items.first().textContent(), /Atlas × 2/)
          } else if (/^k(33[7-9]|34[0-4])a$/.test(id)) {
            const map = frame.locator('canvas')
            const box = await map.boundingBox()
            for (const fraction of [0.2, 0.8]) {
              const position = { x: box.width * fraction, y: box.height * 0.5 }
              if (width < 400) await map.tap({ position })
              else await map.hover({ position })
              assert.ok(Math.abs(Number(await range.inputValue()) - fraction * 100) <= 1)
              assert.equal(
                await map.getAttribute('aria-label'),
                await range.getAttribute('aria-valuetext'),
              )
            }
            await checkLesson(frame, id)
          } else if (id === 'k348a') {
            const field = frame.locator('input')
            await field.fill('6-2')
            assert.equal(await field.getAttribute('aria-invalid'), 'true')
            await field.fill('3 – 5')
            assert.equal(await field.getAttribute('aria-invalid'), 'false')
            assert.deepEqual(await frame.locator('.mark').allTextContents(), ['3', '4', '5'])
          } else if (id === 'k351a') {
            const feed = frame.locator('.feed')
            assert.equal(await frame.locator('output').textContent(), '3 / 12')
            assert.equal(await feed.evaluate((el) => el.scrollTop), 0)
            await feed.evaluate((el) => {
              el.scrollTop = el.scrollHeight
            })
            await frame.locator('.feed div:nth-child(6)').waitFor()
            assert.equal(await frame.locator('.feed div').count(), 6)
            await frame.locator('#go').click()
            assert.equal(await frame.locator('.feed div').count(), 9)
            await feed.press('End')
            await frame.locator('.feed div:nth-child(12)').waitFor()
            await frame.locator('#go').click()
            assert.equal(await frame.locator('output').textContent(), '3 / 12')
            assert.equal(await feed.evaluate((el) => el.scrollTop), 0)
          } else if (['H11-007', 'H11-024', 'H11-072', 'H11-076'].includes(key)) {
            const field = frame.locator('#entry')
            const [invalid, valid, expected] = {
              'H11-007': ['-1', '0,75', '750 g'],
              'H11-024': ['0D', '6D', '6D'],
              'H11-072': ['2008-05-19', '2008-05-18', '18'],
              'H11-076': ['41', '40', '100%'],
            }[key]
            await field.fill(invalid)
            assert.equal(await field.getAttribute('aria-invalid'), 'true')
            assert.match(await frame.locator('#feedback').innerText(), /^! /)
            await field.fill(valid)
            assert.equal(await field.getAttribute('aria-invalid'), 'false')
            assert.ok((await frame.locator('.sample').innerText()).includes(expected))
            if (key === 'H11-024') assert.equal(await frame.locator('.scale .mark').innerText(), '6D')
          } else if (key === 'H11-070') {
            const button = frame.locator('#go')
            await button.press('Enter')
            assert.equal(await button.getAttribute('aria-pressed'), 'true')
            assert.equal(await frame.locator('.value').textContent(), 'ABC')
            await button.press('Space')
            assert.equal(await frame.locator('.value').textContent(), 'Abc')
          } else if (['H11-069', 'H11-074', 'H18-015', 'H18-017'].includes(key)) {
            const field = frame.locator('input,textarea')
            const output = frame.locator('output')
            const original = await output.innerText()
            const [value, match] = {
              'H11-069': ['ayu@gmail.com', /^ayu@gmail\.com$/],
              'H11-074': ['15:00', /tersedia|available/],
              'H18-015': ['*Atlas*', /^2$/],
              'H18-017': ['([)]', /^×/],
            }[key]
            await field.fill(value)
            const text = await output.innerText()
            assert.notEqual(text, original)
            assert.match(text, match)
          } else if (['l351a', 'l352a', 'l364a', 'l366a', 'l375a', 's434a', 'e428a'].includes(id)) {
            const preview = frame.locator('[data-view]:visible')
            const choices = frame.locator('.choices button')
            const first = await preview.innerText()
            await choices.nth(1).press('Enter')
            assert.equal(await choices.nth(1).getAttribute('aria-pressed'), 'true')
            assert.notEqual(await preview.innerText(), first)
            if (id === 'e428a') {
              assert.match(first, /Seed 24/)
              assert.match(await preview.innerText(), /Seed 67/)
              assert.equal(await preview.locator('img').getAttribute('src'), 'valley.webp')
            }
            if (id === 'l351a' || id === 'l352a')
              assert.deepEqual(
                await preview.locator('.widget b').allTextContents(),
                id === 'l351a' ? ['2 425', '394'] : ['360', '96'],
              )
            if (id === 'l364a') {
              const header = lang === 'id' ? 'Bulan,Jumlah' : 'Month,Count'
              const csv = header + '\nJan,64\nFeb,32'
              for (const [i, delimiter] of [
                [1, ';'],
                [2, '\t'],
                [0, ','],
              ]) {
                if (i !== 1) await choices.nth(i).press('Enter')
                const code = preview.locator('pre code')
                assert.equal(await code.textContent(), csv.replaceAll(',', delimiter))
                assert.equal(await code.innerText(), csv.replaceAll(',', delimiter))
              }
            }
            if (id === 'l366a' || id === 'l375a')
              assert.equal(
                await preview.locator('th').first().innerText(),
                lang === 'id' ? 'Bulan' : 'Month',
              )
            if (id === 's434a') assert.match(await preview.locator('strong').innerText(), /Nia!$/)
            await choices.first().press('Space')
            assert.equal(await preview.innerText(), first)
          } else if (await range.count()) {
            const before = await range.inputValue()
            await range.press('ArrowRight')
            assert.notEqual(await range.inputValue(), before)
            if (key === 'H14-078' || key === 'H14-079') {
              await range.press('Home')
              const label = () => range.getAttribute('aria-valuetext')
              if (key === 'H14-079') {
                const pin = frame.locator('#pin')
                if (width > 400) await pin.press('Enter')
                else await pin.tap()
                await range.press('End')
                assert.match(await label(), /1 · 82, Δ -21$/)
              } else {
                assert.match(await label(), /82, .+ 12$/)
                await range.press('End')
                assert.match(await label(), /61, .+ 22$/)
              }
            }
            if (key === 'H03-060') {
              const hues = new Set()
              await range.press('Home')
              for (let i = 0; i < 11; i++) {
                const ratio = await frame.locator('.lab output').innerText()
                assert.ok(Number.parseFloat(ratio) >= 4.5, ratio)
                hues.add(
                  await frame.locator('strong').evaluate((el) => getComputedStyle(el).backgroundColor),
                )
                if (i < 10) await range.press('PageUp')
              }
              assert.ok(hues.size > 2, 'The hue must actually change')
            }
            if (key === 'H18-065') {
              const screen = frame.locator('.page')
              await range.press('Home')
              const start = await screen.boundingBox()
              await range.press('End')
              const end = await screen.boundingBox()
              assert.ok(end.width > start.width)
              assert.equal(await frame.locator('#value').textContent(), Math.round(end.width) + ' px')
            }
            if (key === 'H11-027') {
              await range.press('Home')
              const point = frame.locator('.map i')
              const start = await point.boundingBox()
              await range.press('End')
              assert.ok((await point.boundingBox()).x > start.x)
              assert.equal(await frame.locator('#value').textContent(), '50 m')
            }
            if (key.startsWith('H10-')) {
              const state = async () =>
                main.evaluate((root) => {
                  const styles = (selector) => getComputedStyle(root.querySelector(selector))
                  const mask = root.querySelector('.subject-mask')
                  if (mask) {
                    if (styles('.subject-mask').filter !== 'none')
                      throw Error('Blur must stay behind the subject')
                    return styles('img').filter
                  }
                  if (root.querySelector('.flash')) return styles('.flash').opacity
                  if (root.querySelector('.plot'))
                    return root.querySelector('polyline').getAttribute('points')
                  if (root.querySelector('.edited')) return styles('.edited').filter
                  if (root.querySelector('.edit')) return styles('.edit img').opacity
                  if (root.querySelector('canvas')) return root.querySelector('canvas').toDataURL()
                  if (root.querySelector('.film'))
                    return [...root.querySelectorAll('.film i')].findIndex((el) =>
                      el.classList.contains('chosen'),
                    )
                  return root.querySelector('.names b').textContent
                })
              await range.press('Home')
              const first = await state()
              await range.press('End')
              const last = await state()
              assert.notEqual(first, last, id + ' must change the example, not just its value label')
              await range.press('Home')
              assert.equal(await state(), first)
            }
          } else if (await frame.locator('#go').count()) {
            const button = frame.locator('#go')
            const mix = id === 'e395a' ? await sampleMix(frame) : null
            if (id === 'g310a') await frame.locator('#arrival').fill('2027-07-23')
            if (id === 'l304a') await frame.locator('td input').fill('42')
            if (id === 'l334a')
              assert.equal(
                await frame.locator('tbody tr:nth-child(2) td:nth-child(2)').textContent(),
                '··Feb··',
              )
            if (id === 'g358a') assert.equal(await frame.locator('.items i').count(), 4)
            if (id === 'g378a') assert.equal(await frame.locator('.keys').isVisible(), false)
            if (id === 'e302a') {
              const list = frame.locator('.photos')
              await list.evaluate((el) => {
                el.scrollTop = el.children[1].offsetTop - el.children[0].offsetTop
              })
              await frame.locator('#scene', { hasText: lang === 'id' ? 'Danau' : 'Lake' }).waitFor()
            }
            if (width > 400) await button.press('Enter')
            else await button.tap()
            if (id === 'e301a') {
              const tile = frame.locator('.photo:nth-child(2)[data-ready]')
              await tile.waitFor()
              assert.match(
                await tile.evaluate((el) => getComputedStyle(el).backgroundImage),
                /coast\.webp/,
              )
              assert.equal(await tile.locator('img').count(), 0)
            } else if (id === 'e302a') {
              await frame.locator('.photo:nth-child(3) img').waitFor()
              assert.equal(await frame.locator('output').textContent(), '3 / 3')
              await frame
                .locator('#scene', { hasText: lang === 'id' ? 'Pegunungan' : 'Mountains' })
                .waitFor()
            } else if (key === 'H01-001')
              await frame.locator('.photos').evaluate((el) => {
                if (el.scrollTop <= 0) throw Error('Next image did not scroll')
              })
            else if (key === 'H01-007') {
              await frame.locator('.photos').evaluate((el) => {
                if (el.scrollLeft <= 0) throw Error('Carousel did not advance')
              })
              await frame.locator('.photo:nth-child(3) img').waitFor()
            } else {
              assert.equal(await button.getAttribute('aria-pressed'), 'true')
              if (mix) {
                const [a, b, c] = await sampleMix(frame)
                for (const channel of mix) {
                  assert.ok(Math.max(...channel) > 120 && Math.min(...channel) < 10)
                }
                assert.ok(
                  [...a, ...c].every((level) => level > 1 && level < 3),
                  'Expected dim A and C',
                )
                checkChannel(b, mix[1])
                await button.press('Enter')
                assert.equal(await button.getAttribute('aria-pressed'), 'false')
                const restored = await sampleMix(frame)
                for (const [i, channel] of restored.entries()) checkChannel(channel, mix[i])
              }
              if (id === 'g310a') {
                assert.match(await frame.locator('output').innerText(), /23 .* 2027/)
                await button.press('Enter')
                assert.equal(await frame.locator('#arrival').inputValue(), '2027-07-23')
              }
              if (id === 'l300a')
                assert.equal(await frame.locator('tbody tr:first-child td').first().innerText(), 'B')
              if (id === 'l304a') {
                const input = frame.locator('td input')
                assert.ok(await input.isDisabled())
                await button.press('Enter')
                assert.ok(await input.isEnabled())
                assert.equal(await input.inputValue(), '42')
              }
              if (id === 'l315a')
                assert.deepEqual(await frame.locator('td').allTextContents(), ['32', '48', '64'])
              if (id === 'l317a') assert.equal(await frame.locator('td.changed').innerText(), '64')
              if (id === 'l334a') {
                assert.equal(await frame.locator('td.changed').textContent(), 'Feb')
                assert.match(await frame.locator('output').textContent(), /^4 /)
              }
              if (key === 'H01-023') {
                assert.equal(await frame.locator('.base').isVisible(), false)
                assert.match(await frame.locator('output').textContent(), /2 \/ 2$/)
                assert.ok(
                  await frame
                    .locator('picture img')
                    .evaluate((el) => el.complete && el.naturalWidth > 0),
                )
                await button.press('Enter')
                assert.equal(await frame.locator('.base').isVisible(), true)
                assert.match(await frame.locator('output').textContent(), /1 \/ 2$/)
              }
              if (id === 'g358a') {
                assert.equal(await frame.locator('.items i').count(), 5)
                assert.equal(
                  await frame
                    .locator('.items')
                    .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length),
                  3,
                )
                await button.press('Enter')
                assert.equal(await frame.locator('.items i').count(), 4)
              }
              if (id === 'g378a') assert.ok(await frame.locator('.keys').isVisible())
              if (id === 'g380a')
                assert.ok(
                  await main.evaluate((root) => {
                    const box = (q) => root.querySelector(q).getBoundingClientRect()
                    return (
                      box('.land').width > 0 &&
                      box('.land').right <= box('.hinge').left &&
                      box('.dots').left >= box('.hinge').right
                    )
                  }),
                )
              if (key === 'H18-047') {
                const layer = frame.locator('.layers span').nth(1)
                assert.equal(await layer.isVisible(), false)
                await button.press('Enter')
                assert.equal(await layer.isVisible(), true)
              }
            }
          } else if (await frame.locator('select').count())
            await frame.locator('select').selectOption({ index: 1 })
          else if (await frame.locator('button').count()) await frame.locator('button').nth(1).click()
          else await frame.locator('input,textarea').first().fill('Atlas')
        }
        assert.ok(
          await main.evaluate(
            (el) =>
              el.ownerDocument.documentElement.scrollWidth <=
              el.ownerDocument.documentElement.clientWidth + 1,
          ),
          id,
        )
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), id)
        if (['H01-007', 'H01-025', 'H02-040', 'H18-047', 'H18-055'].includes(key))
          await page.screenshot({
            path: folder + '/' + lang + '-' + key + '-demo.png',
            animations: 'disabled',
          })
        await page.click('#tab-code')
        await page.waitForSelector('#zip:visible')
        assert.equal(await page.locator('iframe').count(), 0)
        const url = await page.getAttribute('#zip', 'href')
        assert.ok(url.includes('/' + lang + '/' + id + '/' + impl.revision + '/'))
        const response = await page.request.get(url)
        assert.ok(response.ok())
        const bytes = await response.body()
        assert.equal(sha(bytes), impl.archiveHash)
        const files = unzipSync(bytes)
        assert.ok(strFromU8(files['index.html']).includes('lang="' + lang + '"'))
        if (id === 'm304a') {
          const digests = [...strFromU8(files['index.html']).matchAll(/data-sha256="([a-f0-9]{64})"/g)]
          assert.deepEqual(
            digests.map((match) => match[1]),
            ['valley.webp', 'ridge.webp'].map((name) => sha(files[name])),
          )
        }
        await response.dispose()
        await page.click('#tab-usage')
        await page.waitForSelector('#usage:visible')
        assert.ok((await page.innerText('#usage')).includes(detail.why))
        await page.keyboard.press('Escape')
        await row.waitFor()
        await page.waitForSelector('#viewer', { state: 'hidden' })
        assert.equal(await search.inputValue(), q)
        report.push({
          id,
          key,
          lang,
          width,
          query: q,
          revision: impl.revision,
          mode: detail.previewMode,
        })
        console.log(lang, id, key, detail.previewMode)
      }
      assert.deepEqual(errors, [])
    } finally {
      await ctx.close()
    }
  }
} finally {
  await browser.close()
  writeFileSync(folder + '/result.json', JSON.stringify(report, null, 2))
}
assert.equal(report.length, samples.length * 2)
