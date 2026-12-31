import { bookmarkKey, getSaved, routes, type Tab } from '../lib/shared'
import type { AuthStatus } from '../lib/pro'
import { pendingBookmark, requestBookmark } from './bookmark-intent'
import { lang } from './dom'
import { api, withIntent } from './service'

export { onSessionChange } from './service'

export async function verifiedBookmarks() {
  const user = await api<AuthStatus>('auth/status?flow=bookmarks')
  if (!user.signedIn || !user.owner) return
  const key = bookmarkKey(user.owner)
  // Never assign anonymous bookmarks on a shared device to the next person to sign in.
  const { redirects } = await import('../lib/demo-ids')
  function read() {
    return getSaved(key, redirects)
  }
  async function set(id: string, selected: boolean) {
    function write() {
      const latest = read()
      if (latest.includes(id) === selected) return latest
      const next = selected ? [id, ...latest] : latest.filter((item) => item !== id)
      localStorage.setItem(key, JSON.stringify(next))
      return next
    }
    return navigator.locks ? navigator.locks.request(key, write) : write()
  }
  return { key, read, set }
}

export function loginForBookmark(id: string, tab: Tab, engine: string) {
  const bookmark = requestBookmark(id, tab, engine)
  location.assign(withIntent(routes(lang).login, { bookmark }))
}

export function consumeBookmark(token: string, id: string) {
  return pendingBookmark(token, true)?.id === id
}
