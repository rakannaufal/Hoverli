import { randomBytes } from 'node:crypto'
import { it, expect } from 'vitest'
import { releaseConfig, validateEvidence } from '../scripts/release.mjs'
const configuration = {
  PUBLIC_SITE_URL: 'https://app.example.org',
  PUBLIC_PREVIEW_URL: 'https://preview.example.org',
  GUIDE_SANDBOX: '0',
  GUIDE_RELEASE: 'gallery',
  GUIDE_ORDERS: 'off',
  GUIDE_SUPPORT: 'on',
  GUIDE_PUBLIC_DATABASE_URL:
    'postgres://fixture:' + randomBytes(32).toString('hex') + '@db.example.org/guide',
  GUIDE_QUOTA_KEY: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopq',
}
it('rejects ambiguous, elevated and mixed deployment scopes before opening a connection', () => {
  expect(releaseConfig(configuration).mode).toBe('gallery')
  for (const overrides of [
    { GUIDE_SANDBOX: '1' },
    { GUIDE_STAFF_PORTAL: 'on' },
    { GUIDE_STAFF_PORTAL: 'sandbox' },
    { GUIDE_AUTH_FIXTURE: '1' },
    { GUIDE_RELEASE: 'auto' },
    { GUIDE_ORDERS: 'on' },
    { GUIDE_QUOTA_KEY: 'x'.repeat(64) },
    { GUIDE_SUPPORT: 'off' },
    { GUIDE_OPERATOR_DATABASE_URL: 'set' },
    { GUIDE_MFA_DATABASE_URL: 'set' },
    { GUIDE_REPORT_DATABASE_URL: 'set' },
    { PUBLIC_SITE_URL: configuration.PUBLIC_PREVIEW_URL },
    { PUBLIC_SITE_URL: 'http://localhost' },
    { PUBLIC_SITE_URL: 'https://127.0.0.1' },
    { PUBLIC_PREVIEW_URL: 'https://app.example.org.' },
    { GUIDE_RELEASE: 'manual-live' },
    { XENDIT_MODE: 'live' },
  ])
    expect(() => releaseConfig({ ...configuration, ...overrides })).toThrow()
})
it('binds approval to scope, expiration, assets, required evidence and exact build', () => {
  const scope = releaseConfig(configuration)
  const sha = randomBytes(32).toString('hex')
  const proof = Object.fromEntries(
    [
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
    ].map((k) => [k, sha]),
  )
  const doc = {
    proof,
    site: scope.site,
    preview: scope.preview,
    artifact: sha,
    inventory: sha,
    scope: scope.mode,
    marks: { js: sha },
    expires: '2026-12-20T00:00:00Z',
  }
  const check = (updates: object) =>
    validateEvidence({ ...doc, ...updates }, scope, sha, sha, ['js'], Date.parse('2026-12-17T00:00:00Z'))
  expect(() => check({})).not.toThrow()
  for (const patch of [
    { artifact: '' },
    { inventory: '' },
    { scope: 'manual-live' },
    { marks: {} },
    { marks: { js: [sha] } },
    { proof: { ...proof, restore: [sha] } },
    { proof: { ...proof, restore: null } },
    { expires: '2026-11-01T00:00:00Z' },
  ])
    expect(() => check(patch)).toThrow()
})
it('keeps test approval, real payments and account-only releases separate', () => {
  const db = new URL(configuration.GUIDE_PUBLIC_DATABASE_URL)
  const account = {
    ...configuration,
    GUIDE_RELEASE: 'accounts',
    GUIDE_AUTH: 'production',
    DATABASE_URL: db.href.replace('fixture:', 'account:'),
    BETTER_AUTH_SECRET: randomBytes(32).toString('base64url'),
    RESEND_API_KEY: 're_' + randomBytes(16).toString('hex'),
    GOOGLE_CLIENT_ID: 'fixture.apps.googleusercontent.com',
    GOOGLE_CLIENT_SECRET: randomBytes(16).toString('hex'),
    GUIDE_EMAIL_FROM: 'auth@example.org',
    GUIDE_TERMS_VERSION: 'fixture',
  }
  expect(releaseConfig(account).mode).toBe('accounts')
  expect(() =>
    releaseConfig({ ...account, DATABASE_URL: db.href.replace('fixture:', '%66ixture:') }),
  ).toThrow()
  const stage = {
    ...account,
    GUIDE_RELEASE: 'manual-test',
    GUIDE_ORDERS: 'on',
    XENDIT_MODE: 'test',
    XENDIT_SECRET_KEY: 'xnd_development_' + randomBytes(24).toString('hex'),
    XENDIT_BUSINESS_ID: randomBytes(12).toString('hex'),
    XENDIT_CALLBACK_TOKEN: randomBytes(16).toString('hex'),
  }
  const doku = {
    ...account,
    GUIDE_RELEASE: 'manual-test',
    DOKU_MODE: 'test',
    DOKU_CLIENT_ID: 'MCH-0000-123456',
    DOKU_SECRET_KEY: randomBytes(32).toString('hex'),
  }
  expect(releaseConfig(doku).merchant).toBe(doku.DOKU_CLIENT_ID)
  for (const patch of [
    { DOKU_MODE: 'live' },
    { DOKU_SECRET_KEY: '' },
    { XENDIT_MODE: 'test' },
    { GUIDE_RELEASE: 'gallery' },
    { SUPABASE_SERVICE_ROLE_KEY: 'bad' },
  ]) {
    expect(() => releaseConfig({ ...doku, ...patch })).toThrow()
  }
  const scope = releaseConfig(stage)
  expect(() => releaseConfig({ ...stage, GUIDE_RELEASE: 'manual-live' })).toThrow()
  expect(() => releaseConfig({ ...stage, GUIDE_RELEASE: 'accounts' })).toThrow()
  const sha = randomBytes(32).toString('hex')
  const proof = Object.fromEntries(
    'ownership distribution contact accessibility browsers load restore alerts privacy rollback identity mfa retention roles isolation testAccounts'
      .split(' ')
      .map((k) => [k, sha]),
  )
  const doc = {
    scope: scope.mode,
    site: scope.site,
    preview: scope.preview,
    artifact: sha,
    inventory: sha,
    proof,
    expires: '2026-12-20T00:00:00Z',
  }
  const verify = (mode: string, records: object) =>
    validateEvidence(
      { ...doc, scope: mode, proof: records },
      { ...scope, mode },
      sha,
      sha,
      [],
      Date.parse('2026-12-17T00:00:00Z'),
    )
  const staff = releaseConfig({ ...stage, GUIDE_STAFF_PORTAL: 'on' })
  const checkStaff = (proof: object) =>
    validateEvidence({ ...doc, proof }, staff, sha, sha, [], Date.parse('2026-12-17T00:00:00Z'))
  expect(() => checkStaff(proof)).toThrow()
  expect(() => checkStaff({ ...proof, staffPortal: sha })).not.toThrow()
  expect(() => verify('manual-test', proof)).not.toThrow()
  expect(() => verify('manual-test', { ...proof, isolation: undefined })).toThrow()
  expect(() => verify('manual-live', proof)).toThrow()
  expect(() =>
    verify('manual-live', {
      ...proof,
      checkout: sha,
      settlement: sha,
      refund: sha,
      disputes: sha,
      tax: sha,
    }),
  ).not.toThrow()
})

it('binds four passing check files and per-demo revisions to one release', async () => {
  const { reviewRecord } = await import('../scripts/register-review.mjs')
  const { createHash } = await import('node:crypto')
  const artifact = 'a'.repeat(64)
  const reports = Object.fromEntries(
    ['demo', 'ownership', 'accessibility', 'archive'].map((check) => [
      check,
      JSON.stringify({ artifact, check, passed: true }),
    ]),
  )
  const proof = Object.fromEntries(
    Object.entries(reports).map(([key, text]) => [key, createHash('sha256').update(text).digest('hex')]),
  )
  const change = { id: 'a01a', locale: 'id', engine: 'css', before: 'new', after: 'a'.repeat(12) }
  const entries = [
    { id: 'id-a01a', detail: { implementations: [{ engine: 'css', revision: change.after }] } },
  ]
  const doc = {
    artifact,
    proof,
    baseline: 'b'.repeat(64),
    scope: 'gallery',
    changes: [change],
    expires: '2027-01-01T00:00:00Z',
  }
  const build = { doc, artifact, raw: JSON.stringify(doc) }
  expect(reviewRecord(build, reports, entries)[4]).toBe(proof.demo)
  expect(() => reviewRecord(build, reports, [])).toThrow()
  expect(() => reviewRecord(build, { ...reports, archive: reports.demo }, entries)).toThrow()
  const failed = JSON.stringify({ artifact, check: 'demo', passed: false })
  const failedDoc = {
    ...doc,
    proof: { ...proof, demo: createHash('sha256').update(failed).digest('hex') },
  }
  expect(() =>
    reviewRecord({ ...build, doc: failedDoc }, { ...reports, demo: failed }, entries),
  ).toThrow()
})
