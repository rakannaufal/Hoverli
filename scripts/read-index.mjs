import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { expandIndex } from '../src/lib/search-index.mjs'

export function searchBudget(index, read) {
  const files = [index, ...JSON.parse(index).parts.map(read)]
  const total = files.reduce((sum, file) => sum + gzipSync(file, { level: 9 }).length, 0)
  if (total > 160 * 1024) throw Error('Combined search index exceeds 160 KiB: ' + total)
  return total
}

export function readIndex(file, root = 'public') {
  const read = (path) => JSON.parse(readFileSync(root + path, 'utf8'))
  const data = read(file)
  const { media = [], ...fields } = expandIndex(data)
  return {
    ...fields,
    revisions: fields.revisions + media.map(read).join(''),
    version: data.versions.map(read).join(''),
  }
}
