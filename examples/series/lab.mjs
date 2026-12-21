// A lab pairs an operation with a subject that changes its geometry or behavior.
// Keep the parent catalog code and the first scenario suffix explicit and stable.
export function lab(rows, subjects, make) {
  return rows.flatMap(([start, ...operation]) =>
    subjects.map((subject, index) => {
      const suffix = String.fromCharCode(start.charCodeAt(start.length - 1) + index)
      if (suffix > 'z') throw Error('No free scenario suffix: ' + start)
      const demo = make(start.slice(0, -1) + suffix, operation, subject, index)
      // Each row defines one operation. Its subjects supply interchangeable artwork.
      return { ...demo, motion: start }
    }),
  )
}
export function pair(a, b, sep = ' · ') {
  const [id, en] = a.split('|'),
    [second, other] = b.split('|')
  if (!id || !en || !second || !other) throw Error('Missing translation ' + a + ' / ' + b)
  return id + sep + second + '|' + en + sep + other
}
