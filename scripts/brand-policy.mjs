import { rmSync } from 'node:fs'

export const previewBrandFiles = ['brand/social.svg', 'art/google-g.png']

export function showPreviewBrandMarks(release) {
  return !release
}

export function removePreviewBrandFiles(client) {
  for (const name of previewBrandFiles) rmSync(new URL(name, client), { force: true })
}
