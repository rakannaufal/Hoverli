import { createHmac } from 'node:crypto'
import { expect, it, vi, afterAll } from 'vitest'
import { providers, settings } from './auth-fixtures'
const data = providers()
const { authConfiguration, databaseOptions, services } = await import('../src/server/local.mjs')
const { oauthPreview } = await import('../scripts/google-local.mjs')
const { key, googleClaims, startGoogle, consumeGoogle, deliver, address } =
  await import('../src/server/auth-providers')
afterAll(async () => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  await services().pool.end()
})
it('requires full configuration, a dedicated HTTPS origin and certificate verification off loopback', () => {
  expect(authConfiguration(settings)).toBeDefined()
  for (const field of Object.keys(settings).filter((field) => field !== 'GUIDE_SANDBOX'))
    expect(authConfiguration({ ...settings, [field]: undefined })).toBeUndefined()
  for (const PUBLIC_SITE_URL of [
    'https://localhost',
    'https://127.0.0.1',
    'http://example.org',
    'https://example.org/path',
  ])
    expect(authConfiguration({ ...settings, PUBLIC_SITE_URL })).toBeUndefined()
  expect(authConfiguration({ ...settings, GUIDE_SANDBOX: '1' })).toBeUndefined()
  const db = settings.DATABASE_URL.replace('localhost', 'db.example.org')
  expect(databaseOptions(db).ssl).toEqual({ rejectUnauthorized: true })
  expect(() => databaseOptions(db + '?sslmode=disable')).toThrow()
  expect(address.safeParse('a@example.test').success).toBe(false)
  expect(services().auth.api.verifiedLogin.path).toBeUndefined()
})
it('isolates local Google testing from simulation, production billing and privileged database access', () => {
  const config = {
    ...settings,
    GUIDE_AUTH: 'google-local',
    GUIDE_ORDERS: 'off',
    GUIDE_STAFF_PORTAL: 'off',
    GUIDE_LOCAL_GOOGLE_EMAIL: 'Owner@example.org',
    PUBLIC_SITE_URL: 'http://localhost:4321',
    HOST: 'localhost',
    DATABASE_URL:
      'postgresql://hoverli_app:' +
      key() +
      '@db.abcdefghijklmnopqrst.supabase.co:5432/postgres?sslmode=verify-full',
    RESEND_API_KEY: undefined,
    GUIDE_EMAIL_FROM: undefined,
  }
  expect(authConfiguration(config)?.localEmail).toBe('owner@example.org')
  const client = {
    web: {
      client_id: config.GOOGLE_CLIENT_ID,
      client_secret: config.GOOGLE_CLIENT_SECRET,
      project_id: 'hoverli',
      redirect_uris: ['http://localhost:4321/api/auth/callback/google'],
    },
  }
  const web = {
    ...config,
    GUIDE_PUBLIC_DATABASE_URL: config.DATABASE_URL.replace('hoverli_app', 'hoverli_public'),
    DOKU_MODE: 'live',
    DATABASE_MIGRATION_URL: 'not-for-preview',
  }
  const { env } = oauthPreview(web, client, config.GUIDE_LOCAL_GOOGLE_EMAIL)
  const { env: both } = oauthPreview(web, client, config.GUIDE_LOCAL_GOOGLE_EMAIL, {
    RESEND_API_KEY: settings.RESEND_API_KEY,
  })
  expect(authConfiguration(both)?.localEmail).toBe('owner@example.org')
  expect(authConfiguration({ ...both, GUIDE_EMAIL_FROM: 'owner@example.org' })).toBeUndefined()
  expect(authConfiguration({ ...both, RESEND_API_KEY: undefined })).toBeUndefined()
  expect(authConfiguration({ ...settings, GUIDE_EMAIL_FROM: 'onboarding@resend.dev' })).toBeUndefined()
  expect(env).not.toHaveProperty('DATABASE_MIGRATION_URL')
  expect(env).not.toHaveProperty('DOKU_MODE')
  expect(env).not.toHaveProperty('GUIDE_PUBLIC_DATABASE_URL')
  for (const url of [config.DATABASE_URL, web.GUIDE_PUBLIC_DATABASE_URL.replace('abcd', 'zyxw')])
    expect(() =>
      oauthPreview({ ...web, GUIDE_PUBLIC_DATABASE_URL: url }, client, config.GUIDE_LOCAL_GOOGLE_EMAIL),
    ).toThrow()
  expect(() =>
    oauthPreview(web, { web: { ...client.web, project_id: 'other' } }, config.GUIDE_LOCAL_GOOGLE_EMAIL),
  ).toThrow()
  for (const redirect_uris of [[], [...client.web.redirect_uris, 'https://www.example.org']])
    expect(() =>
      oauthPreview(web, { web: { ...client.web, redirect_uris } }, config.GUIDE_LOCAL_GOOGLE_EMAIL),
    ).toThrow()
  for (const update of [
    { GUIDE_AUTH: 'production' },
    { GUIDE_ORDERS: 'on' },
    { GUIDE_SANDBOX: '1' },
    { PUBLIC_SITE_URL: 'https://sample.org' },
    { HOST: '0.0.0.0' },
    { GUIDE_LOCAL_GOOGLE_EMAIL: '' },
    { DATABASE_URL: config.DATABASE_URL.replace('hoverli_app', 'hoverli_owner') },
    { GUIDE_TRUSTED_PROXY_IP: '127.0.0.1' },
    { DOKU_MODE: 'live' },
    { RESEND_API_KEY: settings.RESEND_API_KEY },
  ])
    expect(authConfiguration({ ...config, ...update })).toBeUndefined()
})
it('rejects duplicate OAuth state and validates PKCE, nonce, signature, issuer, audience, expiry and verified email', async () => {
  const pool = services().pool
  const db = vi.spyOn(pool, 'query').mockImplementation(async () => {})
  const headers = new Headers()
  const result = await startGoogle(headers, {
    purpose: 'login',
    terms_version: null,
    session_id: null,
    language: 'id',
    destination: {},
  })
  const url = new URL(result.redirect)
  expect(url.origin).toBe('https://accounts.google.com')
  expect(url.searchParams.get('scope')).toBe('openid email')
  expect(url.searchParams.get('code_challenge_method')).toBe('S256')
  const cookie = headers.get('Set-Cookie') ?? ''
  expect(cookie).toMatch(/HttpOnly; Secure; SameSite=Lax/)
  const token = cookie.split(';')[0]?.split('=')[1] ?? ''
  data.challenge = url.searchParams.get('code_challenge') ?? ''
  data.nonce = url.searchParams.get('nonce') ?? ''
  expect(data.nonce).toBe(
    createHmac('sha256', settings.BETTER_AUTH_SECRET)
      .update('nonce:' + token)
      .digest('base64url'),
  )
  const state = url.searchParams.get('state') ?? ''
  expect(db).toHaveBeenCalledExactlyOnceWith(
    expect.stringMatching(/^INSERT INTO oauth_challenges/),
    expect.any(Array),
  )
  db.mockClear()
  await expect(
    consumeGoogle(new URLSearchParams('state=' + state + '&state=' + key()), token),
  ).rejects.toThrow()
  expect(db).not.toHaveBeenCalled()
  const params = new URLSearchParams({ code: 'fake' })
  await expect(googleClaims(params, token)).resolves.toEqual({
    subject: 'fixture-google',
    email: data.email,
  })
  for (const claims of [
    { nonce: 'other' },
    { iat: Math.floor(Date.now() / 1000) + 3600 },
    { iat: Math.floor(Date.now() / 1000) - 7200 },
    { email_verified: false },
    { aud: 'other' },
    { exp: 1 },
    { iss: 'https://other.invalid' },
    { azp: 'unrelated' },
    { sub: '' },
  ]) {
    data.claims = claims
    await expect(googleClaims(params, token)).rejects.toThrow()
  }
  data.claims = {}
  data.fail = true
  await expect(googleClaims(params, token)).rejects.toThrow()
  data.fail = false
  db.mockRestore()
})
it('sends the code only via the configured mail transport and detects failed delivery', async () => {
  expect(await deliver(data.email, '000111', 'id')).toBeUndefined()
  expect(data.otp).toBe('000111')
  data.fail = true
  await expect(deliver(data.email, '000112', 'en')).rejects.toThrow('offline')
})
