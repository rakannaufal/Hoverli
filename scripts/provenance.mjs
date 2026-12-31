import { existsSync, readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
const files = new Set()
export function record(path) {
  files.add(path)
}
export function provenance(image, prompt) {
  const file = image + '.json'
  const value = JSON.stringify({ prompt }, null, 2) + '\n'
  if (!existsSync(file) || readFileSync(file, 'utf8') !== value) writeFileSync(file, value)
  record(file)
}
// Each path is generated locally. Never delete a file that we did not create.
export function finish() {
  const manifest = '.generated/release.json'
  if (existsSync(manifest)) {
    const previous = JSON.parse(readFileSync(manifest, 'utf8'))
    for (const path of previous) {
      if (
        !/^(?:\.preview|public\/(?:guide|library)|examples\/posters)\/[a-zA-Z0-9_@./-]+$/.test(path) ||
        path.includes('..')
      )
        continue
      // Archived studies still reference the original renders. Only prune deployable copies.
      if (path.startsWith('examples/posters/')) continue
      if (!files.has(path) && existsSync(path)) unlinkSync(path)
    }
  }
  writeFileSync(manifest, JSON.stringify([...files].sort()))
  for (const dir of ['.preview', 'public/library', 'public/guide']) {
    for (const entry of readdirSync(dir, { withFileTypes: true, recursive: true })) {
      if (entry.isDirectory()) continue
      const name = join(entry.parentPath, entry.name)
      if (!entry.isFile() || !files.has(name))
        throw Error('Unexpected file outside release manifest: ' + name)
    }
  }
}
