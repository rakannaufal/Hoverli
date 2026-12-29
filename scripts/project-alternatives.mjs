import assert from 'node:assert/strict'

const paths = ['id/keyboard', 'id/touch', 'en/keyboard', 'en/touch']

// Evidence belongs to the exact implementation and its two shipped revisions.
export function recordAlternatives(batch, entries, results) {
  const pending = new Map()
  for (const { id, engine, locale, revision, trigger, mode, outcome } of results) {
    const entry = entries.get(locale + '-' + id)?.detail
    assert.ok(entry && entry.trigger === trigger && ['drag', 'hover'].includes(trigger), id)
    const revisions = ['id', 'en'].map(
      (lang) =>
        entries.get(lang + '-' + id).detail.implementations.find((m) => m.engine === engine)?.revision,
    )
    const key = [id, engine, ...revisions].join('/')
    const path = locale + '/' + mode
    assert.ok(
      paths.includes(path) &&
        revisions.every(Boolean) &&
        revision === revisions[locale === 'id' ? 0 : 1],
      'Unexpected revision or input: ' + key,
    )
    assert.ok(
      batch[key]?.both && typeof outcome === 'string' && outcome.trim(),
      'Missing evidence: ' + key,
    )
    if (!pending.has(key)) pending.set(key, { trigger, outcomes: {} })
    const proof = pending.get(key)
    assert.ok(
      trigger === proof.trigger && !Object.hasOwn(proof.outcomes, path),
      'Duplicate or mismatched result: ' + key,
    )
    proof.outcomes[path] = outcome
  }
  assert.equal(pending.size, Object.keys(batch).length, 'Provide every selected alternative')
  for (const [key, alternative] of pending) {
    const record = { ...batch[key], alternative }
    assert.ok(hasAlternative(record, alternative.trigger), 'Incomplete alternative: ' + key)
    batch[key] = record
  }
}

export function hasAlternative(proof, trigger) {
  return (
    ['drag', 'hover'].includes(trigger) &&
    proof?.both === true &&
    proof.alternative?.trigger === trigger &&
    ['mobile', 'keyboard'].every((mode) => proof.devices?.includes(mode)) &&
    paths.every((path) => {
      const outcome = proof.alternative.outcomes?.[path]
      return typeof outcome === 'string' && outcome.trim().length > 0
    })
  )
}
