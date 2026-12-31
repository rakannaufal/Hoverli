import { chromium } from 'playwright'
import { writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { studies } from '../examples/studies/index.mjs'
import { localize, buildPackage } from '../scripts/manifest.mjs'
import { exercise } from '../examples/interactions/exercise.mjs'

const dest = 'test-results/studies'
mkdirSync(dest, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const results = []
const filter = new RegExp(process.argv[2] || '.')
const work = studies.filter((d) => filter.test(d.pattern))
assert(work.length)
const errors = []
try {
  await Promise.all(
    [0, 1].map(async (slot) => {
      const page = await browser.newPage({ reducedMotion: slot ? 'reduce' : 'no-preference' })
      let current = ''
      page.on('pageerror', (e) => errors.push([current, e.message]))
      await page.route('**/*', (route) => route.abort())
      for (const item of work) {
        const lang = slot ? 'en' : 'id'
        current = item.id + '/' + lang
        const { summary, alternatives, t } = localize(item, lang)
        const { source, contents } = await buildPackage(summary, alternatives[0], t, lang)
        const files = source.files
        const html = files['index.html']
          .replace(/<script defer[^>]+><\/script>/g, '')
          .replace('<link rel="stylesheet" href="styles.css">', '')
        await page.goto('about:blank')
        await page.setViewportSize({ width: slot ? 320 : 390, height: slot ? 500 : 330 })
        await page.setContent(html)
        const font = 'plus-jakarta-sans-latin.woff2'
        await page.addStyleTag({
          content: files['styles.css'].replaceAll(
            font,
            'data:font/woff2;base64,' + Buffer.from(contents[font]).toString('base64'),
          ),
        })
        if (alternatives[0].engine === 'gsap')
          await page.addScriptTag({ path: 'node_modules/gsap/dist/gsap.min.js' })
        await page.addScriptTag({ content: files['main.js'] })
        await page.evaluate(() => document.fonts.ready)
        const measure = async () =>
          page.evaluate(() => [
            document.documentElement.scrollWidth - innerWidth,
            Math.round(document.querySelector('main').getBoundingClientRect().height),
            Math.max(
              ...Array.from(
                document.querySelectorAll('.panel,#stage,#controls'),
                (n) => n.scrollWidth - n.clientWidth,
              ),
            ),
          ])
        const mobile = await measure()
        if (!slot) await page.screenshot({ path: dest + '/' + item.id + '.png', fullPage: true })
        const states = new Set()
        const steps = item.pattern === 'T27' ? [0, 6, 54] : [0, 8, 19, 30, 53, 73]
        for (const i of steps) {
          try {
            if (item.pattern === 'T27' && i === 54)
              await page.waitForSelector('[data-sample]:nth-child(2):enabled')
            await page.evaluate(exercise, { engine: item.key, i })
          } catch (e) {
            errors.push([current, e.message])
            break
          }
          if (i) await page.waitForTimeout(45)
          states.add(
            await page.evaluate(() =>
              [
                document.body.innerHTML,
                ...Array.from(document.querySelectorAll('input,textarea,select,.scroll'), (e) => [
                  e.value,
                  e.scrollTop,
                ]),
                ...Array.from(document.querySelectorAll('canvas'), (e) => e.toDataURL()),
              ].join(''),
            ),
          )
        }
        const active = await measure()
        await page.setViewportSize({ width: 900, height: 480 })
        const desktop = await measure()
        results.push({ id: current, mobile, desktop, active, states: states.size })
        if (
          (!slot && mobile[1] > 330) ||
          mobile[0] > 1 ||
          active[0] > 1 ||
          desktop[0] > 1 ||
          mobile[2] > 2 ||
          active[2] > 2 ||
          states.size < 2
        )
          errors.push(results.at(-1))
      }
    }),
  )
} finally {
  await browser.close()
}
writeFileSync(dest + '/checks-' + work[0].id + '.json', JSON.stringify({ results, errors }, null, 2))
console.log(
  results.length,
  'checks. Tall mobile posters:',
  results.filter((x) => x.mobile[1] > 330 && x.id.endsWith('/id')).map((r) => [r.id, r.mobile[1]]),
)
assert.deepEqual(errors, [])
