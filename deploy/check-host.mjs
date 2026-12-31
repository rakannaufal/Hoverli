import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { isIP } from 'node:net'
import { hostsFor } from './prepare.mjs'

const path = '/usr/sbin:/usr/bin:/sbin:/bin'
const certificate = '/etc/letsencrypt/live/hoverli/fullchain.pem'

function requireCheck(valid, message) {
  if (!valid) throw new Error(message)
}

function command(file, args) {
  try {
    return execFileSync(file, args, {
      encoding: 'utf8',
      env: { PATH: path, LC_ALL: 'C' },
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 12000,
    })
  } catch {
    throw new Error(file + ' failed or is unavailable')
  }
}

export function checkFirewall(status, config) {
  requireCheck(/^Status: active$/m.test(status), 'UFW is not active')
  requireCheck(
    /^Default: (?:deny|reject) \(incoming\), /m.test(status),
    'UFW does not deny or reject unsolicited incoming traffic by default',
  )
  requireCheck(/^\s*IPV6=yes\s*$/m.test(config), 'UFW IPv6 protection is not enabled')
  const rules = status.split('\n').filter((line) => /\b(?:ALLOW|LIMIT) IN\b/.test(line))
  for (const rule of rules) {
    requireCheck(
      /^\s*(?:22\/tcp|80\/tcp|443\/tcp)(?:\s+\(v6\))?\s+(?:ALLOW|LIMIT) IN\s+\S/.test(rule),
      'UFW has an inbound allow or limit rule outside the explicit TCP ports 22, 80 and 443',
    )
  }
  for (const port of [22, 80, 443])
    requireCheck(
      rules.some((rule) => rule.trimStart().startsWith(port + '/tcp ')),
      'UFW is missing an explicit TCP rule for port ' + port,
    )
}

function properties(text, separator) {
  return new Map(
    text
      .trim()
      .split('\n')
      .map((line) => {
        const index = line.indexOf(separator)
        return [line.slice(0, index), line.slice(index + separator.length)]
      }),
  )
}

export function checkSsh(output) {
  const config = properties(output, ' ')
  for (const [field, expected] of [
    ['permitrootlogin', 'no'],
    ['pubkeyauthentication', 'yes'],
    ['passwordauthentication', 'no'],
    ['kbdinteractiveauthentication', 'no'],
    ['permitemptypasswords', 'no'],
    ['hostbasedauthentication', 'no'],
    ['gssapiauthentication', 'no'],
    ['kerberosauthentication', 'no'],
  ]) {
    requireCheck(config.get(field) === expected, 'Unsafe or missing effective SSH setting: ' + field)
  }
  requireCheck(
    ['any', 'publickey'].includes(config.get('authenticationmethods')),
    'Effective SSH authentication methods do not allow a public-key-only login',
  )
  requireCheck(
    output.match(/^port \d+$/gm)?.join(' ') === 'port 22',
    'Expected one effective SSH port, TCP 22',
  )
}

export function checkNodeListeners(output) {
  const listeners = output
    .trim()
    .split('\n')
    .map((line) => line.trim().split(/\s+/))
  for (const port of [8080, 8082]) {
    const matches = listeners.filter((row) => row[3]?.endsWith(':' + port))
    requireCheck(matches.length > 0, 'No listener found on Node port ' + port)
    requireCheck(
      matches.every(
        (row) =>
          row[0] === 'LISTEN' &&
          row[3] === '127.0.0.1:' + port &&
          row.slice(5).join(' ').includes('("node",pid='),
      ),
      'Expected only Node on 127.0.0.1:' + port,
    )
  }
}

export function checkTimer(output, unit) {
  const fields = properties(output, '=')
  const scheduled = ['NextElapseUSecRealtime', 'NextElapseUSecMonotonic'].some((field) => {
    const next = fields.get(field)
    return !!next && !['0', 'n/a', 'infinity', '(never)'].includes(next)
  })
  requireCheck(
    fields.get('LoadState') === 'loaded' &&
      fields.get('UnitFileState') === 'enabled' &&
      fields.get('ActiveState') === 'active' &&
      fields.get('SubState') === 'waiting' &&
      fields.get('Unit') === unit.replace(/\.timer$/, '.service') &&
      scheduled,
    unit + ' was not enabled, active, waiting, scheduled and pointing to its expected service',
  )
}

export function checkHttpsResponse(status, host) {
  requireCheck(status.trim() === '200', 'HTTPS readiness did not return 200 for ' + host)
}

function runHostCheck() {
  requireCheck(process.argv.length === 2, 'Set the documented variables and run without arguments')
  requireCheck(
    process.platform === 'linux' && process.getuid() === 0 && existsSync('/run/systemd/system'),
    'Run as root on the prepared Ubuntu VPS with systemd',
  )
  requireCheck(/^ID=ubuntu$/m.test(readFileSync('/etc/os-release', 'utf8')), 'The host is not Ubuntu')
  const { demo, site, frames } = hostsFor(process.env)
  requireCheck(!demo, 'Provide the actual SITE_HOST, DEMO_HOST and VPS_IPV4')
  const {
    GUIDE_RELEASE: scope,
    SSH_CHECK_USER: user,
    SSH_CHECK_ADDRESS: address,
    SSH_CHECK_HOST: host,
    SSH_CHECK_LOCAL_ADDRESS: local,
  } = process.env
  requireCheck(
    ['gallery', 'accounts', 'manual-test', 'manual-live'].includes(scope),
    'Set GUIDE_RELEASE to the deployed scope',
  )
  requireCheck(
    /^[a-z_][a-z0-9_-]{0,31}$/.test(user ?? '') &&
      user !== 'root' &&
      isIP(address ?? '') &&
      /^(?:[a-z0-9][a-z0-9.-]{0,252}|[a-fA-F0-9:]+)$/.test(host ?? '') &&
      isIP(local ?? ''),
    'Provide valid SSH context variables for a non-root administrator on port 22',
  )
  const administrator = readFileSync('/etc/passwd', 'utf8')
    .split('\n')
    .find((line) => line.startsWith(user + ':'))
  requireCheck(
    administrator && Number(administrator.split(':')[2]) > 0,
    'Expected a local non-root administrator',
  )
  const checks = [
    [
      'Firewall',
      () =>
        checkFirewall(command('ufw', ['status', 'verbose']), readFileSync('/etc/default/ufw', 'utf8')),
    ],
    [
      'SSH (global and specified connection)',
      () => {
        checkSsh(command('sshd', ['-T']))
        for (const name of [user, 'root'])
          checkSsh(
            command('sshd', [
              '-T',
              '-C',
              `user=${name},addr=${address},host=${host},laddr=${local},lport=22`,
            ]),
          )
      },
    ],
    ['Node listeners', () => checkNodeListeners(command('ss', ['-H', '-ltnp']))],
    ...[site, frames].map((name) => [
      'HTTPS ' + name,
      () => {
        command('openssl', ['x509', '-in', certificate, '-noout', '-checkend', '86400'])
        const status = command('curl', [
          '--disable',
          '--silent',
          '--show-error',
          '--noproxy',
          '*',
          '--proto',
          '=https',
          '--max-time',
          '10',
          '--head',
          '--output',
          '/dev/null',
          '--write-out',
          '%{http_code}',
          '--resolve',
          `${name}:443:127.0.0.1`,
          `https://${name}/readyz`,
        ])
        checkHttpsResponse(status, name)
      },
    ]),
    ...[
      'certbot.timer',
      'hoverli-retention.timer',
      ...(scope.startsWith('manual-') ? ['hoverli-reconcile.timer'] : []),
    ].map((unit) => [
      unit,
      () =>
        checkTimer(
          command('systemctl', [
            'show',
            '--no-pager',
            '--property=LoadState,UnitFileState,ActiveState,SubState,Unit,NextElapseUSecRealtime,NextElapseUSecMonotonic',
            unit,
          ]),
          unit,
        ),
    ]),
  ]
  let failed = false
  for (const [label, check] of checks) {
    try {
      check()
      console.log('PASS ' + label)
    } catch (error) {
      failed = true
      console.error('FAIL ' + label + ': ' + (error.code ? 'inspection failed' : error.message))
    }
  }
  if (failed) process.exitCode = 1
}

if (import.meta.main) {
  try {
    runHostCheck()
  } catch (error) {
    console.error('FAIL: ' + (error.code ? 'host inspection failed' : error.message))
    process.exitCode = 1
  }
}
