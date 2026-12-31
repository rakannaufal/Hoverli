// Work on small, opaque frames only. No text recognition, face detection or network access.
export const width = 96
export const height = 64
const length = width * height
const color = (bytes: Uint8ClampedArray, i: number) =>
  ((bytes[i * 4] ?? 0) >> 4) * 256 + ((bytes[i * 4 + 1] ?? 0) >> 4) * 16 + ((bytes[i * 4 + 2] ?? 0) >> 4)

// Count solid rectangular foreground islands and repeated horizontal boundaries.
function layout(frame: Uint8ClampedArray, background: number) {
  const mask = new Uint8Array(length)
  const queue: number[] = []
  const tops: number[] = []
  const bottoms: number[] = []
  for (let i = 0; i < length; i++) {
    const value = color(frame, i)
    const difference =
      Math.abs((value >> 8) - (background >> 8)) +
      Math.abs(((value >> 4) & 15) - ((background >> 4) & 15)) +
      Math.abs((value & 15) - (background & 15))
    if (difference >= 2) mask[i] = 1
  }
  function visit(i: number) {
    if (!mask[i]) return
    mask[i] = 0
    queue.push(i)
  }
  for (let i = 0; i < length; i++) {
    if (!mask[i]) continue
    visit(i)
    let left = width,
      right = 0,
      top = height,
      bottom = 0,
      area = 0
    while (queue.length) {
      const pixel = queue.pop()
      if (pixel === undefined) break
      const x = pixel % width,
        y = Math.floor(pixel / width)
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
      area++
      if (x > 0) visit(pixel - 1)
      if (x < width - 1) visit(pixel + 1)
      visit(pixel - width)
      visit(pixel + width)
    }
    const boxWidth = right - left + 1,
      boxHeight = bottom - top + 1
    if (boxWidth < 6 || boxHeight < 4 || area < 0.74 * boxWidth * boxHeight) continue
    tops.push(top)
    bottoms.push(bottom)
  }
  const aligned = (rows: number[]) =>
    rows.filter((value, i) => rows.some((other, j) => i !== j && Math.abs(other - value) <= 1)).length
  return { count: tops.length, aligned: aligned(tops) + aligned(bottoms) >= tops.length * 1.25 }
}

export function appearance(frame: Uint8ClampedArray) {
  if (frame.length !== length * 4) throw Error('size')
  const histogram = new Map<number, number>()
  const border = new Map<number, number>()
  let borderPeak = 0,
    borderTone = 0
  let background = 0,
    peak = 0,
    dark = 0,
    colorPixels = 0,
    gentle = 0,
    edges = 0
  let min = 255,
    max = 0
  const gray = luminance(frame)
  for (let i = 0; i < length; i++) {
    const key = color(frame, i)
    if (i < width || i >= length - width || i % width === 0 || i % width === width - 1) {
      const count = (border.get(key) ?? 0) + 1
      border.set(key, count)
      if (count > borderPeak) {
        borderPeak = count
        borderTone = key
      }
    }
    const count = (histogram.get(key) ?? 0) + 1
    histogram.set(key, count)
    if (count > peak) {
      background = key
      peak = count
    }
    const l = gray[i] ?? 0
    min = Math.min(min, l)
    max = Math.max(max, l)
    if (l < 43) dark++
    const r = frame[i * 4] ?? 0,
      g = frame[i * 4 + 1] ?? 0,
      b = frame[i * 4 + 2] ?? 0
    if (Math.max(r, g, b) - Math.min(r, g, b) > 55) colorPixels++
    const jump = Math.max(
      i % width ? Math.abs(l - (gray[i - 1] ?? l)) : 0,
      i >= width ? Math.abs(l - (gray[i - width] ?? l)) : 0,
    )
    if (jump > 55) edges++
    else if (jump >= 2 && jump <= 20) gentle++
  }
  if (max - min < 14 || peak > length * 0.985) return 'plain'
  const boxes = layout(frame, borderPeak > width + height ? borderTone : background)
  if (boxes.count >= 3) {
    if (colorPixels < length * 0.02 && edges < length * 0.05) return 'placeholder'
    return boxes.aligned ? 'aligned' : 'uneven'
  }
  if (dark > length * 0.035 && colorPixels > length * 0.18 && edges > length * 0.025) return 'contrast'
  if (colorPixels < length * 0.08 && gentle > length * 0.055 && edges < length * 0.025) return 'soft'
  if (colorPixels > length * 0.15 && gentle > length * 0.25 && edges < length * 0.015) return 'blend'
  if (gentle > length * 0.12 && edges > length * 0.004 && edges < length * 0.08) return 'blur'
  return 'unknown'
}

export function luminance(frame: Uint8ClampedArray) {
  const values = new Uint8Array(length)
  for (let i = 0; i < length; i++)
    values[i] =
      ((frame[i * 4] ?? 0) * 54 + (frame[i * 4 + 1] ?? 0) * 183 + (frame[i * 4 + 2] ?? 0) * 19) >> 8
  return values
}

// WebKit may finish a seek before the first presentable frame. In that case
// drawImage leaves the canvas transparent. A real black frame is still opaque.
export function videoFrame(pixels: Uint8ClampedArray) {
  if (pixels.length !== length * 4) throw Error('size')
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return luminance(pixels)
  return undefined
}

// Estimate dominant translation over a fixed central sample. Avoid classifying a blank
// half as pinned. Only compare halves when the still one contains visible structure.
export function movement(previous: Uint8Array, next: Uint8Array) {
  if (previous.length !== length || next.length !== length) throw Error('size')
  const changes: number[] = []
  let minX = width,
    maxX = 0,
    minY = height,
    maxY = 0
  let left = 0,
    right = 0,
    leftDetail = 0,
    rightDetail = 0,
    delta = 0
  for (let i = 0; i < length; i++) {
    const step = Math.abs((next[i] ?? 0) - (previous[i] ?? 0))
    if (step > 18) {
      changes.push(i)
      minX = Math.min(minX, i % width)
      maxX = Math.max(maxX, i % width)
      minY = Math.min(minY, Math.floor(i / width))
      maxY = Math.max(maxY, Math.floor(i / width))
    }
    const detail = i % width && Math.abs((previous[i] ?? 0) - (previous[i - 1] ?? 0)) > 24 ? 1 : 0
    delta += step
    if (i % width < width / 2) {
      left += step
      leftDetail += detail
    } else {
      right += step
      rightDetail += detail
    }
  }
  if (delta < length * 1.25 && changes.length < 10) return 'still'
  // An animated caption or button can occupy < 2% of the screen. Compare
  // changed pixels in long, narrow regions so a static page cannot drown it out.
  if (changes.length < length * 0.09) {
    const spanX = maxX - minX + 1,
      spanY = maxY - minY + 1
    const horizontal = spanX >= width / 3 && spanX > spanY * 2
    const vertical = spanY >= height / 2 && spanY > spanX * 2
    if (horizontal || vertical) {
      const stride = horizontal ? 1 : width
      const limit = horizontal ? width : height
      const active = changes.filter((i) => {
        const coordinate = horizontal ? i % width : Math.floor(i / width)
        return coordinate >= 8 && coordinate < limit - 8
      })
      const cost = (offset: number) =>
        active.reduce((sum, i) => sum + Math.abs((next[i] ?? 0) - (previous[i + offset] ?? 0)), 0)
      const baseline = cost(0)
      if (active.length >= 16)
        for (let shift = 1; shift <= 8; shift++) {
          if (Math.min(cost(shift * stride), cost(-shift * stride)) < baseline * 0.7)
            return horizontal ? 'horizontal' : 'vertical'
        }
    }
    if (delta < length * 1.25) return 'local'
  }
  const stillLeft = left < right * 0.12 && leftDetail > 40
  const stillRight = right < left * 0.12 && rightDetail > 40
  const start = stillLeft ? width / 2 : 10
  const end = stillRight ? width / 2 : width - 10
  const error = (offset: number) => {
    let total = 0
    for (let y = 10; y < height - 10; y += 2)
      for (let x = start; x < end; x += 2) {
        const i = x + y * width
        total += Math.abs((next[i] ?? 0) - (previous[i + offset] ?? 0))
      }
    return total
  }
  const baseline = error(0)
  let best = baseline,
    direction: 'horizontal' | 'vertical' = 'horizontal'
  for (let d = -10; d <= 10; d++) {
    if (d === 0) continue
    for (const offset of [d, d * width]) {
      const difference = error(offset)
      if (difference < best) {
        best = difference
        direction = offset === d ? 'horizontal' : 'vertical'
      }
    }
  }
  if (best < baseline * 0.72) {
    if (direction === 'vertical' && (stillLeft || stillRight)) return 'split'
    return direction
  }
  if (delta > length * 52) return 'cut'
  return 'local'
}
