import { spawn } from 'node:child_process'
import { lstatSync, readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { authConfiguration, databaseOptions, supabaseConnection } from '../src/server/local.mjs'
import { checkSupabase, requireDatabaseTLS } from './supabase.mjs'
import pg from 'pg'

const root = '.local/providers/'
const callback = 'http://localhost:4321/api/auth/callback/google'
function privateFile(name) {
  const path = root + name
  const file = lstatSync(path)
  if (!file.isFile() || file.size > 16384 || (file.mode & 0o077) !== 0 || file.uid !== process.getuid())
    throw Error('Private file required')
  return readFileSync(path, 'utf8')
}

export function oauthPreview(web, credentials, email, mail) {
  if (
    !Array.isArray(credentials?.web?.redirect_uris) ||
    credentials.web.project_id !== 'hoverli' ||
    credentials.web.redirect_uris.length !== 1 ||
    credentials.web.redirect_uris[0] !== callback
  )
    throw Error('Expected the Hoverli web client with a loopback redirect')
  const env = {
    GUIDE_AUTH: mail ? 'providers-local' : 'google-local',
    ...(mail ? { RESEND_API_KEY: mail.RESEND_API_KEY, GUIDE_EMAIL_FROM: 'onboarding@resend.dev' } : {}),
    HOST: 'localhost',
    PUBLIC_SITE_URL: 'http://localhost:4321',
    PUBLIC_PREVIEW_URL: 'http://127.0.0.1:4322',
    GUIDE_SANDBOX: '0',
    GUIDE_SUPPORT: 'off',
    GUIDE_STAFF_PORTAL: 'off',
    GUIDE_ORDERS: 'off',
    GUIDE_LOCAL_GOOGLE_EMAIL: email,
    GOOGLE_CLIENT_ID: credentials.web.client_id,
    GOOGLE_CLIENT_SECRET: credentials.web.client_secret,
    BETTER_AUTH_SECRET: web.BETTER_AUTH_SECRET,
    GUIDE_TERMS_VERSION: web.GUIDE_TERMS_VERSION,
    DATABASE_URL: web.DATABASE_URL,
  }
  const cfg = authConfiguration(env)
  if (!cfg?.localEmail) throw Error('Invalid local OAuth settings')
  const app = new URL(env.DATABASE_URL)
  const reader = new URL(web.GUIDE_PUBLIC_DATABASE_URL)
  const role = supabaseConnection(reader)
  if (
    role?.role !== 'hoverli_public' ||
    role.project !== supabaseConnection(app)?.project ||
    app.host !== reader.host
  )
    throw Error('Expected a dedicated public role on the same Supabase project')
  return { env, db: cfg.database, publicDB: databaseOptions(reader.href) }
}

async function inspect(options, inspectRole) {
  const client = new pg.Client({ ...options, connectionTimeoutMillis: 8000, statement_timeout: 4000 })
  try {
    await client.connect()
    await requireDatabaseTLS(client)
    await inspectRole(client)
  } finally {
    await client.end()
  }
}

export async function checkPreviewDatabase({ db, publicDB }) {
  await inspect(publicDB, checkSupabase)
  await inspect(db, async (client) => {
    const { rows } = await client.query(`SELECT 1 WHERE current_user='hoverli_app'
      AND current_user=session_user
      AND has_table_privilege(current_user,'public.oauth_challenges','INSERT')
      AND NOT has_schema_privilege(current_user,'public','CREATE')`)
    if (!rows.length) throw Error('Application permissions required')
  })
}

if (import.meta.main) {
  try {
    const preview = oauthPreview(
      parseEnv(privateFile('web.env')),
      JSON.parse(privateFile('google.json')),
      parseEnv(privateFile('google-local.env')).GUIDE_LOCAL_GOOGLE_EMAIL,
      process.argv[2] === '--email' ? parseEnv(privateFile('resend.env')) : undefined,
    )
    await checkPreviewDatabase(preview)
    // No inherited provider keys, migration credentials, or environment file from the project root.
    const child = spawn(process.execPath, ['scripts/start.mjs', 'preview'], {
      env: { ...preview.env, NODE_EXTRA_CA_CERTS: root + 'supabase-ca.crt', PATH: process.env.PATH },
      stdio: 'inherit',
    })
    for (const signal of ['SIGTERM', 'SIGINT']) process.once(signal, () => child.kill(signal))
    child.once('exit', (code) => {
      process.exitCode = code ?? 1
    })
  } catch {
    console.error(
      'Preview blocked. Check private Google client, allowed email, CA, and Supabase role. See docs/auth.md.',
    )
    process.exitCode = 1
  }
}
