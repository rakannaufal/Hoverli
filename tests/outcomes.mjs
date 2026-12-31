import assert from 'node:assert/strict'
import { checkLesson } from './lesson-outcomes.mjs'

// Observe the visible outcome of the task before exercising every control on a fresh mount.
export async function checkOutcome(frame, id) {
  const first = (q) => frame.locator(q).first()
  const last = (q) => frame.locator(q).last()
  const press = (q = '#go') => first(q).press('Enter')
  const text = (q) => first(q).innerText()
  const status = () => text('[role=status]')
  const hasFocus = (q) => first(q).evaluate((el) => el === document.activeElement)
  const number = (q) => first(q).evaluate((el) => Number(el.value))
  const count = (q) => frame.locator(q).count()
  const awaitState = async (q, expression) =>
    frame.waitForFunction(
      ([selector, source]) =>
        new RegExp(source).test(document.querySelector(selector)?.textContent || ''),
      [q, expression.source],
    )
  const settle = () =>
    frame.waitForFunction(() => !document.getAnimations().some((a) => a.playState === 'running'))
  const tick = () =>
    frame.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
  const pixelSum = () =>
    first('canvas').evaluate((c) =>
      c
        .getContext('2d')
        .getImageData(0, 0, c.width, c.height)
        .data.reduce((sum, v) => sum + v, 0),
    )
  switch (id) {
    case 'f09a':
    case 'n01a': {
      const index = id === 'f09a'
      const english = (await first('html').getAttribute('lang')) === 'en'
      const name = index ? (english ? 'Index width' : 'Lebar indeks') : english ? 'Blur' : 'Buram'
      const slider = frame.getByRole('slider', { name, exact: true })
      assert.equal(await slider.count(), 1)
      assert.ok(await slider.evaluate((el) => el.labels[0]?.control === el))
      for (const key of ['End', 'Home']) {
        await slider.press(key)
        const value = await slider.getAttribute(key === 'Home' ? 'min' : 'max')
        const formatted = value + (index ? '%' : ' px')
        assert.equal(await slider.inputValue(), value)
        assert.equal(await text('output'), formatted)
        assert.equal(await slider.getAttribute('aria-valuetext'), formatted)
        assert.equal(
          await first(index ? 'main' : 'section').evaluate(
            (el, property) => el.style.getPropertyValue(property),
            index ? '--width' : '--radius',
          ),
          formatted.replace(' ', ''),
        )
        assert.ok(await hasFocus('input'))
      }
      break
    }
    case 'a33a':
    case 'a37a':
    case 'a43a':
    case 'a62a':
    case 'a85a':
    case 't10a': {
      const inspect = async (end) => {
        await frame.evaluate(
          (fraction) => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * fraction),
          end ? (id === 't10a' ? 0.5 : 1) : 0,
        )
        await tick()
        if (id === 'a33a')
          await frame.waitForFunction(
            (expected) =>
              Math.abs(parseFloat(document.querySelector('use').style.strokeDashoffset) - expected) <
              0.01,
            end ? 0 : 1,
          )
        if (id === 'a37a') await awaitState('figcaption', end ? /72 \/ 72/ : /01 \/ 72/)
        if (id === 'a43a')
          await frame.waitForFunction(
            (expected) =>
              Math.abs(
                parseFloat(document.querySelector('figure').style.getPropertyValue('--edge')) - expected,
              ) < 1,
            end ? 0 : 100,
          )
        if (id === 'a62a') await awaitState('figcaption', end ? /03 \/ 03/ : /01 \/ 03/)
        if (id === 'a85a') {
          const active = frame.locator('section.active')
          assert.equal(await active.count(), 1)
          for (const lang of ['en', 'id'])
            assert.match(await active.locator('p[lang=' + lang + ']').textContent(), end ? /^03/ : /^01/)
        }
        if (id === 't10a' && end)
          await frame.waitForFunction(
            () =>
              Math.abs(document.querySelector('figure').getBoundingClientRect().top) < 1.5 &&
              scrollY > 60,
          )
      }
      await inspect(true)
      await inspect(false)
      break
    }
    case 'l137a':
      await press()
      assert.match(await text('.stage p'), /1 · Pala · 94/)
      assert.equal(
        await frame
          .locator('.stage p')
          .evaluateAll((items) => items.filter((el) => el.textContent.startsWith('2 · ')).length),
        2,
      )
      await press()
      assert.match(await text('.stage p'), /1 · Biru · 86/)
      break
    case 'l138a':
      await press()
      assert.equal(await last('svg text').textContent(), '100')
      assert.equal(await first('svg rect').getAttribute('width'), '52')
      await press()
      assert.equal(await last('svg text').textContent(), '50')
      assert.equal(await first('svg rect').getAttribute('width'), '104')
      break
    case 'l128a':
      await press()
      assert.equal(await count('#breakdown:visible p'), 2)
      assert.equal(
        await frame
          .locator('#breakdown p')
          .evaluateAll((items) =>
            items.reduce((sum, el) => sum + Number(el.textContent.match(/\d+$/)[0]), 0),
          ),
        60,
      )
      await press()
      assert.equal(await first('#go').getAttribute('aria-expanded'), 'false')
      break
    case 'l127a':
      await first('input').press('End')
      assert.equal(await count('circle.selected'), 4)
      assert.match(await text('output'), /5–6 · A 33, 76 · B 72, 36/)
      await first('input').press('Home')
      assert.match(await text('output'), /1–2 · A 22, 43 · B 31, 65/)
      break
    case 'l131a':
      await press('button')
      assert.equal(await count('path.active'), 1)
      assert.equal(await count('path.fade'), 1)
      await last('button').press('Space')
      assert.equal(await last('path').evaluate((el) => el.classList.contains('active')), true)
      await last('button').press('Space')
      assert.equal(await count('path.active, path.fade'), 0)
      break
    case 'l122a':
      await press()
      await awaitState('[role=status]', /Terminal/)
      assert.ok(
        await first('rect').evaluate(
          (el) =>
            Math.abs(
              el.getBoundingClientRect().x +
                el.getBoundingClientRect().width / 2 -
                document.querySelector('circle:last-of-type').getBoundingClientRect().x -
                document.querySelector('circle:last-of-type').getBoundingClientRect().width / 2,
            ) < 2,
        ),
      )
      break
    case 'l33a': {
      const values = () => frame.locator('td').allTextContents()
      const initial = await values()
      await press()
      assert.deepEqual(await values(), ['12', '16', '42', '23'])
      await press()
      assert.deepEqual(await values(), initial)
      break
    }
    case 'l18a':
      await press('button')
      assert.deepEqual(await frame.locator('th button').allTextContents(), ['Bali', 'Solo', 'Palu'])
      assert.deepEqual(await frame.locator('td').allTextContents(), ['34', '27', '48', '26', '18', '39'])
      assert.ok(await hasFocus('th:nth-child(2) button'))
      break
    case 'b95a':
      await press()
      assert.equal(await count('svg.line'), 1)
      await press()
      assert.equal(await count('svg.line'), 0)
      break
    case 'h44a': {
      await first('input').press('Home')
      await first('#go').waitFor()
      await press()
      const option = last('#more button')
      const label = await option.innerText()
      await option.press('Space')
      assert.equal(await text('h1'), label)
      assert.equal(await text('.row button[aria-current]'), label)
      assert.ok(await hasFocus('.row button[aria-current]'))
      break
    }
    case 'h41a':
      await press()
      await first('#tools button').press('Escape')
      assert.ok(await hasFocus('#go'))
      await press()
      await last('#tools button').press('Enter')
      assert.equal(await status(), await last('#tools button').textContent())
      await first('#tools').waitFor({ state: 'hidden' })
      break
    case 'h51a':
      await press('summary')
      await press('a[href="#print"]')
      await first('#print').waitFor()
      assert.ok(await frame.evaluate(() => location.hash === '#print'))
      break
    case 'i60a':
      await press()
      assert.equal(await count('section p:visible'), 1)
      await press()
      assert.equal(await count('section p:visible'), 0)
      break
    case 'i46a':
      await press()
      for (const [direction, above] of [
        ['End', true],
        ['Home', false],
      ]) {
        await first('input').press(direction)
        await tick()
        assert.equal(await first('#picker').evaluate((el) => el.classList.contains('up')), above)
        assert.ok(
          await first('#picker').evaluate((el) => {
            const box = el.getBoundingClientRect(),
              stage = el.closest('.stage').getBoundingClientRect()
            return box.top >= stage.top - 1 && box.bottom <= stage.bottom + 1
          }),
        )
      }
      break
    case 'i65a':
      await press()
      assert.equal(await count('#tools.compact'), 1)
      await last('#tools button').press('Enter')
      assert.equal(await first('p').evaluate((el) => getComputedStyle(el).fontStyle), 'italic')
      break
    case 'i68a':
      await press()
      assert.ok(await first('#extra').isVisible())
      assert.match(await text('code'), /const rows =/)
      await press()
      assert.ok(await first('#extra').isHidden())
      break
    case 'i56a':
      await press()
      assert.equal(await first('#summary').evaluate((el) => el.inert), false)
      await press()
      assert.equal(await first('#summary').evaluate((el) => el.inert), true)
      break
    case 'c66a':
      await last('button').press('Space')
      assert.equal(await text('output'), '506')
      await frame.waitForFunction(() => {
        const active = document.querySelector('[aria-pressed=true]').getBoundingClientRect(),
          plate = document.querySelector('i').getBoundingClientRect()
        return Math.abs(active.left - plate.left) < 1.5 && Math.abs(active.width - plate.width) < 1.5
      })
      await press('button')
      assert.equal(await text('output'), '18')
      break
    case 'c23a':
      await press()
      await first('dialog button').press('Escape')
      await awaitState('[role=status]', /Dibatalkan|Cancelled/)
      assert.match(await text('strong'), /^3 /)
      await press()
      await awaitState('strong', /^5 /)
      assert.equal(await count('dialog[open]'), 0)
      assert.ok(await hasFocus('#go'))
      break
    case 'e78a':
      for (const [seconds, ready] of [
        [24, true],
        [25, false],
        [58, false],
        [59, true],
        [86, true],
        [87, false],
      ]) {
        await frame.fill('#seek', String(seconds))
        assert.equal(await text('output'), seconds + ' s')
        assert.match(await status(), ready ? /Siap|Ready/ : /Menunggu|Waiting/)
      }
      break
    case 'c46a': {
      await press()
      await frame.waitForFunction(() => document.querySelector('progress').value > 0)
      await press()
      const position = await number('progress')
      assert.match(await status(), /Dijeda|Paused/)
      await frame.waitForTimeout(380)
      assert.equal(await number('progress'), position)
      await press()
      await frame.waitForFunction(
        (previous) => document.querySelector('progress').value > previous,
        position,
      )
      assert.equal(await count('.paused'), 0)
      break
    }
    case 'c78a':
      await press()
      await frame.waitForSelector('#retry:visible')
      assert.equal(await text('#count'), '22')
      await press('#period')
      assert.equal(await text('#count'), '15')
      await press('#retry')
      await awaitState('[role=status]', /^6 /)
      assert.equal(await text('#count'), '15')
      assert.ok(await hasFocus('#go'))
      break
    case 'c95a':
      await press()
      await awaitState('[role=status]', /2 \/ 3/)
      assert.deepEqual(await frame.locator('li').allTextContents(), ['Tari', 'Lina'])
      await press('#retry')
      await awaitState('[role=status]', /3 \/ 3/)
      assert.deepEqual(await frame.locator('li').allTextContents(), ['Tari', 'Lina', 'Dina'])
      assert.ok(await hasFocus('#go'))
      break
    case 'm66a':
      await press()
      await press()
      assert.match(await status(), /Dibatalkan|Cancelled/)
      await press()
      await awaitState('[role=status]', /Tidak dapat dibatalkan|Cannot cancel/)
      await press()
      assert.match(await status(), /Menunggu hasil|Awaiting/)
      await awaitState('[role=status]', /Simulasi selesai|Simulation complete/)
      break
    case 'm72a':
      await press()
      await frame.waitForSelector('#go:enabled')
      assert.deepEqual(await frame.locator('li.missing').allTextContents(), ['2 ×', '5 ×'])
      assert.equal(await count('li.done'), 4)
      await press()
      await awaitState('[role=status]', /6 \/ 6/)
      assert.equal(await count('li.done'), 6)
      assert.equal(await count('li.missing'), 0)
      break
    case 'm77a':
      await press()
      await press('#connection')
      await press('#connection')
      await awaitState('li:first-child', /Menunggu|Queued/)
      await press('#connection')
      await awaitState('li:last-child', /Terkirim|Sent/)
      assert.equal(await count('li'), 2)
      assert.equal(await text('li'), await text('li:last-child'))
      break
    case 'j92a':
      await frame.fill('input', 'dara')
      await frame.waitForSelector('input[aria-invalid=true]')
      await frame.fill('input', 'offline')
      await awaitState('[role=status]', /belum diketahui|unknown/)
      assert.equal(await count('[aria-invalid]'), 0)
      await frame.fill('input', 'dara')
      await awaitState('[role=status]', /Memeriksa|Checking/)
      await frame.fill('input', 'dara2')
      await frame.waitForSelector('input[aria-invalid=false]')
      await frame.waitForTimeout(500)
      assert.match(await status(), /Tersedia|Available/)
      break
    case 'j102a':
      for (const edit of ['Batam', 'Samarinda', 'Bogor']) await frame.fill('textarea', edit)
      await awaitState('[role=status]', /Revisi(?:on)? 3/)
      assert.equal(await text('blockquote'), 'Bogor')
      assert.equal(await first('textarea').inputValue(), 'Bogor')
      break
    case 'k10a':
      await press()
      await awaitState('[role=status]', /Gagal|failed/)
      assert.equal(await count('li'), 2)
      for (const n of [4, 6]) {
        await press()
        await frame.waitForSelector('li:nth-child(' + n + ')')
        assert.equal(new Set(await frame.locator('li').allTextContents()).size, n)
      }
      assert.equal(await first('#go').getAttribute('aria-disabled'), 'true')
      break
    case 'k79a':
      await frame.fill('#term', 'Ayu')
      await frame.fill('#term', 'Bandung')
      await awaitState('[role=status]', /Dua sumber siap|Both sources ready/)
      assert.match(await text('section p'), /Tanpa hasil|No matches/)
      assert.equal(await text('section:last-of-type p'), 'Bandung')
      break
    case 's12a': {
      const draft = await text('article b')
      await press()
      await awaitState('[role=status]', /Gagal|Failed/)
      assert.equal(await text('article b'), draft)
      await press()
      await awaitState('[role=status]', /Diterima|Received/)
      assert.equal(await count('article'), 1)
      assert.equal(await text('article b'), draft)
      assert.ok(await first('#go').isDisabled())
      break
    }
    case 'd22a':
      for (const [key, index] of [
        ['End', 12],
        ['Home', 1],
      ]) {
        await first('#choice').press(key)
        const label = await first('g text:nth-child(' + index + ')').textContent()
        assert.equal(await text('output'), label)
        assert.equal(await first('#month').textContent(), label)
        assert.equal(await first('#choice').getAttribute('aria-valuetext'), label)
      }
      break
    case 'd29a':
      for (const word of ['TAMA', 'MATA']) {
        await press()
        assert.equal(await text('output'), word)
        assert.equal((await frame.locator('b').allTextContents()).join(''), word)
        assert.equal(await count('b'), 4)
      }
      break
    case 'd78a':
      for (const [lang, amount] of [
        ['en-US', '1,234,567.89'],
        ['id-ID', '1.234.567,89'],
      ]) {
        await frame.selectOption('#language', lang)
        assert.equal(await text('output'), amount)
        assert.equal(await first('output').getAttribute('lang'), lang)
      }
      break
    case 'd92a': {
      const original = await text('p')
      await press()
      assert.equal(await count('del:visible,ins:visible'), 2)
      assert.notEqual(await text('del'), await text('ins'))
      await press()
      assert.equal(await count('del:visible,ins:visible'), 0)
      assert.equal(await text('p'), original)
      break
    }
    case 'd93a': {
      const line = () => first('path').getAttribute('d')
      await first('button').focus()
      const from = await line()
      await last('button').focus()
      assert.equal(await count('aside.active'), 1)
      assert.equal(
        await first('aside.active').getAttribute('id'),
        await last('button').getAttribute('aria-controls'),
      )
      assert.notEqual(await line(), from)
      break
    }
    case 'c59a':
      await press()
      assert.equal(await text('output'), '13')
      assert.equal(await first('#go').getAttribute('aria-pressed'), 'true')
      await press()
      assert.equal(await text('output'), '12')
      assert.equal(await count('i'), 0)
      assert.equal(await first('#go').getAttribute('aria-pressed'), 'false')
      break
    case 'c69a': {
      const allow = first('input[type=checkbox]')
      await press()
      await awaitState('[role=status]', /ditolak|denied/)
      assert.ok(await hasFocus('#code'))
      assert.ok(
        await first('#code').evaluate(
          (el) => el.selectionStart === 0 && el.selectionEnd === el.value.length && el.value.length > 0,
        ),
      )
      await allow.check()
      await press()
      await awaitState('[role=status]', /berhasil|succeeded/)
      assert.equal(await count('svg:not([hidden])'), 1)
      await allow.uncheck()
      await press()
      await awaitState('[role=status]', /ditolak|denied/)
      assert.equal(await count('svg:not([hidden])'), 0)
      break
    }
    case 'c70a':
      await press()
      await press()
      assert.equal(await text('output'), '2')
      await frame.waitForSelector('.ghost', { state: 'detached' })
      assert.equal(await count('svg'), 1)
      break
    case 'j30a':
      await first('button').press('ArrowLeft')
      assert.ok(await last('button').evaluate((el) => el === document.activeElement))
      assert.equal(await first('button').getAttribute('aria-pressed'), 'true')
      await last('button').press('Space')
      assert.equal(await first('p').evaluate((el) => getComputedStyle(el).textAlign), 'right')
      assert.equal(await count('button[aria-pressed=true]'), 1)
      await last('button').press('ArrowRight')
      assert.ok(await hasFocus('button'))
      assert.equal(await last('button').getAttribute('aria-pressed'), 'true')
      break
    case 't57a': {
      const before = await frame.locator('li button').allTextContents()
      await last('li button').press('Space')
      assert.deepEqual(await frame.locator('li button').allTextContents(), [
        before[2],
        before[0],
        before[1],
      ])
      assert.ok(await hasFocus('li button'))
      assert.ok((await status()).includes(before[2]))
      break
    }
    case 'g29a':
      await press()
      assert.ok(await first('#pane').isHidden())
      await first('#size').press('End')
      await press()
      assert.ok(await first('#pane').isVisible())
      assert.equal(await text('output'), '344 px')
      assert.equal(await first('#pane').evaluate((el) => el.style.getPropertyValue('--w')), '344px')
      break
    case 'g95a': {
      const names = await frame.locator('li').allTextContents()
      await press()
      assert.equal(await count('section:visible'), 1)
      assert.equal(await count('section:first-of-type li'), 4)
      assert.deepEqual(await frame.locator('li').allTextContents(), names)
      await press()
      assert.equal(await count('section:visible'), 2)
      assert.equal(await count('section:last-of-type li'), 2)
      assert.deepEqual(await frame.locator('li').allTextContents(), names)
      break
    }
    case 'g92b':
      await frame.fill('#city', 'Ternate')
      await press()
      assert.ok(await hasFocus('#name'))
      assert.equal(await first('#name').getAttribute('aria-invalid'), 'true')
      await frame.waitForFunction(() => {
        const hint = document.querySelector('#hint')
        return (
          hint.clientHeight > 0 &&
          hint.clientHeight >= hint.scrollHeight &&
          // biome-ignore lint/performance/useDomNodeTextContent: The expanding error must expose rendered text before the next action.
          hint.innerText.trim().length > 0
        )
      })
      assert.ok(await text('#hint'))
      await frame.fill('#name', 'Tia')
      await press()
      assert.equal(await first('#name').getAttribute('aria-invalid'), 'false')
      assert.equal(await text('#hint'), '')
      assert.equal(await first('#city').inputValue(), 'Ternate')
      assert.match(await status(), /valid|Valid/)
      break
    case 'd98a':
      for (const part of ['c', 'b', 'a']) {
        await first('[data-part=' + part + ']').press('Space')
        assert.equal(await count('[aria-pressed=true]'), 2)
        assert.equal(await count('[aria-pressed=true][data-part=' + part + ']'), 2)
      }
      break
    case 'd71a':
      await first('button').focus()
      assert.equal(await first('button').getAttribute('aria-expanded'), 'true')
      await first('button').press('Escape')
      assert.equal(await first('button').getAttribute('aria-expanded'), 'false')
      await first('button').press('Space')
      assert.equal(await first('button').getAttribute('aria-expanded'), 'true')
      await last('button').focus()
      assert.equal(await first('button').getAttribute('aria-expanded'), 'false')
      assert.equal(await last('button').getAttribute('aria-expanded'), 'true')
      await last('button').click()
      assert.equal(await count('[aria-expanded=true]'), 0)
      break
    case 'd91a': {
      const start = await text('output')
      await first('button').press('ArrowDown')
      assert.match(await text('output'), /^2 \/ /)
      assert.ok(await hasFocus('button'))
      await first('button').press('ArrowUp')
      assert.equal(await text('output'), start)
      break
    }
    case 'd84a': {
      const program = () => first('code').textContent()
      const initial = await program()
      assert.match(initial, /zone: "WIB",\n {2}id: 42,\n {2}name: "Banda"/)
      await press()
      assert.match(await program(), /id: 42,\n {2}name: "Banda",\n {2}zone: "WIB"\n};/)
      await press()
      assert.equal(await program(), initial)
      break
    }
    case 'd51a': {
      const decimal = () =>
        first('output').evaluate((el) => {
          const range = document.createRange()
          range.setStart(el.firstChild, 1)
          range.setEnd(el.firstChild, 2)
          const { x, y } = range.getBoundingClientRect()
          return [Math.round(x), Math.round(y)]
        })
      const before = await decimal()
      assert.match(await text('output'), /^0[.,]02$/)
      await press()
      await settle()
      assert.match(await text('output'), /^0[.,]023147$/)
      assert.deepEqual(await decimal(), before)
      await press()
      assert.match(await text('output'), /^0[.,]02$/)
      assert.deepEqual(await decimal(), before)
      break
    }
    case 'd97a':
      await press('summary')
      assert.ok(await first('details span').isVisible())
      await press('summary')
      assert.ok(await first('details span').isHidden())
      break
    case 'd09a': {
      const source = await text('p')
      assert.equal(await text('output'), '1 / 3')
      await press('input')
      assert.equal(await text('output'), '2 / 3')
      await press()
      assert.equal(await text('output'), '3 / 3')
      await press()
      assert.equal(await text('output'), '1 / 3')
      await frame.fill('input', '?')
      assert.equal(await first('#go').isDisabled(), true)
      await frame.fill('input', '')
      assert.equal(await text('output'), '')
      assert.equal(await text('p'), source)
      break
    }
    case 'c04a':
    case 'c11a':
    case 'c12a': {
      const options = await frame
        .locator('#look option')
        .evaluateAll((list) => list.map((el) => el.value))
      const expected = {
        c04a: ['orbit', 'dots', 'tiles', 'levels', 'sand', 'scan'],
        c11a: ['arc', 'satellite', 'infinity', 'merge'],
        c12a: ['rail', 'fold', 'stitch'],
      }
      assert.deepEqual(options, expected[id])
      for (const choice of options) {
        await frame.selectOption('#look', choice)
        await frame.waitForSelector('.stage.running svg.' + choice + ':visible')
        assert.equal(await count('.stage svg:visible'), 1)
        await frame.waitForFunction(() =>
          document
            .querySelector('.stage svg:not([hidden])')
            .getAnimations({ subtree: true })
            .some((a) => a.playState === 'running'),
        )
        assert.match(await status(), /Menunggu|Waiting/)
      }
      await frame.waitForSelector('.stage:not(.running)')
      await settle()
      if (id === 'c04a') {
        // The indeterminate motion ends before the measured stage starts.
        await awaitState('[role=status]', /^8 \/ 8 MiB$/)
        assert.equal(await status(), '8 / 8 MiB')
        assert.equal(await first('#value').getAttribute('stroke-dasharray'), '8 8')
      } else assert.match(await status(), /selesai|complete/)
      break
    }
    case 'c21b':
      await press()
      assert.equal(await count('rect.ready'), 1)
      assert.equal(await count('#cover rect:nth-child(5).ready'), 1)
      await press('#switch')
      await frame.waitForSelector('#cover rect:nth-child(9).ready')
      assert.match(await text('h1'), /selatan|South/)
      assert.equal(await count('rect.ready'), 9)
      break
    case 'c15b': {
      await press()
      await frame.waitForFunction(() => document.querySelector('progress').value >= 4)
      const sent = await number('progress')
      await press('#copy')
      assert.equal(await count('li:visible'), 2)
      assert.ok((await number('progress')) >= sent)
      assert.equal(await first('progress').evaluate((el) => el.max), 24)
      await press('#copy')
      assert.match(await status(), /3 .+ · 2 .+ · /)
      break
    }
    case 'c20b':
      await press()
      await awaitState('output', /\d+–\d+/)
      await press('#freeze')
      await awaitState('output', /Menunggu|Waiting/)
      await press('#freeze')
      await awaitState('output', /Perkiraan|Estimated/)
      break
    case 'c22b':
      await frame.fill('#qty', '62')
      await press()
      assert.equal(await first('#qty').inputValue(), '62')
      assert.equal(await first('#conflict').isVisible(), true)
      await press('#keep')
      assert.equal(await first('#qty').inputValue(), '62')
      await press()
      await press('#take')
      assert.equal(await first('#qty').inputValue(), '20')
      assert.ok(await hasFocus('#qty'))
      break
    case 'm68a':
      await press()
      await awaitState('[role=status]', /Memeriksa|Verifying/)
      assert.equal(await first('code').isVisible(), false)
      await frame.waitForSelector('code:visible')
      assert.match(await text('code'), /^SHA-256 · [a-f0-9]{64}$/)
      await first('input').check()
      await press()
      await awaitState('[role=status]', /berbeda|Mismatch/)
      assert.equal(await first('code').isVisible(), false)
      assert.equal(await text('code'), '')
      break
    case 'c25b':
      await first('input').check()
      await last('input').check()
      assert.equal(await count('[aria-busy=true]'), 2)
      assert.match(await status(), /1 · 2/)
      await first('input').uncheck()
      assert.equal(await count('[aria-busy=true]'), 1)
      await awaitState('section:last-of-type p', /16 \+ 24/)
      assert.match(await status(), /1 · 1/)
      await last('input').uncheck()
      await first('input').check()
      await first('input').uncheck()
      assert.equal(await count('[aria-busy=true]'), 0)
      assert.match(await status(), /2 · 0/)
      break
    case 'k79b': {
      const width = () => first('th').evaluate((el) => Math.round(el.getBoundingClientRect().width))
      const initial = await width()
      await press()
      await frame.waitForSelector('tbody tr:nth-child(2)')
      assert.equal(await width(), initial)
      await press('#stop')
      const end = await count('tbody tr')
      assert.ok(end >= 2 && end < 8)
      await frame.waitForTimeout(445)
      assert.equal(await count('tbody tr'), end)
      await press()
      await frame.waitForSelector('tbody tr:nth-child(8)')
      assert.equal(await width(), initial)
      assert.equal(await first('#stop').isDisabled(), true)
      break
    }
    case 'c24b':
      await press()
      assert.match(await status(), /memori|Memory/)
      await first('input').check()
      await frame.fill('#note', 'New note')
      await awaitState('[role=status]', /Konfirmasi|acknowledgment/)
      assert.match(await status(), /Suntingan|Unsaved/)
      await press()
      await first('input').uncheck()
      assert.match(await status(), /#2/)
      assert.match(await status(), /memori|Memory/)
      break
    case 'c14b':
      await press()
      await awaitState('output', /2 \/ 2/)
      assert.equal(await count('b.skipped'), 1)
      await first('input').check()
      await press()
      await awaitState('output', /3 \/ 3/)
      assert.equal(await count('b.skipped'), 0)
      break
    case 'c21c':
      await first('input').check()
      await press()
      await awaitState('[role=status]', /^288 px/)
      await frame.waitForTimeout(575)
      assert.match(await first('img').getAttribute('src'), /ridge-medium\.webp$/)
      await first('input').uncheck()
      await press()
      await awaitState('[role=status]', /^1320 px/)
      assert.equal(await first('img').evaluate((el) => el.naturalWidth), 1320)
      break
    case 'c29b':
      await first('#go').dblclick()
      assert.match(await status(), /Dibatalkan|Cancelled/)
      assert.match(await status(), /0$/)
      await press()
      await awaitState('[role=status]', /1$/)
      assert.match(await status(), /Terkirim|Sent/)
      break
    case 'j30b':
      await first('input').press('ArrowRight')
      assert.equal(await count('input:checked'), 1)
      assert.equal(await count('circle.active'), 1)
      await first('input:checked').press('ArrowRight')
      assert.equal(await count('path.active'), 1)
      break
    case 'j31a':
      await first('#go').dblclick()
      await frame.waitForSelector('#view:visible')
      await press('#view')
      assert.equal(await count('li'), 2)
      await press()
      await frame.waitForSelector('#receipts li:nth-child(3)')
      assert.deepEqual(await frame.locator('li').allTextContents(), [
        'Ari · INV-001',
        'Rio · INV-002',
        'Dita · INV-003',
      ])
      await press()
      assert.equal(await count('li'), 0)
      break
    case 'c72b': {
      const width = await first('#go').evaluate((el) => el.offsetWidth)
      await press()
      await press()
      assert.equal(await first('#go').getAttribute('aria-disabled'), 'true')
      await frame.waitForSelector('#go:not([aria-disabled])')
      assert.match(await text('#go'), /Kirim ulang|Resend code/)
      assert.equal(await first('#go').evaluate((el) => el.offsetWidth), width)
      break
    }
    case 'h36a':
      await press()
      await first('input').press('End')
      assert.equal(await count('.above #views:visible'), 1)
      await first('input').press('Escape')
      assert.equal(await count('#views:visible'), 0)
      assert.ok(await hasFocus('#go'))
      break
    case 'j33a':
      await press()
      await press()
      await press()
      await settle()
      assert.match(await status(), /Bisu|Muted/)
      assert.equal(await first('button').getAttribute('aria-pressed'), 'true')
      assert.equal(await count('audio,video'), 0)
      break
    case 'c08b':
      await first('#go').focus()
      await first('#go').dispatchEvent('keydown', { key: 'K', shiftKey: true })
      assert.equal(await count('kbd.held'), 2)
      await frame.evaluate(() => window.dispatchEvent(new Event('blur')))
      assert.equal(await count('kbd.held'), 0)
      break
    case 'g118b':
      await frame.evaluate(() => scrollTo(0, document.body.scrollHeight))
      await frame.waitForSelector('button.docked')
      await press()
      assert.equal(await count('li'), 6)
      assert.ok(await hasFocus('#go'))
      break
    case 'c70b': {
      const book = first('.cart .copy')
      assert.equal(await book.isVisible(), false)
      const clicks = await first('#go').evaluateHandle((el) => {
        const received = []
        el.addEventListener('click', () => received.push(el.getAttribute('aria-disabled')), true)
        return received
      })
      await first('#go').dblclick()
      assert.deepEqual(await clicks.jsonValue(), [null, 'true'])
      await clicks.dispose()
      await frame.waitForSelector('.row button:focus')
      assert.ok(await hasFocus('.row button:last-child'))
      assert.equal(await text('output'), '1')
      await settle()
      assert.ok(await book.isVisible())
      const basket = await first('.cart > path').boundingBox()
      const copy = await book.boundingBox()
      assert.ok(copy.width > 0 && copy.x > basket.x && copy.x + copy.width < basket.x + basket.width)
      assert.ok(copy.y < basket.y && copy.y + copy.height > basket.y)
      await last('.row button').click()
      assert.equal(await text('output'), '2')
      await first('.row button').dblclick()
      assert.ok(await hasFocus('#go'))
      assert.equal(await book.isVisible(), false)
      break
    }
    case 'b93a':
      await press()
      assert.equal(await first('#track').getAttribute('aria-hidden'), 'false')
      await awaitState('[role=status]', /100%/)
      assert.equal(await number('progress'), 100)
      await press()
      assert.equal(await first('#track').getAttribute('aria-hidden'), 'true')
      break
    case 'e49a':
    case 'e38b':
    case 'b43a': {
      const control = first('input[type=range]')
      await control.press('Home')
      const a = await pixelSum()
      await control.press('End')
      const b = await pixelSum()
      if (id === 'e38b') {
        await control.press('Home')
        for (let k = 0; k < 15; k++) await control.press('ArrowRight')
        assert.match(await text('output'), /Selaras|Aligned/)
        assert.notEqual(await pixelSum(), a)
      } else assert.ok(a < b)
      break
    }
    case 'e09a': {
      const color = () => first('feFuncR').getAttribute('tableValues')
      const a = await color()
      await press()
      await frame.waitForFunction(() =>
        document.querySelector('feFuncR').getAttribute('tableValues').startsWith('0.35'),
      )
      assert.notEqual(await color(), a)
      break
    }
    case 'e54a':
      await first('input').press('End')
      assert.ok(Math.abs(Number(await first('rect').getAttribute('x')) - 244.8) < 0.01)
      assert.match(await first('#mirror').getAttribute('transform'), /scale\(-1 1\)/)
      break
    case 'b103a':
      await first('input').press('End')
      assert.deepEqual(
        await frame
          .locator('#trace use')
          .evaluateAll((lines) => lines.map((line) => parseFloat(line.style.strokeDashoffset))),
        [0, 0],
      )
      await first('input').press('Home')
      assert.equal(await text('output').then((value) => value.match(/\d+/g).join(',')), '0,0')
      break
    case 'b106a':
      await frame.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
      await frame.waitForFunction(() =>
        [...document.querySelectorAll('svg path')].every(
          (path) => parseFloat(path.style.strokeDashoffset) === 0,
        ),
      )
      await frame.evaluate(() => scrollTo(0, 0))
      await tick()
      assert.ok(await last('path').evaluate((path) => parseFloat(path.style.strokeDashoffset) > 10))
      break
    case 'b57a':
      await first('#go').click({ position: { x: 10, y: 15 } })
      await first('#go').dblclick()
      await settle()
      await tick()
      assert.equal(await count('img:visible'), 1)
      assert.match(await first('img:visible').getAttribute('src'), /valley/)
      break
    case 'e46b':
    case 'e42a': {
      const property = id === 'e46b' ? '--x' : '--y'
      await first('input').press('Home')
      assert.equal(
        await first('.stage').evaluate((el, key) => el.style.getPropertyValue(key), property),
        id === 'e46b' ? '-42px' : '0%',
      )
      if (id === 'e42a') {
        await press()
        assert.equal(await count('.stage.sharp'), 1)
      }
      break
    }
    default:
      await checkLesson(frame, id)
  }
}
