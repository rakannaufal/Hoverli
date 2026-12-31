import { describe, expect, it } from 'vitest'
import sharp from 'sharp'
import { appearance, movement, height, width, videoFrame } from '../src/lib/visual'
import { segments } from '../src/lib/motion-review'
import { referenceCandidates } from '../src/lib/reference-context'
import { dimensions, picture, recording } from '../src/scripts/reference-media'
import { comparisons } from '../src/lib/recognition'
import source from '../examples/catalog.json'

const size = width * height
function grid(heights: number[], gray = false) {
  const bytes = new Uint8ClampedArray(size * 4).fill(255)
  for (const [column, split] of heights.entries()) {
    for (let y = 3; y < height - 3; y++) {
      if (Math.abs(y - split) < 3) continue
      for (let x = column * 30 + 3; x < column * 30 + 29; x++) {
        bytes.set(gray ? [222, 222, 222, 255] : [43, 101, 188, 255], (y * width + x) * 4)
      }
    }
  }
  return bytes
}
describe('local reference processing', () => {
  it('uses component and trigger to distinguish the same motion and can decline a guess', () => {
    const defaults = segments(500, ['horizontal', 'horizontal'])[0]?.patterns || []
    expect(referenceCandidates('horizontal', defaults, '')).toEqual(['E11', 'D23', 'B06'])
    expect(referenceCandidates('horizontal', defaults, 'type')).toEqual(['D23'])
    expect(referenceCandidates('horizontal', defaults, 'scroll')).toEqual(['A29'])
    expect(referenceCandidates('horizontal', defaults, 'photo')).toEqual(['E11', 'E01'])
    expect(referenceCandidates('local', [], 'pointer')).toContain('O02')
    expect(referenceCandidates('aligned', [], 'layout')).toContain('G06')
    expect(referenceCandidates('plain', ['N01'], 'layout')).toEqual([])
    expect(referenceCandidates('soft', ['N03'], 'photo')).toEqual([])
    expect(referenceCandidates('still', ['D23'], 'type')).toEqual([])
  })
  it('only suggests static patterns from color, contrast and layout', () => {
    expect(appearance(grid([]))).toBe('plain')
    expect(appearance(grid([32, 32, 32]))).toBe('aligned')
    expect(appearance(grid([20, 33, 42]))).toBe('uneven')
    expect(appearance(grid([32, 32, 32], true))).toBe('placeholder')
    expect(() => appearance(new Uint8ClampedArray(5))).toThrow('size')
  })
  it.each(['png', 'webp', 'jpeg'] as const)('reads %s dimensions before decoding', async (type) => {
    const bytes = await sharp(Buffer.from(grid([20, 30, 40])), { raw: { width, height, channels: 4 } })
      .toFormat(type)
      .toBuffer()
    expect(dimensions('image/' + type, bytes)).toEqual([width, height])
    expect(() => dimensions('image/svg+xml', bytes)).toThrow('format')
    expect(() => dimensions('image/png', Buffer.from('<svg/>'))).toThrow()
  })
  it('rejects animated images and oversized image headers before decoding', async () => {
    const raw = await sharp({ create: { width: 32, height: 32, channels: 3, background: 'blue' } })
      .png()
      .toBuffer()
    const acTL = Buffer.alloc(20)
    acTL.writeUInt32BE(8)
    acTL.write('acTL', 4)
    const animated = Buffer.concat([raw.subarray(0, 33), acTL, raw.subarray(33)])
    expect(() => dimensions('image/png', animated)).toThrow('format')
    const webp = Buffer.alloc(32)
    webp.write('RIFF')
    webp.write('WEBPVP8X', 8)
    webp[20] = 2
    expect(() => dimensions('image/webp', webp)).toThrow('format')
    raw.writeUInt32BE(8192, 16)
    raw.writeUInt32BE(8192, 20)
    const file = new File([new Uint8Array(raw)], 'invalid.png', { type: 'image/png' })
    await expect(picture(file, new AbortController().signal)).rejects.toThrow('dimensions')
  })
  it('rejects empty, oversized or cancelled recording reads before creating a video URL', async () => {
    const controller = new AbortController()
    // These cases return before the first DOM write or media load.
    const video: Pick<HTMLVideoElement, 'canPlayType'> = { canPlayType: () => 'probably' }
    const inspect = (file: File) =>
      recording(file, video as HTMLVideoElement, controller.signal, () => {})
    await expect(inspect(new File([], 'empty.mp4'))).rejects.toThrow('size')
    await expect(inspect({ size: 20 * 1024 * 1024 + 1 } as File)).rejects.toThrow('size')
    const file = new File([new Uint8Array(12)], 'ignored.mp4', { type: 'video/mp4' })
    await expect(inspect(file)).rejects.toThrow('format')
    controller.abort()
    const validHeader = new File(['0000ftypisom'], 'cancelled.mp4', { type: 'video/mp4' })
    await expect(inspect(validHeader)).rejects.toMatchObject({ name: 'AbortError' })
  })
  it('distinguishes an undecoded video frame from a real cut to black', () => {
    const pixels = new Uint8ClampedArray(size * 4)
    expect(videoFrame(pixels)).toBeUndefined()
    for (let i = 3; i < pixels.length; i += 4) pixels[i] = 255
    const black = videoFrame(pixels)
    expect(black).toBeDefined()
    if (black) expect(movement(new Uint8Array(size).fill(240), black)).toBe('cut')
    expect(() => videoFrame(new Uint8ClampedArray(0))).toThrow('size')
  })
  it('distinguishes motion axes, a static pane and no movement', () => {
    const original = Uint8Array.from({ length: size }, (_, i) =>
      Math.floor(128 + 120 * Math.sin(i * i * 0.931)),
    )
    const shift = (offset: number, half = false) =>
      original.map((value, i) =>
        half && i % width < width / 2 ? value : (original[(i + offset) % size] ?? 0),
      )
    expect(movement(original, original)).toBe('still')
    expect(movement(original, shift(5))).toBe('horizontal')
    expect(movement(original, shift(width * 4))).toBe('vertical')
    expect(movement(original, shift(width * 3, true))).toBe('split')
    expect(() => movement(new Uint8Array(0), original)).toThrow('size')
  })
  it('separates a small moving label and a scrolling strip from a noisy still frame', () => {
    const page = new Uint8Array(size).fill(222)
    const noisy = page.map((v, i) => v - (i % 2))
    expect(movement(page, noisy)).toBe('still')
    const label = page.slice()
    label.fill(164, width * 25 + 20, width * 25 + 38)
    expect(movement(page, label)).toBe('local')
    const band = page.slice()
    for (let i = 0; i < width * 3; i++) band[width * 17 + i] = (i * 31) % 256
    const shifted = band.map((v, i) => (i >= width * 17 && i < width * 20 ? (band[i + 4] ?? v) : v))
    expect(movement(band, shifted)).toBe('horizontal')
  })
  it('keeps timecodes bounded, stops at pauses and only suggests catalog names', () => {
    const result = segments(1748, [
      'vertical',
      'local',
      'vertical',
      'still',
      'vertical',
      'horizontal',
      'cut',
    ])
    expect(result.map(({ from, to }) => [from, to])).toEqual([
      [0, 750],
      [1000, 1250],
      [1250, 1500],
      [1500, 1748],
    ])
    expect(segments(1000, ['still', 'still', 'still', 'still'])).toEqual([])
    const ids = new Set(source.items.map(({ id }) => id))
    for (const lang of ['id', 'en'] as const) {
      for (const { options } of comparisons(lang))
        for (const id of Object.keys(options)) expect(ids.has(id), id).toBe(true)
    }
    for (const scene of result) for (const id of scene.patterns) expect(ids.has(id), id).toBe(true)
  })
})
