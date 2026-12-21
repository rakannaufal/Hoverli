import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { routes } from '../src/lib/shared.ts'
import { centerResult, context, launch } from './browser.mjs'

const browser = await launch()
const checked = []
try {
  for (const [lang, dir, width] of [
    ['id', 'contoh', 1440],
    ['en', 'examples', 390],
  ]) {
    const { page, ctx, errors } = await context(browser, width, 844)
    const base = '/' + lang + '/' + dir + '/'
    const clips = []
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.endsWith('/preview.mp4')) clips.push(request.url())
    })
    await page.goto(routes(lang).gallery + '#v8')
    const card = page.locator('#results a.result[data-id="a601a"]')
    await card.waitFor()
    await centerResult(card)
    await page.keyboard.press('Tab')
    await card.focus()
    assert.ok(await card.evaluate((a) => a.matches(':focus-visible')))
    await card.hover()
    await page.waitForTimeout(350)
    assert.equal(await page.locator('video,iframe').count(), 0)
    assert.deepEqual(clips, [])
    await page.goto(base + 'b105a')
    await page.waitForSelector('#stage[data-state=ready]')
    await page.waitForTimeout(500)
    assert.equal(await page.getAttribute('#stage', 'data-state'), 'ready')
    assert.equal(await page.isVisible('#load-demo'), true)
    await page.click('#load-demo')
    await page.waitForSelector('#stage[data-state=playing]')
    await page.waitForSelector('#stage[data-state=ended]')
    await page.goto(base + 'b01a')
    await page.waitForSelector('#stage[data-state=ready]')
    assert.equal(await page.isVisible('#load-demo'), false)
    await page.frameLocator('iframe').locator('button').click()
    await page
      .frameLocator('iframe')
      .getByRole('button', { name: lang === 'id' ? 'Jeda' : 'Pause' })
      .waitFor()
    await page.goto(base + 'g05a')
    await page.waitForSelector('#stage[data-mode=static][data-state=ready]')
    assert.equal(await page.isVisible('#load-demo'), false)
    assert.deepEqual(errors, [])
    checked.push({
      lang,
      width,
      clips: clips.length,
      manual: true,
      interactive: true,
      static: true,
    })
    await ctx.close()
  }
  mkdirSync('test-results', { recursive: true })
  writeFileSync('test-results/manual.json', JSON.stringify(checked, null, 2) + '\n')
  console.log(
    'Autoplay off, still cards, explicit start, interactive and static demos OK in both languages',
  )
} finally {
  await browser.close()
}
