// These checks only touch customers created within this test, never existing logins.
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { mkdirSync, readFileSync, statSync } from 'node:fs'
import { AxeBuilder } from '@axe-core/playwright'
import { services, sandbox, origin } from '../src/server/local.mjs'
import { launch, context, site } from './browser.mjs'
import { checkButtons } from './buttons.mjs'

assert.ok(sandbox && site === origin && site === 'http://localhost:4321')
const { pool } = services()
const accountFile = '.local/akun-uji.txt'
assert.equal(statSync(accountFile).mode & 0o077, 0)
const accounts = new Map(
  readFileSync(accountFile, 'utf8')
    .trim()
    .split('\n')
    .slice(5)
    .map((line) => line.split(' | ').slice(1)),
)
const folder = 'test-results/workspace'
mkdirSync(folder, { recursive: true })
const alias = 'qa-' + randomUUID() + '@example.test'
const otpAlias = 'qa-' + randomUUID() + '@example.test'
const batch = 'users-' + randomBytes(10).toString('hex')
const samples = Array.from({ length: 21 }, () => randomUUID())
const headers = { origin, 'x-guide': '1' }
const browser = await launch()
const { ctx, page, errors } = await context(browser, 1440, 950)
page.setDefaultTimeout(15000)
const client = () => browser.newContext({ baseURL: site })
const user = await client()
const other = await client()
const post = async (ctx, path, data, expected = 200) => {
  const response = await ctx.request.post('/api/' + path, { data, headers, maxRedirects: 0 })
  assert.equal(response.status(), expected, path)
  return response.json()
}
async function login(ctx, role) {
  const email = role + '@example.test'
  assert.equal(
    (await post(ctx, 'staff/preview-login', { email, password: accounts.get(email) })).area,
    'staff',
  )
  const { binding } = await post(ctx, 'staff', { action: 'session' })
  return async (action, fields = {}, code = 200) =>
    (await post(ctx, 'staff', { action, binding, ...fields }, code)).result
}
async function checkLayout(name) {
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(async () => {
      window.scrollTo({ top: 0, behavior: 'instant' })
      await Promise.allSettled(
        document
          .querySelector('#staff-panel')
          .getAnimations({ subtree: true })
          .map((a) => a.finished),
      )
    })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name)
    await checkButtons(page, name)
    if (width === 390 || width === 1440)
      await page.screenshot({
        path: folder + '/customer-' + name + '-' + width + '.png',
        fullPage: true,
      })
  }
  const { violations } = await new AxeBuilder({ page }).include('#content').analyze()
  assert.deepEqual(
    violations.map((v) => [v.id, v.nodes[0].target]),
    [],
  )
}
const proof = () => randomBytes(32).toString('hex')
const google = (ctx, expected = 200) => post(ctx, 'auth/google', { purpose: 'login', alias }, expected)
const active = async (ctx) => (await (await ctx.request.get('/api/auth/status')).json()).signedIn
const op = (action) => page.locator('[data-op="' + action + '"]')
async function confirm(name, reason, text) {
  await op(name).click()
  await page.waitForSelector('#customer-reason:focus')
  await page.selectOption('#customer-reason', reason)
  await op('sample-customer-proof').click()
  const receipt = page.waitForResponse(
    (response) =>
      response.url() === site + '/api/staff' && response.request().postDataJSON().action === name,
  )
  await op('customer-confirm').press('Enter')
  assert.equal((await receipt).status(), 200)
  await page.locator('#customer-status').getByText(text, { exact: true }).waitFor()
  // The receipt precedes the authoritative reload. Wait for the replacement
  // detail and the end of its entrance before clicking the next action.
  await page.waitForSelector('#staff-panel h3:focus')
  await page.locator('.customer-facts').evaluate(async (facts) => {
    await Promise.all(facts.getAnimations().map((animation) => animation.finished))
  })
  await op('customer-refresh').waitFor()
}
let target, otpOwner
try {
  const mode = await (await user.request.get('/api/auth/status?flow=access')).json()
  assert.equal(mode.mode, 'local')
  await other.addCookies((await user.cookies()).filter((c) => c.name === 'guide_device'))
  await post(user, 'auth/google', { purpose: 'register', accepted: true, alias })
  const owner = await services().auth.api.getSession({
    headers: new Headers({
      cookie: (await user.cookies()).map((c) => c.name + '=' + c.value).join('; '),
    }),
  })
  assert.ok(owner?.user.emailVerified)
  target = owner.user.id
  await google(other)
  assert.ok((await active(user)) && (await active(other)))
  await post(user, 'staff', { action: 'customers', binding: proof() }, 401)
  const manager = await login(ctx, 'access')
  const second = await login(await client(), 'access-2')
  const support = await login(await client(), 'support')
  await support('customers', {}, 403)
  await support('customer', { target }, 403)
  await support('customer-suspend', { target, decision: '0:security', evidence: proof() }, 403)
  await manager('customers', { decision: 'bad:query' }, 400)
  await manager('customer-suspend', { target, decision: '0:security' }, 400)
  const before = await second('customer', { target })
  assert.equal(before.sessions, 2)
  assert.deepEqual(Object.keys(before).sort(), [
    'email',
    'google',
    'id',
    'joined',
    'name',
    'plan',
    'sessions',
    'suspended_at',
    'version',
  ])
  const { rows } = await manager('customers', { decision: 'free:' + target })
  assert.equal(rows.length, 1)
  assert.deepEqual(Object.keys(rows[0]).sort(), ['email', 'id', 'name', 'plan', 'suspended_at'])
  assert.equal(rows[0].email, alias)
  assert.equal((await manager('customers', { decision: 'pro:' + alias })).rows.length, 0)
  await page.goto('/id/admin#customers')
  await page.waitForSelector('#customer-list')
  await pool.query(
    `WITH sample AS (
       INSERT INTO "user"(id,name,email,"emailVerified","createdAt","updatedAt")
       SELECT id,$1,id||'@example.test',true,now(),now() FROM unnest($2::text[]) id
       RETURNING id,email
     ) INSERT INTO local_identities(owner_id,alias,device_hash) SELECT id,email,$1 FROM sample`,
    [batch, samples],
  )
  await page.fill('#customer-query', batch)
  await page.press('#customer-query', 'Enter')
  await op('customer-next').waitFor()
  const accounts = () => page.locator('#customer-list td:first-child span').allTextContents()
  const first = await accounts()
  assert.equal(first.length, 20)
  await op('customer-next').click()
  await op('customer-prev').waitFor()
  assert.equal(new Set(first.concat(await accounts())).size, 21)
  await op('customer-prev').click()
  await op('customer-next').waitFor()
  assert.deepEqual(await accounts(), first)
  await op('customer').first().click()
  await op('customer-refresh').click()
  await op('customer-back').click()
  await op('customer-next').waitFor()
  await page.fill('#customer-query', 'no-match-' + randomUUID())
  await page.press('#customer-query', 'Enter')
  await page.getByText('Pengguna tidak ditemukan.', { exact: false }).waitFor()
  await op('customer-reset').click()
  await page.waitForSelector('#customer-list')
  await page.fill('#customer-query', alias)
  await page.selectOption('#customer-filter', 'free')
  await page.waitForFunction(() => document.querySelectorAll('#customer-list tbody tr').length === 1)
  await op('customer').press('Enter')
  await page.locator('.customer-facts').getByText(target).waitFor()
  await checkLayout('detail')
  await op('customer-suspend').click()
  assert.ok(
    await page
      .locator('#customer-impact')
      .evaluate(
        (el) =>
          el.getBoundingClientRect().top >=
          document.querySelector('.mast').getBoundingClientRect().bottom,
      ),
  )
  await checkLayout('confirm')
  await op('customer-confirm').click()
  assert.ok(await page.locator('#customer-reason:invalid:focus').count())
  assert.match(await page.innerText('#customer-validation'), /Pilih alasan/)
  await page.selectOption('#customer-reason', 'security')
  await page.fill('#customer-proof', 'invalid')
  await op('customer-confirm').click()
  assert.ok(await page.locator('#customer-proof:invalid:focus').count())
  assert.match(await page.innerText('#customer-validation'), /64 karakter/)
  await page.keyboard.press('Escape')
  assert.ok(await op('customer-suspend').evaluate((n) => document.activeElement === n))
  assert.equal((await manager('customer', { target })).version, 0)
  await confirm('customer-signout', 'security', 'Semua sesi diakhiri.')
  assert.equal(await active(user), false)
  assert.equal(await active(other), false)
  await google(user)
  await second('customer-suspend', { target, decision: '0:security', evidence: proof() }, 409)
  assert.equal(await active(user), true)
  await confirm('customer-suspend', 'request', 'Akses ditangguhkan.')
  assert.equal(await active(user), false)
  assert.equal((await google(other, 403)).error, 'suspended')
  assert.equal((await manager('customers', { decision: 'suspended:' + alias })).rows.length, 1)
  await second('customer-resume', { target, decision: '2:request', evidence: proof() }, 409)
  await confirm('customer-resume', 'resolved', 'Akses dipulihkan.')
  assert.equal(await active(user), false)
  await google(other)
  assert.ok(await active(other))
  await op('customer-back').click()
  await page.waitForSelector('[data-op=customer]:focus')
  assert.equal(await page.inputValue('#customer-query'), alias)
  assert.equal(await page.inputValue('#customer-filter'), 'free')
  const audit = await pool.query(
    "SELECT action,subject FROM operations_audit WHERE subject LIKE $1 AND action LIKE 'customer-%' ORDER BY id",
    [target + ':%'],
  )
  assert.deepEqual(audit.rows, [
    { action: 'customer-signout', subject: target + ':security' },
    { action: 'customer-suspend', subject: target + ':request' },
    { action: 'customer-resume', subject: target + ':resolved' },
  ])
  assert.equal(
    (await pool.query('SELECT 1 FROM operations_audit WHERE strpos(subject,$1)>0', [alias])).rowCount,
    0,
  )
  // Separate synthetic mailbox. Only the loopback sandbox exposes a test code.
  const inbox = await client()
  async function issueCode(purpose = 'login') {
    await post(inbox, 'auth/code', { purpose, alias: otpAlias, accepted: purpose === 'register' })
    const challenge = await (await inbox.request.get('/api/auth/challenge')).json()
    assert.equal(challenge.alias, otpAlias)
    return challenge.code
  }
  await post(inbox, 'auth/verify', { otp: await issueCode('register') })
  const match = await manager('customers', { decision: 'free:' + otpAlias })
  assert.equal(match.rows.length, 1)
  otpOwner = match.rows[0].id
  await post(inbox, 'auth/logout', {})
  const prior = await issueCode()
  await manager('customer-suspend', { target: otpOwner, decision: '0:security', evidence: proof() })
  await post(inbox, 'auth/verify', { otp: prior }, 410)
  const denial = await post(inbox, 'auth/verify', { otp: await issueCode() }, 403)
  assert.equal(denial.error, 'suspended')
  assert.equal(await active(inbox), false)
  await second('customer-resume', { target: otpOwner, decision: '1:resolved', evidence: proof() })
  await post(inbox, 'auth/verify', { otp: await issueCode() })
  assert.equal(await active(inbox), true)
  console.log('Pending OTP invalidation, blocked OTP login and fresh OTP after recovery passed.')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/en/admin#customers')
  await page.waitForSelector('#customer-list')
  await page.fill('#customer-query', alias)
  await op('customers').click()
  await page.waitForFunction(() => document.querySelectorAll('#customer-list tbody tr').length === 1)
  await op('customer').click()
  await page.waitForSelector('.customer-facts')
  assert.equal(
    await page.locator('.customer-facts').evaluate((el) => getComputedStyle(el).animationName),
    'none',
  )
  await page.getByRole('button', { name: 'Suspend access' }).click()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await page.click('#staff-logout')
  assert.deepEqual(errors, [])
  console.log(
    'ID/EN customers, two-session revocation, stale actions, suspension, recovery, role isolation, audit, keyboard, mobile and axe passed.',
  )
} finally {
  await browser.close()
  if (otpOwner) {
    await pool.query(
      'DELETE FROM login_challenges WHERE alias=$1 AND target=(SELECT email FROM "user" WHERE id=$2)',
      [otpAlias, otpOwner],
    )
    await pool.query(
      'DELETE FROM "user" u USING local_identities l WHERE u.id=$1 AND l.owner_id=u.id AND l.alias=$2',
      [otpOwner, otpAlias],
    )
  }
  await pool.query(
    `DELETE FROM "user" u USING local_identities l
     WHERE u.id=ANY($1::text[]) AND l.owner_id=u.id AND l.device_hash=$2`,
    [samples, batch],
  )
  if (target)
    await pool.query(
      'DELETE FROM "user" u USING local_identities l WHERE u.id=$1 AND l.owner_id=u.id AND l.alias=$2',
      [target, alias],
    )
  await pool.end()
}
