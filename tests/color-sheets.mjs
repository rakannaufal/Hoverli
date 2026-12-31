import { launch } from './browser.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { pathToFileURL } from 'node:url'
const b = await launch()
const root = 'outputs/galeri-v8/'
const examples = JSON.parse(readFileSync('.generated/examples.json'))
const p = await b.newPage({ viewport: { width: 600, height: 400 } })
const cases = [
  'a10a',
  'd31a',
  'd39a',
  'h41a',
  'c330a',
  'c11a',
  'd14a',
  'o318a',
  'h342a',
  'b118a',
  'b42a',
  'n473a',
]
const sheets = [[], []]
const errors = []
p.on('pageerror', (e) => errors.push(String(e)))
p.on('response', (r) => {
  if (!r.ok()) errors.push(r.url())
})
p.setDefaultTimeout(3200)
try {
  for (const [i, id] of cases.entries()) {
    const d = examples.find((e) => e.id === 'id-' + id).detail
    const { engine, revision } = d.implementations[0]
    const old = pathToFileURL('.preview/id/' + id + '/' + revision + '/index.html').href
    const draft = 'http://127.0.0.1:4358/demo/id/' + id + '/' + engine + '/index.html'
    for (const [k, url] of [old, draft].entries()) {
      await p.goto(url + '#poster')
      await p.evaluate(() => document.fonts.ready)
      if (['h41a', 'd31a'].includes(id)) await p.click('#go')
      if (id === 'a10a') await p.evaluate(() => window.scrollTo(0, 270))
      if (id === 'b118a') await p.click('button')
      await p.waitForTimeout(['h41a', 'd31a', 'b118a'].includes(id) ? 570 : 70)
      const shot = await p.screenshot()
      const size = 456,
        height = 304,
        left = 24 + (i % 3) * (size + 16),
        top = 24 + Math.floor(i / 3) * (height + 58)
      const label = Buffer.from(
        '<svg width="456" height="40" xmlns="http://www.w3.org/2000/svg"><text x="0" y="25" font-size="17" font-family="Helvetica" font-weight="600" fill="#162238">' +
          d.name +
          '  ·  ' +
          id +
          '</text></svg>',
      )
      sheets[k].push(
        { input: await sharp(shot).resize(size, height).png().toBuffer(), left, top },
        { input: label, left, top: top + height },
      )
    }
  }
  for (const [i, images] of sheets.entries())
    await sharp({ create: { width: 1448, height: 1460, channels: 3, background: '#fff' } })
      .composite(images)
      .png()
      .toFile(root + (i ? 'sesudah' : 'sebelum') + '.png')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
