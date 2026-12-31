import assert from 'node:assert/strict'
import { proEnabled } from '../src/lib/features.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { centerResult, context, launch } from './browser.mjs'
import { checkButtons } from './buttons.mjs'
const browser = await launch()
const engine = browser.browserType().name()
const dir = 'test-results/cards-' + engine
mkdirSync(dir, { recursive: true })
const checks = []
try {
  for (const [lang, width, height] of [
    ['id', 1440, 900],
    ['id', 390, 844],
    ['en', 1024, 768],
    ['en', 320, 700],
  ]) {
    const touch = width < 600
    const { ctx, page: p, errors } = await context(browser, width, height, { hasTouch: touch })
    try {
      p.setDefaultTimeout(8500)
      const url = lang === 'id' ? '/id/galeri' : '/en/gallery'
      const open = async (selector) => (touch ? p.tap(selector) : p.click(selector))
      const log = []
      const requests = []
      p.on('response', (r) => {
        if (r.status() >= 400) log.push(r.status() + ' ' + r.url())
      })
      p.on('request', (req) => requests.push(req.url()))
      const scan = async (name) => {
        await p.evaluate(() => document.fonts.ready)
        const data = await p.evaluate(() => {
          const dialog = document.querySelector('#viewer')
          return {
            doc: document.documentElement.scrollWidth,
            modal: dialog.matches(':modal'),
            overflow: dialog.scrollWidth > dialog.clientWidth + 1,
            frames: document.querySelectorAll('iframe').length,
            videos: document.querySelectorAll('video').length,
          }
        })
        const item = { lang, width, name, ...data }
        checks.push(item)
        if (engine === 'chromium') await p.screenshot({ path: dir + '/' + width + '-' + name + '.png' })
        assert.ok(data.doc <= width && !data.overflow, JSON.stringify(data))
        assert.ok(data.frames + data.videos <= 1)
        item.buttons = await checkButtons(p, name)
        if (engine === 'chromium' && ['grid', 'detail'].includes(name)) {
          const axe = await new AxeBuilder({ page: p })
            .options({ iframes: false })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze()
          item.axe = axe.violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target)])
          assert.deepEqual(item.axe, [])
        }
      }
      if (!touch)
        await p.addInitScript(() =>
          Object.defineProperty(navigator, 'connection', {
            value: Object.assign(new EventTarget(), { saveData: false }),
          }),
        )
      await p.goto(url)
      await p.waitForSelector('.card-media img:visible')
      await p.waitForFunction(() =>
        [...document.querySelectorAll('.card-media img')]
          .slice(0, 3)
          .every((img) => img.complete && img.naturalWidth > 0),
      )
      await p.evaluate(() =>
        Promise.all(
          [...document.querySelectorAll('.card-media img')].slice(0, 3).map((i) => i.decode()),
        ),
      )
      await scan('grid')
      assert.equal(await p.locator('#results a .device-mark[role=img][aria-label]').count(), 40)
      assert.equal(
        await p.locator('[data-id=a01a] .device-mark use').getAttribute('href'),
        '#topic-monitor',
      )
      assert.equal(await p.locator('[data-id=a05a] .device-mark use').count(), 2)
      assert.equal(await p.locator('a.result').count(), 40)
      assert.equal(await p.locator('.card-media img').count(), 40)
      assert.equal(await p.locator('iframe,video,#viewer[open]').count(), 0)
      assert.equal(
        requests.some((u) => u.includes('.mp4') || u.includes('/poster') || u.includes('/runtime/')),
        false,
      )
      const pagerTop = () =>
        p.locator('#pages').evaluate((el) => el.getBoundingClientRect().top + scrollY)
      const initialTop = await pagerTop()
      const lastCard = p.locator('a.result').last()
      await lastCard.scrollIntoViewIfNeeded()
      // Firefox can reach the last card before it starts the lazy image request.
      await p.waitForFunction(() => {
        const image = [...document.querySelectorAll('a.result .card-media img')].at(-1)
        return image?.complete && image.naturalWidth > 0
      })
      await lastCard.locator('.card-media img').evaluate((img) => img.decode())
      assert.ok(
        Math.abs((await pagerTop()) - initialTop) < 1,
        'Revealing artwork must not move pagination',
      )
      await p.evaluate(() => scrollTo(0, 0))
      const a = 'a.result[data-id=a01a]',
        b = 'a.result[data-id=a05a]'
      if (!touch) {
        await p.hover(a)
        await p.waitForFunction(() => document.querySelector('video')?.currentTime > 0.2)
        assert.equal(
          await p.locator(a + ' video').evaluate((v) => v.muted && v.loop && v.playsInline),
          true,
        )
        // A bandwidth/RTT update should not end the preview under a stationary pointer.
        const networkChange = (saveData) =>
          p.evaluate((saveData) => {
            navigator.connection.saveData = saveData
            navigator.connection.dispatchEvent(new Event('change'))
          }, saveData)
        await networkChange(false)
        assert.equal(await p.locator(a + ' video.playing').count(), 1, 'Playback lost on RTT update')
        await networkChange(true)
        assert.equal(await p.locator('video').count(), 0)
        await p.hover(b)
        await p.waitForTimeout(220)
        assert.equal(await p.locator('video').count(), 0)
        await networkChange(false)
        await p.mouse.move(0, 0)
        await p.hover(b)
        await p.waitForSelector(b + ' video.playing')
        assert.equal(await p.locator('video').count(), 1)
        await p.mouse.move(0, 0)
        assert.equal(await p.locator('video').count(), 0)
        await p.emulateMedia({ reducedMotion: 'reduce' })
        await p.hover(a)
        await p.waitForTimeout(220)
        assert.equal(await p.locator('video').count(), 0)
        await p.emulateMedia({ reducedMotion: 'no-preference' })
        await p.mouse.move(0, 0)
        await p.focus('#search')
        await p.keyboard.press('Tab')
        await p.focus(b)
        await p.waitForSelector(b + ' video.playing')
        await p.keyboard.press('Enter')
      } else await open(b)
      await p.waitForSelector('#viewer:modal #stage[data-state=ready]')
      assert.equal(await p.textContent('#pattern-name'), 'Parallax Scrolling')
      assert.equal(await p.locator('video').count(), 0)
      await scan('detail')
      const frame = p.frameLocator('#frame iframe')
      await frame.locator('body').evaluate((el) => el.ownerDocument.defaultView.scrollTo(0, 250))
      assert.ok(await frame.locator('body').evaluate((el) => el.ownerDocument.defaultView.scrollY > 0))
      await open('#expand')
      await p.waitForSelector('#wide:popover-open')
      await p.keyboard.press('Escape')
      await p.waitForSelector('#viewer:modal #expand:focus')
      assert.equal(await p.locator('iframe').count(), 1)
      await open('#tab-code')
      await p.waitForSelector('#zip:visible')
      assert.match(await p.textContent('#source'), /gsap/i)
      await scan('code')
      await open('#tab-usage')
      await p.waitForSelector('#usage:visible')
      await p.waitForSelector('#device-fit [data-platform=both]')
      assert.match(await p.textContent('#device-reason'), /trackpad/)
      await scan('usage')
      if (touch) await open('#back')
      else await p.keyboard.press('Escape')
      await p.waitForSelector(b + ':focus')
      assert.equal(new URL(p.url()).pathname, url)
      await open('#pages [data-page="4"]')
      await p.waitForSelector('#pages [aria-current][data-page="4"]')
      assert.equal(await p.locator('#results a .device-mark').count(), 40)
      assert.equal(await p.locator('iframe').count(), 0)
      const card = p.locator('a.result').nth(12)
      await centerResult(card)
      const before = await p.evaluate(() => scrollY)
      await card.click()
      await p.waitForSelector('#viewer:modal #detail:visible')
      if (!touch) await p.mouse.click(2, 2)
      else await p.goBack()
      await p.waitForSelector('a.result:focus')
      assert.ok(Math.abs((await p.evaluate(() => scrollY)) - before) < 5)
      await p.goForward()
      await p.waitForSelector('#viewer:modal #detail:visible')
      await open('#back')
      await p.waitForSelector('a.result:focus')
      await p.fill('#search', 'd14a')
      await p.waitForSelector('[data-id=d14a]')
      assert.equal(await p.locator('a.result').count(), 1)
      await open('[data-id=d14a]')
      await p.waitForSelector('#viewer:modal #stage:is([data-state=playing],[data-state=ended])')
      await open('#back')
      await p.waitForSelector('[data-id=d14a]:focus')
      assert.equal(await p.inputValue('#search'), 'd14a')
      assert.equal(await p.locator('iframe').count(), 0)
      // A newly indexed engine must work from a technology search through
      // media teardown, keyboard input in the sandbox, and focus restoration.
      // The previous history test used a mouse even on the hybrid touch profile.
      await p.mouse.move(0, 0)
      await p.evaluate(() => scrollTo(0, 0))
      await p.fill('#search', 'Canvas 2D')
      const character = 'a.result[data-id=b210a]'
      await p.waitForSelector(character)
      await p.waitForFunction(() =>
        [...document.querySelectorAll('.card-media img')]
          .slice(0, 3)
          .every((img) => img.complete && img.naturalWidth > 0),
      )
      assert.equal(await p.locator('a.result').count(), 40)
      assert.deepEqual(await p.locator('iframe,video').evaluateAll((els) => els.map((el) => el.src)), [])
      await scan('canvas')
      if (!touch) {
        await p.keyboard.press('Tab')
        await p.focus(character)
        assert.ok(await p.locator(character).evaluate((el) => el.matches(':focus-visible')))
        await p.waitForSelector(character + ' video.playing')
        await p.keyboard.press('Enter')
      } else await open(character)
      await p.waitForSelector('#viewer:modal #stage[data-state=ready]')
      assert.equal(await p.locator('video').count(), 0)
      assert.equal(await p.inputValue('#implementation'), 'canvas')
      const slider = p.frameLocator('#frame iframe').locator('#amount')
      await slider.press('End')
      await p.frameLocator('#frame iframe').getByText('100%', { exact: true }).waitFor()
      await scan('character')
      await open('#back')
      await p.waitForSelector(character + ':focus')
      await p.focus('#search')
      assert.equal(await p.locator('iframe,video').count(), 0)
      if (proEnabled) {
        await open('#identify')
        const pinned = '.finder-answer a[data-candidate=a01a]'
        const parallax = '.finder-answer a[data-candidate=a05a]'
        await p.waitForSelector(pinned)
        if (!touch) {
          // A one-shot clip removes itself on ended. Inspect it in the playing frame.
          const playing = (card) =>
            p.waitForFunction((selector) => {
              const clip = document.querySelector(selector + ' video.playing')
              return (
                clip?.muted &&
                !clip.loop &&
                clip.playsInline &&
                document.querySelectorAll('video').length === 1
              )
            }, card)
          await p.hover(pinned)
          await playing(pinned)
          await p.mouse.move(0, 0)
          await p.focus('.refine input')
          await p.keyboard.press('Tab')
          await playing(pinned + ':focus')
          await p.hover(parallax)
          await playing(parallax)
        }
        await open(parallax)
        await p.waitForSelector('#viewer:modal #stage[data-state=ready]')
        assert.equal(await p.locator('video').count(), 0)
        await open('#back')
        await p.waitForSelector(parallax + ':focus')
        await open('.finder-head .icon-btn')
        assert.equal(await p.locator('video,iframe').count(), 0)
      } else assert.equal(await p.locator('button#identify').count(), 0)
      assert.equal(await p.inputValue('#search'), 'Canvas 2D')
      await p.fill('#search', 'h04a')
      const mobile = p.locator('a.result[data-id=h04a]')
      await mobile.waitFor()
      assert.equal(await mobile.locator('.device-mark use').getAttribute('href'), '#topic-phone')
      await mobile.press('Enter')
      await open('[data-usage]')
      await p.waitForSelector('#device-fit [data-platform=mobile]')
      assert.equal(await p.textContent('#device-label'), lang === 'id' ? 'Ponsel' : 'Mobile')
      assert.match(await p.textContent('#device-reason'), /ibu jari|thumb/)
      assert.match(await p.textContent('#device-fit [data-field=where]'), /perjalanan|travel/)
      await open('#back')
      await mobile.focus()
      assert.deepEqual([...errors, ...log], [])
      console.log(lang, width, 'cards, video, popup, demo, tabs, keyboard, pagination and history OK')
    } finally {
      await ctx.close()
    }
  }
} finally {
  writeFileSync(dir + '/checks.json', JSON.stringify(checks, null, 2))
  await browser.close()
}
