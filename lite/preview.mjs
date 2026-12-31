import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { unzipSync, strFromU8 } from 'fflate'
import { extname } from 'node:path'

export async function preview(port = 0) {
  const files = unzipSync(await readFile(new URL('../build/hoverli-pages.zip', import.meta.url)))
  const headers = Object.fromEntries(
    strFromU8(files._headers)
      .trim()
      .split('\n')
      .slice(1)
      .map((line) => {
        const at = line.indexOf(':')
        return [line.slice(0, at).trim(), line.slice(at + 1).trim()]
      }),
  )
  const types = {
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.css': 'text/css',
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript',
    '.zip': 'application/zip',
    '.txt': 'text/plain',
  }
  const server = createServer((req, res) => {
    const path = req.url.split('?')[0].slice(1)
    if (!path) {
      res.writeHead(302, { Location: '/id' })
      res.end()
      return
    }
    const name = extname(path) ? path : path + '.html'
    const ok = types[extname(name)] && Object.hasOwn(files, name)
    res.writeHead(ok ? 200 : 404, { ...headers, 'Content-Type': types[ok ? extname(name) : '.html'] })
    res.end(files[ok ? name : '404.html'])
  })
  await new Promise((resolve, reject) => server.once('error', reject).listen(port, '127.0.0.1', resolve))
  return { server, base: 'http://127.0.0.1:' + server.address().port, files }
}

if (import.meta.main) console.log((await preview(4345)).base)
