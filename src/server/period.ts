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
