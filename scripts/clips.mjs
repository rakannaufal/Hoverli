// Record the same localized, versioned documents used by the isolated player.
import { chromium } from 'playwright'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { cardViewport } from '../examples/engines.mjs'

const root = 'examples/clips'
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
  const p = await browser.newPage({ viewport: { width: 900, height: 480 }, deviceScaleFactor: 0.6 })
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
    errors.length = 0
    try {
      // Drive short JS timelines with frame time instead of losing frames when
      // the encoder shares CPU with Chrome. Leave native CSS timing alone.
      const clocked = ['lottie', 'mojs', 'spring'].includes(job.engine)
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
      await p.goto(pathToFileURL('.preview/' + locale + '/' + id + '/' + revision + '/index.html').href)
      await p.evaluate(() => document.fonts.ready)
      const shots = await recordCanvas(p, job.engine)
      if (job.engine === 'barba') {
        await p.evaluate(async () => {
          document.querySelector('#go').click()
          await new Promise((resolve) => requestAnimationFrame(resolve))
          const motion = document.getAnimations()
          if (!motion.length) throw Error('Missing navigation animation')
          for (const anim of motion) anim.pause()
        })
      }
      const start = performance.now()
      for (let i = 0; shots.length < frames; i++) {
        const t = Math.min(1, Math.max(0, (i - 2) / (frames - 7)))
        if (job.engine === 'barba') {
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
            if (i >= 2) await p.mouse.move(...target)
          } else if (trigger === 'focus') {
            if (i === 3 || i === 14 || i === 24) await p.keyboard.press('Tab')
          } else {
            await p.evaluate(
              ({ trigger, t, i, id }) => {
                if (trigger === 'scroll') {
                  const height = document.documentElement.scrollHeight - innerHeight
                  scrollTo({ top: (height * (1 - Math.cos(t * Math.PI))) / 2, behavior: 'instant' })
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
          !['scrollcss', 'theatre', 'three', 'webgpu', 'waapi', 'barba'].includes(job.engine)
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
        writeFileSync(file, previous.bytes)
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
      writeFileSync(file, mp4.stdout)
      recentCaptures.set(id, { fingerprint, bytes: mp4.stdout })
      if (recentCaptures.size > 8) recentCaptures.delete(recentCaptures.keys().next().value)
      console.log(locale, id, revision, unique, mp4.stdout.length, jobs.length)
    } catch (err) {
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
