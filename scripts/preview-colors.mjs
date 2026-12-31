// A read-only loopback server. Serve the study files only, never the project or the editorial notes.
import { createServer } from 'node:http'
import { readFile, realpath } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const sample = process.argv.includes('--sample')
const port = sample ? 4359 : 4358
const host = '127.0.0.1:' + port
const origin = 'http://' + host
const root = await realpath(sample ? 'test-results/color-sample' : 'outputs/galeri-v8')
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.zip': 'application/zip',
  '.txt': 'text/plain; charset=utf-8',
}
const server = createServer(async (req, res) => {
  if (req.headers.host === host && req.url === '/favicon.ico' && req.method === 'GET') {
    res.writeHead(204).end()
    return
  }
  const url = req.url === '/' ? '/index.html' : req.url
  const mime = types[extname(url)]
  if (
    req.headers.host !== host ||
    !['GET', 'HEAD'].includes(req.method) ||
    !mime ||
    url.includes('..') ||
    !/^\/(?:index\.html|hoverli\.svg|play\.js|study\.(?:js|css)|demo\/[a-zA-Z0-9_@./-]+)$/.test(url)
  ) {
    res.writeHead(404).end()
    return
  }
  try {
    // A sandboxed frame can request its relative @font-face before font.css is parsed.
    // Only the shared OFL font may be fetched by an opaque origin.
    const font =
      /^\/demo\/(?:id|en)\/[a-t]\d{2,3}[a-z]\/[a-z0-9-]+\/plus-jakarta-sans-latin\.woff2$/.test(url)
    const file = await realpath(
      resolve(root, font ? 'demo/plus-jakarta-sans-latin.woff2' : url.slice(1)),
    )
    if (!file.startsWith(root + sep)) throw Error('Outside study')
    const body = await readFile(file)
    const embedded = url.startsWith('/demo/') && url.endsWith('.html')
    const policy = embedded
      ? `sandbox allow-scripts; default-src 'none'; font-src data: ${origin}; img-src ${origin} data:; script-src ${origin}; style-src ${origin} 'unsafe-inline'; frame-ancestors ${origin}; form-action 'none'; base-uri 'none'`
      : "default-src 'self'; connect-src 'none'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
    res.writeHead(200, {
      ...(font ? { 'Access-Control-Allow-Origin': '*' } : {}),
      'Content-Type': mime,
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
      'Content-Security-Policy': policy,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex',
    })
    res.end(req.method === 'HEAD' ? undefined : body)
  } catch {
    res.writeHead(404).end()
  }
})
server.listen(port, '127.0.0.1', () => console.log(origin))
