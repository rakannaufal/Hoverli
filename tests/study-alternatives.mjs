import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { launch, preview } from './browser.mjs'
import { studies } from '../examples/studies/index.mjs'

const ids = new Set(studies.filter((s) => ['drag', 'hover'].includes(s.trigger)).map((s) => s.id))
const filter = new RegExp(process.env.ONLY_EXAMPLES || '.')
const queue = JSON.parse(readFileSync('.generated/examples.json')).flatMap(({ detail }) =>
  ids.has(detail.id) && filter.test(detail.id)
    ? detail.implementations.map(({ engine, revision }) => ({
        id: detail.id,
        locale: detail.locale,
        trigger: detail.trigger,
        engine,
        revision,
      }))
    : [],
)
assert.ok(queue.length)
const output = 'test-results/projects/alternatives.json'
mkdirSync('test-results/projects', { recursive: true })
writeFileSync(output, '[]')
const browser = await launch()
const results = [],
  errors = []

async function exercise(page, { id, locale }, touch) {
  const t = (id, en) => (locale === 'id' ? id : en)
  const stage = page.locator('#stage')
  const status = () => page.locator('output').textContent()
  const key = (k) => page.keyboard.press(k)
  async function reach(el) {
    assert.equal(await el.count(), 1, String(el))
    for (let n = 0; n < 20; n++) {
      if (await el.evaluate((node) => node.matches(':focus-visible'))) return
      await key('Tab')
    }
    assert.fail('Unreachable: ' + el)
  }
  async function act(el) {
    if (touch) return el.tap()
    await reach(el)
    await key('Enter')
  }
  const click = (name, en = name) => act(page.getByRole('button', { name: t(name, en), exact: true }))
  async function end(index = 0, high = true) {
    const slider = page.getByRole('slider').nth(index)
    if (touch) {
      const { width, height } = await slider.boundingBox()
      await slider.tap({ position: { x: high ? width - 3 : 3, y: height / 2 } })
    } else {
      await reach(slider)
      await key(high ? 'End' : 'Home')
    }
  }
  async function pick(x, y) {
    if (touch) {
      const { width, height } = await stage.boundingBox()
      await stage.tap({ position: { x: (x * width) / 360, y: (y * height) / 156 } })
    } else {
      await reach(stage)
      const [a, b] = (await stage.getAttribute('aria-label')).split(' · ').at(-1).split(', ').map(Number)
      for (const [delta, positive, negative] of [
        [x - a, 'Right', 'Left'],
        [y - b, 'Down', 'Up'],
      ]) {
        assert.equal(delta % 12 === 0, true)
        for (let n = 0; n < Math.abs(delta); n += 12)
          await key('Arrow' + (delta > 0 ? positive : negative))
      }
      await key('Enter')
    }
  }
  const attr = (selector, name) => stage.locator(selector).first().getAttribute(name)
  const near = (v, w) => assert.ok(Math.abs(+v - w) < 2, v + ' expected near ' + w)
  switch (id) {
    case 'a90a':
      for (let i = 0; i < 5; i++) await click('Turun', 'Down')
      assert.ok(
        await stage
          .locator('.scroll')
          .evaluate((s) => s.scrollTop > 0 && s.children[5].tagName === 'BUTTON'),
      )
      await click('Naik', 'Up')
      assert.equal(await status(), t('Posisi 5', 'Position 5'))
      return 'Move past the visible list and back to row 5'
    case 'b971a':
      await end()
      await click('Lompat', 'Jump')
      await page.waitForSelector('g[transform^="translate(328 132)"]')
      return 'Land on the new target at 328'
    case 'e20a':
    case 'f69a':
      await pick(204, 102)
      assert.match(await status(), /kedua|second/)
      if (!touch) {
        await cancelInsideDemo(page)
        await pick(204, 102)
        assert.match(await status(), /kedua|second/)
      }
      await pick(96, 42)
      if (id === 'e20a') {
        for (const [k, v] of Object.entries({ x: 96, y: 42, width: 108, height: 60 }))
          near(await attr('rect[rx]', k), v)
        await end(0, false)
        assert.equal(await stage.evaluate((el) => el.style.width), '60%')
        near(await attr('rect[rx]', 'width'), 108)
        return 'Annotate in reverse and preserve bounds after resize'
      }
      assert.match(await status(), /^× 2\.[56]\d/)
      await click('Ulangi', 'Reset')
      assert.equal(await status(), '× 1.00 · 0, 0')
      return 'Zoom into a custom rectangle and reset'
    case 'e27a': {
      await end()
      await click('Kiri', 'Left')
      await click('Atas', 'Up')
      assert.equal(await status(), '× 5.0 · 170, 65')
      const views = await stage
        .locator('svg.scene')
        .evaluateAll((ns) => ns.map((n) => n.getAttribute('viewBox')))
      assert.equal(views.length, 2)
      assert.equal(views[0], views[1])
      return 'Match both zoomed views after two-axis pan'
    }
    case 'e972a':
      for (const [i, [x, y]] of [
        [84, 42],
        [276, 42],
        [276, 126],
        [84, 126],
      ].entries()) {
        await pick(x, y)
        const point = stage.locator('svg > circle').nth(i)
        near(await point.getAttribute('cx'), x)
        near(await point.getAttribute('cy'), y)
      }
      await click('Koreksi', 'Correct')
      assert.equal(await status(), t('Terkoreksi', 'Corrected'))
      near(await attr('svg > circle', 'cx'), 70)
      await click('Koreksi', 'Correct')
      near(await attr('svg > circle', 'cx'), 84)
      return 'Reposition four corners and undo perspective correction'
    case 'e975a':
      await end()
      assert.equal(await status(), '3.00 s')
      await end(0, false)
      assert.equal(await status(), '0.00 s')
      return 'Seek to the end and rewind with audio off'
    case 'f20a':
      await click('Berkas', 'File')
      await click('Cetak', 'Print')
      assert.equal(await status(), t('Cetak', 'Print'))
      await click('Lintasan diagonal', 'Diagonal path')
      assert.match(await status(), /Bentuk|Shapes/)
      await click('Koridor', 'Corridor')
      await click('Lintasan diagonal', 'Diagonal path')
      assert.match(await status(), /Gaya|Style/)
      return 'Select a submenu action and compare diagonal paths without hover'
    case 'f32a':
      await click('+ 10')
      await click('Presisi', 'Fine')
      await click('− 1')
      assert.equal(await status(), '39.00 s · ×0.1')
      return 'Advance ten seconds and step back one'
    case 'f45a':
      assert.equal(await status(), '33° · 30°')
      await end()
      assert.equal(await status(), '180° · 180°')
      return 'Move from the snapped angle to a half turn'
    case 'f48a':
      await pick(179, 56)
      assert.equal(await status(), '2')
      await click('Salin', 'Copy')
      await pick(251, 92)
      assert.equal(await status(), '2')
      near(await stage.locator('circle').last().getAttribute('cx'), 251)
      await click('Ulangi', 'Reset')
      assert.equal(await status(), '1')
      return 'Copy and move independently, then discard the clone'
    case 'f50a':
      await click('A – B')
      assert.match(await status(), /Ditolak|Rejected/)
      assert.equal(await stage.locator('path').count(), 0)
      await click('A – A')
      assert.match(await status(), /Terhubung|Connected/)
      assert.equal(await stage.locator('path').count(), 1)
      return 'Reject incompatible nodes and link compatible ones'
    case 'f52a':
      await click('Posisi 2', 'Position 2')
      assert.deepEqual(await stage.locator('button').allTextContents(), [
        'Sumba',
        'Bali',
        'Lago',
        'Solo',
      ])
      await click('Bali')
      await click('Akhir', 'End')
      assert.deepEqual(await stage.locator('button').allTextContents(), [
        'Sumba',
        'Bali',
        'Solo',
        'Lago',
      ])
      return 'Insert two selected rows in order, then move just one'
    case 'f57a':
      for (const [x, y] of [
        [24, 18],
        [120, 18],
        [120, 54],
        [24, 54],
      ])
        await pick(x, y)
      assert.equal(await status(), '2 / 18')
      await click('Urungkan', 'Undo')
      assert.equal(await status(), '1 / 18')
      await click('Bersihkan', 'Clear')
      assert.equal(await status(), '0 / 18')
      return 'Select exactly two points, remove one vertex and clear'
    case 'f70a':
      await pick(156, 90)
      await click('+')
      assert.match(await status(), /^× 1.60/)
      near((await status()).split(' · ')[1].split(',')[0], -94)
      near((await status()).split(', ')[1], -54)
      await click('−')
      assert.equal(await status(), '× 1.00 · 0, 0')
      return 'Anchor the zoom away from the center and return'
    case 'f72a':
      await click('Mode geser', 'Pan mode')
      await pick(228, 102)
      near((await status()).split(' · ')[1].split(',')[0], -48)
      near((await status()).split(', ')[1], -24)
      await click('Ulangi', 'Reset')
      assert.equal(await status(), '× 1.60 · 0, 0')
      return 'Center a custom point on both axes and reset'
    case 'f80a':
      await click('Pindah', 'Move')
      if (!touch) {
        await cancelInsideDemo(page)
        assert.equal(await status(), t('Posisi dipulihkan', 'Position restored'))
        await click('Pindah', 'Move')
      }
      await click('Batal', 'Cancel')
      assert.equal(await status(), t('Posisi dipulihkan', 'Position restored'))
      near(await stage.locator('circle').last().getAttribute('cx'), 83)
      await click('Pindah', 'Move')
      await click('Simpan', 'Drop')
      near(await stage.locator('circle').last().getAttribute('cx'), 153)
      return 'Cancel the first move and commit the second'
    case 'f970a':
      for (let i = 0; i < 3; i++) await click('Masuk', 'Enter')
      assert.equal(await status(), t('Tersimpan', 'Saved'))
      await click('Batal', 'Cancel')
      assert.equal(await status(), 'Atlas.svg · 0')
      return 'Descend into folders, save and restore the root'
    case 'h71a':
      await click('D')
      assert.equal(await status(), 'D')
      assert.ok(await stage.locator('.scroll').evaluate((s) => s.scrollTop > 0))
      await click('B')
      assert.equal(await status(), 'B')
      return 'Reach contacts under D and return to B'
    case 'j28a':
      await end()
      assert.equal(await status(), 'Rp 80.000 – 80.000')
      await end(0, false)
      await end(1)
      assert.equal(await status(), 'Rp 0.000 – 100.000')
      return 'Prevent crossing the upper price and adjust both bounds'
    case 'k71a':
      await click('Auto')
      await end()
      assert.equal(await status(), t('4 tempat', '4 places'))
      await click('Cari', 'Search')
      assert.equal(await status(), t('7 tempat', '7 places'))
      await click('Auto')
      await end(0, false)
      assert.equal(await status(), t('4 tempat', '4 places'))
      return 'Compare deferred and automatic map queries'
    case 'l19a': {
      const width = async () => (await stage.locator('th').first().boundingBox()).width
      const before = await width()
      await end()
      const wide = await width()
      assert.ok(wide > before)
      await click('Pas', 'Fit')
      assert.ok((await width()) < wide)
      return 'Resize the column and fit it to the text'
    }
    case 'l26a':
      await click('2')
      if (touch) await click('11')
      else for (const k of ['Shift+ArrowRight', 'Shift+ArrowDown', 'Shift+ArrowDown']) await key(k)
      assert.equal(await status(), 'Σ 39')
      assert.deepEqual(await stage.locator('[aria-pressed=true]').allTextContents(), [
        '2',
        '3',
        '6',
        '7',
        '10',
        '11',
      ])
      return 'Select six cells with a total of 39'
    case 'o22a':
      await end(0, false)
      assert.equal(await status(), '0°')
      near(await attr('circle', 'cx'), 294)
      return 'Turn the model toward the target on the right'
    case 'o78a':
      await click('Lokal / global', 'Local / global')
      await click('X / Y')
      await end()
      assert.equal(await status(), 'Global · Y · 180, 130')
      return 'Switch to global Y and translate the model'
    case 'p20a':
      await pick(96, 78)
      await pick(180, 42)
      await pick(264, 90)
      assert.match(await status(), /^(Simulasi|Simulation) .* 3 · .* 17$/)
      assert.equal(await stage.locator('path').count(), 2)
      await click('Hapus', 'Clear')
      assert.equal(await stage.locator('path').count(), 0)
      return 'Compare three selected points with 17 simulated samples'
    case 's971a':
      for (const i of [0, 1, 1, 1, 0]) await act(stage.locator('button').nth(i))
      assert.equal(await status(), t('Sisa 0 min', 'Remaining 0 min'))
      await click('− Selasa', '− Tuesday')
      assert.equal(await status(), t('Sisa 30 min', 'Remaining 30 min'))
      assert.match(await stage.locator('button').nth(1).textContent(), /60$/)
      return 'Respect the two-hour budget and release one block'
    default:
      assert.fail('No outcome for ' + id)
  }
}

async function cancelInsideDemo(page) {
  // The gallery closes on unhandled Escape. Cancel the edit before closing.
  await page.evaluate(() =>
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') document.body.dataset.handled = String(e.defaultPrevented)
      },
      { once: true },
    ),
  )
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('body').getAttribute('data-handled'), 'true')
}

try {
  await Promise.all(
    ['keyboard', 'touch'].map(async (mode) => {
      const touch = mode === 'touch'
      const page = await browser.newPage({
        viewport: touch ? { width: 320, height: 568 } : { width: 1024, height: 720 },
        hasTouch: touch,
        reducedMotion: 'reduce',
      })
      page.setDefaultTimeout(3500)
      page.on('pageerror', (err) => errors.push(err.message))
      for (const job of queue) {
        const { locale, id, revision } = job
        try {
          const response = await page.goto(
            preview + '/' + locale + '/' + id + '/' + revision + '/index.html',
          )
          assert.equal(response.status(), 200)
          await page.evaluate(() => document.fonts.ready)
          const outcome = await exercise(page, job, touch)
          assert.ok(outcome)
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
          results.push({ ...job, mode, outcome })
        } catch (error) {
          console.error(locale, id, mode, error)
          errors.push([locale, id, mode, error.message])
        }
      }
      await page.close()
    }),
  )
} finally {
  await browser.close()
}
console.log(results.length, 'task outcomes,', errors.length, 'failures')
assert.equal(errors.length, 0)
assert.equal(results.length, queue.length * 2)
writeFileSync(output, JSON.stringify(results, null, 2) + '\n')
