import assert from 'node:assert/strict'
import { randomUUID, randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { runRetention } from '../scripts/retention.mjs'
import { services, sandbox } from '../src/server/local.mjs'

assert.ok(sandbox, 'Local sandbox required')
const { pool } = services()
const db = await pool.connect()
const other = await pool.connect()
const schema = 'retention_' + randomUUID().replaceAll('-', '')
const key = randomBytes(32).toString('base64url')
const count = async (table) =>
  (await db.query('SELECT count(*)::int AS count FROM ' + table)).rows[0].count
try {
  await db.query('BEGIN')
  await other.query('BEGIN')
  assert.deepEqual(
    (await db.query('SELECT current_database() AS name,inet_server_addr() AS host')).rows[0],
    { name: 'guide_test', host: null },
  )
  await db.query('CREATE SCHEMA ' + schema)
  await db.query('SET LOCAL search_path TO ' + schema)
  assert.equal((await db.query('SELECT current_schema() AS schema')).rows[0].schema, schema)
  await db.query(`CREATE TABLE "user"(id text PRIMARY KEY);
    CREATE TABLE "session"(id text PRIMARY KEY,"expiresAt" timestamptz);
    CREATE TABLE "verification"(id text PRIMARY KEY,"expiresAt" timestamptz)`)
  for (const file of [
    '001-sandbox',
    '002-plans',
    '003-payment-times',
    '004-board-engines',
    '005-identity',
    '006-billing-xendit',
    '007-boards-requests',
    '008-operations',
    '020-recognition',
  ])
    await db.query(readFileSync('scripts/migrations/' + file + '.sql', 'utf8'))
  const blocked = randomUUID()
  await other.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [blocked])
  await db.query(`INSERT INTO "user" SELECT unnest($1::text[])`, [
    [
      'early',
      'due',
      'after',
      'grace',
      'active',
      'asked',
      'cancelled',
      'future',
      'review',
      'payment',
      blocked,
    ],
  ])
  await db.query(`
    INSERT INTO subscriptions(owner_id,request_key,offer,price_version,amount,currency,status,paid_through,grace_until,renewal)
    SELECT id,gen_random_uuid(),'local-1m-v2',2,69000,'IDR',
      CASE WHEN id IN ('asked','active','cancelled') THEN 'paid' ELSE 'ended' END,
      CASE WHEN id IN ('asked','active','cancelled') THEN now()+interval '1 day'
        WHEN id='early' THEN now()-interval '60 days'+interval '1 second'
        WHEN id='due' THEN now()-interval '60 days'
        ELSE now()-interval '61 days' END,
      CASE WHEN id='grace' THEN now()-interval '55 days' END,'manual' FROM "user";
    INSERT INTO boards(owner_id,title) SELECT id,'Private' FROM "user";
    INSERT INTO board_items(board_id,position,example_id,engine,revision,locale,note)
      SELECT id,0,'a01a','css','ffeeddccbbaa','id','secret' FROM boards;
    INSERT INTO shares(owner_id,board_id,subscription_id,token_hash,snapshot,expires_at,revoked_at)
      SELECT b.owner_id,b.id,s.id,gen_random_uuid(),'{}',now()+interval '1 day',
        CASE WHEN b.owner_id='cancelled' THEN now() END
      FROM boards b JOIN subscriptions s ON s.owner_id=b.owner_id;
    INSERT INTO privacy_requests(owner_id,due_at,cancelled_at) VALUES
      ('asked',now(),null),('cancelled',now()-interval '1 day',now()),('future',now()+interval '1 day',null);
    INSERT INTO payment_reviews(fingerprint,subscription_id,reason)
      SELECT 'hold',id,'conflict' FROM subscriptions WHERE owner_id='review';
    INSERT INTO cycles(id,owner_id,subscription_id,number,due_at,ends_at,scheduled_at,status)
      SELECT 'incoming',owner_id,id,1,now(),now()+interval '1 day',now(),'pending' FROM subscriptions WHERE owner_id='payment';
    INSERT INTO request_counts VALUES ('old',2,now()),('fresh',3,now()+interval '5 minutes');
    INSERT INTO "session" VALUES ('expired',now()),('current',now()+interval '1 day');
    INSERT INTO "verification" VALUES ('expired',now()),('current',now()+interval '1 day');
    INSERT INTO support_tickets(request_key,request_hash,topic,language,message,closed_at)
      VALUES(gen_random_uuid(),'a','privacy','id','secret',now()-interval '30 days'),
      (gen_random_uuid(),'b','account','en','pending',NULL);
    INSERT INTO login_challenges(fingerprint,target,purpose,destination,created_at)
      VALUES('old','test','login','{}',now()-interval '10 minutes');
    INSERT INTO oauth_challenges(fingerprint,state_hash,purpose,destination,language,created_at)
      VALUES('old','state','login','{}','id',now()-interval '10 minutes');
    INSERT INTO board_requests(owner_id,request_key,request_hash,board_id,created_at)
      VALUES('active',gen_random_uuid(),'x',gen_random_uuid(),now()-interval '30 days');
    INSERT INTO recognition_usage(owner_id,request_key,request_hash,result_hash,media_key,kind,period_start,tier,created_at)
      SELECT 'active',gen_random_uuid(),repeat('a',64),repeat('b',64),gen_random_uuid(),'video',date_trunc('month',stamp),'free',stamp
      FROM (VALUES(now()-interval '90 days'),(now()-interval '89 days')) v(stamp);
  `)
  await assert.rejects(runRetention(db, key, false, 101), /config/)
  await assert.rejects(runRetention(db, 'invalid', true), /config/)
  const dry = await runRetention(db, key)
  assert.equal(dry.apply, false)
  assert.equal(dry.requested, 1)
  assert.equal(dry.expired, 2)
  assert.equal(dry.busy, 1)
  assert.equal(dry.boards, 3)
  assert.equal(await count('boards'), 11)
  assert.equal(await count('operations_audit'), 0)
  const applied = await runRetention(db, key, true)
  assert.deepEqual(applied, { ...dry, apply: true })
  assert.ok(Object.values(applied.cleanup).every((value) => value === 1))
  assert.equal(await count('boards'), 8)
  assert.equal(await count('board_items'), 8)
  assert.equal(await count('shares'), 7)
  assert.equal(await count('subscriptions'), 11)
  assert.equal(await count('payment_reviews'), 1)
  assert.equal(await count('cycles'), 1)
  assert.equal(await count('support_tickets'), 1)
  assert.equal(await count('recognition_usage'), 1)
  assert.equal(await count('request_counts'), 1)
  assert.deepEqual(
    (await db.query('SELECT owner_id FROM privacy_requests WHERE completed_at IS NOT NULL')).rows,
    [{ owner_id: 'asked' }],
  )
  const audit = (await db.query("SELECT subject FROM operations_audit WHERE action LIKE 'boards-%'"))
    .rows
  assert.equal(audit.length, 3)
  assert.ok(audit.every((row) => /^[a-f0-9]{64}$/.test(row.subject)))
  assert.equal((await runRetention(db, key, true)).boards, 0)
  assert.equal(await count('operations_audit'), 4)
  await other.query('ROLLBACK')
  assert.equal((await runRetention(db, key, true, 1)).boards, 1)
  assert.equal(
    (await db.query("SELECT id FROM boards WHERE owner_id IN ('asked','after','due')")).rowCount,
    0,
  )
  console.log(
    'Retention: dry run, cutoff, owner locks, holds, explicit erasure, idempotency and pseudonymous audit OK',
  )
} finally {
  await other.query('ROLLBACK')
  await db.query('ROLLBACK')
  other.release()
  db.release()
  await pool.end()
}
