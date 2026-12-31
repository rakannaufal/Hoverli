export const signals = ['still', 'horizontal', 'vertical', 'split', 'cut', 'local'] as const
export type Signal = (typeof signals)[number]
export type Segment = { from: number; to: number; signal: Signal; patterns: string[] }
export const motionStep = 250
export const maxDuration = 15000

// Short changes at a boundary often reflect video compression. Fold isolated noise
// between equal observations, while preserving pauses and hard scene changes.
export function segments(duration: number, raw: Signal[]) {
  const cues: Record<Signal, string[]> = {
    still: [],
    horizontal: ['E11', 'D23', 'B06'],
    vertical: ['A05', 'A01', 'A02'],
    split: ['A01', 'G72', 'A24'],
    cut: ['B02', 'B03'],
    local: ['B86', 'C52', 'C51'],
  }
  const result: Segment[] = []
  raw.forEach((value, index) => {
    const prev = raw[index - 1]
    const signal = value === 'local' && prev && prev !== 'cut' && prev === raw[index + 1] ? prev : value
    const from = index * motionStep
    const to = Math.min(duration, from + motionStep)
    const last = result.at(-1)
    if (last?.signal === signal) last.to = to
    else result.push({ from, to, signal, patterns: cues[signal] })
  })
  return result.filter((part) => part.signal !== 'still')
}
