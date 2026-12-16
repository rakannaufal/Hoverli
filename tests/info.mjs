import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { launch, context } from './browser.mjs'
import { socialLinks } from '../src/lib/brand.mjs'
import { routes } from '../src/lib/shared.ts'
const { indexFiles } = JSON.parse(readFileSync('.generated/config.json'))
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
      for (const region of ['.mast', '.footer']) {
        const brand = p.locator(region).getByRole('link', { name: 'Hoverli', exact: true })
        assert.equal(await brand.getAttribute('href'), urls.root)
        const logo = brand.locator('img')
        assert.equal(await logo.getAttribute('src'), '/brand/hoverli.svg')
        await logo.evaluate((img) => img.decode())
      }
      assert.match(await p.title(), / \| Hoverli$/)
      if (key === 'about') {
        const id = lang === 'id'
        assert.equal(
          await p.locator('h1').textContent(),
          id
            ? 'Pernah lihat efeknya, tapi belum tahu namanya?'
            : 'Seen the effect, but don’t know what it’s called?',
        )
        assert.equal(await p.locator('.story h2').innerText(), id ? 'Tentang Hoverli' : 'About Hoverli')
        const index = indexFiles[lang]
        const { id: ids } = JSON.parse(readFileSync('public' + index))
        const counts = [
          ids.length,
          new Set(ids.map((s) => s.slice(0, -1))).size,
          new Set(ids.map((s) => s[0])).size,
        ]
        assert.deepEqual(
          await p.locator('.stats strong').allTextContents(),
          counts.map(new Intl.NumberFormat(lang).format),
        )
        await p.locator('.story img').evaluate((img) => img.decode())
        assert.deepEqual(
          await p
            .locator('main a')
            .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
          [
            urls.detail('a01a'),
            urls.detail('a02a'),
            urls.docs,
            urls.api,
            urls.pro + '#sample',
            urls.license,
            urls.gallery + '#search',
          ],
        )
        const languageLink = () =>
          p.locator('[data-lang]').evaluate((link) => link.pathname + link.search + link.hash)
        assert.equal(await languageLink(), other.about)
        assert.equal(await p.locator('#subject option').count(), 1)
        assert.equal(
          await p.evaluate(
            (path) => performance.getEntriesByName(new URL(path, location).href).length,
            index,
          ),
          0,
        )
        await p.route('**' + index, (route) => route.fulfill({ json: {} }), { times: 1 })
        const summary = p.locator('#correction summary')
        await summary.press('Enter')
        await p.locator('#report-loader button').click()
        await p.waitForSelector('#report:visible')
        assert.equal(await p.locator('#subject option').count(), ids.length + 1)
        await p.selectOption('#subject', 'a01a')
        await p.selectOption('#tech', 'gsap')
        await p.fill('#note', 'Check diagram')
        assert.equal(await languageLink(), other.about + '?example=a01a&impl=gsap#correction')
        await summary.press('Space')
        await p.waitForFunction(() => !document.querySelector('[data-lang]').hash)
        assert.equal(await languageLink(), other.about)
        await summary.press('Enter')
        assert.equal(await p.inputValue('#note'), 'Check diagram')
        assert.equal(await p.inputValue('#tech'), 'gsap')
      }
      assert.equal(
        new URL(await p.locator('link[rel=canonical]').getAttribute('href')).pathname,
        urls[key],
      )
      assert.equal(new URL(await p.locator('[data-lang]').evaluate((a) => a.href)).pathname, other[key])
      assert.equal(await p.locator('.footer nav div').count(), 4)
      if (key === 'about') {
        const footer = p.locator('.footer')
        assert.deepEqual(
          await footer.locator('.footer-pages a').evaluateAll((links) => links.map((a) => a.pathname)),
          [urls.gallery, urls.docs, urls.api, urls.pro, urls.about, urls.faq, urls.contact],
        )
        assert.match(await footer.locator('.footer-legal span').innerText(), /^© \d{4} Hoverli$/)
        const icons = footer.locator('.footer-social > *')
        assert.equal(await icons.count(), 4)
        for (const [i, name] of ['X', 'Facebook', 'Instagram', 'Pinterest'].entries()) {
          const mark = icons.nth(i)
          const href = socialLinks[name].trim()
          assert.equal(await mark.getAttribute('href'), href || null)
          assert.equal(
            await mark.getAttribute('aria-label'),
            name + (href ? '' : lang === 'id' ? ' · Belum terhubung' : ' · Not connected'),
          )
          assert.equal(await mark.evaluate((e) => e.tabIndex), href ? 0 : -1)
          assert.equal(
            await mark.locator('use').getAttribute('href'),
            `/brand/social.svg#${name.toLowerCase()}`,
          )
          assert.ok(await mark.locator('use').evaluate((e) => e.getBBox().width > 0))
        }
      }
      assert.equal(await p.locator('iframe').count(), 0)
      if (key === 'faq') {
        const items = await p.locator('.question').all()
        assert.equal(items.length, 13)
        assert.equal(
          await p
            .locator('.question#identify a[href$="#identify"]:not(.permalink)')
            .getAttribute('href'),
          urls.gallery + '#identify',
        )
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
    await p.goto(urls.license)
    assert.equal(await p.getAttribute('#logos a', 'href'), '/technology-marks.txt')
    assert.equal(await p.getAttribute('#libraries a', 'href'), '/guide/third-party-notices.txt')
    assert.equal(await p.getAttribute('#permissions a', 'href'), urls.contact + '?topic=license')
    await p.click('#report a')
    await p.waitForSelector('form#report:visible')
    assert.equal(await p.inputValue('#topic'), 'license')
    await p.selectOption('#subject', 'a01a')
    await p.selectOption('#tech', 'gsap')
    await p.fill('#note', 'Rights question about the example')
    await p.click('#copy-note')
    await p.waitForSelector('#note-copy:visible')
    const note = await p.inputValue('#note-copy')
    assert.match(note, /Belum terkirim|Not sent/)
    assert.ok(note.includes('a01a?impl=gsap') && note.includes('Rights question about the example'))
    assert.match(note, /\n[a-f0-9]{12}\n/)
    assert.deepEqual(sent, [])
    await p.goto(urls.contact + '?topic=correction&example=a01a&impl=gsap')
    await p.waitForSelector('#report:visible')
    assert.equal(await p.inputValue('#tech'), 'gsap')
    await p.fill('#note', 'Short test text')
    await p.click('#copy-note')
    await p.waitForSelector('#note-copy:visible')
    assert.match(await p.inputValue('#note-copy'), /^Hoverli · /)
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
      '7 info routes, 13 keyboard FAQ items, translated target, license report with revision, copy fallback, no transmission and localized 404 recovery',
    )
    await ctx.close()
  }
} finally {
  await browser.close()
}
