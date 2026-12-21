import { createHash, generateKeyPairSync, randomBytes, sign } from 'node:crypto'
import { expect, vi } from 'vitest'
const random = () => randomBytes(32).toString('base64url')
export const settings = {
  GUIDE_AUTH: 'production',
  GUIDE_SANDBOX: '0',
  PUBLIC_SITE_URL: 'https://guide.example.org',
  DATABASE_URL: 'postgres://mock:' + random() + '@localhost:1/unavailable',
  GOOGLE_CLIENT_ID: 'fake.apps.googleusercontent.com',
  GOOGLE_CLIENT_SECRET: random(),
  BETTER_AUTH_SECRET: random(),
  RESEND_API_KEY: 're_' + random(),
  GUIDE_EMAIL_FROM: 'sender@example.org',
  GUIDE_TERMS_VERSION: 'fixture-v1',
}
export function providers(site = settings.PUBLIC_SITE_URL) {
  for (const [name, value] of Object.entries(settings)) vi.stubEnv(name, value)
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const kid = 'test'
  const encode = (data: unknown) => Buffer.from(JSON.stringify(data)).toString('base64url')
  const data = {
    otp: '',
    nonce: '',
    challenge: '',
    email: 'someone@example.org',
    claims: {} as Record<string, unknown>,
    fail: false,
  }
  const mock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(input, init)
    if (req.url === 'https://api.resend.com/emails') {
      expect(req.headers.get('authorization')).toBe('Bearer ' + settings.RESEND_API_KEY)
      const body = await req.json()
      expect(body.to).toEqual([data.email])
      data.otp = body.text.match(/\b\d{6}\b/)[0]
      return Response.json({}, { status: data.fail ? 500 : 200 })
    }
    if (req.url === 'https://oauth2.googleapis.com/token') {
      const params = new URLSearchParams(await req.text())
      expect(params.get('redirect_uri')).toBe(site + '/api/auth/callback/google')
      const verifier = params.get('code_verifier') || ''
      expect(createHash('sha256').update(verifier).digest('base64url')).toBe(data.challenge)
      const now = Math.floor(Date.now() / 1000)
      const signingInput =
        encode({ alg: 'RS256', kid }) +
        '.' +
        encode({
          iss: 'https://accounts.google.com',
          aud: settings.GOOGLE_CLIENT_ID,
          sub: 'fixture-google',
          iat: now,
          exp: now + 120,
          nonce: data.nonce,
          email: data.email,
          email_verified: true,
          ...data.claims,
        })
      const signature = sign('RSA-SHA256', Buffer.from(signingInput), privateKey)
      if (data.fail) signature[0] = 0xff ^ (signature[0] ?? 0)
      return Response.json({ id_token: signingInput + '.' + signature.toString('base64url') })
    }
    if (req.url === 'https://www.googleapis.com/oauth2/v3/certs')
      return Response.json({
        keys: [{ ...publicKey.export({ format: 'jwk' }), kid, alg: 'RS256' }],
      })
    throw Error('Unexpected external request blocked')
  })
  vi.stubGlobal('fetch', mock)
  return data
}
