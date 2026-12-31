import { proEnabled } from '../lib/features.mjs'
import { z } from 'astro/zod'
import { ensure, type DB } from './core'

const action = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('erase-boards'), confirmed: z.literal(true) }),
  z.strictObject({ action: z.literal('cancel'), id: z.uuid() }),
  z.strictObject({ action: z.literal('export') }),
])

// A data access request is independent of the customer's paid entitlement.
export async function privacy(db: DB, owner: string, input: unknown) {
  const request = input === undefined ? null : action.parse(input)
  if (request?.action === 'export') {
    const boards = (
      await db.query(
        `SELECT b.title,b.id,b.updated_at,coalesce(json_agg(
       json_build_object('id',i.example_id,'engine',i.engine,'revision',i.revision,
       'locale',i.locale,'note',i.note,'reason',i.reason) ORDER BY i.position)
       FILTER(WHERE i.board_id IS NOT NULL),'[]') AS items
       FROM boards b LEFT JOIN board_items i ON i.board_id=b.id
       WHERE b.owner_id=$1 GROUP BY b.id ORDER BY b.updated_at DESC`,
        [owner],
      )
    ).rows
    return { version: 1, boards }
  }
  if (request?.action === 'erase-boards') {
    await db.query('INSERT INTO privacy_requests(owner_id) VALUES($1) ON CONFLICT DO NOTHING', [owner])
    await db.query('UPDATE shares SET revoked_at=now() WHERE owner_id=$1 AND revoked_at IS NULL', [
      owner,
    ])
  }
  if (request?.action === 'cancel') {
    const result = await db.query(
      'UPDATE privacy_requests SET cancelled_at=now() WHERE id=$1 AND owner_id=$2 AND due_at>clock_timestamp() AND completed_at IS NULL AND cancelled_at IS NULL',
      [request.id, owner],
    )
    ensure(result.rowCount, 409, 'changed')
  }
  const pending = await db.query(
    'SELECT id,due_at AS "dueAt" FROM privacy_requests WHERE owner_id=$1 AND completed_at IS NULL AND cancelled_at IS NULL',
    [owner],
  )
  if (!proEnabled) {
    const retained = await db.query('SELECT 1 FROM boards WHERE owner_id=$1 LIMIT 1', [owner])
    return { pending: pending.rows[0] || null, retained: !!retained.rowCount }
  }
  return { pending: pending.rows[0] || null }
}
