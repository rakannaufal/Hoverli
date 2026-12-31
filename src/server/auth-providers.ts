import { createHmac, randomBytes } from 'node:crypto'
import { z } from 'astro/zod'
import { google, verifyGoogleIdToken } from 'better-auth/social-providers'
import { credentials, origin, services } from './local.mjs'
import { digest, ensure } from './core'
import type { Destination } from '../lib/pro'
import type { Locale } from '../lib/shared'

export const address = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email())
  .refine((email) => !/\.(test|localhost|invalid|example)$/.test(email))
export const key = () => randomBytes(32).toString('base64url')
const redirectURI = origin + '/api/auth/callback/google'
const provider = () =>
  google({
    clientId: credentials().GOOGLE_CLIENT_ID,
    clientSecret: credentials().GOOGLE_CLIENT_SECRET,
    disableDefaultScope: true,
    scope: ['openid', 'email'],
    includeGrantedScopes: false,
    prompt: 'select_account',
  })
function proof(label: string, token: string) {
  return createHmac('sha256', credentials().BETTER_AUTH_SECRET)
    .update(label + ':' + token)
    .digest('base64url')
}

type GoogleFlow = {
  purpose: 'login' | 'register' | 'link'
  language: Locale
  destination: Destination
  session_id: string | null
  terms_version: string | null
}

export async function startGoogle(headers: Headers, flow: GoogleFlow) {
  const token = key(),
    state = key()
  const url = await provider().createAuthorizationURL({
    state,
    codeVerifier: proof('pkce', token),
    redirectURI,
  })
  url.searchParams.set('nonce', proof('nonce', token))
  const { pool } = services()
  await pool.query(
    'INSERT INTO oauth_challenges(fingerprint,state_hash,purpose,destination,language,session_id,terms_version) VALUES($1,$2,$3,$4,$5,$6,$7)',
    [
      digest(token),
      digest(state),
      flow.purpose,
      flow.destination,
      flow.language,
      flow.session_id,
      flow.terms_version,
    ],
  )
  headers.append(
    'Set-Cookie',
    '__Host-guide_oauth=' + token + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600',
  )
  return { ok: true, redirect: url.href }
}

export async function consumeGoogle(params: URLSearchParams, token: string) {
  const states = params.getAll('state')
  const state = z
    .string()
    .regex(/^[\w-]{43}$/)
    .parse(states[0])
  ensure(states.length === 1)
  const result = await services().pool.query<GoogleFlow>(
    "DELETE FROM oauth_challenges WHERE fingerprint=$1 AND state_hash=$2 AND created_at>now()-interval '10 minutes' RETURNING *",
    [digest(token), digest(state)],
  )
  const flow = result.rows[0]
  ensure(flow, 410, 'expired')
  return flow
}

export async function googleClaims(params: URLSearchParams, token: string) {
  const codes = params.getAll('code'),
    issuers = params.getAll('iss')
  ensure(
    !params.has('error') &&
      codes.length === 1 &&
      issuers.length <= 1 &&
      (!issuers.length || issuers[0] === 'https://accounts.google.com'),
  )
  const code = z.string().min(1).max(2048).parse(codes[0])
  const tokens = await provider().validateAuthorizationCode({
    code,
    codeVerifier: proof('pkce', token),
    redirectURI,
  })
  ensure(tokens.idToken, 401, 'invalid')
  const audience = credentials().GOOGLE_CLIENT_ID
  const claims = await verifyGoogleIdToken({
    token: tokens.idToken,
    audience,
    nonce: proof('nonce', token),
  })
  ensure(
    claims?.email_verified === true &&
      claims.aud === audience &&
      (!claims.azp || claims.azp === audience) &&
      typeof claims.iat === 'number' &&
      claims.iat * 1000 <= Date.now() + 30000 &&
      claims.iat * 1000 >= Date.now() - 600000 &&
      claims.exp &&
      claims.exp * 1000 > Date.now(),
    401,
    'invalid',
  )
  return { subject: z.string().min(1).max(255).parse(claims.sub), email: address.parse(claims.email) }
}

export async function deliver(email: string, otp: string, lang: Locale) {
  const config = credentials()
  ensure(config.RESEND_API_KEY && config.GUIDE_EMAIL_FROM, 503, 'offline')
  ensure(!config.localEmail || address.parse(email) === config.localEmail, 403, 'method')
  const id = lang === 'id'
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(6000),
    headers: { Authorization: 'Bearer ' + config.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: config.GUIDE_EMAIL_FROM,
      to: [address.parse(email)],
      subject: id ? 'Kode verifikasi Hoverli' : 'Your Hoverli verification code',
      text: id
        ? 'Kode Hoverli Anda ' +
          otp +
          '. Berlaku 5 menit. Jangan bagikan kode ini. Abaikan jika Anda tidak memintanya.'
        : 'Your Hoverli code is ' +
          otp +
          '. It expires in 5 minutes. Never share this code. Ignore this email if you did not request it.',
    }),
  })
  await response.body?.cancel()
  ensure(response.ok, 503, 'offline')
}
