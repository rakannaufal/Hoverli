// Read-only post-deploy checks. Never forward cookies or follow an SSO redirect.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { unzipSync } from 'fflate'
import { checkCatalog, origins } from '../scripts/vercel-gallery.mjs'

const { site, frames } = origins({
  VERCEL_ENV: 'production',
  VERCEL_GIT_COMMIT_REF: 'codex/hoverli-vercel',
  VERCEL_GIT_REPO_OWNER: 'rakannaufal',
  VERCEL_GIT_REPO_SLUG: 'Hoverli',
})
const rows = JSON.parse(readFileSync('.generated/sizes.json'))
checkCatalog(rows)
const demoCount = new Set(rows.map(({ key }) => key.split('/')[1])).size
let requests = 0
async function get(url, status = 200) {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(30000) })
  assert.equal(response.status, status, url + ' returned ' + response.status)
  requests++
  return response
}
async function bytes(url) {
  return Buffer.from(await (await get(url)).arrayBuffer())
}
const policy = (r) => r.headers.get('content-security-policy') ?? ''
const root = await get(site + '/', 307)
assert.equal(new URL(root.headers.get('location'), site).href, site + '/id')
for (const path of [
  '/api/staff',
  '/id/admin',
  '/id/admin/index.html',
  '/en/admin/login',
  '/id/masuk',
  '/en/account',
  '/frames/bridge.js',
]) {
  const response = await get(site + path, 404)
  assert.doesNotMatch(await response.text(), /<html|<script|<form/i, path)
}
assert.equal((await (await get(site + '/api/auth/status')).json()).mode, 'disabled')
assert.deepEqual(await bytes(frames + '/bridge.js'), readFileSync('scripts/bridge.js'))
for (const [lang, gallery, examples, pages] of [
  ['id', 'galeri', 'contoh', 'halaman'],
  ['en', 'gallery', 'examples', 'page'],
]) {
  const base = site + '/' + lang
  for (const path of ['', '/' + gallery, '/' + pages + '/2', '/' + examples + '/n342a']) {
    const response = await get(base + path)
    assert.ok(policy(response).includes('frame-src ' + frames + ';'), base + path)
    const html = await response.text()
    assert.ok(html.includes('href="' + base + path + '"'), base + path)
    if (path) assert.ok(html.includes(`data-list-size="${demoCount}"`), path)
    else assert.ok(html.includes('/art/controls.webp'))
  }
  for (const id of ['b01a', 'n342a', 'n347a']) {
    const { key } = rows.find((row) => row.key.startsWith(lang + '/' + id + '/'))
    const folder = '/library/' + key + '/'
    const framePath = '/' + key + '/index.html'
    await get(site + framePath, 404)
    const blocked = await get(site + '/frames' + framePath, 404)
    assert.doesNotMatch(await blocked.text(), /<html|<script/i)
    const demo = await get(frames + framePath)
    assert.ok(policy(demo).includes('frame-ancestors ' + site + '; sandbox allow-scripts'))
    assert.equal(await demo.text(), readFileSync('.preview' + framePath, 'utf8'))
    const font = await get(frames + '/' + key + '/plus-jakarta-sans-latin.woff2')
    assert.equal(font.headers.get('access-control-allow-origin'), '*')
    await font.arrayBuffer()
    const source = await (await get(site + folder + 'source.json')).json()
    assert.equal(source.revision, key.split('/')[2])
    const zip = unzipSync(await bytes(site + folder + id + '.zip'))
    assert.equal(Buffer.from(zip['index.html']).toString(), source.files['index.html'])
    for (const file of ['poster.webp', 'poster-mobile.webp', 'preview.mp4'])
      assert.ok(
        (await bytes(site + folder + file)).equals(readFileSync('public' + folder + file)),
        key + '/' + file,
      )
    console.log('OK', key)
  }
}
console.log(requests, 'public requests verified')
