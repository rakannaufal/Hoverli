import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { demos } from './demos.mjs'

async function animation(target) {
  return target.evaluate((node) => {
    const style = getComputedStyle(node)
    return {
      name: style.animationName,
      iterations: Number(style.animationIterationCount),
      delay: Number.parseFloat(style.animationDelay),
    }
  })
}

const behaviors = {
  async 'button-press'(frame, page) {
    const button = frame.locator('.press')
    const face = button.locator('span')
    const position = () => face.evaluate((node) => getComputedStyle(node).transform)
    const buttonBox = await button.boundingBox()
    assert.ok(buttonBox.width >= 44 && buttonBox.height >= 44)
    await button.focus()
    assert.match(await position(), /, 0, 0\)$/)
    await page.keyboard.down('Space')
    try {
      assert.match(await position(), /, 0, 5\)$/)
    } finally {
      await page.keyboard.up('Space')
    }
    assert.match(await position(), /, 0, 0\)$/)
    assert.deepEqual(await button.boundingBox(), buttonBox)
  },
  async 'button-toggle'(frame, page) {
    const toggle = frame.getByRole('switch')
    const knob = () => toggle.evaluate((node) => getComputedStyle(node, '::after').transform)
    assert.ok(await toggle.isChecked())
    assert.match(await knob(), /, 22, 0\)$/)
    await toggle.focus()
    await page.keyboard.press('Space')
    assert.equal(await toggle.isChecked(), false)
    assert.equal(await knob(), 'none')
    await toggle.press('Space')
    assert.ok(await toggle.isChecked())
  },
  async 'focus-ring'(frame, page) {
    const first = frame.getByRole('button').first()
    const second = frame.getByRole('button').last()
    await first.focus()
    const focus = async (target) =>
      target.evaluate((node) => {
        const style = getComputedStyle(node)
        return node.matches(':focus-visible') && Number.parseFloat(style.outlineWidth) >= 2
      })
    assert.equal(await focus(first), true)
    await page.keyboard.press('Tab')
    assert.equal(await focus(first), false)
    assert.equal(await focus(second), true)
  },
  async 'skeleton-loading'(frame, _page, reduced) {
    const shape = frame.locator('.skeleton-shapes i').first()
    const motion = await animation(shape)
    assert.equal(await frame.getByRole('status').isVisible(), true)
    assert.equal(await frame.locator('.skeleton-shapes i').count(), 4)
    assert.equal(motion.name, reduced ? 'none' : 'sweep')
    if (!reduced) assert.equal(motion.iterations, 3)
  },
  async 'indeterminate-progress'(frame, _page, reduced) {
    const bar = frame.getByRole('progressbar')
    const motion = await animation(bar.locator('i'))
    assert.equal(await bar.isVisible(), true)
    assert.ok(await bar.getAttribute('aria-label'))
    assert.equal(await bar.getAttribute('aria-valuenow'), null)
    assert.equal(motion.name, reduced ? 'none' : 'journey')
    if (!reduced) assert.equal(motion.iterations, 3)
  },
  async 'staggered-loading-dots'(frame, _page, reduced) {
    const dots = await frame.locator('.dots i').all()
    const effects = await Promise.all(dots.map(animation))
    assert.equal(effects.length, 3)
    assert.equal(await frame.getByRole('status').isVisible(), true)
    assert.deepEqual(
      effects.map((effect) => effect.name),
      Array(3).fill(reduced ? 'none' : 'bounce'),
    )
    if (!reduced) {
      assert.deepEqual(
        effects.map((effect) => effect.delay),
        [0, 0.13, 0.26],
      )
      assert.ok(effects.every((effect) => effect.iterations === 4))
    }
  },
  async 'sticky-section'(frame) {
    const area = frame.getByRole('region')
    const sample = await area.evaluate((node) => {
      const header = node.querySelector('h2')
      const initialTop = header.getBoundingClientRect().top
      const top = node.getBoundingClientRect().top
      node.scrollTop = 24
      return {
        initialTop,
        top,
        afterTop: header.getBoundingClientRect().top,
        amount: node.scrollTop,
      }
    })
    assert.equal(sample.amount, 24)
    assert.equal(sample.afterTop, sample.initialTop)
    assert.ok(Math.abs(sample.afterTop - sample.top) <= 1)
  },
  async 'scroll-snap'(frame, page) {
    const rail = frame.getByRole('region')
    assert.equal(await rail.evaluate((node) => getComputedStyle(node).scrollSnapType), 'x mandatory')
    await rail.focus()
    await page.keyboard.press('ArrowRight')
    // A sandbox without allow-scripts cannot drive requestAnimationFrame callbacks.
    const deadline = performance.now() + 2500
    do {
      const snapped = await rail.evaluate((node) => {
        const tile = node.querySelector('.tile:nth-child(2)')
        const delta = tile.getBoundingClientRect().left - node.getBoundingClientRect().left
        return node.scrollLeft > 0 && Math.abs(delta) < 1.1
      })
      if (snapped) return
      await delay(40)
    } while (performance.now() < deadline)
    assert.fail('Second tile did not snap into place')
  },
  async accordion(frame) {
    const entries = frame.locator('details')
    const first = entries.first()
    const second = entries.last()
    assert.equal(await first.locator('p').isVisible(), true)
    assert.equal(await second.locator('p').isVisible(), false)
    await second.locator('summary').press('Enter')
    assert.equal(await second.locator('p').isVisible(), true)
    await second.locator('summary').press('Space')
    assert.equal(await second.locator('p').isVisible(), false)
  },
  async 'text-reveal'(frame, page, reduced) {
    const label = frame.locator('.reveal span')
    assert.ok((await label.innerText()).length > 5)
    if (reduced) {
      assert.equal((await animation(label)).name, 'none')
      assert.equal(await label.evaluate((node) => getComputedStyle(node).transform), 'none')
    } else {
      await page.mouse.move(1, 1)
      assert.equal((await animation(label)).name, 'rise')
      await label.hover()
      assert.equal((await animation(label)).name, 'replay-rise')
    }
  },
  async 'text-ellipsis'(frame) {
    const summary = frame.locator('summary')
    const content = summary.locator('span')
    const before = await content.evaluate((node) => ({
      truncated: node.scrollWidth > node.clientWidth,
      overflow: getComputedStyle(node).textOverflow,
    }))
    assert.equal(before.overflow, 'ellipsis')
    assert.ok(before.truncated)
    const text = await content.innerText()
    await summary.press('Enter')
    assert.equal(await content.innerText(), text)
    assert.ok(await content.evaluate((node) => node.scrollWidth <= node.clientWidth))
    assert.equal(await content.evaluate((node) => getComputedStyle(node).whiteSpace), 'normal')
  },
  async 'text-highlight'(frame, page, reduced) {
    const mark = frame.locator('mark')
    assert.ok(await mark.isVisible())
    assert.match(await mark.evaluate((node) => getComputedStyle(node).backgroundImage), /gradient/)
    if (reduced) assert.equal((await animation(mark)).name, 'none')
    else {
      await page.mouse.move(1, 1)
      assert.equal((await animation(mark)).name, 'mark-in')
      await mark.hover()
      assert.equal((await animation(mark)).name, 'mark-replay')
    }
  },
}

export default async function testDemos(browser, base) {
  for (const { lang, reduced } of [
    { lang: 'id', reduced: true },
    { lang: 'en', reduced: false },
  ]) {
    const context = await browser.newContext({
      viewport: { width: 320, height: 780 },
      reducedMotion: reduced ? 'reduce' : 'no-preference',
    })
    try {
      const page = await context.newPage()
      page.setDefaultTimeout(7500)
      for (const { id } of demos(lang)) {
        console.log('Testing demo', lang, id)
        // Freeze transitions on input-behavior cases so key feedback is measured at its final position.
        const interactive = ['button-press', 'button-toggle', 'focus-ring'].includes(id)
        await page.emulateMedia({ reducedMotion: reduced || interactive ? 'reduce' : 'no-preference' })
        const detail = new URL(`/${lang}/${lang === 'id' ? 'contoh' : 'examples'}/${id}`, base)
        assert.equal((await page.goto(detail.href)).status(), 200, detail.pathname)
        const iframe = page.locator('iframe')
        assert.equal(await iframe.count(), 1, detail.pathname)
        const sandbox = await iframe.getAttribute('sandbox')
        assert.ok(sandbox !== null && !sandbox.split(/\s+/).includes('allow-scripts'), detail.pathname)
        const practice = new URL(await iframe.getAttribute('src'), detail)
        assert.equal(practice.origin, detail.origin)
        assert.match(practice.pathname, new RegExp(`^/practice/${lang}/${id}(?:/|/index\\.html)?$`))
        const frame = page.frameLocator('iframe')
        const stage = frame.locator('.stage')
        await stage.waitFor({ state: 'visible' })
        assert.equal(await frame.locator('html').getAttribute('lang'), lang)
        assert.equal(await frame.locator('script').count(), 0)
        assert.ok(await stage.evaluate((node) => node.scrollWidth <= node.clientWidth + 1))
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        try {
          await behaviors[id](frame, page, reduced)
        } catch (error) {
          throw Error(`Demo check failed for ${detail.pathname}`, { cause: error })
        }
      }
    } finally {
      await context.close()
    }
  }
}
