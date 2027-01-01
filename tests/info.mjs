import assert from 'node:assert/strict'
import { proEnabled } from '../src/lib/features.mjs'
import { readFileSync } from 'node:fs'
import { launch, context } from './browser.mjs'
import { socialLinks, supportEmail } from '../src/lib/brand.mjs'
import { patternKey } from '../src/lib/pattern-key.mjs'
import { routes } from '../src/lib/shared.ts'
import { showPreviewBrandMarks } from '../scripts/brand-policy.mjs'
const { choiceFiles } = JSON.parse(readFileSync('.generated/config.json'))
const previewBrandMarks = showPreviewBrandMarks(process.env.GUIDE_RELEASE)
// Check a real frame of the closing animation, then reverse before the panel disappears.
async function checkReversal(panel) {
  const result = await panel.evaluate(async (details) => {
    const trigger = details.querySelector('summary')
    const start = details.offsetHeight
    trigger.click()
    const closing = details.getAnimations().find((a) => a.effect.getKeyframes()[0].height)
    if (!closing) return 'missing closing animation'
    closing.pause()
    closing.currentTime = 65
    await new Promise((resolve) => requestAnimationFrame(resolve))
    const partial = details.offsetHeight < start && details.offsetHeight > trigger.offsetHeight + 2
    const protectedContent = details.querySelector('summary + *').inert
    trigger.click()
    return { partial, protectedContent, open: details.open, inert: !!details.querySelector('[inert]') }
  })
  assert.deepEqual(result, { partial: true, protectedContent: true, open: true, inert: false })
}
const browser = await launch()
try {
  for (const lang of ['id', 'en']) {
    const { ctx, page: p, errors } = await context(browser, lang === 'en' ? 390 : 1280, 842)
    const urls = routes(lang),
      other = routes(lang === 'en' ? 'id' : 'en')
    // The counters can finish before navigation and the layout checks resolve.
    // Observe a real intermediate state from the start of this document.
    await p.addInitScript((about) => {
      if (location.pathname !== about) return
      const observer = new MutationObserver(() => {
        const values = [...document.querySelectorAll('.stats [data-total]')]
        if (
          values.length === 3 &&
          values.every((el) => {
            const current = Number(el.textContent.replace(/\D/g, ''))
            return (
              current > 0 &&
              current < Number(el.dataset.total) &&
              el.getAttribute('aria-hidden') === 'true'
            )
          })
        ) {
          window.sawCounterStep = true
          observer.disconnect()
        }
      })
      observer.observe(document, { childList: true, subtree: true })
    }, urls.about)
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
    for (const key of [
      'about',
      'faq',
      'privacy',
      'terms',
      'license',
      ...(proEnabled ? ['help'] : []),
      'contact',
    ]) {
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
        assert.equal(await p.locator('h1').textContent(), id ? 'Tentang Hoverli' : 'About Hoverli')
        assert.equal(
          await p.locator('.story h2').innerText(),
          id ? 'Mengapa Hoverli dibuat?' : 'Why Hoverli exists',
        )
        const intro = await p.locator('.intro').evaluate((el) => {
          const rect = (selector) => el.querySelector(selector).getBoundingClientRect()
          const text = rect('.introduction')
          const art = rect('.landscape')
          const stats = rect('.stats')
          return {
            aligned: getComputedStyle(el.querySelector('h1')).textAlign,
            columns: text.right <= art.left && stats.right <= art.left,
            stacked: text.bottom <= art.top && art.bottom <= stats.top,
            panels: el.querySelectorAll('clipPath rect').length,
          }
        })
        assert.ok(['start', 'left'].includes(intro.aligned))
        assert.equal(intro.columns, id)
        assert.equal(intro.stacked, !id)
        assert.equal(intro.panels, 5)
        const index = choiceFiles[lang]
        const ids = JSON.parse(readFileSync('public' + index))
          .filter((row) => row[2])
          .map((row) => row[0])
        const counts = [
          ids.length,
          new Set(ids.map(patternKey)).size,
          new Set(ids.map((s) => s[0])).size,
        ]
        assert.deepEqual(
          await p.locator('.stats strong').allTextContents(),
          counts.map(new Intl.NumberFormat(lang).format),
        )
        const animated = p.locator('.stats [data-total]')
        assert.deepEqual(
          await animated.evaluateAll((els) => els.map((el) => Number(el.dataset.total))),
          counts,
        )
        await p.waitForFunction(() => window.sawCounterStep === true)
        await p.waitForFunction(() => !document.querySelector('.stats [data-total]:not(:empty)'))
        assert.deepEqual(
          await p.locator('.stats strong').allInnerTexts(),
          counts.map(new Intl.NumberFormat(lang).format),
        )
        await p.locator('.landscape img').evaluate((img) => img.decode())
        const posters = p.locator('.story img')
        assert.equal(await posters.count(), 2)
        await posters.evaluateAll((images) => Promise.all(images.map((image) => image.decode())))
        await p.emulateMedia({ reducedMotion: 'reduce' })
        await p.reload()
        await p.locator('.story a').first().hover()
        await p.waitForTimeout(250)
        assert.equal(await p.locator('.story video').count(), 0)
        assert.equal(await p.locator('.stats [data-total]:not(:empty)').count(), 0)
        assert.equal(
          await p.locator('.intro').evaluate((el) => el.getAnimations({ subtree: true }).length),
          0,
        )
        const slider = p.getByRole('slider', {
          name: id ? 'Persentase gambar berwarna' : 'Percentage of image in color',
        })
        const lake = p.locator('.lake')
        await lake.scrollIntoViewIfNeeded()
        await lake.locator('img').evaluateAll((images) => Promise.all(images.map((img) => img.decode())))
        assert.equal(await lake.evaluate((el) => el.getAnimations().length), 0)
        const color = () => lake.locator('img + img').evaluate((el) => getComputedStyle(el).clipPath)
        await slider.press('Home')
        const gray = await color()
        assert.equal(await slider.inputValue(), '0')
        await slider.press('End')
        assert.equal(await slider.inputValue(), '100')
        assert.notEqual(await color(), gray)
        await slider.press('ArrowLeft')
        assert.equal(await slider.inputValue(), '99')
        const bar = await slider.boundingBox()
        await p.mouse.move(bar.x + bar.width - 8, bar.y + bar.height / 2)
        await p.mouse.down()
        await p.mouse.move(bar.x + bar.width / 2, bar.y + bar.height / 2, { steps: 4 })
        await p.mouse.up()
        assert.ok(Math.abs(Number(await slider.inputValue()) - 50) <= 1)
        const steps = p.locator('.principles details')
        assert.equal(await steps.count(), 4)
        for (const step of await steps.all()) {
          const toggle = step.locator('summary')
          if (await step.evaluate((el) => el.open)) await toggle.press('Space')
          await toggle.press('Enter')
          assert.equal(await step.locator('p').isVisible(), true)
        }
        await p.emulateMedia({ reducedMotion: 'no-preference' })
        assert.deepEqual(
          await p
            .locator('main a')
            .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
          [
            urls.detail('a01a'),
            urls.detail('a02a'),
            urls.detail('e01a'),
            urls.detail('e01a', 'usage'),
            urls.detail('e01a', 'code'),
            urls.docs,
            proEnabled ? urls.pro + '#sample' : urls.donate,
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
        const summary = p.locator('#correction > summary')
        await summary.press('Enter')
        await p.locator('#report-loader button').click()
        await p.waitForSelector('#report:visible')
        assert.equal(await p.locator('#subject option').count(), 21)
        await p.fill('#search-subject', 'zzzxnomatch')
        assert.equal(await p.locator('#subject option').count(), 1)
        await p.fill('#search-subject', ids.at(-1))
        await p.press('#search-subject', 'Enter')
        await p.waitForSelector('#subject:focus')
        await p.selectOption('#subject', ids.at(-1))
        assert.equal(await p.inputValue('#subject'), ids.at(-1))
        await p.fill('#search-subject', 'a01a')
        await p.selectOption('#subject', 'a01a')
        await p.selectOption('#tech', 'gsap')
        await p.fill('#note', 'Check diagram')
        assert.equal(await languageLink(), other.about + '?example=a01a&impl=gsap#correction')
        await checkReversal(p.locator('#correction[open]:not([data-folding])'))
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
      const profiles = Object.entries(socialLinks).filter(([, url]) => url.trim())
      assert.equal(await p.locator('.footer nav div').count(), profiles.length ? 4 : 3)
      if (key === 'about') {
        const footer = p.locator('.footer')
        assert.deepEqual(
          await footer.locator('.footer-pages a').evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
          [
            urls.gallery,
            urls.docs,
            proEnabled ? urls.pro : urls.donate,
            urls.about,
            urls.faq,
            'mailto:' + (process.env.PUBLIC_SUPPORT_EMAIL || supportEmail),
          ],
        )
        assert.match(await footer.locator('.footer-legal span').innerText(), /^© \d{4} Hoverli$/)
        const icons = footer.locator('.footer-social > *')
        assert.equal(await icons.count(), profiles.length)
        assert.equal(await footer.locator('.footer-social span').count(), 0)
        for (const [i, [name, url]] of profiles.entries()) {
          const mark = icons.nth(i)
          assert.equal(await mark.getAttribute('href'), url.trim())
          assert.equal(await mark.getAttribute('aria-label'), name)
          assert.equal(await mark.evaluate((e) => e.tabIndex), 0)
          if (previewBrandMarks) {
            assert.equal(
              await mark.locator('use').getAttribute('href'),
              `/brand/social.svg#${name.toLowerCase()}`,
            )
            assert.ok(await mark.locator('use').evaluate((e) => e.getBBox().width > 0))
          } else {
            assert.equal(await mark.innerText(), name)
            assert.equal(await mark.locator('svg,img').count(), 0)
          }
        }
      }
      assert.equal(await p.locator('iframe').count(), 0)
      if (key !== 'about') {
        const compact = p.locator('.support-menu summary')
        if (await compact.isVisible()) await compact.press('Enter')
        const menu = p.locator('.support-body aside nav:visible')
        assert.equal(await menu.locator('a').count(), 6)
        assert.equal(await menu.locator('[aria-current=page]').getAttribute('href'), urls[key])
        if (await compact.isVisible()) await compact.press('Space')
      }
      if (['help', 'privacy', 'terms', 'license'].includes(key)) {
        const index = p.locator('.policy-index')
        await index.locator('summary').press('Enter')
        const ids = await p.locator('.policy section').evaluateAll((nodes) => nodes.map((e) => e.id))
        if (!proEnabled && key === 'terms')
          assert.deepEqual(ids, ['scope', 'account', 'examples', 'support'])
        else assert.ok(ids.length >= 5)
        assert.deepEqual(
          await index.locator('a').evaluateAll((links) => links.map((a) => a.hash.slice(1))),
          ids,
        )
        await index.locator('a').last().press('Enter')
        await p.waitForURL('**' + urls[key] + '#' + ids.at(-1))
        // Navigation commits before the browser dispatches hashchange to the language link.
        await p.waitForFunction(
          (hash) => document.querySelector('[data-lang]').hash === hash,
          '#' + ids.at(-1),
        )
        assert.equal(await p.evaluate(() => document.activeElement.id), ids.at(-1))
        assert.equal(await p.locator('[data-lang]').evaluate((a) => a.hash), '#' + ids.at(-1))
      }
      if (key === 'faq') {
        const items = await p.locator('.question').all()
        const slugs = [
          'search',
          'identify',
          'patterns',
          'filters',
          'compare',
          'motion',
          'touch',
          'usage',
          'zip',
          'gsap',
          'client',
          'saved',
          'brief',
          'sharing',
          'free',
          'access',
          'renewal',
          'pending',
          'cancel',
        ].filter(
          (id) => proEnabled || !['identify', 'sharing', 'renewal', 'pending', 'cancel'].includes(id),
        )
        assert.deepEqual(
          await p.locator('.question').evaluateAll((rows) => rows.map((e) => e.id)),
          slugs,
        )
        assert.equal(await p.locator('.faq-group').count(), 4)
        if (!proEnabled)
          assert.equal(
            await p.locator('.question#free a:not(.permalink)').getAttribute('href'),
            urls.donate,
          )
        else
          assert.equal(
            await p
              .locator('.question#identify a[href$="#identify"]:not(.permalink)')
              .getAttribute('href'),
            urls.gallery + '#identify',
          )
        const rotation = (indicator) =>
          indicator.evaluate(async (el) => {
            await Promise.all(el.getAnimations().map((animation) => animation.finished))
            return getComputedStyle(el).transform
          })
        for (const row of items) {
          await row.locator('summary').press('Enter')
          assert.ok(await row.evaluate((e) => e.open))
          const indicator = row.locator('summary [data-icon=down]')
          assert.notEqual(await rotation(indicator), 'none')
          assert.ok(
            await row.locator('summary').evaluate((el) => el.scrollWidth <= el.clientWidth),
            'The expanded indicator must stay inside the FAQ row',
          )
          assert.ok((await row.locator('p').textContent()).length > 30)
          const id = await row.getAttribute('id')
          assert.equal(await row.locator('.permalink').getAttribute('href'), '#' + id)
          await row.locator('summary').press('Space')
          assert.ok(!(await row.evaluate((e) => e.open)))
          assert.equal(await rotation(indicator), 'none')
        }
        await p.keyboard.press('/')
        const query = p.locator('#faq-query')
        assert.ok(await query.evaluate((el) => document.activeElement === el))
        await query.fill('Magnetic Button')
        assert.equal(await p.locator('.question:visible').count(), 1)
        assert.equal(await p.locator('.question:visible').getAttribute('id'), 'brief')
        await query.press('Enter')
        await p.waitForSelector('#brief[open] summary:focus')
        await p.waitForFunction(() => document.querySelector('[data-lang]').hash === '#brief')
        await checkReversal(p.locator('#brief[open]:not([data-folding])'))
        await query.press('Escape')
        assert.equal(await query.inputValue(), '')
        assert.equal(await p.locator('.question:visible').count(), slugs.length)
        await query.fill('test-zzz-404')
        assert.equal(await p.locator('.faq-group:visible').count(), 0)
        await p.click('.faq-empty button')
        assert.ok(await query.evaluate((el) => document.activeElement === el && !el.value))
        assert.equal(await p.locator('.question:visible').count(), slugs.length)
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
    assert.equal(await p.getAttribute('#report','data-support'), process.env.PUBLIC_SUPPORT_EMAIL || supportEmail)
    await p.fill('#note', '& '.repeat(650))
    await p.click('#email-note')
    await p.waitForSelector('#note-copy:visible')
    assert.match(await p.textContent('#report-status'), /@/)
    assert.equal((await p.inputValue('#note-copy')).trim(), '& '.repeat(650).trim())
    assert.equal(await p.inputValue('#topic'), 'license')
    assert.match(await p.innerText('#note-hint'), /izin|permission/)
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
    await p.selectOption('#topic', proEnabled ? 'billing' : 'account')
    assert.match(
      await p.innerText('#note-hint'),
      proEnabled ? /nomor pesanan|order reference/ : /metode masuk|sign-in method/,
    )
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
      assert.match(await p.getAttribute('meta[name="robots"]', 'content'), /noindex/)
      if (result.status() === 500) {
        assert.equal(
          await p.getAttribute('main .primary', 'href'),
          !proEnabled || process.env.GUIDE_RELEASE === 'gallery'
            ? urls.gallery + '#search'
            : urls.account + '#subscription',
        )
        assert.equal(await p.locator('main img').count(), 0)
      }
    }
    const broken = await p.goto(urls.root + '/missing-guide-page')
    assert.equal(broken.status(), 404)
    assert.equal(await p.getAttribute('html', 'lang'), lang)
    assert.match(broken.headers()['cache-control'], /no-store/)
    const heading = lang === 'id' ? 'Halaman tidak ditemukan.' : 'Page not found.'
    assert.equal(await p.getByRole('heading', { name: '404 · ' + heading }).count(), 1)
    assert.equal(await p.locator('main img').evaluate((img) => img.naturalWidth), 1320)
    assert.equal(await p.locator('main a[href="' + urls.root + '"]').isVisible(), true)
    await p.click('main a[href$="#search"]')
    await p.waitForFunction(() => document.activeElement.id === 'search')
    assert.deepEqual(errors, [])
    console.log(
      lang,
      'Info routes, keyboard FAQ items, search and recovery, policy links, translated target, license report with revision, copy fallback, no transmission and localized 404 recovery',
    )
    await ctx.close()
  }
} finally {
  await browser.close()
}
