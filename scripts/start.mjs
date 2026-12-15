import { spawn, execFileSync } from 'node:child_process'
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import compression from 'compression'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { extname, resolve } from 'node:path'

const dev = process.argv[2] === 'dev'
process.env.ASTRO_TELEMETRY_DISABLED = '1'
const env = process.env
const site = new URL(env.PUBLIC_SITE_URL || 'http://localhost:4321')
const preview = new URL(env.PUBLIC_PREVIEW_URL || 'http://127.0.0.1:4322')
const local = (host) => ['localhost', '127.0.0.1', '[::1]'].includes(host)
const isLocal = local(site.hostname)
if (dev && !isLocal) throw Error('Use local origins for development')
if (site.hostname === preview.hostname || isLocal !== local(preview.hostname))
  throw Error('Set separate gallery and preview hosts')
if (env.GUIDE_SANDBOX === '1' && (!isLocal || (env.HOST && !local(env.HOST))))
  throw Error('Test accounts can only run on a loopback host')
if (
  !isLocal &&
  (!site.origin.startsWith('https://') ||
    !preview.origin.startsWith('https://') ||
    local(preview.hostname))
)
  throw Error('HTTPS origins required')
if (dev) execFileSync(process.execPath, ['scripts/build-examples.mjs'], { stdio: 'inherit' })
else if (!existsSync('dist/server/entry.mjs')) throw Error('Run npm run build first')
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
const frames = createServer(async (req, res) => {
  const url = (req.url || '').split('?')[0]
  const type = mime[extname(url)]
  const font = 'plus-jakarta-sans-latin.woff2'
  const specimen = /^\/(?:id|en)\/d03[ab]\/[a-f0-9]{12}\//.test(url)
  const fontFile = type === 'font/woff2'
  if (
    !type ||
    (fontFile && !(specimen && url.endsWith('/' + font))) ||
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
    // The sandbox has an opaque origin. Allow only the bundled OFL specimen, without credentials.
    const fontPolicy =
      specimen && url.endsWith('/index.html')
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
})
frames.listen(Number(env.PREVIEW_PORT || preview.port || 4322), '127.0.0.1', () =>
  console.log('Preview origin', preview.origin),
)
const child = spawn(
  process.execPath,
  // Keep Astro in the foreground so the separate demo origin stays alive with it.
  dev
    ? [
        'node_modules/astro/bin/astro.mjs',
        'dev',
        '--ignore-lock',
        '--host',
        site.hostname,
        '--port',
        site.port || '4321',
      ]
    : ['scripts/serve.mjs'],
  {
    stdio: 'inherit',
    env: { ...env, HOST: env.HOST || 'localhost', PORT: env.PORT || site.port || '4321' },
  },
)
child.on('exit', (code) => {
  frames.close()
  process.exitCode = code ?? 0
})
for (const sig of ['SIGTERM', 'SIGINT'])
  process.on(sig, () => {
    child.kill(sig)
    frames.close()
  })
