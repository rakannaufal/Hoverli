import { randomBytes } from 'node:crypto'
import { z } from 'astro/zod'
import {
  publicItems,
  type BoardItem,
  type Board,
  type Presentation,
  type Share,
  type PublicItem,
} from '../lib/pro'
import { digest, ensure, type DB, transaction } from './core'
import { services } from './local.mjs'
import { membership } from './billing'
import entries from '../../.generated/examples.json'
import { engines } from '../lib/shared'

const catalog = new Map(entries.map((entry) => [entry.id, entry.detail]))
export function card(item: PublicItem) {
  const detail = catalog.get(item.locale + '-' + item.id)
  const impl = detail?.implementations.find((impl) => impl.engine === item.engine)
  return detail && impl
    ? {
        name: detail.name,
        title: detail.title,
        engine: impl.label,
        revision: impl.revision,
        poster: '/library/' + item.locale + '/' + item.id + '/' + impl.revision + '/poster.webp',
      }
    : null
}
const title = z.string().trim().min(1).max(90)
const boardItem = z.strictObject({
  id: z.string().regex(/^[a-t]\d{2,3}[a-z]$/),
  engine: z.enum(Object.keys(engines)),
  revision: z.string().regex(/^[0-9a-f]{12}$/),
  locale: z.enum(['id', 'en']),
  reason: z.string().trim().max(500),
  note: z.string().trim().max(1500),
})
const input = z.strictObject({ title, items: z.array(boardItem).max(30) })
const version = z.number().int().positive()
const existing = z.strictObject({ version })
const shareInput = existing.extend({ positions: z.array(z.int().min(0).max(29)).min(1).max(30) })
const unique = (item: BoardItem) => item.id + '/' + item.engine

async function getBoard(db: DB, owner: string, id: string): Promise<Board> {
  const board = (
    await db.query<{ id: string; title: string; version: number }>(
      'SELECT id,title,version FROM boards WHERE id=$1 AND owner_id=$2',
      [id, owner],
    )
  ).rows[0]
  ensure(board, 404, 'missing')
  const items = (
    await db.query<BoardItem>(
      'SELECT example_id AS id,engine,revision,locale,note,reason FROM board_items WHERE board_id=$1 ORDER BY position',
      [id],
    )
  ).rows
  const shares = (
    await db.query<Share>(
      `SELECT id,expires_at AS expires,jsonb_array_length(snapshot->'items') AS count
    FROM shares WHERE board_id=$1 AND revoked_at IS NULL AND expires_at>now() ORDER BY created_at DESC`,
      [id],
    )
  ).rows
  return { ...board, items, shares }
}
async function putItems(db: DB, id: string, items: BoardItem[], previous: BoardItem[] = []) {
  ensure(new Set(items.map(unique)).size === items.length, 409, 'duplicate')
  for (const item of items) {
    const old = previous.find(
      (p) => unique(p) === unique(item) && p.locale === item.locale && p.revision === item.revision,
    )
    ensure(old || card(item)?.revision === item.revision, 409, 'revision')
  }
  await db.query('DELETE FROM board_items WHERE board_id=$1', [id])
  for (const [i, item] of items.entries())
    await db.query(
      `INSERT INTO board_items(board_id,position,example_id,engine,revision,locale,note,reason)
 VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [id, i, item.id, item.engine, item.revision, item.locale, item.note, item.reason],
    )
}
async function create(db: DB, owner: string, name: string, items: BoardItem[], copy = false) {
  const count = (
    await db.query<{ n: number }>('SELECT count(*)::integer AS n FROM boards WHERE owner_id=$1', [owner])
  ).rows[0]?.n
  ensure(count !== undefined && count < 24, 409, 'limit')
  const id = (
    await db.query<{ id: string }>('INSERT INTO boards(owner_id,title) VALUES($1,$2) RETURNING id', [
      owner,
      name,
    ])
  ).rows[0]?.id
  ensure(id, 409, 'conflict')
  await putItems(db, id, items, copy ? items : [])
  return getBoard(db, owner, id)
}
export async function boards(db: DB, owner: string, path: string, method: string, data: unknown) {
  const [resource, id, action, sid, ...rest] = path.split('/')
  const sub = await membership(db, owner)
  const download = resource === 'downloads'
  ensure(
    (resource === 'boards' || download) &&
      !rest.length &&
      (!sid || action === 'shares') &&
      (!download || (!!id && !action && method === 'GET')),
    404,
    'missing',
  )
  ensure(sub.readable, 403, 'pro')
  if (!id) {
    if (method === 'GET')
      return (
        await db.query(
          `SELECT b.id,b.title,b.version,count(i.example_id)::integer AS count FROM boards b
     LEFT JOIN board_items i ON b.id=i.board_id WHERE b.owner_id=$1 GROUP BY b.id ORDER BY b.updated_at DESC LIMIT 24`,
          [owner],
        )
      ).rows
    ensure(method === 'POST' && sub.active, 403, 'pro')
    const { title, items } = input.parse(data)
    return create(db, owner, title, items)
  }
  z.uuid().parse(id)
  const board = await getBoard(db, owner, id)
  if (!action && method === 'GET')
    return download ? { format: 'uiux-guide-v1', title: board.title, items: board.items } : board
  if (action === 'shares' && method === 'DELETE' && sid) {
    const deleted = await db.query(
      'UPDATE shares SET revoked_at=now() WHERE id=$1 AND board_id=$2 AND revoked_at IS NULL',
      [z.uuid().parse(sid), id],
    )
    ensure(deleted.rowCount, 404, 'missing')
    return { ok: true }
  }
  if (method === 'DELETE' && !action) {
    ensure(existing.parse(data).version === board.version, 409, 'version')
    await db.query('DELETE FROM boards WHERE owner_id=$1 AND id=$2', [owner, id])
    return { ok: true }
  }
  ensure(sub.active, 403, 'pro')
  if (method === 'POST' && action === 'duplicate') {
    const value = existing.extend({ title }).parse(data)
    ensure(value.version === board.version, 409, 'version')
    return create(db, owner, value.title, board.items, true)
  }
  if (method === 'PUT' && !action) {
    const value = input.extend({ version }).parse(data)
    ensure(value.version === board.version, 409, 'version')
    await db.query(
      'UPDATE boards SET title=$3,version=version+1,updated_at=now() WHERE id=$1 AND owner_id=$2',
      [id, owner, value.title],
    )
    await putItems(db, id, value.items, board.items)
    return getBoard(db, owner, id)
  }
  if (method === 'POST' && action === 'shares' && !sid) {
    const { version, positions } = shareInput.parse(data)
    ensure(version === board.version, 409, 'version')
    ensure(board.shares.length < 5, 409, 'limit')
    const items = board.items.filter((_, i) => positions.includes(i))
    ensure(items.length === positions.length)
    ensure(
      items.every((i) => card(i)?.revision === i.revision),
      409,
      'revision',
    )
    const token = randomBytes(32).toString('base64url')
    const snapshot = publicItems({ title: board.title, items })
    const { rows } = await db.query(
      `INSERT INTO shares(board_id,subscription_id,token_hash,snapshot,expires_at)
   VALUES ($1,$2,$3,$4,now()+interval '14 days') RETURNING id,expires_at AS expires`,
      [id, sub.id, digest(token), snapshot],
    )
    return { ...rows[0], token }
  }
  ensure(false, 404, 'missing')
}
export async function presentation(token: string): Promise<Presentation | null> {
  if (!/^[a-zA-Z0-9_-]{43}$/.test(token)) return null
  const hash = digest(token)
  const owner = (
    await services().pool.query<{ owner_id: string }>(
      `SELECT b.owner_id FROM shares s JOIN boards b ON b.id=s.board_id
 WHERE token_hash=$1 AND revoked_at IS NULL AND expires_at>now()`,
      [hash],
    )
  ).rows[0]?.owner_id
  if (!owner) return null
  return transaction(owner, async (db) => {
    const m = await membership(db, owner)
    if (!m.active) return null
    const result = (
      await db.query<{ snapshot: Presentation }>(
        `SELECT s.snapshot FROM shares s JOIN boards b ON s.board_id=b.id
    WHERE b.owner_id=$1 AND s.token_hash=$2 AND s.subscription_id=$3 AND s.revoked_at IS NULL AND s.expires_at>now()`,
        [owner, hash, m.id],
      )
    ).rows[0]
    return result ? publicItems(result.snapshot) : null
  })
}
