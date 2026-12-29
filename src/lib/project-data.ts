import type { Filters } from './search'
import type { Row } from './shared'
import { patternKey } from './pattern-key.mjs'
import type { ProjectFacet } from './project-options'
export const projectKeys: ProjectFacet[] = ['project', 'intensity', 'weight', 'style', 'device']
type Notes = Record<'id' | 'en', [string, string]> | null
type Packed = [string, number, string, string[], string[], string[], 0 | 1, string[], Notes]
export type Profile = Record<ProjectFacet, string[]> & {
  engine: string
  bytes: number
  eligible: boolean
  tested: string[]
  notes: Notes
}
let profiles: Map<string, Profile[]> | undefined
export const hasProjectFilters = (picks: Filters) => projectKeys.some((key) => picks[key]?.length)
export function projectProfiles(id: string) {
  return profiles?.get(id) ?? []
}
export async function loadProjects() {
  if (profiles) return
  const { default: source } = await import('../../examples/project-index.json?raw')
  if (profiles) return
  const raw = JSON.parse(source) as Record<string, Packed[]>
  const data = new Map<string, Profile[]>()
  for (const [id, entries] of Object.entries(raw)) {
    data.set(
      id,
      entries.map(([engine, bytes, intensity, device, project, style, eligible, tested, notes]) => ({
        engine,
        bytes,
        intensity: [intensity],
        device,
        project,
        style,
        eligible: !!eligible,
        tested,
        notes,
        weight: [bytes <= 51200 ? 'small' : bytes <= 153600 ? 'medium' : 'large'],
      })),
    )
  }
  profiles = data
}
export function eligibleProfiles(id: string, picks: Filters, engine = '') {
  return projectProfiles(id).filter(
    (p) =>
      (!engine || p.engine === engine) &&
      (!picks.engines?.length || picks.engines.includes(p.engine)) &&
      projectKeys.every(
        (key) => !picks[key]?.length || picks[key].some((value) => p[key].includes(value)),
      ),
  )
}
export function recommend(rows: Row[], filters: Filters, engine = '') {
  const priority = (p: Profile) =>
    ['static', 'subtle', 'moderate', 'expressive'].indexOf(p.intensity[0] ?? '')
  const ranked = rows.flatMap((row) =>
    eligibleProfiles(row.id, filters, engine)
      .filter(
        (p) =>
          p.eligible && (!filters.device?.length || filters.device.some((d) => p.tested.includes(d))),
      )
      .map((p) => ({ p, row })),
  )
  ranked.sort(
    (a, b) => priority(a.p) - priority(b.p) || a.p.bytes - b.p.bytes || a.row.id.localeCompare(b.row.id),
  )
  const chosen = new Map<string, Profile>()
  const patterns = new Set<string>()
  const result = []
  for (const { row, p } of ranked) {
    const pattern = patternKey(row.id)
    if (patterns.has(pattern)) continue
    patterns.add(pattern)
    chosen.set(row.id, p)
    result.push(row)
    if (result.length === 3) break
  }
  return { rows: result, chosen }
}
