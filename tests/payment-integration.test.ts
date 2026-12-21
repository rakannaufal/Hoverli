import { randomBytes, randomUUID } from 'node:crypto'
import { localFixture } from './runtime-fixture'
import { expect, it, vi } from 'vitest'
import { settings } from './auth-fixtures'
import { boundary } from '../src/server/period'

// Opt in only in a migrated, disposable sandbox. No real network or configured DB URL.
it.runIf(process.env.GUIDE_PAYMENT_FIXTURE === '1')(
  'reconciles hosted checkout, uncertain responses and duplicate callbacks under PostgreSQL locks',
  async () => {
    const merchant = randomBytes(12).toString('hex')
    const token = randomBytes(32).toString('base64url')
    for (const [key, value] of Object.entries({
      ...settings,
      GUIDE_ORDERS: 'on',
      XENDIT_MODE: 'test',
      XENDIT_BUSINESS_ID: merchant,
      XENDIT_CALLBACK_TOKEN: token,
      XENDIT_SECRET_KEY: 'xnd_development_' + randomBytes(24).toString('base64url'),
    }))
      vi.stubEnv(key, value)
    const { database, cleanup } = localFixture()
    let created = 0
    let session: Record<string, unknown> = {}
    let timeout = false
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit) => {
        const base = 'https://api.xendit.co/sessions'
        if (url === base && init.method === 'POST') {
          created++
          session = {
            ...JSON.parse(String(init.body)),
            business_id: merchant,
            payment_session_id: 'ps-' + randomBytes(12).toString('hex'),
            status: 'ACTIVE',
            updated: new Date().toISOString(),
            payment_link_url: 'https://dev.xen.to/fixture',
          }
          if (timeout) throw Error('timeout')
        } else if (
          url === base + '/' + session.payment_session_id + '/cancel' &&
          init.method === 'POST'
        ) {
          session.status = 'CANCELED'
        } else if (url !== base + '/' + session.payment_session_id || init.method !== 'GET')
          throw Error('Unexpected request')
        return Response.json(session)
      }),
    )
    const { services, credentials } = await import('../src/server/local.mjs')
    Object.assign(credentials(), { database })
    const { pool } = services()
    const { transaction } = await import('../src/server/core')
    const { billingRequest, quote, membership } = await import('../src/server/billing')
    const { refunds } = await import('../src/server/refunds')
    const { ALL } = await import('../src/pages/api/[...path]')
    const owners: string[] = []
    const callback = async (secret = token) => {
      const site = settings.PUBLIC_SITE_URL
      return ALL({
        request: new Request(site + '/api/webhooks/xendit', {
          method: 'POST',
          headers: {
            host: new URL(site).host,
            'x-callback-token': secret,
            'content-type': 'application/json',
          },
          body: JSON.stringify({
            event: 'payment_session.completed',
            created: new Date().toISOString(),
            business_id: merchant,
            data: session,
          }),
        }),
        params: { path: 'webhooks/xendit' },
        clientAddress: '127.0.0.1',
      } as unknown as Parameters<typeof ALL>[0])
    }
    const info = (owner: string) => transaction(owner, (db) => membership(db, owner))
    async function buyer(months: string) {
      const owner = randomUUID()
      await pool.query(
        `INSERT INTO "user"(id,name,email,"emailVerified","createdAt","updatedAt")
        VALUES($1,'',$2,true,now(),now())`,
        [owner, owner + '@example.org'],
      )
      owners.push(owner)
      const plan = await transaction(owner, (db) => quote(db, owner, months))
      expect(plan.methods).toEqual({ single: ['manual'] })
      const { offer, version, terms, validUntil, token } = plan
      const body = {
        offer,
        version,
        terms,
        validUntil,
        token,
        accepted: true,
        locale: 'id',
        requestKey: randomUUID(),
        method: 'single',
        renewal: 'manual',
        renewalConsent: false,
      }
      const submit = () => billingRequest(owner, 'billing/checkout', body)
      return { owner, body, submit }
    }
    function success() {
      session.status = 'COMPLETED'
      session.payment_id = 'py-' + randomUUID()
      session.updated = new Date().toISOString()
    }
    try {
      const connected = (
        await pool.query('SELECT current_database() AS db, inet_server_addr() AS address')
      ).rows[0]
      expect(connected).toEqual({ db: 'guide_test', address: null })
      const first = await buyer('6')
      await expect(billingRequest(first.owner, 'billing/simulate', {})).rejects.toThrow('missing')
      await expect(
        billingRequest(first.owner, 'billing/checkout', {
          ...first.body,
          method: 'recurring',
          renewal: 'automatic',
          renewalConsent: true,
        }),
      ).rejects.toThrow('invalid')
      const submitted = await Promise.all([first.submit(), first.submit()])
      const id = session.reference_id
      expect(created).toBe(1)
      for (const result of submitted) expect(result).toMatchObject({ orderId: id, active: false })
      await expect(billingRequest(randomUUID(), 'billing/refresh', { orderId: id })).rejects.toThrow(
        'missing',
      )
      success()
      expect((await callback('wrong')).status).toBe(401)
      session.amount = 1
      expect((await callback()).status).toBe(409)
      expect((await info(first.owner)).active).toBe(false)
      session.amount = 102000
      const paid = boundary(new Date(String(session.updated)), 6).toISOString()
      const [a, b] = await Promise.all([
        callback(),
        callback(),
        billingRequest(first.owner, 'billing/refresh', { orderId: id }),
      ])
      expect([a.status, b.status]).toEqual([200, 200])
      expect(await info(first.owner)).toMatchObject({
        active: true,
        autoRenew: false,
        cycle: 2,
        paidThrough: paid,
        review: false,
      })
      const second = await buyer('1')
      const request = { orderId: id, amount: 10000, requestKey: randomUUID(), reason: 'service' }
      const refund = (owner: string) => transaction(owner, (db) => refunds(db, owner, request))
      await expect(refund(second.owner)).rejects.toThrow('missing')
      const accepted = await refund(first.owner)
      expect(accepted).toMatchObject({
        orders: [{ orderId: id, remaining: 92000, blocked: true }],
        requests: [{ orderId: id, status: 'requested', amount: 10000 }],
      })
      expect(await refund(first.owner)).toEqual(accepted)
      if (process.env.GUIDE_FIXTURE_ROLE) {
        await expect(pool.query('SELECT evidence FROM refund_requests LIMIT 1')).rejects.toMatchObject({
          code: '42501',
        })
        await expect(
          pool.query("UPDATE refund_requests SET status='approved' WHERE false"),
        ).rejects.toMatchObject({ code: '42501' })
      }
      await second.submit()
      await billingRequest(second.owner, 'billing/void', { orderId: session.reference_id })
      expect((await info(second.owner)).active).toBe(false)
      success()
      expect((await callback()).status).toBe(200)
      expect((await callback()).status).toBe(200)
      expect(await info(second.owner)).toMatchObject({ active: false, review: true })
      const held = await pool.query('SELECT fingerprint FROM payment_reviews WHERE order_id=$1', [
        session.reference_id,
      ])
      expect(held.rowCount).toBe(1)
      const third = await buyer('12')
      timeout = true
      await expect(third.submit()).rejects.toThrow('offline')
      await third.submit()
      expect(created).toBe(3)
      success()
      vi.stubEnv('GUIDE_ORDERS', 'off')
      expect((await callback()).status).toBe(200)
      expect(await info(third.owner)).toMatchObject({
        active: true,
        autoRenew: false,
        months: 12,
        review: false,
      })
      vi.stubEnv('XENDIT_MODE', 'live')
      expect((await info(third.owner)).active).toBe(false)
      await expect(refund(first.owner)).rejects.toThrow('missing')
      expect(await transaction(first.owner, (db) => refunds(db, first.owner))).toEqual({
        orders: [],
        requests: [],
      })
    } finally {
      await cleanup(
        'DELETE FROM refund_requests f USING cycles c WHERE c.order_id=f.order_id AND c.owner_id=ANY($1::text[])',
        [owners],
      )
      await cleanup('DELETE FROM "user" WHERE id=ANY($1::text[])', [owners])
      await pool.end()
      vi.unstubAllGlobals()
      vi.unstubAllEnvs()
    }
  },
  30000,
)
