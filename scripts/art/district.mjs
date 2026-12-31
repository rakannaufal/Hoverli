// Two views of an imaginary tram district from a fixed elevated viewpoint.
// The earlier version has a garden in place of the station. No remote imagery.
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'

const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')
const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
function block(x, y, w, h, ink) {
  const n = Math.floor(w / 13)
  const windows = repeat(3, (k) =>
    repeat(n, (i) => rect(5 + i * 13, -h + 8 + k * 13, 6, 8, (k + i) % 5 ? '#43616b' : '#f0bb56')),
  )
  return `<g transform="translate(${x},${y})">
   <path d="M0 0h${w + 34}l16 -16h-${w + 34}Z" fill="#415552" opacity=".4"/>
   ${rect(0, -h, w, h, '#fff0c8')}${windows}
   <path fill="#aa7057" d="M${w} 0v-${h}l18 -13v${h}Z"/>
   <path fill="#844635" d="M${w} -${h}l-10 -18 21 -12 7 17Z"/>
   <path fill="${ink}" d="M-3 -${h}l14 -22h${w + 3}l-12 22Z"/>
   <path fill="#fa9971" d="M10 -${h + 22}l10 -8h${w - 8}l5 8Z"/>
   ${rect(11, -h - 30, 7, 13, '#964c37')}
   ${rect(w - 13, -15, 9, 15, '#346073')}
  </g>`
}
function tree(x, y) {
  return `<g transform="translate(${x},${y})"><ellipse rx="18" ry="5" cx="7" cy="2" fill="#294b42" opacity=".42"/>
 <path stroke="#624b3c" stroke-width="4" d="M0 0v-22"/>
 <circle r="13" cy="-20" fill="#275c51"/><circle r="11" cx="-4" cy="-24" fill="#508348"/><circle r="7" cx="-6" cy="-29" fill="#8aa338"/></g>`
}
function scene(early) {
  const blocks = repeat(6, (j) => {
    const y = 24 + j * 103 + (j > 2 ? 38 : 0)
    return repeat(12, (i) => {
      const x = -48 + i * 86 - (j % 2) * 20
      if (i === 5 || (j === 3 && i === 6)) return tree(x + 13, y) + tree(x + 40, y - 10)
      if (early && j === 3 && i >= 7 && i <= 9)
        return tree(x + 20, y) + tree(x + 55, y - 32) + tree(x + 4, y - 28)
      return (
        block(
          x,
          y,
          50 + ((i * 7 + j * 3) % 15),
          44 + ((i + j * 7) % 4) * 6,
          ['#c65132', '#b64c30', '#4d7685', '#da5934'][(i + j * 3) % 4],
        ) + tree(x - 5, y)
      )
    })
  })
  const avenue =
    rect(-90, 250, 1200, 43, '#51616a') +
    rect(-90, 257, 1200, 2, '#abc1bc') +
    rect(-90, 269, 1200, 2, '#abc1bc') +
    repeat(12, (i) => rect(i * 90, 283, 43, 2, '#eee0bb'))
  const crossing = repeat(8, (i) => rect(386, 252 + i * 5, 26, 2, '#fff9d9'))
  const tram =
    rect(431, 241, 139, 28, '#c34124') +
    rect(431, 243, 139, 12, '#ffda8a') +
    repeat(9, (i) => rect(436 + i * 15, 244, 10, 10, '#233d48')) +
    rect(427, 238, 145, 5, '#fff1c4') +
    rect(440, 269, 11, 4, '#1e353f') +
    rect(549, 269, 11, 4, '#1e353f')
  const cars = repeat(
    7,
    (i) =>
      rect(95 + i * 117, 275, 28, 12, i % 2 ? '#d89324' : '#d9dad6') +
      rect(98 + i * 117, 275, 6, 11, '#254754'),
  )
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="500" viewBox="0 0 880 500"><g transform="rotate(-9 440 250)"><rect x="-100" y="-100" width="1150" height="740" fill="#cebc96"/>${rect(370, -130, 57, 950, '#637375')}${blocks}${avenue}${crossing}${early ? '' : cars + tram}</g></svg>`
}
for (const [name, early, soft] of [
  ['district', false, false],
  ['district-soft', false, true],
  ['district-past', true, false],
]) {
  const sheet = sharp(Buffer.from(scene(early)))
  if (early) sheet.grayscale()
  if (soft) sheet.blur(6)
  const path = 'examples/art/' + name + '.webp'
  const info = await sheet.webp({ quality: 80, effort: 5 }).toFile(path)
  writeFileSync(
    path + '.json',
    JSON.stringify({
      prompt:
        'Original imaginary city block illustrated in scripts/art/district.mjs. ' +
        name +
        ', 880 × 500 px. No external imagery.',
    }) + '\n',
  )
  console.log(name, info.size)
}
