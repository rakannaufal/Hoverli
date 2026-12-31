// Rebuild the two-layer teaching asset from Hoverli's original landscape.
// The first layer is also exported losslessly so it remains inspectable even
// in a browser that decodes the entire file before the first paint.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const temp = mkdtempSync(join(tmpdir(), 'hoverli-avif-'))
try {
  const png = join(temp, 'ridge.png')
  const avif = join(temp, 'ridge.avif')
  const first = join(temp, 'first.png')
  await sharp('examples/art/ridge.webp').resize(960, 480).png().toFile(png)
  execFileSync('avifenc', [
    '-j',
    '1',
    '-s',
    '7',
    '--layered',
    '--scaling-mode',
    '1/4',
    '-q',
    '4',
    png,
    '--scaling-mode:u',
    '1/1',
    '-q:u',
    '68',
    png,
    avif,
  ])
  const report = execFileSync('avifdec', ['--progressive', '--info', avif], { encoding: 'utf8' })
  assert.match(report, /Progressive\s*: Active/)
  assert.match(report, /2 expected frames/)
  execFileSync('avifdec', ['--progressive', '--index', '0', avif, first])
  const base = await sharp(first).webp({ lossless: true }).toBuffer()
  const data = readFileSync(avif)
  const save = (name, bytes, prompt) => {
    const file = 'examples/art/' + name
    writeFileSync(file, bytes)
    writeFileSync(file + '.json', JSON.stringify({ prompt }, null, 2) + '\n')
  }
  save(
    'ridge.avif',
    data,
    'Two-layer AVIF of Hoverli’s original procedural ridge.webp landscape. Cropped to 960 x 480 and encoded with libavif by scripts/art/progressive.mjs.',
  )
  save(
    'ridge-base.webp',
    base,
    'Lossless WebP of the first decoded layer of the original ridge.avif landscape. Decoded with libavif by scripts/art/progressive.mjs.',
  )
  console.log(report.trim(), base.length, 'base bytes', data.length, 'layered bytes')
} finally {
  rmSync(temp, { recursive: true, force: true })
}
