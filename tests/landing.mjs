import assert from 'node:assert/strict'
import { proEnabled } from '../src/lib/features.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { context, launch, site } from './browser.mjs'
import { engines } from '../examples/engines.mjs'
import { socialLinks, supportEmail } from '../src/lib/brand.mjs'
import { routes } from '../src/lib/shared.ts'
import { showPreviewBrandMarks } from '../scripts/brand-policy.mjs'

const browser = await launch()
const previewBrandMarks = showPreviewBrandMarks(process.env.GUIDE_RELEASE)
const galleryOnly = process.env.GUIDE_RELEASE === 'gallery'
const actions = []
async function inspect(lang, width) {
  const touch = width < 900
  const { ctx, page, errors } = await context(browser, width, touch ? 844 : 900, { hasTouch: touch })
  const root = `/${lang}`
  const open = async () => {
    const response = await page.goto(root)
    assert.equal(response.status(), 200)
    await page.waitForSelector('.hero-buttons a[data-gallery]')
  }
  const activate = (target) => (touch ? target.tap() : target.click())
  const record = (control, result) => actions.push({ lang, width, control, result })
  const clips = []
  page.on('request', (request) => {
    if (request.url().endsWith('/preview.mp4')) clips.push(request.url())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), new URL(r.url()).pathname])
  })
  try {
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            window.copied = text
          },
        },
      }),
    )
    await open()
    const buttons = page.locator('button:visible')
    assert.equal(await buttons.count(), 1)
    assert.equal(
      await page.locator('.hero button, .hero [href="#categories"], .hero details').count(),
      0,
    )
    assert.equal(await page.locator('.hero-buttons a').count(), 2)
    const [heading, intro] =
      lang === 'id'
        ? [
            'Kamu ingat gerakannya. Hoverli tahu namanya.',
            'Cari nama pola dari gerakan yang kamu ingat. Coba demonya dan pelajari kodenya, gratis tanpa akun.',
          ]
        : [
            'You remember the motion. Hoverli knows its name.',
            'Find the pattern behind a motion you remember. Try the demo and study its code for free, without an account.',
          ]
    const title = page.getByRole('heading', { level: 1, name: heading, exact: true })
    assert.equal(await title.count(), 1)
    assert.equal((await title.innerText()).replace(/\s+/g, ' '), heading)
    assert.equal(await title.locator('em').innerText(), lang === 'id' ? 'gerakannya' : 'motion')
    assert.equal((await page.locator('.message p').innerText()).replace(/\s+/g, ' '), intro)
    assert.equal(await page.locator('.artwork .float:visible').count(), touch ? 4 : 6)
    assert.equal(await title.locator('.trace[aria-hidden=true]').count(), 1)
    assert.equal(await title.locator('code').count(), 0)
    const examples = await page
      .locator('.pick,.try-more a')
      .evaluateAll((nodes) => nodes.map((n) => n.pathname))
    assert.equal(new Set(examples).size, 9)
    assert.deepEqual(
      await page
        .locator('.hero-buttons [data-icon]')
        .evaluateAll((nodes) => nodes.map((n) => n.dataset.icon)),
      ['search', 'layers'],
    )
    assert.equal(await page.locator('.hero .search-bar, .hero iframe').count(), 0)
    await page.evaluate(() => document.fonts.ready)
    assert.deepEqual(
      await title
        .locator(':scope > span')
        .evaluateAll((lines) =>
          lines.map((line) =>
            Math.round(
              line.getBoundingClientRect().height / parseFloat(getComputedStyle(line).lineHeight),
            ),
          ),
        ),
      [1, 1],
    )
    const layout = await page.evaluate(() => {
      const rect = (selector) => document.querySelector(selector).getBoundingClientRect()
      return {
        viewport: innerHeight,
        tech: rect('.technologies').bottom,
        hero: rect('.hero').bottom,
        examples: rect('.featured').top,
      }
    })
    assert.equal(Math.round(layout.hero), layout.viewport)
    assert.equal(Math.round(layout.examples), layout.viewport)
    assert.ok(layout.tech <= layout.examples + 1)
    const strip = page.locator('.hero .technologies')
    assert.equal(await strip.locator('a,button,[role=button]').count(), 0)
    const labels = strip.locator('ul:not([aria-hidden]) li')
    assert.deepEqual(
      await labels.locator('span:first-of-type').allTextContents(),
      Object.values(engines),
    )
    assert.equal(await strip.getByRole('listitem').count(), Object.keys(engines).length)
    if (previewBrandMarks) {
      assert.ok(
        await labels.evaluateAll((items) =>
          items.every((item) => {
            const svg = item.querySelector('svg[aria-hidden=true]')
            return svg && svg.getBBox().width > 4 && svg.getBoundingClientRect().height > 16
          }),
        ),
      )
    } else {
      assert.equal(await strip.locator('svg,img').count(), 0)
      assert.deepEqual(await labels.allInnerTexts(), Object.values(engines))
    }
    await page.waitForSelector('.technologies[data-running]')
    const track = strip.locator('.technology-track')
    const x = () => track.evaluate((el) => el.getBoundingClientRect().left)
    const initialX = await x()
    await page.waitForFunction(
      (left) => document.querySelector('.technology-track').getBoundingClientRect().left < left - 3,
      initialX,
    )
    assert.ok(
      await track.evaluate((el) => {
        const [first, second] = el.children
        return (
          first.innerHTML === second.innerHTML &&
          first.getBoundingClientRect().width === el.getBoundingClientRect().width / 2 &&
          second.getAttribute('aria-hidden') === 'true'
        )
      }),
    )
    if (touch) await strip.tap()
    else {
      await strip.hover()
      await page.waitForFunction(
        () => document.querySelector('.technology-track').getAnimations()[0]?.playState === 'paused',
      )
      await page.mouse.move(5, 5)
      await strip.focus()
    }
    await page.waitForSelector('.technologies:focus:not([data-auto])')
    const start = await strip.evaluate((el) => el.scrollLeft)
    await strip.press('ArrowRight')
    await page.waitForFunction((x) => document.querySelector('.technologies').scrollLeft > x, start)
    // The narrow grid puts the first preview directly after the strip in reading order.
    // Leave towards the hero until the no-preview assertion has been checked.
    const leaveStrip = touch ? 'Shift+Tab' : 'Tab'
    await strip.press('Space')
    await page.keyboard.press(leaveStrip)
    assert.equal(await strip.locator('ul').count(), 1)
    await strip.press('Space')
    await page.keyboard.press(leaveStrip)
    await page.evaluate(() => scrollTo(0, 0))
    await page.waitForSelector('.technologies[data-running]')
    record('technology strip', 'scroll, pause, resume, single accessible list')
    // Astro may insert the bundled hero script between the two sections.
    assert.equal(await page.locator('main > .hero ~ section.featured .pick').count(), 3)
    assert.deepEqual(clips, [], 'No preview clip before a visitor selects an example')
    const picks = page.locator('.picks .pick')
    if (touch) {
      await strip.focus()
      await page.keyboard.press('Tab')
      if (await page.locator('.see-all:focus').count()) await page.keyboard.press('Tab')
      await picks.first().locator('video.playing').waitFor()
      assert.equal(await page.locator('.pick:focus-visible video').count(), 1)
      await page.keyboard.press('Shift+Tab')
      await page.locator('.pick video').waitFor({ state: 'detached' })
      await page.evaluate(() => scrollTo(0, 0))
      record('featured previews', 'keyboard focus starts and leaves the first mobile preview')
    } else {
      await picks.first().hover()
      await page.waitForSelector('.pick video.playing')
      const clip = page.locator('.pick video')
      assert.equal(await clip.count(), 1)
      assert.ok(await clip.evaluate((v) => v.muted && v.playsInline && !v.loop))
      await page.mouse.move(1, 1)
      assert.equal(await clip.count(), 0)
      await page.locator('.see-all').focus()
      await page.keyboard.press('Tab')
      await picks.first().locator('video.playing').waitFor()
      await page.keyboard.press('Tab')
      await picks.nth(1).locator('video.playing').waitFor()
      assert.equal(await clip.count(), 1)
      assert.ok((await clip.getAttribute('src')).includes('/' + lang + '/b09a/'))
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await clip.waitFor({ state: 'detached' })
      const prior = clips.length
      await picks.last().hover()
      await page.waitForTimeout(200)
      assert.equal(clips.length, prior)
      assert.equal(await page.locator('.code-band[data-scroll]').count(), 0)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.waitForSelector('.code-band[data-scroll]')
      await page.evaluate(() => scrollTo(0, 0))
      record('featured previews', 'single muted clip, keyboard, reduced motion')
    }
    assert.equal(await page.locator('.topics a svg.specimen[aria-hidden=true]').count(), 4)
    assert.equal(await page.locator('.topics a p[lang=en]').count(), 4)
    await page.evaluate(() => {
      const path = document.querySelector('.pen path')
      window.strokes = 0
      new MutationObserver(() => {
        if (path.hasAttribute('d')) window.strokes++
      }).observe(path, { attributes: true, attributeFilter: ['d'] })
    })
    const pointer = () => page.mouse.move(width * 0.51, 150, { steps: 8 })
    if (!touch) {
      const target = page.locator('.float').first()
      const before = await target.boundingBox()
      await page.mouse.move(125, 240)
      await pointer()
      await page.waitForFunction(() => window.strokes > 0)
      assert.deepEqual(await target.boundingBox(), before)
      const pen = page.locator('.pen')
      assert.equal(await pen.evaluate((el) => getComputedStyle(el).pointerEvents), 'none')
      await page.waitForFunction(() => !document.querySelector('.pen path').hasAttribute('d'))
      await page.mouse.move(155, 320)
      await page.mouse.move(8, 8)
      assert.equal(await page.locator('.pen path').getAttribute('d'), null)
      assert.equal(
        await page.locator('.artwork').evaluate((el) => el.style.getPropertyValue('--dx')),
        '',
      )
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const strokes = await page.evaluate(() => window.strokes)
      await pointer()
      assert.equal(await page.evaluate(() => window.strokes), strokes)
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    } else {
      await page.locator('#intro-title').tap()
      assert.equal(new URL(page.url()).pathname, root)
      assert.equal(await page.evaluate(() => window.strokes), 0)
    }
    const rows = page.locator('.topics a')
    if (touch) await page.locator('.topics').evaluate((el) => el.scrollIntoView({ block: 'center' }))
    const names = ['traverse', 'turn', 'reach', 'scrub']
    for (const [index, name] of names.entries()) {
      const row = rows.nth(index)
      if (touch) {
        await row.scrollIntoViewIfNeeded()
        await page.waitForFunction(
          (i) => document.querySelectorAll('.topics a')[i].hasAttribute('data-peek'),
          index,
        )
      } else {
        await row.hover()
        assert.ok(
          await row.evaluate(
            (el, animationName) =>
              el.getAnimations({ subtree: true }).some((a) => a.animationName === animationName),
            name,
          ),
        )
      }
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => document.querySelector('.topics').hasAttribute('data-still'))
    await page.waitForSelector('.technologies:not([data-auto])')
    assert.equal(await strip.locator('ul').count(), 1)
    assert.equal(await track.evaluate((el) => el.getAnimations().length), 0)
    assert.equal(
      await rows
        .first()
        .evaluate(
          (el) => el.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation).length,
        ),
      0,
    )
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    console.log(
      lang,
      width,
      'full viewport, fixed links, cursor behavior, four category previews and motion preferences',
    )
    const copy = page.locator('.code-band button')
    assert.equal(await page.textContent('.code-band pre mark'), 'position: sticky')
    if (await page.evaluate(() => CSS.supports('animation-timeline: view()'))) {
      const track = page.locator('.pin-track')
      await track.evaluate((el) => el.scrollIntoView({ block: 'center' }))
      await page.waitForFunction(() => {
        const style = getComputedStyle(document.querySelector('.pin-track'))
        return style.animationTimeline === '--pin' && style.transform !== 'none'
      })
      const initial = await track.evaluate((el) => getComputedStyle(el).transform)
      await page.evaluate(() => scrollBy(0, 140))
      await page.waitForFunction(
        (before) => getComputedStyle(document.querySelector('.pin-track')).transform !== before,
        initial,
      )
    }
    await activate(copy)
    await page.waitForFunction(() => !!window.copied)
    assert.equal(await page.evaluate(() => window.copied), await page.textContent('.code-band pre code'))
    record(await copy.getAttribute('aria-label'), 'styles.css')
    // Enumerate the controls of this layout, including folded menus, before following each link.
    const list = await page.locator('a[href]').evaluateAll((links) =>
      links.flatMap((link, index) => {
        if (link.hidden) return []
        const group = link.closest('details')
        if (!(group || link).getClientRects().length) return []
        return [
          {
            index,
            social: !!link.closest('.footer-social'),
            group: group?.className,
            label:
              link.getAttribute('aria-label') ||
              link.textContent.trim().replace(/\s+/g, ' ').slice(0, 64),
            href: link.href,
            skip: link.matches('.skip'),
          },
        ]
      }),
    )
    assert.equal(list.filter((a) => a.group === 'more-topics').length, 16)
    assert.equal(list.filter((a) => a.group?.includes('language')).length, 1)
    const urls = routes(lang)
    const targets = (selector) =>
      page.locator(selector).evaluateAll((links) => links.map((a) => a.getAttribute('href')))
    const destinations = [
      urls.root,
      urls.about,
      urls.gallery,
      urls.docs,
      proEnabled ? urls.pro : urls.donate,
    ]
    assert.deepEqual(await targets('.main-nav a'), destinations)
    assert.deepEqual((await targets('.mobile-nav a')).slice(0, destinations.length), destinations)
    assert.equal(await page.locator('.mast a[href$="#identify"]').count(), 0)
    assert.deepEqual(await targets('.mast nav [aria-current="page"]'), [urls.root, urls.root])
    assert.deepEqual(await targets('.mast-login'), [galleryOnly ? 'mailto:' + (process.env.PUBLIC_SUPPORT_EMAIL || supportEmail) : urls.login])
    for (const target of [urls.login, urls.register, urls.account]) {
      const links = page.locator(
        `.mast a[href="${target}"],.mast a[href^="${target}#"],.footer a[href="${target}"],.footer a[href^="${target}#"]`,
      )
      if (galleryOnly) assert.equal(await links.count(), 0, target)
      else assert.ok((await links.count()) > 0, target)
    }
    assert.deepEqual(
      await targets('.references a'),
      proEnabled ? [urls.gallery + '#identify', urls.docs] : [urls.donate],
    )
    assert.deepEqual(await targets('.directory-intro a'), [urls.gallery + '#v8'])
    assert.equal(await page.locator('a[href$="/api"]').count(), 0)
    assert.ok(await page.locator('.mast .find[href$="#search"]').isVisible())
    const expectedVisibleLinks =
      (touch ? 70 : 67) -
      (galleryOnly ? (touch ? 6 : 3) : 0) -
      (proEnabled ? 0 : !galleryOnly && touch ? 3 : 2)
    assert.equal(list.filter((link) => !link.social).length, expectedVisibleLinks)
    for (const { index, group, label, href, skip, social } of list) {
      await open()
      const link = page.locator('a[href]').nth(index)
      const expected = new URL(href)
      if (expected.protocol === 'mailto:') {
        assert.equal(href, 'mailto:' + (process.env.PUBLIC_SUPPORT_EMAIL || supportEmail))
        continue
      }
      if (social) {
        // Check configured destinations without visiting external accounts in the local suite.
        assert.equal(expected.protocol, 'https:')
        assert.equal(href, new URL(socialLinks[label]).href)
        assert.equal(await link.getAttribute('rel'), 'noreferrer')
        if (!previewBrandMarks) {
          assert.equal(await link.innerText(), label)
          assert.equal(await link.locator('svg,img').count(), 0)
        }
        continue
      }
      assert.equal(expected.origin, site)
      if (group) {
        const summary = link.locator('xpath=ancestor::details/summary')
        await activate(summary)
        await link.waitFor({ state: 'visible' })
        assert.equal(await summary.evaluate((s) => s.parentElement.open), true)
      }
      if (skip) await link.focus()
      assert.ok(await link.isVisible(), label)
      assert.equal(await link.evaluate((a) => getComputedStyle(a).textDecorationLine), 'none')
      if (skip) await link.press('Enter')
      else await activate(link)
      await page.waitForURL((url) => url.pathname === expected.pathname)
      if (expected.hash === '#search')
        await page.waitForFunction(() => document.activeElement.id === 'search')
      else if (expected.hash) await page.waitForURL(href)
      if (expected.hash === '#v8') {
        await page.waitForSelector('#results a.result[data-id="a601a"]')
        assert.equal(await page.locator('#results a.result').count(), 40)
        assert.equal(await page.inputValue('#search'), 'V8')
      }
      if (expected.searchParams.get('tab') === 'code') {
        await page.waitForSelector('#zip:visible')
        assert.equal(await page.inputValue('#implementation'), expected.searchParams.get('impl'))
        assert.equal(await page.locator('iframe').count(), 0)
      }
      assert.equal(await page.getAttribute('html', 'lang'), expected.pathname.split('/')[1])
      assert.equal(await page.locator('main h1').count(), 1, href)
      if (group) assert.equal(await page.locator('details.dropdown[open]').count(), 0)
      record(group ? `${group} / ${label}` : label, expected.pathname + expected.search + expected.hash)
    }
    assert.deepEqual(errors, [])
    console.log(lang, width, list.length, 'links, 1 copy button, menus and no text underlines')
  } finally {
    await ctx.close()
  }
}
try {
  for (const lang of ['id', 'en']) for (const width of [1440, 390]) await inspect(lang, width)
} finally {
  await browser.close()
  mkdirSync('test-results', { recursive: true })
  writeFileSync('test-results/landing-actions.json', JSON.stringify(actions, null, 2) + '\n')
}
