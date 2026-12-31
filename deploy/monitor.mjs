import { readdir, lstat } from 'node:fs/promises'
import { join } from 'node:path'
import { hostsFor } from './prepare.mjs'

async function backupRecent(folder, now) {
  const names = (await readdir(folder)).filter((name) => /^hoverli-\d{8}T\d{6}Z\.dump\.age$/.test(name))
  if (!names.length) return false
  const file = await lstat(join(folder, names.sort().at(-1)))
  const age = now - Math.floor(file.mtimeMs)
  return file.isFile() && file.size > 0 && (file.mode & 0o077) === 0 && age >= 0 && age < 26 * 3600000
}

export async function monitor(env, request = fetch, now = Date.now()) {
  const { demo, site } = hostsFor(env)
  if (demo || !/^[a-zA-Z0-9_-]{10,128}$/.test(env.KUMA_PUSH_TOKEN ?? '') || !env.BACKUP_DIR)
    throw Error('Missing monitoring configuration')
  const checks = {
    site: 'https://' + site + '/readyz',
    demo: 'https://' + env.DEMO_HOST + '/readyz',
    gallery: 'https://' + site + '/id/galeri',
  }
  const failed = []
  if (
    env.GUIDE_RELEASE &&
    !['gallery', 'accounts', 'manual-test', 'manual-live'].includes(env.GUIDE_RELEASE)
  )
    throw Error('Invalid monitor scope')
  if (env.GUIDE_RELEASE) {
    checks.support = 'https://' + site + '/api/contact'
    checks.auth = 'https://' + site + '/api/auth/status'
    checks.galleryEN = 'https://' + site + '/en/gallery'
  }
  await Promise.all(
    Object.entries(checks).map(async ([label, url]) => {
      try {
        const res = await request(url, {
          method: label === 'support' || label === 'auth' ? 'GET' : 'HEAD',
          redirect: 'error',
          signal: AbortSignal.timeout(6000),
        })
        if (res.status !== 200) failed.push(label)
        else if (label === 'site' && res.headers?.get('X-Hoverli-Review') === 'renew')
          failed.push('review')
        else if (label === 'support' && (await res.json()).enabled !== true) failed.push(label)
        else if (label === 'auth') {
          const data = await res.json()
          const expected = env.GUIDE_RELEASE === 'gallery' ? 'disabled' : 'production'
          if (data.mode !== expected || data.signedIn !== false) failed.push(label)
          if (env.GUIDE_RELEASE === 'gallery' && data.payments && data.payments !== 'off')
            failed.push('billing')
          if (env.GUIDE_RELEASE.startsWith('manual-') && data.payments !== env.GUIDE_RELEASE.slice(7))
            failed.push('billing')
        }
      } catch {
        failed.push(label)
      }
    }),
  )
  if (!(await backupRecent(env.BACKUP_DIR, now).catch(() => false))) failed.push('backup')
  // Send only fixed labels. The Kuma API token must never appear in logs.
  const push = new URL('http://127.0.0.1:3001/api/push/' + env.KUMA_PUSH_TOKEN)
  push.searchParams.set('status', failed.length ? 'down' : 'up')
  push.searchParams.set('msg', failed.sort().join(',') || 'OK')
  const result = await request(push, { redirect: 'error', signal: AbortSignal.timeout(4000) })
  if (!result.ok || (await result.json()).ok !== true) throw Error('Monitor rejected heartbeat')
  return failed
}

if (import.meta.main) {
  try {
    const failed = await monitor(process.env)
    if (failed.length) {
      console.error('Unhealthy checks:', failed.join(','))
      process.exitCode = 1
    }
  } catch {
    console.error('Cannot send monitoring heartbeat')
    process.exitCode = 1
  }
}
