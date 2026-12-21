import { dev } from 'astro'
import { verifyPassword } from 'better-auth/crypto'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { z } from 'astro/zod'
import { origin, sandbox, services, isSuspended, rolePreviewSide } from '../src/server/local.mjs'
import { demoServer } from './frames.mjs'
import { startStaffSandbox } from './staff-sandbox.mjs'
import { api, prepareAccounts } from './role-fixtures.mjs'

// This launcher alone installs the two pages and their login endpoint. No production route.
const site = new URL(origin)
const preview = new URL(process.env.PUBLIC_PREVIEW_URL)
const loopback = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])
const loginPages = new Map([
  ['/id/masuk', '/id/uji'],
  ['/en/login', '/en/test'],
])
if (
  !sandbox ||
  (rolePreviewSide
    ? preview.href !== 'http://127.0.0.1:4334/'
    : origin !== 'http://localhost:4321' || preview.href !== 'http://127.0.0.1:4322/') ||
  process.env.GUIDE_STAFF_PORTAL !== 'sandbox' ||
  existsSync('.env') ||
  [
    'DATABASE_URL',
    'GUIDE_PUBLIC_DATABASE_URL',
    'GUIDE_TRUSTED_PROXY_IP',
    'DOKU_MODE',
    'XENDIT_MODE',
    'RESEND_API_KEY',
  ].some((key) => process.env[key])
)
  throw Error('Use the isolated local sandbox without provider configuration')
process.umask(0o077)
process.env.ASTRO_TELEMETRY_DISABLED = '1'
process.env.GUIDE_ROLE_PREVIEW = '1'
process.env.PUBLIC_USAGE_METRICS = '1'
const input = z.strictObject({
  email: z.string().trim().toLowerCase().max(80).email(),
  password: z.string().min(1).max(128),
})
let accounts
let attempts = 0
let reset = 0
let pending = 0
async function login(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  const send = (status, area) => res.writeHead(status).end(JSON.stringify({ area }))
  if (req.method !== 'POST') return send(405)
  if (
    req.headers.origin !== origin ||
    req.headers['x-guide'] !== '1' ||
    (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
  )
    return send(403)
  if (req.headers['content-type'] !== 'application/json') return send(415)
  const length = Number(req.headers['content-length'])
  if (!Number.isInteger(length) || length < 1 || length > 1024) return send(413)
  if (!accounts) return send(503)
  if (Date.now() >= reset) {
    attempts = 0
    reset = Date.now() + 60000
  }
  if (++attempts > 24 || pending >= 2) {
    res.setHeader('Retry-After', '60')
    return send(429)
  }
  pending++
  try {
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    const data = input.safeParse(JSON.parse(Buffer.concat(chunks).toString('utf8')))
    if (!data.success) return send(400)
    const { email, password } = data.data
    const record = accounts.get(email)
    const hash = record?.hash ?? accounts.values().next().value.hash
    if (!(await verifyPassword({ hash, password })) || !record) return send(401)
    // Keep the real logout and revocation flows when switching between two actors.
    const cookie = req.headers.cookie || ''
    if ((await api('auth/status', undefined, cookie)).data.signedIn) return send(409, 'customer')
    if (/(?:^|;\s*)guide_staff_local=/.test(cookie)) {
      const result = await fetch(origin + '/api/staff', {
        method: 'POST',
        headers: { origin, 'content-type': 'application/json', 'x-guide': '1', cookie },
        body: JSON.stringify({ action: 'session' }),
        redirect: 'error',
        signal: AbortSignal.timeout(5000),
      })
      await result.body?.cancel()
      if (result.ok) return send(409, 'staff')
      if (result.status !== 401) return send(503)
    }
    if (record.mint) {
      const result = await api('staff', { action: 'login', code: record.mint() })
      res.setHeader('Set-Cookie', result.cookies)
      return send(200, 'staff')
    }
    if (await isSuspended(record.owner)) return send(403, 'suspended')
    const session = await services().auth.api.verifiedLogin({
      headers: new Headers({ origin }),
      body: { owner: record.owner },
      asResponse: true,
    })
    if (!session.ok) return send(503)
    res.setHeader('Set-Cookie', [
      ...session.headers.getSetCookie(),
      'guide_active=1; Path=/; SameSite=Lax; Max-Age=86400',
    ])
    return send(200, 'customer')
  } catch (error) {
    return send(error instanceof SyntaxError ? 400 : 503)
  } finally {
    pending--
  }
}

const broker = await startStaffSandbox()
const frames = demoServer(site, preview)
let server
async function stop() {
  accounts = undefined
  await server?.stop()
  frames.close()
  await broker.close()
  await services().pool.end()
}
try {
  frames.listen(Number(preview.port), preview.hostname)
  await once(frames, 'listening')
  server = await dev({
    logLevel: 'error',
    server: { host: site.hostname, port: Number(site.port) },
    integrations: [
      {
        name: 'local-role-login',
        hooks: {
          'astro:config:setup': ({ injectRoute }) => {
            for (const pattern of loginPages.values())
              injectRoute({ pattern, entrypoint: './scripts/RoleLogin.astro', prerender: false })
          },
          'astro:server:setup': ({ server }) => {
            server.middlewares.use((req, res, next) => {
              if (req.headers.host !== site.host || !loopback.has(req.socket.remoteAddress))
                return res.writeHead(421).end()
              if (req.url === '/api/staff/preview-login') return void login(req, res)
              if (req.method === 'GET' || req.method === 'HEAD') {
                const url = URL.parse(req.url, origin)
                if (!url || url.origin !== origin) return res.writeHead(400).end()
                if (['/id/admin/masuk', '/en/admin/login'].includes(url.pathname))
                  return res
                    .writeHead(302, {
                      Location: url.pathname.startsWith('/id/') ? '/id/masuk' : '/en/login',
                      'Cache-Control': 'no-store',
                    })
                    .end()
                // Keep the navbar URL and intent. The simulated OTP flow remains opt-in.
                const page = loginPages.get(url.pathname)
                if (page && url.searchParams.get('method') !== 'code') req.url = page + url.search
              }
              next()
            })
          },
        },
      },
    ],
    vite: {
      server: {
        strictPort: true,
        cors: false,
        watch: { ignored: ['**/.local/**', '**/test-results/**'] },
      },
    },
  })
  if (server.address.port !== Number(site.port) || !loopback.has(server.address.address))
    throw Error('Invalid sandbox binding')
  accounts = await prepareAccounts(broker)
  // A disposable, unassigned identity for the access form, separate from all sign-ins.
  process.env.GUIDE_ROLE_CANDIDATE = await broker.candidate('trainee')
  console.log('Hoverli role preview ready:', origin + '/id/masuk')
  for (const name of ['SIGINT', 'SIGTERM', 'SIGHUP'])
    process.once(name, async () => {
      await stop()
      process.exit(0)
    })
} catch (error) {
  await stop()
  throw error
}
