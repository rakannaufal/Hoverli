import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { randomBytes } from 'node:crypto'
import pg from 'pg'
const root = resolve('.local')
const data = join(root, 'postgres'),
  socket = join(root, 'socket')
const operation = process.argv[2]
const run = (command, args) => execFileSync(command, args, { stdio: 'inherit' })
if (operation === 'stop') {
  if (existsSync(join(data, 'postmaster.pid'))) run('pg_ctl', ['stop', '-w', '-D', data])
  process.exit(0)
}
if (operation !== 'start' || !/^[a-zA-Z0-9_./-]+$/.test(socket) || socket.length > 78)
  throw Error('Use a short local workspace path without whitespace.')
process.umask(0o077)
for (const dir of [root, socket]) mkdirSync(dir, { recursive: true, mode: 0o700 })
const secret = () => randomBytes(32).toString('base64url')
const admin = join(root, 'cluster-key'),
  path = join(root, 'sandbox.json')
if (!existsSync(admin)) writeFileSync(admin, secret() + '\n', { flag: 'wx' })
if (!existsSync(path))
  writeFileSync(path, JSON.stringify({ password: secret(), auth: secret(), callback: secret() }), {
    flag: 'wx',
  })
const config = JSON.parse(readFileSync(path, 'utf8'))
if (!existsSync(join(data, 'PG_VERSION'))) {
  run('initdb', [
    '--encoding=UTF8',
    '--locale=C',
    '--username=guide_init',
    '--auth=scram-sha-256',
    '--pwfile=' + admin,
    '-D',
    data,
  ])
}
if (!existsSync(join(data, 'postmaster.pid'))) {
  run('pg_ctl', [
    'start',
    '-w',
    '-D',
    data,
    '-l',
    join(root, 'postgres.log'),
    '-o',
    `-k ${socket} -p 55432 -c listen_addresses='' -c unix_socket_permissions=0700 -c log_min_error_statement=panic -c log_parameter_max_length_on_error=0`,
  ])
}
const db = new pg.Client({
  host: socket,
  port: 55432,
  user: 'guide_init',
  database: 'postgres',
  password: readFileSync(admin, 'utf8').trim(),
})
await db.connect()
try {
  if (!(await db.query("SELECT FROM pg_roles WHERE rolname = 'guide_app'")).rowCount) {
    await db.query(
      'CREATE ROLE guide_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD ' +
        pg.escapeLiteral(config.password),
    )
  }
  if (!(await db.query("SELECT FROM pg_database WHERE datname = 'guide_test'")).rowCount) {
    await db.query('CREATE DATABASE guide_test OWNER guide_app')
  }
} finally {
  await db.end()
}
console.log('Local sandbox database ready on its private Unix socket.')
