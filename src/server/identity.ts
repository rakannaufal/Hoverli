import { proEnabled } from '../lib/features.mjs'
import { createHmac, randomInt, randomUUID } from 'node:crypto'
import { z } from 'astro/zod'
import entries from '../../.generated/examples.json'
import { guides } from './boards'
import { digest, ensure, limit, transaction, verifyToken, Problem, type DB } from './core'
import {
  services,
  credentials,
  production,
  sandbox,
  googleOnly,
  localPreview,
  isSuspended,
} from './local.mjs'
import { address, key, startGoogle, consumeGoogle, googleClaims, deliver } from './auth-providers'
import { routes, type Locale } from '../lib/shared'
import type { Destination } from '../lib/pro'

const secretKey = z.string().regex(/^[a-zA-Z0-9_-]{43}$/)
const alias = z
  .string()
  .trim()
  .toLowerCase()
  .max(80)
  .regex(/^[a-z0-9][a-z0-9_-]{0,40}@example\.test$/)
const action = z.enum(['login', 'register', 'link', 'unlink', 'legacy'])
const intent = z
  .strictObject({
    bookmark: z.uuid().optional(),
    identify: z.enum(['image', 'video']).optional(),
    months: z.union([z.literal(1), z.literal(6), z.literal(12)]).optional(),
    order: z.uuid().optional(),
    add: z.string().max(8).optional(),
    impl: z.string().max(32).optional(),
    section: z.enum(['subscription', 'methods']).optional(),
  })
  .refine(
    (v) =>
      ((v.add === undefined && v.impl === undefined) ||
        (v.add !== undefined && v.impl === 'guide' && guides.id.has(v.add)) ||
        entries.some(
          (entry) =>
            entry.exampleId === v.add && entry.detail.implementations.some((i) => i.engine === v.impl),
        )) &&
      !(v.months && v.order) &&
      (!v.identify || Object.keys(v).length === 1) &&
      (!v.bookmark || !(v.months || v.order || v.add || v.section)),
  )
  .transform((value) => {
    if (proEnabled) return value
    if (value.bookmark) return { bookmark: value.bookmark }
    return value.section === 'methods' ? { section: value.section } : {}
  })
const start = z.strictObject({
  purpose: action,
  alias: (sandbox ? alias : address).optional(),
  key: secretKey.optional(),
  accepted: z.boolean().optional(),
  terms: z.string().max(64).optional(),
  language: z.enum(['id', 'en']).default('id'),
  destination: intent.default({}),
})
type Challenge = {
  fingerprint: string
  device_hash: string | null
  alias: string | null
  target: string
  purpose: z.infer<typeof action>
  destination: Destination
  created_at: Date
  attempts: number
  consumed_at: Date | null
  session_id: string | null
  code_hash: string | null
  terms_version: string | null
  language: Locale
}
const profileTable = sandbox ? 'local_identities' : 'identity_profiles'
const challengeCookie = sandbox ? 'guide_challenge' : '__Host-guide_challenge'
const identifier = (device: string, alias: string) =>
  digest('mail:' + device + ':' + alias).slice(0, 52) + '@example.test'
const subject = (deviceHash: string, alias: string) => digest('google:test:' + deviceHash + ':' + alias)
function cookie(request: Request, name: string) {
  const val = request.headers
    .get('cookie')
    ?.split(/;\s*/)
    .find((k) => k.startsWith(name + '='))
    ?.slice(name.length + 1)
  return secretKey.safeParse(val).data
}
function setCookie(headers: Headers, name: string, val: string, seconds: number) {
  headers.append(
    'Set-Cookie',
    name +
      '=' +
      val +
      '; Max-Age=' +
      seconds +
      '; HttpOnly; Path=/; SameSite=Strict' +
      (production ? '; Secure' : ''),
  )
}
export function navigationCookie(headers: Headers, on: boolean) {
  headers.append(
    'Set-Cookie',
    'guide_active=' +
      (on ? '1' : '') +
      '; Path=/; SameSite=Lax; Max-Age=' +
      (on ? 86400 : 0) +
      (production ? '; Secure' : ''),
  )
}
function testCode(token: string) {
  ensure(sandbox, 503, 'offline')
  const bytes = createHmac('sha256', services().callback)
    .update('mailbox:' + token)
    .digest()
  return String(bytes.readUInt32BE(0) % 1000000).padStart(6, '0')
}
function codeHash(token: string, otp: string) {
  return createHmac('sha256', services().callback)
    .update('otp:' + token + ':' + otp)
    .digest('hex')
}
function issue() {
  const token = key()
  const otp = sandbox ? testCode(token) : String(randomInt(0, 1000000)).padStart(6, '0')
  return { token, otp, hash: codeHash(token, otp) }
}
export async function verifiedSession(request: Request) {
  const session = await services().auth.api.getSession({ headers: request.headers })
  if (!session?.user.emailVerified) return null
  if (sandbox) return session.user.email.endsWith('@example.test') ? session : null
  if (!address.safeParse(session.user.email).success) return null
  if (localPreview && session.user.email !== credentials().localEmail) return null
  const profile = await services().pool.query('SELECT 1 FROM identity_profiles WHERE owner_id=$1', [
    session.user.id,
  ])
  return profile.rowCount ? session : null
}
export function checkOwner(request: Request, owner: string) {
  const expected = request.headers.get('x-guide-owner')
  if (expected !== null) ensure(verifyToken(expected, digest('local:' + owner)), 409, 'changed')
}
export async function status(request: Request, headers: Headers) {
  const flow = new URL(request.url).searchParams.get('flow')
  if (sandbox && flow === 'access' && !cookie(request, 'guide_device'))
    setCookie(headers, 'guide_device', key(), 60 * 60 * 24 * 365)
  const session = await verifiedSession(request)
  navigationCookie(headers, !!session)
  const mode = sandbox
    ? { mode: 'local' }
    : {
        mode: 'production',
        terms: credentials().GUIDE_TERMS_VERSION,
        ...(googleOnly ? { googleOnly: true } : {}),
        ...(localPreview ? { localPreview: true } : {}),
      }
  if (!session) return { ...mode, signedIn: false }
  const owner = digest('local:' + session.user.id)
  if (flow === 'bookmarks') return { ...mode, signedIn: true, owner }
  const profile = (
    await services().pool.query<{ alias: string; google_subject: string | null }>(
      `SELECT ${sandbox ? 'alias' : 'NULL AS alias'}, google_subject FROM ${profileTable} WHERE owner_id=$1`,
      [session.user.id],
    )
  ).rows[0]
  return {
    ...mode,
    signedIn: true,
    email: profile?.alias || session.user.email,
    google: !!profile?.google_subject,
    owner,
    legacy: sandbox && !profile,
  }
}

// Create the Better Auth session only after the identity transaction has released its connection.
async function finish(request: Request, headers: Headers, owner: string, destination: Destination) {
  ensure(!(await isSuspended(owner)), 403, 'suspended')
  const result = await services().auth.api.verifiedLogin({
    headers: request.headers,
    body: { owner },
    asResponse: true,
  })
  ensure(result.ok, 503, 'offline')
  for (const value of result.headers.getSetCookie()) headers.append('Set-Cookie', value)
  setCookie(headers, challengeCookie, '', 0)
  navigationCookie(headers, true)
  return { ok: true, destination }
}
type Profile = { id: string; google_subject: string | null; registered: boolean }
async function profile(db: DB, target: string) {
  return (
    await db.query<Profile>(
      `SELECT u.id,i.google_subject, i.owner_id IS NOT NULL AS registered
       FROM "user" u LEFT JOIN ${profileTable} i ON i.owner_id=u.id
       WHERE u.email=$1 AND u."emailVerified" FOR UPDATE OF u`,
      [target],
    )
  ).rows[0]
}
async function register(
  db: DB,
  email: string,
  terms: string | null,
  sub: string | null,
  localAlias: string | null,
  deviceHash: string | null,
) {
  const id = randomUUID()
  ensure(sandbox || terms === credentials().GUIDE_TERMS_VERSION, 409, 'changed')
  await db.query(
    `INSERT INTO "user"(id,name,email,"emailVerified","createdAt","updatedAt") VALUES($1,'',$2,true,now(),now())`,
    [id, email],
  )
  if (sandbox) {
    ensure(localAlias && deviceHash)
    await db.query(
      'INSERT INTO local_identities(owner_id,alias,device_hash,google_subject) VALUES ($1,$2,$3,$4)',
      [id, localAlias, deviceHash, sub],
    )
  } else
    await db.query(
      'INSERT INTO identity_profiles(owner_id,terms_version,google_subject) VALUES($1,$2,$3)',
      [id, terms, sub],
    )
  return id
}
async function googleOwner(
  email: string,
  sub: string,
  purpose: 'register' | 'login' | 'link',
  terms: string | null,
  sessionId: string | null,
  localAlias: string | null = null,
  deviceHash: string | null = null,
) {
  return transaction('identity:' + email, async (db) => {
    const user = await profile(db, email)
    await db.query('DELETE FROM login_challenges WHERE target=$1', [email])
    if (purpose === 'link') {
      ensure(user?.registered && !user.google_subject && sessionId, 409, 'method')
      await revoke(db, user.id, sessionId)
      await db.query('UPDATE identity_profiles SET google_subject=$2 WHERE owner_id=$1', [user.id, sub])
    } else if (user) ensure(user.google_subject === sub, 409, 'link')
    else {
      ensure(purpose === 'register', 409, 'signup')
      return register(db, email, terms, sub, localAlias, deviceHash)
    }
    return user.id
  })
}
async function revoke(db: DB, owner: string, session: string) {
  const result = await db.query(
    'DELETE FROM "session" WHERE id=$1 AND "userId"=$2 AND "expiresAt">now()',
    [session, owner],
  )
  ensure(result.rowCount, 401, 'session')
}
// Count attempts before delivery. A timeout may mean the provider accepted the message.
export async function reserveMail() {
  const counts = await transaction('quota:resend', async (db) => {
    const result = await db.query<{ key_hash: string; count: number }>(
      `INSERT INTO request_counts AS q (key_hash,count,reset_at)
       VALUES ($1,1,(date_trunc('day',now() AT TIME ZONE 'UTC')+interval '1 day') AT TIME ZONE 'UTC'),
              ($2,1,(date_trunc('month',now() AT TIME ZONE 'UTC')+interval '1 month') AT TIME ZONE 'UTC')
       ON CONFLICT(key_hash) DO UPDATE SET
         count=CASE WHEN q.reset_at<=now() THEN 1 ELSE q.count+1 END,reset_at=excluded.reset_at
       RETURNING key_hash,count`,
      [digest('resend:day'), digest('resend:month')],
    )
    const count = (window: string) =>
      result.rows.find((r) => r.key_hash === digest('resend:' + window))?.count
    const day = count('day'),
      month = count('month')
    ensure(day && month && day <= 100 && month <= 3000, 429, 'rate')
    return { day, month }
  })
  if (counts.day === 70 || counts.month === 2100) console.warn('Hoverli mail budget reached 70%')
}
async function send(headers: Headers, target: string, code: ReturnType<typeof issue>, lang: Locale) {
  if (production) {
    try {
      await reserveMail()
      await deliver(target, code.otp, lang)
    } catch (error) {
      await services().pool.query('DELETE FROM login_challenges WHERE fingerprint=$1', [
        digest(code.token),
      ])
      if (error instanceof Problem && error.status === 429) throw error
      throw new Problem(503, 'offline')
    }
  }
  setCookie(headers, challengeCookie, code.token, 600)
  return { ok: true }
}
export async function begin(request: Request, headers: Headers, google: boolean, input: unknown) {
  ensure(!googleOnly || google, 403, 'method')
  const data = start.parse(input)
  const linking = data.purpose === 'link' || data.purpose === 'unlink'
  const registration = data.purpose === 'register'
  ensure(!google || data.purpose === 'login' || registration)
  ensure(
    !registration ||
      (data.accepted === true && (sandbox || data.terms === credentials().GUIDE_TERMS_VERSION)),
  )
  ensure(
    data.purpose === 'legacy'
      ? sandbox && data.key && !data.alias
      : !data.key && (google && production ? !data.alias : data.alias),
  )
  const session = await verifiedSession(request)
  if (!linking) ensure(!session, 409, 'signed')
  const terms = registration && production ? credentials().GUIDE_TERMS_VERSION : null
  if (production && google)
    return startGoogle(headers, {
      purpose: registration ? 'register' : 'login',
      terms_version: terms,
      session_id: null,
      language: data.language,
      destination: data.destination,
    })
  const device = sandbox ? cookie(request, 'guide_device') || key() : null
  const deviceHash = device ? digest(device) : null
  const alias = data.alias || null
  const target = data.key
    ? digest(data.key).slice(0, 52) + '@example.test'
    : device
      ? identifier(device, data.alias || '')
      : data.alias
  ensure(target)
  ensure(!localPreview || target === credentials().localEmail, 403, 'tester')
  if (linking) {
    ensure(session && session.user.email === target, 401, 'session')
    checkOwner(request, session.user.id)
    await limit('method', session.session.id, 5)
  }
  await limit('code', target, 5)
  if (device && deviceHash) {
    await limit('device', deviceHash, 16)
    setCookie(headers, 'guide_device', device, 60 * 60 * 24 * 365)
  }
  if (google && deviceHash && alias) {
    const owner = await googleOwner(
      target,
      subject(deviceHash, alias),
      registration ? 'register' : 'login',
      null,
      null,
      alias,
      deviceHash,
    )
    return finish(request, headers, owner, data.destination)
  }
  const code = issue()
  await transaction('identity:' + target, async (db) => {
    if (linking) {
      const user = await profile(db, target)
      ensure(
        user?.registered &&
          user.id === session?.user.id &&
          !!user.google_subject === (data.purpose === 'unlink'),
        409,
        'method',
      )
    }
    const result = await db.query(
      `INSERT INTO login_challenges(fingerprint,device_hash,target,alias,purpose,destination,terms_version,session_id,code_hash,language)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT (target) DO UPDATE SET fingerprint=excluded.fingerprint,
       device_hash=excluded.device_hash,alias=excluded.alias,purpose=excluded.purpose,destination=excluded.destination,
       terms_version=excluded.terms_version,session_id=excluded.session_id,code_hash=excluded.code_hash,language=excluded.language,
       attempts=0,consumed_at=NULL,created_at=now()
       WHERE login_challenges.consumed_at IS NOT NULL OR login_challenges.created_at<=now()-interval '60 seconds'`,
      [
        digest(code.token),
        deviceHash,
        target,
        alias,
        data.purpose,
        data.destination,
        terms,
        session?.session.id,
        code.hash,
        data.language,
      ],
    )
    ensure(result.rowCount, 429, 'rate')
  })
  return send(headers, target, code, data.language)
}
export async function challenge(
  request: Request,
  headers: Headers,
  operation: 'view' | 'resend' | 'verify',
  input?: unknown,
) {
  const token = cookie(request, challengeCookie)
  const device = sandbox ? cookie(request, 'guide_device') : null
  ensure(token && (!sandbox || device), 410, 'expired')
  const fingerprint = digest(token)
  const proof =
    operation === 'verify'
      ? z
          .strictObject({ otp: z.string().regex(/^\d{6}$/), language: z.enum(['id', 'en']).optional() })
          .parse(input)
      : null
  const row = (
    await services().pool.query<Challenge>(
      'SELECT * FROM login_challenges WHERE fingerprint=$1 AND device_hash IS NOT DISTINCT FROM $2 AND consumed_at IS NULL',
      [fingerprint, device ? digest(device) : null],
    )
  ).rows[0]
  ensure(row?.code_hash && Date.now() - Number(row.created_at) < 600000, 410, 'expired')
  ensure(!localPreview || row.target === credentials().localEmail, 403, 'tester')
  const age = Date.now() - Number(row.created_at)
  const expired = age >= 300000 || row.attempts >= 3
  const linking = row.purpose === 'link' || row.purpose === 'unlink'
  const session = linking || proof ? await verifiedSession(request) : null
  if (linking) {
    ensure(
      session && session.session.id === row.session_id && session.user.email === row.target,
      401,
      'session',
    )
    checkOwner(request, session.user.id)
  } else ensure(!session, 409, 'signed')
  if (operation === 'view')
    return {
      purpose: row.purpose,
      alias: row.alias,
      destination: intent.parse(row.destination),
      seconds: Math.max(0, Math.ceil((300000 - age) / 1000)),
      resendIn: Math.max(0, Math.ceil((60000 - age) / 1000)),
      ...(sandbox ? { code: expired ? null : testCode(token) } : {}),
      locked: row.attempts >= 3,
    }
  if (operation === 'resend') {
    ensure(age >= 60000, 429, 'rate')
    await limit('code', row.target, 5)
    const code = issue()
    const result = await services().pool.query(
      `UPDATE login_challenges SET fingerprint=$2,code_hash=$3,created_at=now(),attempts=0
       WHERE fingerprint=$1 AND consumed_at IS NULL AND created_at>now()-interval '10 minutes'`,
      [fingerprint, digest(code.token), code.hash],
    )
    ensure(result.rowCount, 410, 'expired')
    return send(headers, row.target, code, row.language)
  }
  ensure(proof && !expired, 410, 'expired')
  const matches = verifyToken(codeHash(token, proof.otp), row.code_hash)
  const result = await transaction('identity:' + row.target, async (db) => {
    const consumed = await db.query(
      `UPDATE login_challenges SET attempts=attempts+1,consumed_at=CASE WHEN $2 THEN now() END
       WHERE fingerprint=$1 AND consumed_at IS NULL AND attempts<3 AND created_at>clock_timestamp()-interval '5 minutes'`,
      [fingerprint, matches],
    )
    ensure(consumed.rowCount, 410, 'expired')
    if (!matches) return { failure: 'code' }
    const user = await profile(db, row.target)
    if (!user) {
      if (row.purpose !== 'register') return { failure: 'signup' }
      return {
        owner: await register(db, row.target, row.terms_version, null, row.alias, row.device_hash),
      }
    }
    ensure(user.registered || (sandbox && row.purpose === 'legacy'), 409, 'method')
    if (linking) {
      ensure(
        session && session.user.id === user.id && !!user.google_subject === (row.purpose === 'unlink'),
        409,
        'method',
      )
      if (production && row.purpose === 'link') return { link: session.session.id }
      await revoke(db, user.id, session.session.id)
      const sub =
        row.purpose === 'link' && row.device_hash && row.alias
          ? subject(row.device_hash, row.alias)
          : null
      await db.query(`UPDATE ${profileTable} SET google_subject=$2 WHERE owner_id=$1`, [user.id, sub])
    }
    return { owner: user.id }
  })
  if (result.failure) throw new Problem(result.failure === 'signup' ? 409 : 401, result.failure)
  if (result.link) {
    setCookie(headers, challengeCookie, '', 0)
    return startGoogle(headers, {
      purpose: 'link',
      session_id: result.link,
      language: proof.language ?? row.language,
      destination: intent.parse(row.destination),
      terms_version: null,
    })
  }
  ensure(result.owner, 401, 'session')
  return finish(request, headers, result.owner, intent.parse(row.destination))
}

export async function googleCallback(request: Request, headers: Headers) {
  const params = new URL(request.url).searchParams
  const token = cookie(request, '__Host-guide_oauth')
  ensure(production && token && params.toString().length <= 4096)
  const flow = await consumeGoogle(params, token)
  setCookie(headers, '__Host-guide_oauth', '', 0)
  const u = routes(flow.language)
  const dest = intent.parse(flow.destination)
  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(dest)) query.set(name, String(value))
  const fallback =
    flow.purpose === 'link' ? u.account : flow.purpose === 'register' ? u.register : u.login
  try {
    const claims = await googleClaims(params, token)
    ensure(!localPreview || claims.email === credentials().localEmail, 403, 'google')
    const session = await verifiedSession(request)
    if (flow.purpose === 'link')
      ensure(
        session && session.session.id === flow.session_id && session.user.email === claims.email,
        401,
        'session',
      )
    else ensure(!session, 409, 'signed')
    const owner = await googleOwner(
      claims.email,
      claims.subject,
      flow.purpose,
      flow.terms_version,
      flow.session_id,
    )
    await finish(request, headers, owner, dest)
    // The existing access page resolves the validated destination and notifies other tabs.
    query.set('authResult', 'google')
    return u.login + '?' + query
  } catch (error) {
    const code =
      error instanceof Problem && ['link', 'signup', 'suspended'].includes(error.code)
        ? error.code
        : 'google'
    query.set('authError', code)
    return fallback + '?' + query + (flow.purpose === 'link' ? '#methods' : '')
  }
}

export async function cancelChallenge(request: Request, headers: Headers) {
  const token = cookie(request, challengeCookie)
  const device = sandbox ? cookie(request, 'guide_device') : null
  if (token && (!sandbox || device))
    await services().pool.query(
      'DELETE FROM login_challenges WHERE fingerprint=$1 AND device_hash IS NOT DISTINCT FROM $2',
      [digest(token), device ? digest(device) : null],
    )
  setCookie(headers, challengeCookie, '', 0)
  if (production) {
    const oauth = cookie(request, '__Host-guide_oauth')
    if (oauth)
      await services().pool.query('DELETE FROM oauth_challenges WHERE fingerprint=$1', [digest(oauth)])
    setCookie(headers, '__Host-guide_oauth', '', 0)
  }
  return { ok: true }
}
