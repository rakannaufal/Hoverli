import { createHmac } from 'node:crypto'
import pg from 'pg'
import { databaseOptions, sandbox, services } from '../src/server/local.mjs'

// All identifiers and expressions come from this closed list, never from CLI arguments.
const cleanup = [
  ['shares', 'id', '(revoked_at IS NOT NULL OR expires_at<=now())'],
  ['board_requests', 'owner_id,request_key', "created_at<=now()-interval '30 days'"],
  ['recognition_usage', 'owner_id,request_key', "created_at<=now()-interval '90 days'"],
  ['login_challenges', 'fingerprint', "created_at<=now()-interval '10 minutes'"],
  ['oauth_challenges', 'fingerprint', "created_at<=now()-interval '10 minutes'"],
  ['request_counts', 'key_hash', 'reset_at<=now()'],
  ['"session"', 'id', '"expiresAt"<=now()'],
  ['"verification"', 'id', '"expiresAt"<=now()'],
  ['support_tickets', 'id', "closed_at<=now()-interval '30 days'"],
]
const pending = 'cancelled_at IS NULL AND completed_at IS NULL'
// Protect paid time across all subscriptions, including an unobserved automatic grace period.
const owners = `
  SELECT owner_id,due_at,'requested' AS reason FROM privacy_requests
    WHERE ${pending} AND due_at<=now()
  UNION ALL
  SELECT b.owner_id,max(b.updated_at),'expired' FROM boards b
    WHERE NOT EXISTS (SELECT 1 FROM privacy_requests p WHERE p.owner_id=b.owner_id AND ${pending})
    AND (SELECT max(coalesce(s.grace_until,
          s.paid_through+CASE WHEN s.renewal='automatic' AND s.cancelled_at IS NULL AND s.status='paid'
            THEN interval '7 days' ELSE interval '0 days' END)
          -s.clock_offset*interval '1 day')
        FROM subscriptions s WHERE s.owner_id=b.owner_id AND s.paid_through IS NOT NULL)
        <=now()-interval '60 days'
    AND NOT EXISTS (SELECT 1 FROM subscriptions s WHERE s.owner_id=b.owner_id AND (
      EXISTS(SELECT 1 FROM cycles c WHERE c.subscription_id=s.id AND c.status IN ('pending','retrying'))
      OR EXISTS(SELECT 1 FROM payment_reviews r WHERE r.subscription_id=s.id AND r.resolved_at IS NULL)))
    GROUP BY b.owner_id`

// Caller owns the transaction. The same owner lock is used by account, billing and privacy APIs.
export async function runRetention(db, secret, apply = false, limit = 100) {
  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100 ||
    typeof apply !== 'boolean' ||
    !/^[A-Za-z0-9_-]{43,128}$/.test(secret || '') ||
    new Set(secret).size < 16
  )
    throw Error('config')
  const report = { apply, limit, requested: 0, expired: 0, boards: 0, busy: 0, cleanup: {} }
  const candidates = await db.query(
    `SELECT owner_id FROM (${owners}) eligible
    ORDER BY due_at,owner_id LIMIT $1`,
    [limit],
  )
  for (const { owner_id: owner } of candidates.rows) {
    const locked = await db.query('SELECT pg_try_advisory_xact_lock(hashtextextended($1,0)) AS ok', [
      owner,
    ])
    if (!locked.rows[0].ok) {
      report.busy++
      continue
    }
    const due = (await db.query(`SELECT reason FROM (${owners}) eligible WHERE owner_id=$1`, [owner]))
      .rows[0]
    if (!due) continue
    report[due.reason]++
    const boards = await db.query(`${apply ? 'DELETE' : 'SELECT id'} FROM boards WHERE owner_id=$1`, [
      owner,
    ])
    report.boards += boards.rowCount
    if (!apply) continue
    if (due.reason === 'requested') {
      const completed = await db.query(
        `UPDATE privacy_requests SET completed_at=clock_timestamp()
        WHERE owner_id=$1 AND ${pending} AND due_at<=now()`,
        [owner],
      )
      if (completed.rowCount !== 1) throw Error('request changed')
    }
    const subject = createHmac('sha256', secret)
      .update('retention:' + owner)
      .digest('hex')
    await db.query('INSERT INTO operations_audit(action,subject,reference) VALUES($1,$2,$3)', [
      'boards-' + due.reason,
      subject,
      'boards:' + boards.rowCount,
    ])
  }
  for (const [table, key, where] of cleanup) {
    const rows = `SELECT ${key} FROM ${table} WHERE ${where} ORDER BY ${key} LIMIT $1`
    // Recheck expiry on the current row after a concurrent update, including counter renewal.
    const result = await db.query(
      apply ? `DELETE FROM ${table} WHERE ${where} AND (${key}) IN (${rows})` : rows,
      [limit],
    )
    report.cleanup[table.replaceAll('"', '')] = result.rowCount
  }
  if (apply && Object.values(report.cleanup).some(Boolean)) {
    await db.query(
      `INSERT INTO operations_audit(action,subject,reference)
      VALUES('retention','batch',$1)`,
      [JSON.stringify(report.cleanup)],
    )
  }
  return report
}

async function main(args) {
  if (args.length > 1 || (args.length && args[0] !== '--apply')) throw Error('usage')
  const apply = args[0] === '--apply'
  const url = process.env.GUIDE_RETENTION_DATABASE_URL
  if (!sandbox && (!url || process.env.GUIDE_SANDBOX === '1' || url === process.env.DATABASE_URL))
    throw Error('config')
  const database = sandbox ? null : databaseOptions(url)
  if (database && !database.ssl) throw Error('TLS required')
  const pool = sandbox
    ? services().pool
    : new pg.Pool({
        ...database,
        max: 1,
        connectionTimeoutMillis: 5000,
      })
  const key = sandbox ? services().callback : process.env.GUIDE_RETENTION_AUDIT_KEY
  const db = await pool.connect()
  try {
    await db.query(apply ? 'BEGIN' : 'BEGIN READ ONLY')
    await db.query(
      "SET LOCAL TIME ZONE 'UTC'; SET LOCAL statement_timeout='5s'; SET LOCAL lock_timeout='1s'",
    )
    const result = await runRetention(db, key, apply)
    await db.query('COMMIT')
    console.log(JSON.stringify(result))
  } catch (error) {
    await db.query('ROLLBACK')
    throw error
  } finally {
    db.release()
    await pool.end()
  }
}

if (import.meta.main)
  await main(process.argv.slice(2)).catch(() => {
    console.error(
      'Retensi gagal. Periksa koneksi, izin, migrasi dan opsi. Gunakan tanpa argumen untuk pratinjau atau --apply untuk menjalankan.',
    )
    process.exitCode = 1
  })
