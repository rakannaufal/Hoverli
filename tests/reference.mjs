import { context, launch, site } from './browser.mjs'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { routes, engines } from '../src/lib/shared.ts'
import { AxeBuilder } from '@axe-core/playwright'
const browser = await launch()
const checks = []
const catalog = JSON.parse(readFileSync('.generated/examples.json', 'utf8'))
const pass = (label) => {
  checks.push(label)
  console.log(label)
}
const statuses = []
try {
  for (const lang of ['id', 'en']) {
    const other = lang === 'id' ? 'en' : 'id'
    const u = routes(lang),
      alt = routes(other),
      phone = lang === 'en'
    const {
      page: p,
      ctx,
      errors,
    } = await context(browser, phone ? 390 : 1440, phone ? 844 : 900, { hasTouch: phone })
    ctx.setDefaultTimeout(10500)
    const hits = []
    p.on('request', (r) => hits.push(r.url()))
    await p.addInitScript(() =>
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: async (text) => {
            if (!window.approved) throw Error('No clipboard')
            window.copyText = text
          },
        },
      }),
    )
    async function snippets() {
      const samples = p.locator('figure.sample')
      assert.equal(await samples.count(), 2)
      for (const block of await samples.all()) {
        const text = await block.locator('code').textContent()
        assert.ok(text.length > 5)
        await p.evaluate(() => {
          window.approved = false
        })
        await block.locator('button').press('Enter')
        await p.waitForFunction(() => !!window.getSelection()?.toString())
        assert.equal(await p.evaluate(() => window.getSelection().toString()), text)
        assert.ok(await block.locator('.copy-status').textContent())
        await p.evaluate(() => {
          window.getSelection().removeAllRanges()
          window.approved = true
          window.copyText = ''
        })
        await block.locator('button').click()
        await p.waitForFunction(() => window.copyText?.length)
        assert.equal(await p.evaluate(() => window.copyText), text)
      }
      await p.evaluate(() => {
        window.approved = false
      })
    }
    const menu = async (href) => {
      if (phone) await p.click('.mobile-nav summary')
      await p.click((phone ? '.mobile-nav' : '.main-nav') + ' a[href="' + href + '"]')
      await p.waitForURL('**' + href)
    }
    const links = async (section) => {
      const control = phone ? '.compact-toc' : '.toc'
      const ids = await p.locator('article h2').evaluateAll((elements) => elements.map((e) => e.id))
      assert.ok(ids.length >= 5)
      for (const id of ids) {
        if (phone) await p.locator('.compact-toc summary').press('Enter')
        await p.locator(control + ' a[href="#' + id + '"]').press('Enter')
        await p.waitForURL('**' + section + '#' + id)
        await p.waitForFunction(
          (id) => document.getElementById(id).getBoundingClientRect().top < innerHeight,
          id,
        )
        assert.equal(await p.evaluate(() => document.activeElement.id), id)
        if (phone) assert.equal(await p.locator('.compact-toc').evaluate((e) => e.open), false)
        await p.waitForFunction(
          (expected) => document.querySelector('[data-lang]').href === expected,
          site + (section === u.api ? alt.api : alt.docs) + '#' + id,
        )
      }
    }
    // Observe in the page. A slow browser can finish the entrance before the first test round trip.
    await p.addInitScript(() => {
      window.entrances = 0
      document.addEventListener('animationstart', (event) => {
        if (!event.target.matches('.canopy .weave')) return
        window.entrances++
        const image = document.querySelector('.float img')
        const snapshot = () => [
          image.parentElement.getBoundingClientRect().y,
          getComputedStyle(image).transform,
        ]
        const initial = snapshot()
        const durations = event.target.parentElement
          .getAnimations({ subtree: true })
          .filter((animation) => animation instanceof CSSAnimation)
          .map((animation) => animation.effect.getComputedTiming().endTime)
        function sample() {
          const current = snapshot()
          if (current[1] !== initial[1] && current[1] !== 'none') {
            window.entrance = { initial, current, durations }
          } else if (image.getAnimations().length) requestAnimationFrame(sample)
        }
        requestAnimationFrame(sample)
      })
    })
    await p.goto(u.root)
    assert.equal(await p.locator('.gallery,iframe,.search-bar').count(), 0)
    assert.equal(await p.locator('.hero').count(), 1)
    assert.equal(await p.locator('.picks .pick').count(), 3)
    assert.ok(!hits.some((url) => url.includes(':4322') || /\/api\/|\/library\/index-/.test(url)))
    const hero = await p.locator('.hero').boundingBox()
    assert.equal(hero.x, 0)
    assert.equal(hero.width, phone ? 390 : 1440)
    await p.waitForFunction(() => window.entrance)
    assert.equal(await p.locator('.try-more li a:visible').count(), 6)
    assert.equal(await p.locator('.float:visible').count(), phone ? 4 : 6)
    assert.equal(await p.locator('.float img').count(), 6)
    assert.ok(
      await p.locator('.float img').evaluateAll(async (images) => {
        await Promise.all(images.map((image) => image.decode()))
        return images.every((i) => i.naturalWidth === 1248 && i.naturalHeight === 208)
      }),
    )
    assert.equal(hits.filter((url) => url.endsWith('/art/controls.webp')).length, 1)
    assert.equal(hits.filter((url) => url.endsWith('.woff2')).length, 1)
    assert.ok(!hits.some((url) => url.includes('/art/sea-')))
    const scene = p.locator('.canopy')
    const animations = () =>
      scene.evaluate((node) =>
        node
          .getAnimations({ subtree: true })
          .filter((a) => a instanceof CSSAnimation)
          .map((a) => a.effect.getComputedTiming().endTime),
      )
    const { initial, current, durations } = await p.evaluate(() => window.entrance)
    assert.equal(current[0], initial[0])
    assert.notEqual(current[1], initial[1])
    assert.equal(durations.length, phone ? 6 : 8)
    assert.ok(durations.every((ms) => ms > 0 && ms <= 5000))
    assert.equal(await scene.locator('button, details, .count, [href="#categories"]').count(), 0)
    const actions = scene.locator('.hero-buttons a')
    assert.deepEqual(await actions.evaluateAll((links) => links.map((a) => a.pathname + a.hash)), [
      u.gallery + '#search',
      u.gallery,
    ])
    for (const action of await actions.all()) {
      assert.equal(await action.locator('svg[aria-hidden=true][data-icon]').count(), 1)
      assert.ok(await action.evaluate((a) => parseFloat(getComputedStyle(a).borderWidth) >= 1))
    }
    const firstFloat = p.locator('.float').first()
    const capture = () =>
      firstFloat.evaluate((a) => [
        a.getBoundingClientRect().y,
        getComputedStyle(a.querySelector('img')).transform,
      ])
    async function settled(expectedStarts = 1) {
      await p.waitForSelector('.canopy:not([data-running])')
      await p.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      )
      assert.equal(await p.evaluate(() => window.entrances), expectedStarts)
      assert.deepEqual(await animations(), [])
      assert.equal((await capture())[1], 'none')
    }
    // Let the entrance finish naturally. Scrolling back must not restart it.
    await settled()
    assert.equal((await capture())[0], initial[0])
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight))
    await p.evaluate(() => scrollTo(0, 0))
    await settled()
    await p.reload({ waitUntil: 'domcontentloaded' })
    await p.waitForFunction(() => window.entrance && document.querySelector('.canopy[data-running]'))
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight))
    await settled()
    await p.waitForSelector('.technologies[data-auto]:not([data-running])')
    await p.evaluate(() => scrollTo(0, 0))
    await p.waitForSelector('.technologies[data-running]')
    await settled()
    await p.reload({ waitUntil: 'domcontentloaded' })
    await p.waitForFunction(() => window.entrance && document.querySelector('.canopy[data-running]'))
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await settled()
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await settled()
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.reload()
    await settled(0)
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await settled(0)
    const artAudit = await new AxeBuilder({ page: p })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    assert.deepEqual(
      artAudit.violations.map((v) => [v.id, v.nodes[0]?.target]),
      [],
    )
    await p.locator('#categories').scrollIntoViewIfNeeded()
    assert.ok(await p.locator('#categories').isVisible())
    await p.locator('.more-topics summary').press('Enter')
    const topics = await p
      .locator('.directory li a:visible')
      .evaluateAll((links) => links.map((a) => a.href))
    assert.equal(new Set(topics).size, 20)
    const homeCode = await p.textContent('.code-band pre code')
    assert.match(homeCode, /position: sticky/)
    await p.locator('.code-band button').press('Enter')
    await p.waitForFunction(() => !!window.getSelection()?.toString())
    assert.equal(await p.evaluate(() => window.getSelection().toString()), homeCode)
    await p.evaluate(() => {
      window.approved = true
    })
    await p.locator('.code-band button').click()
    await p.waitForFunction(() => window.copyText?.length)
    assert.equal(await p.evaluate(() => window.copyText), homeCode)
    await p.click('.topics a[href="' + u.category('T') + '"]')
    await p.waitForURL('**' + u.category('T'))
    await p.goto(u.root)
    for (const anchor of await p.locator('.float:visible,.try-more a:visible').all()) {
      const href = await anchor.getAttribute('href')
      const title = anchor.locator('span[lang=en],strong')
      const name = await title.textContent()
      if (phone) await anchor.tap()
      else {
        await anchor.focus()
        assert.ok(await title.isVisible())
        await anchor.press('Enter')
      }
      await p.waitForURL('**' + href)
      await p.waitForSelector('#pattern-name')
      assert.equal((await p.textContent('#pattern-name')).trim(), name)
      await p.goBack()
      await p.waitForSelector('.hero')
    }
    assert.equal(await p.locator('.technologies a,.technologies button').count(), 0)
    // Code remains directly accessible through gallery URLs after removing the five shortcuts.
    for (const [id, key] of [
      ['a01a', 'css'],
      ['b01a', 'js'],
      ['a05a', 'gsap'],
      ['b118a', 'motion'],
      ['b09a', 'animejs'],
    ]) {
      const target = new URL(u.detail(id, 'code', key), site)
      const engine = target.searchParams.get('impl')
      assert.ok(engine)
      await p.goto(target.href)
      await p.waitForSelector('#zip:visible')
      // Gallery URLs remove the default engine after initializing the actual selector.
      await p.waitForURL(
        (url) => url.pathname === target.pathname && url.searchParams.get('tab') === 'code',
      )
      assert.equal(await p.locator('iframe').count(), 0)
      assert.equal(await p.inputValue('#implementation'), engine)
      const canonical = new URL(p.url())
      assert.equal(canonical.searchParams.get('impl'), null)
      const res = await p.locator('#zip').getAttribute('href')
      assert.ok(res.endsWith('.zip'))
      await p.goBack()
      await p.waitForSelector('.hero')
    }
    pass(
      lang +
        ' hero artwork, fixed targets, one-shot motion, visibility, motion preference, categories, CSS copy, technology strip and code URLs',
    )
    for (const id of ['a01a', 'b09a', 'b01a']) {
      await p.click('.pick[href="' + u.detail(id) + '"]')
      await p.waitForURL('**' + u.detail(id))
      await p.waitForSelector('iframe:visible')
      await p.goBack()
      await p.waitForSelector('.hero')
    }
    await p.click('main a[href="' + u.docs + '"]')
    await p.waitForURL('**' + u.docs)
    assert.match(await p.textContent('pre code'), /position: sticky/)
    assert.equal(await p.textContent('pre code'), homeCode)
    await snippets()
    await links(u.docs)
    await p.click('.language summary')
    await p.click('[data-lang]')
    await p.waitForURL('**' + alt.docs + '#share')
    assert.equal(await p.getAttribute('html', 'lang'), other)
    await p.goto(u.root + '#' + (phone ? 'gallery' : 'galeri'))
    await p.waitForURL('**' + u.gallery)
    await p.goto(u.root + '#search')
    await p.waitForFunction(() => document.activeElement.id === 'search')
    assert.equal(new URL(p.url()).pathname, u.gallery)
    await p.click('.mast .brand')
    await menu(u.docs)
    await p.click('article .group a[href="' + u.detail('a01a', 'code', 'gsap') + '"]')
    await p.waitForSelector('#zip:visible')
    assert.equal(await p.inputValue('#implementation'), 'gsap')
    pass(
      lang +
        ' landing, three featured demos, legacy anchors, navigation, translated documentation and live source',
    )
    await menu(u.api)
    await snippets()
    await links(u.api)
    await p.goto(u.api)
    const get = async (status = 200) => {
      const waiting = p.waitForResponse((r) => r.url().includes('/api/v1/'))
      await p.click('#request-send')
      const r = await waiting
      assert.equal(r.status(), status)
      assert.equal(r.request().method(), 'GET')
      assert.equal(new URL(r.url()).origin, site)
      await p.waitForSelector('#response-json:visible')
      await p.waitForFunction(() => !document.querySelector('#request-send').disabled)
      const body = await r.json()
      assert.deepEqual(JSON.parse(await p.textContent('#response-json')), body)
      assert.ok((await p.textContent('#request-status')).includes('HTTP ' + status))
      return body
    }
    const first = await get()
    assert.equal(first.lang, lang)
    assert.equal(first.items.length, 2)
    const gsap = catalog.filter(
      ({ detail }) =>
        detail.locale === lang && detail.implementations.some((impl) => impl.engine === 'gsap'),
    )
    assert.equal(first.total, gsap.length)
    assert.deepEqual(
      first.items.map((item) => item.id),
      gsap.slice(0, 2).map((item) => item.exampleId),
    )
    assert.ok(first.items.every((item) => item.engines.includes('gsap')))
    await p.click('#copy-url')
    await p.waitForSelector('#url-fallback:visible')
    assert.equal(await p.locator('#copy-url [data-icon=check]').count(), 0)
    assert.equal(await p.inputValue('#url-fallback'), site + (await p.textContent('#request-url')))
    await p.evaluate(() => {
      window.approved = true
    })
    await p.click('#copy-url')
    assert.equal(await p.isVisible('#url-fallback'), false)
    assert.ok(await p.isVisible('#copy-url [data-icon=check]'))
    assert.ok((await p.textContent('#request-code')).includes(await p.evaluate(() => window.copyText)))

    await p.selectOption('select[name=lang]', other)
    assert.equal(await p.locator('#copy-url [data-icon=check]').count(), 0)
    await p.selectOption('select[name=category]', 'A')
    await p.fill('[name=q]', 'pinned')
    await p.fill('[name=limit]', '1')
    const filtered = await get()
    assert.equal(filtered.lang, other)
    assert.equal(filtered.items[0].id, 'a01a')
    await p.fill('[name=page]', '01')
    await p.fill('[name=limit]', '02')
    assert.equal((await get()).limit, 2)
    assert.ok((await p.textContent('#request-code')).includes('limit=2'))
    await p.fill('[name=page]', '777')
    assert.deepEqual((await get()).items, [])
    await p.fill('[name=limit]', '51')
    assert.ok(await p.isDisabled('figure.sample:has(#request-code) button'))
    assert.ok(await p.isDisabled('#copy-url'))
    await p.click('#request-send')
    assert.equal(await p.locator('[name=limit]').evaluate((input) => input.validity.rangeOverflow), true)
    assert.equal(await p.isVisible('#response-json'), false)
    await p.selectOption('#resource', 'categories')
    assert.equal(await p.textContent('#request-url'), '/api/v1/categories?lang=' + other)
    assert.equal((await get()).items.length, 20)
    const copyRequest = 'figure.sample:has(#request-code) button'
    assert.ok(await p.isEnabled(copyRequest))
    await p.click(copyRequest)
    const source = await p.textContent('#request-code')
    assert.equal(await p.evaluate(() => window.copyText), source)
    assert.ok(source.includes('/api/v1/categories?lang=' + other))
    await p.selectOption('#resource', 'detail')
    assert.equal(await p.textContent('#request-url'), '/api/v1/examples/a01a?lang=' + other)
    assert.equal((await get()).id, 'a01a')
    await p.fill('[name=id]', 'a90z')
    assert.deepEqual(await get(404), { error: 'not_found' })
    await p.fill('[name=id]', 'b01a')
    await p.route('**/api/v1/examples/b01a?*', (route) => route.abort('failed'), { times: 1 })
    await p.click('#request-send')
    await p.waitForSelector('#request-status[data-failed]')
    assert.equal(await p.isVisible('#response-json'), false)
    assert.equal(await p.inputValue('[name=id]'), 'b01a')
    assert.equal((await get()).id, 'b01a')
    await p.route(
      '**/api/v1/examples/b01a?*',
      (route) => route.fulfill({ status: 429, json: { error: 'rate_limit' } }),
      { times: 1 },
    )
    await get(429)
    let release, seen
    const wait = new Promise((resolve) => {
      release = resolve
    })
    const start = new Promise((resolve) => {
      seen = resolve
    })
    await p.route(
      '**/api/v1/examples/b01a?*',
      async (route) => {
        seen()
        await wait
        await route.fulfill({ json: { name: 'Stale' } }).catch(() => {})
      },
      { times: 1 },
    )
    await p.click('#request-send')
    await start
    assert.equal(await p.isDisabled('#request-send'), true)
    await p.selectOption('#resource', 'categories')
    release()
    assert.equal((await get()).total, 20)
    assert.ok(!(await p.textContent('#response-json')).includes('Stale'))
    const result = await new AxeBuilder({ page: p })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    assert.deepEqual(
      result.violations.map((v) => v.id),
      [],
    )
    assert.deepEqual(errors, [])
    pass(
      lang +
        ' example, category, detail, pagination, empty, validation, 404, 429, clipboard fallback, retry, stale response and axe',
    )
    await ctx.close()
  }
  const saver = await context(browser, 390, 844)
  await saver.page.addInitScript(() =>
    Object.defineProperty(navigator, 'connection', {
      value: Object.assign(new EventTarget(), { saveData: !location.search }),
    }),
  )
  await saver.page.goto('/id')
  const verifySaver = async () => {
    await saver.page.waitForSelector('.canopy:not([data-running])')
    if (await saver.page.evaluate(() => navigator.connection.saveData)) {
      await saver.page.waitForSelector('.technologies:not([data-auto])')
      assert.equal(await saver.page.locator('.technologies ul').count(), 1)
      await saver.page.mouse.move(100, 185)
      await saver.page.mouse.move(246, 312, { steps: 3 })
      assert.equal(await saver.page.locator('.pen path').getAttribute('d'), null)
      await saver.page.waitForSelector('.topics[data-still]')
      await saver.page.hover('.topics a')
      assert.equal(
        await saver.page
          .locator('.topics')
          .evaluate(
            (el) => el.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation).length,
          ),
        0,
      )
      await saver.page.evaluate(() => scrollTo(0, 0))
    }
    assert.equal(
      await saver.page
        .locator('.canopy')
        .evaluate(
          (el) => el.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation).length,
        ),
      0,
    )
  }
  await verifySaver()
  await saver.page.goto('/id?motion=allowed')
  await saver.page.waitForSelector('.canopy[data-running]')
  for (const enabled of [true, false]) {
    await saver.page.evaluate((value) => {
      navigator.connection.saveData = value
      navigator.connection.dispatchEvent(new Event('change'))
    }, enabled)
    await verifySaver()
  }
  assert.deepEqual(saver.errors, [])
  await saver.ctx.close()
  pass('Data saver keeps the hero stationary')
  const nojs = await context(browser, 390, 844, { javaScriptEnabled: false })
  await nojs.page.goto('/id')
  const strip = nojs.page.locator('.technologies')
  assert.equal(await strip.locator('a,button').count(), 0)
  assert.equal(await strip.locator('li').count(), Object.keys(engines).length)
  assert.ok(
    await strip.evaluate((el) => {
      el.scrollLeft = el.scrollWidth
      return el.scrollLeft > 0 && !el.getAnimations({ subtree: true }).length
    }),
  )
  await nojs.page.locator('.more-topics summary').press('Enter')
  assert.equal(await nojs.page.locator('.directory li a:visible').count(), 20)
  await nojs.page.locator('.more-topics summary').press('Enter')
  assert.equal(await nojs.page.locator('.hero button, .hero .count').count(), 0)
  assert.equal(await nojs.page.locator('.canopy[data-running]').count(), 0)
  assert.equal(await nojs.page.locator('.code-band button:visible').count(), 0)
  await nojs.page.click('main a[href="/id/docs"]')
  await nojs.page.click('.cross-links a[href="/id/api"]')
  assert.equal(await nojs.page.isVisible('#request-send'), false)
  assert.equal(await nojs.page.locator('figure.sample button:visible').count(), 0)
  assert.ok((await nojs.page.textContent('#request-code')).includes('/api/v1/examples'))
  assert.equal(await nojs.page.locator('.endpoints a').count(), 3)
  const resources = await nojs.page
    .locator('.endpoints a')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  for (const path of resources) assert.equal((await nojs.page.request.get(path)).status(), 200)
  await nojs.ctx.close()
  pass('No-JS landing, documentation and three direct JSON links')
  for (const [endpoint, expected, method = 'GET'] of [
    ['examples?lang=en&limit=2', 200],
    ['categories', 200],
    ['examples/b01a', 200],
    ['examples', 200, 'HEAD'],
    ['examples', 405, 'POST'],
    ['categories', 405, 'DELETE'],
    ['examples?lang=de', 400],
    ['examples?lang=en&lang=id', 400],
    ['examples?limit=1000', 400],
    ['examples?engine=bad', 400],
    ['examples?owner=0', 400],
    ['categories?limit=1', 400],
    ['examples/b01a?engine=js', 400],
    ['examples/a90z', 404],
    ['billing', 404],
    ['auth/status', 404],
  ]) {
    const res = await fetch(new URL('/api/v1/' + endpoint, site), {
      method,
      headers: { Origin: expected === 405 ? site : 'https://example.test', Cookie: 'guide_active=1' },
    })
    assert.equal(res.status, expected, endpoint)
    assert.equal(res.headers.get('access-control-allow-origin'), '*')
    assert.ok(!res.headers.has('access-control-allow-credentials') && !res.headers.has('set-cookie'))
    assert.match(res.headers.get('cache-control'), expected === 200 ? /public, max-age=60/ : /no-store/)
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff')
    if (method === 'HEAD') assert.equal(await res.text(), '')
    else {
      const content = await res.json()
      assert.doesNotMatch(
        JSON.stringify(content),
        /"(owner|email|token|board|amount|session|customer)"\s*:/i,
      )
    }
    statuses.push({ method, endpoint, expected })
  }
  for (const method of ['POST', 'DELETE']) {
    const blocked = await fetch(site + '/api/v1/examples', {
      method,
      headers: { Origin: 'https://example.test' },
    })
    assert.equal(blocked.status, 403)
    assert.equal(blocked.headers.get('access-control-allow-origin'), null)
    statuses.push({ method, endpoint: 'cross-site form', expected: 403 })
  }
  const privateStatus = await fetch(site + '/api/auth/status')
  assert.equal(privateStatus.headers.get('access-control-allow-origin'), null)
  assert.match(privateStatus.headers.get('cache-control'), /no-store/)
  pass('Public HTTP methods, cache, CORS, invalid parameters and private boundary')
} finally {
  mkdirSync('test-results', { recursive: true })
  const engine = browser.browserType().name()
  writeFileSync(
    `test-results/reference${engine === 'chromium' ? '' : '-' + engine}.json`,
    JSON.stringify({ browser: browser.version(), checks, statuses }, null, 2) + '\n',
  )
  await browser.close()
}
