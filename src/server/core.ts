import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import type { PoolClient } from 'pg'
import { services } from './local.mjs'
export type DB = Pick<PoolClient, 'query'>
export class Problem extends Error {
  constructor(
    public status: number,
    public code: string,
  ) {
    super(code)
  }
}
export function ensure(ok: unknown, status = 400, code = 'invalid'): asserts ok {
  if (!ok) throw new Problem(status, code)
}
export const digest = (s: string) => createHash('sha256').update(s).digest('hex')
export function verifyToken(input: string | null, expected: string) {
  return (
    !!input && timingSafeEqual(Buffer.from(digest(input), 'hex'), Buffer.from(digest(expected), 'hex'))
  )
}
export function privateHeaders() {
  return new Headers({
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "default-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    'X-Request-ID': randomUUID(),
  })
}
export async function boundedBody(request: Request, limit: number) {
  ensure(request.headers.get('content-type')?.split(';')[0]?.trim() === 'application/json', 415)
  ensure(Number(request.headers.get('content-length') || 0) <= limit, 413, 'size')
  const reader = request.body?.getReader()
  ensure(reader)
  const chunks: Uint8Array[] = []
  let used = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    used += value.length
    if (used > limit) {
      await reader.cancel()
      throw new Problem(413, 'size')
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks)
}
export async function boundedJSON(request: Request, limit = 80000): Promise<unknown> {
  const bytes = await boundedBody(request, limit)
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch {
    throw new Problem(400, 'invalid')
  }
}
export async function transaction<T>(owner: string, task: (db: DB) => Promise<T>) {
  const client = await services().pool.connect()
  try {
    await client.query('BEGIN')
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [owner])
    const result = await task(client)
    await client.query('COMMIT')
    return result
  } catch (e) {
    await client.query('ROLLBACK')
    throw e
  } finally {
    client.release()
  }
}
export async function limit(scope: string, actor: string, max: number) {
  const { pool, callback } = services()
  const { rows } = await pool.query<{ count: number }>(
    `INSERT INTO request_counts VALUES ($1,1,now()+interval '60 seconds')
   ON CONFLICT(key_hash) DO UPDATE SET
   count=CASE WHEN request_counts.reset_at<=now() THEN 1 ELSE request_counts.count+1 END,
   reset_at=CASE WHEN request_counts.reset_at<=now() THEN now()+interval '60 seconds' ELSE request_counts.reset_at END
   RETURNING count`,
    [
      createHmac('sha256', callback)
        .update(scope + ':' + actor)
        .digest('hex'),
    ],
  )
  ensure(rows[0] && rows[0].count <= max, 429, 'rate')
}
