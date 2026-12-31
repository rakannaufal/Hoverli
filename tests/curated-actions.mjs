import assert from 'node:assert/strict'
import { capture } from './capture.mjs'

export async function interact(p, n, mobile = false) {
  const keyboard = p.keyboard ?? p.page().keyboard
  const click = (sel) => (mobile ? p.tap(sel) : p.click(sel))
  const active = () => p.evaluate(() => document.activeElement.id)
  const input = async (sel, value) =>
    p.locator(sel).evaluate((el, v) => {
      el.value = v
      el.dispatchEvent(new Event('input'))
    }, value)
  const text = (sel) => p.textContent(sel)
  const attr = (sel, property) => p.getAttribute(sel, property)
  const changed = async (sel, run) => {
    const before = await attr(sel, 'style')
    await run()
    assert.notEqual(await attr(sel, 'style'), before)
  }
  const action = () => click('#action')
  if (await p.locator('#go').count()) {
    if (mobile || !p.keyboard) assert.ok(await p.isHidden('#go'))
    else {
      await p.evaluate(() => {
        window.finished = false
        addEventListener(
          'example:end',
          () => {
            window.finished = true
          },
          { once: true },
        )
      })
      await click('#go')
      await p.waitForTimeout(120)
      await p.emulateMedia({ reducedMotion: 'reduce' })
      await p.waitForFunction(() => window.finished)
      await p.emulateMedia({ reducedMotion: 'no-preference' })
    }
  }
  switch (n) {
    case 1: {
      // A transformed print used to inflate the scroll area when zooming.
      // Wait for the scroll handler as well as the synchronous input update.
      const track = p.locator('.track')
      const height = await track.evaluate((el) => el.scrollHeight)
      for (const step of [20, 50, 64, 88, 100, 80, 50, 0, 100]) {
        await input('#level', step)
        const actual = await track.evaluate(async (el) => {
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          const level = document.querySelector('#level')
          const current = el.querySelectorAll('figure[aria-hidden="false"]')
          return {
            height: el.scrollHeight,
            overflow: el.scrollWidth - el.clientWidth,
            percent: level.valueAsNumber,
            caption: level.getAttribute('aria-valuetext'),
            visible: Array.from(current, (card) => card.querySelector('figcaption').textContent.trim()),
          }
        })
        assert.equal(actual.height, height)
        assert.equal(actual.overflow, 0)
        assert.equal(actual.percent, step)
        assert.equal(actual.visible.length, 1)
        assert.equal(actual.caption, step + '% · ' + actual.visible[0])
        assert.ok(actual.visible[0].startsWith('0' + (1 + Math.round((2 * step) / 100))))
      }
      assert.equal(
        await p
          .locator('figure')
          .last()
          .evaluate((el) => +el.style.opacity),
        1,
      )
      await track.press('Home')
      assert.equal(await p.inputValue('#level'), '0')
      await track.press('End')
      assert.equal(await p.inputValue('#level'), '100')
      await input('#level', 0)
      break
    }
    case 2:
      await action()
      assert.equal(await text('output'), '3 / 3')
      await keyboard.press('ArrowLeft')
      assert.equal(await text('output'), '2 / 3')
      break
    case 3:
      await click('#p2')
      await p.waitForSelector('#p2[aria-pressed=true]')
      break
    case 4:
      await changed('.scene', () => input('#level', 25))
      break
    case 5:
      await p.waitForSelector('h1 span:last-child.on')
      break
    case 6:
      await action()
      await action()
      assert.equal(await p.locator('.turned').count(), 0)
      break
    case 7: {
      const words = p.locator('p button')
      const original = await words.allTextContents()
      const replacement = original[0] === 'Senin' ? ['Jumat', 'studio'] : ['Friday', 'the studio']
      assert.equal(original.length, 2)
      assert.doesNotMatch(await text('p'), /\s+\./)
      for (const [i, word] of (await words.all()).entries()) {
        assert.equal(await word.getAttribute('aria-pressed'), 'false')
        if (mobile) await word.tap()
        else await word.press('Enter')
        await word.locator('i').waitFor({ state: 'detached' })
        assert.equal(await word.textContent(), replacement[i])
        assert.equal(await word.getAttribute('aria-pressed'), 'true')
        if (mobile) await word.tap()
        else await word.press('Space')
        await word.locator('i').waitFor({ state: 'detached' })
        assert.equal(await word.getAttribute('aria-pressed'), 'false')
        assert.deepEqual(await words.allTextContents(), original)
      }
      break
    }
    case 8:
      assert.equal(
        await p
          .locator('b')
          .first()
          .evaluate((el) => el.style.transform),
        'translateX(0%)',
      )
      break
    case 9:
      await p.waitForSelector('img:not([hidden])')
      await action()
      await p.waitForSelector('.busy')
      await p.waitForSelector('img:not([hidden])')
      assert.equal(await p.locator('.busy').count(), 0)
      break
    case 10:
      await action()
      assert.equal(await active(), 'back')
      await keyboard.press('Escape')
      assert.equal(await active(), 'action')
      break
    case 11:
      await p.focus('#tab0')
      await keyboard.press('End')
      assert.equal(await active(), 'tab2')
      break
    case 12:
      await click('#p2')
      await p.locator('img').evaluate((img) => img.decode())
      await click('#p1')
      await p.locator('img').evaluate((img) => img.decode())
      assert.equal(await attr('#p1', 'aria-current'), 'page')
      break
    case 13:
    case 14:
    case 15:
    case 16:
    case 21: {
      if ([14, 15].includes(n)) await input('#level', 0)
      assert.ok(
        await p.locator('canvas').evaluate((c) =>
          c
            .getContext('2d')
            .getImageData(0, 0, c.width, c.height)
            .data.some((v, i) => i % 4 === 3 && v > 0),
        ),
      )
      break
    }
    case 17:
      assert.equal(await attr('circle', 'cy'), '257')
      break
    case 18:
      await action()
      assert.ok(await p.isHidden('#action'))
      assert.match(await p.locator('output').last().textContent(), /65/)
      break
    case 19: {
      const old = await attr('path', 'd')
      await click('#n0')
      assert.notEqual(await attr('path', 'd'), old)
      break
    }
    case 20:
      await action()
      assert.equal(await p.locator('.wide').count(), 1)
      break
    case 22:
      for (const [index, print] of (await p.locator('.scene button').all()).entries()) {
        await print.press('Enter')
        assert.equal(await attr('button[aria-pressed=true]', 'aria-label'), await text('output'))
        assert.ok((await text('output')).endsWith(String(index + 1)))
        assert.ok(
          await print.evaluate((button) => {
            const scene = button.closest('.scene').getBoundingClientRect()
            const rect = button.getBoundingClientRect()
            return rect.top >= scene.top - 1 && rect.bottom <= scene.bottom + 1
          }),
        )
      }
      break
    case 23:
      await input('#level', 50)
      assert.equal(
        await p
          .locator('img')
          .first()
          .evaluate((el) => el.style.transform),
        'translateX(0%)',
      )
      break
    case 24:
      assert.match(await attr('img', 'style'), /saturate\(1\)/)
      break
    case 25: {
      const old = await text('span')
      await action()
      assert.notEqual(await text('span'), old)
      break
    }
    case 26:
      assert.match(await text('output'), /Terhubung|Connected/)
      break
    case 27:
      await action()
      await p.waitForSelector('.open')
      await action()
      await action()
      assert.match(await text('output'), /memori|memory/)
      break
    case 28:
      await action()
      await p.waitForSelector('span.failed')
      await action()
      await p.waitForSelector('.failed', { state: 'detached' })
      await p.waitForFunction(() => document.querySelector('output').textContent.startsWith('3 / 3'))
      assert.deepEqual(await p.locator('small').allTextContents(), ['1×', '2×', '1×'])
      break
    case 29:
      await action()
      await p.waitForFunction(() => document.querySelectorAll('section.ready').length === 2)
      break
    case 30:
      await p.focus('#hold')
      await keyboard.down('Space')
      await keyboard.press('Tab')
      await keyboard.up('Space')
      assert.equal(await p.locator('progress').evaluate((el) => el.value), 0)
      await p.focus('#hold')
      await keyboard.down('Enter')
      await p.waitForSelector('#hold[aria-disabled=true]')
      await keyboard.up('Enter')
      await action()
      break
    case 31:
      await input('#level', 100)
      if (!(await p.isVisible('#t3'))) await click('#more')
      await p.focus('#t3')
      await input('#level', 0)
      await p.waitForSelector('#extra #t3')
      assert.equal(await active(), 't3')
      await keyboard.press('Escape')
      assert.equal(await active(), 'more')
      break
    case 32:
      await p.locator('#list button').first().click()
      await click('#sort')
      await click('#back')
      assert.match(await p.evaluate(() => document.activeElement.textContent), /^01/)
      await keyboard.press('Enter')
      await click('#remove')
      assert.match(await p.evaluate(() => document.activeElement.textContent), /^02/)
      await keyboard.press('Enter')
      await keyboard.press('Escape')
      assert.match(await p.evaluate(() => document.activeElement.textContent), /^02/)
      break
    case 33:
      await action()
      await click('#close')
      await action()
      assert.equal(await p.locator('.slots div:first-child #layer').count(), 1)
      break
    case 34:
      await action()
      await click('#reset')
      assert.equal(await p.locator('.on').count(), 3)
      break
    case 35:
      await click('#C')
      await action()
      assert.match(await text('output'), /C3/)
      await action()
      assert.equal(await attr('#C', 'aria-pressed'), 'true')
      break
    case 36:
      await input('#level', 23)
      assert.match(await attr('[role=img]', 'style'), /100%/)
      await click('#cancel')
      assert.equal(await p.inputValue('#level'), '0')
      await input('#level', 11)
      await action()
      await input('#level', 0)
      await keyboard.press('Escape')
      assert.equal(await p.inputValue('#level'), '11')
      break
    case 37:
      await action()
      assert.match(await text('output'), /C 7s/)
      await click('#undo')
      assert.match(await text('output'), /C 8s/)
      break
    case 38:
      await click('#track2')
      if (!mobile) await action()
      await click('#undo')
      assert.equal(await active(), 'track2')
      assert.equal(await p.locator('li:first-child #track0').count(), 1)
      break
    case 39:
      await click('#chapter')
      await action()
      assert.equal(await attr('nav', 'dir'), 'rtl')
      await click('#next')
      assert.equal(await text('output'), '00:05')
      break
    case 40:
      await action()
      await click('#jump')
      assert.equal(await active(), 'replace')
      await click('#replace')
      assert.match(await text('[role=status]'), /^3/)
      break
    case 'o840a':
    case 'e857a': {
      const canvas = p.locator('canvas')
      await input('#level', 10)
      const first = await capture(canvas)
      await input('#level', 85)
      assert.equal(await p.inputValue('#level'), '85')
      assert.ok(!(await capture(canvas)).equals(first), 'Scrubbing must repaint the canvas')
      break
    }
    case 'f710a':
      await input('#level', 70)
      assert.equal(await text('#gauge b'), '7.1 s')
      await action()
      assert.match(await text('output'), /^C/)
      await click('#undo')
      assert.match(await text('output'), /^A/)
      assert.equal(await text('#gauge b'), '7.1 s')
      break
    case 'e96a':
      await input('#level', 65)
      await action()
      await input('#level', 15)
      assert.match(await text('output'), /15%.*65%/)
      await click('#restore')
      assert.equal(await p.inputValue('#level'), '0')
      await click('#reset')
      assert.equal(await p.inputValue('#level'), '40')
      assert.ok(await p.isDisabled('#restore'))
      break
    case 'l706a': {
      const start = await text('output')
      await input('#level', 0)
      assert.match(await text('output'), /^A/)
      const transform = await attr('g', 'transform')
      await input('#level', 100)
      assert.match(await text('output'), /^H/)
      assert.notEqual(await attr('g', 'transform'), transform)
      await click('#reset')
      assert.equal(await text('output'), start)
      break
    }
    default:
      throw Error('Missing interaction check')
  }
}

export const actionKey = (demo) => (demo.pilot ? Number(demo.pilot.slice(1)) : demo.id)
