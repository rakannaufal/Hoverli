import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { context, launch } from './browser.mjs'

function luminance([r, g, b]) {
  const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  return 0.2126 * linear(r / 255) + 0.7152 * linear(g / 255) + 0.0722 * linear(b / 255)
}
const browser = await launch('chromium')
const { page, errors } = await context(browser)
const results = []
const dimensions = [
  [320, 700],
  [344, 478],
  [360, 800],
  [390, 844],
  [430, 900],
  [480, 800],
  [481, 820],
  [600, 890],
  [700, 580],
  [752, 680],
  [753, 680],
  [768, 1024],
  [899, 640],
  [900, 660],
  [1024, 768],
  [1080, 720],
  [1280, 720],
  [1366, 768],
  [1440, 778],
  [1440, 900],
  [1504, 1128],
  [1920, 1080],
]
try {
  for (const lang of ['id', 'en']) {
    await page.goto('/' + lang)
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of dimensions) {
      await page.setViewportSize({ width, height })
      // Measure the backdrop under the actual text, excluding antialiased glyph edges.
      const sections = await page.evaluate(async () => {
        const nodes = [
          '.hero h1',
          '.hero h1 em',
          '.hero h1 code',
          '.hero .message p',
          '.hero-buttons .watch',
          '.hero-buttons .primary',
        ].map((key) => document.querySelector(key))
        for (const n of nodes) n.style.webkitTextFillColor = ''
        await new Promise((done) => requestAnimationFrame(done))
        const list = nodes.map((n) => {
          const range = document.createRange()
          // Measure text only. Keep the transparent button surface in the screenshot.
          const c = getComputedStyle(n)
          const walker = document.createTreeWalker(n, NodeFilter.SHOW_TEXT)
          const rects = []
          for (let text = walker.nextNode(); text; text = walker.nextNode()) {
            if (!text.data.trim() || getComputedStyle(text.parentElement).color !== c.color) continue
            range.selectNodeContents(text)
            rects.push(...range.getClientRects())
          }
          return {
            key:
              n.tagName === 'A' ? (n.classList.contains('watch') ? 'Secondary' : 'Primary') : n.tagName,
            color: c.color.match(/\d+/g).map(Number),
            rects: rects
              .filter((r) => r.width && r.height)
              .map((r) => [r.left, r.top, r.right, r.bottom]),
          }
        })
        for (const n of nodes) n.style.webkitTextFillColor = 'transparent'
        // The curve is a foreground stroke, like the letters.
        for (const mark of document.querySelectorAll('.hero h1 svg')) mark.style.visibility = 'hidden'
        return list
      })
      const { data, info } = await sharp(await page.screenshot())
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true })
      for (const { key, color, rects } of sections) {
        let ratio = Infinity
        const foreground = luminance(color)
        for (const [x, y, right, bottom] of rects) {
          for (let j = Math.max(0, Math.floor(y)); j < Math.min(bottom, height); j++) {
            for (let i = Math.max(0, Math.floor(x)); i < Math.min(right, width); i++) {
              const start = info.channels * (j * width + i)
              const background = luminance(data.subarray(start, start + 3))
              ratio = Math.min(
                ratio,
                (Math.max(background, foreground) + 0.05) / (Math.min(background, foreground) + 0.05),
              )
            }
          }
        }
        assert.ok(Number.isFinite(ratio))
        results.push({
          lang,
          width,
          height,
          key,
          ratio: Number(ratio.toFixed(3)),
          required: key === 'H1' ? 3 : 4.5,
        })
      }
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  mkdirSync('test-results', { recursive: true })
  writeFileSync('test-results/contrast.json', JSON.stringify(results, null, 2) + '\n')
}
for (const name of ['H1', 'EM', 'CODE', 'P', 'Primary', 'Secondary']) {
  const rows = results.filter(({ key }) => key === name)
  assert.equal(rows.length, 2 * dimensions.length)
  console.log(name, rows.length, 'minimum', Math.min(...rows.map((r) => r.ratio)))
}
assert.deepEqual(
  results.filter((r) => r.ratio < r.required),
  [],
)
