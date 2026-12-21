import assert from 'node:assert/strict'
import { examples } from './index.mjs'
import { curated } from './v8/release.mjs'

const standalone = new Set(curated.map((item) => item.id))

// These renderers change the illustration or arrangement, but run the same
// transition and state machine. Preserve every distinct action in the series.
const illustrationOnly = new Set([
  'R3.01',
  'R3.03',
  'R3.06', // path, skeleton layout, upload display
  'R4.01',
  'R4.05', // tab and toolbar placement
  'R6.01',
  'R6.02',
  'R6.03',
  'R6.04',
  'R6.05', // hero artwork
  'R9.01',
  'R9.02', // logo path and progress labels
  'X1.01',
  'X1.03', // hold indicator and gauge
  'X2.03',
  'X2.04',
  'X2.05', // same modal, dock or list action at different positions
  'X3.01',
  'X3.03',
  'X3.04',
  'X3.05', // same chart transform, different marks
  'X5.05', // announcement wording
])

// The original two-panel browser and shared element transition also shipped
// with alternate copy/images. Their scripts, events and state transitions agree.
const alternateContent = new Map([
  ['g01b', 'g01a'],
  ['b02b', 'b02a'],
])

// Motion keys come from the generator, never from the display name, artwork,
// locale or technology label. Standalone lessons have no interchangeable slots.
export function behaviorKey({ id, motion, section, series, subject, operation }) {
  if (motion) return 'lab/' + motion
  if (operation == null || (standalone.has(id) && id !== 'f710a'))
    return 'lesson/' + (alternateContent.get(id) ?? id)
  let movement = illustrationOnly.has(section) ? 0 : subject
  if (section === 'R1.05' && subject !== 5) movement = 0 // crop, except focal zoom
  if (section === 'R4.02' && ![1, 7].includes(subject)) movement = 0 // slide and fold
  if (section === 'R4.03' && ![1, 2].includes(subject)) movement = 0 // fill and zoom
  if (section === 'R7.01' && [1, 2, 4, 7].includes(subject)) movement = 0 // centre-out iris
  if (section === 'X1.05' && subject === 2) movement = 1 // vertical stack
  if (section === 'X2.01' && [3, 4].includes(subject)) movement = 1 // simultaneous list and preview
  if (section === 'X2.02' && subject === 5) movement = 0 // column proportions
  if (section === 'X5.02' && subject === 1) movement = 0 // position field or menu
  // A passive progress rail adds no new travel to the original scroll path.
  const action = series === 'R1' && operation === 7 ? 0 : operation
  return [section, movement, action].join('/')
}

// Keep the linked contour study as the representative of wave refraction.
const preferred = new Set(['e53d'])
export const retired = Object.create(null)
for (const group of Map.groupBy(examples, behaviorKey).values()) {
  const primary = group.find((row) => preferred.has(row.id)) ?? group[0]
  for (const item of group) {
    if (item.id === primary.id) continue
    assert.equal(item.pattern, primary.pattern, item.id)
    assert.equal(item.mode, primary.mode, item.id)
    // The curated dial correctly describes the range input. Its meter variants
    // label the same input as a press because their secondary action is a button.
    if (primary.id !== 'f710a') assert.equal(item.trigger, primary.trigger, item.id)
    retired[item.id] = primary.id
  }
}
export const published = examples.filter((item) => !Object.hasOwn(retired, item.id))
