import assert from 'node:assert/strict'
import { context, launch } from './browser.mjs'
import { routes } from '../src/lib/shared.ts'

// Exercise the actual GSUB substitutions, including tabular figures in the counter.
async function checkGlyphs(page) {
  const counter = page.locator('.stats .value').first()
  const measurements = await counter.evaluate((element) => {
    const sample = document.createElement('strong')
    sample.style.position = 'absolute'
    sample.style.whiteSpace = 'nowrap'
    sample.style.fontSize = '100px'
    sample.style.letterSpacing = '0'
    element.append(sample)
    function width(text) {
      sample.textContent = text
      return sample.getBoundingClientRect().width
    }
    const digits = [...'0123456789'].map(width)
    const wordmark = width('Hoverli')
    sample.style.fontFeatureSettings = 'normal'
    const regular = width('Hoverli')
    sample.remove()
    return { digits, wordmark, regular }
  })
  assert.ok(measurements.digits.every((value) => Math.abs(value - 65.6) < 0.1))
  assert.ok(Math.abs(measurements.wordmark - measurements.regular) > 1)
}

const browser = await launch()
try {
  for (const [lang, width] of [
    ['id', 1440],
    ['en', 390],
    ['id', 320],
  ]) {
    const u = routes(lang)
    const { ctx, page, errors } = await context(browser, width, 844, { reducedMotion: 'reduce' })
    page.setDefaultTimeout(15000)
    for (const path of [
      u.root,
      u.about,
      u.gallery,
      u.category('A'),
      u.detail('a01a', 'code'),
      u.docs,
      u.pro,
      u.checkout,
      u.status,
      u.login,
      u.register,
      u.account,
      u.staffLogin,
      u.faq,
      u.help,
      u.contact,
      u.terms,
      u.license,
      u.privacy,
      u.root + '/404',
      u.root + '/500',
    ]) {
      if (path === u.checkout || path === u.status)
        await page.route('**/api/auth/status', (route) =>
          route.fulfill({ json: { mode: 'disabled', signedIn: false, payments: 'off' } }),
        )
      const response = await page.goto(path === u.checkout ? path + '?months=1' : path)
      const status = path.endsWith('/404') ? 404 : path.endsWith('/500') ? 500 : 200
      assert.equal(response.status(), status, path)
      if (path === u.checkout || path === u.status) {
        await page.waitForSelector(path === u.checkout ? '#guard-title strong' : '#guard-title')
        await page.unroute('**/api/auth/status')
      }
      const issues = await page.evaluate(async () => {
        await document.fonts.ready
        const faults = []
        const used = (el) => getComputedStyle(el).fontFeatureSettings.includes('ss01')
        const visible = (el) => el.getClientRects().length && el.textContent.trim()
        const targets = document.querySelectorAll(
          'h1, h2, .stats .value strong, .stats [data-total], .amount, .payment #total, #guard-title strong, .number',
        )
        if (!document.querySelector('h1')) faults.push('Missing page heading')
        for (const node of targets) {
          if (!visible(node) && !node.matches('[data-total]')) continue
          const style = getComputedStyle(node)
          if (parseFloat(style.fontSize) < 18) continue
          if (!used(node) || !style.fontFamily.includes('Hoverli Sans'))
            faults.push('Missing Lipat on ' + (node.id || node.tagName))
          if (node.clientWidth && node.scrollWidth > node.clientWidth + 2)
            faults.push('Clipped ' + (node.id || node.tagName))
        }
        const small = 'p, code, button, input, label, small, nav a, .group-title span, .stats li'
        for (const node of document.querySelectorAll(small)) {
          if (visible(node) && used(node)) faults.push('Unexpected Lipat on ' + node.tagName)
        }
        if (document.documentElement.scrollWidth > innerWidth) faults.push('Horizontal overflow')
        return faults
      })
      assert.deepEqual(issues, [], path + ' at ' + width + 'px ' + issues.join(', '))
      if (path === u.about) await checkGlyphs(page)
    }
    assert.deepEqual(errors, [])
    await ctx.close()
    console.log('Lipat headings, figures and text exclusions passed', lang, width)
  }
} finally {
  await browser.close()
}
