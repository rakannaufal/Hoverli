// Two silent 24-frame studies, rendered from original vector scenery.
// Run with node scripts/art/filmstrip.mjs. Both posters and downloads use these frames.
import { writeFileSync } from 'node:fs'
import sharp from 'sharp'

const range = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('')
const width = 360,
  height = 152,
  frames = 24
function shore(t) {
  const waves = range(12, (i) => {
    const y = 90 + i * 6
    const x = ((i * 57) % 300) - 18 + 14 * Math.sin(i + t * 3)
    return (
      '<path d="M' +
      x +
      ' ' +
      y +
      'h' +
      (20 + i * 2) +
      '" stroke="#377572" stroke-width="2"/><path d="M' +
      (232 + Math.cos(t * 5 + i) * 12) +
      ' ' +
      y +
      'h' +
      (9 + i * 2) +
      '" stroke="#ffda8e" stroke-width="3"/>'
    )
  })
  const x = 8 + 200 * t
  return `<rect width="360" height="152" fill="#f9aa6e"/><circle cx="245" cy="67" r="39" fill="#fff1ac"/>
 <path fill="#996560" d="M0 26 68 7 126 34 177 42 240 84H0Z"/>
 <path fill="#203f51" d="M0 46 38 32 126 69 204 85 302 55 360 29V88H0Z"/>
 <path fill="#11525f" d="M0 85H360V152H0Z"/>${waves}
 <g transform="translate(${x} ${91 + Math.sin(t * 9) * 1.4}) rotate(${Math.sin(t * 9) * 2})">
 <path fill="#191e32" d="M0 0H61L53 9H12Z"/><path fill="#fff0cf" d="M32 -60V-4H5Z"/><path fill="#e95025" d="M36 -48V-4H58Z"/></g>`
}
function crossing(t) {
  const terrain = range(
    10,
    (i) =>
      `<path transform="translate(${i * 62 - 260 * t} 0)" fill="#588d76" d="M-40 128Q0 ${46 + (i % 3) * 20} 60 128Z"/>`,
  )
  const posts = range(
    9,
    (i) =>
      `<g transform="translate(${i * 142 - 670 * t} 0)"><path stroke="#192d38" stroke-width="6" d="M0 8V152M-12 18H12"/><path stroke="#263946" fill="none" d="M0 14Q70 34 142 14"/></g>`,
  )
  return `<rect width="360" height="152" fill="#ffdfaa"/><circle cx="${262 - 12 * t}" cy="57" r="26" fill="#fff8d5"/><path fill="#9a9390" transform="translate(${-55 * t} 0)" d="M0 42 64 76 116 39 150 54 168 47 244 92 347 61 423 78V140H0Z"/>${terrain}
 <path fill="#c5b452" d="M0 117L360 106V152H0Z"/><path stroke="#11493f" stroke-width="7" d="M0 145L360 138"/>${posts}`
}
for (const [name, draw] of Object.entries({ shore, crossing })) {
  const cells = range(
    frames,
    (i) =>
      `<svg x="0" y="${height * i}" width="${width}" height="${height}" viewBox="0 0 360 152" overflow="hidden">${draw(i / (frames - 1))}</svg>`,
  )
  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height * frames}">${cells}</svg>`
  const path = 'examples/art/' + name + '.webp'
  const info = await sharp(Buffer.from(source)).webp({ lossless: true, effort: 6 }).toFile(path)
  writeFileSync(
    path + '.json',
    JSON.stringify({
      prompt:
        'Original ' +
        name +
        ' scene drawn locally in scripts/art/filmstrip.mjs. 24 frames of 360 × 152. No external imagery or audio.',
    }) + '\n',
  )
  console.log(path, info.width, info.height, info.size)
}
