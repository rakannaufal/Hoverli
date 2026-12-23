import assert from 'node:assert/strict'
import test from 'node:test'
import {
  checkFirewall,
  checkHttpsResponse,
  checkNodeListeners,
  checkSsh,
  checkTimer,
} from '../deploy/check-host.mjs'

test('accepts explicit incoming TCP rules with a restrictive default and IPv6 enabled', () => {
  const status = [
    'Status: active',
    'Default: deny (incoming), allow (outgoing), disabled (routed)',
    '22/tcp                       LIMIT IN    203.0.113.5',
    '80/tcp                       ALLOW IN    Anywhere',
    '443/tcp                      ALLOW IN    Anywhere',
    '443/tcp (v6)                 ALLOW IN    Anywhere (v6)',
    '8080,8082/tcp                DENY IN     Anywhere',
  ].join('\n')
  assert.doesNotThrow(() => checkFirewall(status, '# Policy\nIPV6=yes\n'))
  assert.throws(
    () => checkFirewall(status.replace('Status: active', 'Status: inactive'), 'IPV6=yes'),
    /not active/,
  )
  assert.throws(
    () => checkFirewall(status.replace('deny (incoming)', 'allow (incoming)'), 'IPV6=yes'),
    /default/,
  )
  assert.throws(() => checkFirewall(status, 'IPV6=no'), /IPv6/)
  assert.throws(() => checkFirewall(status.replace('80/tcp ', '81/tcp '), 'IPV6=yes'), /outside/)
  assert.throws(() => checkFirewall(status.replace('DENY IN', 'ALLOW IN'), 'IPV6=yes'), /outside/)
  assert.throws(() => checkFirewall(status.replace('80/tcp ', '80/udp '), 'IPV6=yes'), /outside/)
  assert.throws(() => checkFirewall(status.replace(/80\/tcp.*\n/, ''), 'IPV6=yes'), /missing/)
})

test('rejects password, interactive authentication, root login and alternate methods', () => {
  const output = [
    'port 22',
    'permitrootlogin no',
    'pubkeyauthentication yes',
    'passwordauthentication no',
    'kbdinteractiveauthentication no',
    'permitemptypasswords no',
    'hostbasedauthentication no',
    'gssapiauthentication no',
    'kerberosauthentication no',
    'authenticationmethods publickey',
  ].join('\n')
  assert.doesNotThrow(() => checkSsh(output))
  assert.doesNotThrow(() => checkSsh(output.replace('methods publickey', 'methods any')))
  assert.throws(
    () => checkSsh(output.replace('passwordauthentication no', 'passwordauthentication yes')),
    /passwordauthentication/,
  )
  assert.throws(
    () =>
      checkSsh(output.replace('kbdinteractiveauthentication no', 'kbdinteractiveauthentication yes')),
    /kbdinteractiveauthentication/,
  )
  assert.throws(
    () => checkSsh(output.replace('permitrootlogin no', 'permitrootlogin prohibit-password')),
    /permitrootlogin/,
  )
  assert.throws(
    () => checkSsh(output.replace('methods publickey', 'methods publickey,password')),
    /methods/,
  )
  assert.throws(() => checkSsh(output + '\nport 2222'), /SSH port/)
  assert.throws(() => checkSsh('passwordauthentication no'), /missing/)
})

test('checks both Node ports and rejects any extra wildcard, IP or unknown process bind', () => {
  const entry = (address, port, process = 'node') =>
    `LISTEN 0 511 ${address}:${port} 0.0.0.0:* users:(("${process}",pid=512,fd=19))`
  const site = entry('127.0.0.1', 8080)
  const demo = entry('127.0.0.1', 8082)
  assert.doesNotThrow(() => checkNodeListeners([entry('0.0.0.0', 443, 'nginx'), site, demo].join('\n')))
  assert.throws(() => checkNodeListeners(site), /8082/)
  for (const address of ['0.0.0.0', '[::]', '*', '192.0.2.10'])
    assert.throws(() => checkNodeListeners([site, demo, entry(address, 8082)].join('\n')), /only Node/)
  assert.throws(
    () => checkNodeListeners([site, entry('127.0.0.1', 8082, 'other')].join('\n')),
    /only Node/,
  )
})

test('checks that a timer is enabled, waiting, scheduled and triggers the matching service', () => {
  const unit = 'hoverli-retention.timer'
  const output = [
    'LoadState=loaded',
    'UnitFileState=enabled',
    'ActiveState=active',
    'SubState=waiting',
    'Unit=hoverli-retention.service',
    'NextElapseUSecRealtime=n/a',
    'NextElapseUSecMonotonic=5min',
  ].join('\n')
  assert.doesNotThrow(() => checkTimer(output, unit))
  for (const [before, after] of [
    ['LoadState=loaded', 'LoadState=not-found'],
    ['UnitFileState=enabled', 'UnitFileState=disabled'],
    ['ActiveState=active', 'ActiveState=inactive'],
    ['SubState=waiting', 'SubState=elapsed'],
    ['Unit=hoverli-retention.service', 'Unit=wrong.service'],
    ['Monotonic=5min', 'Monotonic=0'],
  ])
    assert.throws(() => checkTimer(output.replace(before, after), unit), /hoverli-retention\.timer/)
})

test('accepts a ready HTTPS endpoint and rejects redirect, unavailable, and absent results', () => {
  assert.doesNotThrow(() => checkHttpsResponse('200', 'demo.sample.org'))
  for (const status of ['000', '301', '308', '503', ''])
    assert.throws(() => checkHttpsResponse(status, 'demo.sample.org'), /demo\.sample\.org/)
})
