// Run only in the isolated release job. No grant or deployment is performed here.
import { createHash } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import pg from 'pg'
import { databaseOptions, supabaseConnection } from '../src/server/local.mjs'
import { verifiedBuild } from './release.mjs'
import { checkMigrationHistory, checkSupabase, requireDatabaseTLS } from './supabase.mjs'

const digest = (data) => createHash('sha256').update(data).digest('hex')
const hash = /^[a-f0-9]{64}$/
const revision = /^[a-f0-9]{12}$/
const checks = ['demo', 'ownership', 'accessibility', 'archive']
export function reviewRecord({ doc, artifact, raw }, reports, entries) {
  const { baseline, changes } = doc
  if (
    typeof baseline !== 'string' ||
    !hash.test(baseline) ||
    baseline === artifact ||
    !Array.isArray(changes) ||
    changes.length > 300
  )
    throw Error('Invalid baseline or revision list')
  const seen = new Set()
  const list = changes.map(({ id, engine, locale, before, after }) => {
    const key = locale + '-' + id
    if (
      !['id', 'en'].includes(locale) ||
      typeof id !== 'string' ||
      typeof engine !== 'string' ||
      typeof before !== 'string' ||
      typeof after !== 'string' ||
      (before !== 'new' && !revision.test(before)) ||
      !revision.test(after) ||
      before === after ||
      seen.has(key + '/' + engine) ||
      !entries
        .find((item) => item.id === key)
        ?.detail.implementations.some((impl) => impl.engine === engine && impl.revision === after)
    )
      throw Error('Revision not in this build')
    seen.add(key + '/' + engine)
    return { id, engine, locale, before, after }
  })
  const proofs = checks.map((check) => {
    const data = reports[check]
    const proof = digest(data)
    const report = JSON.parse(data)
    if (
      proof !== doc.proof[check] ||
      report.artifact !== artifact ||
      report.check !== check ||
      report.passed !== true
    )
      throw Error('Unverified report')
    return proof
  })
  return [artifact, doc.scope, digest(raw), baseline, ...proofs, JSON.stringify(list), doc.expires]
}

async function register(env) {
  if (
    env.GUIDE_SANDBOX !== '0' ||
    env.DATABASE_URL ||
    env.GUIDE_PUBLIC_DATABASE_URL ||
    env.GUIDE_OPERATOR_DATABASE_URL ||
    !['gallery', 'accounts', 'manual-test', 'manual-live'].includes(env.GUIDE_RELEASE)
  )
    throw Error('Isolated job required')
  const config = databaseOptions(env.DATABASE_MIGRATION_URL || '')
  if (!config.ssl) throw Error('TLS required')
  const project = supabaseConnection(new URL(env.DATABASE_MIGRATION_URL))
  if (
    (project || env.GUIDE_SUPABASE_PROJECT) &&
    (project?.role !== 'hoverli_owner' || project.project !== env.GUIDE_SUPABASE_PROJECT)
  )
    throw Error('Unexpected release database')
  const scope = {
    site: env.PUBLIC_SITE_URL,
    preview: env.PUBLIC_PREVIEW_URL,
    mode: env.GUIDE_RELEASE,
    merchant: env.DOKU_CLIENT_ID,
    staff: env.GUIDE_STAFF_PORTAL === 'on',
  }
  const build = await verifiedBuild(env, scope)
  const reports = Object.fromEntries(
    checks.map((key) => {
      const file = join(env.GUIDE_REVIEW_REPORTS, key + '.json')
      if (!statSync(file).isFile() || statSync(file).size > 1024 * 1024)
        throw Error('Invalid report file')
      return [key, readFileSync(file, 'utf8')]
    }),
  )
  const values = reviewRecord(
    build,
    reports,
    JSON.parse(readFileSync('.generated/examples.json', 'utf8')),
  )
  const db = new pg.Client({ ...config, connectionTimeoutMillis: 5000, statement_timeout: 5000 })
  await db.connect()
  try {
    await requireDatabaseTLS(db)
    await checkMigrationHistory(db)
    if (project) await checkSupabase(db)
    const result = await db.query(
      `INSERT INTO public.release_checks(artifact,scope,evidence,baseline,demo,license,accessibility,archive,changes,expires_at)
      SELECT $1,$2,$3,$4,$5,$6,$7,$8,$9,$10 WHERE $10::timestamptz>clock_timestamp()
      AND current_user=session_user AND EXISTS(SELECT FROM pg_roles WHERE rolname=current_user
        AND NOT rolsuper AND NOT rolcreaterole AND NOT rolcreatedb AND NOT rolreplication AND NOT rolbypassrls
        AND oid=(SELECT relowner FROM pg_class WHERE oid='public.release_checks'::regclass))
      ON CONFLICT DO NOTHING`,
      values,
    )
    if (result.rowCount !== 1) throw Error('Evidence was not added')
  } finally {
    await db.end()
  }
}
if (import.meta.main)
  await register(process.env)
    .then(() => console.log('Review evidence registered'))
    .catch(() => {
      console.error(
        'Registration blocked. Check the build, reports, expiry, duplicate evidence and database access.',
      )
      process.exitCode = 1
    })
