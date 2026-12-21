import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { performance } from 'node:perf_hooks'

const base = URL.parse(process.env.TEST_URL || 'http://localhost:4321')
assert.ok(
  base &&
    ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname) &&
    ['http:', 'https:'].includes(base.protocol) &&
    base.href === base.origin + '/',
  'TEST_URL must be a loopback HTTP(S) origin',
)

const assets = await readdir('dist/client/_astro')
const css = assets.find((name) => /^[\w.-]+\.[\w-]{8}\.css$/.test(name))
const js = assets.find((name) => /^[\w.-]+\.[\w-]{8}\.js$/.test(name))
const index = (await readdir('dist/client/library')).find((name) =>
  /^index-[a-f0-9]{12}\.json$/.test(name),
)
const example = '/library/id/a01a/'
const detail = (await readdir('dist/client' + example)).find((name) => /^[a-f0-9]{12}\.json$/.test(name))
assert.ok(css && js && index && detail, 'Build the gallery first')
const { revision } = JSON.parse(await readFile('dist/client' + example + detail, 'utf8'))
  .implementations[0]
assert.match(revision, /^[a-f0-9]{12}$/)
const folder = example + revision + '/'
const cases = [
  ['/id'],
  ['/en'],
  ['/id/galeri'],
  ['/robots.txt'],
  ['/_astro/' + css],
  ['/_astro/' + js],
  ['/library/' + index],
  [example + detail],
  [folder + 'card.webp'],
  [folder + 'preview.mp4', 'range'],
  [folder + 'a01a.zip'],
  [folder + 'poster.webp', 'head'],
]
const steps = [1, 4, 12, 24]
const total = 1632
const perStep = total / steps.length
const deadline = AbortSignal.timeout(120000)

async function measure([path, mode]) {
  const start = performance.now()
  let error
  try {
    const range = mode === 'range'
    const res = await fetch(new URL(path, base), {
      method: mode === 'head' ? 'HEAD' : 'GET',
      headers: range
        ? { range: 'bytes=0-31', 'accept-encoding': 'identity' }
        : { 'accept-encoding': 'gzip' },
      redirect: 'manual',
      signal: AbortSignal.any([deadline, AbortSignal.timeout(3000)]),
    })
    const bytes = (await res.arrayBuffer()).byteLength
    if (res.status !== (range ? 206 : 200)) error = 'http_' + res.status
    else if (range && (!/^bytes 0-31\/\d+$/.test(res.headers.get('content-range')) || bytes !== 32))
      error = 'range'
    else if ((mode === 'head') !== (bytes === 0)) error = 'body'
    else if (res.headers.has('set-cookie') || /private|no-store/i.test(res.headers.get('cache-control')))
      error = 'private'
  } catch (cause) {
    error = cause?.name === 'TimeoutError' ? 'timeout' : 'network'
  }
  return { ms: performance.now() - start, error }
}

function metrics(samples, elapsed) {
  const sorted = samples.map(({ ms }) => ms).sort((a, b) => a - b)
  const percentile = (p) =>
    sorted.length ? Number(sorted[Math.ceil(sorted.length * p) - 1].toFixed(2)) : null
  const failures = samples.filter(({ error }) => error)
  return {
    requests: samples.length,
    errors: failures.length,
    elapsedMs: Math.round(elapsed),
    throughputPerSecond: Number(((samples.length * 1000) / elapsed).toFixed(2)),
    p95Ms: percentile(0.95),
    p99Ms: percentile(0.99),
    errorTypes: failures.reduce((counts, { error }) => {
      counts[error] = (counts[error] || 0) + 1
      return counts
    }, {}),
  }
}

const samples = []
const phases = []
const started = performance.now()
for (const concurrency of steps) {
  const phaseStart = performance.now()
  const phase = []
  let next = 0
  async function worker() {
    while (!deadline.aborted && next < perStep) {
      const test = cases[next++ % cases.length]
      phase.push(await measure(test))
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker))
  phases.push({ concurrency, ...metrics(phase, performance.now() - phaseStart) })
  samples.push(...phase)
  if (deadline.aborted || phase.some(({ error }) => error)) break
}

const summary = {
  target: base.origin,
  planned: total,
  ...metrics(samples, performance.now() - started),
  phases,
}
console.log(JSON.stringify(summary, null, 2))
assert.equal(summary.errors, 0, 'Unexpected response or connection failure')
assert.equal(summary.requests, total, 'Capacity test stopped early')
