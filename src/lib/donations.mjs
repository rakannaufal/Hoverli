const providers = new Map([
  ['trakteer.id', 'Trakteer'],
  ['saweria.co', 'Saweria'],
  ['ko-fi.com', 'Ko-fi'],
])

// Accept only a public creator profile. No embedded checkout or tracking parameters.
export function donationProfile(value) {
  if (typeof value !== 'string') return null
  const match = /^https:\/\/([a-z.-]+)\/([A-Za-z0-9_][A-Za-z0-9_-]{0,63})\/?$/.exec(value.trim())
  if (!match) return null
  const [, host, profile] = match
  const provider = providers.get(host)
  return provider ? { provider, url: `https://${host}/${profile}` } : null
}
