import { patternKey } from '../src/lib/pattern-key.mjs'
import assert from 'node:assert/strict'
import { PAGE_SIZE, routes } from '../src/lib/shared.ts'

// First pattern on each retired V7 page. Store anchors, not V8 page numbers:
// the representative scenario and its page can change in later editions.
const ranges = [
  [
    '',
    105,
    'O88 O100 O12 O60 O29 O72 O23 O318 O358 O398 P300 P340 P380 Q304 Q344 Q384 R327 R367 S303 S343 S383 S423 S463 S503 T31 A08 B07 C35 C101 D73 E56 E103 F39 G08 G60 G114 H46 H87 I33 J15 J59 J100 K28 K80 L103 M16 M56 M101 N28 N68 O40 P22 Q17 Q58 R32 R73 S39 T22',
  ],
  ['A', 5, 'A35 A30 A31 A46 A59 A47 A63 A320 A08'],
  [
    'B',
    10,
    'B122 B169 B149 B155 B146 B139 B119 B149 B116 B131 B45 B106 B209 B179 B137 B173 B169 B15 B36 B28 B138 B148 B116 B193 B206 B108 B187 B133 B317 B357 B397 B07',
  ],
  ['E', 8, 'E04 E77'],
  ['O', 7, 'O04 O33 O64 O87 O83 O35 O75 O68 O64 O302 O342 O382 O06'],
  ['T', 4, 'T55'],
]

export function formerPages(scenarios, terms) {
  const moves = {}
  const ordered = (ids) => ids.sort((a, b) => a[0].localeCompare(b[0]))
  const cards = ordered(scenarios.map(({ id }) => patternKey(id).toUpperCase()))
  const guides = ordered(terms.filter((term) => term.length === 6).map(([id]) => id))
  for (const [letter, start, anchors] of ranges) {
    const inGroup = (id) => id.startsWith(letter)
    const demos = cards.filter(inGroup)
    const readings = guides.filter(inGroup)
    const pages = Math.ceil(demos.length / PAGE_SIZE)
    const last = pages + Math.ceil(readings.length / PAGE_SIZE)
    for (const [offset, id] of anchors.split(' ').entries()) {
      const from = start + offset
      if (from <= last) continue
      const position = demos.indexOf(id)
      const index = position < 0 ? readings.indexOf(id) : position
      assert.ok(index >= 0, 'Missing V7 pagination anchor ' + id)
      const to = (position < 0 ? pages : 0) + Math.floor(index / PAGE_SIZE) + 1
      for (const lang of ['id', 'en']) {
        const u = routes(lang)
        const page = (n) => (letter ? u.category(letter, n) : u.list(n))
        moves[page(from)] = page(to)
      }
    }
  }
  return moves
}
