// A 30-item board may contain 60,090 UTF-16 units. Even a JSON escape is at most six bytes.
export const BOARD_BYTES = 384 * 1024
export function boardRequest(path: string, method: string) {
  return (
    method === 'POST' &&
    (path === 'boards' || /^boards\/[a-f0-9-]{36}\/(?:duplicate|shares)$/.test(path))
  )
}
export function boardAttempts() {
  // No notes, access tokens or payloads in persistent browser storage.
  const pending = new Map<string, { body: string; key: string }>()
  return {
    create(owner: string, path: string, body: string) {
      const scope = owner + ':' + path
      const entry = pending.get(scope)
      if (entry?.body === body) return entry.key
      const key = crypto.randomUUID()
      if (pending.size >= 32) {
        const first = pending.keys().next().value
        if (first) pending.delete(first)
      }
      pending.set(scope, { body, key })
      return key
    },
    finish(owner: string, path: string, key: string) {
      const scope = owner + ':' + path
      if (pending.get(scope)?.key === key) pending.delete(scope)
    },
    clear() {
      pending.clear()
    },
  }
}
