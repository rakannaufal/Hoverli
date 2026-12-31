import { expect, it } from 'vitest'
import { databaseOptions } from '../src/server/local.mjs'
import { requireDatabaseTLS } from '../scripts/supabase.mjs'
import { randomBytes } from 'node:crypto'

it('rejects a cleartext or unverifiable PostgreSQL connection behind a TLS pooler', async () => {
  for (const rows of [[], [{ ssl: false }], [{ ssl: null }]]) {
    await expect(requireDatabaseTLS({ query: async () => ({ rows }) })).rejects.toThrow('TLS required')
  }
  await requireDatabaseTLS({ query: async () => ({ rows: [{ ssl: true }] }) })
})

it('requires verified TLS, dedicated app logins and session-preserving connections to Supabase', () => {
  const project = 'abcdefghijklmnopqrst'
  const password = randomBytes(24).toString('hex')
  const direct =
    'postgres://hoverli_app:' +
    password +
    '@db.' +
    project +
    '.supabase.co:5432/postgres?sslmode=verify-full'
  const pooled =
    'postgres://hoverli_app.' +
    project +
    ':' +
    password +
    '@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=verify-full'
  for (const url of [direct, pooled]) {
    expect(databaseOptions(url).ssl).toEqual({ rejectUnauthorized: true })
    for (const invalid of [
      url.replace(':5432/', ':6543/'),
      url.slice(0, url.indexOf('?')),
      url.replace('hoverli_app', 'postgres'),
      url.replace('verify-full', 'disable'),
      url.replace('hoverli_app', 'service_role'),
    ]) {
      expect(() => databaseOptions(invalid)).toThrow()
    }
  }
  expect(() => databaseOptions(pooled.replace('.' + project, ''))).toThrow()
})
