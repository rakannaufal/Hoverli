import { proEnabled } from '../lib/features.mjs'
import pg from 'pg'
import { createHmac } from 'node:crypto'
import { z } from 'astro/zod'
import { databaseOptions, sandbox, services, origin } from './local.mjs'
import { digest, ensure, type DB } from './core'

const local = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(origin).hostname)
let shared: pg.Pool | undefined
export function publicDB() {
  if (sandbox) return services().pool
  const address = process.env.GUIDE_PUBLIC_DATABASE_URL
  const secret = process.env.GUIDE_QUOTA_KEY
  ensure(
    !local &&
      address &&
      address !== process.env.DATABASE_URL &&
      secret &&
      /^[\w-]{43,128}$/.test(secret),
    503,
    'offline',
  )
  if (!shared) {
    shared = new pg.Pool({
      ...databaseOptions(address),
      max: 6,
      connectionTimeoutMillis: 4500,
      statement_timeout: 2500,
    })
    shared.on('error', () => console.error('Public database connection interrupted'))
  }
  return shared
}
export async function sharedQuota(db: DB, actor: string, scope: string, maximum: number, key: string) {
  const token = createHmac('sha256', key)
    .update(scope + ':' + actor)
    .digest('hex')
  const result = await db.query<{ retry: number }>(
    `INSERT INTO request_counts AS q VALUES ($1,1,now()+interval '60 seconds')
     ON CONFLICT (key_hash) DO UPDATE SET
       count=CASE WHEN q.reset_at<=now() THEN 1 ELSE least(q.count+1,$2::int+1) END,
       reset_at=CASE WHEN q.reset_at<=now() THEN now()+interval '60 seconds' ELSE q.reset_at END
     RETURNING CASE WHEN count>$2 THEN greatest(1,ceil(extract(epoch FROM reset_at-now())))::int ELSE 0 END AS retry`,
    [token, maximum],
  )
  ensure(result.rows[0], 503, 'offline')
  return result.rows[0].retry
}
export function publicQuota(
  actor: string,
  scope: string,
  maximum: number,
  development?: (actor: string) => number,
) {
  if (local && development && process.env.GUIDE_SHARED_QUOTAS !== '1') return development(actor)
  const db = publicDB()
  const quotaKey = sandbox ? services().callback : process.env.GUIDE_QUOTA_KEY
  ensure(quotaKey, 503, 'offline')
  return sharedQuota(db, actor, scope, maximum, quotaKey)
}
export function supportEnabled() {
  return (
    process.env.GUIDE_SUPPORT === 'on' &&
    (sandbox || (!local && !!process.env.GUIDE_PUBLIC_DATABASE_URL && !!process.env.GUIDE_QUOTA_KEY))
  )
}
const ticketSchema = z.strictObject({
  requestKey: z.uuid(),
  language: z.enum(['id', 'en']),
  consent: z.literal(true),
  topic: z
    .enum(['question', 'correction', 'account', 'billing', 'privacy', 'license'])
    .refine((topic) => proEnabled || topic !== 'billing'),
  email: z.email().max(254).optional(),
  message: z
    .string()
    .trim()
    .min(1)
    .max(1400)
    .refine(
      (value) =>
        value.isWellFormed() &&
        !value.includes('\0') &&
        !/\/share\/|\b(?:\d[ -]?){13,19}\b|\b\d{6}\b/i.test(value),
    ),
  example: z
    .string()
    .regex(/^[a-t]\d{2,3}[a-z]$/)
    .optional(),
  engine: z
    .string()
    .regex(/^[a-z0-9]{1,32}$/)
    .optional(),
  revision: z
    .string()
    .regex(/^[a-f0-9]{12}$/)
    .optional(),
})
export async function createTicket(db: DB, input: unknown) {
  const data = ticketSchema.parse(input)
  ensure(!!data.example === !!data.engine && !!data.engine === !!data.revision)
  const hash = digest(JSON.stringify(data))
  const saved = await db.query<{ id: string }>(
    `INSERT INTO support_tickets(request_key,request_hash,topic,language,reply_to,message,example_id,engine,revision)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     ON CONFLICT(request_key) DO NOTHING RETURNING id`,
    [
      data.requestKey,
      hash,
      data.topic,
      data.language,
      data.email,
      data.message,
      data.example,
      data.engine,
      data.revision,
    ],
  )
  const receipt =
    saved.rows[0] ??
    (
      await db.query<{ id: string }>(
        'SELECT id FROM support_tickets WHERE request_key=$1 AND request_hash=$2',
        [data.requestKey, hash],
      )
    ).rows[0]
  ensure(receipt, 409, 'changed')
  return receipt
}
