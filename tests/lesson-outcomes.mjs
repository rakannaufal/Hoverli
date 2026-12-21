import assert from 'node:assert/strict'
import { checkDelivery } from './delivery-outcomes.mjs'

// Verify the lesson that a visitor can observe, independently from the generic control sweep.
export async function checkLesson(frame, id) {
  if (/^(e318|c3(3[7-9]|4[0-9]|5[0-4])|m30[0-9])a$/.test(id)) return checkDelivery(frame, id)
  const first = (q) => frame.locator(q).first()
  const last = (q) => frame.locator(q).last()
  const press = (q = '#go', key = 'Enter') => first(q).press(key)
  const text = (q) => first(q).innerText()
  const count = (q) => frame.locator(q).count()
  const value = (q, name) => first(q).getAttribute(name)
  const style = (q, property, part = null) =>
    first(q).evaluate(
      (element, [property, part]) => getComputedStyle(element, part).getPropertyValue(property),
      [property, part],
    )
  const settle = () =>
    frame.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'))
  const tick = () =>
    frame.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
  const progress = (q, expression) =>
    frame.waitForFunction(
      ([q, source]) => new RegExp(source).test(document.querySelector(q)?.textContent || ''),
      [q, expression.source],
    )
  const jump = async (position) => {
    await frame.evaluate(
      (position) => scrollTo(0, position * (document.documentElement.scrollHeight - innerHeight)),
      position,
    )
    await tick()
  }
  if (id === 'd03a' || id === 'd03b') {
    assert.ok(
      await frame.evaluate(async () => {
        await document.fonts.ready
        return Array.from(document.fonts).some(
          (face) =>
            face.family.includes('Plus Jakarta Sans') &&
            face.status === 'loaded' &&
            face.weight === '200 800',
        )
      }),
    )
  }
  switch (id) {
    case 'e303a':
      await press('#control', 'Home')
      assert.equal(await count('.used'), 1)
      await press('#control', 'End')
      assert.deepEqual(await frame.locator('.used b').allTextContents(), ['503', '429', '503'])
      assert.match(await text('#state'), /Batas tercapai|Limit reached/)
      break
    case 'e304a':
      await press('#control', 'Home')
      await first('img').evaluate((img) => img.decode())
      await press('#control', 'End')
      assert.equal(await count('img'), 0)
      assert.equal(await text('#state'), 'AbortError')
      await press('#control', 'Home')
      await first('img').evaluate((img) => img.decode())
      break
    case 'e305a':
      for (const [key, letters] of [
        ['Home', 'ABC'],
        ['End', 'CBA'],
      ]) {
        await press('#control', key)
        assert.deepEqual(await frame.locator('.tile b').allTextContents(), [...letters])
        assert.equal(await text('.first span'), '0 px')
      }
      break
    case 'e309a':
    case 'e310a':
    case 'e311a':
    case 'e312a':
    case 'e313a':
    case 'e314a':
    case 'e315a':
    case 'e316a':
    case 'e317a': {
      const slot = '#slot'
      const verifyEmpty = async () => {
        assert.equal(await count('#slot > *'), 0)
        if (id === 'e313a') assert.equal(await count('img'), 0)
      }
      await verifyEmpty()
      await press()
      assert.ok(await first(slot).isVisible())
      if (id === 'e309a') {
        await press('#film', 'End')
        assert.equal(await value('#slot img', 'src'), 'coast.webp')
        assert.equal(await text('#slot span'), '00:09')
      } else if (id === 'e310a') {
        await press('#zoom', 'End')
        assert.equal(await text('#slot span'), '1.8×')
        assert.match(await style('#slot svg', 'transform'), /1\.8/)
      } else if (id === 'e311a') assert.equal(await count('#slot li'), 2)
      else if (id === 'e312a') assert.equal(await count('.chat p'), 2)
      else if (id === 'e313a') {
        await first('img').evaluate((img) => img.decode())
        assert.equal(await value('img', 'src'), 'coast.webp')
      } else if (id === 'e314a') {
        await press('#page', 'End')
        assert.equal(await text('article b'), '03')
        assert.match(await text('article h2'), /Danau|Lake/)
      } else if (id === 'e315a') {
        assert.equal(await text('code em'), '.card')
        assert.equal(await text('code .rule span'), '16px')
      } else if (id === 'e316a') {
        assert.equal(await count('.chart span'), 5)
        assert.equal(await style('.chart span', 'height', '::after'), '32px')
      } else assert.match(await text('.photo b'), /Tersimpan|Saved/)
      await press()
      await verifyEmpty()
      break
    }
    case 'q331a': {
      const links = frame.locator('.surface a')
      assert.equal(await links.count(), 2)
      const before = await style('a', 'background-color')
      await press()
      assert.notEqual(await style('a', 'background-color'), before)
      for (const [i, id] of ['forest', 'lake'].entries()) {
        await links.nth(i).press('Enter')
        assert.equal(await value(':focus', 'id'), id)
      }
      await press()
      assert.equal(await style('a', 'background-color'), before)
      break
    }
    case 'q338a': {
      const words = await frame.locator('p span').allTextContents()
      for (const [key, pos] of [
        ['Home', 0],
        ['ArrowRight', 1],
        ['End', words.length - 1],
      ]) {
        await press('#control', key)
        assert.equal(await count('span[aria-current]'), 1)
        assert.equal(await text('span[aria-current]'), words[pos])
        assert.equal(
          await value('#control', 'aria-valuetext'),
          `${pos + 1} / ${words.length} · ${words[pos]}`,
        )
      }
      break
    }
    case 'k337a':
    case 'k338a':
    case 'k339a':
    case 'k340a':
    case 'k341a':
    case 'k342a':
    case 'k343a':
    case 'k344a': {
      const inspect = async (key, metric, places) => {
        if (typeof key === 'string') await press('#control', key)
        else
          await first('#control').evaluate((range, position) => {
            range.value = String(position)
            range.dispatchEvent(new Event('input', { bubbles: true }))
          }, key)
        const state = await value('#control', 'aria-valuetext')
        assert.equal(state, await value('canvas', 'aria-label'))
        assert.match(await text('#value'), metric)
        const results = state.split(/ · (?:Hasil|Results) /).at(-1)
        if (places) assert.equal(results, [...places].join(', '))
        else assert.match(results, /^(Tidak ada|None)$/)
        const count = id === 'k344a' ? places : places.length + ' / ' + (id === 'k341a' ? 6 : 8)
        assert.equal(await text('#matches'), count)
      }
      if (id === 'k337a') {
        await inspect('Home', /^460 m$/, '')
        await inspect(62, /^1700 m$/, 'CF')
        await inspect('ArrowRight', /^1720 m$/, 'CFG')
        await inspect('End', /^2460 m$/, 'BCEFG')
      } else if (id === 'k338a') {
        await inspect('Home', /^0%$/, 'A')
        await inspect('End', /^100%$/, 'ABCDEFGH')
      } else if (id === 'k339a') {
        await inspect('Home', /^80 m$/, '')
        await inspect(10, /^160 m$/, 'E')
        await inspect('End', /^880 m$/, 'CDE')
      } else if (id === 'k340a') {
        await inspect('Home', /^0 (menit|min)$/, '')
        await inspect(25, /^15 (menit|min)$/, 'CEF')
        await inspect('End', /^60 (menit|min)$/, 'ABCDEFGH')
      } else if (id === 'k341a') {
        await inspect('Home', /^06:00$/, 'A')
        await inspect(41, /^12:50$/, 'BCD')
        await inspect('ArrowRight', /^13:00$/, 'BD')
        await inspect(66, /^17:00$/, 'CDE')
        await inspect('End', /^22:40$/, '')
      } else if (id === 'k342a') {
        await inspect('Home', /^A · E · B$/, 'AEB')
        await inspect('End', /^H · D · G$/, 'HDG')
      } else if (id === 'k343a') {
        await inspect('Home', /^(Barat|West)$/, 'ABE')
        await inspect('ArrowRight', /^(Tengah|Central)$/, 'CF')
        await inspect('ArrowRight', /^(Timur|East)$/, 'DGH')
        await inspect('ArrowLeft', /^(Tengah|Central)$/, 'CF')
      } else {
        await inspect('Home', /^(Otomatis|Auto)$/, 'A')
        await inspect('End', /^\+400 m$/, 'H')
        await inspect('Home', /^(Otomatis|Auto)$/, 'A')
      }
      break
    }
    case 'g356a':
      assert.deepEqual(await frame.locator('.route b').allTextContents(), ['CGK', 'DPS'])
      assert.deepEqual(await frame.locator('dd').allTextContents(), ['08.00', 'B4', '14A'])
      break
    case 'd414a':
      assert.deepEqual(await frame.locator('dt code').allTextContents(), ['404', '429', '503'])
      assert.match(await frame.locator('dd').nth(1).innerText(), /Tunggu|Wait/)
      break
    case 'l470a':
    case 'l471a': {
      const read = async () => {
        const description = await value('#control', 'aria-valuetext')
        assert.equal(await value('canvas', 'aria-label'), description)
        return description.match(/[+-]?\d+/g).map(Number)
      }
      await press('#control', 'Home')
      if (id === 'l470a') {
        assert.deepEqual(await read(), [1, 82, 12])
        await press('#control', 'ArrowRight')
        assert.deepEqual(await read(), [2, 32, 26])
        await press('#control', 'End')
        assert.deepEqual(await read(), [6, 61, 22])
      } else {
        assert.deepEqual(await read(), [1, 82, 2, 32, 50])
        await press('#pin')
        await press('#control', 'End')
        assert.deepEqual(await read(), [6, 61, 1, 82, -21])
        await press('#pin', 'Space')
        assert.deepEqual(await read(), [6, 61, 6, 61, 0])
        await press('#pin')
        assert.deepEqual(await read(), [6, 61])
        await press('#control', 'ArrowLeft')
        assert.deepEqual(await read(), [5, 93])
        // Text zoom does not necessarily change viewport breakpoints.
        const fit = await first('#pin').evaluate((button) => {
          const root = document.documentElement
          const panel = button.closest('main')
          const track = panel.querySelector('#control')
          const { fontSize } = root.style
          const { maxWidth } = panel.style
          try {
            root.style.fontSize = '200%'
            panel.style.maxWidth = '272px'
            const rect = track.getBoundingClientRect()
            return rect.width >= 220 && button.getBoundingClientRect().top >= rect.bottom
          } finally {
            root.style.fontSize = fontSize
            panel.style.maxWidth = maxWidth
          }
        })
        assert.ok(fit, 'Pin action must wrap below the range at 200% text size')
      }
      break
    }
    case 'o356a':
    case 'o357a':
    case 'o358a': {
      // Sample the same interior disk, excluding silhouette antialiasing.
      const levels = await first('canvas').evaluate((canvas) => {
        const { data } = canvas.getContext('2d').getImageData(340, 116, 280, 280)
        const greens = new Set()
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] === 0) throw Error('Missing triangle')
          greens.add(data[i + 1])
        }
        return greens.size
      })
      assert.ok(id === 'o358a' ? levels >= 8 && levels <= 84 : levels > 100, id + ' ' + levels)
      break
    }
    case 'd376a':
    case 'd377a':
    case 'd378a':
    case 'd379a':
    case 'd380a':
    case 'd381a':
    case 'd382a':
    case 'd383a':
    case 'd384a': {
      const before = await text('.reading')
      await press()
      assert.equal(await value('#go', 'aria-pressed'), 'true')
      assert.notEqual(await text('.reading'), before)
      if (id === 'd376a') assert.match(await text('aside'), /Tepian|Shore/)
      if (id === 'd377a') {
        const hash = await text('code')
        assert.equal(hash, '#shore')
        assert.equal(await count(hash), 1)
      }
      if (id === 'd378a')
        assert.match(await frame.evaluate(() => window.getSelection().toString()), /Hoverli/)
      if (id === 'd379a') assert.notEqual(await style('svg', 'fill'), 'none')
      if (id === 'd380a') {
        const columns = await frame.locator('.parallel p:visible').all()
        assert.equal(columns.length, 2)
        assert.ok((await columns[0].boundingBox()).x < (await columns[1].boundingBox()).x)
        assert.notEqual(await value('html', 'lang'), await value('p[lang]', 'lang'))
      }
      if (id === 'd381a') assert.equal(await style('.reading p', 'font-size'), '22px')
      if (id === 'd382a') {
        assert.equal(await count('ol li:nth-child(2).moved'), 1)
        assert.match(await text('.moved'), /Shore|Tepian/)
      }
      if (id === 'd383a') assert.match(await text('.reading'), /MLA[\s\S]+2026\.$/)
      if (id === 'd384a') assert.match(await text('aside'), /kemarau|dry season/)
      await press()
      assert.equal(await text('.reading'), before)
      assert.equal(await value('#go', 'aria-pressed'), 'false')
      break
    }
    case 'd03a': {
      const label = first('summary span')
      const initial = (await label.boundingBox()).width
      await first('summary').hover()
      await settle()
      assert.ok(Number(await style('summary span', 'font-weight')) >= 700)
      assert.ok(Math.abs((await label.boundingBox()).width - initial) < 1)
      await press('summary')
      assert.equal(await count('details[open]'), 1)
      break
    }
    case 'd17a': {
      const origin = await first('a').boundingBox()
      await first('a').hover()
      await settle()
      assert.equal((await first('a').boundingBox()).height, origin.height)
      const slot = await first('a span').boundingBox()
      assert.ok(Math.abs((await last('b').boundingBox()).y - slot.y) < 1)
      await press('a')
      await frame.waitForSelector('#project:target')
      break
    }
    case 'd05a':
      await press('input', 'Home')
      assert.equal(await value('#arc', 'd'), 'M25 150Q170 150 315 150')
      await press('input', 'End')
      assert.equal(await value('#arc', 'd'), 'M25 150Q170 -90 315 150')
      assert.equal(await value('textPath', 'startOffset'), '50%')
      break
    case 'd20a':
    case 'd33a': {
      const tops = await frame
        .locator('h1 span')
        .evaluateAll((items) => items.map((el) => el.getBoundingClientRect().top))
      assert.equal(tops.length, id === 'd20a' ? 3 : 5)
      assert.ok(Math.max(...tops) - Math.min(...tops) < 1)
      break
    }
    case 'd25a':
      assert.ok(parseFloat(await style('h1', 'letter-spacing')) > 0)
      assert.ok(
        await first('h1').evaluate((el) => {
          const range = document.createRange()
          range.selectNodeContents(el)
          const tracking = parseFloat(getComputedStyle(el).letterSpacing)
          return Math.abs(range.getBoundingClientRect().width - tracking - el.clientWidth) < 3
        }),
      )
      break
    case 'd26a':
      assert.equal(await style('path', 'fill-opacity'), '1')
      assert.equal(parseFloat(await style('path', 'stroke-dashoffset')), 0)
      break
    case 'd18a':
      await press()
      await progress('output', /\+4/)
      assert.equal(await text('b'), '4')
      assert.equal(await text('span'), '+')
      await press()
      await progress('output', /[-−]3/)
      assert.equal(await text('b'), '3')
      break
    case 'd30a':
    case 'd31a': {
      const q = id === 'd30a' ? 'svg.joined' : 'h1.offset'
      for (const expected of [true, false]) {
        await press()
        assert.equal(await value('#go', 'aria-pressed'), String(expected))
        assert.equal(await count(q), Number(expected))
      }
      break
    }
    case 'd15a':
      assert.equal((await text('span')).normalize(), (await value('p', 'aria-label')).normalize())
      assert.equal(await value('span', 'aria-hidden'), 'true')
      break
    case 'd16a': {
      const initial = await text('span')
      const width = (await first('span').boundingBox()).width
      await press()
      await frame.waitForFunction(
        () =>
          document.querySelector('span').offsetWidth > 0 &&
          !document.querySelector('span').style.width &&
          document.getAnimations().every((a) => a.playState !== 'running'),
      )
      assert.notEqual(await text('span'), initial)
      assert.ok((await first('span').boundingBox()).width > width)
      await press()
      assert.equal(await text('span'), initial)
      break
    }
    case 'd21a':
      await press('input', 'Home')
      assert.equal(Number(await value('textPath', 'startOffset')), 4)
      await press('input', 'End')
      assert.ok(
        await frame.evaluate(
          () =>
            Math.abs(
              document.querySelector('#river').getTotalLength() -
                document.querySelector('text').getComputedTextLength() -
                Number(document.querySelector('textPath').getAttribute('startOffset')) -
                4,
            ) < 1,
        ),
      )
      break
    case 'd23a': {
      const start = await text('ol')
      await press()
      await frame.waitForFunction(() =>
        document
          .querySelector('section')
          .getAnimations()
          .some((a) => a.currentTime > 0),
      )
      await settle()
      assert.equal(await text('ol'), start)
      assert.equal(await style('section', 'transform'), 'none')
      break
    }
    case 'd28a':
      assert.equal(await value('text', 'filter'), null)
      assert.equal(Number(await value('feDisplacementMap', 'scale')), 0)
      break
    case 'd32a':
      assert.equal(
        await frame.evaluate(() => {
          const field = document.querySelector('input')
          for (let i = 0; i <= 10; i++) {
            field.value = i * 10
            field.dispatchEvent(new Event('input'))
          }
          return document.querySelectorAll('strong[aria-hidden]').length
        }),
        6,
      )
      await frame.waitForSelector('strong[aria-hidden]', { state: 'detached' })
      assert.equal(await count('strong'), 1)
      break
    case 'd34a': {
      const title = await text('[role=status]')
      await press()
      assert.match(await text('[role=status]'), /ANGIN|WIND/)
      await press()
      assert.equal(await text('[role=status]'), title)
      break
    }
    case 'd36a':
      await first('summary').focus()
      await last('summary').focus()
      await settle()
      assert.equal(await style('summary', 'background-size'), '0px 3px')
      assert.equal(await style('details:last-child summary', 'background-size'), '100% 3px')
      break
    case 'd39a':
      assert.ok(
        await frame.evaluate(() => {
          const range = document.createRange()
          range.selectNodeContents(document.querySelector('span'))
          const lines = [...range.getClientRects()].filter((r) => r.width)
          const marks = [...document.querySelectorAll('svg path')]
          return (
            lines.length > 0 &&
            lines.length === marks.length &&
            marks.every((path, i) => Math.abs(path.getTotalLength() - lines[i].width) < 1)
          )
        }),
      )
      break
    case 'd40a':
      await press()
      await frame.waitForFunction(() =>
        document
          .querySelector('h1')
          .getAnimations()
          .some((a) => a.currentTime > 0),
      )
      await settle()
      assert.equal(await style('h1', 'background-position-y'), '100%')
      break
    case 't50a': {
      const title = (await text('h1')).replace(/\s+/g, '')
      const w = (await first('article').boundingBox()).width
      await press()
      assert.ok((await first('article').boundingBox()).width < w)
      assert.ok((await count('h1 > div')) > 1)
      await press()
      assert.equal((await text('h1')).replace(/\s+/g, ''), title)
      break
    }
    case 'a38a':
      await jump(1)
      await frame.waitForFunction(
        () => parseFloat(document.querySelector('p').style.getPropertyValue('--read')) > 95,
      )
      await jump(0)
      assert.ok(parseFloat(await style('p', '--read')) < 5)
      break
    case 'd03b':
      for (const [key, q] of [
        ['Home', 'b:first-child'],
        ['End', 'b:last-child'],
      ]) {
        await press('input', key)
        assert.equal(Number(await style(q, '--weight')), 800)
        await settle()
        assert.equal(Number(await style(q, 'font-weight')), 800)
        assert.equal(await count('h1 [aria-hidden=true]'), 1)
      }
      break
    case 'd82a': {
      const code = await text('code')
      for (const key of ['End', 'Home']) {
        await press('input', key)
        await tick()
        assert.equal(await text('code'), code)
        assert.ok(
          await frame.evaluate(() => {
            const r = document.createRange()
            r.selectNodeContents(document.querySelector('code'))
            const lines = new Set([...r.getClientRects()].map((s) => Math.round(s.top)))
            return document.querySelectorAll('i b').length === lines.size - 1
          }),
        )
      }
      break
    }

    case 'c08a':
      await press('button', 'Space')
      await press('button:nth-of-type(2)')
      assert.equal(await text('output'), 'AS_')
      await last('button').press('Enter')
      assert.equal(await text('output'), 'A_')
      break
    case 'c56a':
      await last('button').press('Space')
      assert.equal(await count('button[aria-current=step]'), 1)
      assert.equal(await text('[role=status]'), (await last('button').innerText()).trim())
      await settle()
      assert.equal(parseFloat(await style('button:focus-visible rect', 'stroke-dashoffset')), 0)
      break
    case 'c57a':
    case 'p25a':
    case 'p33a':
    case 'p34a': {
      const link = id === 'c57a'
      const source = first(link ? 'a' : 'summary')
      const rect = await source.boundingBox()
      // Enter the embedded document before the target. A single jump from the
      // parent can land on the iframe while Chromium is attaching its surface.
      await frame.page().mouse.move(rect.x - 8, rect.y + rect.height / 2, { steps: 3 })
      await source.hover()
      await frame.waitForSelector(link ? 'a:hover' : 'summary:hover')
      await settle()
      assert.deepEqual(await source.boundingBox(), rect)
      if (id === 'p25a') assert.equal(await style('svg', 'opacity'), '1')
      if (id === 'p33a' || id === 'p34a')
        assert.equal(
          await style('summary', 'animation-name', id === 'p33a' ? '::before' : '::after'),
          id === 'p33a' ? 'ring' : 'glint',
        )
      await source.press('Enter')
      await frame.waitForSelector(link ? 'article:target' : 'details[open]')
      break
    }
    case 'c60a':
    case 'p46a':
    case 'j29a':
    case 'b90a': {
      const box = await first('#go').boundingBox()
      for (const expected of ['true', 'false']) {
        await press('#go', 'Space')
        assert.equal(await value('#go', 'aria-pressed'), expected)
        if (id === 'b90a') assert.deepEqual(await first('#go').boundingBox(), box)
      }
      break
    }
    case 'c71a':
      for (const total of [9, 10, 9]) {
        const btn = total === 9 && (await text('output')) === '10' ? first('button') : last('button')
        await btn.press('Enter')
        assert.equal(await text('output'), String(total))
      }
      break
    case 'c72a': {
      const width = (await first('#go').boundingBox()).width
      const label = await text('#go span:not([aria-hidden=true])')
      await press()
      assert.notEqual(await text('#go span:not([aria-hidden=true])'), label)
      assert.equal((await first('#go').boundingBox()).width, width)
      break
    }
    case 'p35a':
      await first('#go').hover({ position: { x: 24, y: 15 } })
      assert.ok(parseFloat(await style('#go', '--x')) > 0)
      await press()
      await first('[role=status]').hover()
      assert.equal(await value('#go', 'style'), null)
      assert.match(await text('[role=status]'), /#224FA6/)
      break
    case 'p54a':
      await first('#go').dblclick()
      await progress('[role=status]', /Diterima|Accepted/)
      await frame.waitForSelector('#go:not([aria-busy])')
      break
    case 'p55a': {
      const start = await text('[role=status]')
      await first('#go').hover()
      assert.equal(await text('[role=status]'), start)
      await press()
      assert.notEqual(await text('[role=status]'), start)
      await press()
      assert.equal(await text('[role=status]'), start)
      break
    }
    case 'h40a':
      await press('#more')
      await last('#formats button').press('Space')
      assert.equal(await count('#go:focus'), 1)
      assert.equal(await value('#more', 'aria-expanded'), 'false')
      await press()
      assert.match(await text('[role=status]'), /SVG/)
      break
    case 'g118a': {
      await press()
      assert.equal(await count('#tools button:visible'), 3)
      const selected = (await last('#tools button').innerText()).trim()
      await last('#tools button').press('Enter')
      await frame.waitForSelector('#tools[hidden]', { state: 'attached' })
      assert.equal(await text('[role=status]'), selected)
      assert.equal(await count('#go:focus'), 1)
      break
    }
    case 'p61a':
      await press('button')
      assert.equal(await text('output'), '75%')
      assert.ok(await first('button').isDisabled())
      await last('button').press('Enter')
      assert.equal(await text('output'), '100%')
      await settle()
      assert.equal(await style('button:focus', 'top', '::after'), '-6px')
      break
    case 'a12a': {
      await frame.fill('input', 'Kediri')
      const button = await first('#go').elementHandle()
      await button.evaluate((el) => el.focus({ preventScroll: true }))
      await jump(0)
      const initial = await button.evaluate((el) => el.getBoundingClientRect().top)
      await press()
      await tick()
      assert.match(await text('[role=status]'), /Kediri/)
      assert.equal(await count('footer:not(.settled) #go:focus'), 1)
      assert.ok(Math.abs(initial - (await button.evaluate((el) => el.getBoundingClientRect().top))) < 1)
      await jump(0.5)
      await frame.waitForSelector('footer:not(.settled)')
      assert.ok(Math.abs(initial - (await button.evaluate((el) => el.getBoundingClientRect().top))) < 1)
      await jump(1)
      await frame.waitForSelector('footer.settled')
      assert.ok(
        await frame.evaluate(() => {
          const rect = (q) => document.querySelector(q).getBoundingClientRect()
          return Math.abs(rect('footer').bottom - rect('aside').top) < 1 && rect('#boundary').top >= 0
        }),
      )
      await press()
      assert.match(await text('[role=status]'), /Kediri/)
      await jump(0)
      await frame.waitForSelector('footer:not(.settled)')
      assert.equal(await count('button'), 1)
      assert.ok(await button.evaluate((el) => document.activeElement === el))
      await button.dispose()
      break
    }
    case 'c54a':
      await press('button', 'Space')
      assert.equal(await style('p', 'font-size'), '16px')
      await last('button').press('Space')
      assert.equal(await count('button[aria-pressed=true]'), 1)
      assert.ok(parseFloat(await style('p', 'font-size')) > 25)
      break

    case 't56a':
    case 't60a':
    case 'g55a': {
      const q = id === 't60a' ? 'article' : 'img'
      const start = await first(q).boundingBox()
      await press()
      await frame.waitForFunction(
        ([q, width]) => document.querySelector(q).getBoundingClientRect().width > width + 5,
        [q, start.width],
      )
      await press()
      await frame.waitForFunction(
        ([q, width]) => Math.abs(document.querySelector(q).getBoundingClientRect().width - width) < 1,
        [q, start.width],
      )
      break
    }
    case 't59a':
    case 'g105a': {
      const column = () =>
        frame
          .locator('section')
          .evaluateAll((items) => items.findIndex((el) => el.contains(document.activeElement)))
      await press()
      assert.equal(await column(), 1)
      await press()
      assert.equal(await column(), 0)
      assert.equal(await count('.drop'), 0)
      break
    }
    case 't62a': {
      const tools = frame.locator('div button')
      const names = await tools.allTextContents()
      await tools.last().press('Enter')
      await press()
      assert.equal(await count('div.column'), 1)
      assert.equal(await tools.last().getAttribute('aria-pressed'), 'true')
      assert.deepEqual(await tools.allTextContents(), names)
      break
    }
    case 'g44a':
      await press('input', 'Home')
      await tick()
      assert.ok((await first('strong').boundingBox()).y > (await first('img').boundingBox()).y + 40)
      assert.ok(parseInt(await text('output'), 10) < 300)
      await press()
      await press('input', 'End')
      await tick()
      assert.ok((await first('strong').boundingBox()).x > (await first('img').boundingBox()).x + 40)
      assert.equal(await value('#go', 'aria-pressed'), 'true')
      break
    case 'g23a': {
      const y = await first('section').evaluate((el) => {
        el.scrollTop = 85
        return el.scrollTop
      })
      assert.ok(y > 0)
      await press()
      assert.equal(await last('section').evaluate((el) => el.scrollTop), y)
      assert.equal(await first('section').evaluate((el) => el.scrollTop), 0)
      break
    }
    case 'g22a':
      await press()
      assert.equal(await count('section:visible'), 3)
      assert.match(await text('#diff'), /\+12/)
      await press()
      assert.equal(await count('section:visible'), 2)
      break
    case 'g28a':
      await press()
      assert.equal(await count('#go.right'), 1)
      await press()
      assert.equal(await count('#go.right'), 0)
      break
    case 'g30a':
      for (const key of ['Home', 'End']) {
        await press('input', key)
        assert.ok(
          await frame.evaluate(() => {
            const stage = document.querySelector('.stage').getBoundingClientRect()
            const tool = document.querySelector('#go').getBoundingClientRect()
            const word = document.querySelector('mark').getBoundingClientRect()
            return (
              tool.left >= stage.left - 1 &&
              tool.right <= stage.right + 1 &&
              (tool.right <= word.left || tool.left >= word.right || tool.top >= word.bottom)
            )
          }),
        )
      }
      break
    case 'g35a':
      for (const expected of [true, false]) {
        await press()
        assert.equal(await first('aside').evaluate((el) => el.inert), expected)
        assert.equal(await value('#go', 'aria-pressed'), String(expected))
      }
      break
    case 'g40a':
      await press('summary')
      assert.equal(await count('details[open]'), 1)
      assert.ok(
        Math.abs((await first('strong').boundingBox()).y - (await last('strong').boundingBox()).y) < 1,
      )
      break
    case 'g57a':
      await press('input', 'Home')
      assert.equal(await count('details span'), 1)
      await press('input', 'End')
      assert.equal(await count('header span'), 1)
      assert.equal(await count('details span'), 0)
      break
    case 'g72a':
      await jump(1)
      await frame.waitForFunction(
        () => getComputedStyle(document.querySelector('path:last-child')).opacity === '1',
      )
      assert.equal(await style('circle', 'opacity'), '0')
      await jump(0)
      await frame.waitForFunction(
        () => getComputedStyle(document.querySelector('circle')).opacity === '1',
      )
      break
    case 'g92a': {
      const before = (await last('button').boundingBox()).y
      await press('button')
      await settle()
      assert.equal(await count('section[inert]'), 1)
      assert.ok((await last('button').boundingBox()).y > before + 5)
      break
    }
    case 'g93a':
    case 'g93b':
      await press()
      assert.equal(await count('#files:visible'), 1)
      if (id === 'g93a') await press('.soft', 'ArrowLeft')
      else await press()
      assert.equal(await count('#go:focus'), 1)
      assert.equal(await count('#files:visible'), 0)
      break
    case 'g94a':
      await jump(1)
      await progress('ol', /80 ·/)
      assert.ok((await count('li')) < 80)
      await press()
      assert.equal(await count('li'), 80)
      await press()
      assert.ok((await count('li')) < 80)
      break
    case 'g96a':
      await press()
      assert.equal(await count('li.new'), 2)
      assert.match(await text('li'), /^06/)
      await press()
      assert.equal(await count('li'), 6)
      await frame.waitForFunction(() => document.querySelector('ul').scrollTop > 0)
      break
    case 'g104a':
      await press('input', 'End')
      await last('button').press('Space')
      assert.equal(await first('input').inputValue(), '0')
      assert.equal(await style('b:last-child', 'z-index'), '3')
      break
    case 'g109a':
      await first('input').check()
      await last('input').check()
      assert.match(await text('output'), /^2/)
      await press()
      assert.equal(await count('footer:visible,input:checked'), 0)
      assert.equal(await count('input:focus'), 1)
      break
    case 'g110a':
      await first('button').press('Enter')
      await last('button').press('Enter')
      await progress('p', /Malang · 08/)
      assert.equal(await text('h1'), await last('button').innerText())
      break
    case 'g119a':
      await frame.fill('input', 'Solo')
      await frame.fill('textarea', '12:30')
      await press()
      assert.equal(await text('[role=status]'), 'Solo · 12:30')
      break
    case 'g102a': {
      await press()
      const costs = await frame.locator('article b').allTextContents()
      assert.equal(costs.length, 3)
      const total = costs.reduce((n, price) => n + Number(price.replace(/\D/g, '')), 0)
      assert.equal(total, Number((await text('strong')).replace(/\D/g, '')))
      assert.equal(total, 600)
      await press()
      assert.equal(await count('article:visible'), 0)
      break
    }
    case 'g95b':
      await press('[data-week="15"]')
      assert.equal(await count('[data-week]:visible'), 1)
      assert.match(await text('h2'), /15–21/)
      await press('[data-week="15"]')
      assert.equal(await count('[data-week]:visible'), 4)
      break
    case 'g29b':
      await press('#size', 'End')
      await press('#width', 'Home')
      await frame.waitForSelector('.stage.narrow')
      assert.equal(await text('output'), await first('#size').inputValue())
      await press('#width', 'End')
      await frame.waitForSelector('.stage:not(.narrow)')
      assert.equal(await text('output'), await first('#size').inputValue())
      break
    case 'g94b':
      await press('#next')
      await last('#records button').press('Space')
      assert.equal(await count('#records button'), 0)
      assert.equal(await text('h2'), 'ST-408')
      await press()
      await frame.waitForSelector('[data-key="ST-408"].current:focus')
      break
    case 'g04a': {
      const labels = await frame.locator('button').allTextContents()
      // Flip temporarily positions both tiles absolutely. Inspect the grid while it has no in-flow children.
      const layout = await frame.evaluateHandle(() => {
        const stage = document.querySelector('.stage')
        const title = document.querySelector('h1')
        const height = stage.offsetHeight
        const top = title.getBoundingClientRect().top
        const shifts = []
        const sample = () => {
          const y = title.getBoundingClientRect().top
          if (stage.offsetHeight !== height || Math.abs(y - top) >= 1)
            shifts.push([stage.offsetHeight, y])
        }
        const observer = new ResizeObserver(sample)
        observer.observe(stage)
        stage.addEventListener('click', sample)
        return { shifts, observer }
      })
      await last('button').press('Space')
      await press('button', 'Space')
      await last('button').press('Space')
      await frame.waitForFunction(() => {
        const [a, b] = document.querySelectorAll('button')
        return (
          b.matches('[aria-pressed=true]:focus') &&
          a.matches('[aria-pressed=false]') &&
          b.offsetWidth > a.offsetWidth &&
          [a, b].every((el) => getComputedStyle(el).position !== 'absolute') &&
          !window.gsap.isTweening('button')
        )
      })
      assert.deepEqual(
        await layout.evaluate(({ shifts, observer }) => {
          observer.disconnect()
          return shifts
        }),
        [],
      )
      await layout.dispose()
      assert.deepEqual(await frame.locator('button').allTextContents(), labels)
      assert.ok((await last('button').boundingBox()).width > (await first('button').boundingBox()).width)
      break
    }
    case 'g23b':
      for (const key of ['Home', 'End']) {
        await press('input', key)
        const [a, b] = (await text('output')).split('/').map(Number)
        assert.equal(a + b, 100)
        assert.equal(a, Number(await first('input').inputValue()))
      }
      break
    case 'g89a':
      await first('input').uncheck()
      await settle()
      assert.equal(await count('li:visible'), 2)
      assert.ok(parseFloat(await style('li:nth-child(2)', 'border-top-left-radius')) > 0)
      await first('input').check()
      assert.equal(await count('li:visible'), 4)
      break

    case 'c14a':
    case 'c45a':
      for (let step = 1; step <= 3; step++) {
        await press()
        await frame.waitForSelector('#go:enabled')
        assert.equal(await count('li.done'), step)
        assert.equal(await count('li[aria-current]'), 0)
      }
      break
    case 'c16a':
      await press()
      await progress('output', /^80%$/)
      await frame.waitForSelector('#go:enabled')
      assert.deepEqual(
        await frame.locator('progress').evaluateAll((all) => all.map((p) => p.value)),
        [8, 2],
      )
      assert.equal(await text('output'), '100%')
      break
    case 'c20a':
      await press()
      await progress('[role=status]', /≈/)
      await progress('[role=status]', /Menghitung|Recalculating/)
      await progress('[role=status]', /≈/)
      await progress('label', /^100 \/ 100/)
      assert.equal(await first('progress').evaluate((el) => el.value), 100)
      break
    case 'c21a':
    case 'c27a':
    case 'c28a':
    case 'e64a':
      assert.ok(
        await last('img').evaluate(
          (el) => el.complete && el.naturalWidth > 32 && getComputedStyle(el).opacity === '1',
        ),
      )
      if (id === 'c27a') {
        assert.equal(await first('img').evaluate((el) => el.naturalWidth), 32)
        assert.match(await text('[role=status]'), /Ukuran penuh|Full size/)
      }
      if (id === 'e64a')
        assert.ok(
          await first('canvas').evaluate((el) => {
            const pixels = el.getContext('2d').getImageData(0, 0, 32, 20).data
            return el.width === 32 && el.height === 20 && new Set(pixels).size > 20
          }),
        )
      break
    case 'c24a':
      await press()
      await press('#details')
      await progress('span', /^100%$/)
      assert.equal(await count('section:visible'), 0)
      await press('#details')
      assert.equal(await first('progress').evaluate((el) => el.position), 1)
      break
    case 'c26a':
      assert.equal(await count('tbody tr:visible'), 3)
      assert.equal(await value('tbody', 'aria-hidden'), null)
      assert.equal(await style('td:last-child', 'text-align'), 'right')
      break
    case 'o99a':
      await press()
      await progress('[role=status]', /Mendekode|Decoding/)
      assert.equal(await text('span'), '100%')
      assert.equal(await count('svg.waiting'), 1)
      await progress('[role=status]', /Bingkai pertama|First frame/)
      assert.equal(await count('svg.waiting'), 0)
      break
    case 'c43a':
      await press()
      await press()
      assert.match(await text('[role=status]'), /dihentikan|stopped/)
      await press()
      await progress('[role=status]', /tiga percobaan|attempt three/)
      assert.equal(await count('#go.running'), 0)
      break
    case 'c44a':
      await press()
      await frame.waitForSelector('svg.pending')
      await progress('[role=status]', /Terkonfirmasi|Confirmed/)
      assert.equal(await count('svg.pending,path:first-child:not([hidden])'), 0)
      await press()
      assert.match(await text('[role=status]'), /Lokal|Local/)
      break
    case 'c84a': {
      const start = await text('#go')
      await press()
      assert.ok(await first('#go').isDisabled())
      await press('summary')
      assert.equal(await count('details[open]'), 1)
      await frame.waitForSelector('#go:enabled')
      assert.equal(await text('#go'), start)
      break
    }
    case 'c100a':
      await press()
      await press('summary')
      assert.equal(await count('li:visible'), 0)
      await frame.waitForSelector('#go:enabled')
      assert.match(await text('[role=status]'), /0 \/ .* 2 \/ .* 1/)
      await press('summary')
      assert.match(await text('li:nth-child(2)'), /Gagal|Failed/)
      break
    case 'm78a':
      await press('button')
      await last('button').press('Enter')
      await progress('[role=status]', /09[.:]30 \/ 10[.:]00/)
      assert.equal(await count('button[aria-pressed=true]'), 1)
      break
    case 'a77a': {
      await jump(0)
      const anchor = await first('li').boundingBox()
      await frame.waitForSelector('li:nth-child(11)')
      const after = await first('li:nth-child(4)').boundingBox()
      assert.ok(Math.abs(anchor.y - after.y) < 2)
      await press()
      assert.equal(await count('li'), 11)
      break
    }
    case 'p66a': {
      const start = await first('#go').boundingBox()
      await press()
      assert.equal(await count('#go[aria-disabled=true][aria-busy=true]:focus'), 1)
      await first('#go').evaluate((el) => el.click())
      await frame.waitForSelector('li:nth-child(3)')
      assert.equal(await count('li'), 3)
      assert.equal(await count('#go:focus:not([aria-disabled]):not([aria-busy])'), 1)
      const end = await first('#go').boundingBox()
      assert.ok(Math.abs(start.y - end.y) < 2)
      break
    }
    case 'r59a':
      await press()
      assert.match(await text('[role=status]'), /Belum terkonfirmasi|Unconfirmed/)
      for (let i = 0; i < 6; i++) {
        await press()
        await frame.waitForSelector('#go:enabled')
        const message = await text('[role=status]')
        assert.match(message, /^DEMO-042/)
        if (/Terkonfirmasi|Confirmed/.test(message)) break
      }
      assert.match(await text('[role=status]'), /Terkonfirmasi|Confirmed/)
      break

    case 'p52a':
      await press('summary')
      await settle()
      assert.equal(await style('svg', 'rotate'), '90deg')
      assert.notEqual(await style('details details svg', 'rotate'), '90deg')
      await last('summary').press('Space')
      assert.equal(await count('details[open]'), 2)
      break
    case 'p49a':
      await first('#go').dblclick()
      assert.match(await text('[role=status]'), /2$/)
      await frame.waitForFunction(() =>
        ['#shell', '#clapper'].every(
          (q) => Math.abs(gsap.getProperty(q, 'rotation')) < 0.01 && !gsap.isTweening(q),
        ),
      )
      break
    case 'p56a':
      await first('select').selectOption('TXT')
      await press()
      assert.match(await text('[role=status]'), /TXT/)
      assert.equal(await count('svg.open'), 0)
      await first('select').selectOption('PNG')
      await press()
      assert.equal(await count('svg.open'), 1)
      break
    case 'b104a':
      assert.equal(await count('path'), 2)
      assert.ok(
        await frame
          .locator('path')
          .evaluateAll((paths) =>
            paths.every(
              (p) =>
                getComputedStyle(p).fillOpacity === '1' &&
                parseFloat(getComputedStyle(p).strokeDashoffset) === 0,
            ),
          ),
      )
      break
    case 't43a': {
      const base = await value('#cloud', 'd')
      const initial = await text('[role=status]')
      await press()
      await frame.waitForFunction(() => gsap.getProperty('#rays', 'scaleX') < 0.5)
      assert.notEqual(await value('#cloud', 'd'), base)
      await press()
      await frame.waitForFunction(() => gsap.getProperty('#rays', 'scaleX') === 1)
      assert.equal(await text('[role=status]'), initial)
      break
    }
    case 't45a':
      await press('input', 'End')
      assert.equal(await text('output'), '100%')
      for (const q of ['#left', '#right'])
        assert.ok(
          await first(q).evaluate(
            (node) =>
              Math.abs(
                parseFloat(getComputedStyle(node).strokeDasharray) / node.getTotalLength() - 0.5,
              ) < 0.01,
          ),
        )
      break
    case 'b100a':
      await press('input', 'Home')
      assert.ok((await value('path', 'd')).startsWith('M'))
      await press('input', 'End')
      assert.equal(await value('path', 'd'), '')
      break
    case 't49a':
      for (const angle of [90, 180, 270, 0]) {
        await press()
        assert.equal(await text('output'), angle + '°')
      }
      await frame.waitForFunction(() =>
        ['#arrow', '#notch'].every((q) => gsap.getProperty(q, 'rotation') === 360),
      )
      break
    case 'b47a':
    case 'b54a': {
      const q = id === 'b47a' ? '.stage.swap' : '.ink.red'
      await press()
      assert.equal(await count(q), 1)
      await press()
      assert.equal(await count(q), 0)
      break
    }
    case 'b51a': {
      const original = await value('canvas', 'aria-label')
      await press()
      assert.notEqual(await value('canvas', 'aria-label'), original)
      await press()
      assert.equal(await value('canvas', 'aria-label'), original)
      break
    }
    case 'b52a':
    case 'e55a': {
      const area = await first('canvas').boundingBox()
      for (const key of ['End', 'Home']) {
        await press('input', key)
        assert.equal(parseInt(await text('output'), 10), Number(await first('input').inputValue()))
        assert.equal((await first('canvas').boundingBox()).width, area.width)
      }
      if (id === 'b52a')
        assert.equal(
          await first('canvas').evaluate((el) => el.getContext('2d').imageSmoothingEnabled),
          false,
        )
      break
    }
    case 'b55a':
      await first('#go').hover({ position: { x: 20, y: 18 } })
      assert.ok(Math.abs(parseFloat(await style('#go', '--x')) - 20) < 2)
      await press()
      assert.equal(await value('#go', 'aria-pressed'), 'true')
      break
    case 'b56a':
      await press('input', 'Home')
      assert.equal(await style('img+img', '--cut'), '100%')
      await press('input', 'End')
      assert.equal(await style('img+img', '--cut'), '0%')
      assert.match(await value('input', 'aria-valuetext'), /100%/)
      break
    case 'b58a':
      await press()
      await frame.waitForSelector('.stage.open')
      assert.equal(await count('i img'), 5)
      await press()
      assert.equal(await count('.stage.open'), 0)
      break
    case 'b60a':
      await first('input').press('End')
      await last('input').press('End')
      assert.equal(await style('.stage', '--x'), '60%')
      assert.equal(await style('.stage', '--y'), '50%')
      break
    case 'e31a':
      await first('summary').hover()
      await settle()
      assert.equal(await style('img', 'filter'), 'none')
      assert.match(await style('details:last-child img', 'filter'), /grayscale/)
      break
    case 'e38a': {
      const radii = () =>
        frame.locator('circle').evaluateAll((items) => items.map((el) => Number(el.getAttribute('r'))))
      await press('input', 'Home')
      const small = await radii()
      await press('input', 'End')
      const big = await radii()
      assert.equal(big.length, 220)
      assert.ok(big.every((v, i) => v > small[i] && v < 8))
      assert.ok(Math.max(...big) > Math.min(...big) * 2)
      break
    }
    case 'e45a':
      await press('input', 'End')
      assert.equal(await count('.stage.split'), 0)
      assert.equal(await style('.stage', '--pos'), '100%')
      break
    case 'e46a':
      await press('input', 'Home')
      assert.equal(await style('img+img', 'opacity'), '0')
      await press('input', 'End')
      assert.equal(await style('img+img', 'opacity'), '1')
      break
    case 'e53a':
      for (const key of ['End', 'Home']) {
        await press('input', key)
        assert.equal(
          await value('pattern', 'patternTransform'),
          'translate(' + (await first('input').inputValue()) + ' 0)',
        )
      }
      break
    case 'e102a':
      for (let i = 0; i < 6; i++) await press()
      await settle()
      assert.equal(await count('img'), 4)
      assert.equal(
        await frame
          .locator('img')
          .evaluateAll((img) => img.filter((el) => getComputedStyle(el).opacity === '1').length),
        1,
      )
      break
    case 'e104a': {
      const label = await text('figcaption')
      await press()
      await frame.waitForFunction(() =>
        document
          .querySelector('figure div')
          .getAnimations()
          .some((a) => a.currentTime > 0),
      )
      await settle()
      assert.equal(await style('figure div', 'background-position-y'), '100%')
      assert.equal(await text('figcaption'), label)
      break
    }
    case 'e109a':
      await press()
      assert.equal(await value('circle', 'cx'), '180')
      assert.equal(await value('circle', 'cy'), '105')
      await press()
      assert.equal(await count('g[hidden]'), 1)
      break
    case 'p26a':
      await press()
      await frame.waitForFunction(() => gsap.getProperty('img', 'rotation') === -17)
      await press()
      await frame.waitForFunction(() =>
        [...document.images].every((img) => gsap.getProperty(img, 'rotation') === 0),
      )
      break
    case 'p40a':
      await last('button').press('Space')
      await settle()
      assert.equal(await count('button[aria-pressed=true]'), 1)
      assert.ok((await last('button').boundingBox()).width > (await first('button').boundingBox()).width)
      break
    case 'a49a':
      await jump(1)
      assert.ok(await frame.evaluate(() => Math.abs(gsap.getProperty('article', 'rotation')) <= 5))
      await frame.waitForFunction(
        () => gsap.getProperty('article', 'rotation') === 0 && !gsap.isTweening('article'),
      )
      break
    case 'a60a':
    case 't13a': {
      const q = id === 'a60a' ? 'li' : 'section'
      const before = await frame.locator(q).allTextContents()
      await jump(0.5)
      await jump(1)
      await frame.waitForFunction(
        (q) => [...document.querySelectorAll(q)].every((el) => getComputedStyle(el).opacity === '1'),
        q,
      )
      assert.deepEqual(await frame.locator(q).allTextContents(), before)
      break
    }
  }
}
