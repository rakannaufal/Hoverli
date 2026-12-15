import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { getMigrations } from 'better-auth/db/migration'
import { services } from '../src/server/local.mjs'
const { pool, options } = services()
const client = await pool.connect()
try {
  await client.query('SELECT pg_advisory_lock(80431)')
  const auth = await getMigrations(options)
  if (auth.unsafeChanges.length || auth.schemaProblems.length)
    throw Error('Inspect the local auth schema before migration.')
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
  await client.query('COMMIT')
  console.log('Sandbox schema ready.')
} catch (error) {
  await client.query('ROLLBACK')
  throw error
} finally {
  await client.query('SELECT pg_advisory_unlock(80431)')
  client.release()
  await pool.end()
}
