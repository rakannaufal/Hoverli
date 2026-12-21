// @ts-check
import { createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import pg from 'pg'
import { betterAuth } from 'better-auth'
import { createAuthEndpoint } from 'better-auth/api'
import { setSessionCookie } from 'better-auth/cookies'
import { z } from 'astro/zod'
import { siteName } from '../lib/brand.mjs'

/**
 * The project uses direct PostgreSQL or Supavisor session mode only.
 * @param {URL} url
 */
export function supabaseConnection(url) {
  const direct = /^db\.([a-z0-9]{20})\.supabase\.co$/.exec(url.hostname)
  const session = /^[a-z0-9-]+\.pooler\.supabase\.com$/.test(url.hostname)
  if (!direct && !session) {
    if (/\.supabase\.(co|com)\.?$/.test(url.hostname)) throw Error('Invalid Supabase host')
    return null
  }
  const [role, project, extra] = decodeURIComponent(url.username).split('.')
  if (
    !role ||
    !/^[a-z_][a-z0-9_]{2,62}$/.test(role) ||
    extra !== undefined ||
    (session ? !/^[a-z0-9]{20}$/.test(project || '') : project !== undefined) ||
    ['postgres', 'anon', 'authenticated', 'service_role', 'authenticator'].includes(role) ||
    role.startsWith('supabase_') ||
    (url.port && url.port !== '5432') ||
    url.pathname !== '/postgres' ||
    url.search !== '?sslmode=verify-full'
  )
    throw Error('Invalid Supabase connection')
  return { role, project: direct?.[1] || project }
}

/** @param {string} connectionString */
export function databaseOptions(connectionString) {
  const url = new URL(connectionString)
  if (
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    !url.hostname ||
    !/^\/[\w-]+$/.test(url.pathname) ||
    !url.username ||
    !url.password ||
    (url.search && url.search !== '?sslmode=verify-full') ||
    url.hash
  )
    throw Error('Invalid database configuration')
  supabaseConnection(url)
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) && !url.search
  // Never let connection-string parameters override certificate validation.
  url.search = ''
  return { connectionString: url.href, ssl: local ? false : { rejectUnauthorized: true } }
}

/** @param {NodeJS.ProcessEnv} env */
export function authConfiguration(env) {
  const localMail = env.GUIDE_AUTH === 'providers-local'
  const localGoogle = env.GUIDE_AUTH === 'google-local' || localMail
  if (
    (!localGoogle && env.GUIDE_AUTH !== 'production') ||
    (env.GUIDE_SANDBOX && env.GUIDE_SANDBOX !== '0')
  )
    return
  if (
    localGoogle &&
    (env.PUBLIC_SITE_URL !== 'http://localhost:4321' ||
      env.GUIDE_SANDBOX !== '0' ||
      env.GUIDE_ORDERS !== 'off' ||
      env.GUIDE_STAFF_PORTAL !== 'off' ||
      env.HOST !== 'localhost' ||
      env.GUIDE_TRUSTED_PROXY_IP ||
      env.DOKU_MODE ||
      env.XENDIT_MODE ||
      env.XENDIT_CALLBACK_TOKEN ||
      (localMail
        ? !env.RESEND_API_KEY || env.GUIDE_EMAIL_FROM !== 'onboarding@resend.dev'
        : env.RESEND_API_KEY || env.GUIDE_EMAIL_FROM) ||
      !z.email().safeParse(env.GUIDE_LOCAL_GOOGLE_EMAIL).success)
  )
    return
  const required = z
    .object({
      PUBLIC_SITE_URL: z.url(),
      DATABASE_URL: z.string().min(1),
      BETTER_AUTH_SECRET: z
        .string()
        .regex(/^[A-Za-z0-9_-]{43,128}$/)
        .refine((s) => new Set(s).size >= 16),
      GOOGLE_CLIENT_ID: z.string().regex(/^[\w-]+\.apps\.googleusercontent\.com$/),
      GOOGLE_CLIENT_SECRET: z.string().regex(/^[\w-]{16,256}$/),
      RESEND_API_KEY: z
        .string()
        .regex(/^re_[\w-]{16,256}$/)
        .optional(),
      GUIDE_EMAIL_FROM: z
        .email()
        .max(254)
        .refine((s) => !s.endsWith('.test'))
        .optional(),
      GUIDE_TERMS_VERSION: z.string().regex(/^[\w.-]{1,64}$/),
    })
    .safeParse(env)
  if (!required.success) return
  const cfg = required.data
  const site = new URL(cfg.PUBLIC_SITE_URL)
  if (
    !localGoogle &&
    (!cfg.RESEND_API_KEY ||
      !cfg.GUIDE_EMAIL_FROM ||
      cfg.GUIDE_EMAIL_FROM.toLowerCase().endsWith('@resend.dev') ||
      site.protocol !== 'https:' ||
      site.href !== site.origin + '/' ||
      !site.hostname.includes('.') ||
      /(^|\.)(localhost|test|local)$|^\d+\.\d+\.\d+\.\d+$/.test(site.hostname))
  )
    return
  try {
    if (localGoogle && supabaseConnection(new URL(cfg.DATABASE_URL))?.role !== 'hoverli_app') return
    return {
      ...cfg,
      database: databaseOptions(cfg.DATABASE_URL),
      localEmail: localGoogle ? env.GUIDE_LOCAL_GOOGLE_EMAIL?.toLowerCase() : undefined,
    }
  } catch {
    return
  }
}
const site = URL.parse(process.env.PUBLIC_SITE_URL ?? 'http://localhost:4321')
export const origin = site?.origin ?? 'https://invalid.invalid'
export const sandbox =
  process.env.GUIDE_SANDBOX === '1' &&
  !process.env.GUIDE_AUTH &&
  site?.href === origin + '/' &&
  /^(http:\/\/localhost|http:\/\/127\.0\.0\.1):\d+$/.test(origin)
export const rolePreviewSide = sandbox && origin === 'http://localhost:4333'
export const staffSocket = sandbox
  ? resolve(rolePreviewSide ? '.local/staff-preview.sock' : '.local/staff.sock')
  : '/run/hoverli/staff.sock'
const config = authConfiguration(process.env)
export const production = !!config
export const localPreview = !!config?.localEmail
export const googleOnly = localPreview && !config?.RESEND_API_KEY
export const enabled = production || sandbox
export function credentials() {
  if (!config) throw Error('Identity providers disabled')
  return config
}

/** @param {string} owner */
export async function isSuspended(owner) {
  const result = await services().pool.query(
    'SELECT 1 FROM customer_access WHERE owner_id=$1 AND suspended_at IS NOT NULL',
    [owner],
  )
  return !!result.rowCount
}

// Pathless Better Auth endpoint. Only the server can invoke this after a committed identity check.
const verifiedLogin = createAuthEndpoint(
  {
    method: 'POST',
    body: z.strictObject({ owner: z.string().min(1) }),
  },
  async (ctx) => {
    const adapter = ctx.context.internalAdapter
    const user = await adapter.findUserById(ctx.body.owner)
    if (!user?.emailVerified) throw Error('Missing verified identity')
    const session = await adapter.createSession(user.id)
    await setSessionCookie(ctx, { session, user })
    return ctx.json({ id: session.id })
  },
)

function makeServices() {
  if (!enabled) throw Error('Private service disabled')
  const settings = sandbox ? JSON.parse(readFileSync(resolve('.local/sandbox.json'), 'utf8')) : null
  if (sandbox && !['password', 'auth', 'callback'].every((k) => /^[A-Za-z0-9_-]{43}$/.test(settings[k])))
    throw Error('Invalid sandbox configuration')
  const secret = config?.BETTER_AUTH_SECRET ?? String(settings.auth)
  const pool = new pg.Pool({
    ...(config?.database ?? {
      user: 'guide_app',
      database: 'guide_test',
      password: String(settings.password),
      port: 55432,
      host: resolve('.local/socket'),
    }),
    max: 8,
    connectionTimeoutMillis: production ? 4500 : 1800,
    idleTimeoutMillis: 15000,
    statement_timeout: 5000,
  })
  pool.on('error', () => console.error('Private database connection interrupted'))
  const options = {
    appName: siteName + (sandbox ? ' Sandbox' : ''),
    baseURL: origin,
    database: pool,
    secret,
    trustedOrigins: [origin],
    session: { expiresIn: 86400, updateAge: 3600, cookieCache: { enabled: false } },
    advanced: {
      cookiePrefix: sandbox ? 'guide_local' : 'guide',
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: /** @type {const} */ ('lax'),
        secure: production,
      },
      disableIPTracking: true,
    },
    plugins: [{ id: 'verified-login', endpoints: { verifiedLogin } }],
    logger: { disabled: true },
  }
  const auth = betterAuth(options)
  const callback = sandbox
    ? String(settings.callback)
    : createHmac('sha256', secret).update('guide:internal').digest('base64url')
  return { pool, auth, options, callback }
}
/** @type {ReturnType<typeof makeServices>|undefined} */
let cached
export function services() {
  if (!cached) cached = makeServices()
  return cached
}
