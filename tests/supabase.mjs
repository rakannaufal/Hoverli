import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import pg from 'pg'
import { sandbox } from '../src/server/local.mjs'
import { prepareSupabase, protectSupabase, supabaseRoles, checkSupabase } from '../scripts/supabase.mjs'

assert.ok(sandbox && process.env.GUIDE_ROLE_FIXTURE === '1')
const options = {
  database: 'guide_test',
  user: 'guide_init',
  host: resolve('.local/socket'),
  port: 55432,
  password: readFileSync('.local/cluster-key', 'utf8').trim(),
}
const admin = new pg.Client(options)
await admin.connect()
const database = 'supabase_probe_' + randomBytes(10).toString('hex')
let created = false
try {
  assert.equal(
    (await admin.query("SELECT 1 WHERE current_database()='guide_test' AND inet_server_addr() IS NULL"))
      .rowCount,
    1,
  )
  await admin.query('CREATE DATABASE ' + database)
  created = true
  const db = new pg.Client({ ...options, database })
  await db.connect()
  try {
    await db.query('BEGIN')
    await db.query('CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;')
    const setup = readFileSync('deploy/supabase-bootstrap.sql', 'utf8')
    await db.query(setup.replace(/^BEGIN;$/m, '').replace(/^COMMIT;$/m, ''))
    await db.query('SET SESSION AUTHORIZATION hoverli_owner')
    await prepareSupabase(db, supabaseRoles)
    await db.query(`CREATE TABLE guide_migrations(name text);
      CREATE TABLE cycles(order_id uuid,payment_id text,settlement_id text,subscription_id uuid,status text,private text,completed_at timestamptz);
      CREATE TABLE refund_requests(id uuid,order_id uuid,status text,amount int,decided_at timestamptz,evidence text);
      CREATE TABLE subscriptions(id uuid,amount integer,provider text);
      CREATE TABLE operations_mfa(principal text,backend_pid int,transaction_id xid8,action text,target text,decision text,evidence text);
      CREATE FUNCTION hidden_probe() RETURNS int LANGUAGE sql AS 'SELECT 1';
      CREATE VIEW workspace_probe AS SELECT private FROM cycles;
      GRANT SELECT ON workspace_probe TO anon,authenticated,service_role;
      INSERT INTO cycles(status) VALUES ('pending');
      GRANT SELECT ON cycles TO anon,authenticated,service_role,hoverli_app;
      GRANT EXECUTE ON FUNCTION hidden_probe() TO anon,authenticated,service_role;`)
    await protectSupabase(db)
    await protectSupabase(db)
    for (const role of ['anon', 'authenticated', 'service_role']) {
      assert.equal(
        (
          await db.query(
            "SELECT has_table_privilege($1,'cycles','SELECT') OR has_function_privilege($1,'hidden_probe()','EXECUTE') OR has_table_privilege($1,'workspace_probe','SELECT') AS exposed",
            [role],
          )
        ).rows[0].exposed,
        false,
      )
    }
    await db.query('RESET SESSION AUTHORIZATION; SET SESSION AUTHORIZATION hoverli_public')
    await checkSupabase(db)
    await db.query('RESET SESSION AUTHORIZATION; SET SESSION AUTHORIZATION hoverli_owner')
    await db.query('GRANT SELECT ON cycles TO anon')
    await assert.rejects(checkSupabase(db), /API privileges detected/)
    for (const [role, expected] of [
      ['anon', 0],
      ['hoverli_app', 1],
      ['hoverli_report', 1],
    ]) {
      await db.query('RESET SESSION AUTHORIZATION; SET SESSION AUTHORIZATION ' + role)
      assert.equal((await db.query('SELECT status FROM cycles')).rowCount, expected)
    }
    await db.query('SELECT id,order_id,status,amount,decided_at FROM refund_requests')
    assert.equal(
      (
        await db.query(
          "SELECT has_column_privilege(current_user,'refund_requests','evidence','SELECT') AS allowed",
        )
      ).rows[0].allowed,
      false,
    )
    await assert.rejects(db.query('SELECT private FROM cycles'), { code: '42501' })
    console.log('Supabase bootstrap, API revocation, RLS fallback and report privileges OK')
  } finally {
    await db.query('ROLLBACK')
    await db.end()
  }
} finally {
  if (created) await admin.query('DROP DATABASE ' + database)
  await admin.end()
}
