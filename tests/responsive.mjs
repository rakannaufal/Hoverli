import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import { proEnabled } from '../src/lib/features.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { context, launch } from './browser.mjs'
import { checkButtons } from './buttons.mjs'

const browser = await launch()
const checks = [],
  failures = []
const dims = [
  [320, 700],
  [344, 469],
  [344, 478],
  [360, 800],
  [390, 844],
  [430, 900],
  [600, 890],
  [768, 1024],
  [899, 640],
  [900, 660],
  [1024, 768],
  [1280, 720],
  [1366, 768],
  [1440, 778],
  [1440, 900],
  [1504, 1128],
  [1920, 1080],
]
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
async function scan(page, tag, axe = false) {
  await page.evaluate(() => document.fonts.ready)
  if (tag.endsWith(':home')) {
    // The rotating artwork can temporarily expand scrollWidth. Check its painted
    // bounds and the fixed hit target, then measure control clipping at rest.
    await page.locator('.hero .float:visible').evaluateAll(async (links) => {
      const moving = links.filter((link) => link.scrollWidth > link.clientWidth)
      await Promise.all(
        moving.map(async (link) => {
          const image = link.querySelector('img')
          const drift = image.getAnimations().find((a) => a.animationName === 'drift')
          if (!drift) return
          const rect = image.getBoundingClientRect()
          const before = link.getBoundingClientRect()
          if (rect.left < 0 || rect.right > innerWidth || getComputedStyle(link).overflow !== 'visible')
            throw Error('Clipped shortcut during drift')
          await drift.finished
          const after = link.getBoundingClientRect()
          if (before.x !== after.x || before.y !== after.y) throw Error('Moving shortcut target')
        }),
      )
    })
  }
  const info = await page.evaluate(() => {
    const doc = document.documentElement,
      scope = document.querySelector('dialog[open]') || document
    const visible = (el) =>
      el.getClientRects().length > 0 &&
      !el.closest('[hidden]') &&
      !el.classList.contains('skip') &&
      (el.matches('summary') || !el.closest('details:not([open])'))
    const nodes = [...scope.querySelectorAll('a,button,select,input,textarea,summary')].filter(visible)
    const coords = (el) => {
      const rect = el.getBoundingClientRect()
      return {
        w: Math.round(rect.width),
        h: Math.round(rect.height),
        x: Math.round(rect.x),
        y: Math.round(rect.y),
        label: el.id || el.getAttribute('aria-label') || el.textContent.trim().slice(0, 35),
      }
    }
    const cuts = nodes
      .filter(
        (el) =>
          el.scrollWidth > el.clientWidth + 3 &&
          el.clientWidth > 0 &&
          !el.matches('input,select,textarea,pre'),
      )
      .map(coords)
    const small = nodes
      .filter((el) => !el.closest('label'))
      .map(coords)
      .filter((r) => r.w < 43 || r.h < 43)
    const collisions = []
    const underlines = nodes.filter(
      (n) => n.matches('a') && getComputedStyle(n).textDecorationLine.includes('underline'),
    )
    if (underlines.length)
      collisions.push('Underlined links: ' + underlines.map((a) => a.href).join(', '))
    if (scope.querySelector('.hero .count, .hero button, .hero details, .hero .search-bar'))
      collisions.push('Unexpected control in the hero')
    const weave = scope.querySelector('.hero .weave')
    if (weave) {
      if (getComputedStyle(weave).pointerEvents !== 'none') collisions.push('Grid intercepts clicks')
      const art = [...scope.querySelectorAll('.hero .float')].filter(visible)
      if (![4, 6].includes(art.length)) collisions.push('Incomplete shortcuts')
      const text = [...scope.querySelectorAll('.hero h1 > span, .hero .message p, .hero-buttons a')]
      // Allow for the full motion of the image within each fixed hit area.
      const range = document.createRange()
      for (const [i, control] of art.entries()) {
        const a = control.getBoundingClientRect()
        for (const node of text.concat(art.slice(0, i))) {
          range.selectNodeContents(node)
          const lines = node.matches('span,p')
            ? [...range.getClientRects()]
            : [node.getBoundingClientRect()]
          if (
            lines.some(
              (b) =>
                Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                Math.min(a.bottom + a.height * 0.08, b.bottom) -
                  Math.max(a.top - a.height * 0.08, b.top) >
                  1,
            )
          )
            collisions.push([coords(control).label, node.textContent.slice(0, 40)])
        }
      }
      const message = scope.querySelector('.message')
      const featured = scope.querySelector('.featured')
      if (message.getBoundingClientRect().bottom >= featured.getBoundingClientRect().top)
        collisions.push('Featured panel covers CTA')
      const hero = scope.querySelector('.hero').getBoundingClientRect()
      const tech = scope.querySelector('.technologies').getBoundingClientRect()
      const header = scope.querySelector('.mast').getBoundingClientRect()
      if (
        hero.height + header.height < innerHeight - 1 ||
        featured.getBoundingClientRect().top < hero.bottom - 1 ||
        tech.top < message.getBoundingClientRect().bottom ||
        tech.bottom > hero.bottom + 1
      )
        collisions.push('First viewport or technology links overlap the featured section')
      for (const link of scope.querySelectorAll('.topics a')) {
        const illustration = link.querySelector('.specimen').getBoundingClientRect()
        for (const element of link.querySelectorAll('p,h3,.topic-count')) {
          const b = element.getBoundingClientRect()
          if (
            Math.min(b.right, illustration.right) - Math.max(b.left, illustration.left) > 1 &&
            Math.min(b.bottom, illustration.bottom) - Math.max(b.top, illustration.top) > 1
          )
            collisions.push(['Category label overlaps sample', element.textContent])
        }
      }
      for (const button of scope.querySelectorAll('.hero-buttons a')) {
        if (!button.querySelector('svg[aria-hidden=true]')) collisions.push('Missing action icon')
      }
    }
    const actions = document.querySelector('.viewer .actions')
    const steps = document.querySelector('.mobile-return .group')
    if (actions && steps && visible(actions) && visible(steps)) {
      const a = actions.getBoundingClientRect(),
        b = steps.getBoundingClientRect()
      if (
        Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) + 1 &&
        Math.min(a.right, b.right) > Math.max(a.left, b.left) + 1
      )
        collisions.push('mobile toolbar')
    }
    for (const outer of scope.querySelectorAll(
      '.mast,.main-nav,.mast-actions,.technologies,.viewer-bar,.hero-buttons,.mobile-return,.list-filters,.actions,.group,.line',
    )) {
      const areas = [...outer.children].filter(visible).map((c) => c.getBoundingClientRect())
      for (const [i, b] of areas.entries())
        for (const a of areas.slice(0, i))
          if (
            Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2
          )
            collisions.push(outer.className)
    }
    return {
      width: doc.clientWidth,
      overflow: doc.scrollWidth - doc.clientWidth,
      small,
      cuts,
      collisions,
    }
  })
  const buttons = await checkButtons(page, tag)
  const record = { tag, buttons, ...info }
  if (info.overflow > 1 || info.collisions.length || info.cuts.length || info.small.length) {
    failures.push({ tag, layout: info })
    console.error(tag, info.overflow, info.collisions, info.cuts.slice(0, 3), info.small.slice(0, 3))
  }
  if (axe) {
    // Cross-origin demos have a restrictive connect-src. Audit the shell here
    // and the complete standalone sources separately in tests/examples.mjs.
    const report = await new AxeBuilder({ page }).options({ iframes: false }).withTags(tags).analyze()
    record.violations = report.violations.map((v) => [
      v.id,
      v.nodes.map((n) => [n.target, n.failureSummary]),
    ])
    if (record.violations.length) {
      failures.push({ tag, axe: record.violations })
      console.error(
        tag,
        record.violations.map(([id, group]) => [id, group.length, group[0][0]]),
      )
    }
  }
  checks.push(record)
}
try {
  for (const [width, height] of dims) {
    const { ctx, page: p, errors } = await context(browser, width, height, { hasTouch: width < 900 })
    p.setDefaultTimeout(10000)
    const audit = width === 390 || width === 1440
    const prefix = width + ':'
    await p.goto('/id')
    await scan(p, prefix + 'home', audit)
    assert.equal(await p.locator('.gallery,iframe').count(), 0)
    assert.equal(await p.locator('.pick').count(), 3)
    if (width <= 600) {
      const [lead, second, third] = await p
        .locator('.pick')
        .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()))
      assert.ok(lead.bottom < second.top && second.top === third.top && second.right < third.left)
      assert.ok(await p.locator('.mast .find').isVisible())
    }
    assert.equal(await p.locator('.hero').evaluate((e) => e.clientWidth), width)
    const navBox = await p.locator('.mast').boundingBox()
    assert.equal(navBox.y, 0)
    assert.equal(navBox.width, width)
    assert.equal(await p.locator('.mast').evaluate((el) => getComputedStyle(el).position), 'sticky')
    const navStyle = () =>
      p.locator('.mast').evaluate((el) => {
        const css = getComputedStyle(el)
        return [css.fontFamily, css.borderRadius, css.padding, css.borderTopWidth]
      })
    const homeStyle = await navStyle()
    await p.click('.more-topics summary')
    await scan(p, prefix + 'categories-expanded', audit)
    assert.ok(await p.evaluate(() => scrollY > 0))
    assert.deepEqual(await p.locator('.mast').boundingBox(), navBox, 'Navigation remains pinned')
    await p.goto('/id/galeri')
    await scan(p, prefix + 'gallery', audit)
    const geometry = await p.evaluate(() =>
      Object.fromEntries(
        ['.sheet', '.mast', '.gallery', '.workspace', '.list-area', '#stage', '.footer'].map((k) => [
          k,
          document.querySelector(k).getBoundingClientRect().width,
        ]),
      ),
    )
    for (const key of ['.sheet', '.footer']) assert.equal(geometry[key], width, key + ' full width')
    const checkNavigation = async () => {
      assert.deepEqual(await p.locator('.mast').boundingBox(), navBox, p.url() + ' shared navigation')
      assert.deepEqual(await navStyle(), homeStyle, p.url() + ' navigation style')
    }
    await checkNavigation()
    const bodyWidth = Math.min(1184, width - 2 * Math.min(60, Math.max(20, width * 0.034)))
    const checkWidth = async (selector) => {
      const box = await p.locator(selector).boundingBox()
      assert.ok(Math.abs(box.width - bodyWidth) < 1, selector + ' width on ' + p.url())
      assert.ok(Math.abs(box.x * 2 + box.width - width) < 1, selector + ' centered on ' + p.url())
    }
    const pageLayout = () =>
      p
        .locator('.gallery, .reference')
        .first()
        .evaluate(async (root) => {
          // Compare the final layout, not two different frames of the page entrance.
          const entrance = root
            .closest('main')
            .getAnimations()
            .find((a) => a.animationName === 'enter-page')
          if (entrance) await entrance.finished
          const heading = getComputedStyle(root.querySelector('h1'))
          const { x, y, width } = root.getBoundingClientRect()
          return {
            x,
            y,
            width,
            font: heading.fontFamily,
            size: heading.fontSize,
            lineHeight: heading.lineHeight,
          }
        })
    const sharedLayout = await pageLayout()
    await checkWidth('.gallery')
    await checkWidth('.workspace')
    assert.equal(geometry['.gallery'], geometry['.workspace'])
    assert.ok(Math.abs(geometry['.list-area'] - bodyWidth) < 1)
    assert.equal(geometry['#stage'], 0)
    assert.equal(await p.locator('iframe').count(), 0)
    assert.equal(
      await p
        .locator('.result-group ul')
        .first()
        .evaluate((ul) => getComputedStyle(ul).gridTemplateColumns.split(' ').length),
      bodyWidth >= 960 ? 3 : bodyWidth >= 272 ? 2 : 1,
    )
    if (width <= 600) {
      const firstRow = await p.locator('#results a.result').evaluateAll((cards) =>
        cards.slice(0, 2).map((card) => {
          const { left, right, top, bottom } = card.getBoundingClientRect()
          const meta = card.querySelector('.result-meta').getBoundingClientRect()
          return { left, right, top, bottom, devices: meta.height, metaBottom: meta.bottom }
        }),
      )
      const [left, right] = firstRow
      assert.ok(left.right < right.left && left.top === right.top && left.bottom === right.bottom)
      assert.ok(left.devices >= 44 && left.metaBottom === right.metaBottom)
    }
    await p.goto('/id/kategori/animasi')
    await scan(p, prefix + 'animation-category', audit)
    await checkNavigation()
    await checkWidth('.gallery')
    await checkWidth('.workspace')
    assert.deepEqual(await pageLayout(), sharedLayout, p.url())
    assert.equal(await p.textContent('#gallery-title'), 'Transisi dan animasi')
    assert.equal(await p.locator('.mast [data-gallery][aria-current=page]').count(), 2)
    assert.equal(
      await p.locator('.mast .categories, .mast [data-category-link], [data-quick]').count(),
      0,
    )
    if (width === 1440 || width === 390)
      assert.ok(
        await p
          .locator('.result')
          .nth(width === 1440 ? 1 : 0)
          .evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight + 1),
        'Featured rows visible',
      )
    await p.goto('/en')
    await scan(p, prefix + 'home-en', width === 320)
    if (await p.isVisible('.mobile-nav summary')) {
      await p.click('.mobile-nav summary')
      await scan(p, prefix + 'menu', audit)
      await p.keyboard.press('Escape')
      assert.equal(
        await p.evaluate(() => document.activeElement.closest('details').className),
        'dropdown mobile-nav',
      )
    } else {
      await p.click('.language summary')
      await scan(p, prefix + 'languages', audit)
      await p.keyboard.press('Escape')
      assert.equal(await p.locator('.language summary:focus').count(), 1)
    }
    await p.goto('/en/gallery')
    await scan(p, prefix + 'gallery-en', width === 320)
    assert.deepEqual(await pageLayout(), sharedLayout, p.url())
    await p.click('#filters')
    await scan(p, prefix + 'filters', audit)
    await p.click('[data-cancel]')
    await p.click('a.result[data-id=a01a]')
    await p.waitForSelector('#viewer:modal #frame iframe')
    await scan(p, prefix + 'card-popup', audit)
    await p.click('#back')
    await p.waitForSelector('a.result:focus')
    await p.goto('/id/contoh/a01a')
    const loaded = await p.locator('#poster').evaluate(async (image) => {
      await image.decode()
      return {
        width: image.naturalWidth,
        url: image.currentSrc,
        counts: performance.getEntriesByType('resource').filter((r) => r.name.includes('/poster'))
          .length,
      }
    })
    assert.equal(loaded.width, width <= 580 ? 390 : 900)
    assert.equal(loaded.url.endsWith('-mobile.webp'), width <= 580)
    assert.equal(loaded.counts, 1)
    await p.waitForSelector('#frame iframe:visible')
    if (width < 900) await checkWidth('#stage')
    await scan(p, prefix + 'detail', audit)
    await checkNavigation()
    await checkWidth('.gallery')
    await p.click('#tab-code')
    await p.waitForSelector('#zip:visible')
    assert.equal(await p.isChecked('#wrap'), width <= 580)
    if (width <= 580)
      assert.equal(await p.locator('pre').evaluate((el) => el.scrollWidth <= el.clientWidth + 1), true)
    await scan(p, prefix + 'code', audit)
    if (width === 390) await p.evaluate(() => window.scrollTo(0, 38))
    await p.click('#tab-usage')
    if (width === 390) {
      const buttons = await p.locator('.viewer-bar .icon-btn').evaluateAll((items) =>
        items
          .filter((el) => el.getClientRects().length)
          .map((el) => {
            const r = el.getBoundingClientRect()
            return (
              r.top >= document.querySelector('.mast').getBoundingClientRect().bottom - 1 &&
              r.height >= 44
            )
          }),
      )
      assert.ok(
        buttons.length >= 3 && buttons.every(Boolean),
        'Keep all mobile actions below the masthead after changing tabs',
      )
    }
    await scan(p, prefix + 'usage', audit)
    await p.click('#expand')
    await scan(p, prefix + 'expand', audit)
    await p.keyboard.press('Escape')
    await p.goto('/en/examples/q08a')
    await scan(p, prefix + 'long-name')
    await p.goto('/id/galeri')
    // A click retried during an entrance can make Playwright scroll the button into view.
    assert.deepEqual(await pageLayout(), sharedLayout, p.url())
    await p.click('[data-format=text]')
    await p.waitForSelector('a.reading-card')
    await scan(p, prefix + 'text-guides', audit)
    await checkNavigation()
    await checkWidth('.gallery')
    assert.deepEqual(await pageLayout(), sharedLayout, p.url())
    await p.fill('#search', 'A11')
    await p.click('a.reading-card[data-id=A11]')
    await p.waitForSelector('#viewer.reading:modal #usage:visible')
    await scan(p, prefix + 'term-details', audit)
    await p.goto(proEnabled ? '/en/pro' : '/en/support')
    await scan(p, prefix + (proEnabled ? 'pro' : 'donate'), audit)
    await p.goto('/id/tentang')
    await scan(p, prefix + 'about', audit)
    await p.goto('/id/akun')
    await p.waitForSelector('#login:visible,#offline:visible')
    await scan(p, prefix + 'account', audit)
    for (const path of [
      '/id/masuk',
      '/en/register',
      '/id/verifikasi',
      '/id/faq',
      '/en/contact',
      '/id/docs',
      '/en/docs',
      '/id/privasi',
      '/en/terms',
      '/id/lisensi',
      proEnabled ? '/en/help/subscription' : '/id/dukung',
      '/id/missing',
    ]) {
      const res = await p.goto(path)
      assert.equal(res.status(), path.endsWith('missing') ? 404 : 200)
      if (path.includes('/masuk') || path.includes('/register'))
        await p.waitForSelector('#access:visible,#access-error:visible')
      if (path === '/id/faq') {
        const question = p.locator('summary').filter({ hasText: 'mencari efek' })
        await question.click()
        // The gallery link is partially clipped during the accordion's height transition.
        await p.locator('.question[open]:not([data-folding])').filter({ has: question }).waitFor()
      }
      await scan(p, prefix + path, audit)
      if (path.endsWith('/docs')) {
        await checkNavigation()
        await checkWidth('.reference')
        assert.deepEqual(await pageLayout(), sharedLayout, p.url())
      }
    }
    if (width === 899 || width === 900) {
      for (const path of ['/id/docs', '/en/docs']) {
        await p.goto(path)
        await p.evaluate(() => (document.documentElement.style.fontSize = '200%'))
        await scan(p, prefix + '2x' + path)
        assert.ok(await p.isVisible('.compact-toc summary'))
        assert.ok(await p.locator('.reference').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
        const descriptions = p.locator('.guide-rows dd')
        assert.ok((await descriptions.count()) > 0)
        assert.ok(
          await descriptions.evaluateAll((items) =>
            items.every((el) => el.clientWidth >= el.parentElement.clientWidth - 1),
          ),
        )
      }
    }
    if (width === 320 || width === 768 || width === 1024 || width === 1440) {
      for (const path of [
        '/id',
        '/en',
        '/en/gallery',
        '/en/categories/gestures',
        '/id/docs',
        '/en/docs',
        '/en/examples/q08a?tab=usage',
        '/id/contoh/a01a?tab=code',
        '/en/gallery#T70',
        proEnabled ? '/id/pro' : '/id/dukung',
        '/id/akun',
        '/en/about',
        '/id/masuk',
        '/en/register',
        '/id/faq',
        '/en/contact',
        '/id/privasi',
      ]) {
        await p.goto(path)
        if (path.includes('code')) await p.waitForSelector('#zip:visible')
        if (path.includes('#T70')) await p.waitForSelector('#viewer.reading:modal #usage:visible')
        await p.evaluate(() => (document.documentElement.style.fontSize = '200%'))
        if (path === '/id/pro' && width <= 1024) {
          const positions = await p
            .locator('.offer')
            .evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect().left))
          assert.equal(positions.length, 3)
          assert.equal(new Set(positions).size, 1, 'Stack the Pro cards at 200% text size on tablets')
        }
        await scan(p, prefix + '2x' + path)
        if (path === '/en/gallery') {
          if (width === 320) {
            assert.equal(
              await p
                .locator('.result-group ul')
                .first()
                .evaluate((ul) => getComputedStyle(ul).gridTemplateColumns.split(' ').length),
              1,
              'Enlarged captions need the full phone width',
            )
          }
          await p.click('#features')
          await p.waitForSelector('#filter-dialog[open]')
          const split = await p
            .locator('.filter-choice:visible small')
            .evaluateAll((nums) =>
              nums
                .filter((el) => el.clientHeight > parseFloat(getComputedStyle(el).lineHeight) + 1)
                .map((el) => el.textContent),
            )
          assert.deepEqual(split, [], 'Topic counts must stay on one line at 200%')
          await scan(p, prefix + '2x/topics')
          await p.keyboard.press('Escape')
        }
      }
    }
    assert.deepEqual(errors, [])
    await ctx.close()
    console.log('Inspected', width, height)
  }
} finally {
  await browser.close()
  mkdirSync('test-results', { recursive: true })
  const engine = browser.browserType().name()
  writeFileSync(
    `test-results/responsive${engine === 'chromium' ? '' : '-' + engine}.json`,
    JSON.stringify({ checks, failures }, null, 2),
  )
}
console.log(
  'Layouts',
  checks.length,
  'axe scans',
  checks.filter((c) => c.violations).length,
  'issues',
  failures.length,
)
assert.equal(failures.length, 0)
