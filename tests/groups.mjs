import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { centerResult, context, launch } from './browser.mjs'

import { PAGE_SIZE } from '../src/lib/shared.ts'
import { topics } from '../examples/topics.mjs'
import { features } from '../examples/studies/index.mjs'
const config = JSON.parse(readFileSync('.generated/config.json'))
import { unpackIndex } from '../src/lib/search-index.mjs'
import { readIndex } from '../scripts/read-index.mjs'
const rows = unpackIndex(readIndex(config.indexFiles.id), 'id')
const cards = rows
const browser = await launch()
const checks = []
const ids = (rows) => rows.map((row) => row.id).sort()
const button = (row) => row.component === 'button'
const gsap = (row) => row.engines.includes('gsap')
const scroll = (row) => row.trigger === 'scroll'

async function run(lang, width) {
  const touch = width < 900
  const { page, ctx, errors } = await context(browser, width, touch ? 844 : 900, { hasTouch: touch })
  page.setDefaultTimeout(10000)
  const gallery = lang === 'id' ? '/id/galeri' : '/en/gallery'
  const click = (selector) => (touch ? page.tap(selector) : page.click(selector))
  const toggle = async (name, value) => {
    await click('#filters')
    await click(`#filter-form input[name="${name}"][value="${value}"]`)
    await click('#apply')
  }
  const resultIds = () => page.locator('a.result').evaluateAll((items) => items.map((a) => a.dataset.id))
  const verify = async (action, wanted) => {
    await page.waitForFunction(
      ([n, size]) =>
        parseInt(document.querySelector('#total').textContent, 10) === n &&
        document.querySelectorAll('#results a.result').length === Math.min(n, size),
      [wanted.length, PAGE_SIZE],
    )
    const shown = await resultIds()
    const totalPages = Math.ceil(wanted.length / PAGE_SIZE)
    for (let n = 2; n <= totalPages; n++) {
      await click('#pages [data-page="' + n + '"]')
      await page.waitForSelector('#pages [aria-current][data-page="' + n + '"]')
      const batch = await resultIds()
      assert.equal(batch.length, Math.min(PAGE_SIZE, wanted.length - (n - 1) * PAGE_SIZE))
      shown.push(...batch)
    }
    if (totalPages > 1) {
      await click('#pages [data-page="1"]')
      await page.waitForSelector('#pages [aria-current][data-page="1"]')
    }
    assert.deepEqual(shown.sort(), ids(wanted), action)
    assert.equal(new Set(shown).size, shown.length)
    if (touch) assert.equal(await page.locator('iframe').count(), 0)
    checks.push({ lang, width, action, results: shown })
  }
  const clear = async () => {
    await click('#filters')
    await click('#reset')
    await click('#apply')
    await page.waitForSelector('#chips button', { state: 'detached' })
  }
  try {
    await page.goto(gallery)
    const ordered = cards.toSorted((a, b) => a.letter.localeCompare(b.letter))
    const expected = ordered.slice(0, 40).map((r) => r.id)
    assert.deepEqual(await resultIds(), expected)
    assert.equal(await page.locator('.group-title').count(), new Set(expected.map((id) => id[0])).size)
    assert.match(
      await page.locator('.group-title').first().innerText(),
      lang === 'id' ? /Gulir dan posisi/ : /Scrolling and positioning/,
    )
    assert.match(await page.locator('[data-id=a01a] .result-tech').textContent(), /CSS.*GSAP/)
    assert.equal(await page.locator('.quick-filters, [data-quick]').count(), 0)
    await click('[data-format=demo]')
    await page.waitForSelector('[data-format=demo][aria-pressed=true]')
    await click('#features')
    await click('[name=feature][value=web]')
    await click('#apply')
    await verify('all web features across pages', features)
    await clear()
    await toggle('trigger', 'scroll')
    await verify('scroll across categories', rows.filter(scroll))
    await toggle('engines', 'gsap')
    const pinned = rows.filter((r) => gsap(r) && scroll(r))
    await verify('scroll + GSAP', pinned)
    assert.equal(await page.locator('#viewer[open],iframe').count(), 0)
    assert.equal(await page.textContent('[data-id=a01a] .result-tech'), '· GSAP')
    assert.match(await page.getAttribute('[data-id=a01a]', 'href'), /impl=gsap/)
    assert.equal(await page.locator('.group-title').count(), new Set(pinned.map((r) => r.letter)).size)
    await page.selectOption('#sort', 'technology')
    assert.equal(await page.locator('.group-title').count(), 1)
    assert.match(await page.textContent('.group-title'), /GSAP/)
    await click('a.result[data-id=a01a]')
    await page.waitForFunction(() => document.querySelector('#implementation').value === 'gsap')
    await click('#tab-code')
    await page.waitForSelector('#zip:visible')
    assert.match(await page.textContent('#requirements'), /GSAP/)
    assert.match(await page.textContent('#source'), /gsap\.min\.js/)
    assert.equal(await page.locator('iframe').count(), 0)
    if (touch) await click('#back')
    else await page.goBack()
    await page.waitForFunction(() => document.activeElement.dataset.id === 'a01a')
    await verify('back to grouped results', pinned)
    assert.equal(await page.inputValue('#sort'), 'technology')
    await toggle('component', 'button')
    await page.waitForSelector('#empty:visible')
    await verify('incompatible facets', [])
    assert.equal(await page.locator('iframe').count(), 0)
    await toggle('trigger', 'scroll')
    await verify(
      'button + GSAP',
      rows.filter((r) => button(r) && gsap(r)),
    )
    await toggle('engines', 'js')
    await verify(
      'either implementation without duplicates',
      rows.filter((r) => button(r) && (gsap(r) || r.engines.includes('js'))),
    )
    await toggle('engines', 'gsap')
    const jsButtons = rows.filter((r) => button(r) && r.engines.includes('js'))
    await verify('button + JavaScript', jsButtons)
    await page.selectOption('#sort', 'component')
    assert.equal((await resultIds())[0], 'c01a')
    assert.match(await page.textContent('.group-title'), lang === 'id' ? /Tombol/ : /Button/)
    await click('#filters')
    assert.ok(await page.locator('[data-group=component]').isVisible())
    assert.ok(await page.isChecked('[name=component][value=button]'))
    assert.equal(
      await page.textContent('label:has([name=component][value=button]) small'),
      String(jsButtons.length),
    )
    await page.uncheck('[name=component][value=button]')
    assert.match(
      await page.textContent('#apply'),
      new RegExp(String(rows.filter((r) => r.engines.includes('js')).length)),
    )
    await page.keyboard.press('Escape')
    await page.waitForSelector('#filter-dialog', { state: 'hidden' })
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.id), 'filters')
    await verify('cancel only component edits', jsButtons)
    await click('.language summary')
    await click('[data-lang]')
    await page.waitForFunction(
      (prev) =>
        document.documentElement.lang !== prev &&
        document.querySelector('#sort')?.value === 'component' &&
        document.querySelectorAll('#chips button').length === 2,
      lang,
    )
    await verify('translated filters', jsButtons)
    assert.match(await page.textContent('.group-title'), lang === 'en' ? /Tombol/ : /Button/)
    await clear()
    await page.selectOption('#sort', 'rank')
    for (const query of ['Timeline', 'Linimasa']) {
      await page.fill('#search', query)
      await page.waitForFunction(
        () => document.querySelector('#results a.result')?.dataset.id === 'l08a',
      )
    }
    await page.fill('#search', 'gsap button')
    await verify(
      'bilingual button search',
      rows.filter((r) => button(r) && gsap(r)),
    )
    await page.fill('#search', '')
    assert.deepEqual(await resultIds(), expected)
    await click('#filters')
    await page.check('[name=letter][value=C]')
    await click('#apply')
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.id), 'filters')
    await click('#filters')
    await page.check('[name=component][value=button]')
    await click('#apply')
    await click('#animations')
    await page.check('[name=engines][value=gsap]')
    await click('#apply')
    if (!touch) assert.equal(await page.evaluate(() => document.activeElement.id), 'animations')
    await verify(
      'three focused filters',
      rows.filter((r) => button(r) && gsap(r) && r.letter === 'C'),
    )
    await click('#chips button')
    assert.equal(await page.locator('#chips button').count(), 2)
    await clear()
    await click('#filters')
    await page.check('[name=topic][value=loading]')
    await click('#apply')
    await verify(
      'loading across subjects',
      rows.filter((r) => r.topic === 'loading'),
    )
    await click('#filters')
    await page.check('[name=component][value=button]')
    await click('#apply')
    await verify(
      'loading on a button',
      rows.filter((r) => r.topic === 'loading' && button(r)),
    )
    await clear()
    await page.selectOption('#sort', 'za')
    const names = await page.locator('a.result strong').allTextContents()
    assert.deepEqual(
      names,
      [...names].sort((a, b) => b.localeCompare(a)),
    )
    assert.equal(await page.locator('.group-title').count(), 0)
    await page.selectOption('#sort', 'component')
    await page.fill('#search', 'JavaScript')
    await page.waitForFunction(
      () => history.state?.query === 'JavaScript' && history.state.sort === 'component',
    )
    const row = page.locator('a.result').nth(24)
    await centerResult(row)
    const selected = await row.getAttribute('data-id')
    const offsets = () => page.evaluate(() => [scrollY, document.querySelector('#results').scrollTop])
    const before = await offsets()
    assert.ok(before[0] > 0)
    await click('a.result[data-id="' + selected + '"]')
    await page.waitForSelector('.gallery.is-detail #detail:visible')
    if (touch) await click('#back')
    else await page.goBack()
    await page.waitForFunction((id) => document.activeElement?.dataset.id === id, selected)
    assert.equal(await page.inputValue('#search'), 'JavaScript')
    assert.equal(await page.inputValue('#sort'), 'component')
    const after = await offsets()
    assert.ok(after.every((value, i) => Math.abs(value - before[i]) < 5))
    checks.push({ lang, width, action: 'restore query, component grouping, focus and scroll', selected })
    await page.goto(gallery)
    await click('#animations')
    await page.waitForSelector('#filter-dialog[open]')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#filter-dialog', { state: 'hidden' })
    // Open the result in the same turn as the input event, before the deferred preview can run.
    const target = await page.evaluate(() => {
      const field = document.querySelector('#search')
      field.focus()
      field.value = 'gsap'
      field.dispatchEvent(new Event('input', { bubbles: true }))
      const result = document.querySelector('a.result[data-id=a01a]')
      const href = result.href
      result.click()
      return href
    })
    assert.match(target, /a01a\?impl=gsap$/)
    await page.waitForURL(target)
    await page.waitForFunction(() => document.querySelector('#implementation').value === 'gsap')
    if (touch) await click('#back')
    else await page.goBack()
    await page.waitForFunction(() => document.activeElement?.dataset.id === 'a01a')
    assert.equal(await page.inputValue('#search'), 'gsap')
    assert.equal(await page.inputValue('#implementation'), 'gsap')
    checks.push({ lang, width, action: 'immediate GSAP link and restored implementation' })
    assert.deepEqual(errors, [])
    console.log(
      lang,
      width,
      'Grouped results, counts, combined filters, code, history, language and headings OK',
    )
  } finally {
    await ctx.close()
  }
}

async function pages() {
  const { page, ctx, errors } = await context(browser, 390, 844, { hasTouch: true })
  page.setDefaultTimeout(10000)
  try {
    await page.goto('/id/galeri')
    await page.tap('[data-format=demo]')
    await page.waitForSelector('[data-format=demo][aria-pressed=true]')
    for (const mode of ['component', 'technology', 'trigger', 'topic', 'rank']) {
      await page.selectOption('#sort', mode)
      await page.waitForFunction(() => document.querySelector('#results h2')?.id === 'group-0')
      const all = []
      for (let n = 1; n <= Math.ceil(cards.length / PAGE_SIZE); n++) {
        if (n > 1) await page.tap('#pages [data-page="' + n + '"]')
        await page.waitForSelector('#pages [aria-current][data-page="' + n + '"]')
        const entries = await page.locator('.result-group').evaluateAll((groups) =>
          groups.map((group) => ({
            label: group.querySelector('h2').firstChild.textContent.trim(),
            ids: [...group.querySelectorAll('a.result')].map((row) => row.dataset.id),
          })),
        )
        for (const { label, ids } of entries) {
          const matches = ids.map((id) => rows.find((row) => row.id === id))
          if (mode === 'component')
            assert.ok(
              matches.every((r) => config.components.find((c) => c.key === r.component).id === label),
            )
          if (mode === 'topic')
            assert.ok(matches.every((r) => topics.find(([key]) => key === r.topic)[1] === label))
          if (mode === 'technology')
            assert.equal(new Set(matches.map((r) => r.engines.join(','))).size, 1)
          if (mode === 'trigger') assert.equal(new Set(matches.map((r) => r.trigger)).size, 1)
          if (mode === 'rank')
            assert.ok(
              matches.every((r) => config.categories.find((c) => c.code === r.letter).name === label),
            )
          all.push(...ids)
        }
      }
      assert.deepEqual(all.sort(), ids(cards))
      assert.equal(new Set(all).size, all.length)
      checks.push({ action: 'all pages of ' + mode, total: all.length, unique: new Set(all).size })
    }
    const byCategory = cards.toSorted((a, b) => a.letter.localeCompare(b.letter))
    const boundary = byCategory[39].id
    await page.goto('/id/contoh/' + boundary)
    await page.tap('[data-step="1"]')
    await page.waitForURL('**/id/contoh/' + byCategory[40].id)
    await page.tap('[data-step="-1"]')
    await page.waitForURL('**/id/contoh/' + boundary)
    assert.deepEqual(errors, [])
    console.log('Unique pagination by all groupings, mobile steps over a category boundary OK')
  } finally {
    await ctx.close()
  }
}
try {
  for (const lang of ['id', 'en']) for (const width of [1440, 390]) await run(lang, width)
  await pages()
} finally {
  await browser.close()
  mkdirSync('test-results', { recursive: true })
  writeFileSync(
    'test-results/gallery-groups-' + browser.browserType().name() + '.json',
    JSON.stringify(checks, null, 2) + '\n',
  )
}
