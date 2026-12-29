import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import config from '../.generated/config.json'
import { readIndex } from '../scripts/read-index.mjs'
import { deviceFit, deviceGuides } from '../src/lib/demo-devices'
import { unpackIndex } from '../src/lib/search-index.mjs'
import { choose, type Detail, type Row } from '../src/lib/shared'

const entries = JSON.parse(readFileSync('.generated/examples.json', 'utf8')) as { detail: Detail }[]
const samples = {
  m13a: 'both',
  j971a: 'mobile',
  j101a: 'mobile',
  m19a: 'web',
  j76a: 'web',
  m973a: 'web',
  a01a: 'web', // Diagram pinned next to a technical article
  c53a: 'web', // Hover Lift
  h06a: 'web', // Keyboard command palette
  h04a: 'mobile', // Bottom navigation
  f303a: 'mobile', // Pinch gesture simulated with a pointer
  o301a: 'mobile', // Simulated device motion
  f02a: 'mobile', // Swipe actions
  b01a: 'both', // Play/pause
  a05a: 'both', // Scrolling
  e01a: 'both', // Before/after slider
  f32a: 'mobile', // Fine scrubbing
  h71a: 'mobile', // Index rail
  j45a: 'mobile', // Wheel picker
  k48a: 'mobile', // Apply filters together
  p67a: 'mobile', // Tap the selected tab to return to the top
  l20a: 'both', // Choose which columns fit
  f970a: 'web', // Open a folder during drag
  o92a: 'web', // Lathe geometry
}

for (const lang of ['id', 'en'] as const) {
  it('matches recommendations across every indexed card and detail in ' + lang, () => {
    const t = choose(lang)
    const guides = deviceGuides(t)
    const rows: Row[] = unpackIndex(readIndex(config.indexFiles[lang]), lang)
    const byId = new Map(rows.map((row) => [row.id, deviceFit(row, t, guides)]))
    const localized = entries.filter(({ detail }) => detail.locale === lang)
    expect(byId.size).toBe(localized.length)
    const mismatches = localized.filter(({ detail }) => {
      const card = byId.get(detail.id)
      const fit = deviceFit(detail, t, guides)
      return (
        card?.platform !== fit.platform ||
        card.reason !== fit.reason ||
        !fit.reason.trim() ||
        !detail.where.trim() ||
        !detail.why.trim()
      )
    })
    expect(mismatches.map(({ detail }) => detail.id)).toEqual([])
    for (const [id, platform] of Object.entries(samples)) {
      const fit = byId.get(id)
      expect(fit?.platform, id).toBe(platform)
      expect(fit?.icons).toEqual(
        platform === 'both' ? ['monitor', 'phone'] : [platform === 'web' ? 'monitor' : 'phone'],
      )
      expect(fit?.title).toMatch(lang === 'id' ? /^Cocok untuk / : /^Best on /)
    }
  })
}
