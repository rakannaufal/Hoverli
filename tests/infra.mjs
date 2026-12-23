import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { parse } from 'yaml'
import { monitor } from '../deploy/monitor.mjs'
import { prepare } from '../deploy/prepare.mjs'

const env = { SITE_HOST: 'www.sample.org', DEMO_HOST: 'demo.sample.org', VPS_IPV4: '8.8.8.8' }
function fixture(t) {
  const directory = realpathSync(mkdtempSync(join(tmpdir(), 'hoverli-infra-')))
  t.after(() => rmSync(directory, { recursive: true, force: true }))
  return directory
}

test('rehearsal stays offline and public outputs never inherit provider credentials', () => {
  const sample = prepare({})
  assert.equal(sample.demo, true)
  assert.match(sample.files['cloudflare.zone'], /192\.0\.2\.10/)
  const { files } = prepare({ ...env, DOKU_SECRET_KEY: 'mock-secret', DATABASE_URL: 'mock-secret' })
  assert.ok(!JSON.stringify(files).includes('mock-secret'))
  assert.equal((files['cloudflare.zone'].match(/cf-proxied:false/g) ?? []).length, 2)
  assert.ok(files['hoverli.conf'].includes('proxy_set_header X-Forwarded-For $remote_addr;'))
  assert.ok(!files['hoverli.conf'].includes('$SITE_HOST'))
  assert.equal(files['frames.env'].trim().split('\n').length, 2)
  assert.match(files['serve.env.example'], /GUIDE_ORDERS=off/)
  assert.match(files['build.env'], /^GUIDE_RELEASE=gallery$/m)
  assert.deepEqual(JSON.parse(files['callbacks.json']), {
    google: 'https://www.sample.org/api/auth/callback/google',
    doku: 'https://www.sample.org/api/webhooks/doku',
  })
})

test('refuses incomplete, non-public, malformed or shared targets', () => {
  for (const invalid of [
    { DEMO_HOST: env.SITE_HOST },
    { SITE_HOST: 'bad.org\ninclude bad;' },
    { SITE_HOST: 'example.com' },
    { DEMO_HOST: '' },
    { VPS_IPV4: '127.0.0.1' },
    { VPS_IPV4: '192.168.0.1' },
    { VPS_IPV4: '169.254.169.254' },
    { VPS_IPV4: '1.2.3.4;' },
    { VPS_IPV4: undefined },
    { VPS_IPV4: '192.0.2.10' },
  ])
    assert.throws(() => prepare({ ...env, ...invalid }))
})

test('Kuma gets fixed health statuses and cannot receive service credentials', async (t) => {
  const folder = fixture(t)
  const file = join(folder, 'hoverli-20261218T020000Z.dump.age')
  const options = { ...env, KUMA_PUSH_TOKEN: 'mock-test-token', BACKUP_DIR: folder }
  let status,
    offline = false
  const request = async (url, init) => {
    assert.equal(init.redirect, 'error')
    if (typeof url === 'string') {
      assert.equal(init.method, 'HEAD')
      if (offline && url.includes('demo.')) throw Error('do-not-disclose')
      return { status: 200 }
    }
    assert.equal(url.origin, 'http://127.0.0.1:3001')
    assert.equal(url.pathname, '/api/push/mock-test-token')
    status = Object.fromEntries(url.searchParams)
    return Response.json({ ok: true })
  }
  await assert.rejects(monitor({ ...options, KUMA_PUSH_TOKEN: '../example/path' }, request))
  assert.deepEqual(await monitor(options, request), ['backup'])
  writeFileSync(file, 'fixture', { mode: 0o600 })
  assert.deepEqual(await monitor(options, request), [])
  assert.deepEqual(status, { status: 'up', msg: 'OK' })
  const scoped = { ...options, GUIDE_RELEASE: 'manual-test' }
  const probe = (enabled, payments) => async (url, init) => {
    if (init.method !== 'GET') return request(url, init)
    assert.equal(init.redirect, 'error')
    return Response.json(
      url.endsWith('/api/contact') ? { enabled } : { mode: 'production', signedIn: false, payments },
    )
  }
  assert.deepEqual(await monitor(scoped, probe(true, 'test')), [])
  assert.deepEqual(await monitor(scoped, probe(false, 'off')), ['billing', 'support'])
  const gallery = { ...options, GUIDE_RELEASE: 'gallery' }
  assert.deepEqual(await monitor(gallery, probe(true, 'live')), ['auth', 'billing'])
  const healthy = (url, init) =>
    typeof url === 'string' && url.endsWith('/api/auth/status')
      ? Response.json({ mode: 'disabled', signedIn: false })
      : probe(true, 'off')(url, init)
  assert.deepEqual(await monitor(gallery, healthy), [])
  assert.deepEqual(
    await monitor(gallery, (url, init) => {
      if (url === 'https://' + env.SITE_HOST + '/readyz')
        return new Response(null, { headers: { 'X-Hoverli-Review': 'renew' } })
      if (typeof url === 'string' && url.endsWith('/en/gallery'))
        return new Response(null, { status: 503 })
      return healthy(url, init)
    }),
    ['galleryEN', 'review'],
  )
  assert.deepEqual(status, { status: 'down', msg: 'galleryEN,review' })
  offline = true
  assert.deepEqual(await monitor(options, request, Date.now() + 27 * 3600 * 1000), ['backup', 'demo'])
  assert.deepEqual(status, { status: 'down', msg: 'backup,demo' })
  chmodSync(file, 0o644)
  assert.deepEqual(await monitor(options, request), ['backup', 'demo'])
  await assert.rejects(
    monitor(options, async () => Response.json({ ok: false })),
    /rejected heartbeat/,
  )
})

test('CI and Compose parse, promotion is opt-in, and shell scripts refuse implicit activation', () => {
  const workflow = parse(readFileSync('.github/workflows/verify.yml', 'utf8'))
  const compose = parse(readFileSync('deploy/uptime-kuma.compose.yml', 'utf8'))
  assert.deepEqual(compose.services['uptime-kuma'].ports, ['127.0.0.1:3001:3001'])
  assert.match(compose.services['uptime-kuma'].image, /@sha256:[a-f0-9]{64}$/)
  assert.equal(workflow.on.workflow_dispatch.inputs.promote.default, false)
  assert.equal(workflow.jobs.promote.needs, 'local')
  assert.equal(workflow.jobs.promote.environment, 'production')
  assert.match(workflow.jobs.promote.if, /refs\/heads\/main/)
  for (const job of Object.values(workflow.jobs))
    for (const step of job.steps) if (step.run) execFileSync('bash', ['-n'], { input: step.run })
  for (const file of [
    'deploy/install.sh',
    'deploy/promote.sh',
    'deploy/renew.sh',
    'deploy/backup.sh',
    'tests/backup.sh',
  ])
    execFileSync('bash', ['-n', file])
  assert.equal(spawnSync('bash', ['deploy/install.sh']).status, 2)
  assert.equal(spawnSync('bash', ['deploy/promote.sh'], { input: '../bad\n' }).status, 2)
})

test('simulated operator approval, release rejection, activation, and failed health rollback', (t) => {
  const root = fixture(t)
  const old = 'a'.repeat(40)
  const candidate = 'b'.repeat(40)
  for (const name of [old, candidate]) {
    const dir = join(root, 'releases', name)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, '.release-evidence.json'), '{}')
  }
  const approved = join(root, 'approved')
  mkdirSync(approved)
  writeFileSync(join(approved, old), '')
  symlinkSync('releases/' + old, join(root, 'current'))
  function run(mode) {
    return spawnSync(
      'bash',
      [
        '-c',
        [
          'source deploy/promote.sh',
          'cd -P "$1"',
          'site=site; demo=demo; mode=$3; old=$4',
          'stat() { echo 0; }',
          'systemctl() { echo "$*" >> calls; [[ $mode != deny || $2 != hoverli-check@* ]]; }',
          'if [[ $(uname) == Darwin ]]; then mv() { command mv -fh "$2" "$3"; }; fi',
          'sleep() { SECONDS=$((SECONDS + 350)); }',
          'ready() { [[ $mode != fail || $1 != demo || $(readlink current) == *"$old" ]]; }',
          'promote "$2" approved',
        ].join('\n'),
        'test',
        root,
        candidate,
        mode,
        old,
      ],
      { encoding: 'utf8' },
    )
  }
  const active = () => realpathSync(join(root, 'current')).split('/').at(-1)
  assert.notEqual(run('ok').status, 0)
  assert.equal(active(), old)
  writeFileSync(join(approved, candidate), '')
  assert.notEqual(run('deny').status, 0)
  rmSync(join(approved, old))
  assert.notEqual(run('ok').status, 0)
  writeFileSync(join(approved, old), '')
  assert.doesNotMatch(readFileSync(join(root, 'calls'), 'utf8'), /stop /)
  const failed = run('fail')
  assert.notEqual(failed.status, 0)
  assert.match(failed.stderr, /restored/)
  assert.equal(active(), old)
  const success = run('ok')
  assert.equal(success.status, 0, success.stderr)
  assert.equal(active(), candidate)
})
