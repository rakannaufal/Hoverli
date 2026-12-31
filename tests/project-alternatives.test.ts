import { it, expect } from 'vitest'
import { hasAlternative, recordAlternatives } from '../scripts/project-alternatives.mjs'

const key = 'demo/js/first/second'
function sample() {
  const batch = { [key]: { both: true, devices: ['mobile', 'keyboard'] } }
  const entries = new Map()
  const results = ['id', 'en'].flatMap((locale) => {
    const revision = locale === 'id' ? 'first' : 'second'
    const engine = 'js',
      trigger = 'drag'
    entries.set(locale + '-demo', { detail: { trigger, implementations: [{ engine, revision }] } })
    return ['keyboard', 'touch'].map((mode) => ({
      id: 'demo',
      engine,
      trigger,
      locale,
      revision,
      mode,
      outcome: 'Selected four cells',
    }))
  })
  return { batch, entries, results }
}
it('requires current keyboard and touch outcomes for both languages and the same trigger', () => {
  const { batch, entries, results } = sample()
  expect(hasAlternative(batch[key], 'drag')).toBe(false)
  recordAlternatives(batch, entries, results)
  expect(hasAlternative(batch[key], 'drag')).toBe(true)
  expect(hasAlternative(batch[key], 'hover')).toBe(false)
  expect(hasAlternative({ ...batch[key], both: false }, 'drag')).toBe(false)
  expect(hasAlternative({ ...batch[key], devices: ['keyboard'] }, 'drag')).toBe(false)
})
it('rejects stale, mismatched, missing, empty or repeated outcomes', () => {
  const { batch, entries, results } = sample()
  const [first, ...rest] = results
  for (const invalid of [
    [],
    rest,
    [...results, first],
    ...[
      { revision: 'old' },
      { engine: 'css' },
      { trigger: 'hover' },
      { mode: 'pointer' },
      { outcome: ' ' },
    ].map((change) => [{ ...first, ...change }, ...rest]),
  ])
    expect(() => recordAlternatives(batch, entries, invalid)).toThrow()
  expect(hasAlternative(batch[key], 'drag')).toBe(false)
})
