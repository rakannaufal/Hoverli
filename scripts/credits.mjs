import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { lessonRuntime } from './bundles.mjs'
import { dependencyTree, packageName, runtimeFiles } from './manifest.mjs'
import { engines } from '../examples/engines.mjs'

const read = (path) => readFileSync(path, 'utf8')
const notices = new Map()
const binaries = new Map()

// Resolve the same lockfile tree as the exercise, including nested versions.
function packageTerms(path, info) {
  const { name, version, license } = JSON.parse(read(path + '/package.json'))
  assert.equal(info.version, version, path)
  assert.equal(info.license, license, path)
  if (name === 'gsap') {
    assert.match(license, /gsap.com\/standard-license/)
    const header = read(path + '/dist/gsap.min.js').match(/^\/\*![\s\S]+?\*\//)?.[0]
    assert.ok(header?.includes('GreenSock') && header.includes('standard-license'))
    return header
  }
  const dual = name === 'scrollmagic' && license === '(MIT OR GPL-3.0+)'
  assert.ok(dual || ['MIT', '0BSD', 'Unlicense'].includes(license), 'Review license ' + path)
  const file = readdirSync(path).find((item) => /^license(\.md|\.txt)?$/i.test(item))
  const text =
    name === 'locomotive-scroll' && version === '5.1.2'
      ? read('examples/licenses/locomotive-scroll.txt')
      : file && read(path + '/' + file)
  assert.ok(text?.trim(), 'Missing license ' + path)
  return name + ' ' + version + ' · ' + (dual ? 'MIT' : license) + '\n' + text
}

export function termsFor(engine) {
  if (notices.has(engine)) return notices.get(engine)
  const dependency = packageName(engine)
  const text = dependency
    ? [
        ...new Set(
          Object.entries(dependencyTree(dependency)).map(([path, info]) => packageTerms(path, info)),
        ),
      ].join('\n')
    : lessonRuntime(engine)?.notices
  notices.set(engine, text)
  return text
}

export function noticeDocument() {
  const lines = [
    'Hoverli · Pemberitahuan pihak ketiga / Third-party notices',
    'Pustaka, plugin, dan font mengikuti lisensi masing-masing.',
    'Each library, plugin and font retains its own terms. GSAP plugins retain their original notices.',
    'https://gsap.com/community/standard-license/',
    'Plus Jakarta Sans · SIL Open Font License 1.1\n' + read('public/fonts/OFL.txt'),
    'Astro · ' +
      JSON.parse(read('node_modules/astro/package.json')).version +
      '\n' +
      read('node_modules/astro/LICENSE'),
  ]
  for (const engine of Object.keys(engines)) {
    const text = termsFor(engine)
    if (text) lines.push('=== ' + engines[engine] + ' ===\n' + text)
  }
  return lines.join('\n\n') + '\n'
}

// Attach notices only to served copies. ZIPs have their own LICENSE.txt and immutable revisions.
export function creditedFile(engine, file, original) {
  const key = engine + '/' + file
  if (binaries.has(key)) return binaries.get(key)
  const body = original || readFileSync('node_modules/' + file)
  const text = termsFor(engine)
  assert.ok(text && (original || runtimeFiles[engine]), key)
  if (engine === 'gsap') assert.match(body.toString('utf8', 0, 640), /GreenSock[\s\S]+standard-license/)
  const bytes =
    engine === 'gsap'
      ? body
      : Buffer.concat([Buffer.from('/*!\n' + text.replaceAll('*/', '* /') + '\n*/\n'), body])
  const result = {
    bytes,
    extra: gzipSync(bytes, { level: 9 }).length - gzipSync(body, { level: 9 }).length,
  }
  binaries.set(key, result)
  return result
}
