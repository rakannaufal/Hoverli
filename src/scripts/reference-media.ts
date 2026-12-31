import { height, width, videoFrame, movement } from '../lib/visual'
import { maxDuration, motionStep, type Signal } from '../lib/motion-review'

export type Crop = { x: number; y: number; w: number; h: number }
export const full: Crop = { x: 0, y: 0, w: 100, h: 100 }

// Inspect a bounded header before starting the browser decoder. Reject animation,
// unsupported containers and unusually large images instead of rasterizing them.
export function dimensions(type: string, header: Uint8Array): [number, number] {
  const data = new DataView(header.buffer, header.byteOffset, header.byteLength)
  const marker = (offset: number, text: string) =>
    [...text].every((c, index) => header[offset + index] === c.charCodeAt(0))
  if (
    type === 'image/png' &&
    data.getUint32(0) === 0x89504e47 &&
    data.getUint32(4) === 0x0d0a1a0a &&
    marker(12, 'IHDR')
  ) {
    for (let i = 8; i + 8 <= header.length; i += data.getUint32(i) + 12) {
      if (marker(i + 4, 'acTL')) throw Error('format')
      if (marker(i + 4, 'IDAT')) return [data.getUint32(16), data.getUint32(20)]
    }
  }
  if (type === 'image/jpeg' && data.getUint16(0) === 0xffd8) {
    for (let i = 2; i + 9 <= header.length && header[i] === 255;) {
      const tag = header[i + 1]
      if (tag === 0xc0 || tag === 0xc1 || tag === 0xc2)
        return [data.getUint16(i + 7), data.getUint16(i + 5)]
      if (tag === 0xda || tag === 0xd9) break
      i += 2 + data.getUint16(i + 2)
    }
  }
  if (type === 'image/webp' && marker(0, 'RIFF') && marker(8, 'WEBP')) {
    if (marker(12, 'VP8X') && !(data.getUint8(20) & 2))
      return [1 + (data.getUint32(24, true) & 0xffffff), 1 + (data.getUint32(27, true) & 0xffffff)]
    if (marker(12, 'VP8L') && header[20] === 47) {
      const bits = data.getUint32(21, true)
      return [1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff)]
    }
    if (marker(12, 'VP8 ')) return [data.getUint16(26, true) & 0x3fff, data.getUint16(28, true) & 0x3fff]
  }
  throw Error('format')
}

function checkSize(w: number, h: number, limit: number) {
  if (Math.min(w, h) < 16 || Math.max(w, h) > 8192 || w * h > limit) throw Error('dimensions')
}
export async function picture(file: File, signal: AbortSignal) {
  if (!file.size || file.size > 8 * 1024 * 1024) throw Error('size')
  const header = new Uint8Array(await file.slice(0, 256 * 1024).arrayBuffer())
  const [w, h] = dimensions(file.type, header)
  checkSize(w, h, 16000000)
  signal.throwIfAborted()
  const bitmap = await createImageBitmap(file)
  try {
    signal.throwIfAborted()
    checkSize(bitmap.width, bitmap.height, 16000000)
    const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height))
    const preview = document.createElement('canvas')
    preview.width = Math.round(bitmap.width * scale)
    preview.height = Math.round(bitmap.height * scale)
    const context = preview.getContext('2d')
    if (!context) throw Error('format')
    context.fillStyle = 'white'
    context.fillRect(0, 0, preview.width, preview.height)
    context.drawImage(bitmap, 0, 0, preview.width, preview.height)
    return preview
  } finally {
    bitmap.close()
  }
}

export function sampleFrame(source: HTMLCanvasElement | HTMLVideoElement, crop: Crop = full) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw Error('format')
  const w = (source instanceof HTMLVideoElement ? source.videoWidth : source.width) / 100
  const h = (source instanceof HTMLVideoElement ? source.videoHeight : source.height) / 100
  context.drawImage(source, crop.x * w, crop.y * h, crop.w * w, crop.h * h, 0, 0, width, height)
  return context.getImageData(0, 0, width, height).data
}

function ready(video: HTMLVideoElement, type: 'loadedmetadata' | 'seeked', signal: AbortSignal) {
  signal.throwIfAborted()
  return new Promise<void>((resolve, reject) => {
    const finish = () => {
      clearTimeout(timer)
      video.removeEventListener(type, done)
      video.removeEventListener('error', fail)
      signal.removeEventListener('abort', fail)
    }
    const done = () => {
      finish()
      resolve()
    }
    const fail = () => {
      finish()
      reject(Error('format'))
    }
    const timer = setTimeout(fail, 6000)
    video.addEventListener(type, done)
    video.addEventListener('error', fail)
    signal.addEventListener('abort', fail)
  })
}

export async function recording(
  file: File,
  video: HTMLVideoElement,
  signal: AbortSignal,
  progress: (percent: number) => void,
) {
  if (!file.size || file.size > 20 * 1024 * 1024) throw Error('size')
  const bytes = new DataView(await file.slice(0, 12).arrayBuffer())
  const valid =
    (file.type === 'video/mp4' && bytes.getUint32(4) === 0x66747970) ||
    (file.type === 'video/webm' && bytes.getUint32(0) === 0x1a45dfa3)
  if (!valid || !video.canPlayType(file.type)) throw Error('format')
  signal.throwIfAborted()
  const url = URL.createObjectURL(file)
  signal.addEventListener(
    'abort',
    () => {
      video.pause()
      video.removeAttribute('src')
      video.load()
      URL.revokeObjectURL(url)
    },
    { once: true },
  )
  video.muted = true
  video.playsInline = true
  video.preload = 'metadata'
  video.src = url
  await ready(video, 'loadedmetadata', signal)
  if (!Number.isFinite(video.duration) || video.duration < 0.5 || video.duration * 1000 > maxDuration)
    throw Error('duration')
  const duration = Math.round(video.duration * 1000)
  checkSize(video.videoWidth, video.videoHeight, 2073600)
  const samples: Signal[] = []
  let previous: Uint8Array | undefined
  const steps = Math.ceil(duration / motionStep)
  for (let i = 0; i <= steps; i++) {
    signal.throwIfAborted()
    const time = Math.min(i * motionStep, duration - 1) / 1000
    video.currentTime = time
    await ready(video, 'seeked', signal)
    const frame = videoFrame(sampleFrame(video))
    // Keep interval boundaries intact when either endpoint is unavailable.
    if (i > 0) samples.push(previous && frame ? movement(previous, frame) : 'still')
    previous = frame
    progress(Math.round((i * 100) / steps))
  }
  video.currentTime = 0
  video.controls = true
  return { duration, samples }
}
