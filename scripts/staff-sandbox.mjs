import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { chmodSync, lstatSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { createInterface } from 'node:readline'
import pg from 'pg'
import { sandbox, staffSocket as socket } from '../src/server/local.mjs'
import { operate } from './operations.mjs'

const duties = [
  'support',
  'finance',
  'editor',
  'reviewer',
  'reviewer-finance',
  'access',
  'auditor',
  'owner',
]
const fields = 'principal,backend_pid,transaction_id,action,target,decision,evidence'
const secret = () => randomBytes(32).toString('base64url')
const minute = 60000

function status(error) {
  if (error.message === 'session' || error.code === '28P01') return 401
  if (error.message === 'input' || error instanceof SyntaxError || error.code?.startsWith('22'))
    return 400
  if (error.code === '42501' || ['Access denied', 'Fresh MFA required'].includes(error.message))
    return 403
  if (['P0001', 'P0002', '23505', '40001'].includes(error.code)) return 409
  return 503
}

async function body(req) {
  if (
    req.method !== 'POST' ||
    req.url !== '/operate' ||
    req.headers['content-type']?.split(';')[0] !== 'application/json'
  )
    throw Error('input')
  const chunks = []
  let size = 0
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > 2048) throw Error('input')
    chunks.push(chunk)
  }
  const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)))
  if (!data || typeof data.action !== 'string') throw Error('input')
  const keys =
    data.action === 'login'
      ? ['action', 'code']
      : ['logout', 'session'].includes(data.action)
        ? ['action', 'token']
        : ['action', 'token', 'target', 'decision', 'evidence']
  if (Object.keys(data).some((k) => !keys.includes(k))) throw Error('input')
  return data
}

async function connect(user, password) {
  const client = new pg.Client({
    user,
    password,
    database: 'guide_test',
    host: resolve('.local/socket'),
    port: 55432,
    connectionTimeoutMillis: 3000,
    statement_timeout: 5000,
  })
  client.on('error', () => client.end().catch(() => {}))
  await client.connect()
  return client
}

export async function startStaffSandbox() {
  if (!sandbox) throw Error('Local sandbox required')
  for (const dir of ['.local', '.local/socket']) {
    const info = lstatSync(dir)
    if (!info.isDirectory() || info.uid !== process.getuid() || info.mode & 0o077)
      throw Error('Private directory required')
  }
  const admin = await connect('guide_init', readFileSync('.local/cluster-key', 'utf8').trim())
  const roles = new Set()
  const codes = new Map()
  const sessions = new Map()
  const pending = new Set()
  let issuer, closing
  function track(work) {
    pending.add(work)
    return work.finally(() => pending.delete(work))
  }
  async function createRole(broker, minutes = 21, alias = '') {
    if (alias && (!/^[a-z][a-z0-9_]{1,24}$/.test(alias) || process.env.GUIDE_ROLE_PREVIEW !== '1'))
      throw Error('Invalid demo alias')
    const user = alias
      ? 'demo_' + alias + '_' + randomBytes(6).toString('hex')
      : 'fixture_' + randomBytes(16).toString('hex')
    const password = secret()
    const expiry = new Date(Date.now() + (broker ? 24 * 60 : minutes) * minute).toISOString()
    await admin.query(`CREATE ROLE ${user} LOGIN NOINHERIT PASSWORD ${pg.escapeLiteral(password)}
      VALID UNTIL ${pg.escapeLiteral(expiry)}`)
    roles.add(user)
    await admin.query(
      broker
        ? `GRANT INSERT (${fields}) ON public.operations_mfa TO ${user}`
        : `GRANT EXECUTE ON FUNCTION public.operate(text,text,text,text) TO ${user}`,
    )
    return { user, password }
  }
  async function account(kind, reusable = false, alias = '') {
    if (closing || !duties.includes(kind) || roles.size + pending.size > 128) throw Error('input')
    return track(
      (async () => {
        const minutes = reusable ? 24 * 60 : 20
        const { user, password } = await createRole(false, minutes + 1, alias)
        const duty = kind === 'reviewer-finance' ? 'reviewer' : kind
        const scope = duty === 'reviewer' ? (kind === 'reviewer' ? 'release' : 'finance') : null
        const { rows } = await admin.query(
          `INSERT INTO public.operations_staff(principal,duty,review_scope,expires_at)
          VALUES($1,$2,$3,clock_timestamp()+$4 * interval '1 minute') RETURNING duty_since::text AS since`,
          [user, duty, scope, minutes],
        )
        // Repeated sign-ins must keep the same actor, including after a revocation.
        return () => {
          const code = secret()
          codes.set(code, {
            user,
            password,
            duty,
            scope,
            since: rows[0].since,
            expires: Date.now() + 5 * minute,
          })
          return code
        }
      })(),
    )
  }
  async function issue(kind) {
    const mint = await account(kind)
    return mint()
  }

  async function dispatch(data) {
    const login = data.action === 'login'
    const identity = login || data.action === 'session'
    const record = login ? codes.get(data.code) : sessions.get(data.token)
    if (login) codes.delete(data.code)
    if (!record || record.expires <= Date.now()) throw Error('session')
    if (data.action === 'logout') {
      sessions.delete(data.token)
      return { ok: true }
    }
    const db = await connect(record.user, record.password)
    try {
      const operation = identity
        ? { action: 'session', evidence: randomBytes(32).toString('hex') }
        : data
      const result = await operate(db, operation, async (challenge) => {
        // Serialize the grant check with operate() on the actor's transaction, including re-grants.
        await db.query('SELECT pg_advisory_xact_lock(80432)')
        const valid = await admin.query(
          `SELECT FROM public.operations_staff WHERE principal=$1 AND duty=$2
            AND review_scope IS NOT DISTINCT FROM $3 AND duty_since=$4::timestamptz
            AND revoked_at IS NULL AND expires_at>clock_timestamp()`,
          [record.user, record.duty, record.scope, record.since],
        )
        if (
          !valid.rowCount ||
          challenge.principal !== record.user ||
          record.expires <= Date.now() ||
          (!login && sessions.get(data.token) !== record)
        )
          throw Error('session')
        // The disposable broker can only attest the current actor's exact transaction.
        await issuer.query(
          `INSERT INTO public.operations_mfa(${fields}) VALUES($1,$2,$3::xid8,$4,$5,$6,$7)`,
          [
            challenge.principal,
            challenge.pid,
            challenge.xid,
            challenge.action,
            challenge.target,
            challenge.decision,
            challenge.evidence,
          ],
        )
      })
      if (!identity) return { result }
      if (!login) return { identity: result, expiresAt: record.expires }
      const token = secret()
      const expiresAt = Date.now() + 15 * minute
      sessions.set(token, { ...record, expires: expiresAt })
      return { token, identity: result, expiresAt }
    } catch (error) {
      if (!login && status(error) === 401) sessions.delete(data.token)
      throw error
    } finally {
      await db.end()
    }
  }

  const server = createServer(
    { requestTimeout: 5000, headersTimeout: 5000, maxHeaderSize: 4096 },
    async (req, res) => {
      res.setHeader('content-type', 'application/json')
      res.setHeader('cache-control', 'no-store')
      try {
        const data = await body(req)
        if (closing || !issuer || pending.size >= 12) throw Error('unavailable')
        res.end(JSON.stringify(await track(dispatch(data))))
      } catch (error) {
        req.resume()
        res.statusCode = error.code === 'ERR_ENCODING_INVALID_ENCODED_DATA' ? 400 : status(error)
        res.end('{}')
      }
    },
  )
  server.maxConnections = 16
  server.setTimeout(10000)
  async function stop() {
    if (server.listening) await new Promise((resolve) => server.close(resolve))
    await Promise.allSettled([...pending])
    codes.clear()
    sessions.clear()
    try {
      await issuer?.end()
      if (roles.size) {
        await admin.query('DELETE FROM public.operations_mfa WHERE principal=ANY($1::name[])', [
          [...roles],
        ])
        await admin.query('DELETE FROM public.operations_staff WHERE principal=ANY($1::name[])', [
          [...roles],
        ])
        for (const role of roles) {
          await admin.query(`REVOKE EXECUTE ON FUNCTION public.operate(text,text,text,text) FROM ${role};
            REVOKE INSERT (${fields}) ON public.operations_mfa FROM ${role};
            DROP ROLE ${role}`)
        }
      }
    } finally {
      await admin.end()
    }
  }
  const close = () => (closing ??= stop())
  try {
    const local = await admin.query(
      "SELECT FROM pg_database WHERE datname=current_database() AND datname='guide_test' AND inet_server_addr() IS NULL",
    )
    if (!local.rowCount) throw Error('Local sandbox required')
    server.listen(socket)
    await once(server, 'listening')
    chmodSync(socket, 0o600)
    const broker = await createRole(true)
    issuer = await connect(broker.user, broker.password)
    return {
      issue,
      close,
      prepare: (kind, alias) => account(kind, true, alias),
      // A grant exercise must never change the duties of an existing sign-in.
      async candidate(alias) {
        if (!alias || closing || roles.size > 128) throw Error('input')
        return (await createRole(false, 1441, alias)).user
      },
    }
  } catch {
    await close()
    throw Error('Staff sandbox unavailable')
  }
}

async function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw Error('TTY required')
  const app = await startStaffSandbox()
  const cli = createInterface({ input: process.stdin, output: process.stdout })
  const stop = () => cli.close()
  cli.on('SIGINT', stop)
  process.once('SIGTERM', stop)
  process.once('SIGHUP', stop)
  try {
    console.log('Simulasi lokal. Pilih tugas atau ketik exit.')
    console.log(duties.join(', '))
    for await (const line of cli) {
      const duty = line.trim()
      if (duty === 'exit') break
      if (!duties.includes(duty)) {
        console.log('Tugas tidak dikenal.')
        continue
      }
      console.log('Kode sekali pakai, berlaku 5 menit.')
      process.stdout.write((await app.issue(duty)) + '\n')
    }
  } finally {
    cli.close()
    await app.close()
  }
}
if (import.meta.main)
  await main().catch(() => {
    console.error('Gunakan terminal interaktif dan sandbox lokal aktif. Periksa soket dan basis data.')
    process.exitCode = 1
  })
