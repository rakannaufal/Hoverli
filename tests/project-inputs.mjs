import { launch, preview } from './browser.mjs'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const load = (file) => JSON.parse(readFileSync(file))
const ids = new Set(load('examples/project-reviews.json').map((r) => r[0]))
const include = process.env.ONLY_EXAMPLES ? new RegExp(process.env.ONLY_EXAMPLES) : null
const queue = load('.generated/examples.json')
  .filter(
    (e) => e.detail.locale === 'en' && ids.has(e.exampleId) && (!include || include.test(e.exampleId)),
  )
  .flatMap(({ detail }) => detail.implementations.map((imp) => ({ ...imp, id: detail.id })))
assert.ok(queue.length)
const output = 'test-results/projects/inputs.json'
const results = []
const prior = new Set()
if (process.argv.includes('--recheck')) {
  const keys = new Set(
    queue.flatMap(({ id, engine, revision }) =>
      ['keyboard', 'mobile'].map((device) => [id, engine, revision, device].join('/')),
    ),
  )
  for (const row of load(output)) {
    const key = row.slice(0, 4).join('/')
    assert.ok(keys.delete(key), 'Mismatched or duplicate input test: ' + key)
    assert.ok(row.length === 7 && row.slice(4).every((value) => typeof value === 'boolean'))
    const [, , , , fits, reached, found] = row
    if (fits && (reached || !found)) {
      prior.add(key)
      results.push(row)
    }
  }
  assert.equal(keys.size, 0, 'Recheck requires the same set of revisions')
}
const browser = await launch()
try {
  await Promise.all(
    [false, true].map(async (mobile) => {
      const options = {
        viewport: mobile ? { width: 375, height: 640 } : { width: 1024, height: 720 },
        hasTouch: mobile,
        reducedMotion: 'reduce',
      }
      const device = mobile ? 'mobile' : 'keyboard'
      const pending = queue.filter(
        ({ id, engine, revision }) => !prior.has([id, engine, revision, device].join('/')),
      )
      let page
      for (const [i, { id, engine, revision }] of pending.entries()) {
        if (i % 100 === 0) {
          await page?.close()
          page = await browser.newPage(options)
          page.setDefaultTimeout(3000)
          if (i % 500 === 0) console.log(mobile ? 'Touch' : 'Keyboard', i, '/', pending.length)
        }
        const res = await page.goto(preview + '/en/' + id + '/' + revision + '/index.html', {
          timeout: 20000,
        })
        assert.equal(res.status(), 200)
        const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
        const control = page
          .locator(
            'button:visible:enabled, input:visible:enabled, a[href]:visible, summary:visible, select:visible:enabled, textarea:visible:enabled, [tabindex="0"]:visible',
          )
          .first()
        let input = false
        const hasControl = !!(await control.count())
        if (hasControl) {
          try {
            if (mobile) {
              // The tapped control may disable or replace itself before tap() returns.
              await control.evaluate((el) => {
                window.receivedControlTouch = false
                // A pointer handler can redraw the SVG before touchstart reaches its parent.
                el.addEventListener(
                  'pointerdown',
                  (event) => {
                    if (event.isTrusted && event.pointerType === 'touch')
                      window.receivedControlTouch = true
                  },
                  { once: true, capture: true },
                )
                el.addEventListener(
                  'touchstart',
                  (event) => {
                    if (event.isTrusted) window.receivedControlTouch = true
                  },
                  { once: true, capture: true },
                )
              })
              await control.tap()
              input = await page.evaluate(() => window.receivedControlTouch === true)
            } else {
              await page.keyboard.press('Tab')
              input = await page.evaluate(
                () =>
                  document.activeElement !== document.body &&
                  document.activeElement?.matches(':focus-visible'),
              )
            }
          } catch (error) {
            if (error.name !== 'TimeoutError') throw error
          }
        }
        results.push([id, engine, revision, device, fits, input, hasControl])
      }
      await page?.close()
    }),
  )
  assert.equal(results.length, queue.length * 2)
  results.sort((a, b) => a.join().localeCompare(b.join()))
  mkdirSync('test-results/projects', { recursive: true })
  writeFileSync(output, JSON.stringify(results))
  if (!include) {
    const csv = ['ID,Teknologi,Revisi EN,Input,Lebar px,Kontrol ditemukan,Kontrol terjangkau,Melebar']
    for (const [id, engine, revision, device, fits, input, hasControl] of results) {
      assert.ok([id, engine, revision].every((v) => /^[a-z0-9][a-z0-9_-]*$/i.test(v)))
      csv.push(
        [
          id,
          engine,
          revision,
          device,
          device === 'mobile' ? 375 : 1024,
          hasControl ? 'Ya' : 'Tidak',
          hasControl ? (input ? 'Ya' : 'Belum') : '',
          fits ? 'Tidak' : 'Ya',
        ].join(','),
      )
    }
    mkdirSync('outputs/hoverli', { recursive: true })
    writeFileSync('outputs/hoverli/perangkat-proyek.csv', csv.join('\r\n') + '\r\n')
  }
  console.log(
    results.length,
    'checks,',
    results.filter((r) => r[4] && r[5]).length,
    'first control reached with no horizontal overflow',
  )
} finally {
  await browser.close()
}
