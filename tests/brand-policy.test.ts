import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, it } from 'vitest'
import { previewBrandFiles, removePreviewBrandFiles, showPreviewBrandMarks } from '../scripts/brand-policy.mjs'
import { assertNoPreviewBrandFiles, assertNoPreviewBrandMarkup } from '../scripts/rights.mjs'
import { marks } from '../src/lib/technology-marks'

it('reserves third-party brand artwork for local previews', () => {
  expect(showPreviewBrandMarks(undefined)).toBe(true)
  expect(showPreviewBrandMarks('')).toBe(true)
  for (const release of ['gallery', 'accounts', 'manual-test', 'manual-live', 'unexpected'])
    expect(showPreviewBrandMarks(release)).toBe(false)
})

it('removes only preview brand files from the public output', () => {
  const root = mkdtempSync(join(tmpdir(), 'hoverli-marks-'))
  try {
    const keep = join(root, 'brand/hoverli.svg')
    for (const file of [...previewBrandFiles.map((name) => join(root, name)), keep]) {
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, 'asset')
    }
    expect(() => assertNoPreviewBrandFiles(root)).toThrow('Preview brand file')
    removePreviewBrandFiles(pathToFileURL(root + sep))
    expect(() => assertNoPreviewBrandFiles(root)).not.toThrow()
    expect(() => writeFileSync(keep, '', { flag: 'wx' })).toThrow('EEXIST')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

it('rejects preview art in public markup while allowing names and original icons', () => {
  for (const body of [
    '<img src="/art/google-g.png">',
    '<use href="/brand/social.svg#x">',
    '<svg viewBox="0 0 123.46 69.92"></svg>',
    `<path d="${marks.gsap?.path}">`,
  ])
    expect(() => assertNoPreviewBrandMarkup(body, 'example.html')).toThrow('Preview brand artwork')

  expect(() =>
    assertNoPreviewBrandMarkup('<img src="/brand/hoverli.svg"><span>GSAP</span>', 'index.html'),
  ).not.toThrow()
})
