import assert from 'node:assert/strict'
import { chromium, errors as playwrightErrors, firefox, webkit } from 'playwright'
import { PAGE_SIZE } from '../src/lib/shared.ts'
export const site = process.env.TEST_URL || process.env.PUBLIC_SITE_URL || 'http://localhost:4321'
export const preview = new URL(process.env.PUBLIC_PREVIEW_URL || 'http://127.0.0.1:4322').origin
for (const url of [new URL(site), new URL(preview)]) {
  if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))
    throw Error('Use local browser fixtures only')
}

// Typing paints the visible rows first. Count the full first page after the rest arrive.
export async function waitForSearchRows(page) {
  await page.waitForFunction((size) => {
    const count = parseInt(document.querySelector('#total').textContent, 10)
    return count > 0 && document.querySelectorAll('#results a.result').length === Math.min(count, size)
  }, PAGE_SIZE)
}

// A Playwright click/tap can re-center a moving card on retry. Measure the settled list.
export async function centerResult(row) {
  await row.evaluate(async (item) => {
    const list = item.closest('#results')
    await Promise.all(list.getAnimations().map((animation) => animation.finished))
    item.scrollIntoView({ block: 'center' })
  })
}

export const launch = async (name = process.env.TEST_BROWSER || 'chromium') => {
  const engine = { chromium, firefox, webkit }[name]
  const options =
    name === 'chromium'
      ? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
        ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
        : { channel: 'chrome' }
      : name === 'firefox' && process.env.PLAYWRIGHT_FIREFOX_EXECUTABLE_PATH
        ? { executablePath: process.env.PLAYWRIGHT_FIREFOX_EXECUTABLE_PATH }
        : {}
  const browser = await engine.launch(options)
  console.log(name, browser.version())
  return browser
}
export async function context(browser, width = 1440, height = 900, options = {}) {
  const ctx = await browser.newContext({ baseURL: site, viewport: { width, height }, ...options })
  ctx.setDefaultTimeout(5000)
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (err) => {
    errors.push(err.message)
    console.warn(err.message, err.stack?.split('\n').slice(0, 2).join(' '))
  })
  page.on('console', (m) => {
    if (m.type() !== 'error' || /favicon/.test(m.text())) return
    const message = m.text().slice(0, 200)
    if (/Content Security Policy|Refused to |sandboxed|Blocked autofocusing/i.test(message))
      errors.push(message)
    console.warn(message)
  })
  return { ctx, page, errors }
}

// Two isolated contexts share a browser. Keep the order within each locale
// and wait for both to finish before releasing the browser on failure.
export async function checkLocales(browser, check) {
  const languages = ['id', 'en']
  if (browser.browserType().name() !== 'chromium' || process.env.LOCALE_WORKERS === '1') {
    for (const lang of languages) await check(lang)
    return
  }
  const results = await Promise.allSettled(languages.map((lang) => check(lang)))
  for (const result of results) if (result.status === 'rejected') throw result.reason
}

// A busy test machine can stall a browser context. Only retry a Playwright
// timeout once, with a fresh context and the original time limit. The caller
// commits a batch to its report only after every assertion has passed.
export async function checkBatch(label, open, inspect) {
  for (let attempt = 1; ; attempt++) {
    const { ctx, page, errors } = await open()
    try {
      const rows = await inspect(page)
      assert.deepEqual(errors, [])
      return rows
    } catch (error) {
      if (attempt !== 1 || errors.length || !(error instanceof playwrightErrors.TimeoutError))
        throw error
      console.warn('Rechecking timed out batch', label, error.message.slice(0, 420))
    } finally {
      await ctx.close()
    }
  }
}

// Gallery suites exercise device storage even on builds without a running account backend.
export async function bookmarkSession(page) {
  await page.route('**/api/auth/status?flow=bookmarks', (route) =>
    route.fulfill({ json: { mode: 'local', signedIn: true, owner: 'gallery-test' } }),
  )
  await page.context().addCookies([{ name: 'guide_active', value: '1', url: site }])
}

export async function openAccountPanel(page, name) {
  const select = page.locator('#jump')
  await page.waitForSelector('#workspace:visible')
  if (await select.isVisible()) {
    await select.selectOption(name)
    await page.click('#jump-go')
  } else await page.click('.account-links a[href="#' + name + '"]')
  await page.waitForSelector('.account-panels > #' + name + ':visible')
  if ((await page.locator('.account-panels > section:visible').count()) !== 1)
    throw Error('Expected one active account panel')
  await page.waitForSelector('.account-links a[aria-current][href="#' + name + '"]', {
    state: 'attached',
  })
}
