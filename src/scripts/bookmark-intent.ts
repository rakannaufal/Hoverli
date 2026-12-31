import { engines, type Tab } from '../lib/shared'
import { safeID } from './dom'

// Only an explicit click in this tab can authorize a post-login bookmark.
const key = 'hoverli:pending-bookmark'
type Pending = {
  token: string
  id: string
  tab: Tab
  engine: string
  expires: number
}

export function requestBookmark(id: string, tab: Tab, engine: string) {
  const token = crypto.randomUUID()
  const intent: Pending = {
    token,
    id,
    tab,
    engine,
    expires: Date.now() + 15 * 60_000,
  }
  sessionStorage.setItem(key, JSON.stringify(intent))
  return token
}

export function pendingBookmark(token: string, consume = false): Pending | undefined {
  try {
    const pending = JSON.parse(sessionStorage.getItem(key) || 'null') as Pending | null
    if (!pending || pending.token !== token || !/^[a-f0-9-]{36}$/.test(token)) return
    if (consume || pending.expires <= Date.now()) sessionStorage.removeItem(key)
    if (
      Number.isFinite(pending.expires) &&
      pending.expires > Date.now() &&
      typeof pending.id === 'string' &&
      safeID(pending.id) &&
      ['preview', 'code', 'usage'].includes(pending.tab) &&
      (!pending.engine || Object.hasOwn(engines, pending.engine))
    )
      return pending
  } catch {
    // Storage may have been cleared or disabled during sign-in.
  }
}
