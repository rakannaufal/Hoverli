import { readFileSync } from 'node:fs'
import { folder, type Detail } from './shared'

// Keep the home page and documentation tied to the same published CSS as the download.
export function getPinnedSnippet(pin: Detail) {
  const css = pin.implementations.find((i) => i.engine === 'css')
  if (pin.id !== 'a01a' || !css) throw Error('Missing CSS edition of Pinned Section')
  const file = JSON.parse(readFileSync('public/library' + folder(pin, css) + '/source.json', 'utf8'))
  const rule = (file.files['styles.css'] as string).match(/^figure \{[^}]+\}/m)?.[0]
  if (!rule?.includes('position: sticky')) throw Error('Review the Pinned Section snippet')
  return { css, rule }
}
