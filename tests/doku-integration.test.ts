import { randomBytes, randomUUID, createHmac, createHash } from 'node:crypto'
import { expect, it, vi } from 'vitest'
import { settings } from './auth-fixtures'
import { localFixture } from './runtime-fixture'

it.runIf(process.env.GUIDE_PAYMENT_FIXTURE === '1')(
  'settles DOKU only once with server-bound IDR amounts and authentic non-SNAP callbacks',
  async () => {
    const merchant = 'MCH-0000-123456789'
    const secret = randomBytes(32).toString('base64url')
    for (const [name, value] of Object.entries({
      ...settings,
      GUIDE_ORDERS: 'on',
      DOKU_CLIENT_ID: merchant,
      DOKU_MODE: 'test',
      DOKU_SECRET_KEY: secret,
    }))
      vi.stubEnv(name, value)
    const { credentials, services } = await import('../src/server/local.mjs')
    const { database, cleanup } = localFixture()
    Object.assign(credentials(), { database })
    const { pool } = services()
    const { transaction } = await import('../src/server/core')
    const { quote, billingRequest, membership, sweepDoku } = await import('../src/server/billing')
    const { ALL } = await import('../src/pages/api/[...path]')
    const { invoice, webhookPath } = await import('../src/server/doku')
    const owners: string[] = []
    const now = () => new Date().toISOString().split('.')[0] + 'Z'
    const seen: string[] = []
    const signed = (rid: string, time: string, path: string, body: string | undefined, res = false) => {
      const raw =
        'Client-Id:' +
        merchant +
        '\nRequest-Id:' +
        rid +
        '\n' +
        (res ? 'Response' : 'Request') +
        '-Timestamp:' +
        time +
        '\nRequest-Target:' +
        path +
        (body === undefined ? '' : '\nDigest:' + createHash('sha256').update(body).digest('base64'))
      return 'HMACSHA256=' + createHmac('sha256', secret).update(raw).digest('base64')
    }
    let tamper = false
    let recoveredOrder: { id: string; amount: number; date?: string } | undefined
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string, init: RequestInit) => {
        const req = new Request(input, init)
        const path = new URL(input).pathname
        const rid = req.headers.get('Request-Id') || ''
        const ts = req.headers.get('Request-Timestamp') || ''
        if (req.method === 'GET') {
          if (!recoveredOrder) throw Error('Unexpected Check Status request')
          const ref = invoice(recoveredOrder.id)
          expect(req.url).toBe('https://api-sandbox.doku.com/orders/v1/status/' + ref)
          expect(req.headers.get('signature')).toBe(signed(rid, ts, path, undefined))
          return Response.json(
            {
              order: { invoice_number: ref, amount: recoveredOrder.amount, currency: 'IDR' },
              transaction: {
                status: 'SUCCESS',
                original_request_id: recoveredOrder.id,
                date: recoveredOrder.date ?? new Date().toISOString(),
              },
            },
            {
              headers: {
                'Client-Id': merchant,
                'Request-Id': rid,
                'Response-Timestamp': ts,
                Signature: signed(rid, ts, path, undefined, true),
              },
            },
          )
        }
        const body = await req.text()
        expect(req.url).toBe('https://api-sandbox.doku.com/checkout/v1/payment')
        expect(req.headers.get('signature')).toBe(signed(rid, ts, path, body))
        const { order, payment } = JSON.parse(body)
        expect(order.invoice_number).toBe(invoice(rid))
        expect(new URL(order.callback_url).searchParams.get('order')).toBe(rid)
        seen.push(rid)
        const token_id = randomBytes(24).toString('hex')
        const expired_date = new Date(Date.now() + 7 * 3600000 + payment.payment_due_date * 60000)
          .toISOString()
          .replace(/\D/g, '')
          .slice(0, 14)
        const data = JSON.stringify({
          message: ['SUCCESS'],
          response: {
            order: { ...order, currency: 'IDR', amount: String(order.amount) },
            payment: {
              token_id,
              expired_date,
              url: 'https://staging.doku.com/checkout-link-v2/' + token_id,
            },
          },
        })
        return new Response(data, {
          headers: {
            'Client-Id': merchant,
            'Request-Id': rid,
            'Response-Timestamp': ts,
            Signature: tamper ? 'bad' : signed(rid, ts, path, data, true),
          },
        })
      }),
    )
    async function buyer() {
      const owner = randomUUID()
      await pool.query(
        'INSERT INTO "user"(id,name,email,"emailVerified","createdAt","updatedAt") VALUES($1,\'\',$2,true,now(),now())',
        [owner, owner + '@example.org'],
      )
      owners.push(owner)
      const plan = await transaction(owner, (db) => quote(db, owner, '6'))
      expect(plan.provider).toBe('doku-test')
      expect(plan).toMatchObject({ amount: 102000, version: 4, offer: 'pro-6m-v4' })
      const { offer, version, terms, validUntil, token } = plan
      const input = {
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
      return {
        owner,
        submit: () => billingRequest(owner, 'billing/checkout', input),
        status: () => transaction(owner, (db) => membership(db, owner)),
        amount: plan.amount,
      }
    }
    try {
      expect(
        (
          await pool.query(
            "SELECT current_database()='guide_test' AND inet_server_addr() IS NULL AS safe",
          )
        ).rows[0].safe,
      ).toBe(true)
      const first = await buyer()
      await Promise.all([first.submit(), first.submit()])
      expect(seen).toHaveLength(1)
      const orderId = seen[0] || ''
      expect(
        (
          await pool.query(
            "SELECT expires_at <= opened_at+interval '30 minutes' AS bounded FROM cycles WHERE order_id=$1",
            [orderId],
          )
        ).rows[0].bounded,
      ).toBe(true)
      await expect(billingRequest(randomUUID(), 'billing/refresh', { orderId })).rejects.toThrow(
        'missing',
      )
      expect(await billingRequest(first.owner, 'billing/refresh', { orderId })).toMatchObject({
        canCancel: false,
        checkoutUrl: expect.stringMatching(/^https:\/\/staging\.doku\.com\/checkout-link-v2\//),
      })
      await expect(billingRequest(first.owner, 'billing/void', { orderId })).rejects.toThrow('billing')
      const payload = {
        service: { id: 'VIRTUAL_ACCOUNT' },
        acquirer: { id: 'BANK_MANDIRI' },
        channel: { id: 'VIRTUAL_ACCOUNT_BANK_MANDIRI' },
        order: {
          invoice_number: invoice(orderId),
          amount: Number(first.amount),
          currency: 'IDR' as string | undefined,
        },
        transaction: { status: 'SUCCESS', date: new Date().toISOString(), original_request_id: orderId },
        virtual_account_info: { virtual_account_number: '0000000000000000' },
      }
      const send = (modified = false, time = now(), client = merchant) => {
        const body = JSON.stringify(payload)
        const rid = randomUUID()
        return ALL({
          params: { path: 'webhooks/doku' },
          clientAddress: '127.0.0.1',
          request: new Request(settings.PUBLIC_SITE_URL + webhookPath, {
            method: 'POST',
            body: modified ? body + ' ' : body,
            headers: {
              host: new URL(settings.PUBLIC_SITE_URL).host,
              'Content-Type': 'application/json; charset=utf-8',
              'Client-Id': client,
              'Request-Id': rid,
              'Request-Timestamp': time,
              Signature: signed(rid, time, webhookPath, body),
            },
          }),
        } as unknown as Parameters<typeof ALL>[0])
      }
      expect((await send(true)).status).toBe(401)
      expect((await send(false, '2020-01-01T00:00:00Z')).status).toBe(401)
      expect((await send(false, now(), 'MCH-0000-999999')).status).toBe(401)
      payload.order.amount = 1
      expect((await send()).status).toBe(409)
      payload.order.amount = first.amount
      payload.order.currency = 'USD'
      expect((await send()).status).toBe(400)
      payload.order.currency = 'IDR'
      payload.transaction.status = 'FAILED'
      expect((await send()).status).toBe(200)
      expect((await first.status()).active).toBe(false)
      payload.transaction.status = 'SUCCESS'
      // Mandiri Non-SNAP VA notifications omit currency, unlike some status responses.
      payload.order.currency = undefined
      vi.stubEnv('GUIDE_ORDERS', 'off')
      expect((await Promise.all([send(), send()])).map((x) => x.status)).toEqual([200, 200])
      const paid = await first.status()
      expect(paid.active).toBe(true)
      expect((await send()).status).toBe(200)
      expect((await first.status()).paidThrough).toEqual(paid.paidThrough)
      const { boards, guides } = await import('../src/server/boards')
      const items = [...guides.id].slice(0, 30).map(([id, g], i) => ({
        id,
        locale: 'id',
        engine: 'guide',
        revision: g.revision,
        reason: 'Pola ' + i,
        note: "Catatan satu ' dua — 試",
      }))
      expect(items).toHaveLength(30)
      const input = { requestKey: randomUUID(), title: 'Papan', items }
      const write = (path: string, method: string, body: unknown) =>
        transaction(first.owner, (db) => boards(db, first.owner, path, method, body))
      const board = (await write('boards', 'POST', input)) as { id: string; version: number }
      expect(board).toMatchObject({ items })
      expect(await write('boards', 'POST', input)).toMatchObject({ id: board.id, items })
      const update = { version: board.version, items: [...items].reverse(), title: 'Updated' }
      expect(await write('boards/' + board.id, 'PUT', update)).toMatchObject({ items: update.items })
      await expect(write('boards/' + board.id, 'PUT', update)).rejects.toThrow('version')
      const record = await pool.query('SELECT status,doku_token FROM cycles WHERE order_id=$1', [
        orderId,
      ])
      expect(record.rows).toEqual([{ status: 'paid', doku_token: null }])
      payload.transaction.status = 'REFUNDED'
      expect((await send()).status).toBe(200)
      expect((await send()).status).toBe(200)
      const review = await pool.query(
        "SELECT count(*) AS n FROM payment_reviews WHERE order_id=$1 AND reason='provider-conflict'",
        [orderId],
      )
      expect(review.rows[0].n).toBe('1')
      vi.stubEnv('DOKU_MODE', 'live')
      expect((await first.status()).active).toBe(false)
      vi.stubEnv('DOKU_MODE', 'test')
      vi.stubEnv('GUIDE_ORDERS', 'on')
      tamper = true
      const second = await buyer()
      await expect(second.submit()).rejects.toThrow('billing')
      await second.submit()
      expect(seen).toHaveLength(2)
      expect((await second.status()).active).toBe(false)
      const retryOrder = seen[1] || ''
      await pool.query(
        "UPDATE cycles SET provider_requested_at=clock_timestamp()-interval '61 seconds' WHERE order_id=$1",
        [retryOrder],
      )
      recoveredOrder = { id: retryOrder, amount: second.amount + 1 }
      const refresh = () => billingRequest(second.owner, 'billing/refresh', { orderId: retryOrder })
      await expect(refresh()).rejects.toThrow('billing')
      expect((await second.status()).active).toBe(false)
      recoveredOrder.amount = second.amount
      await Promise.all([refresh(), refresh()])
      const recovered = await second.status()
      expect(recovered.active).toBe(true)
      await refresh()
      expect((await second.status()).paidThrough).toEqual(recovered.paidThrough)
      expect(seen).toHaveLength(2)

      // The first account visit may happen after a lost checkout response and local expiry.
      async function lostCheckout() {
        const late = await buyer()
        await expect(late.submit()).rejects.toThrow('billing')
        const lost = seen.at(-1) || ''
        await cleanup(
          `UPDATE cycles SET opened_at=now()-interval '31 minutes',
           provider_requested_at=now()-interval '31 minutes',expires_at=now()-interval '1 minute'
           WHERE owner_id=$1 AND order_id=$2`,
          [late.owner, lost],
        )
        expect(await late.status()).toMatchObject({ active: false, pendingOrder: lost, review: true })
        await expect(transaction(late.owner, (db) => quote(db, late.owner, '6'))).rejects.toThrow(
          'billing',
        )
        return { late, lost }
      }
      const { late, lost } = await lostCheckout()
      recoveredOrder = {
        id: lost,
        amount: late.amount,
        date: new Date(Date.now() - 120000).toISOString(),
      }
      await billingRequest(late.owner, 'billing/refresh', { orderId: lost })
      expect(await late.status()).toMatchObject({ active: true, pendingOrder: null, review: true })
      expect(seen).toHaveLength(3)

      const other = await lostCheckout()
      // Simulate an independently resolved finance case using only the local fixture owner.
      await cleanup(
        `UPDATE payment_reviews SET decision='no-charge',resolved_at=now()
         WHERE order_id=$1 AND reason='unknown-session' AND resolved_at IS NULL`,
        [other.lost],
      )
      expect(await other.late.status()).toMatchObject({
        active: false,
        pendingOrder: null,
        review: false,
      })
      expect(seen).toHaveLength(4)
      tamper = false
      const idle = await buyer()
      await idle.submit()
      const pending = seen.at(-1) || ''
      vi.stubEnv('GUIDE_ORDERS', 'off')
      vi.stubEnv('GUIDE_RELEASE', 'manual-live')
      await expect(sweepDoku()).rejects.toThrow('paused')
      vi.stubEnv('GUIDE_RELEASE', 'manual-test')
      expect((await sweepDoku()).checked).toBe(0)
      await cleanup(
        "UPDATE cycles SET provider_requested_at=now()-interval '61 seconds' WHERE order_id=$1",
        [pending],
      )
      recoveredOrder = { id: pending, amount: idle.amount + 1 }
      expect(await sweepDoku()).toMatchObject({ checked: 1, failed: 1 })
      expect((await sweepDoku()).checked).toBe(0)
      expect((await idle.status()).active).toBe(false)
      await cleanup('UPDATE cycles SET check_after=now() WHERE order_id=$1', [pending])
      recoveredOrder.amount = idle.amount
      const jobs = await Promise.all([sweepDoku(), sweepDoku()])
      expect(jobs.map((job) => job.checked).sort()).toEqual([0, 1])
      expect((await idle.status()).active).toBe(true)
      expect(seen).toHaveLength(5)
      vi.stubEnv('GUIDE_ORDERS', 'on')
      const stuck = await buyer()
      await stuck.submit()
      await cleanup('UPDATE cycles SET check_attempts=10,check_after=now() WHERE order_id=$1', [
        seen.at(-1),
      ])
      expect((await sweepDoku()).escalated).toBe(1)
      expect((await sweepDoku()).escalated).toBe(0)
      expect(await stuck.status()).toMatchObject({ active: false, review: true })
    } finally {
      await cleanup('DELETE FROM "user" WHERE id=ANY($1::text[])', [owners])
      await pool.end()
      vi.unstubAllGlobals()
      vi.unstubAllEnvs()
    }
  },
  30000,
)
