import { redirects } from './demo-ids'
import { galleryGroups } from './gallery-facets'
import { components } from '../../.generated/config.json'
import { topics } from '../../examples/topics.mjs'
import { studyAliases } from '../../examples/v8/aliases.mjs'
import { referenceLabels } from '../../examples/v8/reference-labels.mjs'
import { describedPatterns } from './cues'
import { patternKey } from './gallery-list'
import { projectKeys, eligibleProfiles, hasProjectFilters } from './project-data'
import type { ProjectFacet } from './project-options'
import {
  simpleText,
  isTerm,
  relevance,
  facets,
  engines,
  choose,
  reading,
  type Row,
  type TermEntry,
  type Reading,
} from './shared'
export { describedPatterns }
export type Facet =
  'feature' | 'animation' | 'engines' | 'trigger' | 'goal' | 'letter' | 'component' | 'topic' | 'saved' | ProjectFacet
export type Filters = Partial<Record<Facet, string[]>>
export type SearchRecord = {
  row: Row
  name: string
  aliases: string
  title: string
  idTitle: string
  enTitle: string
  text: string
}
// A full scenario title can contain a technology name without using that runtime.
// Keep each locale's exact matches with the prepared list so a new index invalidates them.
const exactPhrases = new WeakMap<SearchRecord[], Map<string, Row[]>>()
const namedCues = new Map(
  Object.entries(studyAliases).flatMap(([id, phrases]) =>
    phrases.map((phrase) => [normalizeQuery(phrase), id] as const),
  ),
)
// A comparison is narrower than a synonym. Only match the complete description,
// without adding unrelated words to broad queries or changing the catalog name.
const comparisons = new Map<string, string>()
for (const [target, name, clue] of referenceLabels) {
  comparisons.set(simpleText(name), target)
  comparisons.set(simpleText(clue), target)
}
export function referenceTarget(input: string) {
  return comparisons.get(simpleText(input.slice(0, 160)))
}
export function prepare(list: Row[], terms: TermEntry[] = []) {
  const facts = new Map(
    terms
      .filter((term) => term.length === 3)
      .map(([id, application, technique]) => [id, application + ' ' + technique]),
  )
  const labels = ['id', 'en'].map((lang) => facets(choose(lang === 'id' ? 'id' : 'en')))
  const exact = new Map<string, Row[]>()
  const records = list.map((row) => {
    const { id, en } = row.copy
    const name = simpleText(row.name)
    const titles = [row.name, id.alias, id.title, en.title].map(normalizeQuery)
    for (const phrase of new Set(titles)) {
      if (!phrase.includes(' ')) continue
      const batch = exact.get(phrase)
      if (batch) batch.push(row)
      else exact.set(phrase, [row])
    }
    const aliases = simpleText([row.aliases, id.alias, ...(studyAliases[row.id] ?? [])].join(' '))
    const idTitle = simpleText(id.title)
    const enTitle = simpleText(en.title)
    const title = (idTitle + ' ' + enTitle).trim()
    const meanings = labels.flatMap((f) => [
      f.goal[row.goal as keyof typeof f.goal],
      f.trigger[row.trigger as keyof typeof f.trigger],
    ])
    const text = simpleText(
      [
        name,
        aliases,
        title,
        id.description,
        en.description,
        id.where,
        en.where,
        row.id,
        facts.get(patternKey(row.id).toUpperCase()),
        row.trigger,
        row.goal,
        row.tags,
        row.topic === 'loading'
          ? 'loading loaders memuat sedang dimuat menunggu pemuatan'
          : row.topic === 'type'
            ? 'tulisan huruf'
            : row.topic === 'layout'
              ? 'susunan layout'
              : '',
        ...meanings,
        ...row.engines,
        ...row.engines.map((engine) => engines[engine]),
      ].join(' '),
    )
    return { row, name, aliases, title, idTitle, enTitle, text }
  })
  exactPhrases.set(records, exact)
  return records
}
export function prepareReadings(terms: TermEntry[], category: (letter: string) => string) {
  return terms
    .map(reading)
    .filter((term) => term !== undefined)
    .map((term) => ({
      term,
      name: simpleText(term.name),
      alias: simpleText(term.alias),
      text: simpleText(
        [
          term.id,
          term.name,
          term.alias,
          term.description,
          term.application,
          term.technique,
          category(term.letter),
        ].join(' '),
      ),
    }))
}
export function matchesReading(item: Reading, filters: Filters) {
  for (const key in filters) {
    const values = filters[key as Facet]
    if (values?.length && (key !== 'letter' || !values.includes(item.letter))) return false
  }
  return true
}
export function searchReadings(
  records: ReturnType<typeof prepareReadings>,
  input: string,
  filters: Filters,
) {
  const query = simpleText(input.slice(0, 160))
  const code = query.toUpperCase()
  if (isTerm(code)) {
    const match = records.find(({ term }) => term.id === code)
    return match && matchesReading(match.term, filters) ? [match.term] : []
  }
  const words = query.split(' ')
  const described = queryEngine(input) ? [] : describedPatterns(query)
  const target = comparisons.get(query)
  const found = records.filter(({ text, term }) => {
    if (!matchesReading(term, filters)) return false
    if (term.id === target || described.includes(term.id)) return true
    if (words.length === 1) return text.includes(query)
    // Avoid matching "section" inside "IntersectionObserver" for "pinned section".
    return words.every((word) => text.includes(' ' + word) || text.startsWith(word))
  })
  if (!query) return found.map((item) => item.term)
  return found
    .map(({ term, name, alias, text }) => ({
      term,
      weight: Math.max(
        term.id === target ? 97 : 0,
        relevance(query, name, alias, simpleText(term.technique), text),
        described.includes(term.id) ? 89 - described.indexOf(term.id) : 0,
      ),
    }))
    .sort((a, b) => b.weight - a.weight)
    .map((item) => item.term)
}
function profileKey(key: Facet): key is ProjectFacet {
  return projectKeys.some((k) => k === key)
}
export function matches(item: Row, picks: Filters, saved: ReadonlySet<string>, engine = '') {
  if (hasProjectFilters(picks) && !eligibleProfiles(item.id, picks, engine).length) return false
  return (Object.keys(picks) as Facet[]).every((key) => {
    const selected = picks[key]
    if (!selected?.length) return true
    if (key === 'saved') return saved.has(item.id)
    if (profileKey(key)) return true
    if (key === 'engines') return selected.some((engine) => item.engines.includes(engine))
    if (key === 'feature' || key === 'animation') return galleryGroups(item)[key].some((value) => selected.includes(value))
    return selected.includes(item[key])
  })
}
// Count one pattern per eligible value, after applying the other facets.
export function facetCounts(
  rows: Row[],
  picks: Filters,
  saved: ReadonlySet<string>,
  key: Facet,
  engine: string,
) {
  const other = { ...picks }
  delete other[key]
  const counts = new Map<string, number>()
  const seen = new Set<string>()
  function add(value: string, row: Row) {
    const key = value + '/' + row.id
    if (seen.has(key)) return
    seen.add(key)
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  if (engine && other.engines?.length && !other.engines.includes(engine)) return counts
  for (const row of rows) {
    if (!matches(row, other, saved, engine)) continue
    if (key === 'engines') {
      const options = hasProjectFilters(other)
        ? eligibleProfiles(row.id, other, engine).map((p) => p.engine)
        : row.engines
      for (const value of options) if (!engine || engine === value) add(value, row)
    } else if (key === 'feature' || key === 'animation') {
      for (const value of galleryGroups(row)[key]) add(value, row)
    } else if (profileKey(key)) {
      for (const profile of eligibleProfiles(row.id, other, engine))
        for (const value of profile[key]) add(value, row)
    } else if (key === 'saved') {
      if (saved.has(row.id)) add('yes', row)
    } else add(row[key], row)
  }
  return counts
}
type Subject = { topic?: string; component?: string }
const subjects = new Map<string, Subject>()
for (const [key, id, en] of topics) {
  subjects.set(simpleText(id), { topic: key })
  subjects.set(simpleText(en), { topic: key })
}
for (const { key, id, en } of components) {
  subjects.set(simpleText(id), { component: key })
  subjects.set(simpleText(en), { component: key })
}
const engineLabels = new Map<string, string>([
  ['motion js', 'motion'],
  ['motionjs', 'motion'],
])
for (const [key, label] of Object.entries(engines)) {
  // Short internal slugs such as "spring" are also normal animation vocabulary.
  if (
    ![
      'spring',
      'velocity',
      'three',
      'locomotive',
      'theatre',
      'sal',
      'canvas',
      'observer',
      'particles',
    ].includes(key)
  )
    engineLabels.set(key, key)
  engineLabels.set(simpleText(label), key)
}
// Resolve library names before generic "js" and "css", including in multi-word searches.
engineLabels.set('webgl 2', 'webgl')
const branded = new Map(
  [...engineLabels]
    .filter(
      ([label, key]) => !['css', 'js', 'motion', 'gsap', 'animejs'].includes(key) && label.length > 2,
    )
    .sort(([a], [b]) => b.length - a.length),
)
branded.set('scroll timeline', 'scrollcss')
branded.set('css scroll driven', 'scrollcss')
function brandIn(query: string) {
  for (const [label, key] of branded)
    if ((' ' + query + ' ').includes(' ' + label + ' ')) return { label, key }
}
function explicitEngine(query: string) {
  const brand = brandIn(query)
  if (brand) return brand.key
  if (/\bgsap\b/.test(query)) return 'gsap'
  if (/\banime ?js\b/.test(query)) return 'animejs'
  if (/\bmotion ?js\b/.test(query)) return 'motion'
  if (/\b(javascript|js)\b/.test(query)) return 'js'
  if (/\bcss\b/.test(query)) return 'css'
  return ''
}
// Read a complete label first. "Transitions and motion JS" describes a topic plus JavaScript.
function subjectOf(query: string): Subject & { engine: string } {
  const named = subjects.get(query)
  if (named) return { ...named, engine: '' }
  for (const [label, subject] of subjects) {
    const suffix = query.startsWith(label + ' ')
    if (!suffix && !query.endsWith(' ' + label)) continue
    const engine = engineLabels.get(
      suffix ? query.slice(label.length + 1) : query.slice(0, -label.length - 1),
    )
    if (engine) return { ...subject, engine }
  }
  // "Motion" on its own also names patterns such as Motion Path.
  return { engine: explicitEngine(query) }
}
function normalizeQuery(q: string) {
  return simpleText(q.slice(0, 160))
    .replace(/\bbuttons\b/g, 'button')
    .replace(/\b(?:neu|neo)brutalism\b/g, 'neo brutalism')
}
export function queryEngine(q: string) {
  return subjectOf(normalizeQuery(q)).engine
}
function topicQuery(query: string, focus: string) {
  if (/^(text|teks|tulisan|huruf)$/.test(focus)) return 'type'
  if (/^(layouts?|tata letak)$/.test(focus)) return 'layout'
  if (/^(loading|loaders?|memuat|sedang dimuat|menunggu|pemuatan)$/.test(focus)) return 'loading'
  if (/^(efek visual|visual effects?)$/.test(query)) return 'effects'
  return ''
}
export function search(
  records: SearchRecord[],
  q: string,
  filters: Filters,
  saved: string[],
  sort = 'rank',
) {
  const bookmarks = new Set(filters.saved?.length ? saved : undefined)
  const query = normalizeQuery(q)
  if (/^[a-t]\d{2,3}[a-z]$/.test(query)) {
    const id = redirects[query] ?? query
    const match = records.find(({ row }) => row.id === id)
    if (match) return matches(match.row, filters, bookmarks) ? [match.row] : []
  }
  if (isTerm(query.toUpperCase())) {
    return records
      .filter(({ row }) => patternKey(row.id) === query && matches(row, filters, bookmarks))
      .map(({ row }) => row)
  }
  const { engine, topic: namedTopic, component: namedComponent } = subjectOf(query)
  const brand = brandIn(query)
  const remaining = brand ? (' ' + query + ' ').replace(' ' + brand.label + ' ', ' ').trim() : query
  const subject = remaining
    .replace(/\b(anime ?js|motion ?js|gsap|javascript|js|css|animasi|animations?|untuk|for)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const focus = subject.replace(/\b(efek|effects?)\b/g, ' ').trim()
  // Interpret whole subjects as shortcuts. Longer descriptions keep their separate terms.
  const component = namedComponent || (/^(button|tombol)$/.test(focus) ? 'button' : '')
  const topic = namedTopic || topicQuery(query, focus)
  const scroll = topic !== 'scroll' && /\b(scroll|gulir)\b/.test(remaining)
  const broad = component || topic || /^(scroll|gulir)$/.test(focus) || (engine && !subject)
  const exact = !broad && exactPhrases.get(records)?.get(query)
  const preferred = namedCues.get(query)
  const target = broad ? undefined : comparisons.get(query)
  // Token fragments in unrelated demos must not hide the link to a text guide.
  if (target && isTerm(target) && !exact && !preferred) return []
  if (!preferred && exact && query.split(' ').length >= 3) {
    const results = exact.filter((row) => matches(row, filters, bookmarks))
    if (sort !== 'rank') results.sort((a, b) => (sort === 'az' ? 1 : -1) * a.name.localeCompare(b.name))
    return results
  }
  // Match short connectors inside a phrase as words ("to" is not part of
  // "indicator"). Leave the last token open for search while typing.
  const words = broad
    ? []
    : remaining
        .replace(/\bmotion ?js\b/g, 'motion')
        .split(' ')
        .map((part, i, parts) =>
          i > 0 && i < parts.length - 1 && /^(to|on|in|of|by|at|di|ke)$/.test(part)
            ? ' ' + part + ' '
            : part,
        )
  const patterns = broad ? [] : describedPatterns(subject).map((id) => id.toLowerCase())
  // A verb pair in a scenario alias is more specific than words scattered across
  // a shared pattern description, e.g. "play to pause" versus a sound wave.
  const linkedPhrase =
    !broad &&
    /\S+ (?:to|ke) \S+/.test(subject) &&
    records.some(({ aliases }) => aliases.includes(subject))
  // A curated phrase can point to one specific example rather than every
  // implementation of the same pattern. Keep its original result set.
  if (patterns.length && records.some((item) => item.aliases.includes(query))) patterns.length = 0
  if (engine && filters.engines?.length && !filters.engines.includes(engine)) return []
  const filtered = Object.keys(filters).length > 0
  // Relevance has a small, fixed set of scores. Keep ties in editorial order.
  const ranked = sort === 'rank' && query !== ''
  const scores = new Map<number, Row[]>()
  const found: Row[] = []
  const first = words[0]
  for (const item of records) {
    const { row, text } = item
    if (topic && row.topic !== topic) continue
    if (component && row.component !== component) continue
    if (engine && !row.engines.includes(engine)) continue
    if (linkedPhrase && !text.includes(subject)) continue
    const cue = patterns.length ? patterns.indexOf(patternKey(row.id)) : -1
    if (cue < 0 && row.id !== target) {
      if (scroll && row.trigger !== 'scroll' && (words.length < 2 || !text.includes(query))) continue
      if (first && !text.includes(first)) continue
      if (words.length > 1 && !words.every((part, i) => i === 0 || text.includes(part))) continue
    }
    if (filtered && !matches(row, filters, bookmarks, engine)) continue
    if (!ranked) {
      found.push(row)
      continue
    }
    const exactTitle = item.idTitle === query || item.enTitle === query
    const weight =
      row.id === preferred
        ? 102
        : exactTitle
          ? item.name === query
            ? 101
            : 99
          : Math.max(
              relevance(query, item.name, item.aliases, item.title, text),
              row.id === target ? 97 : 0,
              cue < 0 ? 0 : 89 - cue,
            )
    const bucket = scores.get(weight)
    if (bucket) bucket.push(row)
    else scores.set(weight, [row])
  }
  if (ranked) for (const [, bucket] of [...scores].sort(([a], [b]) => b - a)) found.push(...bucket)
  if (sort !== 'rank') found.sort((a, b) => (sort === 'az' ? 1 : -1) * a.name.localeCompare(b.name))
  return found
}
function distance(a: string, b: string) {
  // A single pair of swapped adjacent letters is a common typing error.
  if (a.length === b.length) {
    let i = 0
    while (i < a.length && a[i] === b[i]) i++
    if (i === a.length) return 0
    if (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return 1
  }
  const scores = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let x = 1; x <= a.length; x++) {
    let corner = x - 1
    scores[0] = x
    for (let y = 1; y <= b.length; y++) {
      const old = scores[y] ?? y
      scores[y] = Math.min((scores[y - 1] ?? x) + 1, old + 1, corner + Number(a[x - 1] !== b[y - 1]))
      corner = old
    }
  }
  return scores[b.length] ?? a.length
}
export function suggestion(records: SearchRecord[], q: string) {
  const input = simpleText(q)
  if (input.length < 4 || input.length > 48) return ''
  let best = Math.min(4, 1 + Math.floor(input.length / 4)),
    candidate = ''
  for (const item of records) {
    if (input === item.name) return ''
    const wordEnd = item.name.indexOf(' ')
    const short = !input.includes(' ') && wordEnd >= 4 && Math.abs(input.length - wordEnd) < best
    if (!short && Math.abs(input.length - item.name.length) >= best) continue
    const score = short ? distance(input, item.name.slice(0, wordEnd)) : distance(input, item.name)
    if (score < best) {
      best = score
      candidate = item.row.name
    }
  }
  return candidate
}
