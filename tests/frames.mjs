import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { launch, context } from './browser.mjs'
import { capture } from './capture.mjs'
import { exerciseControls } from './controls.mjs'
import { checkOutcome } from './outcomes.mjs'
import { curated } from '../examples/v8/release.mjs'
import { actionKey, interact as exerciseCurated } from './curated-actions.mjs'
const curatedKeys = new Map(curated.map((example) => [example.id, actionKey(example)]))
const queue = JSON.parse(readFileSync('.generated/examples.json'))
  .flatMap(({ detail }) =>
    detail.implementations.map((impl) => ({
      id: detail.id,
      locale: detail.locale,
      engine: impl.engine,
      revision: impl.revision,
      title: detail.title,
      trigger: detail.trigger,
      mode: detail.previewMode,
    })),
  )
  .filter((j) => !process.env.ONLY_EXAMPLES || new RegExp(process.env.ONLY_EXAMPLES).test(j.id))
const total = queue.length
assert.ok(total > 0)
const workers = Number(process.env.FRAME_WORKERS || 3)
assert.ok(Number.isInteger(workers) && workers >= 1 && workers <= 3, 'Use 1 to 3 frame workers')
const browser = await launch()
const engineName = browser.browserType().name()
const passed = [],
  failures = []
async function interact(frame, id, engine, page) {
  const one = (q) => frame.locator(q).first()
  const read = (q) => one(q).textContent()
  const x = (q) => one(q).evaluate((el) => Math.round(el.getBoundingClientRect().left))
  switch (id) {
    case 'q51a': {
      const controls = frame.locator('#controls button')
      const night = frame.locator('.reading.night')
      await page.emulateMedia({ colorScheme: 'light' })
      await controls.nth(0).click()
      await night.waitFor()
      assert.ok(await night.evaluate((article) =>
        getComputedStyle(article.querySelector('small')).color === getComputedStyle(article).color,
      ))
      await controls.nth(1).press('Enter')
      await page.emulateMedia({ colorScheme: 'dark' })
      await frame.locator('.reading:not(.night)').waitFor()
      await controls.nth(2).press('Space')
      await night.waitFor()
      await page.emulateMedia({ colorScheme: 'light' })
      await frame.locator('.reading:not(.night)').waitFor()
      assert.equal(await controls.nth(2).getAttribute('aria-pressed'), 'true')
      assert.equal(await frame.locator('#controls [aria-pressed=true]').count(), 1)
      break
    }
    case 'c03a': {
      const value = () => frame.locator('output:visible').innerText()
      assert.equal(await value(), '0%')
      if (engine === 'css') {
        const boxes = frame.locator('input')
        for (const [i, index] of [3, 1, 0, 2].entries()) {
          await boxes.nth(index).press('Space')
          assert.equal(await value(), (i + 1) * 25 + '%')
          assert.equal(await frame.locator('progress:visible').getAttribute('value'), String(i + 1))
        }
        await boxes.nth(1).press('Space')
        assert.equal(await value(), '75%')
        await one('button').press('Enter')
      } else {
        for (const percent of [25, 50, 75, 100, 0]) {
          await one('#go').press('Enter')
          assert.equal(await value(), percent + '%')
        }
      }
      assert.equal(await value(), '0%')
      break
    }
    case 'g98a': {
      const save = one('#go')
      const cards = frame.locator('.cards button')
      await cards.nth(1).click()
      await save.click()
      assert.ok(
        await save.evaluate(
          (el) => el.getBoundingClientRect().width > el.parentElement.clientWidth * 0.98,
        ),
      )
      assert.equal(await read('#go').then((t) => t.trim().slice(-1)), '2')
      assert.match(await read('[role=status]'), /Garis, Titik|Lines, Dots/)
      await cards.first().click()
      await cards.nth(1).click()
      assert.equal(await save.isDisabled(), true)
      await cards.last().press('Space')
      await save.click()
      assert.match(await read('[role=status]'), /Pola|Pattern/)
      break
    }
    case 'd19a':
      await one('#go').dblclick()
      assert.equal(await read('#digit'), '2')
      await one('#go').click()
      assert.equal(await read('#digit'), '3')
      break
    case 'd27a':
      assert.equal(await read('strong'), 'Rani')
      assert.equal(await frame.evaluate(() => document.getAnimations().length), 0)
      break
    case 'd35a':
      await one('input').press('End')
      assert.equal(await one('[aria-current]').evaluate((el) => el.matches('span:last-child')), true)
      await one('input').press('Home')
      assert.equal(await frame.locator('[aria-current]').count(), 1)
      assert.equal(await one('[aria-current]').evaluate((el) => el.matches('span:first-child')), true)
      break
    case 'c51a':
      await one('button').press('Space')
      assert.equal(await one('button').getAttribute('aria-pressed'), 'true')
      assert.equal(
        await one('button i').evaluate(
          (el) =>
            Math.round(parseFloat(el.style.left) * 2) ===
            Math.round(el.parentElement.getBoundingClientRect().width),
        ),
        true,
      )
      await frame.locator('button').last().click()
      assert.match(await read('[role=status]'), /7C/)
      assert.equal(await frame.locator('[aria-pressed=true]').count(), 1)
      break
    case 'p21a': {
      const button = one('button')
      const { width, height } = await button.boundingBox()
      for (const [x, y, edge] of [
        [width / 2, 2, 'inset(0 0 100%)'],
        [width - 4, height / 2, 'inset(0 0 0 100%)'],
        [width / 2, height - 4, 'inset(100% 0 0)'],
        [2, height / 2, 'inset(0 100% 0 0)'],
        // Stay on the curved ends of the pill. The outer corners of
        // its bounding box hit the background in both translations.
        [height * 0.35, height * 0.15, 'inset(0 0 100%)'],
        [width - height * 0.15, height * 0.65, 'inset(0 0 0 100%)'],
      ]) {
        await one('h1').hover()
        await button.hover({ position: { x, y } })
        assert.ok(await button.evaluate((el) => el.matches(':hover') && el.classList.contains('inside')))
        assert.equal(await button.evaluate((el) => el.style.getPropertyValue('--edge')), edge)
      }
      await one('button').click()
      assert.equal(await read('h1'), 'Laut')
      break
    }
    case 'c75a':
    case 'f33a': {
      const button = one('#go')
      await button.press('Space')
      const pressed = async () =>
        id === 'f33a'
          ? one('img').evaluate((el) => el.classList.contains('original'))
          : one('#go span').evaluate((el) => el.style.transform.includes('rotateX'))
      assert.equal(await pressed(), false)
      await button.hover({ position: { x: 20, y: 17 } })
      await page.mouse.down()
      try {
        assert.ok(await pressed())
        assert.equal(await frame.evaluate(() => document.activeElement.id), 'go')
      } finally {
        await page.mouse.up()
      }
      assert.equal(await pressed(), false)
      if (id === 'c75a') assert.match(await read('output'), /^2 /)
      await button.hover({ position: { x: 20, y: 17 } })
      await page.mouse.down()
      try {
        assert.ok(await pressed())
        await page.mouse.move(15, 15)
      } finally {
        await page.mouse.up()
      }
      await frame.waitForFunction(
        () =>
          !document.querySelector('img.original') &&
          !document.querySelector('#go span')?.style.transform,
      )
      assert.equal(await pressed(), false)
      if (id === 'f33a') {
        await one('.soft').press('Space')
        await button.press('Space')
        assert.ok(await pressed())
        await one('.soft').press('Space')
        assert.equal(await pressed(), false)
      }
      break
    }
    case 'p63a': {
      await one('#go').press('Space')
      assert.match(await read('[role=status]'), /Dibatalkan|Cancelled/)
      const box = await one('#go').boundingBox()
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      try {
        await frame.waitForSelector('#go.holding')
        assert.equal(await frame.evaluate(() => document.activeElement.id), 'go')
        await one('#go').dispatchEvent('pointercancel')
      } finally {
        await page.mouse.up()
      }
      assert.match(await read('[role=status]'), /Dibatalkan|Cancelled/)
      assert.equal(await frame.locator('#go.holding').count(), 0)
      await one('#go').hover()
      // Record the pressed state in the event itself. Polling while down can extend a short
      // press beyond the one-second threshold on slower engines.
      const press = await frame.evaluateHandle(() => {
        const button = document.querySelector('#go')
        const sample = { started: false, pressedAt: 0, releasedAt: 0 }
        button.addEventListener(
          'pointerdown',
          () => {
            sample.started = button.classList.contains('holding')
            sample.pressedAt = performance.now()
          },
          { once: true },
        )
        const released = () => {
          sample.releasedAt ||= performance.now()
        }
        button.addEventListener('pointerup', released, { once: true })
        button.addEventListener('pointercancel', released, { once: true })
        return sample
      })
      await page.mouse.down()
      try {
        await page.mouse.move(15, 15)
      } finally {
        await page.mouse.up()
      }
      await frame.waitForSelector('#go.holding', { state: 'detached' })
      const sample = await press.jsonValue()
      await press.dispose()
      assert.ok(sample.started && sample.releasedAt >= sample.pressedAt, JSON.stringify(sample))
      assert.ok(sample.releasedAt - sample.pressedAt < 1000, JSON.stringify(sample))
      assert.ok(await one('#go').isEnabled(), JSON.stringify(sample))
      assert.match(await read('[role=status]'), /Dibatalkan|Cancelled/)
      await one('#confirm').click()
      assert.equal(await frame.evaluate(() => document.activeElement.id), 'confirm')
      await page.keyboard.press('Escape')
      assert.match(await read('[role=status]'), /tetap ada|retained/)
      await one('#confirm').click()
      await one('#go').focus()
      assert.match(await read('[role=status]'), /tetap ada|retained/)
      await one('#go').hover()
      await page.mouse.down()
      try {
        await frame.waitForSelector('#go[aria-disabled=true]')
        assert.match(await read('[role=status]'), /Diarsipkan|Archived/)
      } finally {
        await page.mouse.up()
      }
      await one('#confirm').press('Space')
      assert.match(await read('[role=status]'), /dipulihkan|restored/)
      await one('#confirm').dblclick()
      assert.match(await read('[role=status]'), /Diarsipkan|Archived/)
      await one('#confirm').click()
      assert.match(await read('[role=status]'), /dipulihkan|restored/)
      break
    }
    case 'g24a':
      await frame.locator('section button').last().click()
      await one('#go').press('Enter')
      await frame.waitForSelector('section.grid')
      assert.ok(await frame.locator('section button:last-child[aria-pressed=true]').count())
      await frame.evaluate(() =>
        Object.defineProperty(document, 'startViewTransition', { value: undefined }),
      )
      await one('#go').press('Enter')
      assert.equal(await frame.locator('section.grid').count(), 0)
      break
    case 'g58a':
      await one('#go').click()
      await frame.locator('nav button').last().press('Enter')
      assert.equal((await read('h1')).trim(), (await read('[aria-current]')).trim())
      assert.equal(await one('#go').getAttribute('aria-expanded'), 'false')
      break
    case 'g100a':
      await one('#go').click()
      await one('article button').click()
      await one('#more').waitFor({ state: 'hidden' })
      assert.ok(await one('#go').evaluate((el) => el === document.activeElement))
      break
    case 'c15a':
      await one('#go').click()
      await one('#retry').waitFor()
      await frame.waitForFunction(() => document.querySelectorAll('progress[value="10"]').length === 2)
      await one('#retry').click()
      assert.equal(await frame.locator('progress[value="10"]').count(), 2)
      await frame.waitForFunction(() => document.querySelectorAll('progress[value="10"]').length === 3)
      break
    case 'c22a':
      await one('#go').dblclick()
      assert.equal(await read('section time'), '09:25')
      await frame.waitForFunction(() => document.querySelector('p time').textContent === '08:12')
      assert.equal(await read('section time'), '09:35')
      break
    case 'c25a':
      await one('input').fill('B')
      assert.ok(await one('i').isHidden())
      await one('i').waitFor()
      await one('input').fill('Ba')
      await frame.waitForFunction(() =>
        document.querySelector('[role=status]').textContent.includes('Bandung'),
      )
      assert.ok(await one('i').isHidden())
      break
    case 'k78a':
      await one('input').fill('A')
      await one('input').fill('B')
      await frame.waitForFunction(() => document.querySelector('b').textContent === '1')
      assert.equal(await read('strong'), 'Binder, Book')
      break
    case 'p53a':
      await one('#go').click()
      await frame.waitForSelector('button.done')
      await one('input').uncheck()
      await one('#go').click()
      await frame.waitForSelector('button:not([aria-busy])')
      assert.match(await read('[role=status]'), /denied|ditolak/)
      assert.equal(await frame.locator('.done').count(), 0)
      break
    case 'b49a':
      assert.ok(await one('img').evaluate((el) => el.naturalWidth > 0 && !el.classList.contains('ink')))
      break
    case 'l136a':
      await one('#go').click()
      await frame.waitForFunction(() => document.querySelectorAll('li').length === 3)
      assert.deepEqual(await frame.locator('li b').allTextContents(), ['92', '64', '47'])
      await one('#go').click()
      await frame.waitForFunction(() => document.querySelectorAll('li').length === 3)
      assert.deepEqual(await frame.locator('li b').allTextContents(), ['82', '70', '46'])
      break
    case 'c65a':
      await one('#a').press('ArrowRight')
      assert.equal(await one('#a').getAttribute('aria-selected'), 'true')
      await one('#b').press('Enter')
      await one('#go').click()
      await frame.waitForFunction(
        () =>
          Math.abs(
            document.querySelector('i').getBoundingClientRect().width -
              document.querySelector('#b').offsetWidth,
          ) < 1,
      )
      assert.equal(await one('#pane').getAttribute('aria-labelledby'), 'b')
      break
    case 'c04a':
      assert.equal(await read('p'), '8 / 8 MiB')
      assert.equal(await frame.locator('select option').count(), 6)
      break
    case 'd14a':
      assert.deepEqual(await frame.locator('h1 b').allTextContents(), ['PASAR', 'SENEN'])
      assert.equal(await read('time'), '08.45')
      break
    case 'c52a': {
      const start = await x('#go')
      await one('#go').hover({ position: { x: 15, y: 15 } })
      await frame.waitForFunction(() =>
        document.querySelector('button span').style.transform.includes('translate'),
      )
      assert.equal(await x('#go'), start)
      await one('#go').press('Enter')
      assert.ok(await one('#project').isVisible())
      await one('#go').press('Space')
      assert.ok(await one('#project').isHidden())
      break
    }
    case 't58a':
      for (const n of [3, 6, 3]) {
        await one('#go').click()
        assert.equal(await frame.locator('article:visible').count(), n)
        if (n === 3)
          assert.deepEqual(await frame.locator('article:visible').allTextContents(), ['01', '03', '06'])
      }
      await one('#stock').press('Space')
      assert.equal(await frame.locator('article:visible').count(), 0)
      assert.ok(await one('#stock').evaluate((el) => el === document.activeElement))
      assert.match(await read('[role=status]'), /Lepas satu filter|Clear one filter/)
      await one('#go').click()
      assert.deepEqual(await frame.locator('article:visible').allTextContents(), ['02', '04', '05'])
      break
    case 'c29a': {
      const width = (await one('#go').boundingBox()).width
      await one('#name').fill('Rani')
      await one('#go').dblclick()
      await frame.waitForSelector('button[aria-busy=true]')
      await frame.waitForSelector('button:not([aria-busy])')
      assert.match(await read('button'), /Coba lagi|Retry/)
      assert.equal(await one('#name').inputValue(), 'Rani')
      assert.equal((await one('#go').boundingBox()).width, width)
      await one('#go').press('Enter')
      const saved = () =>
        frame.waitForFunction(() => document.querySelector('[role=status]').textContent.endsWith('Rani'))
      await saved()
      for (const mode of ['fast', 'slow']) {
        await one('input[value=' + mode + ']').check()
        await one('#name').press('Enter')
        await frame.waitForSelector('#go[aria-busy=true]')
        assert.ok(await one('input[value=retry]').isDisabled())
        assert.equal((await one('#go').boundingBox()).width, width)
        assert.ok(await one('#name').evaluate((field) => field.readOnly))
        if (mode === 'slow') {
          await frame.waitForFunction(() =>
            /Masih menyimpan|Still saving/.test(document.querySelector('[role=status]').textContent),
          )
          await one('#go').press('Space')
          assert.match(await read('[role=status]'), /Masih menyimpan|Still saving/)
        }
        await saved()
        assert.ok(await one('input[value=retry]').isEnabled())
      }
      await one('input[value=retry]').check()
      await one('#name').fill('   ')
      await one('#name').press('Enter')
      assert.ok(
        await one('#name').evaluate(
          (field) => !field.validity.valid && field === document.activeElement,
        ),
      )
      assert.equal(await one('#go').getAttribute('aria-busy'), null)
      break
    }
    case 'p50a':
      await one('#go').click()
      assert.ok(await one('nav').isVisible())
      await one('nav button').press('Escape')
      assert.ok(await one('nav').isHidden())
      assert.ok(await one('#go').evaluate((el) => el === document.activeElement))
      await one('#go').click()
      await one('h1').click()
      assert.ok(await one('nav').isHidden())
      break
    case 'a10a': {
      const offsets = await frame.evaluate(async () => {
        const cards = [...document.querySelectorAll('article')]
        cards[2].scrollIntoView({ block: 'start' })
        await new Promise((resolve) => requestAnimationFrame(resolve))
        return cards.map((card) => card.getBoundingClientRect().top)
      })
      assert.ok(offsets[0] < offsets[1] && offsets[1] < offsets[2], JSON.stringify(offsets))
      assert.ok(offsets[0] >= 0 && offsets[2] < 130, JSON.stringify(offsets))
      // A short embedded view must restore ordinary reading order.
      const player = page.locator('#frame iframe')
      try {
        await player.evaluate((el) => {
          el.style.height = '220px'
        })
        await frame.waitForFunction(() => window.innerHeight === 220)
        const flow = await frame
          .locator('article')
          .evaluateAll((cards) =>
            cards.map(
              (card, i) =>
                getComputedStyle(card).position === 'static' &&
                (!i || cards[i - 1].getBoundingClientRect().bottom < card.getBoundingClientRect().top),
            ),
          )
        assert.deepEqual(flow, [true, true, true])
        // At large text sizes, narrow or shallow panels need ordinary flow too.
        await frame.evaluate(() => {
          document.documentElement.style.fontSize = '200%'
        })
        for (const [width, height] of [
          [280, 540],
          [490, 290],
        ]) {
          await player.evaluate(
            (el, [w, h]) => {
              el.style.width = w + 'px'
              el.style.height = h + 'px'
            },
            [width, height],
          )
          await frame.waitForFunction(([w, h]) => innerWidth <= w && innerHeight === h, [width, height])
          assert.ok(
            await frame.evaluate(
              () =>
                document.documentElement.scrollWidth <= innerWidth &&
                [...document.querySelectorAll('article')].every(
                  (card) => getComputedStyle(card).position === 'static',
                ),
            ),
          )
        }
      } finally {
        await frame.evaluate(() => document.documentElement.style.removeProperty('font-size'))
        await player.evaluate((el) => {
          el.style.removeProperty('height')
          el.style.removeProperty('width')
        })
      }
      break
    }
    case 'p09a': {
      const marker = one('#go')
      await marker.click({ position: { x: 20, y: 35 } })
      const moved = await read('output')
      assert.notEqual(moved, 'X 50 · Y 50')
      await marker.press('ArrowRight')
      assert.notEqual(await read('output'), moved)
      await marker.press('ArrowLeft')
      assert.equal(await read('output'), moved)
      await marker.press('Enter')
      assert.equal(await read('output'), 'X 50 · Y 50')
      break
    }
    case 'a09a':
    case 'a29a': {
      for (const index of [1, 2, 0]) {
        await frame.evaluate((i) => {
          scrollTo(0, ((document.documentElement.scrollHeight - innerHeight) * i) / 2)
        }, index)
        await frame.waitForFunction(
          ({ id, index }) => {
            const section = document.querySelectorAll('section')[index]
            const rect = section.getBoundingClientRect()
            if (id === 'a29a') return Math.abs(rect.left) <= 2 && Math.abs(rect.top) <= 2
            const bar = document.querySelector('.bar')
            const ratio = bar.getBoundingClientRect().width / bar.parentElement.clientWidth
            return Math.abs(rect.top) <= 2 && Math.abs(ratio - index / 2) < 0.01
          },
          { id, index },
        )
      }
      break
    }
    case 'a01a': {
      assert.ok(
        await frame.evaluate(
          () => document.querySelector('header').offsetWidth === document.documentElement.clientWidth,
        ),
      )
      const samples = await frame.evaluate(async () => {
        const figure = document.querySelector('figure')
        const at = async (y) => {
          scrollTo(0, y)
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
          return Math.round(figure.getBoundingClientRect().top)
        }
        const h = innerHeight
        return [
          await at(h),
          await at(h * 2),
          await at(document.documentElement.scrollHeight),
          await at(h),
          Math.round((h - figure.offsetHeight) / 2),
        ]
      })
      assert.ok(
        Math.abs(samples[0] - samples[1]) < 3 && Math.abs(samples[0] - samples[3]) < 3,
        JSON.stringify(samples),
      )
      assert.ok(samples[2] < samples[1], JSON.stringify(samples))
      assert.ok(Math.abs(samples[0] - samples[4]) < 3, JSON.stringify(samples))
      break
    }
    case 'b01a': {
      const original = await read('#toggle')
      await one('#toggle').click()
      assert.notEqual(await read('#toggle'), original)
      await one('#toggle').click()
      assert.equal(await read('#toggle'), original)
      break
    }
    case 'b02a':
    case 'b02b': {
      await one('nav a').click()
      await one('article').waitFor()
      assert.equal((await read('article h2')).trim(), (await read('nav a')).trim())
      const back = one('article button')
      if (engine === 'js') {
        // Locator.click retries until an overlay disappears. A real quick click must work mid-transition.
        assert.ok(
          await back.evaluate((button) => {
            const { left, top, width, height } = button.getBoundingClientRect()
            return (
              document.elementFromPoint(left + width / 2, top + height / 2)?.closest('button') === button
            )
          }),
          'The shared image must leave Back interactive',
        )
        const { x, y, width, height } = await back.boundingBox()
        await page.mouse.click(x + width / 2, y + height / 2)
      } else await back.click()
      await one('article').waitFor({ state: 'hidden' })
      await frame.waitForFunction(() => document.activeElement === document.querySelector('nav a'))
      break
    }
    case 'b09a': {
      await page.waitForSelector('#stage[data-state=ended]')
      await frame.waitForFunction(() =>
        [...document.querySelectorAll('i')].every((e) => +getComputedStyle(e).opacity === 1),
      )
      const swatches = await frame
        .locator('i')
        .evaluateAll((bars) => bars.map((bar) => getComputedStyle(bar).backgroundColor))
      assert.equal(new Set(swatches).size, 7, 'Staggered bars must retain all seven ink levels')
      break
    }
    case 't24a': {
      const before = await x('i')
      await one('input').press('End')
      await frame.waitForFunction(
        (value) => document.querySelector('i').getBoundingClientRect().left > value + 20,
        before,
      )
      await one('input').press('Home')
      assert.equal(await x('i'), before)
      break
    }
    case 'g01a':
    case 'g01b': {
      // Check the host hit target too. Font layout can move the entire frame independently of a link.
      await page.evaluate(() => document.fonts.ready)
      for (const n of [1, 2, 0]) {
        const target = frame.locator('nav a').nth(n)
        const key = await target.getAttribute('href')
        const box = await target.boundingBox()
        assert.ok(box)
        if (n === 1) {
          assert.ok(
            await page.evaluate(
              ({ x, y, width, height }) =>
                document.elementFromPoint(x + width / 2, y + height / 2) ===
                document.querySelector('#frame iframe'),
              box,
            ),
          )
          await target.click()
        } else await target.press('Enter')
        await frame.locator(key).waitFor()
        assert.equal(await target.getAttribute('aria-current'), 'true')
        assert.equal(await frame.locator('article section:visible').count(), 1)
        assert.equal(await frame.locator('nav a[aria-current]').count(), 1)
        assert.equal(
          (await target.innerText()).trim(),
          (await frame.locator(key + ' h2').innerText()).trim(),
        )
      }
      break
    }
    case 'j01a': {
      await one('input').fill('hello')
      await one('button').click()
      assert.equal(await one('input').getAttribute('aria-invalid'), 'true')
      await one('input').fill('reader@example.test')
      assert.equal(await one('input').getAttribute('aria-invalid'), 'false')
      break
    }
    case 'h06a': {
      await one('#go').click()
      await frame.waitForFunction(() => document.activeElement === document.querySelector('input'))
      await one('input').fill('xxx')
      await one('dialog span').waitFor()
      await one('input').fill('')
      await one('input').press('Enter')
      await one('dialog').waitFor({ state: 'hidden' })
      assert.equal(await read('output'), '640 × 640')
      await one('#go').click()
      await one('dialog button.soft').click()
      await one('dialog').waitFor({ state: 'hidden' })
      break
    }
    case 'i02a': {
      await one('#go').click()
      await frame.waitForFunction(() => document.activeElement?.value === 'cancel')
      await one('dialog button[value=cancel]').click()
      await one('dialog').waitFor({ state: 'hidden' })
      await frame.waitForFunction(() => document.activeElement?.id === 'go')
      assert.equal(await frame.evaluate(() => document.body.classList.contains('alt')), false)
      await one('#go').click()
      await one('dialog button[value=yes]').click()
      await frame.waitForFunction(() => document.body.classList.contains('alt'))
      await frame.waitForFunction(() => document.activeElement?.id === 'go')
      break
    }
    case 'i05a':
    case 'i07a':
    case 'r04a': {
      await one('main button').click()
      await one('dialog').waitFor()
      await one('dialog button').click()
      await one('dialog').waitFor({ state: 'hidden' })
      if (id === 'i05a' || id === 'i07a') {
        await frame.waitForFunction(() => document.activeElement?.id === 'go')
        if (id === 'i05a')
          await frame.waitForFunction(
            () => document.querySelector('output').textContent === '15 · 32 · 48',
          )
        await one('#go').press('Enter')
        await one('dialog').waitFor()
        await page.keyboard.press('Escape')
        await one('dialog').waitFor({ state: 'hidden' })
        await frame.waitForFunction(() => document.activeElement?.id === 'go')
      }
      break
    }
    case 'm02a': {
      const initial = await one('section').innerText()
      await one('section button').click()
      assert.notEqual(await one('section').innerText(), initial)
      await one('#undo').click()
      assert.equal(await one('section').innerText(), initial)
      assert.equal(await one('#undo').isDisabled(), true)
      break
    }
    case 'f01a': {
      const initial = await read('li b')
      await frame.locator('li').first().locator('button').nth(1).click()
      assert.notEqual(await read('li b'), initial)
      await frame.locator('li').nth(1).locator('button').first().click()
      assert.equal(await read('li b'), initial)
      break
    }
    case 'f46a':
    case 'f47a': {
      const initial = await x('.tile')
      await frame.locator('button').last().click()
      assert.ok((await x('.tile')) > initial)
      // Release without waiting for the next frame to cover fast pointer input.
      const rect = await one('.tile').boundingBox()
      await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2)
      await page.mouse.down()
      await page.mouse.move(rect.x - 20, rect.y + rect.height / 2, { steps: 10 })
      await page.mouse.up()
      await frame.waitForFunction(
        (start) => document.querySelector('.tile').getBoundingClientRect().left < start,
        rect.x - (await page.locator('iframe').boundingBox()).x,
      )
      break
    }
  }
  if (engine === 'gsap') assert.equal(await frame.evaluate(() => typeof window.gsap), 'object')
  if (engine === 'barba') {
    const original = await read('section')
    if (id.startsWith('b32')) {
      assert.ok(await frame.evaluate(() => CSS.supports('transform', leave.transform)))
    }
    for (const back of [false, true]) {
      await one('#go').press('Enter')
      await frame.waitForFunction(() => !document.querySelector('#go').hasAttribute('aria-disabled'))
      assert.equal(await frame.locator('section').count(), 1)
      assert.equal((await read('section')) === original, back)
      assert.equal(await frame.evaluate(() => document.activeElement.id), 'go')
    }
  }
  if (engine === 'observer' && ['e300a', 'e301a', 'e302a', 'e306a'].includes(id)) {
    // These examples observe the panel, not the outer document.
    const panel = one('.photos')
    const tiles = panel.locator('.photo')
    assert.equal(await tiles.count(), 3)
    await panel.locator('.photo:first-child[data-ready]').waitFor()
    assert.equal(await tiles.last().getAttribute('data-ready'), null)
    const axis = id === 'e306a' ? 'scrollLeft' : 'scrollTop'
    let position = 0
    for (let i = 1; i <= 3; i++) {
      await one('#go').click()
      await panel.locator('.photo:nth-child(' + ((i % 3) + 1) + ')[data-ready]').waitFor()
      const next = await panel.evaluate((node, axis) => node[axis], axis)
      assert.ok(i < 3 ? next > position : next === 0, id + ' panel movement ' + i)
      position = next
    }
    assert.equal((await read('output')).trim(), '3 / 3')
    assert.equal(
      await tiles.evaluateAll(async (elements) => {
        for (const tile of elements) {
          let image = tile.querySelector('img')
          if (!image) {
            if (!tile.style.backgroundImage.includes(tile.dataset.src)) return false
            image = new Image()
            image.src = tile.dataset.src
          }
          await image.decode()
          if (!image.naturalWidth) return false
        }
        return true
      }),
      true,
    )
  } else if (engine === 'observer') {
    for (const index of ['3', '0']) {
      await frame.evaluate(
        (bottom) => scrollTo(0, bottom ? document.documentElement.scrollHeight : 0),
        index === '3',
      )
      await frame.waitForFunction(
        (expected) => document.querySelector('.stage').dataset.index === expected,
        index,
      )
    }
  }
  if (
    (await frame.locator('input#amount[type=range]').count()) &&
    [
      'three',
      'spring',
      'theatre',
      'webgl',
      'ogl',
      'webgpu',
      'canvas',
      'waapi',
      'pixi',
      'particles',
      'babylon',
      'curtains',
    ].includes(engine)
  ) {
    if (engine === 'particles') await frame.waitForFunction(() => scene?.particles.count > 0)
    const slider = one('#amount')
    const focusStudy = engine === 'canvas' && /^o(?:09|23)[a-e]$/.test(id)
    const poses = []
    for (const [key, value] of [
      ['Home', '0%'],
      ['End', '100%'],
    ]) {
      await slider.press(key)
      await frame.waitForFunction(
        (expected) => document.querySelector('output').value === expected,
        value,
      )
      assert.equal(await frame.evaluate(() => document.activeElement.id), 'amount')
      if (focusStudy) poses.push(await one('canvas').evaluate((el) => el.toDataURL()))
      if (engine === 'waapi') {
        // The slider's focus ring has its own CSS transition. Check only the
        // artwork, including every ghost frame, in both seek directions.
        const tracks = await one('.film').evaluate((film) =>
          film.getAnimations({ subtree: true }).map((a) => [a.playState, a.currentTime]),
        )
        const count = id.startsWith('b207') ? 3 : /^(b157|b154)/.test(id) ? 2 : 1
        assert.deepEqual(tracks, Array(count).fill(['paused', key === 'Home' ? 0 : 1000]), id)
      }
    }
    if (focusStudy) assert.notEqual(poses[0], poses[1], id + ' focus should move')
    if (await frame.locator('canvas').count()) {
      assert.ok(await one('canvas').isVisible(), id)
    }
  }
  if (engine === 'animatecss') {
    const effects = await frame.evaluate(() =>
      document
        .getAnimations()
        .filter((effect) => effect instanceof CSSAnimation)
        .map((effect) => ({ state: effect.playState, frames: effect.effect.getKeyframes().length })),
    )
    assert.ok(
      effects.length && effects.every((effect) => effect.state === 'finished' && effect.frames >= 2),
      id,
    )
  }
  if (engine === 'typedjs') {
    const copy = await read('#typed')
    assert.ok(copy.trim().length && !copy.includes('^'))
    assert.equal(await frame.locator('.typing').count(), 0)
    if (id === 'd15b') assert.equal(copy, 'poster.webp')
    if (id === 'j05a') assert.equal(await read('aside'), '17 / 08 / 2026')
    if (id === 'k65a') assert.equal(await frame.locator('aside i').count(), 2)
    if (id === 'k13a') assert.equal(await read('mark'), copy)
  }
  if (engine === 'tweenjs') {
    assert.ok(
      await frame.evaluate(
        () =>
          typeof TWEEN.Tween === 'function' &&
          [...document.querySelectorAll('.part')].some(
            (g) => g.hasAttribute('transform') || g.hasAttribute('style') || g.querySelector('path[d]'),
          ),
      ),
    )
    assert.doesNotMatch(await one('svg').innerHTML(), /NaN|Infinity|undefined/)
    if (id === 'b111a') assert.match(await one('.part').getAttribute('transform'), /^translate\(330 0\)/)
  }
  if (engine === 'lottie') {
    const path = await one('.stage svg path').getAttribute('d')
    assert.ok(path && !/NaN|Infinity/.test(path), id)
    // All authored emblem strokes are straight polylines in a 100 unit grid.
    assert.ok(
      (path.match(/-?\d+(?:\.\d+)?/g) || []).every((n) => Number(n) >= 0 && Number(n) <= 100),
      id,
    )
  }
  if (engine === 'matterjs') {
    assert.ok(
      await frame.evaluate(() => {
        const canvas = document.querySelector('canvas')
        return (
          typeof Matter.Engine.update === 'function' &&
          canvas
            .getContext('2d')
            .getImageData(0, 0, canvas.width, canvas.height)
            .data.some((n, i) => i % 4 === 3 && n > 0)
        )
      }),
    )
  }
  if (engine === 'svgjs') {
    const slider = one('#position')
    await slider.press('Home')
    const settled = () =>
      frame.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())))
    await settled()
    const initial = await one('svg').innerHTML()
    assert.equal(await read('output'), '0%')
    await slider.press('End')
    await settled()
    assert.equal(await read('output'), '100%')
    const end = await one('svg').innerHTML()
    if (/^b10[35][b-k]$/.test(id)) {
      assert.equal(await frame.locator('svg path[stroke-dasharray]').count(), 1)
    }
    assert.notEqual(initial, end, id)
    assert.doesNotMatch(end, /NaN|Infinity|undefined/)
  }
  if (engine === 'glsl') {
    assert.equal(await one('canvas').isVisible(), true, id + ' WebGL shader failed to initialize')
    const slider = one('#strength')
    const intermediate = await capture(one('canvas'))
    await slider.press('Home')
    await frame.waitForFunction(() => document.querySelector('output').value === '0%')
    const before = await capture(one('canvas'))
    await slider.press('End')
    await frame.waitForFunction(() => document.querySelector('output').value === '100%')
    const after = await capture(one('canvas'))
    // Hue rotation makes one complete turn, so its endpoints must match.
    assert.notDeepEqual(before, intermediate, id + ' shader did not respond to Home')
    assert.notDeepEqual(intermediate, after, id + ' shader did not respond to End')
    if (id === 'e34a') assert.deepEqual(before, after)
    else assert.notDeepEqual(before, after, id + ' shader output did not change')
    await frame.evaluate(() =>
      document
        .querySelector('canvas')
        .dispatchEvent(new Event('webglcontextlost', { cancelable: true })),
    )
    assert.ok(await one('.stage p').isVisible())
    assert.ok(await slider.isHidden())
  }
  if (engine === 'scrollcss') {
    const samples = await frame.evaluate(async () => {
      if (!CSS.supports('animation-timeline:scroll(root block)')) return null
      // The root timeline spans 100%. Staggered SVG layers each run over
      // only 43% of that timeline, with their own offset and fill state.
      const layers = document.getAnimations().filter((a) => a.timeline instanceof ScrollTimeline)
      const capture = () =>
        layers.map((a) => {
          const timing = a.effect.getComputedTiming()
          return {
            scroll: a.timeline.currentTime?.value,
            progress: timing.direction === 'reverse' ? 1 - timing.progress : timing.progress,
          }
        })
      const results = [capture()]
      for (const fraction of [0.5, 1, 0]) {
        window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * fraction)
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
        results.push(capture())
      }
      return results
    })
    if (engineName === 'chromium' || samples) {
      const [start, middle, end, back] = samples
      assert.ok(start.length > 0, id)
      for (const layer of start) assert.ok(layer.scroll < 1 && layer.progress === 0, id)
      for (const layer of middle) assert.ok(Math.abs(layer.scroll - 50) < 1, id)
      for (const layer of end) assert.ok(layer.scroll > 99 && layer.progress === 1, id)
      assert.deepEqual(back, start, id)
      if (/^a(?:35|40|60|61)[b-m]$/.test(id)) {
        assert.equal(middle.length, 4, id)
        const [first, second, third, last] = middle.map((layer) => layer.progress)
        assert.ok(first === 1 && second < 1 && second > third && third > 0 && last === 0, id)
      }
    }
  }
}
async function settleContainer(page) {
  // Bounding boxes in Playwright include transforms of the surrounding dialog.
  await page.locator('#frame iframe').evaluate(async (frame) => {
    const effects = document.getAnimations().filter((effect) => {
      const target = effect.effect?.target
      return target?.contains(frame) && Number.isFinite(effect.effect.getComputedTiming().endTime)
    })
    await Promise.allSettled(effects.map((effect) => effect.finished))
  })
}
async function check(page, job) {
  const { locale, id, engine, revision, title } = job
  const url = locale === 'id' ? '/id/contoh/' : '/en/examples/'
  const responses = []
  const collect = (r) => {
    if (r.url().includes('/' + revision + '/index.html')) responses.push(r)
  }
  page.on('response', collect)
  const res = await page.goto(url + id + '?impl=' + engine)
  assert.equal(res.status(), 200)
  const origin = await page.getAttribute('.gallery', 'data-preview')
  const demo = origin + '/' + locale + '/' + id + '/' + revision + '/index.html'
  assert.equal(await page.locator('#start').count(), 0)
  assert.equal(await page.textContent('#scenario'), title)
  await page.waitForSelector('#frame iframe:visible')
  page.off('response', collect)
  assert.equal(responses.length, 1)
  const [response] = responses
  assert.equal(response.url().split('#')[0], demo)
  assert.equal(response.status(), 200)
  const csp = response.headers()['content-security-policy']
  assert.match(csp, /default-src 'none'/)
  assert.match(csp, /sandbox allow-scripts/)
  assert.doesNotMatch(csp, /allow-same-origin|unsafe-eval/)
  const font = new URL('plus-jakarta-sans-latin.woff2', demo)
  assert.ok(csp.includes('font-src ' + font.href + ';'))
  if (id === 'd03a' || id === 'd03b') {
    const response = await page.request.get(font.href)
    assert.equal(response.status(), 200)
    assert.equal(response.headers()['content-type'], 'font/woff2')
    assert.equal(response.headers()['access-control-allow-origin'], '*')
    assert.equal(response.headers()['access-control-allow-credentials'], undefined)
    await response.dispose()
    for (const path of ['other.woff2', '/runtime/plus-jakarta-sans-latin.woff2']) {
      const denied = await page.request.get(new URL(path, demo).href)
      assert.equal(denied.status(), 404)
      assert.equal(denied.headers()['access-control-allow-origin'], undefined)
      await denied.dispose()
    }
  }
  assert.equal(response.headers()['access-control-allow-origin'], undefined)
  assert.equal(response.headers()['referrer-policy'], 'no-referrer')
  assert.equal(await page.getAttribute('#stage', 'data-mode'), job.mode)
  if (job.mode === 'auto') {
    await page.waitForSelector('#stage[data-state=ended]')
    await page.waitForSelector('#replay:visible')
    if (id === 'c02a')
      assert.equal((await page.innerText('#replay')).trim(), locale === 'id' ? 'Muat ulang' : 'Reload')
    assert.equal(await page.isVisible('#stop'), false)
  } else {
    await page.waitForSelector('#stage[data-state=ready]')
    assert.equal(await page.isVisible('#replay'), false)
    assert.equal(await page.isVisible('#stop'), false)
  }
  assert.equal(await page.getAttribute('#frame iframe', 'sandbox'), 'allow-scripts')
  assert.equal(await page.locator('iframe').count(), 1)
  const frame = page.frames().find((f) => f.url().startsWith(demo))
  assert.ok(frame)
  assert.equal(await frame.locator('html').getAttribute('lang'), locale)
  assert.equal(await frame.evaluate(() => globalThis.origin), 'null')
  assert.equal(await frame.locator('main').count(), 1)
  assert.ok(
    await frame.evaluate(async () => {
      const face = await document.fonts.load('600 16px "Plus Jakarta Sans"')
      return face.length > 0 && getComputedStyle(document.body).fontFamily.includes('Plus Jakarta Sans')
    }),
    demo,
  )
  // The ready message releases CSS visibility. Wait for the embedded document to
  // get a paint opportunity before sending a physical pointer into the new frame.
  if (job.mode === 'interactive') {
    await settleContainer(page)
    await frame.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
  }
  if (curatedKeys.has(id)) await exerciseCurated(frame, curatedKeys.get(id))
  else await interact(frame, id, engine, page)
  await checkOutcome(frame, id)
  const reloads = []
  const observe = (res) => {
    if (res.url().split('#')[0] === demo) reloads.push(res)
  }
  page.on('response', observe)
  if (job.mode === 'auto') await page.click('#replay')
  else {
    await page.click('#tab-usage')
    assert.equal(await page.locator('iframe').count(), 0)
    await page.click('#tab-preview')
  }
  await page.waitForSelector('#frame iframe:visible')
  page.off('response', observe)
  assert.equal(reloads.length, 1)
  const [reload] = reloads
  const etag = response.headers().etag
  assert.ok(etag)
  // Firefox can expose 304 without exposing the browser's conditional request header.
  if (reload.status() === 304) {
    const sent = await reload.request().headerValue('if-none-match')
    if (engineName === 'firefox' && sent === null) {
      const validate = async (value, expected) => {
        const recheck = await page.request.get(demo, { headers: { 'If-None-Match': value } })
        assert.equal(recheck.status(), expected)
        assert.equal(recheck.headers().etag, etag)
        assert.equal(recheck.headers()['content-security-policy'], csp)
        assert.equal((await recheck.body()).length === 0, expected === 304)
        await recheck.dispose()
      }
      await validate(etag, 304)
      await validate('W/"stale"', 200)
    } else assert.equal(sent, etag)
  } else assert.equal(reload.status(), 200)
  assert.equal(reload.headers().etag, etag)
  assert.equal(reload.headers()['content-security-policy'], csp)
  assert.equal(reload.headers()['referrer-policy'], 'no-referrer')
  if (job.mode === 'auto') await page.waitForSelector('#stage[data-state=ended]')
  const restarted = page.frames().find((f) => f.url().startsWith(demo))
  assert.ok(restarted && restarted !== frame && frame.isDetached())
  assert.equal(await restarted.evaluate(() => globalThis.origin), 'null')
  assert.equal(await restarted.locator('html').getAttribute('lang'), locale)
  assert.equal(await restarted.locator('main').count(), 1)
  if (job.mode === 'interactive') await settleContainer(page)
  const coverage = await exerciseControls(restarted, job)
  await page.click('#tab-usage')
  assert.equal(await page.locator('iframe').count(), 0)
  return coverage
}
try {
  await Promise.all(
    Array.from({ length: Math.min(total, workers) }, async () => {
      // Bound session history during long runs. Each case keeps both loads in the same context.
      while (queue.length) {
        const { ctx, page, errors } = await context(browser, 1300, 920)
        try {
          page.setDefaultTimeout(8000)
          page.on('response', (res) => {
            if (res.status() >= 400) errors.push([res.status(), new URL(res.url()).pathname])
          })
          page.on('console', (m) => {
            if (m.type() === 'error') errors.push(m.text().slice(0, 140))
          })
          for (let remaining = 40; remaining && queue.length; remaining--) {
            const job = queue.shift()
            try {
              const coverage = await check(page, job)
              assert.deepEqual(errors, [])
              passed.push({ ...job, ...coverage })
            } catch (error) {
              const message = error.message.split('\n').slice(0, 4).join(' ').slice(0, 300)
              const at = error.stack?.match(
                /tests\/(?:frames|(?:lesson-)?outcomes|controls)\.mjs:\d+:\d+/,
              )?.[0]
              console.error(job.id, job.locale, job.engine, message, at)
              failures.push({ job, message, errors: errors.slice(0, 4), at })
            }
            errors.length = 0
            const done = passed.length + failures.length
            if (done % 100 === 0) console.log(done, '/', total, 'previews checked')
          }
        } finally {
          await ctx.close()
        }
      }
    }),
  )
} finally {
  await browser.close()
  mkdirSync('test-results', { recursive: true })
  writeFileSync(
    (process.env.PROJECT_PILOT ? 'test-results/projects/frames' : 'test-results/frames') +
      (process.env.ONLY_EXAMPLES ? '-subset' : '') +
      (engineName === 'chromium' ? '' : '-' + engineName) +
      '.json',
    JSON.stringify({ passed, failures }, null, 2),
  )
}
console.log(passed.length, 'sandbox previews verified,', failures.length, 'failures')
console.log(
  passed.reduce((n, v) => n + v.controls, 0),
  'initial controls,',
  passed.reduce((n, v) => n + v.actions, 0),
  'actions after replay or remount',
)
assert.equal(passed.length, total)
