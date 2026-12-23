import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { getMigrations } from 'better-auth/db/migration'
import pg from 'pg'
import { services, sandbox, databaseOptions, supabaseConnection } from '../src/server/local.mjs'
import { applyRoles } from './roles.mjs'
import {
  checkMigrationHistory,
  prepareSupabase,
  protectSupabase,
  requireDatabaseTLS,
} from './supabase.mjs'

const live = process.argv[2] === '--production'
if (
  process.argv.length !== (live ? 3 : 2) ||
  (!live && !sandbox) ||
  (live && process.env.GUIDE_SANDBOX !== '0')
)
  throw Error('Select a single database environment')
function migrationDatabase() {
  const config = databaseOptions(process.env.DATABASE_MIGRATION_URL || '')
  if (!config.ssl) throw Error('TLS required')
  // Schema options only. Do not load runtime credentials into the migration job.
  const pool = new pg.Pool({
    ...config,
    max: 3,
    connectionTimeoutMillis: 5000,
    statement_timeout: 60000,
  })
  return { pool, options: { database: pool } }
}
const supabase = live && supabaseConnection(new URL(process.env.DATABASE_MIGRATION_URL || ''))
if (
  live &&
  (supabase || process.env.GUIDE_SUPABASE_PROJECT) &&
  (supabase?.role !== 'hoverli_owner' || supabase.project !== process.env.GUIDE_SUPABASE_PROJECT)
)
  throw Error('Confirm the exact Supabase project before migration')
const roles = {
  app: process.env.GUIDE_APP_ROLE,
  public: process.env.GUIDE_PUBLIC_ROLE,
  retention: process.env.GUIDE_RETENTION_ROLE,
}
const { pool, options } = live ? migrationDatabase() : services()
const client = await pool.connect()
try {
  if (live) {
    if (supabase) await requireDatabaseTLS(client)
    const safe =
      await client.query(`SELECT 1 FROM pg_roles WHERE rolname=current_user AND NOT rolsuper AND NOT rolcreaterole
      AND NOT rolcreatedb AND NOT rolreplication AND NOT rolbypassrls AND current_schema()='public'
      AND has_schema_privilege('public','CREATE')`)
    if (!safe.rowCount) throw Error('Use dedicated migration owner')
  }
  await client.query('SELECT pg_advisory_lock(80431)')
  if (supabase) await prepareSupabase(client, roles)
  const auth = await getMigrations(options)
  if (auth.unsafeChanges.length || auth.schemaProblems.length)
    throw Error('Inspect the auth schema before migration.')
  await auth.runMigrations()
  await client.query('BEGIN')
  await client.query(
    'CREATE TABLE IF NOT EXISTS guide_migrations(name text PRIMARY KEY, sha text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())',
  )
  for (const name of readdirSync('scripts/migrations')
    .filter((name) => /^\d{3}-[\w-]+\.sql$/.test(name))
    .sort()) {
    const sql = readFileSync('scripts/migrations/' + name, 'utf8')
    const hash = createHash('sha256').update(sql).digest('hex')
    const applied = (await client.query('SELECT sha FROM guide_migrations WHERE name=$1', [name]))
      .rows[0]
    if (applied) {
      if (applied.sha !== hash) throw Error('Migration changed after application: ' + name)
      continue
    }
    await client.query(sql)
    await client.query('INSERT INTO guide_migrations(name,sha) VALUES($1,$2)', [name, hash])
    console.log('Applied', name)
  }
  await checkMigrationHistory(client)
  if (live) await applyRoles(client, roles)
  if (supabase) await protectSupabase(client)
  await client.query('COMMIT')
  console.log(live ? 'Application schema ready.' : 'Sandbox schema ready.')
} catch (error) {
  await client.query('ROLLBACK')
  if (!live) throw error
  console.error(
    'Migration stopped. Check permissions, backup and migration history.',
    error.code || 'configuration',
  )
  process.exitCode = 1
} finally {
  await client.query('SELECT pg_advisory_unlock(80431)')
  client.release()
  await pool.end()
}
