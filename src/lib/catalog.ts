import { engines, imageFor, routes, simpleText, zipFor, type Locale, type Detail } from './shared'

type Dataset = {
  entries: Array<{ detail: Detail; version: string }>
  categories: Array<{ letter: string; name: string; url: string; count: number }>
}
export const PAGE_LIMIT = 40
export const DEFAULT_LIMIT = 12
export const RATE_LIMIT = 120

export function catalog(lang: Locale, data: Dataset) {
  const u = routes(lang)
  const categories = data.categories.map(({ letter: code, name, url }) => ({
    code,
    name,
    count: data.entries.filter(({ detail }) => detail.letter === code).length,
    url,
  }))
  const examples = data.entries.map(({ detail: d, version }) => {
    const summary = {
      id: d.id,
      name: d.name,
      title: d.title,
      category: d.letter,
      mode: d.previewMode,
      engines: d.implementations.map((i) => i.engine),
      url: u.detail(d.id),
    }
    const searchable = simpleText([d.id, d.name, d.title, d.alias, d.description, d.where].join(' '))
    return { summary, searchable, d, version }
  })
  const details = new Map(examples.map((row) => [row.d.id, row]))
  function get(resource: string, params: URLSearchParams) {
    const invalid = (field: string) => ({ status: 400, body: { error: 'invalid_parameter', field } })
    const missing = { status: 404, body: { error: 'not_found' } }
    if (
      !['examples', 'categories'].includes(resource) &&
      !/^examples\/[a-t]\d{2,3}[a-z]$/.test(resource)
    )
      return missing
    const allowed =
      resource === 'examples' ? ['lang', 'category', 'engine', 'q', 'page', 'limit'] : ['lang']
    for (const key of params.keys()) {
      if (!allowed.includes(key)) return invalid('query')
      if (params.getAll(key).length !== 1) return invalid(key)
    }
    if (resource === 'categories')
      return { status: 200, body: { lang, total: categories.length, items: categories } }
    if (resource !== 'examples') {
      const row = details.get(resource.slice('examples/'.length))
      if (!row) return missing
      const { summary, d, version } = row
      return {
        status: 200,
        body: {
          lang,
          ...summary,
          version,
          description: d.description,
          trigger: d.trigger,
          instruction: d.instruction,
          usage: {
            where: d.where,
            why: d.why,
            caution: d.caution,
            alternative: d.alt,
            accessibility: d.access,
          },
          implementations: d.implementations.map((i) => ({
            engine: i.engine,
            spec: i.spec,
            revision: i.revision,
            code: u.detail(d.id, 'code', i.engine),
            poster: imageFor(d, i),
            zip: zipFor(d, i),
            license: i.license,
          })),
        },
      }
    }
    const cat = params.get('category'),
      engine = params.get('engine'),
      query = params.get('q')
    const page = params.get('page') ?? '1',
      limit = params.get('limit') ?? String(DEFAULT_LIMIT)
    if (cat !== null && !categories.some((c) => c.code === cat)) return invalid('category')
    if (engine !== null && !Object.hasOwn(engines, engine)) return invalid('engine')
    if (!/^[1-9]\d{0,3}$/.test(page)) return invalid('page')
    if (!/^[1-9]\d?$/.test(limit) || Number(limit) > PAGE_LIMIT) return invalid('limit')
    if (query !== null && (query.length > 80 || !simpleText(query))) return invalid('q')
    const terms = query ? simpleText(query).split(' ') : []
    const found = examples.filter(
      ({ summary, searchable }) =>
        (!cat || cat === summary.category) &&
        (!engine || summary.engines.includes(engine)) &&
        terms.every((word) => searchable.includes(word)),
    )
    const start = (Number(page) - 1) * Number(limit)
    return {
      status: 200,
      body: {
        lang,
        total: found.length,
        page: Number(page),
        limit: Number(limit),
        items: found.slice(start, start + Number(limit)).map((row) => row.summary),
      },
    }
  }
  return get
}

// The loopback server is a single process. A multi-instance release needs a shared quota.
export function requestWindow(maximum = RATE_LIMIT) {
  const clients = new Map<string, number>()
  let deadline = 0
  return (address: string, now = Date.now()) => {
    if (now >= deadline) {
      clients.clear()
      deadline = now + 60000
    }
    const count = clients.get(address) ?? 0
    if (count >= maximum || (!count && clients.size >= 4096))
      return Math.max(1, Math.ceil((deadline - now) / 1000))
    clients.set(address, count + 1)
    return 0
  }
}
