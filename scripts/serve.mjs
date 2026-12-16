import compression from 'compression'
import { createServer } from 'node:http'
import { createServer as createSecureServer } from 'node:https'
import { readFileSync } from 'node:fs'
import { siteName } from '../src/lib/brand.mjs'

// Let Astro own routing, static headers, sessions and errors. Compress static GETs only.
process.env.ASTRO_NODE_AUTOSTART = 'disabled'
const { handler } = await import('../dist/server/entry.mjs')
const encode = compression({
  filter(req, res) {
    return (
      res.statusCode === 200 &&
      res.hasHeader('Last-Modified') &&
      !res.hasHeader('Set-Cookie') &&
      !/no-store|private/.test(String(res.getHeader('Cache-Control'))) &&
      compression.filter(req, res)
    )
  },
})
const serve = (req, res) => {
  if (req.method !== 'GET' || req.headers.range || /^\/(?:api|share)(?:\/|$)/.test(req.url))
    return handler(req, res)
  encode(req, res, () => handler(req, res))
}
const { PORT, HOST, SERVER_CERT_PATH, SERVER_KEY_PATH } = process.env
const server =
  SERVER_CERT_PATH && SERVER_KEY_PATH
    ? createSecureServer(
        { cert: readFileSync(SERVER_CERT_PATH), key: readFileSync(SERVER_KEY_PATH) },
        serve,
      )
    : createServer(serve)
server.listen(Number(PORT || 4321), HOST || 'localhost', () =>
  console.log(siteName, 'listening on', HOST || 'localhost', server.address().port),
)
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.close(() => process.exit(0)))
