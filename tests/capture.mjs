import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

// Playwright injects a temporary "body {}" stylesheet on WebKit screenshots.
// Capture a composited frame instead, keeping the real CSP and all errors observable.
export async function capture(target, options = {}) {
  const page = typeof target.page === 'function' ? target.page() : target
  if (page.context().browser().browserType().name() !== 'webkit') return target.screenshot(options)
  const size = page.viewportSize()
  assert.ok(size)
  if (target !== page) await target.scrollIntoViewIfNeeded()
  await target.evaluate(async () => {
    await document.fonts.ready
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
  const box = target === page ? null : await target.boundingBox()
  assert.ok(target === page || box)
  const frame = Promise.withResolvers()
  await page.screencast.start({
    size,
    quality: 100,
    onFrame: ({ data }) => frame.resolve(data),
  })
  const timeout = setTimeout(() => frame.reject(new Error('Missing WebKit frame')), 5000)
  let bytes
  try {
    bytes = await frame.promise
  } finally {
    clearTimeout(timeout)
    await page.screencast.stop()
  }
  const image = sharp(bytes)
  const { width, height } = await image.metadata()
  assert.deepEqual({ width, height }, size)
  if (box) {
    const left = Math.ceil(box.x)
    const top = Math.ceil(box.y)
    image.extract({
      left,
      top,
      width: Math.floor(box.x + box.width) - left,
      height: Math.floor(box.y + box.height) - top,
    })
  }
  const png = await image.png().toBuffer()
  if (options.path) await writeFile(options.path, png)
  return png
}
