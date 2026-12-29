// QR version 1-L, byte mode, fixed checkerboard mask (0). Small local labels only.
export function encodeLabel(text) {
  if (!/^[ -~]{1,17}$/.test(text)) return null
  const bits =
    '0100' + binary(text.length, 8) + [...text].map((c) => binary(c.charCodeAt(0), 8)).join('') + '0000'
  const words = bits.match(/.{8}/g).map((byte) => Number.parseInt(byte, 2))
  for (let i = 0; words.length < 19; i++) words.push(i % 2 ? 17 : 236)
  const parity = Array(7).fill(0)
  for (const byte of words) {
    const lead = byte ^ parity.shift()
    parity.push(0)
    // Coefficients of the degree seven error-correction generator in GF(256).
    for (const [j, factor] of [127, 122, 154, 164, 11, 68, 117].entries())
      parity[j] ^= multiply(lead, factor)
  }
  const payload = [...words, ...parity].map((n) => binary(n, 8)).join('')
  const pixels = Array.from({ length: 21 }, () => Array(21).fill(null))
  for (const [x, y] of [
    [3, 3],
    [17, 3],
    [3, 17],
  ]) {
    for (let j = -4; j <= 4; j++)
      for (let i = -4; i <= 4; i++) {
        const dist = Math.max(Math.abs(i), Math.abs(j))
        if (pixels[y + j]?.[x + i] === null) pixels[y + j][x + i] = dist === 3 || dist < 2
      }
  }
  for (let i = 8; i < 13; i++) pixels[i][6] = pixels[6][i] = i % 2 === 0
  // Encoded format for level L, mask 0, repeated along both axes.
  const format = (i) => Boolean((0x77c4 >> i) & 1)
  for (let i = 0; i <= 5; i++) pixels[i][8] = format(i)
  pixels[7][8] = format(6)
  pixels[8][8] = format(7)
  pixels[8][7] = format(8)
  for (let i = 9; i < 15; i++) pixels[8][14 - i] = format(i)
  for (let i = 0; i < 8; i++) pixels[8][20 - i] = format(i)
  for (let i = 8; i < 15; i++) pixels[6 + i][8] = format(i)
  pixels[13][8] = true
  let index = 0,
    up = true
  for (let right = 20; right > 0; right -= 2) {
    if (right === 6) right--
    for (let i = 0; i < 21; i++) {
      const y = up ? 20 - i : i
      for (const x of [right, right - 1])
        if (pixels[y][x] === null) pixels[y][x] = (payload[index++] === '1') !== ((x + y) % 2 === 0)
    }
    up = !up
  }
  return pixels
}
function binary(n, width) {
  return n.toString(2).padStart(width, '0')
}
function multiply(a, b) {
  let result = 0
  for (let i = 0; i < 8; i++) {
    if (b & 1) result ^= a
    a = (a << 1) ^ (a & 128 ? 0x11d : 0)
    b >>= 1
  }
  return result
}
