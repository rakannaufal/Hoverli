import { localFixture } from './runtime-fixture'
import { randomUUID } from 'node:crypto'
import { expect, it, vi } from 'vitest'
import { providers, settings } from './auth-fixtures'

// Opt in only in an isolated sandbox copy with the migrated throwaway database.
it.runIf(process.env.GUIDE_AUTH_FIXTURE === '1')(
  'uses one verified identity on separate devices and rejects replay and account switching',
  async () => {
    const data = providers()
    const { credentials, services } = await import('../src/server/local.mjs')
    const { database, cleanup } = localFixture()
    Object.assign(credentials(), { database })
    const { pool } = services()
    const { begin, challenge, googleCallback, status, verifiedSession, reserveMail } =
      await import('../src/server/identity')
    const { ALL } = await import('../src/pages/api/[...path]')
    const site = settings.PUBLIC_SITE_URL
    const email = 'qa-' + randomUUID() + '@example.org'
    data.email = email
    data.claims = { sub: randomUUID() }
    const cookie = (headers: Headers) =>
      headers
        .getSetCookie()
        .filter((line) => !/Max-Age=0/i.test(line))
        .map((line) => line.split(';')[0])
        .join('; ')
    const request = (cookies = '', path = '/api/auth/status') =>
      new Request(site + path, {
        headers: { cookie: cookies, origin: site, host: new URL(site).host, 'x-guide': '1' },
      })
    const signup = {
      purpose: 'register',
      accepted: true,
      terms: settings.GUIDE_TERMS_VERSION,
      language: 'en',
    }
    async function otp(cookies: string, purpose: string) {
      const headers = new Headers()
      const post = await begin(request(cookies), headers, false, { ...signup, alias: email, purpose })
      expect(post).toEqual({ ok: true })
      expect(cookie(headers)).not.toContain('guide_device')
      const proof = request(cookies + '; ' + cookie(headers))
      const view = await challenge(proof, new Headers(), 'view')
      expect(view).not.toHaveProperty('code')
      const result = new Headers()
      const verified = await challenge(proof, result, 'verify', { otp: data.otp })
      await expect(challenge(proof, new Headers(), 'verify', { otp: data.otp })).rejects.toThrow(
        'expired',
      )
      return { headers: result, cookie: cookie(result), verified }
    }
    async function google(url: string, cookies: string, redirectCookies = cookies) {
      const params = new URL(url).searchParams
      data.nonce = params.get('nonce') ?? ''
      data.challenge = params.get('code_challenge') ?? ''
      const state = params.get('state')
      const path = '/api/auth/callback/google?code=fake&state='
      await expect(
        googleCallback(request(cookies, path + 'a'.repeat(43)), new Headers()),
      ).rejects.toThrow()
      const callback = request(redirectCookies, path + state)
      const headers = new Headers()
      const next = await googleCallback(callback, headers)
      await expect(googleCallback(callback, new Headers())).rejects.toThrow('expired')
      return { next, cookie: cookie(headers) }
    }
    async function googleLogin() {
      const headers = new Headers()
      const result = await begin(request(), headers, true, { purpose: 'login', language: 'en' })
      if (!('redirect' in result) || typeof result.redirect !== 'string')
        throw Error('Missing OAuth redirect')
      return google(result.redirect, cookie(headers))
    }
    try {
      await expect(
        begin(request(), new Headers(), true, { ...signup, accepted: false }),
      ).rejects.toThrow('invalid')
      await expect(
        begin(request(), new Headers(), false, { ...signup, alias: email, terms: 'old' }),
      ).rejects.toThrow('invalid')
      await expect(
        begin(request(), new Headers(), false, { ...signup, alias: 'qa@example.test' }),
      ).rejects.toThrow()
      data.fail = true
      await expect(otp('', 'register')).rejects.toThrow('offline')
      data.fail = false
      const first = await otp('', 'register')
      const second = await otp('', 'login')
      const owner = await verifiedSession(request(first.cookie))
      expect(owner?.user.id).toBeTruthy()
      expect((await verifiedSession(request(second.cookie)))?.user.id).toBe(owner?.user.id)
      const authCookie = first.headers.getSetCookie().find((s) => s.includes('session_token='))
      for (const flag of [/HttpOnly/i, /Secure/i, /SameSite=Lax/i]) expect(authCookie).toMatch(flag)
      expect((await googleLogin()).next).toContain('authError=link')
      const swapped = await otp(first.cookie, 'link')
      if (!('redirect' in swapped.verified) || typeof swapped.verified.redirect !== 'string')
        throw Error('Missing link redirect')
      expect(
        (await google(swapped.verified.redirect, swapped.cookie, second.cookie + '; ' + swapped.cookie))
          .next,
      ).toContain('authError=google')
      const link = await otp(first.cookie, 'link')
      if (!('redirect' in link.verified) || typeof link.verified.redirect !== 'string')
        throw Error('Missing link redirect')
      const linked = await google(link.verified.redirect, first.cookie + '; ' + link.cookie)
      expect(linked.next).toContain('authResult=google')
      expect(await verifiedSession(request(first.cookie))).toBeNull()
      const login = await googleLogin()
      expect(login.next).toContain('authResult=google')
      expect((await verifiedSession(request(login.cookie)))?.user.id).toBe(owner?.user.id)
      expect(await status(request(login.cookie), new Headers())).toMatchObject({
        google: true,
        mode: 'production',
        email,
      })
      const recognize = (path: string, data?: object) =>
        ALL({
          request: new Request(site + '/api/' + path, {
            headers: {
              origin: site,
              host: new URL(site).host,
              cookie: login.cookie,
              'x-guide': '1',
              'content-type': 'application/json',
            },
            method: data ? 'POST' : 'GET',
            body: data ? JSON.stringify(data) : undefined,
          }),
          params: { path },
          clientAddress: '127.0.0.1',
        } as unknown as Parameters<typeof ALL>[0])
      const image = { requestKey: randomUUID(), mediaKey: randomUUID(), observation: 'aligned' }
      vi.stubEnv('GUIDE_RECOGNITION', 'off')
      expect(await (await recognize('auth/status')).json()).toMatchObject({ recognitionPaused: true })
      expect((await recognize('me/image', image)).status).toBe(503)
      expect((await recognize('me/motion', {})).status).toBe(503)
      expect(await (await recognize('me/credits')).json()).toMatchObject({
        remaining: { image: 20, video: 2 },
      })
      vi.stubEnv('GUIDE_RECOGNITION', 'on')
      expect(await (await recognize('me/image', image)).json()).toMatchObject({ charged: true })
      expect(
        (await recognize('me/credits/report', { id: image.requestKey, reason: 'unavailable' })).status,
      ).toBe(200)
      const ledger = await pool.query(
        'SELECT u.request_key,c.state FROM recognition_usage u JOIN credit_cases c USING (request_key,owner_id) WHERE u.owner_id=$1',
        [owner?.user.id],
      )
      expect(ledger.rows).toEqual([{ request_key: image.requestKey, state: 'open' }])
      const logout = await ALL({
        request: new Request(site + '/api/auth/logout-all', {
          method: 'POST',
          headers: {
            origin: site,
            host: new URL(site).host,
            cookie: login.cookie,
            'x-guide': '1',
            'content-type': 'application/json',
          },
          body: '{}',
        }),
        params: { path: 'auth/logout-all' },
        clientAddress: '127.0.0.1',
      } as unknown as Parameters<typeof ALL>[0])
      expect(logout.status).toBe(200)
      for (const device of [second, linked, login])
        expect(await verifiedSession(request(device.cookie))).toBeNull()
      const { digest } = await import('../src/server/core')
      const day = digest('resend:day'),
        month = digest('resend:month')
      await pool.query('UPDATE request_counts SET count=99 WHERE key_hash=$1', [day])
      const race = await Promise.allSettled([reserveMail(), reserveMail()])
      expect(race.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
      await expect(reserveMail()).rejects.toMatchObject({ status: 429 })
      await pool.query('UPDATE request_counts SET reset_at=now() WHERE key_hash=$1', [day])
      await pool.query('UPDATE request_counts SET count=3000 WHERE key_hash=$1', [month])
      await expect(reserveMail()).rejects.toMatchObject({ status: 429 })
      await pool.query('UPDATE request_counts SET reset_at=now() WHERE key_hash=$1', [month])
      await reserveMail()
      expect(
        (await pool.query('SELECT count FROM request_counts WHERE key_hash IN ($1,$2)', [day, month]))
          .rows,
      ).toEqual([{ count: 1 }, { count: 1 }])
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
