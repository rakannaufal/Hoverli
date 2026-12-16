// @ts-check
import { AsyncLocalStorage } from 'node:async_hooks'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import pg from 'pg'
import { betterAuth } from 'better-auth'
import { emailOTP } from 'better-auth/plugins/email-otp'
import { siteName } from '../lib/brand.mjs'
export const origin = new URL(process.env.PUBLIC_SITE_URL || 'http://localhost:4321').origin
export const enabled =
  process.env.GUIDE_SANDBOX === '1' && /^(http:\/\/localhost|http:\/\/127\.0\.0\.1):\d+$/.test(origin)
const mail = /** @type {AsyncLocalStorage<{code?:string;selected:string}>} */ (new AsyncLocalStorage())
function makeServices() {
  if (!enabled) throw Error('Local sandbox disabled')
  const settings = JSON.parse(readFileSync(resolve('.local/sandbox.json'), 'utf8'))
  if (!['password', 'auth', 'callback'].every((k) => /^[A-Za-z0-9_-]{43}$/.test(settings[k])))
    throw Error('Invalid sandbox configuration')
  const pool = new pg.Pool({
    user: 'guide_app',
    database: 'guide_test',
    password: String(settings.password),
    port: 55432,
    host: resolve('.local/socket'),
    max: 8,
    connectionTimeoutMillis: 1800,
    idleTimeoutMillis: 15000,
    statement_timeout: 5000,
  })
  pool.on('error', () => console.error('Local database connection interrupted'))
  const options = {
    appName: siteName + ' Sandbox',
    baseURL: origin,
    database: pool,
    secret: String(settings.auth),
    trustedOrigins: [origin],
    session: { expiresIn: 86400, updateAge: 3600, cookieCache: { enabled: false } },
    advanced: {
      cookiePrefix: 'guide_local',
      defaultCookieAttributes: { httpOnly: true, sameSite: /** @type {const} */ ('lax'), secure: false },
      disableIPTracking: true,
    },
    plugins: [
      emailOTP({
        expiresIn: 300,
        allowedAttempts: 3,
        storeOTP: 'hashed',
        generateOTP: () => mail.getStore()?.selected,
        async sendVerificationOTP({ otp, type, email }) {
          const receipt = mail.getStore()
          if (!receipt || !email.endsWith('@example.test') || type !== 'sign-in')
            throw Error('Local delivery only')
          receipt.code = otp
        },
      }),
    ],
    logger: { disabled: true },
  }
  const auth = betterAuth(options)
  /**
   * @param {string} email
   * @param {string} selected
   */
  async function sendCode(email, selected) {
    /** @type {{code?:string;selected:string}} */
    const receipt = { selected }
    await mail.run(receipt, () => auth.api.sendVerificationOTP({ body: { type: 'sign-in', email } }))
    if (!receipt.code) throw Error('Local receipt missing')
    return receipt.code
  }
  return { pool, auth, options, sendCode, callback: String(settings.callback) }
}
/** @type {ReturnType<typeof makeServices>|undefined} */
let cached
export function services() {
  if (!cached) cached = makeServices()
  return cached
}
