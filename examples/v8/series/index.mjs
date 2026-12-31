import assert from 'node:assert/strict'
import { pilots } from '../index.mjs'
import { families } from './core.mjs'
import { scroll } from './scroll.mjs'
import { type } from './type.mjs'
import { loading, entrances } from './loading.mjs'
import { navigation, panels } from './navigation.mjs'
import { backgrounds } from './fields.mjs'
import { heroes } from './heroes.mjs'
import { images, signal } from './images.mjs'
import { tools, accessible } from './controls.mjs'
import { charts } from './charts.mjs'
import { media } from './media.mjs'

export { families }
const sections =
  'R1.03 R1.02 R1.03 R1.05 R2.03 R2.02 R2.04 R2.01 R3.05 R4.02 R4.01 R4.03 R5.05 R5.03 R5.02 R5.06 R5.06 R6.02 R6.05 R6.03 R6.05 R6.04 R7.02 R7.04 R8.03 R8.05 R9.03 R9.06 R9.04 X1.01 X1.05 X2.01 X2.04 X3.02 X3.03 X4.01 X4.03 X5.01 X5.04 X5.05'.split(
    ' ',
  )
export const seriesItems = [
  ...scroll,
  ...type,
  ...loading,
  ...navigation,
  ...backgrounds,
  ...heroes,
  ...images,
  ...signal,
  ...entrances,
  ...tools,
  ...panels,
  ...charts,
  ...media,
  ...accessible,
]
export const drafts = [
  ...pilots.map((p) => {
    const section = sections[Number(p.pilot.slice(1)) - 1]
    return { ...p, section, series: section.split('.')[0] }
  }),
  ...seriesItems,
]
const targets = {
  R1: [62, 58, 50, 66, 54, 50],
  R2: [60, 54, 48, 58, 46, 54],
  R3: [42, 48, 44, 36, 40, 30],
  R4: [52, 58, 44, 48, 46, 52],
  R5: [52, 56, 44, 54, 48, 46],
  R6: [44, 48, 45, 42, 46, 45],
  R7: [56, 48, 46, 54, 52, 44],
  R8: [16, 18, 14, 16, 12, 14],
  R9: [24, 22, 28, 22, 20, 24],
  X1: [36, 34, 28, 30, 32],
  X2: [36, 32, 26, 30, 26],
  X3: [28, 32, 26, 30, 24],
  X4: [26, 28, 26, 30, 20],
  X5: [24, 26, 22, 24, 24],
}
const bySection = Object.groupBy(drafts, (d) => d.section)
assert.deepEqual(Object.keys(targets), Object.keys(families))
for (const [key, counts] of Object.entries(targets))
  counts.forEach((count, i) => {
    const section = key + '.0' + (i + 1)
    assert.equal(bySection[section]?.length, count, section)
  })
assert.equal(new Set(drafts.map((d) => d.id)).size, 3000)
assert.equal(drafts.length, 3000)
