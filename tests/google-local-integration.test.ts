import { randomUUID } from 'node:crypto'
import { it, expect, vi } from 'vitest'
import { localFixture } from './runtime-fixture'
import { providers, settings } from './auth-fixtures'

for (const mail of [false, true])
  it.runIf(process.env.GUIDE_AUTH_FIXTURE === '1')(
    'limits OAuth and payments to the intended preview scope, email enabled: ' + mail,
    async () => {
      vi.resetModules()
      const email = 'qa-' + randomUUID() + '@example.org'
      const site = 'http://localhost:4321'
      const data = providers(site)
      const callback = '/api/auth/callback/google'
      const address = new URL(
        'postgresql://db.abcdefghijklmnopqrst.supabase.co:5432/postgres?sslmode=verify-full',
      )
      address.username = 'hoverli_app'
      address.password = randomUUID()
      data.claims = { sub: randomUUID() }
      for (const [name, value] of Object.entries({
        HOST: 'localhost',
        GUIDE_AUTH: mail ? 'providers-local' : 'google-local',
        GUIDE_STAFF_PORTAL: 'off',
        GUIDE_ORDERS: 'off',
        GUIDE_SUPPORT: 'off',
        GUIDE_LOCAL_GOOGLE_EMAIL: email,
        PUBLIC_SITE_URL: site,
        RESEND_API_KEY: mail ? settings.RESEND_API_KEY : undefined,
        GUIDE_EMAIL_FROM: mail ? 'onboarding@resend.dev' : undefined,
        DATABASE_URL: address.href,
      }))
        vi.stubEnv(name, value)
      const { credentials, services } = await import('../src/server/local.mjs')
      const { database, cleanup } = localFixture()
      Object.assign(credentials(), { database })
      const { pool } = services()
      const { ALL } = await import('../src/pages/api/[...path]')
      const { GET } = await import('../src/pages/api/auth/callback/google')
      const request = (path: string, cookie = '', body?: object) =>
        new Request(site + path, {
          method: body ? 'POST' : 'GET',
          headers: {
            origin: site,
            host: 'localhost:4321',
            'x-guide': '1',
            cookie,
            'content-type': 'application/json',
          },
          body: body && JSON.stringify(body),
        })
      const api = async (path: string, body?: object, cookie = '') =>
        ALL({
          request: request('/api/' + path, cookie, body),
          params: { path },
          clientAddress: '127.0.0.1',
        } as unknown as Parameters<typeof ALL>[0])
      const cookies = (res: Response) =>
        res.headers
          .getSetCookie()
          .filter((line) => !/Max-Age=0/i.test(line))
          .map((line) => line.split(';')[0])
          .join('; ')
      async function signup(address: string) {
        data.email = address
        const start = await api('auth/google', {
          purpose: 'register',
          language: 'id',
          accepted: true,
          terms: settings.GUIDE_TERMS_VERSION,
        })
        expect(start.status).toBe(200)
        expect(start.headers.get('set-cookie')).toMatch(
          /__Host-guide_oauth=.+; HttpOnly; Secure; SameSite=Lax/,
        )
        const params = new URL((await start.json()).redirect).searchParams
        expect(params.get('redirect_uri')).toBe(site + callback)
        data.challenge = params.get('code_challenge') || ''
        data.nonce = params.get('nonce') || ''
        const complete = () =>
          GET({
            request: request(callback + '?code=fake&state=' + params.get('state'), cookies(start)),
            clientAddress: '127.0.0.1',
          } as Parameters<typeof GET>[0])
        const res = await complete()
        expect(res.status).toBe(303)
        expect((await complete()).headers.get('location')).toContain('authError=google')
        return res
      }
      try {
        const initial = await (await api('auth/status')).json()
        expect(initial).toMatchObject({ localPreview: true, signedIn: false, payments: 'off' })
        expect(!!initial.googleOnly).toBe(!mail)
        for (const path of [
          ...(mail ? [] : ['auth/code', 'auth/resend', 'auth/verify']),
          'webhooks/doku',
          'webhooks/xendit',
          'billing/orders',
          'me/refunds',
        ])
          expect((await api(path, {})).status).toBe(403)
        if (!mail) expect((await api('auth/challenge')).status).toBe(403)
        const wrong = 'other-' + email
        const denied = await signup(wrong)
        expect(denied.headers.get('location')).toContain('authError=google')
        expect(cookies(denied)).toBe('')
        expect((await pool.query('SELECT 1 FROM "user" WHERE email=$1', [wrong])).rowCount).toBe(0)
        const approved = await signup(email)
        expect(approved.headers.get('location')).toContain('authResult=google')
        const session = cookies(approved)
        const status = async () => (await api('auth/status', undefined, session)).json()
        expect(await status()).toMatchObject({ signedIn: true, email, google: true })
        expect((await api('auth/logout-all', {}, session)).status).toBe(200)
        expect(await status()).toMatchObject({ signedIn: false })
        if (mail) {
          expect((await api('auth/code', { purpose: 'login', alias: wrong })).status).toBe(403)
          expect(data.otp).toBe('')
          const sent = await api('auth/code', { purpose: 'login', alias: email })
          expect(sent.status).toBe(200)
          expect(await sent.json()).toEqual({ ok: true })
          expect(data.otp).toMatch(/^\d{6}$/)
          const verified = await api('auth/verify', { otp: data.otp }, cookies(sent))
          expect(verified.status).toBe(200)
          expect(await (await api('auth/status', undefined, cookies(verified))).json()).toMatchObject({
            signedIn: true,
            email,
            google: true,
          })
          expect((await api('auth/verify', { otp: data.otp }, cookies(sent))).status).toBe(410)
        }
      } finally {
        await pool.query('DELETE FROM login_challenges WHERE target=$1', [email])
        await cleanup('DELETE FROM "user" WHERE email=$1', [email])
        await pool.end()
        vi.unstubAllGlobals()
        vi.unstubAllEnvs()
      }
    },
    30000,
  )
