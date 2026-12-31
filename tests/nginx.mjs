import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer, request as http } from 'node:http'
import { request as https } from 'node:https'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'
import { prepare } from '../deploy/prepare.mjs'
import { configuration, listener } from '../scripts/serve.mjs'
import { demoServer } from '../scripts/frames.mjs'

const { site, files } = prepare({})
const demo = 'demo.hoverli.test'
const ip = '127.0.0.1'
const state = { ready: true }
const config = configuration({ PUBLIC_SITE_URL: 'https://' + site, GUIDE_TRUSTED_PROXY_IP: ip })
const webhookPath = '/api/webhooks/doku'
const notificationHeaders = {
  'client-id': 'MCH-fixture',
  'request-id': 'request-fixture',
  'request-timestamp': new Date().toISOString().slice(0, 19) + 'Z',
  'content-type': 'application/json; charset=utf-8',
  signature: 'HMACSHA256=fixture+/=',
}
let client, demoCookie, notification
const app = createServer(
  listener(
    config,
    (req, res) => {
      client = req.headers['x-forwarded-for']
      if (req.url === webhookPath) {
        const chunks = []
        req.on('data', (chunk) => chunks.push(chunk))
        req.on('end', () => {
          notification = { headers: req.headers, body: Buffer.concat(chunks) }
          res.end('OK')
        })
        return
      }
      res.end('test')
    },
    state,
  ),
)
const frames = demoServer(config.site, new URL('https://' + demo))
frames.prependListener('request', (req) => {
  demoCookie = req.headers.cookie ?? null
})
const directory = mkdtempSync(join(tmpdir(), 'hoverli-nginx-'))
let child
async function bind(server) {
  server.listen(0, ip)
  await once(server, 'listening')
  return server.address().port
}
const executable = 'nginx'
const options = ['-e', 'stderr', '-p', directory + '/', '-c', 'nginx.conf']
try {
  const appPort = await bind(app)
  const demoPort = await bind(frames)
  const secure = createServer()
  const port = await bind(secure)
  const plain = createServer()
  const httpPort = await bind(plain)
  await new Promise((resolve) => plain.close(resolve))
  await new Promise((resolve) => secure.close(resolve))
  execFileSync(
    'openssl',
    [
      'req',
      '-x509',
      '-newkey',
      'rsa:2048',
      '-nodes',
      '-days',
      '1',
      '-subj',
      '/CN=' + site,
      '-addext',
      'subjectAltName=DNS:' + site + ',DNS:' + demo,
      '-keyout',
      'privkey.pem',
      '-out',
      'fullchain.pem',
    ],
    { cwd: directory, stdio: 'ignore' },
  )
  const ca = readFileSync(join(directory, 'fullchain.pem'))
  for (const name of ['acme.conf', 'hoverli.conf']) {
    const body = files[name]
      .replaceAll('listen 80 ', 'listen ' + ip + ':' + httpPort + ' ')
      .replaceAll('listen 80;', 'listen ' + ip + ':' + httpPort + ';')
      .replaceAll('listen 443 ', 'listen ' + ip + ':' + port + ' ')
      .replace(/^ *listen \[::\].*$/gm, '')
      .replaceAll('/etc/letsencrypt/live/hoverli/', directory + '/')
      .replaceAll('127.0.0.1:8080', ip + ':' + appPort)
      .replaceAll('127.0.0.1:8082', ip + ':' + demoPort)
    writeFileSync(
      join(directory, 'nginx.conf'),
      'daemon off; master_process off; pid nginx.pid; error_log stderr crit; events {} http { access_log off; client_body_temp_path body; proxy_temp_path proxy; fastcgi_temp_path fastcgi; scgi_temp_path scgi; uwsgi_temp_path uwsgi;\n' +
        body +
        '\n}',
    )
    execFileSync(executable, [...options, '-t'])
  }
  child = spawn(executable, options, { stdio: 'inherit' })
  function probe(host, path, method = 'GET', secure = true, body) {
    return new Promise((resolve, reject) => {
      const req = (secure ? https : http)(
        {
          host: ip,
          port: secure ? port : httpPort,
          servername: host,
          ca,
          method,
          path,
          agent: false,
          headers: {
            host,
            cookie: 'sample=1',
            'x-forwarded-for': '192.0.2.123',
            ...(body ? notificationHeaders : {}),
          },
        },
        (res) => {
          res.resume()
          res.once('end', () => resolve(res))
        },
      )
      req.setTimeout(3000, () => req.destroy(Error('Timeout')))
      req.once('error', reject)
      req.end(body)
    })
  }
  for (let n = 0; n < 50; n++) {
    try {
      assert.equal((await probe(site, '/readyz')).statusCode, 200)
      break
    } catch (error) {
      if (error.code !== 'ECONNREFUSED' || n === 49) throw error
      await wait(40)
    }
  }
  assert.equal((await probe(site, '/id', 'GET', false)).headers.location, 'https://' + site + '/id')
  assert.equal((await probe(site, '/api/auth/status')).headers['cache-control'], 'no-store')
  assert.equal(client, ip)
  assert.equal((await probe(site, webhookPath)).statusCode, 403)
  const post = (body) => probe(site, webhookPath, 'POST', true, body)
  // DOKU signs the original bytes, including whitespace and non-ASCII characters.
  const body = Buffer.from('{ "order": { "amount": 69000 }, "note": "Pro · Mandiri" }\n')
  assert.equal((await post(body)).statusCode, 200)
  assert.deepEqual(notification.body, body)
  for (const [key, value] of Object.entries(notificationHeaders))
    assert.equal(notification.headers[key], value)
  notification = undefined
  assert.equal((await post(Buffer.alloc(32769))).statusCode, 413)
  assert.equal(notification, undefined)
  assert.equal((await probe(demo, '/readyz', 'HEAD')).statusCode, 200)
  assert.equal(demoCookie, null)
  assert.equal((await probe(demo, '/readyz', 'POST')).statusCode, 403)
  assert.equal((await probe(demo, '/internal-check')).statusCode, 404)
  state.ready = false
  assert.ok((await probe(demo, '/readyz')).statusCode >= 500)
  console.log(
    'Nginx HTTPS, ACME syntax, canonical proxy, webhook headers, bytes, limits, demo isolation and readiness OK',
  )
} finally {
  if (child && child.exitCode === null && !child.signalCode) {
    const exited = once(child, 'exit')
    child.kill('SIGTERM')
    await exited
  }
  app.close()
  frames.close()
  rmSync(directory, { recursive: true, force: true })
}
