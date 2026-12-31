import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { strFromU8, unzipSync } from 'fflate'
import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import { preview } from './preview.mjs'
import testDemos from './test-demos.mjs'
import { proEnabled } from '../src/lib/features.mjs'
import { donationProfile } from '../src/lib/donations.mjs'
import { demos } from './demos.mjs'
import { files as sources } from './practice.mjs'

const dir = 'test-results/hoverli-pages'
await mkdir(dir, { recursive: true })
const { server, base, files } = await preview()
const browser = await chromium.launch({ channel: 'chrome' })
const findings = []
const failures = new Set()
const pages = Object.keys(files).filter((k) => /^(id|en)(?:\/|\.)/.test(k) && k.endsWith('.html'))
function checkArchive() {
  assert.equal(pages.length, proEnabled ? 46 : 44)
  assert.equal(strFromU8(files._redirects).trim(), '/ /id 302')
  for (const path of pages) {
    const text = strFromU8(files[path])
    assert(!text.includes('—'), path)
    if (!proEnabled) assert.doesNotMatch(text, /\bPro\b|\/pro["#]|\bDOKU\b/i, path)
    assert.equal(text.match(/<h1[ >]/g)?.length, 1, path)
    for (const [, ref] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (ref.startsWith('mailto:')) {
        assert.equal(ref, 'mailto:rakandevs@gmail.com')
        continue
      }
      if (ref === donationProfile(process.env.GUIDE_DONATION_URL)?.url) continue
      if (ref === 'https://gsap.com/community/standard-license/') continue
      const url = new URL(ref, 'https://hoverli.vercel.app/' + path)
      assert.equal(url.origin, 'https://hoverli.vercel.app')
      const key = url.pathname.slice(1)
      const entry = files[key] || files[key + '.html']
      assert(entry, path + ' links to ' + ref)
      if (url.hash && !['#buttons', '#layout', '#text', '#loading'].includes(url.hash)) {
        assert(strFromU8(entry).includes('id="' + url.hash.slice(1) + '"'), path + ' fragment ' + ref)
      }
    }
  }
  for (const lang of ['id', 'en'])
    for (const demo of demos(lang)) {
      const path = 'practice/' + lang + '/' + demo.id
      const archive = unzipSync(files[path + '.zip'])
      assert.deepEqual(
        Object.keys(archive).sort(),
        [demo.id + '.css', 'index.html', 'README.md', 'LICENSE.txt'].sort(),
      )
      for (const [name, code] of Object.entries(sources(lang, demo))) {
        assert.equal(strFromU8(archive[name]), code)
        assert.equal(strFromU8(files[path + (name === 'index.html' ? '.html' : '.css')]), code)
      }
    }
  console.log('Verified', pages.length, 'localized routes, all local targets and 24 offline archives')
}
async function audit() {
  // Run axe in a separate window. Its generated shadow styles are blocked by our CSP.
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  for (const route of pages.filter((path) => path.startsWith('id') && path.split('/').length < 3)) {
    await page.goto(base + '/' + route.replace(/\.html$/, ''))
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    for (const violation of results.violations) {
      findings.push({
        route,
        id: violation.id,
        nodes: violation.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
      })
    }
  }
  await context.close()
}
async function run(width, lang) {
  const id = lang === 'id'
  const context = await browser.newContext({
    viewport: { width, height: width > 900 ? 900 : 844 },
    reducedMotion: width < 400 ? 'reduce' : 'no-preference',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(9000)
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('404'))
      failures.add(
        [page.url(), message.location().url, message.location().lineNumber, message.text()].join(' '),
      )
  })
  page.on('pageerror', (error) => failures.add(error.message))
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().endsWith('/missing')) failures.add(res.url())
  })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value) => {
          window.testCopy = value
        },
      },
    })
  })
  const site = base + '/' + lang
  const gallery = site + (id ? '/galeri' : '/gallery')
  const shot = async (key) =>
    page.screenshot({
      path: dir + '/' + lang + '-' + width + '-' + key + '.png',
      animations: 'disabled',
      fullPage: key !== 'dialog',
    })
  const fits = async () => {
    await page.evaluate(() => document.fonts.ready)
    if (!(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)))
      failures.add('overflow ' + width + ' ' + page.url())
  }
  const paths = pages.filter((key) => key.startsWith(lang) && key.split('/').length < 3)
  for (const key of paths) {
    const path = '/' + key.replace(/\.html$/, '')
    const response = await page.goto(base + path)
    assert.equal(response.status(), 200)
    await fits()
    const label = path.split('/').at(-1)
    if (
      [
        'faq',
        'pro',
        'dukung',
        'support',
        'kontak',
        'privasi',
        'tentang',
        'docs',
        'gallery',
        'galeri',
      ].includes(label) ||
      label === lang
    )
      await shot(label)
    if (label === 'faq')
      for (const summary of await page.locator('.lite-info-faq summary').all()) {
        await summary.press('Enter')
        assert(await summary.evaluate((s) => s.parentElement.open))
        await summary.click()
        assert(!(await summary.evaluate((s) => s.parentElement.open)))
      }
    if (['dukung', 'support'].includes(label)) {
      const profile = donationProfile(process.env.GUIDE_DONATION_URL)
      const destination = page.locator('main a[target="_blank"]')
      if (profile) assert.equal(await destination.getAttribute('href'), profile.url)
      else {
        assert.equal(await destination.count(), 0)
        assert.match(
          await page.innerText('main'),
          /Dukungan dana belum dibuka|Donations aren’t open yet/,
        )
      }
      assert.equal(await page.locator('form').count(), 0)
    }
    if (label === 'pro') {
      assert.equal(await page.locator('.lite-info-prices dd').count(), 3)
      assert.equal(await page.locator('form').count(), 0)
    }
  }
  await page.goto(site)
  const mobile = width < 900
  if (mobile) {
    const menu = page.locator('.mobile-nav summary')
    await menu.press('Enter')
    assert(await page.locator('.mobile-nav nav').isVisible())
    await page.keyboard.press('Escape')
    assert(await menu.evaluate((n) => n === document.activeElement))
    await menu.click()
    await page.locator('.mobile-nav a[href="' + new URL(gallery).pathname + '"]').click()
    await page.waitForURL(gallery)
    await page.goto(site)
  }
  assert.equal(await page.locator('.float:visible').count(), mobile ? 4 : 6)
  await page.locator('.hero-buttons a').first().click()
  await page.waitForURL(gallery + '#search')
  await page.waitForFunction(() => document.activeElement.id === 'search')
  const cards = page.locator('.example-card:visible')
  const input = page.locator('#search')
  await input.fill(id ? 'judul tetap saat digulir' : 'sticky header on scroll')
  assert.equal(await cards.count(), 1)
  assert.equal(await cards.first().getAttribute('data-key'), 'sticky-section')
  await input.fill('zzzzzz')
  assert.equal(await cards.count(), 0)
  await page.locator('[data-clear]').click()
  assert.equal(await cards.count(), 12)
  for (const key of ['loading', 'layout', 'text', 'buttons', 'all']) {
    await page.locator('[data-group="' + key + '"]').click()
    assert.equal(await cards.count(), key === 'all' ? 12 : 3)
  }
  assert.equal(await page.locator('iframe').count(), 0)
  const first = cards.first()
  await first.focus()
  assert.equal(await page.locator('.poster .stage.preview').count(), mobile ? 0 : 1)
  await first.press('Enter')
  await page.frameLocator('iframe').locator('.press').waitFor()
  await shot('dialog')
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => !document.querySelector('iframe'))
  assert(await first.evaluate((node) => document.activeElement === node))
  for (const d of demos(lang)) {
    const target = page.locator('[data-key="' + d.id + '"]')
    await target.click()
    await page.frameLocator('iframe').locator('.stage').waitFor()
    assert.equal(await page.locator('iframe').count(), 1)
    await page.locator('[data-restart]').click()
    await page.frameLocator('iframe').locator('.stage').waitFor()
    await page.locator('dialog .source summary').click()
    const source = sources(lang, d)
    for (const [index, button] of (await page.locator('dialog [data-copy]').all()).entries()) {
      await button.click()
      assert.equal(await page.evaluate(() => window.testCopy), Object.values(source)[index])
    }
    if (d.id === 'button-press') {
      const pending = page.waitForEvent('download')
      await page.locator('dialog [download]').click()
      assert.equal((await pending).suggestedFilename(), d.id + '.zip')
    }
    await page.locator('dialog [data-close]').click()
    await page.waitForFunction(() => !document.querySelector('iframe'))
  }
  await page.locator('.locale').click()
  await page.waitForURL(base + (id ? '/en/gallery' : '/id/galeri'))
  const missing = await page.goto(base + '/missing')
  assert.equal(missing.status(), 404)
  console.log('Passed', lang, width, 'navigation, FAQ, search, previews, dialogs, code and ZIP')
  await context.close()
}
try {
  checkArchive()
  await Promise.all([run(1440, 'id'), run(390, 'id'), run(320, 'en'), testDemos(browser, base), audit()])
  console.log('All 24 framed demo behaviors passed')
  assert.deepEqual([...failures], [])
  assert.deepEqual(findings, [])
} finally {
  await writeFile(dir + '/report.json', JSON.stringify({ findings, failures: [...failures] }, null, 2))
  await browser.close()
  server.close()
}
