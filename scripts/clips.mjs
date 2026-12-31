// Record the same localized, versioned documents used by the isolated player.
import { chromium } from 'playwright'
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { cardViewport } from '../examples/engines.mjs'
import { interactions } from '../examples/interactions/index.mjs'
import { curated } from '../examples/v8/release.mjs'

import { exercise } from '../examples/interactions/exercise.mjs'

const interactionKeys = new Map(interactions.map(({ id, key }) => [id, key]))
const root = 'examples/clips'
const previews = process.env.CLIP_PREVIEWS || '.preview'
function saveClip(file, bytes) {
  const part = file + '.tmp-' + process.pid
  writeFileSync(part, bytes)
  renameSync(part, file)
}
mkdirSync(root, { recursive: true })
const cards = JSON.parse(
  readFileSync(process.env.CLIP_MANIFEST_STDIN === '1' ? 0 : '.generated/examples.json', 'utf8'),
)
const jobs = cards
  .flatMap(({ detail }) =>
    detail.implementations.map(({ revision, engine }) => ({
      ...detail,
      revision,
      engine,
      file: root + '/' + revision + '.mp4',
    })),
  )
  .filter((j) => !process.env.CLIP_ENGINE || process.env.CLIP_ENGINE.split(',').includes(j.engine))
  .filter((j) => (process.argv.length > 2 ? process.argv.slice(2).includes(j.id) : !existsSync(j.file)))
const frames = 32
const fps = 15
const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : { channel: 'chrome' },
)
const failures = []
const recentCaptures = new Map()
const selected = new Set(curated.map((demo) => demo.id))
// Exercise the actual controls. Each frame number denotes a change of intent;
// CSS and Web Animations interpolate the intervening states.
const threePages = { 3: 'nav button:nth-of-type(2)', 13: 'nav button:nth-of-type(3)', 24: 'nav button' }
const otherRows = { 3: 'nav a:nth-of-type(2)', 15: 'nav a:nth-of-type(3)' }
const addTwice = { 3: 'button:nth-of-type(2)', 12: 'button:nth-of-type(2)', 22: 'button' }
const coordinates = { 3: [22, 68], 12: [75, 27], 21: [62, 76], 28: [50, 50] }
const actions = {
  c17a: { 3: 'label input', 12: 'label:nth-of-type(2) input', 21: 'label:nth-of-type(3) input' },
  c25b: { 2: 'section input', 6: 'section:nth-of-type(2) input', 10: 'section input' },
  c66a: { 4: '.stage button:nth-of-type(2)', 13: '.stage button:nth-of-type(3)', 23: '.stage button' },
  c71a: addTwice,
  d09a: { 5: '#go', 15: '#go', 25: '#go' },
  d91a: { 3: 'button:nth-of-type(2)', 12: 'button:nth-of-type(2)', 22: 'button' },
  e05a: { 3: 'button:nth-of-type(2)', 18: 'button' },
  f33a: { 4: '.soft', 20: '.soft' },
  g01a: otherRows,
  g01b: otherRows,
  g98a: { 4: '.cards button:nth-of-type(2)', 12: '.cards button:nth-of-type(3)', 21: '#go' },
  h01a: { 4: '#tab1', 20: '#tab0' },
  h03a: threePages,
  h04a: threePages,
  h07a: threePages,
  h40a: { 3: '#more', 13: '#formats button:last-child', 22: '#go' },
  h51a: { 3: 'summary', 16: 'a[href="#print"]', 25: 'summary' },
  i01a: { 3: 'details:nth-of-type(2) summary', 17: 'details summary' },
  j08a: { 3: 'button:last-child', 9: 'button:last-child', 15: 'button:last-child', 24: 'button' },
  j30a: { 3: 'button:nth-of-type(2)', 14: 'button:nth-of-type(3)', 25: 'button' },
  k01a: { 3: 'input', 15: 'label:nth-of-type(2) input' },
  l04a: { 3: 'li input', 15: '#all', 25: '#all' },
  m77a: { 3: '#go', 8: '#connection' },
  r05a: { 3: '#go', 16: '#go' },
  s12a: { 2: '#go', 16: '#go' },
  t25a: { 3: '[data-point=p1]', 15: '[data-point=p2]' },
  t39a: { 2: '#go', 17: '#go' },
  e602a: { 3: '#action', 18: '#back' },
  a603a: { 3: '#p1', 16: '#p2' },
  d606a: { 3: '#action', 18: '#action' },
  d607a: { 3: 'button' },
  c609a: { 1: '#action' },
  h610a: { 3: '#action', 18: '#back' },
  h611a: { 3: '#tab1', 15: '#tab2', 25: '#tab0' },
  h612a: { 3: '#p2', 17: '#p1' },
  g619a: { 3: '#n0', 17: '#n3' },
  d625a: { 3: '#action', 17: '#action' },
  c628a: { 3: '#action', 19: '#action' },
  c629a: { 3: '#action' },
  h632a: { 3: '#list button', 13: '#sort', 22: '#back' },
  h639a: { 3: '#chapter', 12: '#action', 23: '#next' },
}

// Stop typing between requests. Dispatching input for every identical frame
// would keep resetting debounce timers and hide intermediate or final results.
const typing = {
  c25a: { 3: 'B', 20: 'Ba' },
  j01a: { 3: 'reader@', 15: 'reader@example.test' },
  j02a: { 3: 'B', 7: 'Ba', 11: 'Ban', 20: 'Bandung' },
  j92a: { 1: 'dara', 21: 'maya' },
  j102a: { 3: 'Hover', 10: 'Hoverli' },
  k02a: { 3: 'p', 11: 'pa', 24: '' },
  k78a: { 2: 'A', 9: 'B' },
  k79a: { 3: 'a' },
}

async function dragPath(page, id) {
  const order = id === 'f01a'
  const target = await page
    .locator(order ? 'li b' : '.tile')
    .first()
    .boundingBox()
  const bounds = await page.locator(order ? 'li:last-child' : '.pad').boundingBox()
  assert.ok(target && bounds, id)
  const x = target.x + target.width / 2
  const y = target.y + target.height / 2
  const flick = id === 'f47a'
  const end = flick ? 10 : 22
  const dx = order ? 0 : bounds.width * (flick ? 0.55 : 1)
  const dy = order ? bounds.y + bounds.height / 2 - y : flick ? 0 : bounds.height
  return async (i) => {
    if (i === 3) {
      await page.mouse.move(x, y)
      await page.mouse.down()
    } else if (i > 3 && i <= end) {
      const fraction = (i - 3) / (end - 3)
      const progress = flick ? fraction ** 2 : (1 - Math.cos(Math.PI * fraction)) / 2
      await page.mouse.move(x + dx * progress, y + dy * progress)
      if (i === end) await page.mouse.up()
    }
  }
}

async function sampleScene(page, job, i, t) {
  const input = typing[job.id]
  if (input) {
    if (Object.hasOwn(input, i)) {
      await page.locator('input,textarea').fill(input[i])
      if (job.id === 'j01a') await page.keyboard.press('Tab')
    }
    return
  }
  const clicks = actions[job.id]
  if (clicks) {
    const selector = clicks[i]
    if (selector)
      await page
        .locator(selector)
        .first()
        .evaluate((button) => button.click())
    return
  }
  if (job.previewMode === 'auto') {
    await page.evaluate((phase) => window.paint(phase), t)
    return
  }
  await page.locator('#level').evaluate(
    (range, position) => {
      const start = Number(range.min)
      range.valueAsNumber = start + (Number(range.max || 100) - start) * position
      range.dispatchEvent(new Event('input', { bubbles: true }))
    },
    (1 - Math.cos(t * Math.PI)) / 2,
  )
}
// Canvas scrubbers draw synchronously for an explicit phase. Copy the actual
// illustration before the GL back buffer is discarded, without repeatedly
// compositing controls outside the card's crop.
async function recordCanvas(page, engine) {
  const region = cardViewport(engine)
  if (
    !region ||
    !['webgl', 'ogl', 'pixi', 'babylon', 'canvas', 'particles', 'curtains', 'three'].includes(engine)
  )
    return []
  // The particle library inserts the canvas before its asynchronous load resolves.
  if (engine === 'particles')
    await page.waitForFunction(() => typeof scene !== 'undefined' && scene?.particles.count > 0)
  await page.waitForFunction(
    () => typeof window.render === 'function' && document.querySelector('.stage canvas')?.width > 0,
  )
  const encoded = await page.evaluate(
    ({ frames, region, engine }) => {
      // tsParticles transfers the visible canvas to an OffscreenCanvas. The
      // DOM copy only updates on the next paint and would repeat stale pixels.
      const source =
        engine === 'particles' ? scene.canvas.renderCanvas : document.querySelector('.stage canvas')
      const output = document.createElement('canvas')
      output.width = 900
      output.height = 480
      const ctx = output.getContext('2d')
      const scale = Math.min(region.width / source.width, region.height / source.height)
      const w = source.width * scale,
        h = source.height * scale
      const images = []
      for (let i = 0; i < frames; i++) {
        const t = Math.min(1, Math.max(0, (i - 2) / (frames - 7)))
        window.render((1 - Math.cos(t * Math.PI)) / 2)
        ctx.fillStyle = getComputedStyle(document.querySelector('.stage')).backgroundColor
        ctx.fillRect(0, 0, 900, 480)
        ctx.drawImage(source, (900 - w) / 2, region.top + (region.height - h) / 2, w, h)
        images.push(output.toDataURL('image/jpeg', 0.9).split(',')[1])
      }
      return images
    },
    { frames, region, engine },
  )
  return encoded.map((image) => Buffer.from(image, 'base64'))
}
async function capture() {
  const p = await browser.newPage({ viewport: { width: 900, height: 480 }, deviceScaleFactor: 1 })
  const cdp = await p.context().newCDPSession(p)
  let paused = false
  let installed = false
  const errors = []
  p.on('pageerror', (err) => errors.push(err.message))
  await p.route('**/*', (route) =>
    route.request().url().startsWith('file:') ? route.continue() : route.abort(),
  )
  while (jobs.length) {
    const job = jobs.shift()
    const { id, locale, revision, trigger, previewMode, file } = job
    const scene = selected.has(id)
    const interaction = interactionKeys.get(id)
    errors.length = 0
    try {
      // Drive short JS timelines with frame time instead of losing frames when
      // the encoder shares CPU with Chrome. Leave native CSS timing alone.
      const clocked =
        Boolean(interaction) ||
        id === 'c628a' ||
        id === 'm77a' ||
        (job.engine === 'gsap' && previewMode === 'auto') ||
        ['animejs', 'lottie', 'mojs', 'popmotion', 'spring', 'tweenjs', 'typedjs'].includes(job.engine)
      const keyframes = job.engine === 'animatecss'
      if (clocked && !paused) {
        if (!installed) {
          await p.clock.install()
          installed = true
        }
        await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 2000))
        paused = true
      } else if (paused && !clocked) {
        await p.clock.resume()
        paused = false
      }
      await p.mouse.move(0, 0)
      const url = pathToFileURL(previews + '/' + locale + '/' + id + '/' + revision + '/index.html')
      if (keyframes || scene) url.hash = 'poster'
      await p.goto(url.href)
      await p.evaluate(async () => {
        await document.fonts.ready
        await Promise.all([...document.images].filter((img) => img.src).map((img) => img.decode()))
      })
      const shots = scene || interaction ? [] : await recordCanvas(p, job.engine)
      const draggable = ['f01a', 'f46a', 'f47a'].includes(id)
      const drag = draggable ? await dragPath(p, id) : undefined
      if (job.engine === 'barba' || keyframes) {
        await p.evaluate(async (entrance) => {
          document.querySelector('#go').click()
          await new Promise((resolve) => requestAnimationFrame(resolve))
          // The entrance starts on the second paint. Freeze it before capturing
          // so a busy compositor cannot skip the entire animation.
          if (entrance) await new Promise((resolve) => requestAnimationFrame(resolve))
          const motion = document.getAnimations()
          if (!motion.length) throw Error('Missing preview animation')
          for (const anim of motion) anim.pause()
        }, keyframes)
      }
      const start = performance.now()
      for (let i = 0; shots.length < frames; i++) {
        const t = Math.min(1, Math.max(0, (i - 2) / (frames - 7)))
        if (interaction) {
          // Map the full sequence to the clip without skipping discrete inputs.
          const end = Math.round(((i + 1) * 90) / frames)
          for (let sample = Math.round((i * 90) / frames); sample < end; sample++)
            await p.evaluate(exercise, { engine: interaction, i: sample })
        } else if (id === 'p09a') {
          // A programmatic click is a keyboard activation and resets to the center.
          if (coordinates[i]) {
            const [x, y] = coordinates[i]
            const box = await p.locator('#go').boundingBox()
            await p.mouse.click(box.x + (x * box.width) / 100, box.y + (y * box.height) / 100)
            assert.equal(await p.locator('output').innerText(), `X ${x} · Y ${y}`)
          }
        } else if (drag) {
          await drag(i)
        } else if (scene || actions[id] || typing[id]) {
          await sampleScene(p, job, i, t)
        } else if (keyframes) {
          await p.evaluate(
            (time) => {
              for (const animation of document.getAnimations()) animation.currentTime = time
            },
            (i * 1000) / fps,
          )
        } else if (job.engine === 'barba') {
          await p.evaluate((phase) => {
            for (const anim of document.getAnimations())
              anim.currentTime = anim.effect.getTiming().duration * phase
          }, t)
        } else if (previewMode === 'static') {
          // Show typography at reading size, without animating static specimens.
          await cdp.send('Emulation.setPageScaleFactor', {
            pageScaleFactor: 1 + 0.3 * Math.sin(Math.PI * t) ** 2,
          })
        } else if (id === 'd25a' && i === 4) {
          await p.click('#go')
        } else if (previewMode !== 'auto') {
          if (trigger === 'hover') {
            const target = await p.evaluate(
              ({ id, t }) => {
                const el =
                  document.querySelector(id === 'o02a' ? 'main > div' : '.stage, #go, button') ||
                  document.body
                const b = el.getBoundingClientRect()
                return [
                  b.x + b.width * (0.12 + t * 0.76),
                  b.y + b.height * (0.5 - 0.18 * Math.sin(t * Math.PI * 2)),
                ]
              },
              { id, t },
            )
            if (i >= 20 && ['p25a', 'c57a', 'p55a', 'p35a'].includes(id)) await p.mouse.move(0, 0)
            else if (i >= 2) await p.mouse.move(...target)
            if (id === 'p35a' && i === 17) await p.mouse.click(...target)
            if (id === 'b55a' && i === 25) await p.click('#go')
            if (id === 'p55a' && (i === 11 || i === 24)) await p.click('#go')
          } else if (trigger === 'focus') {
            if (i === 3 || i === 14 || i === 24) await p.keyboard.press('Tab')
          } else {
            await p.evaluate(
              ({ trigger, t, i, id }) => {
                if (trigger === 'scroll') {
                  const height = document.documentElement.scrollHeight - innerHeight
                  // Chat history begins at the newest message. Returning to the top loads older rows.
                  if (id === 'a77a' && t > 0.6) return
                  const position = id === 'a77a' ? 1 - Math.min(1, t * 1.8) : t
                  scrollTo({
                    top: (height * (1 - Math.cos(position * Math.PI))) / 2,
                    behavior: 'instant',
                  })
                  return
                }
                const find = (sel) =>
                  [...document.querySelectorAll(sel)].find(
                    (el) => el.getClientRects().length && !el.disabled,
                  )
                const range = find('input[type=range]')
                if (range && ['drag', 'input'].includes(trigger)) {
                  const low = Number(range.min || 0)
                  range.value = String(
                    low + ((Number(range.max || 100) - low) * (1 - Math.cos(t * Math.PI))) / 2,
                  )
                  range.dispatchEvent(new Event('input', { bubbles: true }))
                  if (i === 27) range.dispatchEvent(new Event('change', { bubbles: true }))
                  return
                }
                const field = find('input:not([type=checkbox],[type=radio]),textarea')
                if (id === 'j01b') {
                  if (i === 5 || i === 18) {
                    field.value = i === 5 ? '2027-03-22' : '2027-03-20'
                    find('button').click()
                  }
                  return
                }
                if (field && trigger === 'input' && !field.readOnly) {
                  field.focus()
                  const value =
                    field.type === 'date'
                      ? '2027-03-20'
                      : field.type === 'email'
                        ? 'sky@example.test'
                        : field.type === 'number'
                          ? '125'
                          : 'Bandung'
                  field.value =
                    field.type === 'date' ? value : value.slice(0, Math.floor(t * value.length * 1.6))
                  field.dispatchEvent(new Event('input', { bubbles: true }))
                  if (i === 25) field.dispatchEvent(new Event('change', { bubbles: true }))
                  return
                }
                if (i !== 4) return
                if (id === 'b01b') document.querySelector('input').checked = true
                const button =
                  find('#go') ||
                  find('input[type=radio]:not(:checked),a[href]:not([aria-current])') ||
                  find(
                    'button:not([aria-current],[aria-selected=true],[aria-pressed=true]),summary,input[type=checkbox],a[href]',
                  ) ||
                  find('button')
                if (button) {
                  button.focus()
                  button.click()
                } else {
                  const select = find('select')
                  if (select) {
                    select.selectedIndex = 1
                    select.dispatchEvent(new Event('change', { bubbles: true }))
                  }
                }
              },
              { trigger, t, i, id },
            )
          }
        }
        if (clocked)
          await p.clock.runFor(Math.round(((i + 1) * 1000) / fps) - Math.round((i * 1000) / fps))
        if (id === 'm77a' && i === frames - 1) {
          assert.equal(await p.locator('#connection').getAttribute('aria-pressed'), 'true')
          assert.deepEqual(
            await p.locator('ol li').allTextContents(),
            Array(2).fill(locale === 'id' ? 'Terkirim di demo' : 'Sent in demo'),
          )
        }
        if (id === 'c628a' && [6, 12, 16, 29].includes(i)) {
          assert.equal(
            await p.locator('progress').evaluate((bar) => bar.value),
            i === 6 ? 1 : i === 29 ? 3 : 2,
          )
          assert.equal(await p.locator('.failed').count(), i === 16 ? 1 : 0)
        }
        const shot = await cdp.send('Page.captureScreenshot', {
          format: 'jpeg',
          quality: 89,
          optimizeForSpeed: true,
        })
        shots.push(Buffer.from(shot.data, 'base64'))
        const wait = start + ((i + 1) * 1000) / fps - performance.now()
        // Native scroll timelines depend solely on the scroll offset.
        // CaptureScreenshot waits for composition. Time-based engines still run in real time.
        if (
          wait > 0 &&
          !clocked &&
          !keyframes &&
          (scene
            ? actions[id]
            : !['scrollcss', 'theatre', 'three', 'webgpu', 'waapi', 'barba'].includes(job.engine))
        )
          await sleep(wait)
      }
      assert.deepEqual(errors, [])
      const unique = new Set(shots.map((b) => b.length)).size
      assert.ok(unique > 1, 'No change recorded for ' + id)
      const framesBuffer = Buffer.concat(shots)
      // Localized documents can render identical illustrations. Only reuse the
      // encode if every frame of this same example was captured byte-for-byte.
      const fingerprint = createHash('sha256').update(framesBuffer).digest('hex')
      const previous = recentCaptures.get(id)
      if (previous?.fingerprint === fingerprint) {
        saveClip(file, previous.bytes)
        recentCaptures.delete(id)
        console.log(locale, id, revision, unique, previous.bytes.length, jobs.length)
        continue
      }
      const encode = (quality) =>
        spawnSync(
          'ffmpeg',
          [
            '-v',
            'error',
            '-f',
            'image2pipe',
            '-framerate',
            String(fps),
            '-i',
            'pipe:0',
            '-an',
            '-c:v',
            'libx264',
            '-preset',
            'veryfast',
            '-threads',
            '1',
            '-crf',
            String(quality),
            '-pix_fmt',
            'yuv420p',
            '-movflags',
            'frag_keyframe+empty_moov+default_base_moof',
            '-f',
            'mp4',
            'pipe:1',
          ],
          { input: framesBuffer, timeout: 20000, killSignal: 'SIGKILL', maxBuffer: 8 * 1024 * 1024 },
        )
      let mp4 = encode(22)
      for (const quality of [26, 29, 32, 35, 38]) {
        if (mp4.status !== 0 || mp4.stdout.length <= 160 * 1024) break
        mp4 = encode(quality)
      }
      if (mp4.error) throw mp4.error
      assert.equal(mp4.status, 0, mp4.stderr?.toString())
      assert.ok(mp4.stdout.length > 1000)
      assert.ok(mp4.stdout.length <= 160 * 1024)
      saveClip(file, mp4.stdout)
      recentCaptures.set(id, { fingerprint, bytes: mp4.stdout })
      if (recentCaptures.size > 8) recentCaptures.delete(recentCaptures.keys().next().value)
      console.log(locale, id, revision, unique, mp4.stdout.length, jobs.length)
    } catch (err) {
      await p.mouse.up().catch(() => {})
      failures.push(id)
      console.error(locale, id, err)
    }
  }
  await p.close()
}
try {
  const workers = Number(process.env.CLIP_WORKERS || 3)
  assert.ok(Number.isInteger(workers) && workers >= 1 && workers <= 4)
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, capture))
} finally {
  await browser.close()
}
assert.deepEqual(failures, [])
