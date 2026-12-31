import pg from 'pg'
import { databaseOptions } from '../src/server/local.mjs'

export async function operate(db, { action, target = '', decision = '', evidence }, confirm) {
  const values = [action, target, decision, evidence]
  if (
    values.some((v) => typeof v !== 'string') ||
    !/^[a-z][a-z-]{0,31}$/.test(action) ||
    target.length > 80 ||
    decision.length > 128 ||
    !/^[a-f0-9]{64}$/.test(evidence)
  )
    throw Error('input')
  await db.query('BEGIN ISOLATION LEVEL READ COMMITTED')
  try {
    await db.query("SET LOCAL idle_in_transaction_session_timeout='120s'")
    const { rows } = await db.query(
      'SELECT session_user AS principal,pg_backend_pid() AS pid,pg_current_xact_id()::text AS xid',
    )
    // The broker attests on a separate connection. Its acknowledgement alone grants nothing.
    await confirm({ ...rows[0], action, target, decision, evidence })
    const result = await db.query('SELECT public.operate($1,$2,$3,$4) AS result', values)
    await db.query('COMMIT')
    return result.rows[0].result
  } catch (error) {
    await db.query('ROLLBACK').catch(() => {})
    throw error
  }
}

async function* lines(stream) {
  stream.setEncoding('utf8')
  let buffer = ''
  for await (const chunk of stream) {
    buffer += chunk
    if (buffer.length > 1024) throw Error('size')
    while (buffer.includes('\n')) {
      const i = buffer.indexOf('\n')
      const line = buffer.slice(0, i)
      buffer = buffer.slice(i + 1)
      yield line.trim()
    }
  }
}

async function main() {
  const config = databaseOptions(process.env.GUIDE_OPERATOR_DATABASE_URL || '')
  if (!config.ssl || process.env.GUIDE_SANDBOX === '1') throw Error('TLS required')
  const input = lines(process.stdin)
  const request = JSON.parse((await input.next()).value)
  const db = new pg.Client({
    ...config,
    application_name: 'hoverli-operations',
    connectionTimeoutMillis: 5000,
    statement_timeout: 6000,
  })
  db.on('error', () => process.stdin.destroy())
  await db.connect()
  try {
    const result = await operate(db, request, async (challenge) => {
      challenge.issuedAt = Date.now()
      challenge.audience = process.env.PUBLIC_SITE_URL
      process.stdout.write(JSON.stringify({ challenge }) + '\n')
      const timer = setTimeout(() => process.stdin.destroy(), 90000)
      try {
        if ((await input.next()).value !== 'ready') throw Error('MFA required')
      } finally {
        clearTimeout(timer)
      }
    })
    process.stdout.write(JSON.stringify({ result }) + '\n')
  } finally {
    await db.end()
  }
}
if (import.meta.main)
  await main()
    .catch(() => {
      console.error('Operasi gagal. Periksa identitas, MFA, bukti dan status keputusan.')
      process.exitCode = 1
    })
    .finally(() => process.stdin.destroy())
