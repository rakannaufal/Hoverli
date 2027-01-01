import { patternKey } from '../src/lib/pattern-key.mjs'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'
import { unzipSync } from 'fflate'
import sharp from 'sharp'
import { routes, PAGE_SIZE, zipFor, imageFor } from '../src/lib/shared.ts'

import { expected } from '../tests/catalog-release.mjs'
import { unpackIndex } from '../src/lib/search-index.mjs'
import { readIndex, searchBudget } from './read-index.mjs'
import { proEnabled } from '../src/lib/features.mjs'
import { noticeDocument, termsFor } from './credits.mjs'
import { runtimeFiles } from './manifest.mjs'
import { marks as technologyMarks } from '../src/lib/technology-marks.ts'
import { engines } from '../examples/engines.mjs'
import { siteName, socialLinks } from '../src/lib/brand.mjs'
import { previewBrandFiles, showPreviewBrandMarks } from './brand-policy.mjs'
import { assertNoPreviewBrandFiles, assertNoPreviewBrandMarkup } from './rights.mjs'

const out = 'dist/client'
const previewBrandMarks = showPreviewBrandMarks(process.env.GUIDE_RELEASE)
const bytes = (path) => readFileSync(path)
const read = (path) => bytes(path).toString('utf8')
const json = (path) => JSON.parse(read(path))
const sha = (data) => createHash('sha256').update(data).digest('hex')
const revision = (data) => sha(data).slice(0, 12)
const site = new URL(process.env.PUBLIC_SITE_URL || 'http://localhost:4321')
const demos = new URL(process.env.PUBLIC_PREVIEW_URL || 'http://127.0.0.1:4322')
const indexable =
  process.env.PUBLIC_INDEXABLE === '1' &&
  site.protocol === 'https:' &&
  !['localhost', '127.0.0.1', '[::1]'].includes(site.hostname)
const { termFiles, indexFiles, choiceFiles, total, readings, retired } = json('.generated/config.json')
const entries = json('.generated/examples.json')
const noticeURL = '/guide/third-party-notices.txt'
const notices = read(out + noticeURL)
assert.equal(notices, noticeDocument(), 'Stale third-party notices')
for (const name of ['Motion', 'animejs', 'GSAP', 'Babylon', 'OFL', 'MIT', 'Apache License'])
  assert.ok(notices.includes(name), name)
const marks = read(out + '/technology-marks.txt')
assert.equal(marks, read('public/technology-marks.txt'), 'Stale mark notices')
const markNames = { css: 'HTML5', lottie: 'LottieFiles', webgl: 'WebGL' }
if (previewBrandMarks) {
  const socialIds = [...read(out + '/brand/social.svg').matchAll(/<symbol id="([^"]+)"/g)].map(
    (m) => m[1],
  )
  assert.deepEqual(
    socialIds.sort(),
    Object.keys(socialLinks)
      .map((name) => name.toLowerCase())
      .sort(),
  )
} else assertNoPreviewBrandFiles(out)
for (const credit of [
  ...Object.keys(technologyMarks).map((key) => markNames[key] || engines[key]),
  'Sal.js',
  Object.keys(socialLinks).join(', '),
  'HTML5 Logo by W3C',
  'WebGPU logo by W3C',
  'Babylon.js monochrome logo',
  '/by-nd/4.0/',
  'WebGL and the WebGL logo are trademarks of the Khronos Group Inc.',
  '/by/3.0/',
  '/by/4.0/',
  'Copyright (c) 2011 Christopher Williams',
  'Copyright (c) 2016 SVG.js',
  'Copyright (c) 2015 konpa',
  'Copyright (c) 2022 Pablo Hdez',
  'Copyright 2022 FormKit Inc.',
  'Copyright (c) 2023 Jonas Sandstedt, Xavier Foucrier',
  'Copyright (c) 2017 Mirosław Ciastek',
  'Copyright © 2010-2020 three.js authors',
  'Copyright (c) Locomotive, Inc.',
  'Copyright (c) 2018-present Paul Henschel, react-spring, all contributors',
  'Permission is hereby granted',
  'monochrome',
])
  assert.ok(marks.includes(credit), credit)
function checkDelivery(path, engine, original) {
  const preview = bytes('.preview/' + path)
  const terms = termsFor(engine)
  assert.ok(terms && notices.includes(terms), engine)
  const header = engine === 'gsap' ? '' : '/*!\n' + terms.replaceAll('*/', '* /') + '\n*/\n'
  assert.equal(preview.subarray(0, Buffer.byteLength(header)).toString(), header, path)
  assert.equal(sha(preview.subarray(Buffer.byteLength(header))), sha(original), path)
}
for (const [engine, path] of Object.entries(runtimeFiles)) {
  if (engine !== 'autoanimate') checkDelivery('runtime/' + path, engine, bytes('node_modules/' + path))
}
const locales = ['id', 'en']
const indexes = Object.fromEntries(
  locales.map((lang) => [lang, unpackIndex(readIndex(indexFiles[lang], out), lang)]),
)
const data = indexes.id
const byCategory = [...data].sort((a, b) => a.letter.localeCompare(b.letter))
const positions = new Map(byCategory.map((row, index) => [row.id, index]))
const inventory = Object.values(expected).flat()
assert.equal(new Set(inventory).size, inventory.length)
assert.deepEqual([...positions.keys(), ...Object.keys(retired)].sort(), inventory.sort())
for (const [id, target] of Object.entries(retired)) {
  assert.ok(!positions.has(id) && positions.has(target), id)
  assert.equal(patternKey(id), patternKey(target), id)
}
const record = {
  examples: data.length,
  patterns: new Set(data.map((row) => patternKey(row.id))).size,
  categories: new Set(data.map((row) => row.letter)).size,
  terms: total,
  implementations: {},
  packages: 0,
  html: 0,
  links: 0,
  scanned: 0,
}
const html = (path) =>
  path === '/404' ? '/404.html' : path === '/' ? '/index.html' : path + '/index.html'
const map = [...read(out + '/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => {
  const target = new URL(match[1])
  assert.equal(target.origin, site.origin)
  assert.ok(!target.search && !target.hash)
  return target.pathname
})
const approved = ['/']
const privateRoutes = new Set()
const required = []
const assets = new Set([
  '/favicon.svg',
  '/favicon.ico',
  '/apple-touch-icon.png',
  '/brand/hoverli.svg',
  '/brand/hoverli-social.png',
  '/chevron-down.svg',
  '/no-script.css',
  '/access-navigation.css',
  '/technology-marks.txt',
  '/robots.txt',
  '/sitemap.xml',
  '/art/controls.webp',
  '/art/controls.webp.json',
  ...(previewBrandMarks ? previewBrandFiles.map((name) => '/' + name) : []),
  '/fonts/plus-jakarta-sans-latin.woff2',
  '/fonts/hoverli-lipat.woff2',
  '/fonts/OFL.txt',
])
for (const lang of ['id', 'en']) {
  const about = read(out + html(routes(lang).about))
  for (const name of ['valley', 'ridge']) {
    const path = about.match(new RegExp(`src="(/_astro/${name}\\.[\\w-]+\\.webp)"`))?.[1]
    assert.ok(path, 'Missing About illustration: ' + name)
    assert.deepEqual(bytes(out + path), bytes('examples/art/' + name + '.webp'))
    assets.add(path)
  }
}
const asset = out + '/art/controls.webp'
if (previewBrandMarks)
  assert.equal(
    sha(bytes(out + '/art/google-g.png')),
    'd1ce9c2af0b10a7333abc99bc706f9a6a199e5b65bf3e3009624f076b8638e6a',
    'Expected the Google Identity G icon',
  )
const sprite = await sharp(asset).metadata()
assert.equal(sprite.width, 6 * sprite.height)
assert.ok(sprite.hasAlpha && sprite.width === 1248)
assert.ok(bytes(asset).length <= 36 * 1024)
assert.match(json(asset + '.json').prompt, /scripts\/art\/controls\.py/)
const uiFont = bytes(out + '/fonts/hoverli-lipat.woff2')
assert.ok(uiFont.length <= 28 * 1024)
assert.equal(sha(uiFont), '72b8d12ffd55d8a7a988dff6d15bde2badecc3ac5a1f221166407c91bf310f12')
assert.equal(
  sha(bytes(out + '/fonts/plus-jakarta-sans-latin.woff2')),
  '153fc85b70298beeb1d61a5f723331649e7f23bb77302a66e61cb3e2fbdb5e79',
)
assert.equal(
  sha(bytes(out + '/fonts/OFL.txt')),
  'e07fd1167c2aaaa6fb965dd66e1e73b13c9c95b76b2d648b6e938780f30b37af',
)
const headers = new Map(
  json('dist/_headers.json').map((group) => [
    group.pathname,
    group.headers.find((h) => h.key.toLowerCase() === 'content-security-policy')?.value,
  ]),
)
const titles = new Set()
const supportRoutes = new Set()
const accessRoutes = new Set()
const accountRoutes = new Set()
const googleRoutes = new Set()
const allFiles = new Set()
const secretPattern =
  /-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----|\b(?:ghp_|github_pat_|sk_live_|rk_live_|xox[baprs]-|AKIA[A-Z0-9]{8}|GOCSPX-|sb_secret_|AGE-SECRET-KEY-1)[a-zA-Z0-9_-]{12,}|postgres(?:ql)?:\/\/[^/\s]+:[^/\s]+@/
const listFiles = (dir) =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => !entry.isDirectory())
    .map((entry) => {
      assert.ok(entry.isFile(), 'Unexpected symlink or special file in ' + dir)
      return join(entry.parentPath, entry.name)
    })
function scan(path, content) {
  record.scanned++
  assert.ok(!secretPattern.test(content), 'Review possible secret in ' + path)
}
for (const path of json('.generated/release.json')) {
  if (path.startsWith('public/')) {
    assets.add(path.slice(6))
    assert.equal(sha(bytes(path)), sha(bytes(out + path.slice(6))), path)
  }
}
assert.deepEqual(json(out + '/library/current.json'), choiceFiles)
for (const lang of locales) {
  const u = routes(lang)
  assert.ok(read(out + html(u.license)).includes('href="' + noticeURL + '"'))
  for (const path of [u.faq, u.contact, u.privacy, u.terms, u.license, ...(proEnabled ? [u.help] : [])])
    supportRoutes.add(path)
  for (const path of [u.login, u.register, u.verify]) accessRoutes.add(path)
  accountRoutes.add(u.account)
  for (const path of [u.login, u.register, u.account]) googleRoutes.add(path)
  const indexFile = indexFiles[lang]
  assert.ok(indexFile.includes(revision(bytes(out + indexFile))))
  const localized = indexes[lang]
  assert.deepEqual(
    localized.map((s) => s.id),
    data.map((s) => s.id),
  )
  const localEntries = entries.filter((e) => e.detail.locale === lang)
  const choices = json(out + choiceFiles[lang])
  assert.ok(choiceFiles[lang].includes(revision(bytes(out + choiceFiles[lang]))))
  for (const [i, row] of localized.entries()) {
    const [id, , version, engines, revisions] = choices[i]
    assert.deepEqual([id, version, engines, revisions], [row.id, row.copy[lang].version, row.engines, row.copy[lang].revisions])
    assert.equal(row.copy[lang].version, localEntries[i].version)
    assert.deepEqual(
      row.copy[lang].revisions,
      localEntries[i].detail.implementations.map((impl) => impl.revision),
    )
  }
  const terms = json(out + termFiles[lang])
  const patterns = new Set(entries.filter((e) => e.detail.locale === lang).map((e) => e.detail.pattern))
  const textOnly = terms.filter(([id]) => !patterns.has(id))
  assert.equal(textOnly.length, readings)
  assert.equal(patterns.size + readings, total)
  assert.equal(terms.length, total)
  assert.equal(new Set(terms.map((term) => term[0])).size, total)
  assert.ok(
    terms.every(
      (term) =>
        term.length === (patterns.has(term[0]) ? 3 : 6) &&
        term.every((value) => typeof value === 'string' && value.trim()),
    ),
  )
  assert.ok(termFiles[lang].includes(revision(bytes(out + termFiles[lang]))))
  assert.deepEqual(
    readIndex(indexFile, out).facts.sort(),
    terms.filter(([id]) => patterns.has(id) || ['G36', 'N51', 'A24'].includes(id)).sort(),
  )
  const index = json(out + indexFile)
  searchBudget(bytes(out + indexFile), (path) => bytes(out + path))
  for (const path of [indexFile, termFiles[lang], ...index.parts, ...index.versions, ...index.media]) {
    assert.ok(path.includes(revision(bytes(out + path))))
    assert.ok(gzipSync(bytes(out + path), { level: 9 }).length <= 160 * 1024, path)
  }
  for (const letter of new Set(data.map((row) => row.letter))) {
    const count =
      Math.ceil(byCategory.filter((row) => row.letter === letter).length / PAGE_SIZE) +
      Math.ceil(textOnly.filter(([id]) => id[0] === letter).length / PAGE_SIZE)
    for (let page = 2; page <= count; page++) approved.push(u.category(letter, page))
  }
  required.push(
    u.root,
    u.docs,
    ...(data.length ? [u.gallery] : []),
    u.about,
    u.faq,
    u.contact,
    u.privacy,
    u.terms,
    u.license,
    u.donate,
    ...(proEnabled ? [u.help, u.pro] : []),
    ...[...new Set(data.map((row) => row.letter))].map((letter) => u.category(letter)),
    ...data.map((row) => u.detail(row.id)),
  )
  for (const path of [
    u.account,
    u.login,
    u.register,
    u.verify,
    ...(proEnabled ? [u.checkout, u.status] : []),
    u.admin,
    u.staffLogin,
  ]) {
    approved.push(path)
    privateRoutes.add(path)
  }
  for (
    let page = 2;
    page <= Math.ceil(byCategory.length / PAGE_SIZE) + Math.ceil(readings / PAGE_SIZE);
    page++
  )
    approved.push(u.list(page))
}
assert.equal(entries.length, data.length * 2)
for (const lang of locales) {
  const localized = entries.filter((e) => e.detail.locale === lang)
  const modes = Object.fromEntries(
    ['interactive', 'auto', 'static'].map((mode) => [
      mode,
      localized.filter((e) => e.detail.previewMode === mode).length,
    ]),
  )
  for (const [mode, ids] of Object.entries(expected)) {
    const actual = localized
      .filter((e) => e.detail.previewMode === mode)
      .map((e) => e.detail.id)
      .sort()
    assert.deepEqual(
      actual,
      ids.filter((id) => !Object.hasOwn(retired, id)),
      lang + ' ' + mode + ' playback inventory',
    )
  }
  assert.equal(
    Object.values(modes).reduce((sum, count) => sum + count, 0),
    localized.length,
  )
  record.playback = modes
}
assert.equal(privateRoutes.size, proEnabled ? 16 : 12)
assert.equal(new Set(entries.map((e) => e.id)).size, entries.length)
assert.equal(new Set(required).size, required.length)
assert.deepEqual([...map].sort(), [...required].sort(), 'Sitemap must match the bilingual catalog')
approved.push(...required)
const routesByPath = new Set(approved)
const htmlFiles = new Set(approved.map((path) => html(path)))
const robots = read(out + '/robots.txt')
assert.equal(/^Disallow: \/$/m.test(robots), !indexable)
if (indexable) assert.ok(robots.includes('Sitemap: ' + new URL('/sitemap.xml', site)))
for (const file of listFiles(out)) {
  const name = '/' + relative(out, file)
  assert.ok(
    assets.has(name) || /^\/_astro\/[\w.-]+\.(?:js|css)$/.test(name) || htmlFiles.has(name),
    'Not in the release list: ' + name,
  )
  allFiles.add(name)
  if (/\.(?:js|css|xml|svg|html|json|txt)$/.test(file)) {
    const body = read(file)
    scan(file, body)
    if (!previewBrandMarks) assertNoPreviewBrandMarkup(body, file)
    assert.ok(
      !/\/Users\/|\.local\/sandbox\.json|cluster-key|\/outputs\/|\/references\/|\.env\.local|guide_init|guide_test|GUIDE_SANDBOX|XENDIT_SECRET_KEY|DOKU_SECRET_KEY|GOOGLE_CLIENT_SECRET|RESEND_API_KEY|GUIDE_PUBLIC_DATABASE_URL|BETTER_AUTH_SECRET/.test(
        body,
      ),
      'Review private content in ' + file,
    )
  }
}
for (const dir of [
  'scripts',
  'src',
  'examples',
  'tests',
  'dist/server',
  '.preview',
  'deploy',
  '.github/workflows',
]) {
  for (const file of listFiles(dir))
    if (/\.(?:ts|mjs|js|astro|html|sql|py|css|ya?ml|sh|example|service|timer|conf)$/.test(file)) {
      const body = read(file)
      scan(file, body)
      if (!previewBrandMarks && (dir === 'dist/server' || dir === '.preview'))
        assertNoPreviewBrandMarkup(body, file)
    }
}
for (const asset of assets) assert.ok(allFiles.has(asset), asset)
for (const path of approved) {
  const body = read(out + html(path))
  assert.ok(gzipSync(body, { level: 9 }).length <= 40 * 1024, 'HTML exceeds 40 KiB: ' + path)
  record.html++
  assert.equal((body.match(/<header class="mast">/g) || []).length, 1, path)
  assert.equal((body.match(/src="\/brand\/hoverli\.svg" alt="Hoverli"/g) || []).length, 2, path)
  assert.ok(body.includes('href="/apple-touch-icon.png"'), path)
  assert.ok(body.includes('href="/favicon.svg"'), path)
  for (const name of ['globe', 'menu', 'search'])
    assert.ok(body.includes('data-icon="' + name + '"'), path + ' missing ' + name)
  for (const [, tag, content] of body.matchAll(
    /<(button|a|summary)\b([^>]*class="[^"]*\bicon-btn\b[^"]*"[^>]*)>/g,
  )) {
    assert.match(content, /aria-label="[^"]+"/, path + ' ' + tag)
    assert.match(content, /title="[^"]+"/, path + ' ' + tag)
  }
  assert.doesNotMatch(body, /\/art\/sea-/)
  assert.doesNotMatch(body, /href="\/(?:id\/kamus|en\/glossary|(?:id|en)\/api\b)/)
  const home = path === '/' || path === '/id' || path === '/en'
  const support = supportRoutes.has(path)
  const register = path === routes('id').register || path === routes('en').register
  assert.equal(
    body.includes('href="/access-navigation.css"'),
    accessRoutes.has(path) && googleRoutes.has(path),
    path,
  )
  const sprites =
    home || register ? 6 : support ? 4 : accessRoutes.has(path) ? 3 : accountRoutes.has(path) ? 1 : 0
  assert.equal((body.match(/\/art\/controls\.webp/g) || []).length, sprites, path)
  assert.equal(
    (body.match(/src="\/art\/google-g\.png"/g) || []).length,
    previewBrandMarks && googleRoutes.has(path) ? 1 : 0,
    path,
  )
  if (support) {
    const art = body.match(/<div class="support-art" aria-hidden="true">([\s\S]*?)<\/div>/)?.[1]
    assert.ok(art, path)
    assert.equal((art.match(/<img src="\/art\/controls\.webp"[^>]* alt=""/g) || []).length, 4, path)
    assert.doesNotMatch(art, /<(a|button)\b/)
  }
  assert.doesNotMatch(body, /\b2[.,]?000\s+(?:istilah|(?:design and animation )?terms)\b/i, path)
  assert.equal((body.match(/href="\/fonts\/hoverli-lipat\.woff2"/g) || []).length, 1, path)
  assert.doesNotMatch(body, /href="\/fonts\/plus-jakarta-sans-latin\.woff2"/, path)
  if (home) {
    assert.match(body, /class="weave"/)
    assert.equal((body.match(/class="float"/g) || []).length, 6)
    assert.ok(body.includes('href="/fonts/hoverli-lipat.woff2"') && body.includes('position: sticky'))
    if (!previewBrandMarks) {
      const strip = body.match(/<div class="technology-track">\s*<ul[^>]*>([\s\S]*?)<\/ul>/)?.[1]
      assert.ok(strip, 'Missing technology strip: ' + path)
      assert.doesNotMatch(strip, /<(?:svg|img)\b|class="sr"/, path)
      assert.deepEqual(
        [...strip.matchAll(/<li[^>]*>\s*<span[^>]*>([^<]+)<\/span>\s*<\/li>/g)].map((match) => match[1]),
        Object.values(engines),
        path,
      )
    }
  }
  const primary = path === '/' ? '/id' : path
  const noindex = privateRoutes.has(path)
  const csp = headers.get(path)
  assert.ok(
    csp?.includes("default-src 'none'") &&
      csp.includes('frame-src ' + demos.origin) &&
      csp.includes("font-src 'self'") &&
      csp.includes("media-src 'self'") &&
      csp.includes("frame-ancestors 'none'") &&
      !/unsafe-inline|unsafe-eval/.test(csp),
    'CSP: ' + path,
  )
  assert.equal(body.match(/<h1\b/g)?.length, 1, path)
  assert.match(body, /<title>(?:Hoverli · [^<]+|[^<]+ \| Hoverli)<\/title>/, path)
  assert.ok(body.includes('<meta property="og:site_name" content="Hoverli">'), path)
  assert.ok(!body.includes('—') && !/<iframe\b/.test(body), path)
  assert.equal(/<meta name="robots" content="noindex/.test(body), !indexable || noindex, path)
  const canonical = new URL(primary, site).href
  assert.ok(body.includes('<link rel="canonical" href="' + canonical + '">'), path)
  if (!noindex) {
    const title = body.match(/<title>([^<]+)<\/title>/)?.[1]
    assert.ok(title, path)
    if (path !== '/') {
      assert.ok(!titles.has(title), 'Duplicate title for ' + path)
      // A V8 substring can retain the entire HTML page for the lifetime of the set.
      titles.add(Buffer.from(title).toString())
    }
    const ld = JSON.parse(
      body.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1] || 'null',
    )
    assert.equal(ld?.url, canonical, path)
    if (ld?.['@type'] === 'WebSite') assert.equal(ld.name, 'Hoverli', path)
    for (const lang of locales) {
      const target = new URL(
        body.match(new RegExp('<link rel="alternate" hreflang="' + lang + '" href="([^"]+)"'))[1],
      )
      assert.equal(target.origin, site.origin)
      const partner = read(out + html(target.pathname))
      assert.ok(
        partner.includes('<html lang="' + lang + '"') &&
          partner.includes('hreflang="' + primary.slice(1, 3) + '" href="' + canonical + '"'),
        path,
      )
    }
  }
  for (const link of body.matchAll(/\b(?:src|href|srcset)="(\/[^"]*)"/g)) {
    const resource = new URL(link[1], site)
    assert.ok(
      resource.origin === site.origin &&
        (routesByPath.has(resource.pathname) || allFiles.has(resource.pathname)),
      'Broken link from ' + path + ' to ' + resource.pathname,
    )
    record.links++
  }
}
for (const { version, detail, exampleId } of entries) {
  const { id, locale, implementations } = detail
  const row = indexes[locale][detail.rank]
  assert.ok(row.id === id && exampleId === id && row.copy[locale].version === version)
  assert.deepEqual(
    row.copy[locale].revisions,
    implementations.map((impl) => impl.revision),
  )
  const dir = '/library/' + locale + '/' + id
  const payload = bytes(out + dir + '/' + version + '.json')
  assert.equal(revision(payload), version)
  assert.deepEqual(JSON.parse(payload), detail)
  assert.ok(gzipSync(payload).length <= 20 * 1024)
  const body = read(out + html(routes(locale).detail(id)))
  const code = body.match(/<section id="code"[^>]*>([\s\S]*?)<\/section>/)?.[1]
  assert.ok(code?.includes('href="' + routes(locale).license + '"'), dir)
  assert.ok(code.includes('href="' + noticeURL + '"'), dir)
  const visible = code.match(/<p id="license"[^>]*>([^<]+)<\/p>/)?.[1]
  assert.equal(
    visible?.replace(/\s+/g, ' ').trim(),
    implementations[0].license.replace(/\s+/g, ' ').trim(),
    dir,
  )
  assert.ok(
    body.includes(
      'property="og:image" content="' + new URL(imageFor(detail, implementations[0]), site).href + '"',
    ),
  )
  const position = positions.get(id)
  assert.ok(!Object.hasOwn(detail, 'scenarios'))
  assert.doesNotMatch(body, /scenario-choice|scenario-picker|scenario-count/)
  assert.ok(position >= 0)
  const start = Math.floor(position / PAGE_SIZE) * PAGE_SIZE
  assert.deepEqual(
    [...body.matchAll(/<a class="result" [^>]*data-id="([^"]+)"/g)].map((match) => match[1]),
    byCategory.slice(start, start + PAGE_SIZE).map((example) => example.id),
    'Grouped page for ' + id,
  )
  for (const impl of implementations) {
    record.packages++
    if (locale === 'id')
      record.implementations[impl.engine] = (record.implementations[impl.engine] || 0) + 1
    const folder = dir + '/' + impl.revision
    const clip = bytes(out + folder + '/preview.mp4')
    assert.equal(sha(clip), sha(bytes('examples/clips/' + impl.revision + '.mp4')))
    assert.equal(clip.toString('ascii', 4, 8), 'ftyp')
    assert.ok(clip.length <= 160 * 1024, folder)
    const card = await sharp(out + folder + '/card.webp').metadata()
    assert.equal(card.width * 8, card.height * 15)
    const source = json(out + folder + '/source.json')
    assert.equal(source.id, id)
    assert.equal(source.locale, locale)
    assert.equal(source.engine, impl.engine)
    assert.equal(revision(JSON.stringify(source.hashes, null, 2) + '\n'), impl.revision)
    for (const mobile of [false, true]) {
      const poster = imageFor(detail, impl, mobile)
      const name = impl.revision + (mobile ? '-mobile' : '') + '.webp'
      assert.ok(json(out + poster + '.json').prompt.includes(impl.revision))
      assert.equal(sha(bytes(out + poster)), sha(bytes('examples/posters/' + name)))
      assert.ok(statSync(out + poster).size <= 32 * 1024)
      const { width, height } = await sharp(out + poster).metadata()
      assert.deepEqual([width, height], mobile ? [390, 330] : [900, 480])
    }
    const archive = bytes(out + zipFor(detail, impl))
    assert.equal(sha(archive), impl.archiveHash)
    const files = unzipSync(archive)
    const license = source.files['LICENSE.txt']
    assert.match(license, /latihan lokal|local practice/)
    // Older immutable archives use the original name. The grant must still match the Code tab.
    assert.ok(
      license.startsWith(impl.license + '\n') ||
        license.startsWith(impl.license.replace(siteName, 'UI/UX Guide') + '\n'),
      'License summary does not match archive ' + folder,
    )
    if (files['vendor.js'] || files['auto-animate.js']) {
      const name = files['vendor.js'] ? 'vendor.js' : 'auto-animate.js'
      const terms = termsFor(impl.engine)
      assert.ok(license.includes(terms.slice(terms.indexOf('\n') + 1)), folder)
      checkDelivery([locale, id, impl.revision, name].join('/'), impl.engine, files[name])
    }
    if (files['package.json']) {
      const [[pkg, version]] = Object.entries(JSON.parse(source.files['package.json']).dependencies)
      assert.ok(
        license.includes(version) && license.includes(pkg === 'gsap' ? 'standard-license' : pkg),
        folder,
      )
    }
    assert.deepEqual(Object.keys(files).sort(), Object.keys(source.hashes).sort())
    for (const file of ['plus-jakarta-sans-latin.woff2', 'OFL.txt'])
      assert.equal(sha(files[file]), sha(bytes(out + '/fonts/' + file)), folder)
    assert.ok(license.includes('SIL Open Font License 1.1'), folder)
    const styles = source.files['styles.css']
    assert.ok(styles.includes('url("plus-jakarta-sans-latin.woff2")'), folder)
    assert.ok(styles.includes('background: var(--canvas);'), folder)
    assert.doesNotMatch(styles, /\bGeorgia\b|\bTimes New Roman\b/i, folder)
    assert.equal(
      sha(bytes('.preview/' + [locale, id, impl.revision, 'styles.css'].join('/'))),
      source.hashes['styles.css'],
      folder,
    )
    assert.match(
      source.files['styles.css'],
      /@font-face\s*\{\s*font-family: "Plus Jakarta Sans"/,
      folder,
    )
    for (const [file, contents] of Object.entries(files)) {
      if (file === 'plus-jakarta-sans-latin.woff2') assert.ok(impl.assets.includes(file))
      else assert.match(file, /^[a-z0-9_-]+\.[a-z]+$/i)
      assert.equal(sha(contents), source.hashes[file])
      if (!impl.assets.includes(file)) {
        assert.equal(Buffer.from(contents).toString(), source.files[file])
        scan(folder + '/' + file, source.files[file])
      }
    }
  }
}
mkdirSync('test-results', { recursive: true })
record.publicFiles = allFiles.size
record.sitemap = map.length
writeFileSync('test-results/release.json', JSON.stringify(record, null, 2) + '\n')
console.log(
  'Verified public files, canonical URLs, language pairs, security policies, code and archives',
  record,
)
