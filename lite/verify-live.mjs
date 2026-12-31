import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { strFromU8, unzipSync } from 'fflate'
import { setTimeout as delay } from 'node:timers/promises'

const origin = 'https://hoverli.vercel.app'
const zip = await readFile('build/hoverli-pages.zip')
const files = unzipSync(zip)
const headers = strFromU8(files._headers)
  .trim()
  .split('\n')
  .slice(1)
  .map((line) => {
    const colon = line.indexOf(':')
    return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()]
  })
const results = []
async function check(path, name, status = 200) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(origin + path, {
        redirect: 'manual',
        signal: AbortSignal.timeout(15000),
      })
      const data = Buffer.from(await response.arrayBuffer())
      assert.equal(response.status, status, path)
      if (status === 307) {
        // Vercel sends edge redirects before applying the headers for site content.
        assert.equal(path, '/')
        assert.equal(new URL(response.headers.get('location'), origin).href, origin + '/id')
        assert.match(response.headers.get('content-type') ?? '', /^text\/plain(?:;|$)/)
      } else {
        assert(data.equals(files[name]), 'Unexpected contents ' + path)
        for (const [key, value] of headers)
          assert.equal(response.headers.get(key), value, path + ' ' + key)
      }
      results.push({ path, status, bytes: data.length })
      return
    } catch (error) {
      if (attempt === 2) throw error
      await delay(1100)
    }
  }
}
await check('/', 'index.html', 307)
await check('/missing-hoverli-example', '404.html', 404)
const queue = Object.keys(files).filter(
  (name) => !['_headers', '_redirects', 'index.html', '404.html'].includes(name),
)
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const name = queue.shift()
      await check('/' + name.replace(/\.html$/, ''), name)
    }
  }),
)
const summary = {
  origin,
  checkedAt: new Date().toISOString(),
  sha256: createHash('sha256').update(zip).digest('hex'),
  results: results.sort((a, b) => a.path.localeCompare(b.path)),
}
await mkdir('test-results/hoverli-pages', { recursive: true })
await writeFile('test-results/hoverli-pages/live.json', JSON.stringify(summary, null, 2))
console.log(
  origin,
  results.length,
  'checks passed, including',
  results.filter((row) => row.path.endsWith('.zip')).length,
  'practice archives',
)
