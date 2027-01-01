import { patternKey } from './pattern-key.mjs'
// Nearby values compress together. Only the selected language needs file revisions.
const keys = [
  'id',
  'name',
  'aliases',
  'topic',
  'glyph',
  'component',
  'componentOrder',
  'tags',
  'goal',
  'trigger',
  'engines',
]
const details = ['description', 'version', 'revisions']
// Keep all 48 bits per content hash. Packing a column in a single pass also
// avoids thousands of short-lived allocations when opening the gallery.
const hex = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'))
function encodeHashes(hashes) {
  const source = hashes.join('')
  if (!/^[a-f0-9]+$/.test(source) || source.length !== 12 * hashes.length)
    throw Error('Invalid content hash')
  let binary = ''
  for (let i = 0; i < source.length; i += 2)
    binary += String.fromCharCode(Number.parseInt(source.slice(i, i + 2), 16))
  return btoa(binary)
}
function decodeHashes(source, count) {
  if (typeof source !== 'string' || source.length !== count * 8 || /[^A-Za-z0-9+/]/.test(source))
    throw Error('Incomplete gallery index')
  const bytes = atob(source)
  return Array.from({ length: count }, (_, i) => {
    let value = ''
    for (let j = 0; j < 6; j++) value += hex[bytes.charCodeAt(i * 6 + j)]
    return value
  })
}

export function packIndex(rows, lang) {
  const fields = Object.fromEntries(keys.map((key) => [key, rows.map((row) => row[key])]))
  for (const key of details) fields[key] = rows.map((row) => row.copy[lang][key])
  fields.alias = rows.map((row) => row.copy.id.alias)
  fields.idTitle = rows.map((row) => row.copy.id.title)
  fields.enTitle = rows.map((row) => row.copy.en.title)
  // Most entries retain insertion order. Delta coding avoids shipping thousands
  // of distinct, sequential integers. Keep the original order on round trip.
  fields.componentOrder = fields.componentOrder.map((order, i) => order - i)
  fields.version = encodeHashes(fields.version)
  fields.revisions = encodeHashes(fields.revisions.flat())
  for (const key of ['tags', 'description', 'alias', 'name']) {
    const first = new Map()
    fields[key] = fields[key].map((value, i) => {
      if (first.has(value)) return first.get(value)
      first.set(value, i)
      return value
    })
  }
  // Store repeated bilingual fragments once. A missing fragment is an explicit
  // reference to this row's alias, a single-element array holds the variable part.
  for (let i = 0; i < rows.length; i++) {
    const { name, copy } = rows[i]
    if (fields.idTitle[i] === copy.id.alias) fields.idTitle[i] = null
    const suffix = ' · ' + name
    if (fields.enTitle[i].endsWith(suffix))
      fields.enTitle[i] = [fields.enTitle[i].slice(0, -suffix.length)]
    const description = fields.description[i]
    if (description === copy.id.alias) fields.description[i] = null
    else if (typeof description === 'string' && description.startsWith(name + ' for '))
      fields.description[i] = [description.slice(name.length + 5)]
  }
  return fields
}

export function unpackIndex(fields, lang) {
  const count = fields?.id?.length
  if (
    !count ||
    ![...keys, 'description', 'alias', 'idTitle', 'enTitle'].every(
      (key) => Array.isArray(fields[key]) && fields[key].length === count,
    )
  )
    throw Error('Incomplete gallery index')
  const data = { ...fields }
  data.version =
    fields.version === undefined && fields.versions
      ? Array(count).fill('')
      : decodeHashes(fields.version, count)
  const countAssets = fields.engines.flat().length
  const inline = fields.media ? Math.min(inlineMedia, countAssets) : countAssets
  const revisions = decodeHashes(fields.revisions, inline)
  if (
    fields.media &&
    (fields.media.length !== Math.ceil((countAssets - inline) / versionBlock) ||
      !fields.media.every((path) => /^\/library\/versions-[a-f0-9]{12}\.json$/.test(path)))
  )
    throw Error('Incomplete gallery index')
  let next = 0
  data.revisions = fields.engines.map((engines, i) => {
    const start = next
    next += engines.length
    if (start >= inline) {
      const later = []
      pendingMedia.set(later, {
        paths: fields.media,
        index: start - inline,
        engines,
        id: fields.id[i],
        lang,
      })
      return later
    }
    if (next > inline) throw Error('Split media entry')
    return revisions.slice(start, next)
  })
  for (const key of ['tags', 'alias', 'name', 'description']) {
    const column = []
    fields[key].forEach((value, i) => {
      if (key === 'description') {
        if (value === null) value = data.alias[i]
        else if (fragment(value)) value = data.name[i] + ' for ' + value[0]
      }
      if (typeof value === 'string') column.push(value)
      else if (
        Number.isInteger(value) &&
        value >= 0 &&
        value < i &&
        !Number.isInteger(fields[key][value])
      )
        column.push(column[value])
      else throw Error('Incomplete gallery index')
    })
    data[key] = column
  }
  const applications = new Map(fields.facts?.map(([id, use]) => [id.toLowerCase(), use]))
  return fields.id.map((id, i) => {
    const title = fields.idTitle[i] === null ? data.alias[i] : fields.idTitle[i]
    const en = fields.enTitle[i]
    const translated = fragment(en) ? en[0] + ' · ' + data.name[i] : en
    if (typeof title !== 'string' || typeof translated !== 'string')
      throw Error('Incomplete gallery index')
    const row = {
      letter: patternKey(id).charAt(0).toUpperCase(),
      copy: {
        id: { title, alias: data.alias[i] },
        en: { title: translated, alias: data.name[i] },
      },
    }
    for (const key of keys) row[key] = data[key][i]
    row.componentOrder += i
    for (const key of details) row.copy[lang][key] = data[key][i]
    row.copy[lang].where = applications.get(patternKey(id))
    return row
  })
}

function fragment(value) {
  return Array.isArray(value) && value.length === 1 && typeof value[0] === 'string'
}

// Store each unique phrase once, then refer to its ordinal within the dictionary.
function dictionary(values) {
  const seen = new Map()
  return values.map((s) => {
    if (seen.has(s)) return seen.get(s)
    seen.set(s, seen.size)
    return s
  })
}
function expand(values) {
  const seen = []
  return values.map((s) => {
    if (typeof s === 'string') {
      seen.push(s)
      return s
    }
    if (!Number.isInteger(s) || !seen[s]) throw Error('Incomplete gallery index')
    return seen[s]
  })
}
function nextID(id, code) {
  if (!id) return ''
  if (code === '+') return id[0] + String(Number(id.slice(1, -1)) + 1).padStart(2, '0') + 'a'
  return id.slice(0, -1) + String.fromCharCode(id.charCodeAt(id.length - 1) + 1)
}
function nextAlias(text) {
  return /^H\d\d-\d{3} /.test(text)
    ? text.slice(0, 4) + String(Number(text.slice(4, 7)) + 1).padStart(3, '0')
    : ''
}

// Group by stable pattern ID, not by scenario or by adjacent rows. Scenario
// subtitles often repeat across unrelated patterns, so compress each half separately.
export function compactIndex(packed, versions) {
  const { version: _version, facts, ...data } = packed
  const terms = new Map(facts.map(([id, ...rest]) => [id.toLowerCase(), rest]))
  const first = new Map()
  data.id = packed.id.map((id, i) => {
    const pattern = patternKey(id)
    if (!first.has(pattern)) first.set(pattern, i)
    const prev = packed.id[i - 1]
    return nextID(prev, '+') === id ? '+' : nextID(prev, '=') === id ? '=' : id
  })
  data.aliases = packed.aliases.map((s, i) => {
    // Most standalone lessons start their keywords with the exact pattern name.
    // A two-element tuple distinguishes these from sequential Hxx aliases.
    const name = packed.name[i]
    if (typeof name === 'string' && s.startsWith(name)) return [0, s.slice(name.length)]
    const prefix = nextAlias(packed.aliases[i - 1])
    return prefix && s.startsWith(prefix) ? [s.slice(prefix.length)] : s
  })
  for (const key of ['name', 'description', 'alias'])
    data[key] = Array.from(first.values(), (i) => packed[key][i])
  const uses = Array.from(first.keys(), (id) => terms.get(id)[0])
  // A large group uses “<name> for <use case>”. Reference the existing
  // localized value only when it reproduces the exact original string.
  data.description = data.description.map((value, i) =>
    fragment(value) && value[0] === uses[i].toLowerCase() ? false : value,
  )
  data.uses = dictionary(uses)
  data.tools = dictionary(Array.from(first.keys(), (id) => terms.get(id)[1]))
  for (const key of ['idTitle', 'enTitle']) {
    const left = [],
      right = []
    const single = packed[key].map((s) => {
      if (typeof s !== 'string' || !s.includes(' · ')) return s
      const split = s.indexOf(' · ')
      left.push(s.slice(0, split))
      right.push(s.slice(split + 3))
      return 0
    })
    data[key] = [single, dictionary(left), dictionary(right)]
  }
  return { ...data, facts: facts.filter((row) => row.length === 6), versions, parts: [] }
}

export function expandIndex(data) {
  const { versions: _versions, parts: _parts, uses, tools, ...fields } = data
  const first = new Map()
  const primary = []
  const ids = [],
    aliases = []
  for (const [i, code] of data.id.entries()) {
    const id = code === '+' || code === '=' ? nextID(ids[i - 1], code) : code
    ids.push(id)
    const pattern = patternKey(id)
    if (!first.has(pattern)) first.set(pattern, i)
    primary.push(first.get(pattern))
  }
  fields.id = ids
  fields.aliases = aliases
  const application = expand(uses),
    technique = expand(tools)
  for (const key of ['name', 'description', 'alias']) {
    let next = 0
    fields[key] = primary.map((index, i) => {
      if (index !== i) return index
      const value = data[key][next]
      const reference = key === 'description' && value === false
      if (reference && !application[next]) throw Error('Incomplete gallery index')
      const result = reference ? [application[next].toLowerCase()] : value
      next++
      return result
    })
    if (next !== data[key].length) throw Error('Incomplete gallery index')
  }
  for (const [i, value] of data.aliases.entries()) {
    if (typeof value === 'string') aliases.push(value)
    else if (fragment(value)) aliases.push(nextAlias(aliases[i - 1]) + value[0])
    else if (Array.isArray(value) && value.length === 2 && value[0] === 0 &&
      typeof value[1] === 'string' && typeof fields.name[i] === 'string')
      aliases.push(fields.name[i] + value[1])
    else throw Error('Incomplete gallery index')
  }
  fields.facts = Array.from(first.keys(), (id, i) => [
    id.toUpperCase(),
    application[i],
    technique[i],
  ]).concat(data.facts)
  for (const key of ['idTitle', 'enTitle']) {
    const [single, a, b] = data[key]
    const left = expand(a),
      right = expand(b)
    let i = 0
    fields[key] = single.map((s) => (s === 0 ? left[i] + ' · ' + right[i++] : s))
    if (i !== left.length || i !== right.length) throw Error('Incomplete gallery index')
  }
  return fields
}

/** @param {string} path @param {AbortSignal} [signal] */
export async function loadIndex(path, signal = undefined) {
  const response = await fetch(path, { signal })
  if (!response.ok) throw Error('Gallery index unavailable')
  const data = await response.json()
  return { ...expandIndex(data), versions: data.versions }
}

export const versionBlock = 512
// Early rows include every multi-engine demo. Remaining media IDs are random
// bytes and compress poorly. Load just the blocks used by the visible cards.
export const inlineMedia = 128
const pendingMedia = new WeakMap()
const mediaCache = new Map()
export function hasRevisions(revisions, count) {
  return (
    pendingMedia.get(revisions)?.engines.length === count ||
    (revisions.length === count && revisions.every((value) => /^[0-9a-f]{12}$/.test(value)))
  )
}
export async function resolveRevisions(revisions) {
  const entry = pendingMedia.get(revisions)
  if (!entry) return revisions
  const { paths, index, engines, lang, id } = entry
  const path = paths[Math.floor(index / versionBlock)]
  if (!mediaCache.has(path)) {
    mediaCache.set(
      path,
      readBlock(path).catch((error) => {
        mediaCache.delete(path)
        throw error
      }),
    )
  }
  let hashes
  try {
    const block = await mediaCache.get(path)
    const offset = (index % versionBlock) * 8
    hashes = decodeHashes(block.slice(offset, offset + engines.length * 8), engines.length)
  } catch (error) {
    if (!(error instanceof MissingBlock)) throw error
    const choice = await currentChoice(lang, id)
    hashes = engines.map((engine) => choice[4][choice[3].indexOf(engine)])
    if (hashes.some((hash) => !/^[a-f0-9]{12}$/.test(hash))) throw error
  }
  if (pendingMedia.delete(revisions)) revisions.push(...hashes)
  return revisions
}

class MissingBlock extends Error {}

// A tab can outlive a release. Only recover missing files, never a failed integrity check.
// Look up the exact ID and engine, since row offsets can change between releases.
const currentChoices = new Map()
async function currentChoice(lang, id) {
  if (!currentChoices.has(lang)) {
    const load = async () => {
      const signal = AbortSignal.timeout(15000)
      const response = await fetch('/library/current.json', { cache: 'no-cache', signal })
      if (!response.ok) throw Error('Gallery unavailable')
      const path = (await response.json())[lang]
      if (!/^\/library\/choices-[a-f0-9]{12}\.json$/.test(path)) throw Error('Invalid gallery')
      const choices = await verifiedJSON(path, signal)
      return new Map(choices.map((choice) => [choice[0], choice]))
    }
    currentChoices.set(
      lang,
      load().catch((error) => {
        currentChoices.delete(lang)
        throw error
      }),
    )
  }
  const choice = (await currentChoices.get(lang)).get(id)
  if (!choice || !/^[0-9a-f]{12}$/.test(choice[2])) throw Error('Missing demo')
  return choice
}

async function readBlock(path, signal = undefined) {
  if (!/^\/library\/versions-[0-9a-f]{12}\.json$/.test(path)) throw Error('Invalid version block')
  try {
    return await verifiedJSON(path, signal)
  } catch (error) {
    if (signal?.aborted || !(error instanceof TypeError || error instanceof TemporaryFailure)) throw error
    return verifiedJSON(path, signal)
  }
}

class TemporaryFailure extends Error {}

async function verifiedJSON(path, signal) {
  const response = await fetch(path, { signal })
  if (response.status === 404 || response.status === 410) throw new MissingBlock()
  if (response.status >= 500) throw new TemporaryFailure()
  if (!response.ok) throw Error('Missing version block')
  const text = await response.text()
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  const hash = Array.from(new Uint8Array(digest, 0, 6), (n) => hex[n]).join('')
  if (!path.includes(hash)) throw Error('Wrong version block')
  return JSON.parse(text)
}

export async function loadVersion(paths, index, signal, lang = '', id = '') {
  const path = paths[Math.floor(index / versionBlock)]
  let block
  try {
    block = await readBlock(path, signal)
  } catch (error) {
    if (!(error instanceof MissingBlock) || !lang || !id) throw error
    const choice = await currentChoice(lang, id)
    signal?.throwIfAborted()
    return choice[2]
  }
  const offset = (index % versionBlock) * 8
  const [version] = decodeHashes(block.slice(offset, offset + 8), 1)
  if (!version) throw Error('Missing version')
  return version
}
