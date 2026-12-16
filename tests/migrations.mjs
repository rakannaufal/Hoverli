import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { services, enabled } from '../src/server/local.mjs'
import { engines } from '../examples/engines.mjs'

assert.ok(enabled, 'Local test database required')
const { pool } = services()
const db = await pool.connect()
const report = []
const read = (n) => readFileSync('scripts/migrations/' + n, 'utf8')
const old = read('001-sandbox.sql')
const update = async () => {
  await db.query(read('002-plans.sql'))
  await db.query(read('003-payment-times.sql'))
  await db.query(read('004-board-engines.sql'))
}
async function snapshot() {
  const result = {}
  for (const [name, fields] of Object.entries({
    subscriptions:
      'id,owner_id,offer,amount,currency,status,consent_at,paid_through,last_cycle,cancelled_at,grace_until,clock_offset',
    cycles: 'id,subscription_id,number,status,due_at,ends_at,payment_id',
    receipts: '*',
    boards: '*',
    board_items: '*',
    shares: '*',
  })) {
    result[name] = (await db.query('SELECT ' + fields + ' FROM ' + name + ' ORDER BY 1')).rows
  }
  return result
}
try {
  for (const kind of ['empty', 'legacy', ...(process.env.GUIDE_V1_SNAPSHOT ? ['restore'] : [])]) {
    const schema = 'guide_test_' + randomUUID().replaceAll('-', '')
    await db.query('BEGIN')
    try {
      await db.query('CREATE SCHEMA ' + schema)
      await db.query('SET LOCAL search_path TO ' + schema)
      if (kind === 'restore') {
        const archive = process.env.GUIDE_V1_SNAPSHOT
        assert.match(archive, /^\.local\/backups\/guide-v1-[0-9]+\.dump$/)
        // Restore this known local V1 structure into the transaction's private schema.
        const sql = execFileSync('pg_restore', ['-O', '-x', '--schema-only', '-f', '-', archive], {
          encoding: 'utf8',
        })
          .replace(/^\\(?:un)?restrict.*$/gm, '')
          .replaceAll('public.', schema + '.')
          .replace(
            "set_config('search_path', '', false)",
            "set_config('search_path', '" + schema + "', true)",
          )
        await db.query(sql)
        assert.equal((await db.query('SELECT current_schema() AS schema')).rows[0].schema, schema)
      } else
        await db.query(
          'CREATE TABLE "user"(id text PRIMARY KEY,name text,email text,"emailVerified" boolean)',
        )
      await db.query(old)
      if (kind !== 'empty') {
        await db.query(`INSERT INTO "user"(id,name,email,"emailVerified") VALUES ('sample','Test','sample@example.test',true);
      INSERT INTO subscriptions(owner_id,request_key,offer,amount,currency,status,consent_at,paid_through,last_cycle)
       VALUES ('sample',gen_random_uuid(),'local-monthly-1',69000,'IDR','paid','2026-01-31T07:00Z','2026-02-28T07:00Z',1);
      INSERT INTO cycles SELECT 'original',id,1,consent_at,paid_through,'paid','test_payment' FROM subscriptions;
      INSERT INTO receipts(fingerprint,cycle_id,event) VALUES ('test','original','recurring.cycle.succeeded');
      INSERT INTO boards(owner_id,title) VALUES('sample','Test board');
      INSERT INTO board_items SELECT id,0,'a01a','css','deadbeef0000','id','private','shared' FROM boards;
      INSERT INTO shares(board_id,subscription_id,token_hash,snapshot,expires_at)
       SELECT b.id,s.id,'synthetic','{"items":[]}',now()+interval '1 day' FROM boards b CROSS JOIN subscriptions s`)
      }
      const before = await snapshot()
      await update()
      assert.deepEqual(await snapshot(), before)
      const {
        rows: [engine],
      } = await db.query(`
        SELECT character_maximum_length AS max
        FROM information_schema.columns
        WHERE table_schema=current_schema() AND table_name='board_items' AND column_name='engine'`)
      for (const key of [...Object.keys(engines), 'guide']) assert.ok(key.length <= engine.max, key)
      if (kind !== 'empty') {
        await db.query(`INSERT INTO board_items
          SELECT id,1,'a01b','autoanimate','aabbcc001122','en','','' FROM boards`)
        const row = (
          await db.query(
            `SELECT s.*,c.scheduled_at,c.due_at,c.order_id FROM subscriptions s JOIN cycles c ON c.subscription_id=s.id`,
          )
        ).rows[0]
        assert.equal(row.months, 1)
        assert.equal(row.renewal, 'automatic')
        assert.deepEqual(row.anchor_at, row.consent_at)
        assert.deepEqual(row.scheduled_at, row.due_at)
        assert.ok(row.order_id)
      }
      report.push({
        kind,
        preserved: true,
        records: Object.values(before).reduce((count, rows) => count + rows.length, 0),
      })
    } finally {
      await db.query('ROLLBACK')
    }
    assert.equal((await db.query('SELECT 1 FROM pg_namespace WHERE nspname=$1', [schema])).rowCount, 0)
  }
  console.log(report)
  writeFileSync('test-results/migrations.json', JSON.stringify(report, null, 2) + '\n')
} finally {
  db.release()
  await pool.end()
}
