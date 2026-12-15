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
const details = ['description', 'where', 'version', 'revisions']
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
  return fields
}

export function unpackIndex(fields, lang) {
  const count = fields?.id?.length
  if (
    !count ||
    ![...keys, 'description', 'where', 'alias', 'idTitle', 'enTitle'].every(
      (key) => Array.isArray(fields[key]) && fields[key].length === count,
    )
  )
    throw Error('Incomplete gallery index')
  const data = { ...fields }
  data.version = decodeHashes(fields.version, count)
  const revisions = decodeHashes(fields.revisions, fields.engines.flat().length)
  let next = 0
  data.revisions = fields.engines.map((engines) => {
    const start = next
    next += engines.length
    return revisions.slice(start, next)
  })
  for (const key of ['tags', 'description', 'alias', 'name']) {
    data[key] = fields[key].map((value, i) => {
      if (typeof value === 'string') return value
      if (!Number.isInteger(value) || value < 0 || value >= i || typeof fields[key][value] !== 'string')
        throw Error('Incomplete gallery index')
      return fields[key][value]
    })
  }
  return fields.id.map((id, i) => {
    const row = {
      letter: id.charAt(0).toUpperCase(),
      copy: {
        id: { title: fields.idTitle[i], alias: data.alias[i] },
        en: { title: fields.enTitle[i], alias: data.name[i] },
      },
    }
    for (const key of keys) row[key] = data[key][i]
    row.componentOrder += i
    for (const key of details) row.copy[lang][key] = data[key][i]
    return row
  })
}
