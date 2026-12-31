import assert from 'node:assert/strict'
import { build } from 'astro'
import { createHash } from 'node:crypto'
import { readFile, writeFile, readdir, mkdir, lstat, mkdtemp, rm, rename } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { zipSync, strToU8 } from 'fflate'
import { demos } from './demos.mjs'
import { proEnabled } from '../src/lib/features.mjs'
import { files } from './practice.mjs'

// Only the owner's approved public profile belongs in this static build.
Object.assign(process.env, {
  PUBLIC_OPERATOR_NAME: 'Hoverli',
  PUBLIC_OPERATOR_COUNTRY: 'Indonesia',
  PUBLIC_SUPPORT_EMAIL: 'rakandevs@gmail.com',
  PUBLIC_POLICY_DATE: '2026-12-22',
  GUIDE_TERMS_VERSION: 'gallery-v1',
  GUIDE_RELEASE: 'gallery',
})
assert.equal(proEnabled, false, 'The public showcase cannot publish Pro')
const folder = 'build/hoverli-pages'
assert.equal(process.env.GUIDE_RELEASE, 'gallery')
assert.equal(process.env.PUBLIC_SUPPORT_EMAIL, 'rakandevs@gmail.com')
assert.equal(
  await lstat(folder).then(
    (s) => s.isSymbolicLink(),
    (e) => {
      if (e.code !== 'ENOENT') throw e
      return false
    },
  ),
  false,
)
await mkdir('build', { recursive: true })
const assets = await mkdtemp('build/hoverli-assets-')
const allowed = new Set(['404.html'])
async function put(path, data) {
  const target = join(folder, path)
  allowed.add(path)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, data)
}
const stamp = { mtime: new Date(2026, 11, 22, 12) }
for (const name of [
  'fonts/OFL.txt',
  'fonts/hoverli-lipat.woff2',
  'fonts/plus-jakarta-sans-latin.woff2',
  'brand/hoverli-social.png',
  'brand/hoverli.svg',
  'art/controls.webp',
  'favicon.svg',
  'chevron-down.svg',
]) {
  allowed.add(name)
  await mkdir(dirname(join(assets, name)), { recursive: true })
  await writeFile(join(assets, name), await readFile(join('public', name)))
}
try {
  await build({ root: './lite', publicDir: '../' + assets, logLevel: 'warn' })
} finally {
  await rm(assets, { recursive: true })
}
await put('poster.css', await readFile('lite/poster.css'))
await put(
  '_headers',
  `/*
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; frame-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'; object-src 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Frame-Options: SAMEORIGIN
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  X-Robots-Tag: noindex, follow
`,
)
await put('_redirects', '/ /id 302\n')
await put('robots.txt', 'User-agent: *\nAllow: /\n')
await put(
  'index.html',
  '<!doctype html><html lang="id"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/id"><title>Hoverli</title><a href="/id">Hoverli Indonesia</a> · <a lang="en" href="/en">English</a></html>',
)
for (const lang of ['id', 'en']) {
  const id = lang === 'id'
  const routes = id
    ? ['tentang', 'galeri', 'kontak', 'privasi', 'ketentuan', 'lisensi']
    : ['about', 'gallery', 'contact', 'privacy', 'terms', 'license']
  if (proEnabled) routes.push(id ? 'pengembalian-dana' : 'refunds')
  allowed.add(lang + '.html')
  for (const page of [...routes, proEnabled ? 'pro' : id ? 'dukung' : 'support', 'faq', 'docs'])
    allowed.add(lang + '/' + page + '.html')
  const list = demos(lang)
  assert.equal(new Set(list.map((d) => d.id)).size, 12)
  assert.equal(list.length, 12)
  for (const d of list) {
    assert.match(d.id, /^[a-z0-9-]+$/)
    assert.doesNotMatch(
      d.html + d.css,
      /<\/?(?:script|link|meta|object|style|iframe|form|img|a)\b|\son\w+\s*=|\b(?:href|src|style)=|@import|url\s*\(/i,
    )
    allowed.add(lang + (id ? '/contoh/' : '/examples/') + d.id + '.html')
    const path = 'practice/' + lang + '/'
    const code = files(lang, d)
    await put(path + d.id + '.html', code['index.html'])
    await put(path + d.id + '.css', code[d.id + '.css'])
    const readme =
      '# ' +
      d.name +
      ' · Hoverli\n\n' +
      (id
        ? 'Buka index.html di browser. HTML dan CSS saja, tanpa dependensi.'
        : 'Open index.html in your browser. HTML and CSS only, no dependencies.') +
      '\n\n' +
      [d.hint, d.use, d.why, d.avoid, d.alternative].join('\n\n') +
      '\n'
    const license =
      'Hoverli · gallery-v1 · 2026-12-22\n' +
      (id
        ? 'Izin latihan lokal untuk kode asli contoh ini. Distribusi ulang, publikasi paket, penjualan, atau penggunaan komersial memerlukan izin tambahan.\nhttps://hoverli.vercel.app/id/lisensi'
        : 'Local practice permission for the original code in this example. Redistribution, publication, resale or commercial use requires additional permission.\nhttps://hoverli.vercel.app/en/license')
    const entries = { ...code, 'README.md': readme, 'LICENSE.txt': license }
    await put(
      path + d.id + '.zip',
      zipSync(
        Object.fromEntries(Object.entries(entries).map(([key, value]) => [key, strToU8(value)])),
        stamp,
      ),
    )
  }
}

// Keep the ZIP compatible with the local preview and check Vercel uses the same policy.
const config = JSON.parse(await readFile('vercel.json', 'utf8'))
assert.equal(config.outputDirectory, folder)
assert.equal(config.cleanUrls, true)
assert.deepEqual(config.redirects, [{source: '/', destination: '/id', permanent: false}])
const policy = (await readFile(join(folder, '_headers'), 'utf8')).trim().split('\n').slice(1)
assert.deepEqual(config.headers, [{
  source: '/(.*)',
  headers: policy.map((line) => {
    const [key, value] = line.trim().split(': ')
    return {key, value}
  }),
}])
const bundle = {}
for (const item of await readdir(folder, { recursive: true, withFileTypes: true })) {
  if (item.isDirectory()) continue
  assert(item.isFile(), 'Only regular files can ship')
  const key = join(item.parentPath, item.name).slice(folder.length + 1)
  assert(
    allowed.delete(key) || /^_astro\/[a-zA-Z_.0-9-]+\.(js|css)$/.test(key),
    'Unexpected public file ' + key,
  )
  const data = await readFile(join(folder, key))
  assert(data.length > 0 && data.length <= 25 * 1024 * 1024, key)
  if (/\.(html|css|js|txt|svg)$/.test(key)) {
    const source = data.toString()
    assert.doesNotMatch(
      source,
      /postgres(?:ql)?:\/\/|-----BEGIN |localhost:|127\.0\.0\.1|@example\.test|\/Users\/|\/api\/|\/admin\b|secret_key|service_role|\.supabase\.co|doku\.com|PUBLIC_SUPPORT_EMAIL|Bearer [\w.-]{16}/i,
      key,
    )
    if (key.endsWith('.html'))
      assert.doesNotMatch(source, /<script(?![^>]*\bsrc=)|<style\b|\son\w+=/i, key)
  }
  bundle[key] = data
}
assert.deepEqual([...allowed], [])
assert(Object.keys(bundle).length <= 1000)
const archive = zipSync(bundle, stamp)
const digest = createHash('sha256').update(archive).digest('hex')
await writeFile(folder + '.zip', archive)
await writeFile(folder + '.sha256', digest + '  hoverli-pages.zip\n')
console.log(
  'Hoverli Pages',
  Object.keys(bundle).length,
  'files,',
  archive.length,
  'bytes, SHA-256',
  digest,
)

// These controls are for the preview archive only. Vercel reads vercel.json.
for (const name of ['_headers', '_redirects']) await rename(join(folder, name), join('build', name))
