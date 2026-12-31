const day = 86400000
export function daysAfter(start: Date, days: number) {
  return new Date(start.getTime() + day * days)
}
// Anchor all monthly boundaries to the original Jakarta date, including after February.
export function boundary(start: Date, months: number) {
  const offset = 7 * 3600000
  const local = new Date(start.getTime() + offset)
  const date = local.getUTCDate()
  local.setUTCDate(1)
  local.setUTCMonth(local.getUTCMonth() + months)
  const last = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + 1, 0)).getUTCDate()
  local.setUTCDate(Math.min(date, last))
  return new Date(local.getTime() - offset)
}
export function simulatedTime(offset: number, now = new Date()) {
  return daysAfter(now, offset)
}
export function creditPeriod(now: Date, anchor?: Date, through?: Date) {
  if (!anchor || !through || now >= through) {
    const local = new Date(+now + 7 * 3600000)
    const start = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1, -7))
    return { tier: 'free' as const, start, end: boundary(start, 1) }
  }
  let n = Math.max(
    0,
    (now.getUTCFullYear() - anchor.getUTCFullYear()) * 12 + now.getUTCMonth() - anchor.getUTCMonth(),
  )
  while (n > 0 && boundary(anchor, n) > now) n--
  while (boundary(anchor, n + 1) <= now) n++
  return {
    tier: 'pro' as const,
    start: boundary(anchor, n),
    end: new Date(Math.min(+through, +boundary(anchor, n + 1))),
  }
}
