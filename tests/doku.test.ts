import { it, expect, vi } from 'vitest'
import { createHmac, randomBytes, randomUUID } from 'node:crypto'
import { settings } from './auth-fixtures'

it('checks signed DOKU status by invoice with no GET digest and rejects unexpected redirects', async () => {
  const merchant = 'MCH-0000-12345678'
  const secret = randomBytes(24).toString('hex')
  for (const [k, v] of Object.entries({
    ...settings,
    GUIDE_ORDERS: 'on',
    DOKU_CLIENT_ID: merchant,
    DOKU_MODE: 'test',
    DOKU_SECRET_KEY: secret,
  }))
    vi.stubEnv(k, v)
  try {
    const { invoice, dokuSession } = await import('../src/server/doku')
    const order_id = randomUUID()
    const ref = invoice(order_id)
    expect(ref).toMatch(/^HV[0-9A-Z]{25}$/)
    const order = {
      order_id,
      owner_id: randomUUID(),
      amount: 69000,
      months: 1,
      expires_at: new Date(Date.now() + 600000),
      language: 'id' as const,
      provider_session_id: ref,
      doku_token: randomBytes(20).toString('hex'),
      request_hash: randomBytes(32).toString('hex'),
      provider_requested_at: new Date(Date.now() - 61000),
    }
    let channel: string | undefined = 'VIRTUAL_ACCOUNT_BANK_MANDIRI'
    let status = 'FAILED',
      amount = order.amount,
      invalid = false,
      includeDate = true
    const fake = vi.fn(async (input: string, init: RequestInit) => {
      const req = new Request(input, init)
      const path = '/orders/v1/status/' + ref
      expect(input).toBe('https://api-sandbox.doku.com' + path)
      expect(req.method).toBe('GET')
      expect(req.redirect).toBe('error')
      const rid = req.headers.get('request-id') || ''
      const time = req.headers.get('request-timestamp') || ''
      const sig = (direction: string) =>
        'HMACSHA256=' +
        createHmac('sha256', secret)
          .update(
            'Client-Id:' +
              merchant +
              '\nRequest-Id:' +
              rid +
              '\n' +
              direction +
              '-Timestamp:' +
              time +
              '\nRequest-Target:' +
              path,
          )
          .digest('base64')
      expect(req.headers.get('signature')).toBe(sig('Request'))
      return Response.json(
        {
          order: { amount, invoice_number: ref },
          channel: channel === undefined ? undefined : { id: channel },
          transaction: {
            ...(includeDate ? { date: new Date().toISOString() } : {}),
            status,
            original_request_id: order_id,
          },
        },
        {
          headers: {
            'Client-Id': merchant,
            'Request-Id': rid,
            'Response-Timestamp': time,
            Signature: invalid ? 'bad' : sig('Response'),
          },
        },
      )
    })
    vi.stubGlobal('fetch', fake)
    expect(await dokuSession({ ...order, provider_requested_at: new Date() }, 'get')).toMatchObject({
      status: 'ACTIVE',
      payment_link_url: 'https://staging.doku.com/checkout-link-v2/' + order.doku_token,
    })
    const elapsed = { ...order, expires_at: new Date(Date.now() - 1) }
    const waiting = { status: 'ACTIVE', payment_link_url: null }
    expect(
      await dokuSession({ ...elapsed, provider_requested_at: new Date(Date.now() - 30000) }, 'get'),
    ).toMatchObject(waiting)
    expect(fake).not.toHaveBeenCalled()
    for (const attempt of ['FAILED', 'PENDING', 'TIMEOUT', 'REDIRECT']) {
      status = attempt
      expect((await dokuSession(order, 'get')).status).toBe('ACTIVE')
      expect(await dokuSession(elapsed, 'get')).toMatchObject(waiting)
    }
    status = 'PENDING'
    includeDate = false
    expect((await dokuSession(order, 'get')).status).toBe('ACTIVE')
    status = 'SUCCESS'
    await expect(dokuSession(order, 'get')).rejects.toThrow('billing')
    includeDate = true
    for (channel of ['VIRTUAL_ACCOUNT_BCA', '', undefined]) {
      await expect(dokuSession(order, 'get')).rejects.toThrow('billing')
    }
    channel = 'VIRTUAL_ACCOUNT_BANK_MANDIRI'
    expect((await dokuSession(order, 'get')).status).toBe('COMPLETED')
    expect((await dokuSession(elapsed, 'get')).status).toBe('COMPLETED')
    invalid = true
    await expect(dokuSession(order, 'get')).rejects.toThrow('billing')
    invalid = false
    amount++
    await expect(dokuSession(order, 'get')).rejects.toThrow('billing')
    amount--
    status = 'EXPIRED'
    expect((await dokuSession({ ...order, expires_at: new Date(0) }, 'get')).status).toBe('EXPIRED')
    status = 'CANCELLED'
    expect((await dokuSession(order, 'get')).status).toBe('CANCELED')
    vi.stubEnv('XENDIT_MODE', 'test')
    await expect(dokuSession(order, 'get')).rejects.toThrow('paused')
  } finally {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
})
