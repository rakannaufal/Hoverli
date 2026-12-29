import type { Segment } from './motion-review'

export const allowances = {
  free: { image: 20, video: 2 },
  pro: { image: 100, video: 20 },
} as const
export type MediaKind = keyof typeof allowances.free
export type Tier = keyof typeof allowances
export type Balance = {
  tier: Tier
  remaining: Record<MediaKind, number>
  resetAt: string
}
export type CreditHistory = Balance & {
  history: {
    id: string
    kind: MediaKind
    tier: Tier
    date: string
    reversed: string | null
    report: string | null
  }[]
}
export type Receipt = Balance & {
  result: { patterns: string[]; scenes: Segment[] }
  charged: boolean
  replay: boolean
  reversed: boolean
}
export const observations = [
  'aligned',
  'uneven',
  'placeholder',
  'contrast',
  'soft',
  'blend',
  'blur',
  'unknown',
  'plain',
] as const
export const imagePatterns: Record<(typeof observations)[number], string[]> = {
  aligned: ['G36', 'G03', 'G04'],
  uneven: ['G03', 'G36', 'G04'],
  placeholder: ['C02', 'G36', 'C26'],
  contrast: ['N06', 'N03', 'E09'],
  soft: ['N03', 'N51', 'N07'],
  blend: ['N08', 'N01'],
  blur: ['N01', 'N51', 'N08'],
  unknown: [],
  plain: [],
}
