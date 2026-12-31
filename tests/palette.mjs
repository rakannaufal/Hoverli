import { readFileSync } from 'node:fs'
import { hoverli } from '../examples/hoverli.mjs'

// The published canvas is independent of locale, title and rendering engine.
export function expectedColors(entries = JSON.parse(readFileSync('.generated/examples.json'))) {
  return new Map(
    entries.filter(({ detail }) => detail.locale === 'en').map(({ detail }) => [detail.id, hoverli]),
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
