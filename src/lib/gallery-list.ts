import { PAGE_SIZE } from './shared'
import { patternKey } from './pattern-key.mjs'
export { patternKey }

type Group = { key: string; start: number; count: number }
export type Listing<T> = { items: T[]; groups: Group[] }

// Group before pagination. Preserve the order of the best match in each group for searches.
export function organize<T>(rows: T[], keyOf: (row: T) => string, categoryOrder = false): Listing<T> {
  const buckets = new Map<string, T[]>()
  for (const row of rows) {
    const key = keyOf(row)
    const bucket = buckets.get(key)
    if (bucket) bucket.push(row)
    else buckets.set(key, [row])
  }
  const keys = [...buckets.keys()]
  if (categoryOrder) keys.sort()
  const items: T[] = []
  const groups: Group[] = []
  for (const key of keys) {
    const entries = buckets.get(key)
    if (!entries) continue
    groups.push({ key, start: items.length, count: entries.length })
    items.push(...entries)
  }
  return { items, groups }
}

export function sections<T>({ items, groups }: Listing<T>, page: number) {
  const offset = (page - 1) * PAGE_SIZE
  const end = offset + PAGE_SIZE
  return groups.flatMap(({ key, start, count }) => {
    const a = Math.max(offset, start)
    const b = Math.min(end, start + count)
    if (a >= b) return []
    const first = a - start + 1
    const last = b - start
    const range = first === last ? String(first) : first + '–' + last
    return [
      {
        key,
        items: items.slice(a, b),
        count: b - a === count ? String(count) : range + ' / ' + count,
      },
    ]
  })
}
