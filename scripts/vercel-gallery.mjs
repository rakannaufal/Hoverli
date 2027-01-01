import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { donationProfile } from '../src/lib/donations.mjs'
import { supportEmail } from '../src/lib/brand.mjs'
import { routes } from '../src/lib/shared.ts'
import { validatePublicPages } from './release.mjs'

const json = (name) => JSON.parse(readFileSync(name, 'utf8'))
const deployment = /^[a-z0-9-]+\.vercel\.app$/
const production = { site: 'https://hoverli.vercel.app', frames: 'https://hoverli-demos.vercel.app' }

// Pin the reviewed set of locale, demo and code revisions, not just its size.
export function checkCatalog(rows) {
  const keys = rows.map(({ key }) => key).sort()
  const catalog = createHash('sha256').update(keys.join('\n')).digest('hex')
  assert.equal(
    catalog,
    '5ca240abb3a09cb92d231e7b454dcb74c9ed3c6535f97a50af5f989ce4627912',
    'Catalog changed; review before publishing',
  )
}

export function origins(env) {
  if (env.VERCEL_ENV === 'production') {
    assert.equal(env.VERCEL_GIT_COMMIT_REF, 'codex/hoverli-vercel')
    assert.equal(env.VERCEL_GIT_REPO_OWNER, 'rakannaufal')
    assert.equal(env.VERCEL_GIT_REPO_SLUG?.toLowerCase(), 'hoverli')
    return production
  }
  assert.equal(env.VERCEL_ENV, 'preview')
  const { VERCEL_URL: frames, VERCEL_BRANCH_URL: site } = env
  for (const domain of [site, frames]) {
    assert.match(domain, deployment)
    assert.ok(!Object.values(production).includes('https://' + domain))
  }
  assert.notEqual(site, frames)
  return { site: 'https://' + site, frames: 'https://' + frames }
}

// A status-only rule can still serve a matching file on the CDN. Keep the
// complete auth and staff subtrees outside the static output in both locales.
export function separatePrivatePages(client, privateDir) {
  for (const lang of ['id', 'en']) {
    const u = routes(lang)
    mkdirSync(join(privateDir, lang), { recursive: true })
    for (const path of [u.admin, u.account, u.login, u.register, u.verify]) {
      assert.match(path, /^\/(id|en)\/[a-z-]+$/)
      renameSync(join(client, path), join(privateDir, path))
    }
  }
}

export function outputConfig({ site, frames }, entries, moves) {
  const policies = new Set(
    entries.map((e) => e.headers.find((h) => h.key.toLowerCase() === 'content-security-policy')?.value),
  )
  assert.equal(policies.size, 1, 'Expected the same Astro security policy for every page')
  const [policy] = policies
  assert.ok(policy.includes('frame-src ' + frames + ';') && policy.includes("frame-ancestors 'none'"))
  const common = {
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  }
  const frameHeaders = {
    ...common,
    'Content-Security-Policy': `default-src 'none'; base-uri 'none'; object-src 'none'; form-action 'none'; script-src ${frames}; img-src ${frames} data:; style-src ${frames} 'unsafe-inline'; font-src ${frames}; frame-ancestors ${site}; sandbox allow-scripts`,
  }
  const demoHost = [{ type: 'host', value: new URL(frames).hostname }]
  const redirect = (src, Location) => ({ src, status: 307, headers: { Location } })
  const legacy = Object.entries({
    ...moves,
    '/id/kamus': '/id/galeri',
    '/en/glossary': '/en/gallery',
    '/id/api': '/id/docs',
    '/en/api': '/en/docs',
  }).map(([from, to]) => {
    for (const path of [from, to]) assert.match(path, /^\/(id|en)\/[a-z0-9/-]+$/)
    return redirect('^' + from + '/?$', to)
  })
  return {
    version: 3,
    routes: [
      // A frame document must never execute as part of the application origin.
      {
        src: '^/frames(?:/.*)?$',
        status: 404,
        dest: '/unavailable.txt',
        headers: {
          ...common,
          'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; sandbox",
        },
      },
      {
        src: '^/((?:id|en)/[a-t][0-9]{2,3}[a-z]/[a-f0-9]{12}/plus-jakarta-sans-latin\\.woff2)$',
        has: demoHost,
        dest: '/frames/$1',
        headers: { ...frameHeaders, 'Access-Control-Allow-Origin': '*' },
      },
      {
        src: '^/(bridge\\.js|runtime/[@a-zA-Z0-9_./-]+|(?:id|en)/[a-t][0-9]{2,3}[a-z]/[a-f0-9]{12}/[a-zA-Z0-9_.-]+)$',
        has: demoHost,
        dest: '/frames/$1',
        headers: frameHeaders,
      },
      { ...redirect('^/(.*)$', site + '/$1'), has: demoHost },
      {
        src: '^/(.*)$',
        headers: { ...common, 'Content-Security-Policy': policy, 'X-Frame-Options': 'DENY' },
        continue: true,
      },
      redirect('^/$', '/id'),
      ...legacy,
      {
        src: '^/api/(auth/status|contact)$',
        methods: ['GET', 'HEAD'],
        dest: '/availability/$1.json',
        headers: { 'Cache-Control': 'private, no-store' },
      },
      { src: '^/api(?:/.*)?$', status: 404 },
      { src: '^/(id|en)/admin(?:/.*)?$', status: 404 },
      { src: '^/((?:id|en)(?:/[a-zA-Z0-9_-]+)*)/?$', dest: '/$1/index.html', check: true },
      { handle: 'filesystem' },
      { src: '^/.*$', status: 404 },
    ],
  }
}

if (import.meta.main) {
  const hosts = origins(process.env)
  assert.ok(!existsSync('.env'), 'Build from a clean Git checkout')
  const env = {
    ...process.env,
    PUBLIC_SITE_URL: hosts.site,
    PUBLIC_PREVIEW_URL: hosts.frames,
    GUIDE_RELEASE: 'gallery',
    GUIDE_SANDBOX: '0',
    GUIDE_PRO: '0',
    GUIDE_ORDERS: 'off',
    GUIDE_AUTH: 'off',
    GUIDE_SUPPORT: 'off',
    GUIDE_STAFF_PORTAL: 'off',
    GUIDE_RECOGNITION: 'off',
    PUBLIC_OPERATOR_NAME: 'Hoverli',
    PUBLIC_OPERATOR_COUNTRY: 'Indonesia',
    PUBLIC_SUPPORT_EMAIL: supportEmail,
    PUBLIC_POLICY_DATE: '2026-12-22',
    GUIDE_TERMS_VERSION: 'gallery-v1',
    PUBLIC_INDEXABLE: '0',
    PUBLIC_USAGE_METRICS: '0',
    GUIDE_DONATION_URL:
      donationProfile(process.env.GUIDE_DONATION_URL ?? 'https://trakteer.id/hoverli')?.url ?? '',
    ASTRO_TELEMETRY_DISABLED: '1',
  }
  execFileSync('npm', ['run', 'build'], { env, stdio: 'inherit' })
  validatePublicPages('gallery', env.GUIDE_TERMS_VERSION, (path) =>
    readFileSync(join('dist/client', path), 'utf8'),
  )
  if (env.VERCEL_ENV === 'production') checkCatalog(json('.generated/sizes.json'))
  const config = outputConfig(
    hosts,
    json('dist/_headers.json'),
    json('.generated/config.json').movedPages,
  )
  const out = '.vercel/output'
  mkdirSync(out, { recursive: true })
  separatePrivatePages('dist/client', 'dist/private-pages')
  // Publish only verified static client assets. The server, credentials and workers stay outside.
  renameSync('dist/client', join(out, 'static'))
  writeFileSync(join(out, 'static/unavailable.txt'), 'Not found\n')
  const assets = join(out, 'static/frames')
  const folders = new Set()
  for (const file of json('.generated/release.json')) {
    if (!file.startsWith('.preview/') || file.endsWith('.json')) continue
    const name = file.slice('.preview/'.length)
    assert.match(name, /^[a-zA-Z0-9_@./-]+\.(?:html|js|css|webp|avif|woff2|svg)$/)
    assert.ok(!name.includes('..') && !name.startsWith('/'))
    const dir = join(assets, name, '..')
    if (!folders.has(dir)) {
      mkdirSync(dir, { recursive: true })
      folders.add(dir)
    }
    renameSync(file, join(assets, name))
  }
  const availability = join(out, 'static/availability')
  mkdirSync(join(availability, 'auth'), { recursive: true })
  writeFileSync(
    join(availability, 'auth/status.json'),
    JSON.stringify({ mode: 'disabled', signedIn: false }),
  )
  writeFileSync(join(availability, 'contact.json'), JSON.stringify({ enabled: false }))
  writeFileSync(join(out, 'config.json'), JSON.stringify(config))
  console.log('Static gallery ready', json('test-results/release.json').examples, 'demos')
}
