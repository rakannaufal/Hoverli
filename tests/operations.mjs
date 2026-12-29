import assert from 'node:assert/strict'
import pg from 'pg'
import { randomBytes, randomUUID } from 'node:crypto'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { sandbox } from '../src/server/local.mjs'
import { applyRoles } from '../scripts/roles.mjs'
import { runRetention } from '../scripts/retention.mjs'

assert.ok(sandbox && process.env.GUIDE_ROLE_FIXTURE === '1', 'Use a disposable local cluster')
const db = new pg.Client({
  host: resolve('.local/socket'),
  port: 55432,
  user: 'guide_init',
  database: 'guide_test',
  password: readFileSync('.local/cluster-key', 'utf8').trim(),
})
await db.connect()
const prefix = 'probe_' + randomBytes(6).toString('hex') + '_'
const q = (sql, params) => db.query(sql, params)
const actors = [
  'support',
  'alternate',
  'finance',
  'reviewer',
  'finance_reviewer',
  'auditor',
  'owner',
  'editor',
  'access',
  'second',
  'candidate',
  'expired',
]
const role = (name) => prefix + name
const as = async (name) => {
  await q('RESET SESSION AUTHORIZATION')
  if (name) await q('SET LOCAL SESSION AUTHORIZATION ' + role(name))
}
const evidence = randomBytes(32).toString('hex')
const operate = async (action, target = '', decision = '', proof = evidence) =>
  (await q('SELECT public.operate($1,$2,$3,$4) AS result', [action, target, decision, proof])).rows[0]
    .result
const attest = (name, action, target = '', decision = '') =>
  q(
    `INSERT INTO public.operations_mfa(principal,backend_pid,transaction_id,action,target,decision,evidence)
     VALUES($1,pg_backend_pid(),pg_current_xact_id(),$2,$3,$4,$5)`,
    [name, action, target, decision, evidence],
  )
// This fixture simulates both connections using distinct session identities in one
// rollback-only transaction. The production broker commits on its own connection.
async function act(action, target = '', decision = '') {
  const name = (await q('SELECT session_user AS actor')).rows[0].actor
  assert.ok(name.startsWith(prefix))
  await as('broker')
  await attest(name, action, target, decision)
  await as(name.slice(prefix.length))
  return operate(action, target, decision)
}
async function denied(task) {
  await q('SAVEPOINT expected_denial')
  await assert.rejects(task, (e) => ['42501', 'P0001', 'P0002'].includes(e.code))
  await q('ROLLBACK TO SAVEPOINT expected_denial')
}
try {
  await q('BEGIN')
  assert.equal(
    (await q("SELECT 1 WHERE current_database()='guide_test' AND inet_server_addr() IS NULL")).rowCount,
    1,
  )
  for (const name of [...actors, 'app', 'web', 'retention', 'broker'])
    await q('CREATE ROLE ' + role(name) + ' LOGIN NOINHERIT')
  for (const name of actors) {
    await q('GRANT EXECUTE ON FUNCTION public.operate(text,text,text,text) TO ' + role(name))
    if (name !== 'candidate')
      await q(
        'INSERT INTO operations_staff(principal,duty,expires_at) VALUES($1,$2,now()+$3::interval)',
        [
          role(name),
          name === 'finance_reviewer'
            ? 'reviewer'
            : name === 'second'
              ? 'access'
              : ['expired', 'alternate'].includes(name)
                ? 'support'
                : name,
          name === 'expired' ? '-1 hour' : '1 day',
        ],
      )
  }
  const runtime = { app: role('app'), public: role('web'), retention: role('retention') }
  await q("UPDATE operations_staff SET review_scope='finance' WHERE principal=$1", [
    role('finance_reviewer'),
  ])
  const unrelated = 'public.' + role('unrelated')
  await q(`CREATE TABLE ${unrelated}(label text);
    GRANT SELECT ON ${unrelated} TO PUBLIC;
    GRANT INSERT ON ${unrelated} TO ${runtime.public};
    GRANT EXECUTE ON FUNCTION public.operate(text,text,text,text) TO ${runtime.public};
    GRANT EXECUTE ON FUNCTION public.release_approved(text,text,text) TO ${runtime.app};
    GRANT SELECT(message) ON public.support_tickets TO ${runtime.public};
    GRANT INSERT(principal,backend_pid,transaction_id,action,target,decision,evidence)
      ON public.operations_mfa TO ${role('broker')};`)
  await assert.rejects(applyRoles(db, { ...runtime, app: role('support') }), /Unsafe runtime role/)
  await applyRoles(db, runtime)
  await applyRoles(db, runtime)
  await as('web')
  await q("SELECT count_gallery('search_found')")
  await as('owner')
  const business = await act('business', '30', 'local')
  assert.ok(business.searches >= 1)
  assert.equal(business.months.length, 6)
  assert.equal(business.refunds.paid, null)
  assert.doesNotMatch(JSON.stringify(business), /@|principal|payment_id|owner_id|requester|reply_to/)
  await denied(() => act('customers', '', 'local:all:'))
  await denied(() => act('staff'))
  await denied(() => act('business', '1', 'local'))
  await denied(() => act('grant', role('second'), 'access'))
  await denied(() => q('SELECT * FROM gallery_daily'))
  await as('broker')
  await denied(() => q('SELECT * FROM public.operations_mfa'))
  await denied(() => q('UPDATE public.operations_mfa SET verified_at=clock_timestamp()'))
  await denied(() => operate('tickets'))
  for (const actor of ['app', 'retention', 'web', 'support']) {
    await as(actor)
    await denied(() => q('SELECT * FROM workspace_refunds'))
    await denied(() => q('SELECT * FROM workspace_reviews'))
    await denied(() => q('SELECT * FROM workspace_unsettled'))
    await denied(() => q('SELECT * FROM support_escalations'))
    await denied(() => q('SELECT * FROM release_checks'))
    await denied(() => q("SELECT business_summary('local',7)"))
    if (actor !== 'web') await denied(() => q("SELECT count_gallery('search_found')"))
    await denied(() => q('UPDATE customer_access SET suspended_at=NULL'))
    await denied(() => q("SELECT customer_operation('customers','','local:all:')"))
    if (actor !== 'app') await denied(() => q('SELECT owner_id FROM customer_access'))
    await denied(() => attest(role(actor), 'tickets'))
    await denied(() => q('SELECT principal FROM public.operations_mfa'))
    await denied(() => q('UPDATE public.operations_mfa SET evidence=NULL'))
    if (actor !== 'web') await denied(() => q("SELECT public.release_approved('','','')"))
  }
  await as('support')
  await denied(() => operate('tickets'))
  await as('broker')
  await attest(role('support'), 'tickets')
  await as('support')
  await denied(() => operate('tickets', 'unexpected'))
  await denied(() => operate('tickets', '', 'changed'))
  await denied(() => operate('tickets', '', '', '0'.repeat(64)))
  // Another active operator with the same duty must not reuse this attestation.
  await as('alternate')
  await denied(() => operate('tickets'))
  for (const assignment of [
    'backend_pid=backend_pid+1',
    "transaction_id='1'::xid8",
    "verified_at=clock_timestamp()-interval '11 minutes'",
    "verified_at=clock_timestamp()+interval '1 day'",
  ]) {
    await as()
    await q('SAVEPOINT invalid_binding')
    await q('UPDATE operations_mfa SET ' + assignment + ' WHERE transaction_id=pg_current_xact_id()')
    await as('support')
    await denied(() => operate('tickets'))
    await q('ROLLBACK TO SAVEPOINT invalid_binding')
  }
  await as('support')
  assert.ok(Array.isArray(await operate('tickets')))
  await denied(() => operate('tickets'))
  assert.equal((await q('SELECT * FROM ' + unrelated)).rowCount, 0)
  await as('web')
  await q('INSERT INTO ' + unrelated + " VALUES('ok')")
  await denied(() => operate('tickets'))
  await denied(() => q('SELECT * FROM boards'))
  await denied(() => q('SELECT message FROM support_tickets'))
  const ticket = (
    await q(
      "INSERT INTO support_tickets(request_key,request_hash,topic,language,message) VALUES(gen_random_uuid(),$1,'question','id','Hello') RETURNING id",
      [evidence],
    )
  ).rows[0].id
  await as('app')
  await denied(() => q('CREATE TABLE public.forbidden(id integer)'))
  await denied(() => q('DELETE FROM "user"'))
  await denied(() => q('UPDATE cycles SET settlement_id=NULL'))
  await denied(() => q('DELETE FROM operations_audit'))
  await denied(() => act('tickets'))
  const owner = randomUUID()
  await q(
    `INSERT INTO "user"(id,name,email,"emailVerified","createdAt","updatedAt") VALUES($1,'',$2,true,now(),now())`,
    [owner, owner + '@example.test'],
  )
  await q('SELECT id FROM "user" WHERE id=$1 FOR UPDATE', [owner])
  const usage = randomUUID()
  await q(
    "INSERT INTO recognition_usage(owner_id,request_key,request_hash,result_hash,media_key,kind,period_start,tier) VALUES($1,$2,$3,$3,gen_random_uuid(),'image',now(),'free')",
    [owner, usage, evidence],
  )
  const credit = (
    await q(
      "INSERT INTO credit_cases(owner_id,request_key,reason) VALUES($1,$2,'unavailable') RETURNING id",
      [owner, usage],
    )
  ).rows[0].id
  await denied(() => q("UPDATE credit_cases SET state='checked'"))
  await as('editor')
  await denied(() => act('credit-list'))
  await as('support')
  const issue = (await act('credit-list')).find((row) => row.id === credit)
  assert.equal(issue.reason, 'unavailable')
  assert.ok(!('owner_id' in issue || 'request_hash' in issue))
  await denied(() => act('credit-approve', credit))
  await act('credit-check', credit)
  await as('finance')
  await act('credit-propose', credit)
  await denied(() => act('credit-approve', credit))
  await as('reviewer')
  await denied(() => act('credit-approve', credit))
  await as('finance_reviewer')
  await act('credit-approve', credit)
  await denied(() => act('credit-approve', credit))
  await as('auditor')
  assert.equal((await act('credit-list')).find((row) => row.id === credit).state, 'approved')
  await denied(() => act('credit-propose', credit))
  await as('app')
  assert.ok(
    (await q('SELECT reversed_at FROM recognition_usage WHERE request_key=$1', [usage])).rows[0]
      .reversed_at,
  )
  const sub = (
    await q(
      "INSERT INTO subscriptions(owner_id,request_key,offer,amount,currency,status,renewal) VALUES($1,gen_random_uuid(),'local-monthly-1',69000,'IDR','pending','manual') RETURNING id",
      [owner],
    )
  ).rows[0].id
  await q("INSERT INTO boards(owner_id,title) VALUES($1,'Private')", [owner])
  await q("INSERT INTO identity_profiles(owner_id,terms_version) VALUES($1,'test')", [owner])
  const session = () =>
    q(
      `INSERT INTO "session"(id,token,"userId","createdAt","updatedAt","expiresAt")
       VALUES($1,$2,$3,now(),now(),now()+interval '1 day')`,
      [randomUUID(), randomUUID(), owner],
    )
  await session()
  for (const name of [
    'support',
    'editor',
    'finance',
    'finance_reviewer',
    'reviewer',
    'auditor',
    'expired',
  ]) {
    await as(name)
    await denied(() => act('customers', '', 'doku-live:all:'))
    await denied(() => act('customer', owner, 'doku-live:all:'))
    await denied(() => act('customer-suspend', owner, '0:security'))
  }
  await as('access')
  await denied(() => operate('customer', owner, 'doku-live:all:'))
  const profile = await act('customer', owner, 'doku-live:all:')
  assert.equal(profile.sessions, 1)
  assert.equal(profile.email, owner[0] + '•••@example.test')
  assert.equal(profile.plan, 'free')
  await denied(() => act('customer-resume', owner, '0:resolved'))
  await act('customer-suspend', owner, '0:security')
  await as('app')
  await denied(session)
  assert.equal((await q('SELECT id FROM "session" WHERE "userId"=$1', [owner])).rowCount, 0)
  assert.equal(
    (
      await q('SELECT owner_id FROM customer_access WHERE owner_id=$1 AND suspended_at IS NOT NULL', [
        owner,
      ])
    ).rowCount,
    1,
  )
  await as('second')
  await denied(() => act('customer-resume', owner, '0:resolved'))
  await act('customer-resume', owner, '1:resolved')
  await as('app')
  await session()
  assert.equal((await q('SELECT title FROM boards WHERE owner_id=$1', [owner])).rows[0].title, 'Private')
  assert.equal(
    (await q('SELECT status FROM subscriptions WHERE id=$1', [sub])).rows[0].status,
    'pending',
  )
  const review = (
    await q(
      "INSERT INTO payment_reviews(fingerprint,subscription_id,reason) VALUES($1,$2,'duplicate') RETURNING case_id",
      [randomUUID(), sub],
    )
  ).rows[0].case_id
  await as('retention')
  await denied(() => q('SELECT title FROM boards'))
  await denied(() => q('SELECT message FROM support_tickets'))
  await runRetention(db, randomBytes(32).toString('base64url'), true)
  await as('expired')
  await denied(() => act('tickets'))
  await as('support')
  await denied(() => act('ticket', ticket))
  const questions = async () => (await act('support-report')).find((row) => row.topic === 'question')
  const beforeClaim = await questions()
  assert.deepEqual(Object.keys(beforeClaim).sort(), ['oldest', 'open', 'topic', 'unassigned'])
  assert.equal(await act('claim', ticket), ticket)
  assert.equal((await questions()).unassigned, beforeClaim.unassigned - 1)
  await as('alternate')
  await denied(() => act('claim', ticket))
  await denied(() => act('ticket', ticket))
  await as('support')
  assert.equal((await act('ticket', ticket)).message, 'Hello')
  assert.ok((await act('tickets', '', 'mine')).some((row) => row.id === ticket))
  assert.ok(!(await act('tickets', '', 'unassigned')).some((row) => row.id === ticket))
  assert.equal(await act('escalate', ticket, 'finance'), ticket)
  await denied(() => act('escalate', ticket, 'editor'))
  await denied(() => act('close', ticket, 'Still open'))
  await as('editor')
  assert.ok(!(await act('escalations')).some((row) => row.ticket === ticket))
  await as('finance')
  const sent = (await act('escalations')).find((row) => row.ticket === ticket)
  assert.deepEqual(Object.keys(sent).sort(), ['sent_at', 'ticket'])
  await denied(() => act('ticket', ticket))
  assert.equal(await act('resolve-escalation', ticket, sent.sent_at), ticket)
  await denied(() => act('resolve-escalation', ticket, sent.sent_at))
  const report = await act('finance-report')
  for (const kind of ['review', 'unsettled', 'refund']) {
    const rows = await act('finance-work', kind, 'local|' + report.to + '|0')
    assert.equal(
      rows.length,
      Math.min(
        50,
        report.work.find((entry) => entry.kind === kind && entry.provider === 'local')?.total ?? 0,
      ),
    )
  }
  await denied(() => act('business', '30', 'local'))
  await as('support')
  await denied(() => act('close', ticket))
  assert.ok(await act('close', ticket, 'Test response verified'))
  assert.equal((await questions())?.open ?? 0, beforeClaim.open - 1)
  assert.ok((await act('tickets-closed')).some((r) => r.id === ticket))
  await act('reopen', ticket)
  await act('claim', ticket)
  assert.ok(await act('close', ticket, 'Second response verified'))
  await denied(() => act('ticket', ticket))
  await denied(() => act('reviews'))
  await denied(() => q('SELECT note FROM board_items'))
  await as('finance')
  await denied(() => act('support-report'))
  await denied(() => act('grant', role('finance'), 'access'))
  const proposal = await act('review', review, 'no-charge')
  await denied(() => act('approve', proposal))
  await as('editor')
  await denied(() => act('reviews'))
  const candidate = await act('release', evidence, 'gallery')
  await as('reviewer')
  await denied(() => act('approve', proposal))
  await denied(() => act('finance-report'))
  await as('finance_reviewer')
  await denied(() => act('approve', candidate))
  assert.equal(await act('approve', proposal), proposal)
  await as('reviewer')
  await denied(() => act('approve', candidate))
  await denied(() => q('SELECT * FROM release_checks'))
  await as()
  await q(
    "INSERT INTO release_checks VALUES($1,'gallery',$1,$2,$1,$1,$1,$1,'[]',now()+interval '1 hour')",
    [evidence, randomBytes(32).toString('hex')],
  )
  await as('reviewer')
  assert.equal((await act('pending')).find((row) => row.id === candidate).checks.demo, evidence)
  await as()
  await q("UPDATE release_checks SET expires_at=now()-interval '1 hour' WHERE artifact=$1", [evidence])
  await as('reviewer')
  await denied(() => act('approve', candidate))
  await as()
  await q(
    "UPDATE release_checks SET expires_at=now()+interval '1 hour',scope='accounts' WHERE artifact=$1",
    [evidence],
  )
  await as('reviewer')
  await denied(() => act('approve', candidate))
  await as()
  await q("UPDATE release_checks SET scope='gallery' WHERE artifact=$1", [evidence])
  await as('reviewer')
  assert.equal(await act('approve', candidate), candidate)
  await as('auditor')
  const linked = await act('audit', evidence, '||||')
  assert.ok(linked.some((row) => row.action === 'approve' && row.proposal === candidate))
  await as('reviewer')
  await denied(() => act('approve', proposal))
  await as('web')
  for (const [mode, proof, expected] of [
    ['gallery', evidence, true],
    ['accounts', evidence, false],
    ['gallery', '0'.repeat(64), false],
  ]) {
    const access = await q('SELECT public.release_approved($1,$2,$3) AS allowed', [
      evidence,
      mode,
      proof,
    ])
    assert.equal(access.rows[0].allowed, expected)
  }
  await as('access')
  const beforeSummary = await act('access-summary')
  assert.ok(beforeSummary.expiring > 0)
  const recipient = await act('grant', role('second'), 'auditor')
  const request = await act('grant', role('candidate'), 'support')
  await denied(() => act('approve', request))
  await denied(() => act('decline', request))
  await as('second')
  const summary = await act('access-summary')
  assert.equal(summary.waiting, beforeSummary.waiting + 1)
  await denied(() => act('approve', recipient))
  await denied(() => act('decline', recipient))
  assert.equal(await act('approve', request), request)
  await as('candidate')
  assert.ok(Array.isArray(await act('tickets')))
  await as('access')
  await act('revoke', role('candidate'))
  await act('revoke', role('editor'))
  const restore = await act('grant', role('editor'), 'editor')
  await as('second')
  await act('approve', restore)
  await as('web')
  assert.equal(
    (await q("SELECT public.release_approved($1,'gallery',$1) AS allowed", [evidence])).rows[0].allowed,
    false,
  )
  await as('candidate')
  await denied(() => act('tickets'))
  await as('auditor')
  assert.ok((await act('audit')).length)
  await denied(() => q('UPDATE operations_audit SET subject=subject'))
  await as()
  assert.equal(
    (await q('SELECT decision FROM payment_reviews WHERE case_id=$1', [review])).rows[0].decision,
    'no-charge',
  )
  console.log(
    'Scoped grants, MFA binding and replay, support, approval, billing, editor, audit, expiry, retention and revocation OK',
  )
} finally {
  await q('ROLLBACK')
  await db.end()
}
