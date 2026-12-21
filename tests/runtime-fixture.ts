import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import pg from 'pg'

// Only the cleanup connection can remove a synthetic owner after an integration test.
export function localFixture() {
  const user = process.env.GUIDE_FIXTURE_ROLE || 'guide_app'
  if (user !== 'guide_app' && !/^probe_[0-9a-f]{20}_app$/.test(user)) throw Error('Invalid fixture role')
  const database = {
    host: resolve('.local/socket'),
    port: 55432,
    database: 'guide_test',
    password: JSON.parse(readFileSync(resolve('.local/sandbox.json'), 'utf8')).password,
    user,
  }
  async function cleanup(sql: string, args: unknown[]) {
    const db = new pg.Client({ ...database, user: 'guide_app' })
    await db.connect()
    try {
      await db.query(sql, args)
    } finally {
      await db.end()
    }
  }
  return { database, cleanup }
}
