import assert from 'node:assert/strict'
import { randomBytes, generateKeyPairSync, sign } from 'node:crypto'
import { attest, verifyProof, signedMessage } from '../scripts/staff-proof.mjs'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import pg from 'pg'
import { sandbox } from '../src/server/local.mjs'
import { operate } from '../scripts/operations.mjs'

assert.ok(sandbox && process.env.GUIDE_ROLE_FIXTURE === '1', 'Disposable sandbox required')
const config = { database: 'guide_test', host: resolve('.local/socket'), port: 55432 }
const admin = new pg.Client({
  ...config,
  user: 'guide_init',
  password: readFileSync('.local/cluster-key', 'utf8').trim(),
})
const principal = 'test_support_' + randomBytes(10).toString('hex')
const broker = 'test_broker_' + randomBytes(10).toString('hex')
const password = () => randomBytes(32).toString('hex')
const fields = 'principal,backend_pid,transaction_id,action,target,decision,evidence'
const issue = async (user) => {
  const secret = password()
  await admin.query('CREATE ROLE ' + user + ' LOGIN NOINHERIT PASSWORD ' + pg.escapeLiteral(secret))
  const c = new pg.Client({ ...config, user, password: secret })
  await c.connect()
  return c
}
await admin.connect()
let operator, issuer
try {
  assert.equal(
    (await admin.query("SELECT 1 WHERE current_database()='guide_test' AND inet_server_addr() IS NULL"))
      .rowCount,
    1,
  )
  operator = await issue(principal)
  issuer = await issue(broker)
  await admin.query('GRANT EXECUTE ON FUNCTION public.operate(text,text,text,text) TO ' + principal)
  await admin.query(
    "INSERT INTO operations_staff(principal,duty,expires_at) VALUES($1,'support',now()+interval '1 hour')",
    [principal],
  )
  await admin.query('GRANT INSERT (' + fields + ') ON public.operations_mfa TO ' + broker)
  const request = { action: 'tickets', evidence: password() }
  const rejected = (f) =>
    assert.rejects(operate(operator, request, f), (e) => ['42501', 'P0001', 'P0002'].includes(e.code))
  await rejected(async () => {})
  await rejected((c) => attest(operator, c))
  await rejected((c) => attest(issuer, { ...c, evidence: password() }))
  let previous
  const result = await operate(operator, request, async (c) => {
    assert.equal(c.principal, principal)
    previous = c.xid
    const { privateKey, publicKey } = generateKeyPairSync('ed25519')
    const audience = 'https://test.example.org'
    const challenge = { ...c, audience, issuedAt: Date.now() }
    const keys = [
      {
        principal,
        publicKey: publicKey.export({ format: 'der', type: 'spki' }).toString('base64'),
        expires: new Date(Date.now() + 120000).toISOString(),
      },
    ]
    const proof = {
      challenge,
      signature: sign(null, signedMessage(challenge), privateKey).toString('base64url'),
    }
    assert.throws(() => verifyProof(proof, [], audience))
    assert.throws(() => verifyProof(proof, keys, 'https://other.example.org'))
    assert.throws(() => verifyProof(proof, keys, audience, Date.now() + 91000))
    for (const patch of [
      { decision: 'other' },
      { principal: broker },
      { evidence: password() },
      { pid: c.pid + 1 },
      { xid: '1' },
    ]) {
      assert.throws(() =>
        verifyProof({ ...proof, challenge: { ...challenge, ...patch } }, keys, audience),
      )
    }
    await attest(issuer, verifyProof(proof, keys, audience))
    await assert.rejects(attest(issuer, verifyProof(proof, keys, audience)), { code: '23505' })
  })
  assert.ok(Array.isArray(result))
  await rejected(async (c) => {
    assert.notEqual(c.xid, previous)
  })
  await assert.rejects(issuer.query('SELECT * FROM support_tickets'), (e) => e.code === '42501')
  console.log(
    'Independent operator and MFA broker sessions, missing attestation, mismatched action evidence and replay OK',
  )
} finally {
  await Promise.all([operator?.end(), issuer?.end()])
  try {
    await admin.query('DELETE FROM operations_mfa WHERE principal=$1', [principal])
    await admin.query('DELETE FROM operations_staff WHERE principal=$1', [principal])
    for (const name of [principal, broker]) {
      if ((await admin.query('SELECT FROM pg_roles WHERE rolname=$1', [name])).rowCount) {
        await admin.query(
          name === principal
            ? 'REVOKE EXECUTE ON FUNCTION public.operate(text,text,text,text) FROM ' + name
            : 'REVOKE INSERT (' + fields + ') ON public.operations_mfa FROM ' + name,
        )
        await admin.query('DROP ROLE ' + name)
      }
    }
  } finally {
    await admin.end()
  }
}
