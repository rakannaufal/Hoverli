// Capture versioned standalone packages. Discrete controls hold their real
// states. Continuous scenes are sampled by their own timeline or range input.
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { join } from 'node:path'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import { expansion } from '../examples/expansion/index.mjs'
import { retired } from '../examples/selection.mjs'
import { variations } from '../examples/v8/release.mjs'
import { actionFrames, variationFrames } from './variation-frames.mjs'
import { buildPackage, localize } from './manifest.mjs'
import { provenance } from './provenance.mjs'

const scenarios = process.argv.includes('--variations')
const queue = (
  scenarios ? variations.map((item) => ({ ...item, key: item.section + '-' + item.id })) : expansion
)
  .filter((item) => !retired[item.id])
  .filter((item) => !process.argv[2] || new RegExp(process.argv[2]).test(item.key))
  .flatMap((item) => ['id', 'en'].map((lang) => ({ item, lang })))
assert.ok(queue.length)
const workers = Number(process.env.EXPANSION_WORKERS || 2)
assert.ok(Number.isInteger(workers) && workers >= 1 && workers <= 4)
const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : { channel: 'chrome' },
)
const failures = []
const stats = []
// Each step selects a live control. Include the return path, scroll or pin
// so the gallery can distinguish each menu before the visitor opens it.
const menuSteps = {
  h310a: ['#day1', '[data-place="3"]', '#list1 [data-back]'],
  h311a: ['#day1', '[data-place="2"]', '[data-place="3"]'],
  h312a: ['[data-place="2 3"]', '#day1', '[data-place="3"]'],
  h313a: ['[data-place="0"]'],
  h314a: ['[data-place="1"]', '[data-place="3"]', '[data-place="0"]'],
  h315a: ['#labels', '[data-place="2"]', '#labels'],
  h316a: ['#pin', '[data-place="3"]', '#drawer'],
}
function writeMedia(path, bytes) {
  const temp = path + '.tmp-' + process.pid
  writeFileSync(temp, bytes)
  renameSync(temp, path)
}
function encode(images, still, crf = 24) {
  const input = Buffer.concat(images)
  return new Promise((resolve, reject) => {
    const args = [
      '-loglevel',
      'error',
      '-threads',
      '1',
      '-f',
      'image2pipe',
      '-framerate',
      '15',
      '-i',
      'pipe:0',
      '-an',
    ]
    const zoom =
      "zoompan=z='1+.13*sin(on*PI/31)*sin(on*PI/31)':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=32:s=900x480:fps=15"
    if (still) args.push('-vf', zoom)
    // At the card's display size a full-resolution particle field aliases
    // aggressively. Low-pass only exceptionally dense clips, then encode at
    // the normal frame size. Keep every frame and the same playback timing.
    else if (crf >= 34) args.push('-vf', 'scale=540:288:flags=area,scale=900:480:flags=bicubic')
    const ff = spawn('ffmpeg', [
      ...args,
      '-c:v',
      'libx264',
      '-preset',
      crf >= 34 ? 'medium' : 'veryfast',
      '-threads',
      '1',
      '-crf',
      String(crf),
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      'frag_keyframe+empty_moov+default_base_moof',
      '-f',
      'mp4',
      'pipe:1',
    ])
    const chunks = []
    let error = ''
    ff.stdout.on('data', (chunk) => chunks.push(chunk))
    ff.stderr.on('data', (b) => (error += b.toString()))
    ff.on('error', reject)
    ff.stdin.on('error', reject)
    ff.on('close', (code) => {
      if (code) return reject(Error(error))
      const result = Buffer.concat(chunks)
      if (result.length > 160 * 1024 && crf < 39) return resolve(encode(images, still, crf + 5))
      resolve(result)
    })
    ff.stdin.end(input)
  })
}
const desktop = { width: 900, height: 480 }
const mobile = { width: 390, height: 330 }
// A one-letter edit can be invisible on a small card, especially for accents.
// Show the selection, intermediate results and completed input in the real form.
async function editSample(field, step) {
  await field.evaluate(async (el, step) => {
    if (!el.dataset.example) throw Error('Missing example text')
    if (step === 1) {
      el.focus({ preventScroll: true })
      el.select()
    } else if (step === 7) {
      if (el.value !== el.dataset.example) throw Error('Incomplete example text')
      el.blur()
    } else {
      const letters = Array.from(el.dataset.example)
      el.value = letters.slice(0, Math.ceil((letters.length * (step - 2)) / 4)).join('')
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }
    await new Promise((resolve) => requestAnimationFrame(resolve))
    const root = document.documentElement
    if (root.scrollHeight > innerHeight + 1 || root.scrollWidth > innerWidth + 1)
      throw Error('Edit exceeds the preview viewport at step ' + step)
  }, step)
}
// An IntersectionObserver or a details toggle can add a photo after navigation.
// Wait for the active tile only. Preloading the rest would invalidate the demo.
async function visiblePhotos(page, id, advanced = false) {
  if (['e300a', 'e301a', 'e302a', 'e306a'].includes(id)) {
    const position = advanced ? 2 : 1
    await page.locator('.photo:nth-child(' + position + ')[data-ready]').waitFor()
    if (id === 'e301a') {
      await page.locator('.photo:nth-child(' + position + ')').evaluate(async (tile) => {
        const img = new Image()
        img.src = tile.dataset.src
        await img.decode()
      })
    }
  } else if (advanced && id === 'e308a') await page.locator('details[open] img').waitFor()
  else return
  await page.evaluate(async () => {
    await Promise.all([...document.images].filter((img) => img.src).map((img) => img.decode()))
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
}
async function matchesViewport(file, size) {
  if (typeof file === 'string' && !existsSync(file)) return false
  const { width, height } = await sharp(file).metadata()
  return width === size.width && height === size.height
}
async function savePoster(file, screenshot, prompt) {
  const expected = file.endsWith('-mobile.webp') ? mobile : desktop
  assert.ok(await matchesViewport(screenshot, expected), file)
  let result
  for (const quality of [86, 69, 53, 38, 25, 16]) {
    // Spend more encoding time only for dense illustrations at the final quality step.
    result = await sharp(screenshot)
      .webp({ quality, effort: quality === 16 ? 6 : 4 })
      .toBuffer()
    if (result.length < 32768) break
  }
  // Subpixel wire meshes can exceed the poster budget even at low quality.
  // Filter the still at display resolution without touching the interactive canvas.
  if (result.length >= 32768) {
    for (const sigma of [0.55, 0.75, 1]) {
      result = await sharp(screenshot).blur(sigma).webp({ quality: 24, effort: 6 }).toBuffer()
      if (result.length < 32768) break
    }
  }
  assert.ok(result.length < 32768, file)
  writeMedia(file, result)
  provenance(file, prompt)
}
async function capture(worker) {
  const path = '.local/expansion-media/' + worker
  mkdirSync(path, { recursive: true })
  const page = await browser.newPage({ viewport: desktop })
  const cdp = await page.context().newCDPSession(page)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('requestfailed', (r) => errors.push(r.url()))
  await page.route('**/*', (route) =>
    route.request().url().startsWith('file:') ? route.continue() : route.abort(),
  )
  const shot = async () =>
    Buffer.from(
      (await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 91, optimizeForSpeed: true }))
        .data,
      'base64',
    )
  while (queue.length) {
    const { lang, item } = queue.shift()
    const { id, key } = item
    try {
      const { summary, t, alternatives } = localize(item, lang)
      const { meta, contents } = await buildPackage(summary, alternatives[0], t, lang)
      const rev = meta.revision,
        clip = 'examples/clips/' + rev + '.mp4',
        poster = 'examples/posters/' + rev
      if (
        process.env.REFRESH_MEDIA !== '1' &&
        existsSync(clip) &&
        (await matchesViewport(poster + '.webp', desktop)) &&
        (await matchesViewport(poster + '-mobile.webp', mobile))
      )
        continue
      for (const [name, buffer] of Object.entries(contents)) writeFileSync(join(path, name), buffer)
      await page.setViewportSize(desktop)
      await page.goto(pathToFileURL(join(path, 'index.html')).href + '?rev=' + rev + '#poster')
      assert.equal(await page.title(), summary.name + ' · ' + summary.title)
      await visiblePhotos(page, id)
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all([...document.images].filter((img) => img.src).map((img) => img.decode()))
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      })
      const check = async ({ width, height }) => {
        const layout = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth - innerWidth,
          controls: document.querySelectorAll('button,input,select,textarea,summary').length,
          height: document.documentElement.scrollHeight,
        }))
        assert.ok(
          layout.overflow <= 1 && layout.height <= height + 1,
          'Poster exceeds ' + width + '×' + height + ' ' + JSON.stringify(layout),
        )
        return layout
      }
      // Pointer zoom must show an off-centre target even in the still.
      const focus = item.section === 'X4.02' && item.subject === 4
      const moveCentre = async () => {
        const canvas = page.locator('canvas[tabindex]')
        for (const key of ['ArrowRight', 'ArrowRight', 'ArrowUp']) await canvas.press(key)
        await canvas.blur()
      }
      if (focus) await moveCentre()
      const wide = await check(desktop)
      const caption =
        'Original Hoverli browser rendering of ' +
        id +
        ' (' +
        lang +
        ', ' +
        meta.engine +
        '), source revision ' +
        rev +
        '. Captured by scripts/expansion-media.mjs.'
      const start = await shot()
      const still = item.mode === 'static'
      const frames = []
      if (scenarios) frames.push(...(await variationFrames(page, item, shot, start)))
      else if (still) frames.push(start)
      else {
        const auto = item.mode === 'auto'
        const range = await page.locator('#control[type=range]').count()
        const options =
          auto || range
            ? 0
            : await page.locator('.choices button[aria-pressed], .choice select option').count()
        const hold = ['p368a', 'p370a', 'p375a'].includes(id)
        const cycle = hold || ['h326a', 'h327a', 'k349a', 'p374a', 'p380a'].includes(id)
        const entry = page.locator('#entry[data-example]:is(textarea,[type=text],[type=search])')
        const editing = alternatives[0].html.includes('data-example') && (await entry.count()) === 1
        const steps = menuSteps[id]
        const samples = steps
          ? steps.length + 1
          : auto || range
            ? 32
            : editing
              ? 8
              : options >= 3 || cycle
                ? 4
                : 2
        for (let i = 0; i < samples; i++) {
          const p = i / (samples - 1)
          if (auto) await page.evaluate((v) => window.paint(v), p)
          else if (id === 'd373a') {
            const word = page.locator('.art canvas')
            const { width, height } = await word.boundingBox()
            await word.hover({
              position: {
                x: width * (0.5 - 0.46 * Math.cos(p * Math.PI)),
                y: height * (0.5 + 0.44 * Math.cos(p * Math.PI * 2)),
              },
            })
          } else if (range) {
            await page.evaluate(
              (v) => {
                const control = document.querySelector('#control')
                control.value = String(Math.round(v * Number(control.max || 100)))
                control.dispatchEvent(new Event('input', { bubbles: true }))
              },
              (1 - Math.cos(p * Math.PI)) / 2,
            )
            if (id === 'l471a' && i === 14) await page.locator('#pin').click()
          } else if (i && editing) await editSample(entry, i)
          else if (i && hold) {
            if (i === 1) {
              await page.locator('#go[data-hold]').focus()
              await page.keyboard.down('Space')
            } else if (i === 2) await page.waitForTimeout(440)
            else await page.keyboard.up('Space')
          } else if (steps && i) {
            const target = page.locator(steps[i - 1])
            await target.scrollIntoViewIfNeeded()
            await target.evaluate((node) => node.click())
            await page.evaluate(async () => {
              await Promise.all([...document.images].map((img) => img.decode()))
              await document.fonts.ready
            })
          } else if (i) {
            // Tap Tempo measures a real interval between consecutive activations.
            if (id === 'p380a' && i > 1) await page.waitForTimeout(480)
            const index = options >= 3 ? [0, Math.floor(options / 2), options - 1, 0][i] : 1
            await page.evaluate((index) => {
              const buttons = document.querySelectorAll('.choices button[aria-pressed]')
              if (buttons[index]) {
                buttons[index].click()
                return
              }
              const el =
                document.querySelector(
                  '#go,button[aria-pressed="false"],summary,input[type=checkbox]:not(:checked)',
                ) ||
                document.querySelector('#entry[data-example]') ||
                document.querySelector('button:not(:disabled),input,select,textarea')
              if (!el) throw Error('Missing action')
              if (el.tagName === 'SELECT') {
                el.selectedIndex = index
                el.dispatchEvent(new Event('change', { bubbles: true }))
              } else if (el.matches('textarea,input:not([type=checkbox],[type=radio])')) {
                if (!el.dataset.example) throw Error('An example value is required for this field')
                el.value = el.dataset.example
                el.dispatchEvent(new Event('input', { bubbles: true }))
              } else el.click()
            }, index)
            if (id === 'h328a') await page.locator('#go').press('Shift+p')
            if (id === 'j341a')
              await page.locator('.views[aria-busy=true]').waitFor({ state: 'hidden', timeout: 4000 })
            await visiblePhotos(page, id, true)
            await page.evaluate(async () => {
              await document.fonts.ready
            })
          }
          const slots = 32 / samples
          if (auto || range) frames.push(await shot())
          else if (!i) frames.push(...Array(slots).fill(start))
          else if (editing || hold) frames.push(...Array(slots).fill(await shot()))
          else frames.push(...(await actionFrames(page, shot, slots)))
        }
        assert.ok(
          frames.some((b) => !b.equals(frames[0])),
          'No visible change',
        )
        if (editing) {
          // At four frames per sample, verify an idle, selected, empty and edited field.
          const states = [frames[0], frames[4], frames[8], frames[28]]
          for (const [i, state] of states.entries())
            assert.ok(!states.slice(0, i).some((image) => image.equals(state)), 'Missing edit state')
        }
      }
      await page.setViewportSize(mobile)
      await page.reload()
      await visiblePhotos(page, id)
      await page.evaluate(async () => {
        await document.fonts.ready
        await Promise.all([...document.images].filter((img) => img.src).map((img) => img.decode()))
        await new Promise((r) => requestAnimationFrame(r))
      })
      if (focus) await moveCentre()
      const narrow = await check(mobile)
      const mobileImage = await page.screenshot({
        clip: { x: 0, y: 0, ...mobile },
        animations: 'disabled',
        scale: 'css',
      })
      const [video] = await Promise.all([
        encode(frames, still),
        savePoster(poster + '.webp', start, caption),
        savePoster(poster + '-mobile.webp', mobileImage, caption),
      ])
      assert.ok(
        video.length <= 160 * 1024 && video.length > 1000,
        id + ' clip: ' + video.length + ' bytes',
      )
      assert.deepEqual(errors, [])
      stats.push({ key, id, lang, rev, wide, narrow })
      writeMedia(clip, video)
      if (stats.length % 50 === 0) console.log(stats.length, 'captured', key, lang, queue.length, 'left')
    } catch (e) {
      failures.push(key)
      console.error('Failed', key, id, lang, String(e).slice(0, 280))
    } finally {
      errors.length = 0
    }
  }
  await page.close()
}
mkdirSync('examples/posters', { recursive: true })
mkdirSync('examples/clips', { recursive: true })
try {
  await Promise.all(
    Array.from({ length: workers }, (_, i) => capture((process.argv[3] || 'batch') + '-' + i)),
  )
} finally {
  await browser.close()
  const log = 'test-results/expansion-' + (process.argv[3] || 'batch') + '.json'
  mkdirSync('test-results', { recursive: true })
  writeFileSync(log, JSON.stringify({ stats, failures }))
}
console.log(stats.length, 'captured', failures.length, 'failed')
assert.deepEqual(failures, [])
