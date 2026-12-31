import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { launch } from './browser.mjs'
import { buildPackage, localize } from '../scripts/manifest.mjs'
import { unzipSync } from 'fflate'
import { journeys } from '../examples/studies/index.mjs'

// Each path exercises one gallery demo, including the states specific to that task.
const paths = {
  m13a: [
    'motion1',
    'compare',
    /Pulse|Denyut/,
    'motion0',
    '!compare',
    'skip',
    'motion0',
    'compare',
    'stop',
  ],
  m14a: [
    'reference',
    'tile1',
    'add',
    'name',
    'title=Tim A',
    'save',
    /2 \/ 2/,
    'hide',
    /Tim A/,
    'tasks',
    'reference',
    'cancel',
  ],
  m18a: [
    'goal0',
    'query=slide',
    /Slide/,
    'query=zzz',
    /Coba|Try/,
    'example',
    'goals',
    'goal1',
    'add',
    /Nusa/,
    'add',
    'goals',
  ],
  m19a: [
    'pick1',
    /Tunggu|Waiting/,
    'pick0',
    'submit',
    'pick1',
    'change',
    'pick0',
    'submit',
    'pick1',
    'approve',
    /Disetujui|Approved/,
  ],
  m15a: [
    'ref1',
    'copy',
    'remove',
    /Belum|No copies/,
    'source',
    'ref0',
    'copy',
    'pick0',
    'pick1',
    /Lanskap|Landscape/,
  ],
  m16a: [
    'try',
    'up1',
    'drop0',
    'leave',
    /Bromo/,
    'try',
    'drop1',
    'drop0',
    'drop0',
    /kosong|empty/,
    'Escape',
    /Semeru/,
  ],
  m20a: ['cut', 'cut', 'skip', 'help', 'align', /8/, 'undo', 'help', 'Escape'],
  m27a: ['skip', 'pick3', /pilihanmu|your pick/, 'revise', 'pick1', 'skip', /Denyut|Pulse/],
  i34a: [
    'add',
    '@share',
    'Escape',
    '@share',
    'empty',
    'add',
    '-tip',
    'help',
    'dismiss',
    'help',
    'share',
    'close',
    '-tip',
  ],
  m22a: [
    'Bali',
    'Alor',
    'later',
    'Toba',
    'restart',
    'Bali',
    'Alor',
    'many',
    'Banda',
    'move',
    /4 \/ 5/,
    'Banda',
    /5 \/ 5/,
  ],
  h77a: [
    'help',
    'query=zzz',
    /Tidak ada|No matching/,
    'query=',
    'key0',
    '@practice',
    'key:3',
    /kanan|right/i,
    'key1',
    'practice',
    'close',
  ],
  m69a: [
    'export',
    'suggest',
    /640 KB/,
    'suggest',
    /Terkirim|Shared/,
    'again',
    'pick0',
    'export',
    'finish',
    /selesai|complete/,
  ],
  m972a: [
    'release1',
    'try',
    'run',
    'back',
    'back',
    /1/,
    'release0',
    'try',
    'run',
    'back',
    'back',
    /0/,
    'restart',
    'mark',
    '-mark',
  ],
  m973a: [
    'preview',
    'move',
    'preview',
    /Selesai\s*Nusa|Done\s*Nusa/,
    'preview',
    'move',
    'preview',
    /Ide\s*Nusa|Ideas\s*Nusa/,
  ],
  c971a: [
    'menu',
    'crop',
    'cancel',
    /Baru|New/,
    'menu',
    'crop',
    'apply',
    'menu',
    /1:1/,
    'Escape',
    '-crop',
  ],
  i970a: [
    'help',
    'query=zzz',
    /tidak ditemukan|No topic/,
    'query=',
    'guide0',
    'step1',
    'editor',
    'crop',
    'help',
    '@step1',
    'all',
    'guide1',
    'step1',
    'Escape',
    'export',
    /selesai|complete/,
  ],
  i38a: [
    'day11',
    'cancel',
    '@day11',
    'day12',
    'event=',
    'save',
    '@event',
    'event=Nusa',
    'time=14:30',
    'save',
    /14:30\s+Nusa/,
    'day12',
    '?event=Nusa',
    'Escape',
    '@day12',
  ],
  j97a: [
    'pick1',
    'company=',
    'review',
    '@company',
    'pick0',
    'review',
    '-company',
    /Dara/,
    'back',
    'pick1',
    'company=Rupa',
    'review',
    /Rupa/,
  ],
  m53a: [
    '!send',
    'section1',
    'part=-3',
    'save',
    '@part',
    'part=500',
    'save',
    '!send',
    'section0',
    'cancel',
    'section0',
    'part=Koral',
    'save',
    'send',
    /Koral.*500/,
  ],
  j971a: [
    'event0',
    'day0',
    'people2',
    'answer0',
    'event1',
    /Tanggal berubah|Dates changed/,
    'day1',
    /3 (orang|guests)/,
    'answer2',
    'people1',
    'answer1',
    'day0',
    /7 Jun/,
  ],
  m55a: [
    'save',
    'name=Beta',
    'draft0',
    'stay',
    '?name=Beta',
    'draft0',
    'discard',
    '?name=Nusa',
    'detail=Filipina',
    'save',
    'draft0',
    '?detail=Filipina',
    'submit',
    /Filipina/,
    'new',
  ],
  m70a: [
    'project=',
    'phone',
    '@project',
    'project=Dara',
    'phone',
    'cancel',
    'phone',
    'photo1',
    /Laptop · Dara/,
    'replace',
    'photo0',
  ],
  m63a: [
    'copy',
    'cancel',
    'copy',
    'name=Anyar',
    'save',
    '@date',
    'example',
    'save',
    /Anyar/,
    'other',
    /Nusa · 2027-05-01/,
    'other',
    /Anyar/,
  ],
  j99a: [
    'fill',
    'keep',
    '?city=Solo',
    '?street=Jl. Melati',
    'fill',
    'replace',
    '?city=Bandung',
    'clear',
    'fill',
    '?street=Jl. Melati',
  ],
  j55a: [
    'query=zzz',
    /Tidak ditemukan|No matches/,
    'query=Rani',
    'member1',
    'member2',
    /Rani.*Dian/s,
    'member1',
    /Dian/,
  ],
  j56a: [
    'search=xyz',
    /Tidak ada|No matching/,
    'search=I',
    'leaf10',
    /Mobile \/ (Ikon|Icons)/,
    'branch0',
    'leaf01',
    /Web \/ (Foto|Photo)/,
  ],
  j76a: [
    'command=e',
    'key:Escape',
    '?command=e',
    'example',
    'accept',
    '!accept',
    'example',
    'dismiss',
    '!accept',
    'example',
    '@command',
    'key:ArrowRight',
    '!accept',
  ],
  j116a: [
    'item0',
    'item1',
    '!submit',
    'item2',
    'rank0',
    'item2',
    'submit',
    /1 · (Papan|Board)/,
    'back',
    'rank1',
    'item1',
    '!submit',
  ],
  j114a: ['axis03', 'view', /Netral|Neutral/, /Dilewati|Skipped/, 'view', 'axis15', 'view', /5\/5/],
  j101a: [
    'search',
    'retry',
    'street=Jl. Padi',
    'search',
    'manual',
    '?street=Jl. Padi',
    'review',
    '@city',
    'sample',
    'review',
    /Jl. Padi, Bandung/,
    'edit',
  ],
  j10a: [
    'submit',
    'issue1',
    '@field1',
    'field1=Solo',
    'done',
    '-issue1',
    'issue0',
    'example',
    'submit',
    /berhasil|complete/,
  ],
  j98a: ['note=Kaca', 'pick1', /09:00/, 'hour0', 'pick0', '?note=Kaca', /10:00/],
  j104a: [
    'title=',
    'send',
    '@title',
    'title=Nusa',
    'message=Halo',
    'send',
    '?message=Halo',
    'message=Halo A',
    'send',
    /Halo A/,
    /#104/,
  ],
  m88a: [
    'submit',
    /H-400/,
    'submit',
    'check',
    /1 (pesanan|orders)/,
    'new',
    /H-401/,
    'submit',
    /2 (pesanan|orders)/,
  ],
  m90a: [
    'report',
    'photo',
    'details',
    'preview',
    'edit',
    'details',
    'preview',
    /1920/,
    'send',
    /Tidak ada data|No data/,
    'restart',
    'report',
    'cancel',
  ],
  m47a: [
    'accept',
    /tidak cocok|Wrong profile/,
    'pick1',
    'accept',
    /bergabung|joined/,
    'restart',
    'reject',
    /ditolak|declined/,
  ],
  m48a: [
    'pick1',
    'reason=',
    'ask',
    '@reason',
    'reason=Revisi',
    'ask',
    '-ask',
    /Revisi/,
    'cancel',
    '?reason=Revisi',
  ],
  m59a: [
    'pick1',
    'note=Tambahkan contoh',
    'send',
    'who',
    /Tambahkan contoh/,
    'who',
    'undo',
    '?note=Tambahkan contoh',
  ],
  m61a: [
    'design',
    'request',
    'revise',
    '-design',
    /v2/,
    'legal',
    /2\/2/,
    'restart',
    'legal',
    'design',
    /2\/2/,
  ],
  m108a: [
    'create',
    'link0',
    /Terbuka|Open/,
    'advance',
    'link0',
    /Akses berakhir|Access expired/,
    'replace',
    'link1',
    /Terbuka|Open/,
    'link0',
    /Akses berakhir|Access expired/,
  ],
}
assert.deepEqual(Object.keys(paths).sort(), journeys.map((j) => j.id).sort())
assert.equal(journeys.length, 40)
const dest = 'test-results/journeys'
mkdirSync(dest, { recursive: true })
const browser = await launch()
const failures = [],
  passed = []
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8')
async function checkLayout(page) {
  const issues = await page.evaluate(() => {
    const failures = []
    if (document.documentElement.scrollWidth > innerWidth + 1) failures.push('page overflow')
    for (const node of document.querySelectorAll('button, input, textarea, select')) {
      if (!node.getClientRects().length) continue
      const { width, height } = node.getBoundingClientRect()
      if (width < 44 || height < 44) failures.push([node.id, width, height])
    }
    return failures
  })
  assert.deepEqual(issues, [])
}
try {
  await Promise.all(
    ['id', 'en'].map(async (locale) => {
      const mobile = locale === 'id'
      const page = await browser.newPage({
        viewport: mobile ? { width: 320, height: 620 } : { width: 1024, height: 720 },
        hasTouch: mobile,
        reducedMotion: 'reduce',
      })
      page.setDefaultTimeout(8000)
      page.setDefaultNavigationTimeout(20000)
      let current
      page.on('pageerror', (e) => failures.push([current, e.message]))
      // Test the standalone ZIP without network access, including its local font.
      let files
      await page.route('**/*', (route) => {
        const url = new URL(route.request().url())
        const name = url.pathname.slice(1)
        const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2' }
        if (url.hostname !== 'lesson.test' || !Object.hasOwn(files, name)) return route.abort()
        return route.fulfill({
          body: Buffer.from(files[name]),
          contentType: mime[name.split('.').at(-1)],
        })
      })
      for (const item of journeys) {
        const { summary: detail, alternatives, t } = localize(item, locale)
        current = locale + '-' + detail.id
        const {
          archive,
          meta: { revision },
        } = await buildPackage(detail, alternatives[0], t, locale)
        files = unzipSync(archive)
        let step
        try {
          await page.goto('https://lesson.test/index.html')
          await page.evaluate(() => document.fonts.ready)
          const viewport = page.viewportSize()
          for (const width of [320, 390, 1024, 1440]) {
            await page.setViewportSize({ width, height: viewport.height })
            await checkLayout(page)
          }
          await page.setViewportSize(viewport)
          await page.evaluate(axe)
          const audit = async () => {
            const violations = await page.evaluate(async () =>
              (
                await window.axe.run(document, {
                  runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
                })
              ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
            )
            if (violations.length) failures.push([current, step, violations])
          }
          await audit()
          const main = page.locator('main')
          const first = await main.innerText()
          if (!mobile) await page.screenshot({ path: dest + '/' + current + '.png' })
          const actions = []
          for (step of paths[detail.id]) {
            if (step instanceof RegExp) assert.match(await main.innerText(), step)
            else if (step === 'Escape' || step.startsWith('key:'))
              await page.keyboard.press(step === 'Escape' ? step : step.slice(4))
            else if (step.startsWith('@'))
              assert.equal(await page.evaluate(() => document.activeElement.id), step.slice(1))
            else if (step.startsWith('-'))
              assert.equal(await page.locator('#' + step.slice(1)).isVisible(), false)
            else if (step.startsWith('!')) assert(await page.locator('#' + step.slice(1)).isDisabled())
            else if (step.includes('=')) {
              const [key, value] = step.split('=')
              if (key.startsWith('?'))
                assert.equal(await page.locator('#' + key.slice(1)).inputValue(), value)
              else await page.locator('#' + key).fill(value)
            } else {
              const button = page.locator('#' + step)
              assert(await button.isVisible(), step)
              assert(await button.isEnabled(), step)
              if (mobile) await button.tap()
              else await button.press('Enter')
              actions.push(step)
            }
            await checkLayout(page)
          }
          await audit()
          await page.locator('#restart').press('Enter')
          assert.equal(await main.innerText(), first, 'restart')
          passed.push({ current, revision, actions })
        } catch (e) {
          failures.push([current, String(step), e.message.slice(0, 320)])
        }
      }
    }),
  )
} finally {
  await browser.close()
}
writeFileSync(dest + '/checks.json', JSON.stringify({ passed, failures }, null, 2))
console.log(
  passed.length,
  'paths',
  passed.reduce((n, r) => n + r.actions.length, 0),
  'button actions',
)
assert.deepEqual(failures, [])
