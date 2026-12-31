import assert from 'node:assert/strict'
import test from 'node:test'
import { origins, outputConfig } from '../scripts/vercel-gallery.mjs'

const env = {
  VERCEL_ENV: 'preview',
  VERCEL_URL: 'hoverli-unique.vercel.app',
  VERCEL_BRANCH_URL: 'hoverli-git-branch.vercel.app',
}
test('preview builds require distinct Vercel hosts', () => {
  for (const override of [
    { VERCEL_ENV: 'production' },
    { VERCEL_URL: env.VERCEL_BRANCH_URL },
    { VERCEL_BRANCH_URL: 'hoverli.vercel.app' },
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
  assert.equal(route('/', env.VERCEL_BRANCH_URL).headers.Location, '/id')
})
