import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import compression from 'compression'
import { readFile } from 'node:fs/promises'
import { extname, resolve } from 'node:path'

export function demoServer(site, preview) {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
  }
  const ancestors = [site.origin]
  const encode = compression()
  const frames = createServer(
    { maxHeaderSize: 16384, requestTimeout: 15000, headersTimeout: 10000 },
    async (req, res) => {
      if (req.headers.host !== preview.host) {
        res.writeHead(421).end()
        return
      }
      if (req.url === '/readyz' && ['HEAD', 'GET'].includes(req.method)) {
        res.writeHead(200, { 'Cache-Control': 'no-store' }).end('ok')
        return
      }
      const url = (req.url || '').split('?')[0]
      const type = mime[extname(url)]
      const font = 'plus-jakarta-sans-latin.woff2'
      const lesson = /^\/(?:id|en)\/[a-t]\d{2,3}[a-z]\/[a-f0-9]{12}\//.test(url)
      const fontFile = type === 'font/woff2'
      if (
        !type ||
        (fontFile && !(lesson && url.endsWith('/' + font))) ||
        !/^\/(?:bridge\.js|runtime\/@?[\w./-]+|(?:en|id)\/[a-t]\d{2,3}[a-z]\/[a-f0-9]{12}\/[\w.-]+)$/.test(
          url,
        ) ||
        url.includes('..') ||
        !['GET', 'HEAD'].includes(req.method)
      ) {
        res.writeHead(404).end()
        return
      }
      try {
        const bytes = await readFile(resolve('.preview', url.slice(1)))
        const host = preview.origin
        const tag = 'W/"' + createHash('sha256').update(bytes).digest('base64url') + '"'
        const unchanged = req.headers['if-none-match'] === tag
        // The sandbox has an opaque origin. Allow only the local, revision-specific OFL font, without credentials.
        const fontPolicy =
          lesson && url.endsWith('/index.html')
            ? 'font-src ' + host + url.slice(0, url.lastIndexOf('/') + 1) + font + '; '
            : ''
        const headers = {
          ...(fontFile ? { 'Access-Control-Allow-Origin': '*' } : {}),
          ETag: tag,
          Vary: 'Accept-Encoding',
          'Content-Type': type,
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'no-referrer',
          'Cache-Control': 'no-cache',
          'X-Robots-Tag': 'noindex',
          'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
          'Content-Security-Policy': `default-src 'none'; base-uri 'none'; object-src 'none'; form-action 'none'; script-src ${host}; img-src ${host} data:; style-src ${host} 'unsafe-inline'; ${fontPolicy}frame-ancestors ${ancestors.join(' ')}; sandbox allow-scripts`,
        }
        for (const [key, value] of Object.entries(headers)) res.setHeader(key, value)
        if (unchanged) {
          res.writeHead(304).end()
          return
        }
        res.setHeader('Content-Length', bytes.byteLength)
        encode(req, res, () => res.end(req.method === 'HEAD' ? undefined : bytes))
      } catch {
        res.writeHead(404).end()
      }
    },
  )
  frames.maxConnections = 1024
  frames.maxRequestsPerSocket = 1000
  frames.setTimeout(30000)
  return frames
}

if (import.meta.main) {
  const site = new URL(process.env.PUBLIC_SITE_URL)
  const preview = new URL(process.env.PUBLIC_PREVIEW_URL)
  if (
    [site, preview].some((url) => url.protocol !== 'https:' || url.href !== url.origin + '/') ||
    site.hostname === preview.hostname ||
    process.env.GUIDE_SANDBOX === '1'
  )
    throw Error('Independent HTTPS origins required')
  const server = demoServer(site, preview)
  server.listen(8082, '127.0.0.1')
  for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => server.close())
}
