import type { Signal } from './motion-review'
import type { appearance } from './visual'

// Context is supplied by the viewer, never inferred from a single frame.
// Only suggest patterns that fit both the observation and the stated context.
type Observation = Signal | ReturnType<typeof appearance>
const contexts: Record<string, Partial<Record<Observation, string[]>>> = {
  scroll: {
    horizontal: ['A29'],
    vertical: ['A05', 'A10', 'A02'],
    split: ['A01', 'G72', 'A24'],
    local: ['A09', 'A03'],
  },
  photo: {
    horizontal: ['E11', 'E01'],
    split: ['E01', 'A01'],
    cut: ['I07', 'E02', 'B03'],
    local: ['E02', 'I07'],
    contrast: ['E09', 'N06'],
    blend: ['E09', 'N08'],
    aligned: ['G04', 'G36'],
    uneven: ['G03', 'G04'],
  },
  type: { horizontal: ['D23'], vertical: ['D13'], local: ['D15', 'D14', 'D13'] },
  press: {
    local: ['C51', 'B86', 'B01'],
    vertical: ['I01', 'B06'],
    cut: ['I02', 'B02'],
    soft: ['N03', 'N07'],
    contrast: ['N06', 'N02'],
  },
  pointer: { local: ['C52', 'O02', 'P02'], horizontal: ['P02'], vertical: ['P02'] },
  loading: {
    placeholder: ['C02', 'C26'],
    aligned: ['C02'],
    local: ['C11', 'C29', 'C26'],
    horizontal: ['C26', 'C12'],
  },
  layout: {
    aligned: ['G36', 'G06', 'G01'],
    uneven: ['G03', 'G04'],
    blur: ['N51', 'N01'],
    blend: ['N08', 'N01'],
    soft: ['N03', 'N07'],
  },
}

export function referenceCandidates(signal: Observation, defaults: string[], context: string) {
  if (['plain', 'unknown', 'still'].includes(signal)) return []
  return context ? contexts[context]?.[signal] ?? [] : defaults
}
