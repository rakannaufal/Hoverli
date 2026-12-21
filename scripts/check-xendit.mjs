import { z } from 'astro/zod'
import pg from 'pg'
import { databaseOptions } from '../src/server/local.mjs'

export function verifySettlement(input, order, business) {
  const result = z
    .object({
      has_more: z.literal(false),
      data: z
        .array(
          z.object({
            id: z.string().regex(/^txn_[\w-]{8,100}$/),
            product_id: z.literal(order.payment_id),
            reference_id: z.literal(order.order_id),
            business_id: z.literal(business),
            type: z.literal('PAYMENT'),
            status: z.literal('SUCCESS'),
            settlement_status: z.literal('SETTLED'),
            cashflow: z.literal('MONEY_IN'),
            currency: z.literal('IDR'),
            amount: z.literal(order.amount),
          }),
        )
        .length(1),
    })
    .safeParse(input)
  if (!result.success) throw Error('settlement')
  return result.data.data[0].id
}

async function check() {
  const { XENDIT_REPORT_KEY: key, XENDIT_MODE: mode, XENDIT_BUSINESS_ID: business } = process.env
  if (
    process.env.GUIDE_SANDBOX !== '0' ||
    process.env.DATABASE_URL ||
    process.env.DATABASE_MIGRATION_URL ||
    process.env.XENDIT_SECRET_KEY ||
    !['test', 'live'].includes(mode) ||
    !/^[a-f0-9]{24}$/.test(business || '') ||
    !key?.startsWith(mode === 'test' ? 'xnd_development_' : 'xnd_production_')
  )
    throw Error('config')
  const id = z.uuid().parse(process.argv[2])
  const options = databaseOptions(process.env.GUIDE_REPORT_DATABASE_URL || '')
  if (!options.ssl) throw Error('TLS required')
  const pool = new pg.Pool({
    ...options,
    max: 1,
    connectionTimeoutMillis: 3000,
    statement_timeout: 5000,
    options: '-c default_transaction_read_only=on',
  })
  const order = await pool
    .query(
      `SELECT c.order_id,c.payment_id,s.amount,c.settlement_id FROM cycles c
      JOIN subscriptions s ON s.id=c.subscription_id WHERE c.order_id=$1 AND c.status='paid'
      AND c.payment_id IS NOT NULL AND s.provider=$2`,
      [id, 'xendit-' + mode],
    )
    .then((r) => r.rows[0])
    .finally(() => pool.end())
  if (!order) throw Error('missing')
  const url = new URL('https://api.xendit.co/transactions')
  url.search = new URLSearchParams({ product_id: order.payment_id, types: 'PAYMENT', limit: '2' })
  const response = await fetch(url, {
    signal: AbortSignal.timeout(6000),
    redirect: 'error',
    headers: { Authorization: 'Basic ' + Buffer.from(key + ':').toString('base64') },
  })
  if (!response.ok || !response.body) throw Error('offline')
  let size = 0
  const chunks = []
  for await (const bytes of response.body) {
    size += bytes.length
    if (size > 65536) throw Error('size')
    chunks.push(bytes)
  }
  const transactionId = verifySettlement(
    JSON.parse(Buffer.concat(chunks).toString('utf8')),
    order,
    business,
  )
  if (order.settlement_id && order.settlement_id !== transactionId) throw Error('mismatch')
  console.log(JSON.stringify({ mode, transactionId, recorded: !!order.settlement_id }))
}

if (import.meta.main)
  await check().catch(() => {
    console.error(
      'Penyelesaian belum terverifikasi. Periksa konfigurasi, pesanan, dan laporan resmi Xendit.',
    )
    process.exitCode = 1
  })
