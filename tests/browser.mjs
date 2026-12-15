import { chromium, firefox, webkit } from 'playwright'
export const site = process.env.TEST_URL || 'http://localhost:4321'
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
