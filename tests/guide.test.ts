import { patternKey } from '../src/lib/pattern-key.mjs'
import { readFileSync } from 'node:fs'
import { describe, it, expect, vi } from 'vitest'
import {
  search,
  prepare,
  matches,
  facetCounts,
  queryEngine,
  suggestion,
  prepareReadings,
  searchReadings,
} from '../src/lib/search'
import { organize, sections } from '../src/lib/gallery-list'
import { galleryOptions } from '../src/lib/gallery-facets'
import {
  choose,
  PAGE_SIZE,
  pageNumbers,
  simpleText,
  routes,
  exampleTitle,
  getSaved,
  bookmarkKey,
  type Row,
} from '../src/lib/shared'
import { publicItems } from '../src/lib/pro'
import { boundary } from '../src/server/period'
import { validate, localize, buildPackage } from '../scripts/manifest.mjs'
import { examples } from '../examples/index.mjs'
import { features, journeys } from '../examples/studies/index.mjs'
import { cardViewport } from '../examples/engines.mjs'
import { studyAliases } from '../examples/v8/aliases.mjs'
import { referenceLabels } from '../examples/v8/reference-labels.mjs'
import { curated, collection } from '../examples/v8/release.mjs'
import { topics } from '../examples/topics.mjs'
import config from '../.generated/config.json'
import {
  loadIndex,
  loadVersion,
  packIndex,
  unpackIndex,
  inlineMedia,
  resolveRevisions,
  hasRevisions,
} from '../src/lib/search-index.mjs'
import { readIndex, searchBudget } from '../scripts/read-index.mjs'
import { randomBytes } from 'node:crypto'
import { optionsFor } from '../src/scripts/choices'
import { markInventory } from '../scripts/rights.mjs'

it('reports outstanding mark evidence without granting distribution or display rights', () => {
  const marks: Record<string, string>[] = markInventory()
  expect(marks).toHaveLength(25)
  expect(marks.filter((m) => m.copyrightReview !== 'license-documented')).toHaveLength(21)
  expect(
    marks
      .filter((m) => m.copyrightReview === 'priority')
      .map((m) => m.name)
      .sort(),
  ).toEqual(['Babylon.js', 'Facebook', 'LottieFiles', 'Pinterest', 'WebGL'])
  for (const mark of marks) {
    expect(mark.sha256).toMatch(/^[a-f0-9]{64}$/)
    expect(mark.sourceSHA256).toMatch(/^[a-f0-9]{64}$/)
    expect([mark.commercialDisplay, mark.svgRedistribution, mark.publicRepository]).toEqual([
      'unverified',
      'unverified',
      'unverified',
    ])
  }
})

it('defers version blocks until selection, validates them and handles a block boundary', async () => {
  const request = vi.fn(async (path: string) => new Response(readFileSync('public' + path, 'utf8')))
  vi.stubGlobal('fetch', request)
  try {
    const index = await loadIndex(config.indexFiles.id)
    const visible = unpackIndex(index, 'id')
    expect(request).toHaveBeenCalledTimes(1)
    const signal = new AbortController().signal
    for (const i of [0, 511, 512, rows.length - 1]) {
      expect(visible[i].copy.id.version).toBe('')
      expect(await loadVersion(index.versions, i, signal)).toBe(rows[i]?.copy.id.version)
    }
    request.mockResolvedValueOnce(new Response('"AAAAAAAA"'))
    await expect(loadVersion(index.versions, 0, signal)).rejects.toThrow('Wrong version block')
    await expect(loadVersion(['https://invalid.example/'], 0, signal)).rejects.toThrow(
      'Invalid version block',
    )
    expect(request).toHaveBeenCalledTimes(6)
  } finally {
    vi.unstubAllGlobals()
  }
})
it('loads media once per block, verifies integrity and retries at the boundary', async () => {
  const request = vi.fn(async (path: string) => new Response(readFileSync('public' + path, 'utf8')))
  vi.stubGlobal('fetch', request)
  try {
    const data = await loadIndex(config.indexFiles.id)
    const visible: Row[] = unpackIndex(data, 'id')
    const offset = visible.findIndex((row) => !row.copy.id.revisions.length)
    expect(visible.slice(0, offset).flatMap((row) => row.engines)).toHaveLength(inlineMedia)
    const at = (n: number) => {
      const row = visible[offset + n]
      if (!row) throw Error('Missing deferred media row')
      return row.copy.id.revisions
    }
    expect(hasRevisions(at(0), 1)).toBe(true)
    expect(hasRevisions([], 1)).toBe(false)
    request.mockResolvedValueOnce(new Response('"AAAAAAAA"'))
    await expect(resolveRevisions(at(0))).rejects.toThrow('Wrong version block')
    const wanted = [0, 0, 511, 512, 513, visible.length - 1 - offset]
    const revisions = await Promise.all(wanted.map((i) => resolveRevisions(at(i))))
    expect(revisions).toEqual(wanted.map((i) => rows[offset + i]?.copy.id.revisions))
    expect(request).toHaveBeenCalledTimes(5)
  } finally {
    vi.unstubAllGlobals()
  }
})
it.each(['id', 'en'] as const)('recovers retired gallery blocks by ID in %s', async (lang) => {
  const retired = '/library/versions-000000000000.json'
  const request = vi.fn(async (path: string) => {
    if (path === retired) return new Response('', { status: 404 })
    return new Response(readFileSync('public' + path, 'utf8'))
  })
  vi.stubGlobal('fetch', request)
  try {
    const live = unpackIndex(readIndex(config.indexFiles[lang]), lang)
    const data = await loadIndex(config.indexFiles[lang])
    const stale: Row[] = unpackIndex({ ...data, media: data.media.map(() => retired) }, lang)
    const affected = stale.filter((r) => ['r319a', 'r325a', 'r326a'].includes(r.id))
    expect(affected).toHaveLength(3)
    const hashes = await Promise.all(affected.map((r) => resolveRevisions(r.copy[lang].revisions)))
    expect(hashes).toEqual(affected.map((r) => live.find((v: Row) => v.id === r.id).copy[lang].revisions))
    expect(request.mock.calls.filter(([path]) => path === retired)).toHaveLength(1)
    const signal = new AbortController().signal
    // The old row position must never be used to choose a replacement demo.
    const version = await loadVersion([retired], 0, signal, lang, 'r325a')
    expect(version).toBe(live.find((r: Row) => r.id === 'r325a').copy[lang].version)
    await expect(loadVersion([retired], 0, signal, lang, 'missing')).rejects.toThrow('Missing demo')
    expect(request.mock.calls.filter(([path]) => path === '/library/current.json')).toHaveLength(1)
    expect(request.mock.calls.filter(([path]) => path === config.choiceFiles[lang])).toHaveLength(1)
  } finally {
    vi.unstubAllGlobals()
  }
})
it('retries a temporary version outage once and stops on persistent failures', async () => {
  const request = vi.fn(async (path: string) => new Response(readFileSync('public' + path, 'utf8')))
  vi.stubGlobal('fetch', request)
  try {
    const fields = await loadIndex(config.indexFiles.id)
    const signal = new AbortController().signal
    const unavailable = () => new Response('', { status: 503 })
    request.mockResolvedValueOnce(unavailable())
    expect(await loadVersion(fields.versions, 0, signal)).toBe(rows[0]?.copy.id.version)
    request.mockResolvedValueOnce(unavailable()).mockResolvedValueOnce(unavailable())
    await expect(loadVersion(fields.versions, 0, signal)).rejects.toThrow()
    expect(request).toHaveBeenCalledTimes(5)
  } finally {
    vi.unstubAllGlobals()
  }
})
it('limits results while keeping a requested example reachable', () => {
  const choices = Array.from({ length: 60 }, (_, i) => ({ value: 'demo' + i, label: 'Example ' + i }))
  expect(optionsFor(choices, '')).toHaveLength(20)
  expect(optionsFor(choices, '', 'demo59')[0]).toEqual(choices[59])
  expect(optionsFor(choices, 'demo59')).toEqual([choices[59]])
  expect(optionsFor(choices, 'EXAMPLE 59')).toEqual([choices[59]])
  expect(optionsFor(choices, 'absent')).toEqual([])
})
it('rejects oversized combined search transfers even when every part fits', () => {
  const root = JSON.stringify({ parts: ['a', 'b'] })
  const data = randomBytes(90 * 1024)
  expect(() => searchBudget(root, () => data)).toThrow('Combined search index')
  expect(searchBudget(root, () => data.subarray(0, 100))).toBeLessThan(160 * 1024)
})
const rows: Row[] = unpackIndex(readIndex(config.indexFiles.id), 'id')
it('keeps index columns aligned and rejects missing card revisions', () => {
  for (const lang of ['id', 'en'] as const) {
    const packed = readIndex(config.indexFiles[lang])
    const { facts, ...columns } = packed
    expect(facts.slice().sort()).toEqual(
      JSON.parse(readFileSync('public' + config.termFiles[lang], 'utf8'))
        .filter(
          ([id, ...fields]: string[]) =>
            fields.length === 2 || id === 'A24' || id === 'G36' || id === 'N51',
        )
        .sort(),
    )
    expect(packIndex(unpackIndex(packed, lang), lang)).toEqual(columns)
    const invalid = { ...packed, description: [1, ...packed.description.slice(1)] }
    expect(() => unpackIndex(invalid, lang)).toThrow('Incomplete gallery index')
    const invalidTitle = { ...packed, enTitle: [[null], ...packed.enTitle.slice(1)] }
    expect(() => unpackIndex(invalidTitle, lang)).toThrow('Incomplete gallery index')
    packed.revisions = packed.revisions.slice(0, -8)
    expect(() => unpackIndex(packed, lang)).toThrow('Incomplete gallery index')
  }
})
const index = prepare(rows)
it('distinguishes bilingual page titles even for names shared across languages', () => {
  const titles = rows.flatMap((row) =>
    (['id', 'en'] as const).map((lang) => exampleTitle(lang, row.name, row.copy[lang].title)),
  )
  expect(new Set(titles).size).toBe(rows.length * 2)
  expect(exampleTitle('id', 'Dolly Zoom', 'Dolly zoom · Torus')).toMatch(/^Dolly Zoom · Torus /)
})
const ranked = (q: string) => search(index, q, {}, [])
it.each(['id', 'en'] as const)('filters by feature, motion and actual implementation in %s', (lang) => {
  const packed = readIndex(config.indexFiles[lang])
  const records = prepare(unpackIndex(packed, lang), packed.facts)
  const ids = (picks: Parameters<typeof search>[2]) =>
    search(records, '', picks, []).map((row) => row.id)
  expect(ids({ feature: ['onboarding'] })).toEqual(expect.arrayContaining(['m12a', 'm13a', 'm14a']))
  expect(ids({ feature: ['form'] })).toEqual(expect.arrayContaining(['j97a', 'j971a', 'm53a']))
  const options = galleryOptions(choose(lang)).feature
  expect(options).not.toHaveProperty('dark')
  for (const feature of Object.keys(options)) expect(ids({ feature: [feature] }).length, feature).toBeGreaterThan(1)
  expect(ids({ feature: ['access'] })).toEqual(expect.arrayContaining(['q51a', 'q49a', 'q52a', 'n460a']))
  expect(ids({ feature: ['commerce'] })).toEqual(expect.arrayContaining(['r319a', 'r325a', 'r340a', 'r343a', 'r354a']))
  expect(ids({ feature: ['privacy'] })).toContain('m355a')
  expect(ids({ feature: ['notification'] })).not.toContain('n435a')
  expect(ids({ feature: ['calendar'] })).not.toContain('s58a')
  expect(ids({ feature: ['calendar'] })).toEqual(expect.arrayContaining(['s48a', 's50a', 'j41a', 'r56a']))
  expect(ids({ feature: ['search'] })).toContain('s58a')
  expect(ids({ feature: ['service'] })).not.toContain('m110a')
  expect(ids({ feature: ['team'] })).toContain('m110a')
  expect(ids({ feature: ['auth'] })).toContain('m107a')
  expect(ids({ feature: ['onboarding'] })).not.toContain('j120a')
  expect(ids({ feature: ['dialog'] })).toContain('i32a')
  const collection = ids({ feature: ['web'] })
  expect(features).toHaveLength(120)
  expect(new Set(collection)).toEqual(new Set(features.map(({ id }) => id)))
  for (const { id, name } of features) {
    expect(search(records, name, {}, [])[0]?.id, name).toBe(id)
  }
  for (const term of ['darkmode', 'dark mode', 'mode gelap'])
    expect(search(records, term, {}, [])[0]?.id, term).toBe('q51a')
  const parallax = rows.filter((row) => /parallax/i.test(row.name))
  const gsap = parallax.filter((row) => row.engines.includes('gsap')).map((row) => row.id)
  expect(gsap).toContain('a05a')
  expect(ids({ animation: ['parallax'], engines: ['gsap'] }).sort()).toEqual(gsap.sort())
  expect(ids({ animation: ['parallax'], feature: ['access'] })).toEqual([])
  expect(facetCounts(rows, { animation: ['parallax'] }, new Set(), 'engines', '').get('gsap')).toBe(gsap.length)
  const combined = ids({ feature: ['onboarding', 'form'] })
  expect(combined).toContain('m13a')
  expect(combined).toContain('j97a')
  expect(new Set(combined).size).toBe(combined.length)
})
it.each(['id', 'en'] as const)('finds all onboarding and form journeys in %s', (lang) => {
  const packed = readIndex(config.indexFiles[lang])
  const records = prepare(unpackIndex(packed, lang), packed.facts)
  expect(journeys).toHaveLength(40)
  for (const { id, name } of journeys) {
    expect(search(records, name, {}, [])[0]?.id, name).toBe(id)
  }
  for (const [id, indonesian, english] of [
    ['m13a', 'tur yang harus diklik', 'click through a tour'],
    ['c971a', 'tanda baru hilang setelah dipakai', 'new badge disappears after use'],
    ['j97a', 'kolom muncul kalau dipilih', 'field appears after selection'],
    ['j10a', 'klik error langsung ke isian', 'click error to focus field'],
  ] as const) {
    const query = lang === 'id' ? indonesian : english
    expect(search(records, query, {}, [])[0]?.id, query).toBe(id)
  }
  for (const [query, id] of [
    ['onboarding', 'm13a'],
    ['pengenalan fitur', 'i34a'],
    ['formulir', 'j97a'],
    ['formulir chat', 'j971a'],
  ] as const) {
    expect(search(records, query, {}, []).map((row) => row.id), query).toContain(id)
  }
})
it('finds every active V8 demo, with highlights on page one', () => {
  expect(collection).toHaveLength(3000)
  const ids = collection
    .map((lesson) => lesson.id)
    .filter((id) => !Object.hasOwn(config.retired, id))
    .sort()
  for (const query of ['V8', 'v8']) {
    const matches = ranked(query)
    expect(matches.map((result) => result.id).sort()).toEqual(ids)
    const cards = matches
    expect(new Set(cards.map((row) => row.id)).size).toBe(cards.length)
    const first = new Set(cards.slice(0, PAGE_SIZE).map((row) => row.id))
    for (const lesson of curated) expect(first.has(lesson.id), lesson.id).toBe(true)
    expect(new Set(cards.map((row) => patternKey(row.id).toUpperCase()))).toEqual(
      new Set(collection.map((d) => d.pattern)),
    )
  }
})
it('keeps distinct visual matches and applies filters to descriptive queries', () => {
  expect(
    ranked('huruf berjatuhan')
      .slice(0, 2)
      .map((row) => row.id),
  ).toEqual(['d33a', 'o616a'])
  for (const [phrase, id] of [
    ['photos zoom on scroll', 'a601a'],
    ['kolom foto berlawanan arah', 'g622a'],
    ['photo columns scroll opposite ways', 'g622a'],
    ['cross out and replace a word', 'd607a'],
    ['glowing lines between cards', 'g619a'],
  ] as const) {
    const top = ranked(phrase)[0]
    expect(top?.id, phrase).toBe(id)
    if (!top) throw Error(phrase)
    expect(search(index, phrase, { engines: top.engines }, [])[0]?.id).toBe(id)
    expect(search(index, phrase, { saved: ['yes'] }, [])).toEqual([])
  }
})
it('keeps short connecting words distinct from fragments of unrelated labels', () => {
  const english = prepare(
    unpackIndex(readIndex(config.indexFiles.en), 'en'),
    JSON.parse(readFileSync('public' + config.termFiles.en, 'utf8')),
  )
  for (const query of ['play to pause', 'play to pau', 'Play to Pause JS', 'play to pause GSAP']) {
    expect(
      search(english, query, {}, []).map((row) => row.id),
      query,
    ).toEqual(['b01a'])
    expect(
      ranked(query).map((row) => row.id),
      query,
    ).toEqual(['b01a'])
  }
  expect(ranked('Playback Control')[0]?.id).toBe('c46a')
  expect(ranked('Hamburger to X')[0]?.id).toBe('p50a')
})
it('keeps curated names searchable without adding duplicate cards', () => {
  for (const [id, names] of Object.entries(studyAliases)) {
    for (const phrase of names) {
      const results = ranked(phrase)
      expect(results[0]?.id, phrase).toBe(id)
      expect(
        search(index, phrase, { saved: ['yes'] }, [id]).map((row) => row.id),
        phrase,
      ).toEqual([id])
      expect(search(index, phrase, { saved: ['yes'] }, []), phrase).toEqual([])
    }
  }
})
it.each(['id', 'en'] as const)(
  'finds the reference labels and their visual descriptions in %s',
  (lang) => {
    const packed = readIndex(config.indexFiles[lang])
    const demos = prepare(unpackIndex(packed, lang), packed.facts)
    const readings = prepareReadings(
      JSON.parse(readFileSync('public' + config.termFiles[lang], 'utf8')),
      (k) => k,
    )
    const seen = new Set<string>()
    for (const [target, label, clue] of referenceLabels) {
      for (const query of [label, clue]) {
        expect(seen.has(simpleText(query)), query).toBe(false)
        seen.add(simpleText(query))
        const options = search(demos, query, {}, [])
        if (/^[A-Z]/.test(target)) {
          expect(options, query).toHaveLength(0)
          expect(searchReadings(readings, query, {})[0]?.id, query).toBe(target)
        } else if (query === 'Column Split') {
          // The exact table operation is still first. The loading transition stays discoverable.
          expect(options.slice(0, 2).map((item) => item.id)).toEqual(['l313a', 'c629a'])
        } else {
          expect(options[0]?.id, query).toBe(target)
        }
      }
    }
    expect(seen.size).toBe(300)
    expect(search(demos, 'Pinned Heading', { saved: ['yes'] }, [])).toEqual([])
    expect(searchReadings(readings, 'Typing Dots', { letter: ['N'] })).toEqual([])
  },
  20000,
)
it('finds the additional lessons by their clues, common spellings and editorial IDs', () => {
  for (const [phrase, id] of [
    ['lazy loading', 'e300a'],
    ['H01-001', 'e300a'],
    ['skull loading', 'c304a'],
    ['skeleton loading', 'c304a'],
    ['neubrutalism', 'n06a'],
    ['Gambar latar CSS baru dimuat saat diperlukan', 'e301a'],
    ['Inbox', 'g01a'],
  ] as const)
    expect(ranked(phrase)[0]?.id, phrase).toBe(id)
  expect(ranked('tema website')).toHaveLength(92)
  expect(
    search(index, 'Gambar latar CSS baru dimuat saat diperlukan', { engines: ['gsap'] }, []),
  ).toEqual([])
})
it('counts only eligible implementations while preserving other filters', () => {
  const saved = new Set(['a01a', 'b01a'])
  for (const engine of ['', 'gsap']) {
    const options = ranked(engine)
    const picks = { engines: ['css'], trigger: ['scroll'] }
    for (const key of ['engines', 'topic', 'letter', 'trigger', 'goal', 'component', 'saved'] as const) {
      const counts = facetCounts(options, picks, saved, key, engine)
      const values = key === 'saved' ? ['yes'] : [...new Set(rows.flatMap((row) => row[key]))]
      for (const value of values) {
        const selected = { ...picks, [key]: [value] }
        const expected =
          engine && !selected.engines.includes(engine)
            ? 0
            : new Set(options.filter((r) => matches(r, selected, saved)).map((r) => r.id)).size
        expect(counts.get(value) ?? 0, key + ' ' + value).toBe(expected)
      }
    }
  }
})
describe('terms in gallery results', () => {
  const guides = prepareReadings(
    JSON.parse(readFileSync('public' + config.termFiles.id, 'utf8')),
    (letter) => letter,
  )
  it('keeps term codes distinct from longer codes with the same prefix', () => {
    for (const code of ['A08', 'B10', 'B196', 'C21']) {
      const matches = [
        ...ranked(code).map((row) => patternKey(row.id).toUpperCase()),
        ...searchReadings(guides, code.toLowerCase(), {}).map((term) => term.id),
      ]
      expect(new Set(matches)).toEqual(new Set([code]))
    }
    expect(
      ranked('C21')
        .map((row) => row.id)
        .sort(),
    ).toEqual([...Array.from({ length: 20 }, (_, i) => 'b' + (735 + i) + 'a'), 'c21a', 'c21b', 'c21c'])
  })
  it('finds text guides by alias, use case and technique without treating them as playable demos', () => {
    for (const query of ['Panel samping melekat', 'Filter katalog', 'position: sticky']) {
      expect(searchReadings(guides, query, { letter: ['A'] }).map((row) => row.id)).toContain('A11')
      expect(searchReadings(guides, query, { engines: ['motion'] })).toEqual([])
    }
    expect(searchReadings(guides, 'A11', { letter: ['B'] })).toEqual([])
    for (const { pattern, id } of features) {
      expect(searchReadings(guides, pattern, {}), pattern).toEqual([])
      expect(ranked(pattern).map((row) => row.id), pattern).toEqual([id])
    }
    expect(searchReadings(guides, 'pinned section', {})).toEqual([])
  })
})
describe('grouped gallery', () => {
  it('keeps every saved card and merges old bookmarks after a reload', () => {
    const ids = rows.map((row) => row.id)
    const stored = JSON.stringify([null, '../bad', ids[0], ...ids])
    const key = bookmarkKey('customer')
    vi.stubGlobal('localStorage', {
      getItem: (name: string) => (name === key ? stored : null),
    })
    try {
      const saved = getSaved(key)
      expect(getSaved(bookmarkKey('other'))).toEqual([])
      expect(saved).toHaveLength(ids.length)
      expect(saved).toEqual(ids)
      const kept = search(index, '', { saved: ['yes'] }, saved)
      expect(kept).toHaveLength(rows.length)
      vi.stubGlobal('localStorage', {
        getItem: () => JSON.stringify(['a03f', 'a03c', 'a03b', 'a32c', 'a32n']),
      })
      expect(getSaved(key, config.retired)).toEqual(['a03b', 'a32b', 'a32n'])
    } finally {
      vi.unstubAllGlobals()
    }
  })
  it('shows independent cards and resolves retired IDs before applying filters', () => {
    const cards = (q: string, filters = {}, saved: string[] = []) =>
      search(index, q, filters, saved).map((row) => row.id)
    expect(cards('')).toHaveLength(rows.length)
    expect(cards('A03')).toEqual(['a03a', 'a03b'])
    expect(cards('A32')).toEqual(['a32a', 'a32b', 'a32n'])
    expect(cards('a03c')).toEqual(['a03b'])
    expect(cards('a03f', { engines: ['gsap'] })).toEqual([])
    expect(cards('a32c')).toEqual(['a32b'])
    expect(cards('A01')).toEqual(['a01a', 'a01b'])
    expect(cards('A01', { engines: ['js'] })).toEqual(['a01b'])
    expect(cards('A01', { engines: ['gsap'] })).toEqual(['a01a'])
    expect(cards('A01', { saved: ['yes'] }, ['a01a', 'a01b'])).toEqual(['a01a', 'a01b'])
    expect(cards('A01', { saved: ['yes'] }, ['a01b'])).toEqual(['a01b'])
    expect(cards('a01b')).toEqual(['a01b'])
    expect(cards('kualitas gambar bertahap')[0]).toBe('c21c')
    expect(cards('preview quality ladder')[0]).toBe('c21c')
  })
  it('assigns exactly one bilingual subject to every published example', () => {
    const keys = config.components.map((c) => c.key)
    expect([...new Set(rows.map((r) => r.component))].sort()).toEqual(keys.sort())
    for (const group of config.components) {
      for (const copy of [group.id, group.en]) {
        expect(copy.trim().length).toBeGreaterThan(0)
        expect(rows.filter((r) => r.component === group.key).every((r) => r.tags.includes(copy))).toBe(
          true,
        )
      }
    }
    const buttons = rows.filter((r) => r.component === 'button')
    expect(buttons.map((r) => r.id)).toContain('c53a')
    expect(buttons.map((r) => r.id)).not.toContain('t25a')
    for (const term of ['button', 'Tombol', 'buttons']) {
      expect(new Set(ranked(term))).toEqual(new Set(buttons))
    }
    expect(queryEngine('GSAP scroll')).toBe('gsap')
    expect(queryEngine('Motion Path')).toBe('')
  })
  it('combines filters across categories and matches each scenario just once', () => {
    const scroll = search(index, '', { engines: ['gsap'], trigger: ['scroll'] }, [])
    expect(scroll.map((r) => r.id)).toContain('t01a')
    expect(new Set(ranked('gulir gsap'))).toEqual(new Set(scroll))
    expect(new Set(ranked('scroll GSAP'))).toEqual(new Set(scroll))
    const buttons = search(index, '', { component: ['button'], engines: ['js'] }, [])
    expect(new Set(ranked('JavaScript tombol'))).toEqual(new Set(buttons))
    expect(new Set(ranked('button JavaScript'))).toEqual(new Set(buttons))
    expect(
      search(index, '', { component: ['button'], engines: ['gsap'] }, [])
        .map((r) => r.id)
        .sort(),
    ).toEqual(
      rows
        .filter((r) => r.component === 'button' && r.engines.includes('gsap'))
        .map((r) => r.id)
        .sort(),
    )
    expect(ranked('gsap button').map((r) => r.id)).toEqual(
      expect.arrayContaining(['b01a', 'c53a', 'p54a', 'c70a']),
    )
    expect(
      search(
        index,
        '',
        { component: ['button', 'switch'], letter: ['B'], engines: ['js', 'gsap', 'motion'] },
        [],
      )
        .map((r) => r.id)
        .sort(),
    ).toEqual(
      rows
        .filter(
          (r) =>
            ['switch', 'button'].includes(r.component) &&
            r.letter === 'B' &&
            r.engines.some((e) => ['js', 'gsap', 'motion'].includes(e)),
        )
        .map((r) => r.id)
        .sort(),
    )
    expect(
      search(index, '', { component: ['button'], trigger: ['scroll'] }, []).map((r) => r.id),
    ).toContain('a12a')
    expect(
      search(index, '', { component: ['button'], trigger: ['scroll'], engines: ['gsap'] }, []),
    ).toHaveLength(0)
  })
  it('keeps the best search match first, with contiguous groups and global alphabetical order on request', () => {
    const matches = ranked('morph')
    const byCategory = organize(matches, (row) => row.letter)
    expect(byCategory.items[0]?.id).toBe('b01a')
    expect(byCategory.groups.map((g) => g.key)).toEqual([...new Set(matches.map((r) => r.letter))])
    const alphabetical = search(index, '', {}, [], 'az')
    expect(organize(alphabetical, () => '').items).toEqual(alphabetical)
    expect(alphabetical.map((r) => r.name)).toEqual(
      rows.map((r) => r.name).sort((a, b) => a.localeCompare(b)),
    )
    const cards = alphabetical
    expect(
      cards
        .filter((r) => r.name === '2D Texture Displacement')
        .map((r) => r.id)
        .sort(),
    ).toEqual(['e53a', 'e53d'])
    expect(cards.slice(0, 8).map((r) => r.name)).toEqual([
      '100% Stacked Bar Chart',
      '2D Texture Displacement',
      '2D Texture Displacement',
      '3D Card Zoom',
      '3D Flip Menu',
      'A-B Loop',
      'Abbreviation Expansion',
      'Abstract Expressionism',
    ])
    expect(search(index, '', {}, [], 'za').map((r) => r.name)).toEqual(
      alphabetical.map((r) => r.name).reverse(),
    )
  })
  it('carries split groups across pages without gaps, duplicates or false totals', () => {
    const all = organize(rows, (r) => r.letter, true)
    const expected = rows.toSorted((a, b) => a.letter.localeCompare(b.letter))
    expect(all.items).toEqual(expected)
    const pages = Array.from({ length: Math.ceil(expected.length / PAGE_SIZE) }, (_, i) =>
      sections(all, i + 1),
    )
    expect(pages.flat(1).flatMap((group) => group.items)).toEqual(expected)
    for (const [i, page] of pages.entries()) {
      expect(page.flatMap((group) => group.items)).toEqual(
        expected.slice(i * PAGE_SIZE, (i + 1) * PAGE_SIZE),
      )
      for (const group of page) expect(group.items.every((row) => row.letter === group.key)).toBe(true)
    }
    const large = organize(
      Array.from({ length: 83 }, (_, i) => i),
      () => 'A',
    )
    expect([1, 2, 3].map((page) => sections(large, page)[0]?.count)).toEqual([
      '1–40 / 83',
      '41–80 / 83',
      '81–83 / 83',
    ])
    expect(sections(large, 4)).toEqual([])
    expect(
      sections(
        organize([], () => ''),
        1,
      ),
    ).toEqual([])
  })
})
describe('search and editions', () => {
  it.each([
    ['GAMBAR diam  teks-jalan', 'a01a'],
    ['pinned section', 'a01a'],
    ['gambar tetap saat scroll', 'a01a'],
    ['play to pause', 'b01a'],
    ['icon berubah bentuk', 'b01a'],
    ['morph', 'b01a'],
    ['thumbnail opens into detail', 'b02a'],
    ['undo archive', 'm02a'],
    ['Outline Trace', 'b105a'],
    ['Motion Path', 'b196a'],
  ])('ranks %s', (q, id) => expect(ranked(q)[0]?.id).toBe(id))
  it.each([
    ['garis jalan saat scroll', 'line draws as you scroll', 'a03a'],
    ['latar belakang bergerak saat scroll', 'background moves on scroll', 'a05a'],
    ['menu aktif saat scroll', 'active menu follows scroll', 'a07a'],
    ['gulir ke bawah gambar geser ke samping', 'scroll down to move sideways', 'a29a'],
    ['animasi transisi halaman', 'page transition animation', 'b02a'],
    ['gambar muncul perlahan', 'photos fade into each other', 'b03a'],
    ['gambar muncul dari lingkaran', 'image opens in a circle', 'b08a'],
    ['foto disapu miring', 'diagonal picture reveal', 'b37a'],
    ['geser kanan kiri sebelum sesudah', 'drag to compare two images', 'e01a'],
    ['slide gambar berikutnya', 'next photo slide', 'e11a'],
    ['animasi klik tombol', 'ripple on click', 'c51a'],
    ['tombol ada loading', 'spinner while saving', 'c29a'],
    ['lingkaran berputar saat menunggu', 'spinning circle while waiting', 'c11a'],
    ['animasi teks mengetik', 'typing animation', 'd15a'],
    ['kilau lewat di tombol', 'shine across a button', 'p34a'],
    ['loading bentuk tabel', 'table skeleton shimmer', 'c26a'],
    ['tulisan seperti diketik', 'letters appear like typing', 'd15a'],
    ['tombol berubah jadi centang', 'copy button turns into checkmark', 'p53a'],
    ['loading bar', 'linear loader', 'c12a'],
    ['tulisan seperti tanda tangan', 'handwriting draws itself', 'd27a'],
    ['tombol ada riak', 'button ripple', 'c51a'],
    ['loading kalau internet lambat', 'delayed spinner', 'c25a'],
    ['garis mengikuti tab', 'moving tab underline', 'c65a'],
    ['huruf acak jadi kata', 'scrambled letters settle', 'd14a'],
    ['tombol ngikut kursor', 'magnetic button', 'c52a'],
    ['kartu rapat lagi setelah filter', 'grid closes gaps after filtering', 't58a'],
    ['tombol loading simpan', 'saving button spinner', 'c29a'],
    ['kartu menumpuk saat scroll', 'stacking cards on scroll', 'a10a'],
  ])('finds the same behavior from %s and %s', (id, en, target) => {
    for (const q of [id, en])
      expect(
        ranked(q)
          .slice(0, 3)
          .map((row) => row.id),
      ).toContain(target)
  })
  it('distinguishes animation names, engines and descriptions in both languages', () => {
    expect(queryEngine('Anime.js')).toBe('animejs')
    expect(queryEngine('motion.js')).toBe('motion')
    expect(queryEngine('Motion Path')).toBe('')
    expect(queryEngine('Bounded canvas')).toBe('')
    expect(ranked('Bounded canvas')[0]?.id).toBe('f46a')
    expect(ranked('Motion').map((r) => r.id)).toContain('b196a')
    for (const [query, engine] of [
      ['GSAP', 'gsap'],
      ['JS', 'js'],
      ['Anime.js', 'animejs'],
      ['animejs', 'animejs'],
      ['motion.js', 'motion'],
      ['CSS', 'css'],
      ['Animate.css', 'animatecss'],
      ['SVG.js', 'svgjs'],
      ['Tween.js', 'tweenjs'],
      ['Matter.js', 'matterjs'],
      ['Typed.js', 'typedjs'],
      ['CSS Scroll-driven Animations', 'scrollcss'],
      ['WebGL 2 / GLSL', 'glsl'],
      ['WebGL', 'webgl'],
      ['GLSL', 'glsl'],
      ['React Spring', 'spring'],
      ['AutoAnimate', 'autoanimate'],
      ['Motion.js', 'motion'],
      ['Popmotion', 'popmotion'],
      ['Theatre.js', 'theatre'],
      ['Velocity.js', 'velocity'],
      ['Mo.js', 'mojs'],
      ['Lenis', 'lenis'],
      ['Locomotive Scroll', 'locomotive'],
      ['ScrollMagic', 'scrollmagic'],
      ['Rellax.js', 'rellax'],
      ['Sal.js', 'sal'],
      ['AOS', 'aos'],
      ['Three.js', 'three'],
      ['OGL', 'ogl'],
      ['PixiJS', 'pixi'],
      ['Babylon.js', 'babylon'],
      ['Curtains.js', 'curtains'],
      ['Lottie', 'lottie'],
      ['Barba.js', 'barba'],
      ['tsParticles', 'particles'],
      ['WebGPU', 'webgpu'],
      ['Canvas 2D', 'canvas'],
      ['IntersectionObserver', 'observer'],
      ['Web Animations API', 'waapi'],
    ] as const) {
      expect(new Set(ranked(query))).toEqual(new Set(rows.filter((r) => r.engines.includes(engine))))
    }
    for (const [query, topic] of [
      ['animasi teks', 'type'],
      ['text animations', 'type'],
      ['animasi layout', 'layout'],
      ['tata letak', 'layout'],
      ['sedang dimuat', 'loading'],
      ['menunggu', 'loading'],
      ['loading', 'loading'],
      ['visual effects', 'effects'],
    ] as const) {
      expect(new Set(ranked(query))).toEqual(new Set(rows.filter((r) => r.topic === topic)))
    }
    expect(new Set(ranked('animasi untuk tombol'))).toEqual(
      new Set(rows.filter((r) => r.component === 'button')),
    )
    expect(new Set(ranked('tombol JS'))).toEqual(
      new Set(rows.filter((r) => r.component === 'button' && r.engines.includes('js'))),
    )
    expect(ranked('hurufnya acak lalu jadi kata')[0]?.id).toBe('d14a')
    for (const query of ['efek teks', 'text effects'])
      expect(new Set(ranked(query))).toEqual(new Set(rows.filter((r) => r.topic === 'type')))
    expect(new Set(ranked('animasi untuk GSAP'))).toEqual(new Set(ranked('GSAP')))
    expect(ranked('CSS loader').map((r) => r.id)).toContain('c03a')
    expect(search(index, 'GSAP', { engines: ['css'] }, [])).toEqual([])
    expect(suggestion(index, 'Pinned Section')).toBe('')
  })
  it('maps each topic name in both languages to its available examples', () => {
    for (const [key, id, en] of topics) {
      const group = rows.filter((r) => r.topic === key)
      expect(group.length).toBeGreaterThan(0)
      for (const q of [id, en]) expect(new Set(ranked(q)), q).toEqual(new Set(group))
    }
  })
  it('matches full topic or component labels with technology in either order to the same filters', () => {
    const labels = {
      js: ['JavaScript', 'JS'],
      gsap: ['GSAP'],
      css: ['CSS', 'HTML / CSS'],
      motion: ['Motion', 'Motion.js', 'motionjs'],
      animejs: ['Anime.js', 'animejs'],
      animatecss: ['Animate.css'],
      tweenjs: ['Tween.js'],
      svgjs: ['SVG.js'],
      matterjs: ['Matter.js'],
      typedjs: ['Typed.js'],
      scrollcss: ['CSS Scroll-driven Animations'],
      glsl: ['WebGL 2 / GLSL', 'GLSL'],
      webgl: ['WebGL', 'WebGL 2'],
    }
    const subjects = [
      ...topics.map(([key, id, en]) => ({ facet: 'topic' as const, key, id, en })),
      ...config.components.map((item) => ({ facet: 'component' as const, ...item })),
    ]
    for (const { facet, key, id, en } of subjects) {
      for (const q of [id, en])
        expect(new Set(ranked(q)), q).toEqual(new Set(rows.filter((row) => row[facet] === key)))
      for (const [engine, variants] of Object.entries(labels)) {
        const expected = rows
          .filter((row) => row[facet] === key && row.engines.includes(engine))
          .map((row) => row.id)
          .sort()
        for (const label of [id, en]) {
          for (const variant of variants) {
            for (const q of [label + ' ' + variant, variant + ' ' + label]) {
              expect(queryEngine(q), q).toBe(engine)
              expect(
                ranked(q)
                  .map((row) => row.id)
                  .sort(),
                q,
              ).toEqual(expected)
            }
          }
        }
      }
    }
    expect(queryEngine('Motion Path JS')).toBe('js')
    expect(queryEngine('Motion Path')).toBe('')
    expect(queryEngine('Transitions and motion')).toBe('')
    expect(queryEngine('Buttons Motion')).toBe('motion')
    expect(ranked('animasi gulir GSAP').length).toBeLessThan(ranked('gulir GSAP').length)
  })
  it('keeps every scenario discoverable by its shared pattern name and alias', () => {
    expect(ranked('Timeline')[0]?.id).toBe('l08a')
    expect(ranked('Linimasa')[0]?.id).toBe('l08a')
    const hitsByQuery = new Map<string, Row[]>()
    const counts = new Map<string, number>()
    for (const row of rows) {
      const key = patternKey(row.id)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    for (const row of rows) {
      // A pattern can have more variants than the three slots. All must be returned,
      // with the parent in the top three, and the exact scenario for specific queries.
      const pattern = patternKey(row.id)
      for (const query of [row.name, row.copy.id.alias]) {
        const hits = hitsByQuery.get(query) ?? ranked(query)
        hitsByQuery.set(query, hits)
        expect(
          hits.some((hit) => hit.id === row.id),
          query + ' / ' + row.id,
        ).toBe(true)
        expect(
          hits.slice(0, 3).map((hit) => patternKey(hit.id)),
          query,
        ).toContain(pattern)
        if ((counts.get(pattern) ?? 0) <= 3)
          expect(
            hits.slice(0, 3).map((hit) => hit.id),
            query,
          ).toContain(row.id)
      }
    }
  }, 30000)
  it.each(['id', 'en', 'key'] as const)(
    'finds every exact scenario by %s',
    (field) => {
      for (const row of rows) {
        const query = field === 'key' ? row.id : row.copy[field].title
        expect(
          ranked(query)
            .slice(0, 3)
            .map((item) => item.id),
          query,
        ).toContain(row.id)
      }
    },
    30000,
  )
  it('combines topics, components and technology without duplicates', () => {
    expect(
      search(index, '', { topic: ['loading'], component: ['button'] }, []).map((row) => row.id),
    ).toContain('c29a')
    expect(
      search(index, '', { topic: ['loading'], engines: ['gsap'] }, []).map((row) => row.id),
    ).not.toContain('c29a')
    const chosen = search(index, '', { topic: ['loading', 'button'], component: ['button'] }, [])
    expect(chosen).toEqual(
      rows.filter((row) => ['loading', 'button'].includes(row.topic) && row.component === 'button'),
    )
  })
  it('normalizes and keeps non-Latin letters', () => {
    expect(simpleText('  DÉTAIL— A 12  ')).toBe('detail a 12')
    expect(simpleText('日本語')).toBe('日本語')
    expect(ranked('(^[a+)+$').length).toBeLessThanOrEqual(rows.length)
  })
  it('keeps all words, filters and alphabetical order independent of ranking', () => {
    const query = 'section pinned'
    const expected = index
      .filter(
        ({ row, text }) =>
          row.engines.includes('gsap') && text.includes('section') && text.includes('pinned'),
      )
      .map(({ row }) => row)
      .sort((a, b) => a.name.localeCompare(b.name))
    expect(expected.length).toBeGreaterThan(0)
    expect(search(index, query, { engines: ['gsap'] }, [], 'az')).toEqual(expected)
    expect(ranked('')).toEqual(rows)
    expect(search(index, 'morph', { saved: ['yes'] }, ['b01a'])).toEqual(
      rows.filter((r) => r.id === 'b01a'),
    )
  })
  it('keeps both ends and the neighboring pages reachable in a compact pager', () => {
    expect(pageNumbers(1, 3)).toEqual([1, 2, 3])
    expect(pageNumbers(18, 32)).toEqual([1, null, 17, 18, 19, null, 32])
    for (const total of [1, 7, 8, 9, 125]) {
      for (let current = 1; current <= total; current++) {
        const pages = pageNumbers(current, total)
        const links = pages.filter((n) => n !== null)
        expect(pages.length).toBeLessThanOrEqual(7)
        expect(links).toEqual([...new Set(links)].sort((a, b) => a - b))
        expect(links[0]).toBe(1)
        expect(links.at(-1)).toBe(total)
        for (const n of [current - 1, current, current + 1])
          if (n >= 1 && n <= total) expect(links).toContain(n)
      }
    }
  })
  it('suggests without replacing', () => {
    expect(ranked('pinnd secton')).toHaveLength(0)
    expect(suggestion(index, 'pinnd secton')).toBe('Pinned Section')
    expect(suggestion(index, 'xyz')).toBe('')
  })
  it('finds both languages of facets and only available engines', () => {
    const first = rows[0]
    if (!first) throw Error('Missing test example')
    expect(ranked('gestur').find((r) => r.letter === 'F')).toBeDefined()
    expect(ranked('scrolltrigger').map((r) => r.id)).toContain('a01a')
    const results = search(index, '', { engines: ['gsap'], trigger: ['scroll'] }, [])
    expect(results.map((r) => r.id)).toContain('a01a')
    expect(results.every((row) => row.engines.includes('gsap') && row.trigger === 'scroll')).toBe(true)
    expect(results.find((r) => r.id === 'a01b')).toBeUndefined()
    expect(
      matches(
        first,
        { letter: ['F', 'A'], engines: ['gsap', 'motion'], saved: ['yes'] },
        new Set(['a01a']),
      ),
    ).toBe(true)
    expect(matches(first, { letter: ['F', 'B'], engines: ['gsap', 'motion'] }, new Set())).toBe(false)
  })
  it('keeps equivalent links clean and reversible', () => {
    expect(routes('id').detail('b01a', 'code', 'gsap')).toBe('/id/contoh/b01a?tab=code&impl=gsap')
    expect(routes('en').detail('b01a', 'usage')).toBe('/en/examples/b01a?tab=usage')
    expect(routes('en').category('G')).toBe('/en/categories/layout')
    expect(routes('id').list(2)).toBe('/id/halaman/2')
  })
  it('counts scenarios once and covers every GSAP exercise', () => {
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length)
    expect(rows.length).toBeGreaterThanOrEqual(120)
    expect(new Set(rows.map((r) => r.letter)).size).toBe(20)
    const exercises = readFileSync('tests/fixtures/gsap-exercises.md', 'utf8')
    const ids = [...exercises.matchAll(/^\| ([A-T]\d+) \| \d{2}:/gm)].map(
      (m) => m[1]?.toLowerCase() + 'a',
    )
    expect(ids).toHaveLength(24)
    for (const id of ids) expect(rows.find((r) => r.id === id)?.engines, id).toContain('gsap')
  })
  it('keeps gallery crops centered, inside the recording and at the card aspect ratio', () => {
    const regions = new Map()
    for (const row of rows) {
      for (const engine of row.engines) {
        const region = cardViewport(engine, row.id)
        if (region) regions.set(JSON.stringify(region), region)
      }
    }
    expect(regions.size).toBeGreaterThan(1)
    for (const { left, top, width, height } of regions.values()) {
      expect(left).toBeGreaterThanOrEqual(0)
      expect(top).toBeGreaterThanOrEqual(0)
      expect(2 * left + width).toBe(900)
      expect(top + height).toBeLessThanOrEqual(480)
      expect(width * 8).toBe(height * 15)
    }
    expect(cardViewport('css', 'a01a')).toBeUndefined()
    expect(cardViewport('gsap', 'a01a')).toBeUndefined()
    expect(cardViewport('motion', 'b118a')).toBeDefined()
    expect(cardViewport('js', 'c05a')).toBeUndefined()
    for (const id of ['c01a', 'c53a', 'p33a', 'p34a', 'p35a', 'i04a']) {
      const row = rows.find((item) => item.id === id)
      if (!row) throw Error('Missing control ' + id)
      for (const engine of row.engines)
        expect(cardViewport(engine, id)).toEqual({ width: 360, height: 192, left: 270, top: 144 })
    }
    for (const id of ['p25a', 'p55a', 'c57a', 'p300a', 'p345a', 'p366a', 'p380a', 'c356a']) {
      const engine = rows.find((row) => row.id === id)?.engines[0]
      if (!engine) throw Error('Missing engine for ' + id)
      expect(cardViewport(engine, id)?.width).toBeLessThanOrEqual(480)
    }
  })
  it('rejects duplicate IDs, broken translations and mismatched archives', async () => {
    const first = examples[0]
    if (!first) throw Error('Missing example fixture')
    expect(() => validate([first, first])).toThrow('Duplicate')
    const duplicate = {
      ...first,
      id: 'a01b',
      render: (t: Parameters<typeof first.render>[0]) => ({
        ...first.render(t),
        title: 'Different title',
      }),
    }
    expect(() => validate([first, duplicate])).toThrow('Duplicate demo source')
    expect(() => validate([{ ...first, render: () => ({}) }])).toThrow('missing')
    const local = localize(first, 'id')
    const def = local.alternatives[0]
    if (!def) throw Error('Missing default implementation')
    const pkg = (html: string) => buildPackage(local.summary, { ...def, html }, local.t, 'id')
    const plain = await pkg(def.html)
    expect(plain.meta.revision).not.toBe((await pkg(def.html + '<p>Test</p>')).meta.revision)
    await expect(pkg('<iframe></iframe>')).rejects.toThrow('external')
    expect(plain.meta.revision).toBe(
      rows[0] &&
        JSON.parse(readFileSync('public/library/id/a01a/' + rows[0].copy.id.version + '.json', 'utf8'))
          .implementations[0].revision,
    )
  })
})
describe('private boards', () => {
  it('drops private content and unidentified fields before sharing', () => {
    const item = {
      id: 'a01a',
      locale: 'id' as const,
      revision: 'abcde1234567',
      engine: 'css',
      reason: 'context',
      note: 'secret',
      owner_id: 'hidden',
    }
    const result = publicItems({ title: 'My board', items: [item] })
    expect(result.items[0]).toEqual({
      id: 'a01a',
      locale: 'id',
      revision: 'abcde1234567',
      engine: 'css',
      reason: 'context',
    })
  })
  it('keeps six-month and yearly terms anchored across leap dates', () => {
    const august = new Date('2026-08-31T04:00Z')
    expect(boundary(august, 6).toISOString()).toBe('2027-02-28T04:00:00.000Z')
    expect(boundary(august, 12).toISOString()).toBe('2027-08-31T04:00:00.000Z')
    const leap = new Date('2028-02-29T03:15Z')
    expect(boundary(leap, 12).toISOString()).toBe('2029-02-28T03:15:00.000Z')
    expect(boundary(leap, 48).toISOString()).toBe('2032-02-29T03:15:00.000Z')
  })
  it('retains the original calendar date across leap and short months in Jakarta', () => {
    const january = new Date('2028-01-30T18:30:00Z')
    expect(boundary(january, 1).toISOString()).toBe('2028-02-28T18:30:00.000Z')
    expect(boundary(january, 2).toISOString()).toBe('2028-03-30T18:30:00.000Z')
    expect(boundary(new Date('2026-01-31T06:00Z'), 1).toISOString()).toBe('2026-02-28T06:00:00.000Z')
  })
})
