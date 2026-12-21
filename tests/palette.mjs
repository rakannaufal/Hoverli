import { readFileSync } from 'node:fs'
import { paletteFor } from '../examples/colors.mjs'

// One palette per scenario, across languages and implementations. Use the
// English title for visual cues even when testing the Indonesian download.
export function expectedColors(entries = JSON.parse(readFileSync('.generated/examples.json'))) {
  return new Map(
    entries
      .filter(({ detail }) => detail.locale === 'en')
      .map(({ detail }) => [detail.id, paletteFor(detail, detail.name, detail.title)]),
  )
}
export function rgb(hex) {
  return (
    'rgb(' +
    hex
      .match(/[\da-f]{2}/gi)
      .map((n) => parseInt(n, 16))
      .join(', ') +
    ')'
  )
}
