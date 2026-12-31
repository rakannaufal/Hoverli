// Run the generated, local-only study sources in disposable, network-isolated fixtures.
// The separate smoke test uses the actual sandbox and its delivery headers.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { launch } from './browser.mjs'
import { seriesItems } from '../examples/v8/series/index.mjs'
import { retired } from '../examples/selection.mjs'
import { collection } from '../examples/v8/release.mjs'
import { cardViewport } from '../examples/engines.mjs'
import { localize, sha } from '../scripts/manifest.mjs'

const sample = process.argv.includes('--sample')
const root = sample ? 'test-results/color-sample' : 'outputs/galeri-v8'
const published = process.argv.includes('--published')
const publicIDs = new Map(collection.map((d) => [d.sourceId, d.id]))
const releases = published
  ? new Map(
      JSON.parse(readFileSync('.generated/examples.json')).map(({ detail: d }) => [
        d.locale + '/' + d.id,
        d.implementations[0].revision,
      ]),
    )
  : null
const out = published ? 'test-results/published-series' : 'test-results/color-study/series'
mkdirSync(out, { recursive: true })
const candidates = seriesItems.filter((d) => !sample || (!d.subject && !d.operation))
assert.equal(candidates.length, sample ? 79 : 2960)
const items = published ? candidates.filter((item) => !retired[publicIDs.get(item.id)]) : candidates
if (published) for (const item of items) assert.ok(releases.has('id/' + publicIDs.get(item.id)))
const browser = await launch()
async function exercise(rows) {
  const jobs = rows.map((row) => {
    const frame = document.createElement('iframe')
    frame.width = innerWidth
    frame.height = row.crop ? 480 : 520
    document.body.append(frame)
    const win = frame.contentWindow,
      doc = win.document,
      faults = []
    win.addEventListener('error', (e) => faults.push(e.message))
    win.addEventListener('unhandledrejection', (e) => faults.push(String(e.reason)))
    doc.open()
    doc.write(
      '<!doctype html><html><head><style>' +
        row.css +
        ' *{animation:none!important;transition:none!important}</style></head><body>' +
        row.html +
        '</body></html>',
    )
    doc.close()
    if (row.key === 'X4' && row.js.includes('shore.webp')) {
      const proto = win.CanvasRenderingContext2D.prototype
      const draw = proto.drawImage
      proto.drawImage = function (source, ...args) {
        if (source.src?.endsWith('/shore.webp')) {
          const [x, y, width, height] = args
          if (
            args.length !== 8 ||
            x !== 0 ||
            width !== source.naturalWidth ||
            height * 24 !== source.naturalHeight ||
            !Number.isInteger(y / height) ||
            y < 0 ||
            y + height > source.naturalHeight
          )
            faults.push('Invalid filmstrip crop')
        }
        return draw.call(this, source, ...args)
      }
    }
    const script = doc.createElement('script')
    script.textContent =
      row.js +
      (row.key === 'R7'
        ? '\nwindow.testImages=[first,last]'
        : row.key === 'X4'
          ? '\nwindow.testImages=sources'
          : '')
    win.onerror = (message) => {
      faults.push(message)
      return true
    }
    doc.body.append(script)
    return { frame, win, doc, faults, row }
  })
  await Promise.all(
    jobs.map(async ({ win, doc, faults }) => {
      await doc.fonts.ready
      await Promise.all(
        Array.from(doc.images)
          .filter((el) => el.src)
          .map((img) => img.decode().catch(() => faults.push('Image unavailable'))),
      )
      if (win.testImages) await Promise.all(win.testImages.map((img) => img.decode()))
    }),
  )
  return jobs.map(({ frame, win, doc, faults, row }) => {
    const { id, key, section, subject, operation, crop } = row
    const one = (s) => doc.querySelector(s)
    const click = (s) => {
      const e = one(s)
      if (!e || e.disabled || e.hidden) throw Error('Unavailable ' + s)
      e.click()
    }
    const input = (v, s = '#level') => {
      const e = one(s)
      e.value = v
      e.dispatchEvent(new win.Event('input', { bubbles: true }))
    }
    const ensure = (ok, msg) => {
      if (!ok) throw Error(msg)
    }
    const states = [],
      visual = []
    const thumb = document.createElement('canvas')
    thumb.width = 48
    thumb.height = 27
    const paint = thumb.getContext('2d', { willReadFrequently: true })
    const stamp = (values) => {
      let hash = 2166136261
      for (let i = 0; i < values.length; i++) hash = Math.imul(hash ^ values.charCodeAt(i), 16777619)
      return (hash >>> 0).toString(36)
    }
    const snap = () => {
      const base = one('main'),
        canvas = one('canvas')
      ensure(!/NaN|undefined|Infinity|\$\{/.test(base.innerHTML), 'Unresolved value')
      ensure(doc.documentElement.scrollWidth <= win.innerWidth + 1, 'Horizontal overflow')
      const geometry = (s) =>
        s
          .replace(/rgba?\(([^)]+)\)/g, (_, values) => 'ink' + (values.split(',')[3] || ''))
          .replace(/#[a-f0-9]{6}/gi, 'ink')
      const view = Array.from(base.querySelectorAll('*'), (e) => {
        const box = e.getBoundingClientRect(),
          css = win.getComputedStyle(e)
        const rect = [box.left, box.top, box.width, box.height].map(Math.round)
        return [
          e.localName,
          ...rect,
          e.hidden,
          e.disabled,
          e.getAttribute('aria-pressed'),
          e.getAttribute('data-key'),
          e.getAttribute('d'),
          e.getAttribute('points'),
          css.transform,
          css.scale,
          css.rotate,
          css.opacity,
          css.clipPath,
          css.strokeDashoffset,
          css.strokeDasharray,
          css.order,
          css.flexGrow,
          css.direction,
          css.fontWeight,
          css.visibility,
          css.textDecorationLine,
          css.textDecorationStyle,
          css.borderBottomStyle,
          css.borderRadius,
          css.filter,
          css.backgroundPosition,
          css.backgroundSize,
          geometry(css.backgroundImage),
          geometry(css.textShadow),
          geometry(css.color),
          css.webkitTextStrokeWidth,
          e.hasAttribute('data-mark'),
          e.hasAttribute('data-pick'),
          css.outlineStyle,
          e.localName === 'i' && key === 'R2' ? e.textContent : '',
          e.id === 'gauge' ? win.getComputedStyle(e, '::after').width : '',
        ].join('/')
      }).join(',')
      let data = ''
      if (canvas) {
        paint.clearRect(0, 0, 48, 27)
        paint.drawImage(canvas, 0, 0, 48, 27)
        const bytes = paint.getImageData(0, 0, 48, 27).data
        for (let j = 0; j < bytes.length; j += 4)
          data += String.fromCharCode(
            Math.round(bytes[j + 3] / 16) +
              32 * Math.round((bytes[j] + bytes[j + 1] + bytes[j + 2]) / 72),
          )
      }
      visual.push(stamp(view + data))
      states.push(stamp(base.innerHTML + data + (one('#level')?.value || '')))
    }
    try {
      if (crop) {
        const rect = one('.scene').getBoundingClientRect()
        ensure(
          rect.left >= crop.left &&
            rect.right <= crop.left + crop.width &&
            rect.top >= crop.top &&
            rect.bottom <= crop.top + crop.height,
          'Clipped scene',
        )
        for (const el of doc.querySelectorAll('button,select,input')) {
          if (!el.closest('.scene') && el.offsetWidth)
            ensure(el.getBoundingClientRect().top >= crop.top + crop.height, 'Control inside crop')
        }
      }
      snap()
      if (['R1', 'R2', 'R5', 'R7', 'R8', 'X3', 'X4'].includes(key)) {
        for (const v of [0, 25, 50, 75, 100, 25]) {
          input(v)
          snap()
        }
        ensure(new Set(visual).size > 1, 'Unchanged scene')
        if (!['R1', 'X4'].includes(key)) ensure(visual[2] === visual.at(-1), 'Reversal mismatch')
        if (key === 'X4') {
          if (one('canvas').hasAttribute('tabindex')) {
            one('canvas').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowLeft' }))
            snap()
          }
          click('#action')
          input(80)
          click('#restore')
          ensure(+one('#level').value === [0, 25, 80, 53, 100][operation], 'Incorrect media position')
          snap()
          click('#reset')
          ensure(+one('#level').value === 40, 'Reset failed')
        }
      } else if (key === 'R3' || key === 'R9') {
        for (let i = 0; i < 5 && doc.querySelector('.parts span:not(.done)'); i++) {
          click('#action')
          snap()
        }
        ensure(doc.querySelectorAll('.parts .done').length === 3, 'Incomplete load')
        click('#reset')
        ensure(!one('.parts .done'), 'Reset failed')
      } else if (key === 'R4') {
        if (one('#open')) click('#open')
        if (one('#query')) {
          for (const q of ['missing-111', 'o', 'ot', 'e', 'op', 'bf', 'opn', 'xo', 'so', '']) {
            input(q, '#query')
            snap()
          }
        }
        for (const n of [2, 1, 1, 3]) {
          if (one('#n' + n)) {
            click('#n' + n)
            snap()
          }
        }
        click('#back')
        snap()
        click('#reset')
        ensure(one('#back').disabled, 'History retained')
      } else if (key === 'R6') {
        if (one('input')) {
          for (const q of [
            'missing-111',
            'e',
            'a',
            'u',
            'ta',
            'nt',
            'nn',
            'pu',
            'np',
            'pu ti',
            'no ea',
            'p t',
            'coast',
            'north',
            'eas',
            'utara',
            'uny',
            '',
          ]) {
            input(q, 'input')
            snap()
          }
        }
        for (const k of [1, 2, 1, 0, 2, 2]) {
          click('#location' + k)
          snap()
        }
        click('#reset')
        ensure(one('.current'), 'Selection missing')
      } else if (key === 'X2') {
        click('#item3')
        snap()
        click('#edit')
        if (one('#apply')) {
          snap()
          click('#cancel')
          click('#edit')
          click('#apply')
        }
        snap()
        ensure(doc.activeElement.id === (operation === 1 ? 'item4' : 'item3'), 'Focus was lost')
        click('#reset')
      } else if (key === 'X1' || key === 'X5') {
        const seq = () =>
          Array.from(doc.querySelectorAll('.strip button'), (e) => e.dataset.key).join(',')
        if (one('#level')) {
          input(15)
          snap()
          input(74)
        }
        if (one('#all')) {
          click('.strip button:nth-child(2)')
          snap()
          click('.strip button:nth-child(3)')
          snap()
        }
        if (one('#move')) {
          one('#target').value = '4'
          click('#move')
          snap()
          click('#undo')
          one('#target').value = '1'
          click('#move')
          snap()
          click('#undo')
        }
        if (one('#dir')) {
          click('#dir')
          snap()
        }
        if (one('#quiet') && !one('#quiet').disabled) {
          click('#action')
          const anim = one('.strip')
            .getAnimations()
            .find((a) => a.effect.target === one('.strip'))
          if (anim) {
            anim.pause()
            anim.currentTime = 260
            snap()
          }
          click('#quiet')
          snap()
          click('#undo')
        }
        if (one('#play')) {
          click('.strip button:first-child')
          let tick
          win.setInterval = (f) => {
            tick = f
            return 2
          }
          win.clearInterval = () => {
            tick = null
          }
          click('#play')
          snap()
          tick?.()
          snap()
          one('.strip button').focus()
          snap()
          ensure(Boolean(tick) === (subject === 1 || subject === 2), 'Focus pause')
          tick?.()
          snap()
          tick?.()
          snap()
          ensure(Boolean(tick) === (subject === 1), 'End of playback')
          tick?.()
          snap()
          if (tick) click('#play')
        }
        const before = seq()
        if (section === 'X1.01') {
          const target = one('#action')
          let next
          win.requestAnimationFrame = (f) => {
            next = f
            return 1
          }
          target.dispatchEvent(new win.KeyboardEvent('keydown', { key: ' ' }))
          next(win.performance.now() + 510)
          snap()
          target.dispatchEvent(new win.KeyboardEvent('keyup', { key: ' ' }))
          ensure(seq() === before, 'Early commit')
          target.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Enter' }))
          next(win.performance.now() + 1100)
        } else {
          click('#action')
          if (one('#accept')) {
            snap()
            click('#reject')
            ensure(seq() === before, 'Cancel failed')
            click('#action')
            click(subject === 4 ? '.strip [aria-pressed=true]' : subject === 3 ? '#action' : '#accept')
          }
        }
        snap()
        click('#undo')
        ensure(seq() === before, 'Undo failed')
      }
      ensure(new Set(states).size > 1, 'No state change')
    } catch (e) {
      faults.push(e.message)
    }
    frame.remove()
    return { id, section, visual, states, faults: [...new Set(faults)] }
  })
}
const report = { runs: [], errors: [], maxJsGzip: 0 }
try {
  for (const [locale, width] of [
    ['id', 900],
    ['en', 320],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 600 } })
    await page.route('**/*', (r) => {
      const file = new URL(r.request().url()).pathname.slice(1)
      if (file === 'fixture')
        return r.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' })
      if (file === 'plus-jakarta-sans-latin.woff2')
        return r.fulfill({ path: (published ? 'public/fonts/' : root + '/demo/') + file })
      if (/^(ridge|coast|valley|shore)\.webp$/.test(file))
        return r.fulfill({ path: 'examples/art/' + file })
      return r.abort()
    })
    page.on('pageerror', (e) => report.errors.push({ locale, message: e.message }))
    await page.goto('http://127.0.0.1:4358/fixture')
    const rows = []
    for (let i = 0; i < items.length; i += 15) {
      const group = items.slice(i, i + 15).map((item) => {
        const { section, series: key, subject, operation } = item
        const id = published ? publicIDs.get(item.id) : item.id
        const {
          alternatives: [impl],
        } = localize(item, locale, 'v8')
        const dir = root + '/demo/' + locale + '/' + id + '/' + impl.engine + '/'
        const version = releases?.get(locale + '/' + id)
        const files = published
          ? JSON.parse(
              readFileSync('public/library/' + locale + '/' + id + '/' + version + '/source.json'),
            ).files
          : null
        const read = (file) => (published ? files[file] : readFileSync(dir + file, 'utf8'))
        const js = read('main.js'),
          css = read('styles.css'),
          html = read('index.html').split('<body>')[1].split('</body>')[0]
        report.maxJsGzip = Math.max(report.maxJsGzip, gzipSync(js).length)
        const crop = published && width === 900 ? cardViewport(impl.engine, id) : undefined
        return { id, section, key, operation, subject, js, css, html, crop }
      })
      const results = await page.evaluate(exercise, group)
      for (const [index, result] of results.entries()) {
        const { html, css, js } = group[index]
        result.source = sha([html, css, js].join('\n'))
      }
      rows.push(...results)
      for (const { id, faults } of results)
        if (faults.length) {
          report.errors.push({ locale, id, faults })
          if (report.errors.length <= 12) console.log(locale, id, faults)
        }
      if (i % 450 === 0) console.log(locale, rows.length, report.errors.length, 'issues')
    }
    const same = Object.values(Object.groupBy(rows, (r) => r.visual.join('.')))
      .filter((x) => x.length > 1)
      .map((group) => group.map((r) => r.id))
    report.runs.push({ locale, width, rows, same })
    console.log(locale, rows.length, 'checked,', same.length, 'matching visual traces')
    writeFileSync(out + '/' + (sample ? 'sample' : 'series') + '.json', JSON.stringify(report))
    await page.close()
  }
} finally {
  await browser.close()
}
console.log(
  'Checks',
  report.runs.reduce((n, r) => n + r.rows.length, 0),
  'errors',
  report.errors.length,
  'max JS gzip',
  report.maxJsGzip,
)
assert.ok(report.maxJsGzip <= 90 * 1024)
assert.equal(report.errors.length, 0)
for (const run of report.runs) assert.deepEqual(run.same, [], run.locale + ' repeated visual traces')
