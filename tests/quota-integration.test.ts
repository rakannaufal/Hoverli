import { createHmac, randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import pg from 'pg'
import { expect, it } from 'vitest'
import { RATE_LIMIT } from '../src/lib/catalog'

// Only opt in from an isolated copy with a migrated, disposable sandbox.
it.runIf(process.env.GUIDE_QUOTA_FIXTURE === '1')(
  'shares a single 120-request catalog window across two PostgreSQL connections',
  async () => {
    const { sharedQuota } = await import('../src/server/public-services')
    const options = {
      host: resolve('.local/socket'),
      port: 55432,
      database: 'guide_test',
      user: 'guide_app',
      password: JSON.parse(readFileSync(resolve('.local/sandbox.json'), 'utf8')).password,
      connectionTimeoutMillis: 1800,
      statement_timeout: 2500,
    }
    const a = new pg.Client(options)
    const b = new pg.Client(options)
    const key = randomBytes(32).toString('base64url')
    const actor = '192.0.2.1'
    const other = '192.0.2.2'
    const hash = (address: string, scope = 'catalog') =>
      createHmac('sha256', key)
        .update(scope + ':' + address)
        .digest('hex')
    const hit = (db: pg.Client, address = actor) => sharedQuota(db, address, 'catalog', RATE_LIMIT, key)
    await a.connect()
    try {
      await b.connect()
      const pid = async (db: pg.Client) => (await db.query('SELECT pg_backend_pid() AS pid')).rows[0].pid
      expect(await pid(a)).not.toBe(await pid(b))
      expect(RATE_LIMIT).toBe(120)
      for (let pair = 0; pair < 59; pair++) {
        expect(await Promise.all([hit(a), hit(b)])).toEqual([0, 0])
      }
      expect(await hit(a)).toBe(0)
      // Race the last available slot. Either client may win, but exactly one must.
      const race = await Promise.all([hit(a), hit(b)])
      expect(race.filter((seconds) => seconds === 0)).toHaveLength(1)
      for (const retry of [Math.max(...race), await hit(a), await hit(b)]) {
        expect(Number.isInteger(retry)).toBe(true)
        expect(retry).toBeGreaterThanOrEqual(1)
        expect(retry).toBeLessThanOrEqual(60)
      }

      expect(await hit(b, other)).toBe(0)
      expect(await sharedQuota(a, actor, 'support', 5, key)).toBe(0)
      expect(await hit(b)).toBeGreaterThan(0)
      const expired = await a.query(
        "UPDATE request_counts SET reset_at=now()-interval '1 second' WHERE key_hash=$1 RETURNING count",
        [hash(actor)],
      )
      expect(expired.rows).toEqual([{ count: 121 }])
      expect(await Promise.all([hit(a), hit(b)])).toEqual([0, 0])
      const renewed = await b.query(
        "SELECT count, reset_at>now() AND reset_at<=now()+interval '60 seconds' AS active FROM request_counts WHERE key_hash=$1",
        [hash(actor)],
      )
      expect(renewed.rows).toEqual([{ count: 2, active: true }])
    } finally {
      try {
        await a.query('DELETE FROM request_counts WHERE key_hash=ANY($1::text[])', [
          [hash(actor), hash(other), hash(actor, 'support')],
        ])
      } finally {
        await Promise.all([a.end(), b.end()])
      }
    }
  },
  20000,
)
