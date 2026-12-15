import assert from 'node:assert/strict'
import { launch, context } from './browser.mjs'
import { routes } from '../src/lib/shared.ts'
const browser = await launch()
try {
  for (const lang of ['id', 'en']) {
    const { ctx, page: p, errors } = await context(browser, lang === 'en' ? 390 : 1280, 842)
    const urls = routes(lang),
      other = routes(lang === 'en' ? 'id' : 'en')
    const sent = []
    p.on('request', (r) => {
      if (r.method() !== 'GET') sent.push(r.method())
    })
    await p.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            if (!window.allowCopy) throw Error('Disabled')
            window.copyValue = text
          },
        },
      }),
    )
    for (const key of ['about', 'faq', 'privacy', 'terms', 'license', 'help', 'contact']) {
      const res = await p.goto(urls[key])
      assert.equal(res.status(), 200)
      assert.equal(await p.getAttribute('html', 'lang'), lang)
      assert.equal(await p.locator('h1').count(), 1)
      assert.equal(
        new URL(await p.locator('link[rel=canonical]').getAttribute('href')).pathname,
        urls[key],
      )
      assert.equal(new URL(await p.locator('[data-lang]').evaluate((a) => a.href)).pathname, other[key])
      assert.equal(await p.locator('.footer nav div').count(), 4)
      assert.equal(await p.locator('iframe').count(), 0)
      if (key === 'faq') {
        const items = await p.locator('.question').all()
        assert.equal(items.length, 12)
        for (const row of items) {
          await row.locator('summary').press('Enter')
          assert.ok(await row.evaluate((e) => e.open))
          const indicator = row.locator('summary [data-icon=down]')
          assert.notEqual(await indicator.evaluate((el) => getComputedStyle(el).transform), 'none')
          assert.ok(
            await row.locator('summary').evaluate((el) => el.scrollWidth <= el.clientWidth),
            'The expanded indicator must stay inside the FAQ row',
          )
          assert.ok((await row.locator('p').textContent()).length > 30)
          const id = await row.getAttribute('id')
          assert.equal(await row.locator('.permalink').getAttribute('href'), '#' + id)
          await row.locator('summary').press('Space')
          assert.ok(!(await row.evaluate((e) => e.open)))
          assert.equal(await indicator.evaluate((el) => getComputedStyle(el).transform), 'none')
        }
        await p.goto(urls.faq + '#motion')
        await p.waitForSelector('.question[open]#motion')
        await p.click('.language summary')
        await p.click('[data-lang]')
        await p.waitForURL('**' + other.faq + '#motion')
        await p.waitForSelector('.question[open]#motion')
      }
    }
    await p.goto(urls.contact + '?topic=correction&example=a01a&impl=gsap')
    await p.waitForSelector('#report:visible')
    assert.equal(await p.inputValue('#tech'), 'gsap')
    await p.fill('#note', 'Short test text')
    await p.click('#copy-note')
    await p.waitForSelector('#note-copy:visible')
    assert.ok((await p.inputValue('#note-copy')).includes('a01a?impl=gsap'))
    await p.evaluate(() => {
      window.allowCopy = true
    })
    await p.selectOption('#topic', 'billing')
    assert.equal(await p.isVisible('#tech'), false)
    await p.click('#copy-note')
    await p.waitForFunction(() => window.copyValue)
    assert.ok(!(await p.evaluate(() => window.copyValue)).includes('a01a'))
    assert.match(await p.textContent('#report-status'), /Belum terkirim|Not sent/)
    assert.equal(await p.inputValue('#note'), 'Short test text')
    assert.deepEqual(sent, [])
    for (const path of [urls.root + '/500', urls.root + '/404']) {
      const result = await p.goto(path)
      assert.equal(result.status(), Number(path.slice(-3)))
      assert.equal(await p.getAttribute('html', 'lang'), lang)
      assert.match(result.headers()['cache-control'], /no-store/)
      assert.equal(await p.getAttribute('[data-lang]', 'href'), other.root + path.slice(-4))
    }
    const broken = await p.goto(urls.root + '/missing-guide-page')
    assert.equal(broken.status(), 404)
    assert.equal(await p.getAttribute('html', 'lang'), lang)
    assert.match(broken.headers()['cache-control'], /no-store/)
    await p.click('main a[href$="#search"]')
    await p.waitForFunction(() => document.activeElement.id === 'search')
    assert.deepEqual(errors, [])
    console.log(
      lang,
      '7 info routes, 12 keyboard FAQ items, translated target, copy fallback, no transmission and localized 404 recovery',
    )
    await ctx.close()
  }
} finally {
  await browser.close()
}
