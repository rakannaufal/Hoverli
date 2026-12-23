import compression from 'compression'
import { createServer } from 'node:http'
import { createServer as createSecureServer } from 'node:https'
import { isIP, SocketAddress } from 'node:net'
import { readFileSync } from 'node:fs'
import { siteName } from '../src/lib/brand.mjs'

function ip(value) {
  if (typeof value !== 'string' || value.includes('%') || !isIP(value)) return
  if (isIP(value) === 4) return value
  const address = new SocketAddress({ address: value, family: 'ipv6' }).address
  return address.startsWith('::ffff:') && isIP(address.slice(7)) === 4 ? address.slice(7) : address
}
const local = (host) => ['localhost', '127.0.0.1', '[::1]', '::1'].includes(host)

export function configuration(env) {
  const site = URL.parse(env.PUBLIC_SITE_URL || 'http://localhost:4321')
  const host = env.HOST || 'localhost'
  const port = Number(env.PORT || site?.port || 4321)
  if (
    !site ||
    site.href !== `${site.origin}/` ||
    !['http:', 'https:'].includes(site.protocol) ||
    (!local(site.hostname) && site.protocol !== 'https:') ||
    (local(site.hostname) && !local(host)) ||
    (!isIP(host) && host !== 'localhost') ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    (env.GUIDE_SANDBOX === '1' && !local(site.hostname))
  )
    throw Error('Invalid server origin, bind address or port')
  const proxy = ip(env.GUIDE_TRUSTED_PROXY_IP)
  const tls = !!env.SERVER_CERT_PATH
  const secure = site.protocol === 'https:'
  if (
    tls !== !!env.SERVER_KEY_PATH ||
    (env.GUIDE_TRUSTED_PROXY_IP && !proxy) ||
    secure !== !!(tls || proxy)
  )
    throw Error('Invalid TLS or trusted proxy configuration')
  return { site, host, port, secure, tls, proxy }
}

// Node discards duplicate Host fields in headers. Reject them before trusting either value.
export function validateRequest(req, { site, proxy, tls }) {
  const headers = req.headers
  const raw = []
  let hosts = 0
  const single = new Set()
  for (let i = 0; i < req.rawHeaders.length; i += 2) {
    const name = req.rawHeaders[i].toLowerCase()
    if (name === 'host') hosts++
    if (
      /^(?:authorization|content-length|content-type|origin|x-guide|x-guide-owner|signature|client-id|request-id|request-timestamp|x-callback-token|transfer-encoding|x-forwarded-(?:for|host|proto))$/.test(
        name,
      )
    ) {
      if (single.has(name)) return 400
      single.add(name)
    }
    if (!/^(?:forwarded$|x-forwarded-|x-real-ip$|true-client-ip$|cf-connecting-ip$)/.test(name))
      raw.push(req.rawHeaders[i], req.rawHeaders[i + 1])
  }
  const forwardedHost = headers['x-forwarded-host']
  if (hosts !== 1 || headers.host !== site.host) return 421
  if (!!req.socket.encrypted !== tls) return 400
  const client = ip(headers['x-forwarded-for'])
  const proto = headers['x-forwarded-proto']
  for (const name of Object.keys(headers))
    if (/^(?:forwarded$|x-forwarded-|x-real-ip$|true-client-ip$|cf-connecting-ip$)/.test(name))
      delete headers[name]
  if (proxy) {
    if (ip(req.socket.remoteAddress) !== proxy) return 421
    if (proto !== 'https' || !client || (forwardedHost !== undefined && forwardedHost !== site.host))
      return 400
    // Astro validates this origin against allowedDomains before accepting the client IP.
    headers['x-forwarded-proto'] = 'https'
    headers['x-forwarded-host'] = site.host
    headers['x-forwarded-for'] = client
    raw.push('X-Forwarded-Proto', 'https', 'X-Forwarded-Host', site.host, 'X-Forwarded-For', client)
  }
  req.rawHeaders = raw
  return 0
}

export function fingerprinted(path) {
  return (
    /^\/_astro\/[\w.-]+\.[\w-]{8}\.(?:js|css|webp|avif|woff2)$/.test(path) ||
    /^\/(?:guide\/(?:id|en)-|library\/(?:(?:index|versions|choices)-|(?:id|en)\/[a-t]\d{2,3}[a-z]\/))[a-f0-9]{12}\.json$/.test(
      path,
    )
  )
}

const encode = compression({
  filter(req, res) {
    return (
      res.statusCode === 200 &&
      res.hasHeader('Last-Modified') &&
      !res.hasHeader('Set-Cookie') &&
      !/no-store|private/i.test(String(res.getHeader('Cache-Control'))) &&
      compression.filter(req, res)
    )
  },
})

const log = console.error.bind(console)
export function event(status, path, id) {
  const scope = path.startsWith('/api/auth/')
    ? 'auth'
    : path.startsWith('/api/webhooks/')
      ? 'webhook'
      : path.startsWith('/api/')
        ? 'api'
        : 'site'
  return JSON.stringify({ status, scope, requestId: /^[a-f0-9-]{36}$/.test(id) ? id : undefined })
}

function headers(res, path, secure) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
  res.setHeader('Content-Security-Policy', "default-src 'none'; base-uri 'none'; frame-ancestors 'none'")
  if (secure) res.setHeader('Strict-Transport-Security', 'max-age=31536000')
  const writeHead = res.writeHead.bind(res)
  res.writeHead = (status, ...args) => {
    const cache = String(res.getHeader('Cache-Control') || '')
    if (status >= 400 || res.hasHeader('Set-Cookie') || /^\/(?:api|share)(?:\/|$)/.test(path))
      res.setHeader('Cache-Control', 'no-store')
    else if (
      res.hasHeader('Last-Modified') &&
      !res.hasHeader('Set-Cookie') &&
      !/no-store|private/i.test(cache)
    ) {
      if (!res.hasHeader('Vary')) res.setHeader('Vary', 'Accept-Encoding')
      res.setHeader(
        'Cache-Control',
        [200, 206, 304].includes(status) && fingerprinted(path)
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=0, must-revalidate',
      )
    }
    return writeHead(status, ...args)
  }
  res.once('finish', () => {
    if (
      res.statusCode >= 500 ||
      res.statusCode === 429 ||
      (path.startsWith('/api/auth/') && res.statusCode >= 400)
    )
      log(event(res.statusCode, path, res.getHeader('X-Request-ID')))
  })
}

export function listener(config, handler, state) {
  return (req, res) => {
    const path = (req.url || '').split('?', 1)[0]
    headers(res, path, config.secure)
    const reject = (status) => {
      res.setHeader('Connection', 'close')
      if (status === 503) {
        res.setHeader('Retry-After', '60')
        if (
          req.method === 'GET' &&
          /^\/(?:$|(?:id|en)(?:\/|$))/.test(path) &&
          req.headers.accept?.includes('text/html')
        ) {
          const en = /^\/en(?:\/|$)/.test(path)
          const title = en ? 'Temporarily unavailable' : 'Layanan sementara tidak tersedia'
          const guidance = en
            ? 'Reload this page in a minute. If you already paid, check the same order when the service returns. Do not pay again.'
            : 'Muat ulang halaman ini satu menit lagi. Jika sudah membayar, periksa pesanan yang sama setelah layanan pulih. Jangan bayar lagi.'
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.setHeader('X-Robots-Tag', 'noindex')
          return res
            .writeHead(503)
            .end(
              `<!doctype html><html lang="${en ? 'en' : 'id'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | ${siteName}</title><main><h1>${title}</h1><p>${guidance}</p></main></html>`,
            )
        }
      }
      res.writeHead(status).end()
    }
    const denied = validateRequest(req, config)
    if (denied) return reject(denied)
    if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return reject(400)
    if (req.url.length > 8192) return reject(414)
    if (Number(req.headers['content-length']) > 384 * 1024) return reject(413)
    const read = req.method === 'GET' || req.method === 'HEAD'
    if (!read && !['POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'].includes(req.method)) return reject(405)
    if (path === '/healthz' || path === '/readyz') {
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      if (!read) {
        res.setHeader('Allow', 'GET, HEAD')
        return reject(405)
      }
      if ((!state.ready || state.suspended) && path === '/readyz') return reject(503)
      if (path === '/readyz' && state.warned) res.setHeader('X-Hoverli-Review', 'renew')
      return res.end(req.method === 'HEAD' ? undefined : 'ok')
    }
    if (!state.ready) return reject(503)
    // Preserve signed callbacks for existing invoices even during a release hold.
    if (state.suspended && !(req.method === 'POST' && /^\/api\/webhooks\/(doku|xendit)$/.test(path)))
      return reject(503)
    if (path === '/api/staff' && req.method === 'POST') res.setTimeout?.(100000)
    try {
      if (req.method !== 'GET' || req.headers.range || /^\/(?:api|share)(?:\/|$)/.test(path))
        return handler(req, res)
      encode(req, res, () => handler(req, res))
    } catch {
      if (res.headersSent) res.destroy()
      else reject(500)
    }
  }
}

export async function refreshApproval(state, renew) {
  try {
    const expires = await renew()
    if (expires <= Date.now()) throw Error('expired')
    state.suspended = false
    if (expires - Date.now() <= 72 * 3600000 && !state.warned) {
      state.warned = true
      log('Release evidence expires within 72 hours')
    }
    if (expires - Date.now() > 72 * 3600000) state.warned = false
  } catch {
    if (!state.suspended) log('Release suspended. Check staff approval and database availability.')
    state.suspended = true
  }
}
async function main(env) {
  const config = configuration(env)
  let renew
  if (!local(config.site.hostname)) {
    const { approved } = await import('./release.mjs')
    renew = await approved(env)
  }
  const startupLog = console.log.bind(console)
  // Astro's adapter can include the full callback URL and exception in its console output.
  // Only emit fixed categories and completion events, never those messages.
  for (const level of ['info', 'warn', 'error'])
    console[level] = (message) =>
      log(
        JSON.stringify({
          source: 'runtime',
          level,
          event: message === 'Hoverli mail budget reached 70%' ? 'mail_budget_70' : undefined,
        }),
      )
  env.ASTRO_NODE_AUTOSTART = 'disabled'
  const { handler } = await import('../dist/server/entry.mjs')
  const state = { ready: false }
  if (renew) {
    const check = async () => {
      await refreshApproval(state, renew)
      setTimeout(check, 60000).unref()
    }
    setTimeout(check, 60000).unref()
  }
  const serve = listener(config, handler, state)
  const options = {
    maxHeaderSize: 16384,
    headersTimeout: 10000,
    requestTimeout: 15000,
    keepAliveTimeout: 5000,
    connectionsCheckingInterval: 1000,
  }
  const server = config.tls
    ? createSecureServer(
        {
          ...options,
          cert: readFileSync(env.SERVER_CERT_PATH),
          key: readFileSync(env.SERVER_KEY_PATH),
        },
        serve,
      )
    : createServer(options, serve)
  server.maxRequestsPerSocket = 1000
  server.maxConnections = 1024
  server.setTimeout(30000)
  server.on('error', (error) => {
    log(JSON.stringify({ event: 'server_error', code: error?.code || 'unknown' }))
    process.exit(1)
  })
  server.listen(config.port, config.host, () => {
    state.ready = true
    startupLog(siteName, 'listening on', config.host, server.address().port)
  })
  for (const signal of ['SIGTERM', 'SIGINT'])
    process.once(signal, () => {
      if (!state.ready) return
      state.ready = false
      server.close(() => process.exit(0))
      setTimeout(() => {
        server.closeAllConnections()
        process.exit(1)
      }, 10000).unref()
    })
}

if (import.meta.main)
  await main(process.env).catch(() => {
    log('Server startup failed')
    process.exitCode = 1
  })
