// Browser controls only. Synthetic operations and catalog, no server, provider or database.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { launch } from './browser.mjs'

const modules = new Map()
for (const file of [
  'scripts/staff-ui',
  'scripts/staff-content',
  'scripts/staff-finance',
  'scripts/choices',
  'scripts/dom',
  'lib/shared',
  'lib/pro',
])
  modules.set('/src/' + file, stripTypeScriptTypes(readFileSync('src/' + file + '.ts', 'utf8')))
for (const file of ['examples/engines.mjs', 'src/lib/brand.mjs', 'src/lib/pattern-key.mjs'])
  modules.set('/' + file, readFileSync(file, 'utf8'))

const catalog = new Map()
const choiceFiles = {}
for (const lang of ['id', 'en']) {
  const choices = Array.from({ length: 21 }, (_, i) => [
    'a' + String(i + 1).padStart(2, '0') + 'a',
    lang + ' demo ' + i,
    '123456789abc',
    ['css'],
    [String(i).padStart(12, '0')],
    [],
  ])
  choices.push(
    ['b01a', lang + ' buttons', 'abcdef456789', ['js', 'gsap'], ['111111111111', '222222222222'], []],
    ['T70', 'Test guide', '', ['guide'], ['abcdefabcdef'], []],
  )
  const bytes = JSON.stringify(choices)
  const key = createHash('sha256').update(bytes).digest('hex').slice(0, 12)
  choiceFiles[lang] = '/library/choices-' + key + '.json'
  catalog.set(choiceFiles[lang], bytes)
}
const categories = ['A', 'B', 'T'].map((code) => ({ code, name: code, en: code }))
modules.set(
  '/.generated/config.json',
  'export const {choiceFiles,categories}=' + JSON.stringify({ choiceFiles, categories }),
)

const now = '2026-12-01T00:00:00Z'
const proof = 'b'.repeat(64)
const ticket = {
  id: 'ticket-id',
  topic: 'correction',
  language: 'id',
  created_at: now,
  assigned_to: null,
  assigned_to_me: false,
}
const other = { ...ticket, id: 'assigned-ticket', assigned_to: 'other' }
const refund = {
  id: 'request',
  order_id: 'order',
  provider: 'local',
  amount: 20000,
  paid: 69000,
  remaining: 49000,
  reason: 'service',
  status: 'requested',
  created_at: now,
  start: now,
  end: '2027-01-01T00:00:00Z',
  terms_version: 'v1',
  blocked: false,
}
const proposal = {
  ...refund,
  status: 'proposed',
  proposal_id: 'proposal',
  evidence: 'a'.repeat(64),
  proposer: 'other',
  proposed_at: now,
}
const review = {
  case_id: 'case',
  order_id: 'order',
  created_at: now,
  reason: 'unknown-session',
  payment_id: null,
}
const payment = {
  order_id: '4fece6ca-8ef8-472b-a4e1-c3d81dd88670',
  payment_id: 'payment-123',
  provider: 'xendit-test',
  amount: 69000,
  completed_at: now,
  pending: false,
}
const channel = {
  orders: 1,
  paid: 1,
  pending: 0,
  cancelled: 0,
  failed: 0,
  gross: 69000,
  settled: 1,
  approved: 0,
  unresolved: 0,
  fees: null,
  tax: null,
  refunded: null,
  chargebacks: null,
  payout: null,
  net: null,
  active_customers: 1,
  first_payments: 1,
  renewals: 0,
  active_manual: 1,
  active_automatic: 0,
}
const report = {
  from: now,
  to: '2026-12-31T00:00:00Z',
  currency: 'IDR',
  channels: ['local', 'xendit-test', 'xendit-live', 'doku-test', 'doku-live'].map((provider) => ({
    ...channel,
    provider,
    private: '=1+1',
  })),
}

const browser = await launch()
try {
  for (const lang of ['id', 'en']) {
    const page = await browser.newPage({
      viewport: { width: lang === 'id' ? 390 : 1440, height: 860 },
      serviceWorkers: 'block',
    })
    page.setDefaultTimeout(4000)
    const errors = []
    let invalidCatalog = true
    page.on('pageerror', (error) => errors.push(error.message))
    await page.route('**/*', (route) => {
      const { origin, pathname } = new URL(route.request().url())
      if (origin === 'http://localhost') {
        if (pathname === '/')
          return route.fulfill({
            contentType: 'text/html',
            body: '<!doctype html><html lang="' + lang + '"><body><main></main></body></html>',
          })
        if (modules.has(pathname))
          return route.fulfill({ contentType: 'text/javascript', body: modules.get(pathname) })
        if (catalog.has(pathname)) {
          const body = invalidCatalog ? '[]' : catalog.get(pathname)
          invalidCatalog = false
          return route.fulfill({ contentType: 'application/json', body })
        }
      }
      errors.push('Unexpected request ' + pathname)
      return route.abort()
    })
    await page.goto('http://localhost/')
    await page.evaluate(async () => {
      const { renderContent } = await import('/src/scripts/staff-content')
      const { renderFinance } = await import('/src/scripts/staff-finance')
      const root = document.querySelector('main')
      window.calls = []
      window.render = async ({ duty, view, results }) => {
        window.calls = []
        const run = async (...args) => {
          window.calls.push(args)
          const op = args[0]
          if (!Object.hasOwn(results, op)) throw Error('Unexpected operation ' + op)
          if (window.fail) {
            window.fail = false
            throw Error('Denied')
          }
          return results[op]
        }
        if (view) await renderFinance(root, duty, view, run)
        else await renderContent(root, duty, run)
      }
    })
    const render = (duty, results = {}, view) =>
      page.evaluate((data) => window.render(data), { duty, view, results })
    const control = (op) => page.locator('[data-op="' + op + '"]')
    const click = (op) => control(op).click()
    const calls = () => page.evaluate(() => window.calls)
    const last = async () => (await calls()).at(-1)
    const denyNext = () =>
      page.evaluate(() => {
        window.fail = true
      })
    const expectBlocked = async (op) => {
      const before = await calls()
      await click(op)
      assert.deepEqual(await calls(), before)
    }

    await render('support', {
      'support-report': [
        { topic: 'billing', open: 72, unassigned: 58, oldest: now },
        { topic: 'privacy', open: 5, unassigned: 0, oldest: '2026-12-02T00:00:00Z' },
      ],
      tickets: [ticket, other],
      claim: ticket.id,
      ticket: {
        ...ticket,
        message: '<img src=x>',
        example_id: 'a01a',
        engine: 'css',
        revision: '111111111111',
      },
      close: now,
      'tickets-closed': [ticket, other],
      reopen: ticket.id,
    })
    assert.deepEqual(await calls(), [])
    await denyNext()
    await click('tickets')
    assert.equal(await page.innerText('#staff-content-status'), 'Denied')
    await click('tickets')
    assert.equal(await control('claim').count(), 1)
    assert.equal(await control('ticket').count(), 0)
    await click('claim')
    await click('ticket')
    assert.equal(await page.locator('img').count(), 0)
    assert.match(await page.innerText('#staff-ticket'), /<img src=x>/)
    assert.equal(await page.getAttribute('#staff-ticket a', 'href'), '/id/contoh/a01a?impl=css')
    await click('hide-ticket')
    assert.equal(await page.textContent('#staff-ticket'), '')
    await click('ticket')
    for (const reason of ['abc', 'OTP 123456', 'a@example.test', '/share/private']) {
      await page.fill('#staff-close-reason', reason)
      await expectBlocked('close')
    }
    await page.fill('#staff-close-reason', 'Resolution confirmed')
    await denyNext()
    await click('close')
    assert.equal(await page.inputValue('#staff-close-reason'), 'Resolution confirmed')
    await click('close')
    assert.deepEqual(await last(), ['close', ticket.id, 'Resolution confirmed'])
    assert.equal(await page.textContent('#staff-ticket'), '')
    await click('tickets-closed')
    assert.equal(await control('reopen').count(), 1)
    await click('reopen')
    assert.deepEqual(await last(), ['reopen', ticket.id])
    assert.ok((await calls()).every(([op]) => op !== 'support-report'))
    await click('support-report')
    assert.deepEqual(await last(), ['support-report'])
    const topics = page.locator('#staff-support-report tbody tr')
    assert.equal(await topics.count(), 2)
    assert.match(await page.innerText('#staff-content-status'), /77.*58/)
    assert.deepEqual((await topics.first().locator('td').allTextContents()).slice(0, 3), [
      lang === 'id' ? 'Tagihan' : 'Billing',
      '72',
      '58',
    ])
    assert.equal(await topics.first().locator('time').getAttribute('datetime'), now)
    assert.equal(await control('tickets-closed').getAttribute('aria-pressed'), 'false')
    await denyNext()
    await click('support-report')
    assert.equal(await topics.count(), 0)
    assert.equal(await page.innerText('#staff-content-status'), 'Denied')
    await click('support-report')
    assert.equal(await topics.count(), 2)
    await click('tickets')
    assert.equal(await topics.count(), 0)
    assert.equal(await control('support-report').getAttribute('aria-pressed'), 'false')
    await render('support', { tickets: [], 'support-report': [] })
    await click('support-report')
    assert.match(
      await page.innerText('#staff-content-status'),
      /Tidak ada tiket terbuka|No open tickets/,
    )
    assert.equal(await topics.count(), 0)
    await click('tickets')
    assert.equal(await page.locator('tbody').count(), 0)

    await render('editor', { release: 'proposal', 'catalog-checks': [] })
    assert.ok(await control('reload-catalog').isVisible())
    await click('reload-catalog')
    const catalogRows = page.locator('#staff-catalog tbody tr')
    await catalogRows.first().waitFor()
    assert.equal(await catalogRows.count(), 20)
    await click('next')
    assert.equal(await catalogRows.count(), 4)
    await click('prev')
    await page.fill('#staff-query', '222222222222')
    assert.equal(await catalogRows.count(), 1)
    assert.match(await catalogRows.first().innerText(), /GSAP/)
    await page.selectOption('#staff-category', 'A')
    assert.equal(await catalogRows.count(), 0)
    await page.fill('#staff-query', '')
    await page.selectOption('#staff-category', 'B')
    await page.selectOption('#staff-engine', 'js')
    assert.equal(await catalogRows.count(), 1)
    await page.selectOption('#staff-category', '')
    await page.selectOption('#staff-engine', 'guide')
    const locale = lang === 'id' ? 'en' : 'id'
    await page.selectOption('#staff-language', locale)
    await page.waitForSelector('#staff-catalog a[hreflang="' + locale + '"]')
    assert.match(await page.getAttribute('#staff-catalog a', 'href'), /#T70$/)
    await page.fill('#staff-artifact', proof)
    await page.fill('#staff-evidence', proof)
    await page.selectOption('#staff-scope', 'gallery')
    await click('review-release')
    assert.ok(!(await control('release').isVisible()))
    await page.fill('#staff-evidence', 'c'.repeat(64))
    await click('review-release')
    await click('edit-release')
    await click('review-release')
    assert.deepEqual(await calls(), [['catalog-checks']])
    await click('release')
    assert.deepEqual(await last(), ['release', proof, 'gallery', 'c'.repeat(64)])

    for (const [duty, action, target, decision] of [
      ['finance', 'refund-propose', 'request', '20000'],
      ['reviewer', 'refund-approve', 'proposal', '20000'],
      ['reviewer', 'refund-reject', 'proposal', 'policy'],
      ['finance', 'settlement', 'order', 'txn_abcd-1234'],
      ['finance', 'review', 'case', 'no-charge'],
    ]) {
      const isRefund = action.startsWith('refund-')
      const status = {
        'refund-approve': 'approved',
        'refund-reject': 'rejected',
        'refund-propose': 'proposed',
      }[action]
      await render(
        duty,
        {
          'refund-list': [duty === 'finance' ? refund : proposal],
          reviews: [review],
          [action]: isRefund ? { id: 'request', proposal_id: 'proposal', status } : 'proposal',
        },
        isRefund ? 'refunds' : 'reviews',
      )
      await click(isRefund ? 'refund-list' : 'reviews')
      const inspect = isRefund ? 'refund-detail' : 'review-detail'
      await click(inspect)
      await click('finance-back')
      await click(inspect)
      await click(action)
      await click('finance-cancel')
      await click(action)
      assert.equal((await calls()).length, 1)
      if (action === 'refund-reject') await page.selectOption('#staff-rejection', decision)
      if (action === 'review') await page.selectOption('#staff-resolution', decision)
      if (action === 'settlement') await page.fill('#staff-transaction', decision)
      for (const value of [
        '',
        'not-a-hash',
        'F'.repeat(64),
        ...(duty === 'reviewer' ? [proposal.evidence] : []),
      ]) {
        await page.fill('#staff-finance-evidence', value)
        await expectBlocked('finance-confirm')
      }
      await page.fill('#staff-finance-evidence', proof)
      await click('finance-confirm')
      assert.deepEqual(await last(), [action, target, decision, proof])
      assert.equal(await page.isVisible('#staff-finance-detail'), false)
    }
    for (const [duty, item] of [
      ['finance', { ...refund, blocked: true }],
      ['reviewer', refund],
      ['finance', proposal],
      ['reviewer', { ...proposal, status: 'approved' }],
    ]) {
      await render(duty, { 'refund-list': [item] }, 'refunds')
      await click('refund-list')
      await click('refund-detail')
      for (const op of ['refund-propose', 'refund-approve', 'refund-reject'])
        assert.equal(await control(op).count(), 0)
    }
    await render('reviewer', { reviews: [review] }, 'reviews')
    await click('reviews')
    await click('review-detail')
    assert.equal(await control('settlement').count(), 0)
    assert.equal(await control('review').count(), 0)
    for (const duty of ['finance', 'reviewer']) {
      const pending = {
        ...payment,
        order_id: 'ad9c3257-d673-46d6-a82f-f06b6f693009',
        payment_id: 'payment-124',
        pending: true,
      }
      await render(
        duty,
        { reviews: [review], unsettled: [payment, pending], settlement: 'proposal' },
        'reviews',
      )
      assert.deepEqual(await calls(), [])
      await click('unsettled')
      assert.deepEqual(await last(), ['unsettled'])
      assert.equal(await control('unsettled-detail').count(), 2)
      await control('unsettled-detail').last().click()
      assert.match(await page.innerText('#staff-finance-detail'), /Menunggu tinjauan|Awaiting review/)
      assert.equal(await control('settlement').count(), 0)
      await click('finance-back')
      await click('reviews')
      assert.equal(await control('unsettled-detail').count(), 0)
      assert.equal(await control('unsettled').getAttribute('aria-pressed'), 'false')
      await denyNext()
      await click('unsettled')
      assert.equal(await page.innerText('#staff-finance-status'), 'Denied')
      assert.equal(await control('review-detail').count(), 0)
      await click('unsettled')
      await control('unsettled-detail').first().click()
      const info = await page.innerText('#staff-finance-detail')
      assert.ok(info.includes(payment.order_id) && info.includes(payment.payment_id))
      assert.match(info, /Xendit (uji|test)/)
      assert.match(info, /69[.,]000/)
      assert.equal(await control('review').count(), 0)
      if (duty === 'reviewer') {
        assert.equal(await control('settlement').count(), 0)
        continue
      }
      await click('settlement')
      await page.fill('#staff-transaction', 'not-valid')
      await page.fill('#staff-finance-evidence', proof)
      await expectBlocked('finance-confirm')
      await page.fill('#staff-transaction', 'txn_1234-5678')
      await denyNext()
      await click('finance-confirm')
      assert.equal(await page.inputValue('#staff-transaction'), 'txn_1234-5678')
      await click('finance-confirm')
      assert.deepEqual(await last(), ['settlement', payment.order_id, 'txn_1234-5678', proof])
      assert.equal(await page.isVisible('#staff-finance-detail'), false)
      assert.match(
        await page.innerText('#staff-finance-status'),
        /menunggu peninjau|awaiting another reviewer/,
      )
    }
    await render('finance', { unsettled: [] }, 'reviews')
    await click('unsettled')
    assert.match(
      await page.innerText('#staff-finance-status'),
      /Tidak ada pembayaran|No unsettled payments/,
    )
    await render('finance', { unsettled: [{ ...payment, pending: null }] }, 'reviews')
    await click('unsettled')
    assert.equal(await control('unsettled-detail').count(), 0)
    assert.match(await page.innerText('#staff-finance-status'), /Data tidak lengkap|Incomplete data/)
    await render('reviewer', { 'finance-report': report, 'finance-export': report }, 'report')
    assert.equal(await control('unsettled').count(), 0)
    await click('finance-report')
    const [download] = await Promise.all([page.waitForEvent('download'), click('finance-export')])
    const csv = readFileSync(await download.path(), 'utf8')
    const [header, ...channels] = csv
      .trim()
      .split(/\r?\n/)
      .map((line) => line.split(','))
    assert.equal(channels.length, 5)
    assert.ok(!csv.includes('=1+1'))
    for (const values of channels) {
      for (const [key, value] of Object.entries(channel)) {
        const column = key === 'unresolved' ? 'unresolved_all_periods' : key
        assert.equal(values[header.indexOf(column)], String(value ?? ''), column)
      }
    }
    assert.equal((await last())[0], 'finance-export')
    assert.deepEqual(errors, [])
    console.log(lang, 'isolated support, editor, finance, reviewer and CSV controls passed')
    await page.close()
  }
} finally {
  await browser.close()
}
