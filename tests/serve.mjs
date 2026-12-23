import assert from 'node:assert/strict'
import { request as httpRequest, ServerResponse } from 'node:http'
import { readdir } from 'node:fs/promises'
import { createRequest } from 'astro/app/node'
import {
  configuration,
  validateRequest,
  fingerprinted,
  listener,
  event,
  refreshApproval,
} from '../scripts/serve.mjs'

const env = {
  PUBLIC_SITE_URL: 'https://guide.example',
  PORT: '8080',
  GUIDE_TRUSTED_PROXY_IP: '127.0.0.1',
}
const proxy = configuration(env)
assert.equal(proxy.port, 8080)
const direct = configuration({ PUBLIC_SITE_URL: 'http://localhost:4481' })
assert.equal(direct.port, 4481)
for (const overrides of [
  { PUBLIC_SITE_URL: 'http://guide.example' },
  { PUBLIC_SITE_URL: 'https://user@guide.example' },
  { GUIDE_TRUSTED_PROXY_IP: '127.0.0.1,127.0.0.2' },
  { GUIDE_TRUSTED_PROXY_IP: '127.0.0.0/8' },
  { GUIDE_TRUSTED_PROXY_IP: '' },
  { SERVER_CERT_PATH: 'cert' },
  { GUIDE_SANDBOX: '1' },
])
  assert.throws(() => configuration({ ...env, ...overrides }))
const forwarded = {
  'x-forwarded-for': '203.0.113.4',
  'x-forwarded-proto': 'https',
  'x-forwarded-port': '1234',
  'x-real-ip': '192.0.2.2',
  forwarded: 'for=192.0.2.2',
}
function mock(overrides = {}, peer = '::ffff:127.0.0.1') {
  const headers = { host: proxy.site.host, ...forwarded, ...overrides }
  return {
    headers,
    rawHeaders: Object.entries(headers).flat(),
    method: 'GET',
    url: '/readyz',
    socket: { remoteAddress: peer },
  }
}
const denied = [
  mock({}, '127.0.0.2'),
  mock({ host: 'wrong.invalid', 'x-forwarded-host': proxy.site.host }),
  mock({ 'x-forwarded-host': 'wrong.invalid' }),
  mock({ 'x-forwarded-for': '192.0.2.2, 203.0.113.4' }),
  mock({ 'x-forwarded-for': 'fe80::1%lo0' }),
  mock({ 'x-forwarded-for': '' }),
  mock({ 'x-forwarded-proto': 'http' }),
]
for (const field of [
  'Signature',
  'Request-Timestamp',
  'Origin',
  'Client-Id',
  'Authorization',
  'X-Guide',
]) {
  const ambiguous = mock()
  ambiguous.rawHeaders.push(field, 'first', field.toLowerCase(), 'second')
  assert.equal(validateRequest(ambiguous, proxy), 400)
}
const duplicate = mock()
duplicate.rawHeaders.push('Host', proxy.site.host)
for (const req of [...denied, duplicate]) assert.notEqual(validateRequest(req, proxy), 0)
for (const [config, addr, expected] of [
  [proxy, '203.0.113.4', '203.0.113.4'],
  [proxy, '2001:0db8:0::1', '2001:db8::1'],
  [direct, '203.0.113.4', '::ffff:127.0.0.1'],
]) {
  const req = mock({ host: config.site.host, 'x-forwarded-for': addr })
  assert.equal(validateRequest(req, config), 0)
  assert.ok(!req.rawHeaders.includes('192.0.2.2') && !req.rawHeaders.includes('1234'))
  assert.equal(req.headers['x-forwarded-for'], config.proxy ? expected : undefined)
  const request = createRequest(req, {
    allowedDomains: [
      {
        hostname: config.site.hostname,
        protocol: config.site.protocol.slice(0, -1),
        port: config.site.port || undefined,
      },
    ],
  })
  assert.equal(request.url, config.site.origin + '/readyz')
  assert.equal(request[Symbol.for('astro.clientAddress')], expected)
}
const tls = configuration({
  ...env,
  GUIDE_TRUSTED_PROXY_IP: '',
  SERVER_KEY_PATH: 'key',
  SERVER_CERT_PATH: 'cert',
})
const secure = mock()
assert.equal(validateRequest(secure, tls), 400)
secure.socket.encrypted = true
assert.equal(validateRequest(secure, tls), 0)
assert.equal(secure.headers['x-forwarded-for'], undefined)
const response = new ServerResponse(secure)
listener(tls, assert.fail, { ready: false })(secure, response)
assert.equal(response.statusCode, 503)
const held = { ready: true }
await refreshApproval(held, async () => {
  throw Error('revoked')
})
assert.equal(held.suspended, true)
for (const [url, method, lang] of [
  ['/', 'GET', 'id'],
  ['/id/pembayaran/status?order=hidden-value', 'GET', 'id'],
  ['/en/checkout/status?order=hidden-value', 'GET', 'en'],
  ['/id', 'HEAD', null],
  ['/readyz', 'GET', null],
  ['/api/auth/status', 'GET', null],
]) {
  const req = { ...mock({ accept: 'text/html' }), url, method }
  const res = new ServerResponse(req)
  let body
  res.end = (value) => {
    body = value
    return res
  }
  listener(proxy, assert.fail, held)(req, res)
  assert.equal(res.statusCode, 503)
  assert.equal(res.getHeader('Retry-After'), '60')
  assert.equal(res.getHeader('Cache-Control'), 'no-store')
  if (lang) {
    assert.match(body, new RegExp('lang="' + lang + '"'))
    assert.match(body, lang === 'en' ? /Do not pay again/ : /Jangan bayar lagi/)
    assert.doesNotMatch(body, /hidden-value|<script|<form/)
  } else assert.equal(body, undefined)
}
for (const url of [
  '/readyz',
  '/id',
  '/api/billing/checkout',
  '/api/webhooks/doku/extra',
  '/api/webhooks/doku',
]) {
  const req = { ...mock(), url, method: url.startsWith('/api/') ? 'POST' : 'GET' }
  const res = new ServerResponse(req)
  let called = false
  listener(
    proxy,
    () => {
      called = true
    },
    held,
  )(req, res)
  assert.equal(called, url === '/api/webhooks/doku')
  if (!called) assert.equal(res.statusCode, 503)
}
await refreshApproval(held, async () => Date.now() - 1)
assert.equal(held.suspended, true)
await refreshApproval(held, async () => Date.now() + 3600000)
const expiring = new ServerResponse(mock())
listener(proxy, assert.fail, held)(mock(), expiring)
assert.equal(expiring.statusCode, 200)
assert.equal(expiring.getHeader('X-Hoverli-Review'), 'renew')
await refreshApproval(held, async () => Date.now() + 604800000)
assert.equal(held.suspended, false)
const renewed = new ServerResponse(mock())
listener(proxy, assert.fail, held)(mock(), renewed)
assert.equal(renewed.getHeader('X-Hoverli-Review'), undefined)
assert.match(response.getHeader('Strict-Transport-Security'), /max-age=/)
assert.deepEqual(
  JSON.parse(event(503, '/api/auth/callback/google?code=secret', 'private@example.test')),
  { status: 503, scope: 'auth' },
)
for (const path of [
  '/_astro/Home.D1234Z_x.css',
  '/guide/id-abcdef123456.json',
  '/library/choices-abcdef123456.json',
  '/library/versions-abcdef123456.json',
  '/library/id/a01a/abcdef123456.json',
])
  assert.ok(fingerprinted(path))
for (const path of [
  '/_astro/main.js',
  '/library/index.json',
  '/library/id/a01a/abcdef123456/preview.mp4',
  '/library/id/a01a/abcdef123456/a01a.zip',
  '/share/abcdef123456.json',
])
  assert.ok(!fingerprinted(path))
console.log('Server origin, trusted proxy, Astro IP, shutdown readiness, log privacy and cache rules OK')

if (process.env.TEST_URL) {
  const base = new URL(process.env.TEST_URL)
  assert.ok(
    ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname) &&
      base.protocol === 'http:' &&
      base.href === base.origin + '/',
    'Only test local HTTP servers',
  )
  function request(path, method = 'GET', headers = {}) {
    return new Promise((resolve, reject) => {
      const req = httpRequest(
        base,
        { path, method, headers, signal: AbortSignal.timeout(10000) },
        (res) => {
          const chunks = []
          res.on('data', (chunk) => chunks.push(chunk))
          res.on('error', reject)
          res.on('end', () =>
            resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }),
          )
        },
      )
      req.on('error', reject)
      req.end()
    })
  }
  for (const path of ['/healthz', '/readyz']) {
    for (const method of ['GET', 'HEAD']) {
      const res = await request(path, method)
      assert.equal(res.status, 200)
      assert.equal(res.body.toString(), method === 'GET' ? 'ok' : '')
      assert.equal(res.headers['cache-control'], 'no-store')
      assert.equal(res.headers['x-content-type-options'], 'nosniff')
      assert.equal(res.headers['referrer-policy'], 'no-referrer')
      assert.ok(res.headers['permissions-policy'])
      assert.equal(res.headers['x-frame-options'], 'DENY')
      assert.equal(res.headers['strict-transport-security'], undefined)
    }
    assert.equal((await request(path, 'POST')).status, 405)
    assert.equal((await request(path, 'GET', { host: 'wrong.invalid' })).status, 421)
  }
  assert.equal((await request('/healthz', 'POST', { 'content-length': '393217' })).status, 413)
  const html = await request('/id', 'GET', { 'accept-encoding': 'gzip' })
  assert.equal(html.status, 200)
  assert.equal(html.headers['content-encoding'], 'gzip')
  assert.match(html.headers.vary, /Accept-Encoding/i)
  assert.match(html.headers['content-security-policy'], /frame-src /)
  assert.doesNotMatch(html.headers['cache-control'], /immutable/)
  for (const [folder, pattern] of [
    ['_astro', /\.css$/],
    ['library', /^index-[a-f0-9]{12}\.json$/],
  ]) {
    const name = (await readdir('dist/client/' + folder)).find((file) => pattern.test(file))
    assert.ok(name, 'Build must contain ' + folder)
    const path = '/' + folder + '/' + name
    const res = await request(path)
    assert.equal(res.status, 200)
    assert.match(res.headers['cache-control'], /immutable/)
    assert.ok(res.headers.etag)
    const head = await request(path, 'HEAD')
    assert.equal(head.status, 200)
    assert.equal(head.body.length, 0)
    assert.equal(head.headers['cache-control'], res.headers['cache-control'])
    const cached = await request(path, 'GET', { 'if-none-match': res.headers.etag })
    assert.equal(cached.status, 304)
    assert.equal(cached.headers['cache-control'], res.headers['cache-control'])
    const range = await request(path, 'GET', { range: 'bytes=0-7', 'accept-encoding': 'gzip' })
    assert.equal(range.status, 206)
    assert.equal(range.headers['content-range'], 'bytes 0-7/' + res.body.length)
    assert.equal(range.headers['content-encoding'], undefined)
    assert.deepEqual(range.body, res.body.subarray(0, 8))
    const invalid = await request(path, 'GET', { range: 'bytes=99999999-' })
    assert.equal(invalid.status, 416)
    assert.equal(invalid.headers['cache-control'], 'no-store')
    const stale = await request(path, 'GET', { 'if-match': '"stale"' })
    assert.equal(stale.status, 412)
    assert.equal(stale.headers['cache-control'], 'no-store')
  }
  const status = await request('/api/auth/status', 'GET', forwarded)
  assert.equal(status.status, 200)
  assert.match(status.headers['cache-control'], /no-store/)
  assert.equal(status.headers['content-encoding'], undefined)
  console.log('HTTP health, host validation, limits, security headers, HTML, ranges and cache policy OK')
}
