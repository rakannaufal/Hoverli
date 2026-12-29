import type { Locale } from './shared'
export const plans = [
  { offer: 'pro-1m-v4', months: 1, amount: 19000 },
  { offer: 'pro-6m-v4', months: 6, amount: 102000 },
  { offer: 'pro-12m-v4', months: 12, amount: 192000 },
] as const
export type Plan = (typeof plans)[number]
export type Months = Plan['months']
export const priceVersion = 4
export const termsVersion = 'sandbox-v2'
export type Renewal = 'manual' | 'automatic'
export type Method = 'single' | 'recurring' | 'flex'
export const methods: Record<Method, Renewal[]> = {
  single: ['manual'],
  recurring: ['automatic'],
  flex: ['manual', 'automatic'],
}
export const duration = (months: Months, lang: Locale) =>
  lang === 'id'
    ? months === 12
      ? '1 tahun'
      : months + ' bulan'
    : months === 12
      ? '1 year'
      : months === 1
        ? '1 month'
        : '6 months'
export const cadence = (months: Months, lang: Locale) =>
  lang === 'id'
    ? months === 12
      ? 'setiap tahun'
      : months === 1
        ? 'setiap bulan'
        : 'setiap 6 bulan'
    : months === 12
      ? 'each year'
      : months === 1
        ? 'each month'
        : 'every 6 months'
export const methodLabel = (method: Method, lang: Locale) =>
  (
    ({
      single: ['Sekali bayar', 'One-time payment'],
      recurring: ['Debit berkala', 'Recurring debit'],
      flex: ['Metode fleksibel', 'Flexible payment'],
    }) as const
  )[method][lang === 'id' ? 0 : 1]
export type Quote = Omit<Plan, 'amount'> & {
  amount: number
  discount?: number
  voucher?: string
  provider: string
  version: number
  terms: string
  fee: number
  tax: number
  currency: 'IDR'
  validUntil: number
  token: string
  startsAt: string
  endsAt: string
  methods: Partial<Record<Method, Renewal[]>>
  extending: boolean
}
export type Payment = {
  discount?: number
  provider: string
  id: string
  subscriptionId: string
  status: 'pending' | 'paid' | 'failed' | 'retrying' | 'cancelled' | 'expired' | 'review'
  months: Months
  amount: number
  renewal: Renewal
  method: Method
  number: number
  created: string
  paidAt: string | null
  expires: string | null
  start: string
  end: string
}
export type AuthStatus = {
  recognitionPaused?: boolean
  googleOnly?: boolean
  localPreview?: boolean
  mode: 'local' | 'disabled' | 'production'
  payments?: 'test' | 'live' | 'off'
  terms?: string
  signedIn: boolean
  email?: string
  google?: boolean
  owner?: string
}
export interface Destination {
  identify?: 'image' | 'video'
  bookmark?: string
  months?: Months
  order?: string
  add?: string
  impl?: string
  section?: 'subscription' | 'methods'
}
export type SubscriptionState =
  'free' | 'pending' | 'paid' | 'retrying' | 'expired' | 'failed' | 'cancelled'
export interface Membership {
  id: string | null
  state: SubscriptionState
  active: boolean
  readable: boolean
  autoRenew: boolean
  paidThrough: string | null
  graceUntil: string | null
  readUntil: string | null
  currentTime: string
  cycle: number
  amount: number
  next: string | null
  months: Months
  renewal: Renewal | null
  canExtend: boolean
  discounted?: boolean
  pendingOrder: string | null
  lastOrder: string | null
  review: boolean
}
export type BoardItem = {
  id: string
  engine: string
  revision: string
  locale: Locale
  reason: string
  note: string
}
export type PublicItem = Omit<BoardItem, 'note'>
export type Presentation = { title: string; items: PublicItem[] }
export type Share = { id: string; expires: string; count: number }
export type Board = {
  id: string
  version: number
  title: string
  items: BoardItem[]
  shares: Share[]
}
export type CardData = {
  name: string
  title: string
  revision: string
  engine: string
  poster: string
}
export function money(n: number, lang: Locale) {
  // Keep the currency attached to the amount across server and browser locale data.
  const currency = lang === 'id' ? 'Rp' : 'IDR'
  const amount = new Intl.NumberFormat(lang === 'id' ? 'id-ID' : 'en-US', {
    maximumFractionDigits: 0,
  }).format(Math.abs(n))
  return (n < 0 ? '-' : '') + currency + '\u00a0' + amount
}
export function date(value: string | null, lang: Locale) {
  return value
    ? new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
      }).format(new Date(value))
    : lang === 'id'
      ? 'Belum ada'
      : 'None yet'
}
export function moment(value: string | null, lang: Locale) {
  if (!value) return date(null, lang)
  return (
    date(value, lang) +
    ' · ' +
    new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
      hourCycle: 'h23',
    }).format(new Date(value)) +
    ' WIB'
  )
}
export function publicItems(board: Presentation): Presentation {
  return {
    title: board.title,
    items: board.items.map(({ id, locale, revision, engine, reason }) => ({
      id,
      locale,
      revision,
      engine,
      reason,
    })),
  }
}
