import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { checkCatalog, origins, outputConfig, separatePrivatePages } from '../scripts/vercel-gallery.mjs'

test('static output never contains account pages or nested staff pages', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'hoverli-static-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const client = join(root, 'client')
  const paths = [
    'id/akun',
    'id/masuk',
    'id/daftar',
    'id/verifikasi',
    'id/admin',
    'id/admin/masuk',
    'en/account',
    'en/login',
    'en/register',
    'en/verify',
    'en/admin',
    'en/admin/login',
  ]
  for (const path of [...paths, 'id/galeri', 'en/gallery']) {
    mkdirSync(join(client, path), { recursive: true })
    writeFileSync(join(client, path, 'index.html'), path)
  }
  separatePrivatePages(client, join(root, 'private'))
  for (const path of paths) {
    assert.equal(existsSync(join(client, path)), false)
    assert.ok(existsSync(join(root, 'private', path, 'index.html')))
  }
  for (const path of ['id/galeri', 'en/gallery']) assert.ok(existsSync(join(client, path, 'index.html')))
})

test('theme illustrations resolve to their recorded media on each build architecture', async () => {
  const { published } = await import('../examples/selection.mjs')
  const { localize, buildPackage } = await import('../scripts/manifest.mjs')
  for (const id of ['n342a', 'n347a', 'n355a', 'n360a', 'n361a']) {
    const item = published.find((demo) => demo.id === id)
    assert.ok(item, id)
    for (const locale of ['id', 'en']) {
      const { summary, t, alternatives } = localize(item, locale)
      for (const data of alternatives) {
        const { meta } = await buildPackage(summary, data, t, locale)
        for (const file of [
          'posters/' + meta.revision + '.webp',
          'posters/' + meta.revision + '-mobile.webp',
          'clips/' + meta.revision + '.mp4',
        ])
          assert.ok(statSync('examples/' + file).size > 0, file)
      }
    }
  }
})

const env = {
  VERCEL_ENV: 'preview',
  VERCEL_URL: 'hoverli-unique.vercel.app',
  VERCEL_BRANCH_URL: 'hoverli-git-branch.vercel.app',
}
test('production is limited to the dedicated branch, project and catalog', () => {
  const release = {
    VERCEL_ENV: 'production',
    VERCEL_GIT_COMMIT_REF: 'codex/hoverli-vercel',
    VERCEL_GIT_REPO_OWNER: 'rakannaufal',
    VERCEL_GIT_REPO_SLUG: 'Hoverli',
  }
  assert.deepEqual(origins(release), {
    site: 'https://hoverli.vercel.app',
    frames: 'https://hoverli-demos.vercel.app',
  })
  for (const key of Object.keys(release)) assert.throws(() => origins({ ...release, [key]: 'unknown' }))
  assert.throws(() => checkCatalog([{ key: 'id/a01a/other' }]), /Catalog changed/)
})
test('preview builds require distinct Vercel hosts', () => {
  for (const override of [
    { VERCEL_ENV: 'production' },
    { VERCEL_URL: env.VERCEL_BRANCH_URL },
    { VERCEL_BRANCH_URL: 'hoverli.vercel.app' },
    { VERCEL_URL: 'hoverli-demos.vercel.app' },
    { VERCEL_URL: 'outside.invalid' },
    { VERCEL_URL: 'demo.vercel.app/path' },
  ])
    assert.throws(() => origins({ ...env, ...override }))
})
test('gallery content and executable demos keep separate policies and paths', () => {
  const hosts = origins(env)
  const policy = "frame-ancestors 'none';frame-src " + hosts.frames + ';'
  const entry = { headers: [{ key: 'Content-Security-Policy', value: policy }] }
  assert.throws(() => outputConfig(hosts, [], {}))
  assert.throws(() => outputConfig(hosts, [entry], { '/id/old': 'https://outside.invalid' }))
  const { routes } = outputConfig(hosts, [entry], {})
  function route(path, host) {
    return routes.find(
      (r) => r.src && !r.continue && new RegExp(r.src).test(path) && (!r.has || r.has[0].value === host),
    )
  }
  const frame = '/id/a01a/dff78627f232/index.html'
  assert.equal(route('/frames' + frame, env.VERCEL_BRANCH_URL).status, 404)
  assert.equal(route(frame, env.VERCEL_BRANCH_URL).status, 404)
  const demo = route(frame, env.VERCEL_URL)
  assert.equal(demo.dest, '/frames/$1')
  assert.ok(
    demo.headers['Content-Security-Policy'].includes(
      'frame-ancestors ' + hosts.site + '; sandbox allow-scripts',
    ),
  )
  assert.equal(route('/id/galeri', env.VERCEL_BRANCH_URL).dest, '/$1/index.html')
  assert.equal(route('/api/staff', env.VERCEL_BRANCH_URL).status, 404)
  assert.equal(route('/id/admin/masuk', env.VERCEL_BRANCH_URL).status, 404)
  assert.equal(route('/en/admin/index.html', env.VERCEL_BRANCH_URL).status, 404)
  assert.equal(route('/', env.VERCEL_BRANCH_URL).headers.Location, '/id')
})
