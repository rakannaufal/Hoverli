import { launch } from './browser.mjs'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const b = await launch()
const p = await b.newPage({ viewport: { width: 900, height: 480 }, reducedMotion: 'reduce' })
await p.route('**/*', (r) => r.abort())
const jobs = JSON.parse(readFileSync('outputs/galeri-v8/revisions.json'))
// Measure solid backgrounds only. Images, filters, Canvas and post-interaction states need separate review.
let hits = 0
const records = []
function inspect(rows) {
  const lum = (rgb) =>
    rgb
      .map((v) => v / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0)
  const frame = document.createElement('iframe')
  frame.width = 900
  frame.height = 480
  frame.sandbox = 'allow-same-origin'
  document.body.append(frame)
  const root = frame.contentDocument
  const style = root.createElement('style')
  root.head.append(style)
  const check = (css) => {
    style.textContent =
      css + '\n*,*::before,*::after{animation:none!important;transition:none!important}'
    const win = frame.contentWindow
    const fails = []
    let hits = 0
    for (const el of root.body.querySelectorAll('main,main *')) {
      if (
        !el.offsetWidth ||
        !el.offsetHeight ||
        !Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.nodeValue.trim())
      )
        continue
      const s = win.getComputedStyle(el)
      if (!/^rgb\(/.test(s.color) || s.visibility !== 'visible') continue
      let bg = ''
      for (let node = el; node; node = node.parentElement) {
        const parent = win.getComputedStyle(node)
        if (parent.backgroundImage !== 'none' || +parent.opacity !== 1) break
        if (parent.backgroundColor === 'rgba(0, 0, 0, 0)') continue
        if (/^rgb\(/.test(parent.backgroundColor)) bg = parent.backgroundColor
        break
      }
      if (!bg) continue
      const [x, y] = [s.color, bg].map((s) => lum(s.match(/\d+/g).map(Number)))
      const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
      const min = parseFloat(s.fontSize) >= (Number(s.fontWeight) >= 700 ? 18.67 : 24) ? 3 : 4.5
      hits++
      if (ratio < min)
        fails.push([el.localName, el.textContent.trim().slice(0, 32), s.color, bg, +ratio.toFixed(2)])
    }
    return { hits, fails }
  }
  const results = rows.map(([id, html, css]) => {
    root.documentElement.lang = id.split('/')[0]
    root.body.innerHTML = html
    const result = check(css)
    return { id, ...result }
  })
  frame.remove()
  return results
}
try {
  for (let i = 0; i < jobs.length; i += 64) {
    const batch = jobs.slice(i, i + 64).map(({ id, engine, locale }) => {
      const key = locale + '/' + id + '/' + engine,
        path = 'outputs/galeri-v8/demo/' + key + '/'
      const html = readFileSync(path + 'index.html', 'utf8')
        .split('<body>')[1]
        .split('</body>')[0]
      return [key, html, readFileSync(path + 'styles.css', 'utf8')]
    })
    const result = await p.evaluate(inspect, batch)
    for (const r of result) {
      hits += r.hits
      if (r.fails.length) records.push(r)
    }
  }
  const report = { hits, jobs: jobs.length, records }
  mkdirSync('test-results/color-study', { recursive: true })
  writeFileSync('test-results/color-study/scan.json', JSON.stringify(report))
  console.log(hits, report.records.length)
  assert.ok(hits > 0)
  assert.deepEqual(report.records, [])
} finally {
  await b.close()
}
