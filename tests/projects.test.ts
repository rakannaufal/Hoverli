import { expect, it, beforeAll } from 'vitest'
import { creditPeriod } from '../src/server/period'
import { loadProjects, eligibleProfiles, recommend, projectProfiles } from '../src/lib/project-data'
import { facetCounts, matches } from '../src/lib/search'
import type { Row } from '../src/lib/shared'
beforeAll(loadProjects)
it('renews Free on the first at midnight Jakarta time', () => {
  const now = new Date('2026-12-31T17:00:00Z')
  const current = creditPeriod(now)
  expect(current.start).toEqual(now)
  expect(current.end.toISOString()).toBe('2027-01-31T17:00:00.000Z')
  expect(creditPeriod(new Date(+now - 1)).end).toEqual(now)
})
it('uses the original subscription day across leap years and never spends future periods', () => {
  const anchor = new Date('2028-01-30T18:15:00Z')
  const through = new Date('2028-07-30T18:15:00Z')
  const feb = new Date('2028-02-28T18:15:00Z')
  expect(creditPeriod(anchor, anchor, through).end).toEqual(feb)
  const next = creditPeriod(feb, anchor, through)
  expect(next.start).toEqual(feb)
  expect(next.end.toISOString()).toBe('2028-03-30T18:15:00.000Z')
  expect(creditPeriod(through, anchor, through).tier).toBe('free')
  expect(creditPeriod(feb, anchor, new Date(+through + 86400000)).end).toEqual(next.end)
})
const row = (id: string) => ({ id, engines: projectProfiles(id).map((p) => p.engine) }) as Row
it('includes tested touch and keyboard alternatives in the corresponding recommendations', () => {
  for (const id of ['f20a', 'e20a', 'f57a', 'l26a']) {
    for (const device of ['mobile', 'keyboard']) {
      expect(recommend([row(id)], { device: [device] }).rows.map((item) => item.id)).toEqual([id])
    }
  }
})
it('keeps search and facet counts on the same implementation, including inline engine queries', () => {
  const rows = [row('b01a')]
  expect(eligibleProfiles('b01a', { engines: ['gsap'], weight: ['small'] })).toEqual([])
  expect(matches(row('b01a'), { weight: ['small'] }, new Set(), 'gsap')).toBe(false)
  expect(
    matches(
      row('b01a'),
      { weight: ['small', 'medium'], project: ['commerce', 'saas'] },
      new Set(),
      'gsap',
    ),
  ).toBe(true)
  expect([...facetCounts(rows, { weight: ['small'] }, new Set(), 'engines', '')]).toEqual([['js', 1]])
  expect([...facetCounts(rows, { engines: ['gsap'] }, new Set(), 'weight', '')]).toEqual([['medium', 1]])
})
it('excludes unreviewed profiles and ranks no more than three different patterns deterministically', () => {
  const rows = ['c01a', 'h02a', 'j01a', 'i01a', 'l04a', 'q01a', 'c03a', 'c01a'].map(row)
  const a = recommend(rows, { project: ['corporate'] })
  expect(a.rows).toHaveLength(3)
  expect(new Set(a.rows.map((r) => r.id)).size).toBe(3)
  expect(a.rows).toEqual(recommend([...rows].reverse(), { project: ['corporate'] }).rows)
  expect(recommend([row('c03a')], {}).rows).toEqual([])
  expect([...a.chosen.values()].every((p) => p.eligible && p.notes?.id[1])).toBe(true)
})
