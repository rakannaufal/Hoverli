import { spawn, execFileSync } from 'node:child_process'
import { demoServer } from './frames.mjs'
import { existsSync } from 'node:fs'

const dev = process.argv[2] === 'dev'
process.env.ASTRO_TELEMETRY_DISABLED = '1'
const env = process.env
const site = new URL(env.PUBLIC_SITE_URL || 'http://localhost:4321')
const preview = new URL(env.PUBLIC_PREVIEW_URL || 'http://127.0.0.1:4322')
const local = (host) => ['localhost', '127.0.0.1', '[::1]'].includes(host)
const isLocal = local(site.hostname)
if (!isLocal) throw Error('Use npm start for a managed HTTPS deployment')
if (site.hostname === preview.hostname || isLocal !== local(preview.hostname))
  throw Error('Set separate gallery and preview hosts')
if (env.GUIDE_SANDBOX === '1' && (!isLocal || (env.HOST && !local(env.HOST))))
  throw Error('Test accounts can only run on a loopback host')
if (dev) execFileSync(process.execPath, ['scripts/build-examples.mjs'], { stdio: 'inherit' })
else if (!existsSync('dist/server/entry.mjs')) throw Error('Run npm run build first')
const frames = demoServer(site, preview)
frames.listen(Number(env.PREVIEW_PORT || preview.port || 4322), '127.0.0.1', () =>
  console.log('Preview origin', preview.origin),
)
const child = spawn(
  process.execPath,
  // Keep Astro in the foreground so the separate demo origin stays alive with it.
  dev
    ? [
        'node_modules/astro/bin/astro.mjs',
        'dev',
        '--ignore-lock',
        '--host',
        site.hostname,
        '--port',
        site.port || '4321',
      ]
    : ['scripts/serve.mjs'],
  {
    stdio: 'inherit',
    env: { ...env, HOST: env.HOST || 'localhost', PORT: env.PORT || site.port || '4321' },
  },
)
child.on('exit', (code) => {
  frames.close()
  process.exitCode = code ?? 0
})
for (const sig of ['SIGTERM', 'SIGINT'])
  process.on(sig, () => {
    child.kill(sig)
    frames.close()
  })
