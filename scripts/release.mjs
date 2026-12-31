import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { isIP } from 'node:net'
import { z } from 'astro/zod'
import { authConfiguration, databaseOptions, supabaseConnection } from '../src/server/local.mjs'
import pg from 'pg'
import { checkSupabase, requireDatabaseTLS } from './supabase.mjs'

const sha = (value) => createHash('sha256').update(value).digest('hex')
const match = /^[a-f0-9]{64}$/
const validHash = (v) => typeof v === 'string' && match.test(v)
const local = /(?:^|\.)(localhost|test|invalid|local)$/
const check = (ok, name) => {
  if (!ok) throw Error(name)
}
function webOrigin(value) {
  const u = URL.parse(value)
  check(
    u &&
      u.protocol === 'https:' &&
      u.href === u.origin + '/' &&
      u.hostname.includes('.') &&
      !u.hostname.endsWith('.') &&
      !isIP(u.hostname) &&
      !local.test(u.hostname),
    'HTTPS origin',
  )
  return u.origin
}
export function releaseConfig(env) {
  const site = webOrigin(env.PUBLIC_SITE_URL)
  const preview = webOrigin(env.PUBLIC_PREVIEW_URL)
  check(new URL(site).hostname !== new URL(preview).hostname, 'independent origins')
  check(env.GUIDE_SANDBOX === '0' && !env.GUIDE_AUTH_FIXTURE && !env.GUIDE_PAYMENT_FIXTURE, 'sandbox')
  check(
    !env.GUIDE_ROLE_PREVIEW &&
      !env.GUIDE_ROLE_CANDIDATE &&
      !env.GUIDE_ROLE_FIXTURE &&
      !env.GUIDE_LOCAL_GOOGLE_EMAIL &&
      env.NODE_TLS_REJECT_UNAUTHORIZED !== '0',
    'local-only setting',
  )
  for (const key of [
    'DATABASE_MIGRATION_URL',
    'GUIDE_OPERATOR_DATABASE_URL',
    'GUIDE_MFA_DATABASE_URL',
    'GUIDE_RETENTION_DATABASE_URL',
    'GUIDE_REPORT_DATABASE_URL',
    'GUIDE_RETENTION_AUDIT_KEY',
    'XENDIT_REPORT_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'SUPABASE_ACCESS_TOKEN',
    'SUPABASE_DB_PASSWORD',
  ])
    check(!env[key], 'privileged secret in web process')
  const mode = env.GUIDE_RELEASE
  check(
    !env.GUIDE_STAFF_PORTAL ||
      env.GUIDE_STAFF_PORTAL === 'off' ||
      (env.GUIDE_STAFF_PORTAL === 'on' && mode !== 'gallery'),
    'staff portal',
  )
  check(['gallery', 'accounts', 'manual-test', 'manual-live'].includes(mode), 'release scope')
  check(
    env.GUIDE_SUPPORT === 'on' &&
      /^[\w-]{43,128}$/.test(env.GUIDE_QUOTA_KEY || '') &&
      new Set(env.GUIDE_QUOTA_KEY).size >= 16,
    'support and public quota',
  )
  const db = databaseOptions(env.GUIDE_PUBLIC_DATABASE_URL || '')
  check(db.ssl, 'TLS for public database')
  const project = supabaseConnection(new URL(env.GUIDE_PUBLIC_DATABASE_URL))
  if (project || env.GUIDE_SUPABASE_PROJECT)
    check(
      project?.role === 'hoverli_public' && project.project === env.GUIDE_SUPABASE_PROJECT,
      'public Supabase role and project',
    )
  if (mode !== 'gallery') {
    const cfg = authConfiguration(env)
    if (project) {
      const app = supabaseConnection(new URL(env.DATABASE_URL))
      check(app?.role === 'hoverli_app' && app.project === project.project, 'private Supabase role')
    }
    check(cfg?.database.ssl, 'account providers')
    const a = new URL(db.connectionString),
      b = new URL(cfg.database.connectionString)
    check(
      a.host === b.host &&
        a.pathname === b.pathname &&
        decodeURIComponent(a.username) !== decodeURIComponent(b.username) &&
        cfg.BETTER_AUTH_SECRET !== env.GUIDE_QUOTA_KEY,
      'database separation',
    )
  } else
    check(
      !env.GUIDE_AUTH &&
        !env.DATABASE_URL &&
        !env.BETTER_AUTH_SECRET &&
        !env.RESEND_API_KEY &&
        !env.GUIDE_EMAIL_FROM &&
        !env.GOOGLE_CLIENT_ID &&
        !env.GOOGLE_CLIENT_SECRET,
      'gallery scope',
    )
  const doku = !!(env.DOKU_MODE || env.DOKU_CLIENT_ID || env.DOKU_SECRET_KEY)
  const legacy = !!(
    env.XENDIT_MODE ||
    env.XENDIT_SECRET_KEY ||
    env.XENDIT_CALLBACK_TOKEN ||
    env.XENDIT_BUSINESS_ID
  )
  check(!(doku && legacy), 'mixed providers')
  check(
    !env.DOKU_CANCELLATION ||
      env.DOKU_CANCELLATION === 'off' ||
      (doku && env.DOKU_CANCELLATION === 'on'),
    'cancellation',
  )
  if (doku) {
    check(
      mode.startsWith('manual-') &&
        env.DOKU_MODE === mode.slice(7) &&
        /^(MCH|BRN)-[\w-]{5,80}$/.test(env.DOKU_CLIENT_ID || '') &&
        /^[!-~]{16,256}$/.test(env.DOKU_SECRET_KEY || '') &&
        env.DOKU_SECRET_KEY !== env.BETTER_AUTH_SECRET &&
        env.DOKU_SECRET_KEY !== env.GUIDE_QUOTA_KEY &&
        ['on', 'off'].includes(env.GUIDE_ORDERS),
      'DOKU configuration',
    )
  } else if (mode.startsWith('manual-')) {
    check(
      env.XENDIT_MODE === mode.slice(7) &&
        env.XENDIT_SECRET_KEY?.startsWith(
          mode === 'manual-test' ? 'xnd_development_' : 'xnd_production_',
        ) &&
        /^[a-f0-9]{24}$/.test(env.XENDIT_BUSINESS_ID || '') &&
        env.XENDIT_CALLBACK_TOKEN?.length >= 24 &&
        ['on', 'off'].includes(env.GUIDE_ORDERS),
      'payment mode',
    )
  } else check(!legacy && env.GUIDE_ORDERS === 'off', 'billing disabled')
  return {
    site,
    preview,
    mode,
    db,
    merchant: doku ? env.DOKU_CLIENT_ID : undefined,
    staff: env.GUIDE_STAFF_PORTAL === 'on',
  }
}
export function validateEvidence(doc, scope, artifact, inventory, marks, now = Date.now()) {
  check(
    doc?.scope === scope.mode &&
      doc.dokuMerchant === scope.merchant &&
      doc.site === scope.site &&
      doc.preview === scope.preview &&
      doc.artifact === artifact &&
      doc.inventory === inventory,
    'artifact or scope',
  )
  check(
    typeof doc.expires === 'string' &&
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(doc.expires) &&
      Number.isFinite(Date.parse(doc.expires)) &&
      Date.parse(doc.expires) > now &&
      Date.parse(doc.expires) <= now + 30 * 86400000,
    'review expiry',
  )
  const requirements = [
    'ownership',
    'distribution',
    'contact',
    'accessibility',
    'browsers',
    'load',
    'restore',
    'alerts',
    'privacy',
    'rollback',
  ]
  if (scope.mode !== 'gallery') requirements.push('identity', 'mfa', 'retention', 'roles')
  if (scope.merchant) requirements.push('doku')
  if (scope.staff) requirements.push('staffPortal')
  if (scope.mode === 'manual-test') requirements.push('isolation', 'testAccounts')
  if (scope.mode === 'manual-live')
    requirements.push('checkout', 'settlement', 'refund', 'disputes', 'tax')
  for (const key of requirements) check(validHash(doc.proof?.[key]), 'missing evidence for ' + key)
  for (const id of marks) check(validHash(doc.marks?.[id]), 'missing rights for ' + id)
}
export function fingerprint() {
  const hash = createHash('sha256')
  for (const path of ['dist', '.preview', 'scripts/migrations']) {
    const files = readdirSync(path, { recursive: true, withFileTypes: true })
      .filter((e) => !e.isDirectory())
      .map((e) => {
        check(e.isFile(), 'unexpected link')
        return join(e.parentPath, e.name)
      })
    for (const file of files.sort()) hash.update(file + '\0' + sha(readFileSync(file)) + '\n')
  }
  for (const file of [
    'package-lock.json',
    'scripts/serve.mjs',
    'scripts/frames.mjs',
    'scripts/release.mjs',
    'scripts/register-review.mjs',
    'scripts/rights.mjs',
    'scripts/brand-policy.mjs',
    'scripts/roles.mjs',
    'scripts/supabase.mjs',
    'scripts/migrate.mjs',
    'scripts/operations.mjs',
    'scripts/staff-proof.mjs',
    'scripts/retention.mjs',
    'scripts/check-xendit.mjs',
    'scripts/statement.mjs',
    'src/lib/brand.mjs',
    'src/server/local.mjs',
  ])
    hash.update(file + '\0' + sha(readFileSync(file)) + '\n')
  return hash.digest('hex')
}
export function validatePublicPages(mode, version, read) {
  const policies = { id: ['kontak', 'privasi', 'ketentuan'], en: ['contact', 'privacy', 'terms'] }
  let contact
  for (const [lang, pages] of Object.entries(policies)) {
    const home = read(lang + '/index.html')
    const mast = home.match(/<header class="mast">([\s\S]*?)<\/header>/)?.[1]
    check(
      mast?.includes('class="mast-login ') &&
        /<a\s[^>]*\bdata-identity(?:[\s=>])/.test(mast) === (mode !== 'gallery') &&
        (mode !== 'gallery' || mast.includes('href="/' + lang + '/faq"')),
      'account navigation scope',
    )
    for (const page of pages) {
      const html = read(lang + '/' + page + '/index.html')
      const published = html.match(/data-policy-version="([\w.-]{1,64})"/)?.[1]
      const address = html.match(/href="mailto:([^"]+)"/)?.[1]
      check(published && (!version || published === version), 'policy version')
      check(
        z.email().safeParse(address).success &&
          !/@(?:.*\.)?(?:example\.(?:org|net|com)|test|invalid|example|localhost|local)$/i.test(address),
        'public contact',
      )
      const profile = html.match(/<p\b[^>]*data-policy-version="[^"]+"[^>]*>([\s\S]*?)<\/p>/)?.[1]
      const operator = profile?.match(/<strong\b[^>]*>([^<]+)<\/strong>\s*\(([^<]+)\)\./)
      const date = profile?.match(/<time\b[^>]*datetime="([^"]+)"[^>]*>\1<\/time>/)?.[1]
      check(
        operator?.[1].trim() &&
          operator[2].trim() &&
          z.iso.date().safeParse(date).success &&
          profile.includes('href="mailto:' + address + '"'),
        'operator profile',
      )
      const identity = JSON.stringify([operator[1], operator[2], address, published, date])
      contact ??= identity
      check(contact === identity, 'operator details')
    }
  }
}
export async function verifiedBuild(env, scope) {
  const raw = readFileSync(env.GUIDE_RELEASE_EVIDENCE, 'utf8')
  const doc = JSON.parse(raw)
  validatePublicPages(scope.mode, env.GUIDE_TERMS_VERSION, (path) =>
    readFileSync('dist/client/' + path, 'utf8'),
  )
  check(
    readFileSync('dist/client/id/index.html', 'utf8').includes('href="' + scope.site + '/id"') &&
      readFileSync('dist/_headers.json', 'utf8').includes('frame-src ' + scope.preview),
    'build origins',
  )
  const { sha256, manifest } = await import('./rights.mjs').then((m) =>
    m.generateRights({ release: scope.mode }),
  )
  const artifact = fingerprint()
  validateEvidence(
    doc,
    scope,
    artifact,
    sha256,
    manifest.marks.map((m) => m.id),
  )
  return { doc, artifact, raw }
}
export async function approved(env) {
  const scope = releaseConfig(env)
  const { doc, artifact, raw } = await verifiedBuild(env, scope)
  const renew = async () => {
    check(
      Date.parse(doc.expires) > Date.now() && readFileSync(env.GUIDE_RELEASE_EVIDENCE, 'utf8') === raw,
      'expired or changed evidence',
    )
    await checkGrant(scope, env, artifact, sha(raw))
    return Date.parse(doc.expires)
  }
  await renew()
  return renew
}
async function checkGrant(scope, env, artifact, evidence) {
  const client = new pg.Client({ ...scope.db, connectionTimeoutMillis: 3000, statement_timeout: 4000 })
  await client.connect()
  try {
    if (supabaseConnection(new URL(env.GUIDE_PUBLIC_DATABASE_URL))) {
      await requireDatabaseTLS(client)
      await checkSupabase(client)
    }
    const grant = await client.query('SELECT public.release_approved($1,$2,$3) AS allowed', [
      artifact,
      scope.mode,
      evidence,
    ])
    check(grant.rows[0]?.allowed, 'staff approval')
  } finally {
    await client.end()
  }
}
if (import.meta.main) {
  if (process.argv[2] === '--fingerprint') console.log(fingerprint())
  else
    await approved(process.env)
      .then(() => console.log('Release evidence verified'))
      .catch(() => {
        console.error(
          'Release blocked. Check deployment configuration, artifact, rights and operator approvals.',
        )
        process.exitCode = 1
      })
}
