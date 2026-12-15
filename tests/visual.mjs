import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { context, launch } from './browser.mjs'

const catalog = process.argv.includes('--catalog')
const kinetic = process.argv.includes('--kinetic')
const tide = process.argv.includes('--tide')
const round = process.argv.includes('--confirm') ? 'final' : 'initial'
const folder = process.argv.includes('--icons')
  ? '.impeccable/review/icons-motion/' + round + '/pages'
  : '.impeccable/review' +
    (kinetic ? '/kinetic/' + round : tide ? '/tide/' + round : catalog ? '/catalog' : '')
await mkdir(folder, { recursive: true })
const browser = await launch()
const sitePages = tide
  ? [
      [320, 700, [['compact', '/id']]],
      [1440, 778, [['user-1440', '/id']]],
      [1440, 900, [['desktop-en', '/en']]],
      [1024, 768, [['home-1024', '/id']]],
      [
        344,
        478,
        [
          ['reference-mobile', '/id'],
          ['reference-gallery', '/id/galeri'],
        ],
      ],
      [
        390,
        844,
        [
          ['home-mobile', '/id', 'full'],
          ['home-en', '/en'],
          ['menu', '/id', 'menu'],
          ['gallery-mobile', '/id/galeri'],
          ['example-mobile', '/id/contoh/a01a'],
          ['code-mobile', '/en/examples/b01a?tab=code&impl=gsap', 'code'],
          ['filters-mobile', '/id/galeri', 'filters'],
          ['pro-mobile', '/en/pro'],
          ['signup', '/id/daftar', 'auth'],
          ['docs-mobile', '/id/docs'],
          ['faq', '/id/faq', 'faq'],
          ['not-found', '/id/test-missing', '404'],
        ],
      ],
      [
        768,
        1024,
        [
          ['tablet', '/en'],
          ['reading-tablet', '/id/galeri', 'match'],
        ],
      ],
      [900, 660, [['small-desktop', '/en/categories/gestures']]],
      [
        1440,
        900,
        [
          ['home', '/id', 'full'],
          ['desktop', '/id'],
          ['gallery', '/id/galeri'],
          ['scrolled', '/id/galeri', 'scrolled'],
          ['category', '/en/categories/gsap'],
          ['docs', '/id/docs'],
          ['api', '/en/api'],
          ['reading', '/id/galeri', 'match'],
          ['plans', '/id/pro'],
          ['login', '/id/masuk', 'auth'],
          ['contact', '/id/kontak'],
          ['account', '/id/akun', 'account'],
        ],
      ],
    ]
  : catalog
    ? [
        [
          1440,
          778,
          [
            ['desktop', '/id/galeri', 'reading'],
            ['search', '/id/galeri', 'match'],
            ['options', '/id/galeri', 'dropdown'],
            ['no-match', '/en/gallery', 'no-match'],
            ['filter', '/en/gallery', 'selected'],
            ['gallery', '/id/galeri'],
            ['category', '/id/kategori/animasi'],
            ['filters', '/en/gallery', 'filters'],
            ['code', '/id/contoh/b01a?tab=code&impl=gsap', 'code'],
            ['api', '/id/api'],
            ['contact', '/id/kontak'],
            ['register', '/id/daftar', 'auth'],
          ],
        ],
        [
          1504,
          1128,
          [
            ['user-1504', '/id/galeri', 'reading'],
            ['gallery-1504', '/en/gallery'],
            ['category-1504', '/en/categories/gestures'],
            ['home-1504', '/id'],
          ],
        ],
        [
          1024,
          768,
          [
            ['gallery-1024', '/en/gallery'],
            ['reading-1024', '/id/galeri', 'reading'],
          ],
        ],
        [
          900,
          660,
          [
            ['category-900', '/en/categories/gestures'],
            ['reading-900', '/en/gallery', 'selected'],
          ],
        ],
        [
          768,
          1024,
          [
            ['reading-768', '/id/galeri', 'match'],
            ['gallery-768', '/id/galeri'],
          ],
        ],
        [
          390,
          844,
          [
            ['mobile', '/id/galeri', 'reading'],
            ['mobile-search', '/id/galeri', 'match'],
            ['mobile-filter', '/en/gallery', 'selected'],
            ['mobile-empty', '/id/galeri', 'no-match'],
            ['mobile-gallery', '/id/galeri'],
            ['mobile-category', '/id/kategori/animasi'],
            ['mobile-detail', '/id/contoh/a01a'],
            ['mobile-api', '/id/api'],
            ['mobile-contact', '/en/contact'],
          ],
        ],
        [
          320,
          700,
          [
            ['reading-320', '/id/galeri', 'reading'],
            ['selected-320', '/en/gallery', 'selected'],
            ['detail-320', '/id/contoh/a01a'],
            ['gallery-320', '/en/gallery'],
          ],
        ],
      ]
    : [
        [
          1504,
          1128,
          [
            ['user-1504', '/id'],
            ['gallery-1504', '/id/galeri'],
            ['scrolled-1504', '/id/galeri', 'scrolled'],
          ],
        ],
        [
          1440,
          900,
          [
            ['desktop', '/id', 'full'],
            ['home-en', '/en'],
            ['gallery', '/id/galeri'],
            ['wide', '/en/examples/a01a', 'wide'],
            ['docs', '/id/docs'],
            ['docs-all', '/en/docs', 'full'],
            ['api', '/id/api'],
            ['api-data', '/en/api', 'data'],
            ['api-all', '/en/api', 'full'],
            ['workspace', '/id/contoh/a01a'],
            ['demo', '/id/contoh/b01a?impl=gsap', 'live'],
            ['code', '/id/contoh/b01a?tab=code&impl=gsap', 'code'],
            ['usage', '/en/examples/q08a?tab=usage', 'usage'],
            ['filters', '/id/contoh/a01a', 'filters'],
            ['reading', '/id/galeri', 'reading'],
            ['pro', '/id/pro', 'full'],
            ['account', '/id/akun', 'account'],
            ['register', '/id/daftar', 'auth'],
            ['login', '/en/login', 'auth'],
            ['faq', '/id/faq', 'faq'],
            ['privacy', '/id/privasi'],
            ['help', '/en/help/subscription'],
            ['contact', '/id/kontak'],
            ['terms', '/id/ketentuan'],
            ['license', '/en/license'],
            ['not-found', '/en/test-missing', '404'],
            ['server-error', '/id/500', '500'],
            ['about', '/id/tentang', 'full'],
          ],
        ],
        [
          1440,
          778,
          [
            ['laptop', '/id'],
            ['laptop-api', '/id/api'],
          ],
        ],
        [1024, 768, [['user-1024', '/id']]],
        [
          900,
          660,
          [
            ['user-900', '/en'],
            ['gallery-900', '/en/gallery'],
          ],
        ],
        [768, 1024, [['user-768', '/id']]],
        [
          390,
          844,
          [
            ['mobile', '/id', 'full'],
            ['user-390', '/id'],
            ['mobile-gallery', '/id/galeri'],
            ['mobile-menu', '/id', 'menu'],
            ['mobile-docs', '/id/docs'],
            ['mobile-docs-toc', '/en/docs', 'toc'],
            ['mobile-api', '/id/api'],
            ['mobile-api-data', '/en/api', 'data'],
            ['mobile-wide', '/id/contoh/a01a', 'wide'],
            ['mobile-detail', '/id/contoh/a01a'],
            ['mobile-code', '/id/contoh/b01a?tab=code&impl=gsap', 'code'],
            ['mobile-usage', '/id/contoh/b01a?tab=usage', 'usage'],
            ['mobile-pro', '/en/pro', 'full'],
            ['mobile-auth', '/id/daftar', 'auth'],
            ['mobile-faq', '/en/faq', 'faq'],
            ['mobile-contact', '/en/contact', 'full'],
            ['mobile-error', '/id/test-missing', '404'],
          ],
        ],
        [
          320,
          700,
          [
            ['user-320', '/en'],
            ['mobile-320-api', '/en/api'],
            ['mobile-320-docs', '/id/docs'],
            ['mobile-320-detail', '/en/examples/q08a'],
          ],
        ],
      ]
const matrix = kinetic
  ? [
      [1440, 778, [['user-1440', '/id']]],
      [
        1440,
        900,
        [
          ['desktop', '/id'],
          ['examples', '/id', 'featured'],
          ['categories', '/id', 'categories'],
          ['home', '/id', 'full'],
        ],
      ],
      [
        1024,
        768,
        [
          ['laptop', '/en'],
          ['laptop-categories', '/en', 'categories'],
        ],
      ],
      [
        768,
        1024,
        [
          ['tablet', '/id'],
          ['tablet-categories', '/id', 'categories'],
        ],
      ],
      [
        390,
        844,
        [
          ['mobile', '/id'],
          ['mobile-examples', '/id', 'featured'],
          ['mobile-categories', '/id', 'categories'],
          ['mobile-home', '/id', 'full'],
        ],
      ],
      [344, 478, [['short', '/id']]],
      [
        320,
        700,
        [
          ['compact', '/en'],
          ['text-200', '/id', 'zoom'],
        ],
      ],
    ]
  : sitePages
try {
  for (const [width, height, pages] of matrix) {
    const { ctx, page, errors } = await context(browser, width, height, {
      hasTouch: width < 900,
      deviceScaleFactor: width === 344 ? 2 : 1,
      reducedMotion: tide || kinetic ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(12000)
    for (const [name, route, mode] of pages) {
      const response = await page.goto(route)
      assert.equal(response.status(), mode === '404' ? 404 : mode === '500' ? 500 : 200)
      if (mode === 'auth') {
        await page.waitForSelector('#access:visible, #access-error:visible')
        if (await page.isVisible('#access-error')) {
          assert.equal(await page.isVisible('#access'), false)
          assert.ok((await page.innerText('#access-error')).trim())
        }
      }
      if (mode === 'faq') await page.locator('.question summary').first().click()
      if ((await page.isVisible('#stage')) && !['code', 'usage'].includes(mode)) {
        const visible = await page
          .locator('#stage')
          .evaluate((node) => node.getBoundingClientRect().top < innerHeight)
        if (visible) await page.waitForSelector('#frame iframe:visible')
        else assert.equal(await page.locator('iframe').count(), 0)
      }
      if (mode === 'wide') {
        await page.click('#expand')
        await page.waitForSelector('#wide:popover-open')
      }
      if (mode === 'menu') await page.click('.mobile-nav summary')
      if (mode === 'toc') await page.click('.compact-toc summary')
      if (mode === 'data') {
        await page.click('#request-send')
        await page.waitForSelector('#response-json:visible')
      }
      if (mode === 'live') {
        await page.waitForSelector('#frame iframe:visible')
        const frame = page.frameLocator('#frame iframe')
        await frame.locator('button').click()
        await frame.getByRole('button', { name: 'Jeda' }).waitFor()
      }
      if (mode === 'filters') {
        await page.click('#filters')
        await page.waitForSelector('#filter-dialog:visible')
      }
      if (
        (await page.locator('#formats').count()) &&
        ['reading', 'match', 'no-match', 'selected', 'dropdown'].includes(mode)
      ) {
        await page.click('[data-format=text]')
        await page.waitForSelector('a.reading-card')
        if (mode === 'match') await page.fill('#search', 'morph')
        if (mode === 'no-match') await page.fill('#search', 'zzz123')
        if (mode === 'selected') {
          await page.click('#categories')
          await page.check('input[name=letter][value=F]')
          await page.click('#apply')
        }
      }
      if (mode === 'account') await page.waitForSelector('#login:visible,#offline:visible')
      if (mode === 'usage') await page.waitForSelector('#usage:visible')
      if (mode === 'code') {
        await page.waitForSelector('#zip:visible')
        await page.selectOption('#source-file', 'main.js')
        await page.waitForFunction(() => document.querySelector('#source').textContent.includes('gsap'))
      }
      await page.mouse.move(0, 0)
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(
          [...document.images].filter((img) => img.getClientRects().length).map((img) => img.decode()),
        )
        window.scrollTo(0, 0)
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))
      })
      await page.waitForTimeout(300)
      if (mode === 'featured' || mode === 'categories')
        await page.locator('#' + mode).evaluate((el) => el.scrollIntoView({ block: 'start' }))
      else if (mode === 'zoom')
        await page.evaluate(() => (document.documentElement.style.fontSize = '200%'))
      else if (mode === 'data')
        await page.locator('.request-line').evaluate((el) => el.scrollIntoView({ block: 'start' }))
      else if (mode === 'scrolled')
        await page.locator('.workspace').evaluate((el) => el.scrollIntoView({ block: 'start' }))
      else assert.equal(await page.evaluate(() => window.scrollY), 0)
      if (mode === 'dropdown') await page.click('#categories')
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
      if (tide || kinetic) {
        const rect = await page.locator('.mast').boundingBox()
        assert.equal(rect.y, 0, name)
        assert.equal(rect.width, width, name)
        if (mode === 'scrolled') assert.ok(await page.evaluate(() => scrollY > 0))
      }
      await page.screenshot({
        path: folder + '/' + name + '.png',
        fullPage: mode === 'full' || mode === 'zoom',
        animations: 'disabled',
      })
      console.log(name, width, height, mode || 'viewport')
      assert.deepEqual(errors, [])
    }
    await ctx.close()
  }
} finally {
  await browser.close()
}
