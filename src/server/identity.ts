import { createHmac, randomBytes, randomInt } from 'node:crypto'
import { z } from 'astro/zod'
import entries from '../../.generated/examples.json'
import { guides } from './boards'
import { digest, ensure, limit, transaction, verifyToken, Problem } from './core'
import { services } from './local.mjs'
import type { Destination } from '../lib/pro'

const secretKey = z.string().regex(/^[a-zA-Z0-9_-]{43}$/)
const address = z
  .string()
  .trim()
  .toLowerCase()
  .max(80)
  .regex(/^[a-z0-9][a-z0-9_-]{0,40}@example\.test$/)
const action = z.enum(['login', 'register', 'link', 'unlink', 'legacy'])
const intent = z
  .strictObject({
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
      !(v.months && v.order),
  )
const start = z.strictObject({
  purpose: action,
  alias: address.optional(),
  key: secretKey.optional(),
  accepted: z.boolean().optional(),
  destination: intent.default({}),
})
type Challenge = {
  fingerprint: string
  device_hash: string
  alias: string | null
  target: string
  purpose: z.infer<typeof action>
  destination: Destination
  created_at: Date
  attempts: number
  consumed_at: Date | null
}
const key = () => randomBytes(32).toString('base64url')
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
    name + '=' + val + '; Max-Age=' + seconds + '; HttpOnly; Path=/; SameSite=Strict',
  )
}
export function navigationCookie(headers: Headers, on: boolean) {
  headers.append(
    'Set-Cookie',
    'guide_active=' + (on ? '1' : '') + '; Path=/; SameSite=Lax; Max-Age=' + (on ? 86400 : 0),
  )
}
// Reconstruct only the synthetic delivery preview for the matching browser and live challenge.
function testCode(token: string) {
  const bytes = createHmac('sha256', services().callback)
    .update('mailbox:' + token)
    .digest()
  return String(bytes.readUInt32BE(0) % 1000000).padStart(6, '0')
}
async function localSession(request: Request) {
  const session = await services().auth.api.getSession({ headers: request.headers })
  if (!session?.user.emailVerified || !session.user.email.endsWith('@example.test')) return
  return session
}
export function checkOwner(request: Request, owner: string) {
  // Stale tabs must not apply an edit to another signed-in account.
  const expected = request.headers.get('x-guide-owner')
  if (expected !== null) ensure(verifyToken(expected, digest('local:' + owner)), 409, 'changed')
}
export async function status(request: Request, headers: Headers) {
  if (new URL(request.url).searchParams.get('flow') === 'access' && !cookie(request, 'guide_device'))
    setCookie(headers, 'guide_device', key(), 60 * 60 * 24 * 365)
  const session = await localSession(request)
  navigationCookie(headers, !!session)
  if (!session) return { mode: 'local', signedIn: false }
  const profile = (
    await services().pool.query<{ alias: string; google_subject: string | null }>(
      'SELECT alias,google_subject FROM local_identities WHERE owner_id=$1',
      [session.user.id],
    )
  ).rows[0]
  return {
    mode: 'local',
    signedIn: true,
    email: profile?.alias || session.user.email,
    google: !!profile?.google_subject,
    owner: digest('local:' + session.user.id),
    legacy: !profile,
  }
}
async function complete(request: Request, headers: Headers, email: string, otp: string) {
  const result = await services().auth.api.signInEmailOTP({
    headers: request.headers,
    body: { email, otp },
    asResponse: true,
  })
  if (!result.ok) return false
  for (const value of result.headers.getSetCookie()) headers.append('Set-Cookie', value)
  return true
}
function finish(headers: Headers, destination: Destination) {
  setCookie(headers, 'guide_challenge', '', 0)
  navigationCookie(headers, true)
  return { ok: true, destination }
}
export async function begin(request: Request, headers: Headers, google: boolean, input: unknown) {
  const data = start.parse(input)
  const linking = data.purpose === 'link' || data.purpose === 'unlink'
  ensure(!google || ['login', 'register'].includes(data.purpose))
  ensure(data.purpose !== 'register' || data.accepted === true)
  ensure(data.purpose === 'legacy' ? data.key && !data.alias : !data.key && data.alias)
  const device = cookie(request, 'guide_device') || key()
  const deviceHash = digest(device)
  const alias = data.alias || null
  const target = data.key
    ? digest(data.key).slice(0, 52) + '@example.test'
    : identifier(device, data.alias || '')
  const session = await localSession(request)
  if (linking) {
    ensure(session && session.user.email === target, 401, 'session')
    checkOwner(request, session.user.id)
  } else ensure(!session, 409, 'signed')
  await limit('code', target, 5)
  await limit('device', deviceHash, 16)
  const { pool, sendCode } = services()
  await pool.query("DELETE FROM login_challenges WHERE created_at<now()-interval '30 minutes'")
  setCookie(headers, 'guide_device', device, 60 * 60 * 24 * 365)
  const token = key()
  const next = await transaction('identity:' + target, async (db) => {
    const profile = (
      await db.query<{ id: string; google_subject: string | null }>(
        'SELECT u.id,i.google_subject FROM "user" u LEFT JOIN local_identities i ON i.owner_id=u.id WHERE u.email=$1',
        [target],
      )
    ).rows[0]
    if (linking)
      ensure(
        profile?.id === session?.user.id && !!profile?.google_subject === (data.purpose === 'unlink'),
        409,
        'method',
      )
    if (google && alias) {
      const sub = subject(deviceHash, alias)
      ensure(profile || data.purpose === 'register', 409, 'signup')
      ensure(!profile || profile.google_subject === sub, 409, 'link')
      const otp = await sendCode(target, String(randomInt(100000, 1000000)))
      ensure(await complete(request, headers, target, otp), 401, 'code')
      if (!profile)
        await db.query(
          `INSERT INTO local_identities(owner_id,alias,device_hash,google_subject)
       SELECT id,$1,$2,$3 FROM "user" WHERE email=$4`,
          [alias, deviceHash, sub, target],
        )
      await db.query('DELETE FROM login_challenges WHERE target=$1', [target])
      return finish(headers, data.destination)
    }
    const previous = (
      await db.query(
        "SELECT 1 FROM login_challenges WHERE target=$1 AND consumed_at IS NULL AND created_at>now()-interval '60 seconds'",
        [target],
      )
    ).rowCount
    ensure(!previous, 429, 'rate')
    await db.query(
      `INSERT INTO login_challenges(fingerprint,device_hash,target,alias,purpose,destination)
   VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (target) DO UPDATE SET fingerprint=excluded.fingerprint,
   device_hash=excluded.device_hash,alias=excluded.alias,purpose=excluded.purpose,destination=excluded.destination,
   attempts=0,consumed_at=NULL,created_at=now()`,
      [digest(token), deviceHash, target, alias, data.purpose, data.destination],
    )
    await sendCode(target, testCode(token))
    setCookie(headers, 'guide_challenge', token, 600)
    return { ok: true }
  })
  return next
}
export async function challenge(
  request: Request,
  headers: Headers,
  operation: 'view' | 'resend' | 'verify',
  input?: unknown,
) {
  const token = cookie(request, 'guide_challenge'),
    device = cookie(request, 'guide_device')
  ensure(token && device, 410, 'expired')
  const proof =
    operation === 'verify' ? z.strictObject({ otp: z.string().regex(/^\d{6}$/) }).parse(input) : null
  const result = await transaction('challenge:' + digest(token), async (db) => {
    const row = (
      await db.query<Challenge>(
        'SELECT * FROM login_challenges WHERE fingerprint=$1 AND device_hash=$2 FOR UPDATE',
        [digest(token), digest(device)],
      )
    ).rows[0]
    ensure(row && !row.consumed_at, 410, 'expired')
    const age = Date.now() - Number(row.created_at)
    ensure(age < 600000, 410, 'expired')
    const expired = age >= 300000 || row.attempts >= 3
    if (operation === 'view')
      return {
        purpose: row.purpose,
        alias: row.alias,
        destination: row.destination,
        seconds: Math.max(0, Math.ceil((300000 - age) / 1000)),
        resendIn: Math.max(0, Math.ceil((60000 - age) / 1000)),
        code: expired ? null : testCode(token),
        locked: row.attempts >= 3,
      }
    if (operation === 'resend') {
      ensure(age >= 60000, 429, 'rate')
      await limit('code', row.target, 5)
      const fresh = key()
      await services().sendCode(row.target, testCode(fresh))
      await db.query(
        'UPDATE login_challenges SET fingerprint=$2,created_at=now(),attempts=0 WHERE fingerprint=$1',
        [row.fingerprint, digest(fresh)],
      )
      setCookie(headers, 'guide_challenge', fresh, 600)
      return { ok: true }
    }
    ensure(!expired && proof, 410, 'expired')
    const profile = (
      await db.query<{ id: string }>('SELECT id FROM "user" WHERE email=$1', [row.target])
    ).rows[0]
    const linking = row.purpose === 'link' || row.purpose === 'unlink'
    const session = await localSession(request)
    if (linking) ensure(session && profile?.id === session.user.id, 401, 'session')
    else ensure(!session, 409, 'signed')
    if (!verifyToken(proof.otp, testCode(token))) {
      await db.query('UPDATE login_challenges SET attempts=attempts+1 WHERE fingerprint=$1', [
        row.fingerprint,
      ])
      return { failure: 'code' }
    }
    await db.query('UPDATE login_challenges SET consumed_at=now() WHERE fingerprint=$1', [
      row.fingerprint,
    ])
    if (!profile && row.purpose !== 'register') return { failure: 'signup' }
    if (!(await complete(request, headers, row.target, proof.otp))) return { failure: 'code' }
    if (!profile && row.alias)
      await db.query(
        `INSERT INTO local_identities(owner_id,alias,device_hash)
     SELECT id,$1,$2 FROM "user" WHERE email=$3 ON CONFLICT(owner_id) DO NOTHING`,
        [row.alias, row.device_hash, row.target],
      )
    if (linking && row.alias && profile) {
      await db.query(
        'UPDATE local_identities SET google_subject=$2 WHERE owner_id=$1 AND device_hash=$3',
        [
          profile.id,
          row.purpose === 'link' ? subject(row.device_hash, row.alias) : null,
          row.device_hash,
        ],
      )
      await db.query('DELETE FROM "session" WHERE id=$1 AND "userId"=$2', [
        session?.session.id,
        profile.id,
      ])
    }
    return finish(headers, row.destination)
  })
  if ('failure' in result && result.failure)
    throw new Problem(result.failure === 'signup' ? 409 : 401, result.failure)
  return result
}
export async function cancelChallenge(request: Request, headers: Headers) {
  const token = cookie(request, 'guide_challenge')
  const device = cookie(request, 'guide_device')
  if (token && device)
    await services().pool.query('DELETE FROM login_challenges WHERE fingerprint=$1 AND device_hash=$2', [
      digest(token),
      digest(device),
    ])
  setCookie(headers, 'guide_challenge', '', 0)
  return { ok: true }
}
