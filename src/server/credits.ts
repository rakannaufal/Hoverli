import { createHmac } from 'node:crypto'
import { z } from 'astro/zod'
import {
  allowances,
  imagePatterns,
  observations,
  type Balance,
  type MediaKind,
  type Receipt,
} from '../lib/credits'
import { signals, maxDuration, motionStep, segments } from '../lib/motion-review'
import { creditPeriod } from './period'
import { membership } from './billing'
import { services } from './local.mjs'
import { digest, ensure, type DB } from './core'
import { guides } from './boards'
import entries from '../../.generated/examples.json'

const available = new Set([...entries.map((e) => e.detail.pattern), ...guides.en.keys()])
const keys = { requestKey: z.uuid(), mediaKey: z.uuid() }
const image = z.strictObject({ ...keys, observation: z.enum(observations) })
const video = z
  .strictObject({
    ...keys,
    duration: z.int().min(500).max(maxDuration),
    samples: z
      .array(z.enum(signals))
      .min(2)
      .max(maxDuration / motionStep),
  })
  .refine((v) => v.samples.length === Math.ceil(v.duration / motionStep))

async function period(db: DB, owner: string) {
  const sub = await membership(db, owner)
  const now = new Date(sub.currentTime)
  if (!sub.active || !sub.paidThrough || new Date(sub.paidThrough) <= now) return creditPeriod(now)
  const { rows } = await db.query<{ anchor: Date }>(
    'SELECT coalesce(anchor_at,consent_at) AS anchor FROM subscriptions WHERE owner_id=$1 AND id=$2',
    [owner, sub.id],
  )
  ensure(rows[0], 409, 'changed')
  return creditPeriod(now, rows[0].anchor, new Date(sub.paidThrough))
}
async function balance(db: DB, owner: string, p: ReturnType<typeof creditPeriod>): Promise<Balance> {
  const { rows } = await db.query<{ kind: MediaKind; used: number }>(
    'SELECT kind, count(*)::int AS used FROM recognition_usage WHERE owner_id=$1 AND tier=$2 AND period_start=$3 AND reversed_at IS NULL GROUP BY kind',
    [owner, p.tier, p.start],
  )
  const remaining: Record<MediaKind, number> = { ...allowances[p.tier] }
  for (const { kind, used } of rows) remaining[kind] = Math.max(0, remaining[kind] - used)
  return { tier: p.tier, remaining, resetAt: p.end.toISOString() }
}
export async function credits(db: DB, owner: string, history = false) {
  const current = await balance(db, owner, await period(db, owner))
  if (!history) return current
  const { rows } = await db.query(
    "SELECT u.request_key AS id,kind,tier,u.created_at AS date,u.reversed_at AS reversed,c.state AS report FROM recognition_usage u LEFT JOIN credit_cases c USING(owner_id,request_key) WHERE u.owner_id=$1 AND u.created_at>now()-interval '90 days' ORDER BY u.created_at DESC LIMIT 30",
    [owner],
  )
  return { ...current, history: rows }
}

export async function reportUsage(db: DB, owner: string, raw: unknown) {
  const { id, reason } = z
    .strictObject({ id: z.uuid(), reason: z.enum(['duplicate', 'unavailable', 'incorrect']) })
    .parse(raw)
  const result = await db.query(
    `INSERT INTO credit_cases(owner_id,request_key,reason)
    SELECT owner_id,request_key,$3 FROM recognition_usage
    WHERE owner_id=$1 AND request_key=$2 AND reversed_at IS NULL AND created_at>now()-interval '90 days'
    ON CONFLICT(owner_id,request_key) DO NOTHING RETURNING id`,
    [owner, id, reason],
  )
  if (!result.rowCount) {
    const prior = await db.query(
      'SELECT id FROM credit_cases WHERE owner_id=$1 AND request_key=$2 AND reason=$3',
      [owner, id, reason],
    )
    ensure(prior.rowCount, 404, 'missing')
    return prior.rows[0]
  }
  return result.rows[0]
}

// Always called under transaction(owner). Retrying the same operation replays a
// deterministic result without keeping a copy of the input or the motion timeline.
export async function recognize(db: DB, owner: string, kind: MediaKind, raw: unknown): Promise<Receipt> {
  const input = kind === 'image' ? image.parse(raw) : video.parse(raw)
  const { requestKey, mediaKey } = input
  const result =
    'observation' in input
      ? { patterns: imagePatterns[input.observation].filter((id) => available.has(id)), scenes: [] }
      : {
          patterns: [],
          scenes: segments(input.duration, input.samples)
            .map((s) => ({ ...s, patterns: s.patterns.filter((id) => available.has(id)) }))
            .filter((s) => s.patterns.length),
        }
  const fingerprint = createHmac('sha256', services().callback)
    .update(JSON.stringify([owner, kind, input]))
    .digest('hex')
  const hash = digest(JSON.stringify(result))
  const p = await period(db, owner)
  const previous = (
    await db.query(
      'SELECT request_hash,result_hash,reversed_at FROM recognition_usage WHERE owner_id=$1 AND request_key=$2',
      [owner, requestKey],
    )
  ).rows[0]
  if (previous) {
    ensure(previous.request_hash === fingerprint, 409, 'conflict')
    const reversed = !!previous.reversed_at || previous.result_hash !== hash
    if (reversed && !previous.reversed_at)
      await db.query(
        'UPDATE recognition_usage SET reversed_at=now() WHERE owner_id=$1 AND request_key=$2 AND reversed_at IS NULL',
        [owner, requestKey],
      )
    return {
      ...(await balance(db, owner, p)),
      result: reversed ? { patterns: [], scenes: [] } : result,
      charged: false,
      replay: true,
      reversed,
    }
  }
  const current = await balance(db, owner, p)
  const charged = !!(result.patterns.length || result.scenes.length)
  if (charged) {
    ensure(current.remaining[kind] > 0, 409, 'credits')
    if (kind === 'image' && p.tier === 'free') {
      const prior = await db.query(
        "SELECT 1 FROM recognition_usage WHERE owner_id=$1 AND media_key=$2 AND kind='image' AND reversed_at IS NULL LIMIT 1",
        [owner, mediaKey],
      )
      ensure(!prior.rowCount, 403, 'pro')
    }
    await db.query(
      'INSERT INTO recognition_usage(owner_id,request_key,request_hash,result_hash,media_key,kind,period_start,tier) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [owner, requestKey, fingerprint, hash, mediaKey, kind, p.start, p.tier],
    )
    current.remaining[kind]--
  }
  return { ...current, result, charged, replay: false, reversed: false }
}
