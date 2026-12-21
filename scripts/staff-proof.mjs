import { createPublicKey, verify } from 'node:crypto'
import { lstatSync, readFileSync } from 'node:fs'
import { z } from 'astro/zod'
import pg from 'pg'
import { databaseOptions } from '../src/server/local.mjs'

const principal = z.string().regex(/^[a-z][a-z0-9_]{2,62}$/)
const challengeSchema = z.strictObject({
  principal,
  pid: z.int().positive(),
  xid: z.string().regex(/^[1-9][0-9]{0,19}$/),
  action: z.string().regex(/^[a-z][a-z-]{0,31}$/),
  target: z.string().max(80),
  decision: z.string().max(128),
  evidence: z.string().regex(/^[a-f0-9]{64}$/),
  audience: z.string().regex(/^https:\/\/[a-z0-9.-]+$/),
  issuedAt: z.int().positive(),
})
const keySchema = z.strictObject({
  principal,
  publicKey: z.string().max(200),
  expires: z.iso.datetime(),
})
export function signedMessage(challenge) {
  const c = challengeSchema.parse(challenge)
  return Buffer.from(
    JSON.stringify([
      'hoverli-staff-v1',
      c.audience,
      c.principal,
      c.pid,
      c.xid,
      c.action,
      c.target,
      c.decision,
      c.evidence,
      c.issuedAt,
    ]),
  )
}

// The broker reads its keys locally. Neither the browser nor the operator supplies a role or key.
export function verifyProof(proof, keyring, audience, now = Date.now()) {
  const { challenge: c, signature } = z
    .strictObject({ challenge: challengeSchema, signature: z.string().regex(/^[A-Za-z0-9_-]{86}$/) })
    .parse(proof)
  if (c.audience !== audience || c.issuedAt > now || now - c.issuedAt > 90000) throw Error('expired')
  const keys = z.array(keySchema).max(200).parse(keyring)
  if (
    new Set(keys.map((k) => k.principal)).size !== keys.length ||
    new Set(keys.map((k) => k.publicKey)).size !== keys.length
  )
    throw Error('invalid keys')
  const signer = keys.find((k) => k.principal === c.principal)
  if (!signer || Date.parse(signer.expires) <= now) throw Error('inactive signer')
  const publicKey = createPublicKey({
    key: Buffer.from(signer.publicKey, 'base64'),
    format: 'der',
    type: 'spki',
  })
  if (
    publicKey.asymmetricKeyType !== 'ed25519' ||
    publicKey.export({ format: 'der', type: 'spki' }).toString('base64') !== signer.publicKey ||
    !verify(null, signedMessage(c), publicKey, Buffer.from(signature, 'base64url'))
  )
    throw Error('invalid proof')
  return c
}
export async function attest(db, c) {
  return db.query(
    `INSERT INTO public.operations_mfa
    (principal,backend_pid,transaction_id,action,target,decision,evidence)
    VALUES($1,$2,$3::xid8,$4,$5,$6,$7)`,
    [c.principal, c.pid, c.xid, c.action, c.target, c.decision, c.evidence],
  )
}
async function main() {
  let raw = ''
  process.stdin.setEncoding('utf8')
  for await (const part of process.stdin) {
    raw += part
    if (raw.length > 4096) throw Error('size')
  }
  const proof = JSON.parse(raw)
  if (process.argv[2] === '--message') return process.stdout.write(signedMessage(proof.challenge))
  const config = databaseOptions(process.env.GUIDE_MFA_DATABASE_URL || '')
  if (
    !config.ssl ||
    process.env.GUIDE_OPERATOR_DATABASE_URL ||
    process.env.DATABASE_URL ||
    process.env.DATABASE_MIGRATION_URL
  )
    throw Error('isolated TLS broker required')
  const path = '/etc/hoverli/staff-keys.json'
  const file = lstatSync(path)
  if (!file.isFile() || file.uid !== 0 || file.mode & 0o022 || file.size > 100000)
    throw Error('unsafe key file')
  const challenge = verifyProof(
    proof,
    JSON.parse(readFileSync(path, 'utf8')),
    process.env.PUBLIC_SITE_URL,
  )
  const db = new pg.Client({ ...config, connectionTimeoutMillis: 4000, statement_timeout: 4000 })
  await db.connect()
  try {
    if (
      !(await db.query("SELECT 1 WHERE session_user='hoverli_mfa' AND session_user=current_user"))
        .rowCount
    )
      throw Error('wrong role')
    await attest(db, challenge)
    console.log('ready')
  } finally {
    await db.end()
  }
}
if (import.meta.main)
  await main().catch(() => {
    console.error('Staff verification failed')
    process.exitCode = 1
  })
