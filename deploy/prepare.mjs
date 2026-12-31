import { isIPv4 } from 'node:net'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8')
const domainPattern = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/
const reserved = /(?:^|\.)(?:test|invalid|example|localhost|local|example\.(?:org|net|com))$/

export function hostsFor(env) {
  const demo = !['SITE_HOST', 'DEMO_HOST', 'VPS_IPV4'].some((key) => key in env)
  const site = demo ? 'www.hoverli.test' : env.SITE_HOST
  const frames = demo ? 'demo.hoverli.test' : env.DEMO_HOST
  const ip = demo ? '192.0.2.10' : env.VPS_IPV4
  if (
    !site ||
    !frames ||
    !isIPv4(ip) ||
    site === frames ||
    [site, frames].some((name) => !domainPattern.test(name) || (!demo && reserved.test(name)))
  )
    throw Error(
      'Specify two distinct DNS hostnames and one VPS IPv4 address, or omit all three for rehearsal',
    )
  const [a, b, c] = ip.split('.').map(Number)
  if (
    !demo &&
    (a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && (b === 168 || (b === 0 && [0, 2].includes(c)))) ||
      (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) ||
      (a === 203 && b === 0 && c === 113))
  )
    throw Error('Public VPS IPv4 required')
  return { demo, site, frames, ip }
}

export function prepare(env) {
  const { demo, site, frames, ip } = hostsFor(env)
  const origins = 'PUBLIC_SITE_URL=https://' + site + '\nPUBLIC_PREVIEW_URL=https://' + frames + '\n'
  const hosts = 'SITE_HOST=' + site + '\nDEMO_HOST=' + frames + '\nVPS_IPV4=' + ip + '\n'
  const render = (file) => read(file).replaceAll('$SITE_HOST', site).replaceAll('$DEMO_HOST', frames)
  return {
    demo,
    site,
    files: {
      'hosts.env': hosts,
      'build.env': origins + 'PUBLIC_INDEXABLE=0\nGUIDE_SANDBOX=0\nGUIDE_RELEASE=gallery\n',
      'frames.env': origins,
      'serve.env.example': origins + read('serve.env.example'),
      'hoverli.conf': render('vps.nginx.conf'),
      'acme.conf': render('acme.nginx.conf'),
      'cloudflare.zone': [site, frames]
        .map((name) => name + '. 300 IN A ' + ip + ' ; cf_tags=cf-proxied:false\n')
        .join(''),
      'callbacks.json':
        JSON.stringify(
          {
            google: 'https://' + site + '/api/auth/callback/google',
            doku: 'https://' + site + '/api/webhooks/doku',
          },
          null,
          2,
        ) + '\n',
    },
  }
}

if (import.meta.main) {
  const { demo, site, files } = prepare(process.env)
  const directory = join('build', 'vps', demo ? 'rehearsal' : site)
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  for (const [name, body] of Object.entries(files))
    writeFileSync(join(directory, name), body, { mode: 0o600 })
  console.log(
    (demo ? 'Rehearsal only. ' : '') + 'Generated ' + directory + ' without secrets or network changes.',
  )
}
