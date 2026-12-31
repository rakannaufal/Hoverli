import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import pg from 'pg'
import { sandbox } from '../src/server/local.mjs'
import { applyRoles } from '../scripts/roles.mjs'

assert.ok(sandbox && process.env.GUIDE_ROLE_FIXTURE === '1', 'Disposable sandbox required')
const admin = new pg.Client({
  database: 'guide_test',
  user: 'guide_init',
  host: resolve('.local/socket'),
  port: 55432,
  password: readFileSync('.local/cluster-key', 'utf8').trim(),
})
const prefix = 'probe_' + randomBytes(10).toString('hex') + '_'
const roles = { app: prefix + 'app', public: prefix + 'public', retention: prefix + 'retention' }
const key = JSON.parse(readFileSync('.local/sandbox.json', 'utf8')).password
await admin.connect()
let created = false
try {
  assert.equal(
    (await admin.query("SELECT 1 WHERE current_database()='guide_test' AND inet_server_addr() IS NULL"))
      .rowCount,
    1,
  )
  await admin.query('BEGIN')
  for (const role of Object.values(roles)) {
    await admin.query('CREATE ROLE ' + role + ' LOGIN NOINHERIT PASSWORD ' + pg.escapeLiteral(key))
  }
  await applyRoles(admin, roles)
  await admin.query('COMMIT')
  created = true
  for (const role of Object.values(roles)) {
    const {
      rows: [access],
    } = await admin.query(
      `SELECT
      has_function_privilege($1,'voucher_price(text,text,text,text,boolean)','EXECUTE') AS price,
      has_function_privilege($1,'voucher_operation(text,text,text,text,text)','EXECUTE') AS manage,
      has_any_column_privilege($1,'vouchers','SELECT,UPDATE,INSERT') AS direct`,
      [role],
    )
    assert.deepEqual(access, { price: role === roles.app, manage: false, direct: false })
    const {
      rows: [credits],
    } = await admin.query(
      `SELECT has_function_privilege($1,'credit_operation(text,text,text,text)','EXECUTE') AS approve,
      has_column_privilege($1,'credit_cases','state','UPDATE') AS decide,
      has_column_privilege($1,'recognition_usage','tier','UPDATE') AS retier,
      has_column_privilege($1,'recognition_usage','request_key','INSERT') AS debit,
      has_table_privilege($1,'recognition_usage','DELETE') AS expire`,
      [role],
    )
    assert.deepEqual(credits, {
      approve: false,
      decide: false,
      retier: false,
      debit: role === roles.app,
      expire: role === roles.retention,
    })
  }
  execFileSync(
    process.execPath,
    [
      'node_modules/vitest/vitest.mjs',
      'run',
      '--dir=tests',
      '--maxWorkers=2',
      'tests/auth-integration.test.ts',
      'tests/google-local-integration.test.ts',
      'tests/payment-integration.test.ts',
      'tests/doku-integration.test.ts',
      'tests/quota-integration.test.ts',
    ],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        GUIDE_SANDBOX: '0',
        GUIDE_AUTH_FIXTURE: '1',
        GUIDE_PAYMENT_FIXTURE: '1',
        GUIDE_QUOTA_FIXTURE: '1',
        GUIDE_FIXTURE_ROLE: roles.app,
      },
    },
  )
  console.log('Provider flows with restricted application grants OK')
} finally {
  try {
    if (created) {
      for (const role of Object.values(roles)) {
        // These new runtime principals own no objects, only explicit fixture privileges.
        await admin.query('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM ' + role)
        await admin.query('REVOKE USAGE ON SCHEMA public FROM ' + role)
        await admin.query(
          'REVOKE ALL ON FUNCTION public.release_approved(text,text,text), public.count_gallery(text), public.voucher_price(text,text,text,text,boolean) FROM ' +
            role,
        )
        await admin.query('DROP ROLE ' + role)
      }
    } else await admin.query('ROLLBACK')
  } finally {
    await admin.end()
  }
}
