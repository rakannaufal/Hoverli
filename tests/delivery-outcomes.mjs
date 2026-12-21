import assert from 'node:assert/strict'

// Probe the boundaries shown in each lesson, including backwards scrubbing.
// This runs against the actual iframe and can also run against an unpacked ZIP.
export async function checkDelivery(frame, id) {
  const one = (q) => frame.locator(q).first()
  const text = async (q = '#state') => (await one(q).textContent()).trim()
  const count = (q) => frame.locator(q).count()
  const go = () => one('#go').press('Enter')
  const seek = async (position) => {
    await one('#control').evaluate((el, position) => {
      el.value = String(position)
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }, position)
    const caption = await text('#value'),
      state = await text()
    assert.ok(caption && state && !state.includes('undefined'))
    assert.equal(await one('#control').getAttribute('aria-valuetext'), caption + ' · ' + state)
    return state
  }
  switch (id) {
    case 'e318a':
      assert.match(await seek(58), /Senggang|Idle/)
      assert.equal(await count('.jobs [data-done]'), 2)
      await seek(85)
      assert.equal(await count('.jobs [data-done]'), 3)
      break
    case 'c337a':
      await seek(5)
      assert.ok(await one('.article strong').isVisible())
      assert.ok(await one('.article img').isHidden())
      await seek(65)
      assert.ok(await one('.article img').isVisible())
      assert.ok(await one('.article span').isHidden())
      await seek(100)
      assert.ok(await one('.article span').isVisible())
      break
    case 'c338a':
      await seek(40)
      assert.ok(await one('.streams img').isHidden())
      assert.ok(await frame.locator('.streams img').last().isVisible())
      await seek(90)
      assert.equal(await count('.streams img:visible'), 2)
      break
    case 'c339a':
      await seek(0)
      assert.equal(await text('.stock b'), '…')
      await seek(60)
      assert.equal(await text('.stock b'), '7 / 24')
      assert.equal(await text('.static span'), '06:30 · 08:00')
      break
    case 'c340a':
      await go()
      assert.deepEqual(await frame.locator('.hydration span').allTextContents(), ['02', '01'])
      await go()
      assert.deepEqual(await frame.locator('.hydration span').allTextContents(), ['01', '02'])
      break
    case 'c341a':
      assert.equal(await count('.route span'), 0)
      assert.equal(await text('.route strong'), '/')
      await go()
      assert.equal(await text('.route span'), 'gallery.js')
      assert.match(await text('.route strong'), /^\/(galeri|gallery)$/)
      await go()
      assert.equal(await count('.route span'), 0)
      assert.equal(await text('.route b'), 'app.js')
      break
    case 'c342a': {
      const image = one('#destination img')
      await one('#go').focus()
      assert.equal(await count('#destination img'), 1)
      assert.ok(await image.isHidden())
      assert.ok(await one('#destination svg').isVisible())
      await go()
      assert.ok(await image.isVisible())
      assert.ok(await one('#destination svg').isHidden())
      await image.evaluate((el) => el.decode())
      await go()
      assert.ok(await image.isHidden())
      assert.equal(await count('#destination img'), 1)
      break
    }
    case 'c343a':
      assert.ok(
        await one('.window').evaluate((el) => {
          const viewport = el.getBoundingClientRect()
          const label = document.createRange()
          label.selectNodeContents(el.querySelector('#next'))
          const bounds = label.getBoundingClientRect()
          return bounds.top >= viewport.top && bounds.bottom <= viewport.bottom
        }),
      )
      assert.match(await seek(0), /di luar|outside/)
      assert.match(await seek(20), /masuk|visible/)
      assert.match(await seek(0), /di luar|outside/)
      break
    case 'c344a':
      await seek(72)
      assert.equal(await count('.target.ready'), 1)
      await seek(100)
      assert.equal(await count('.target.open'), 1)
      break
    case 'c345a':
      await seek(61)
      assert.ok(await one('.target.canceled').isVisible())
      await seek(100)
      assert.ok(await one('.target').isHidden())
      await seek(30)
      assert.ok(await one('.target').isVisible())
      break
    case 'c346a': {
      await seek(65)
      const width = await frame
        .locator('.meter i')
        .evaluateAll((bars) => bars.map((b) => Number.parseFloat(b.style.width)))
      assert.deepEqual(width, [20, 29, 49, 19])
      assert.match(await seek(100), /^4 \/ 4/)
      break
    }
    case 'c347a':
    case 'c348a':
    case 'c349a':
    case 'c350a': {
      await seek(0)
      assert.equal(await count('[data-done],[data-error]'), 0)
      const network = id === 'c348a' || id === 'c350a'
      if (id === 'c348a') {
        await seek(65)
        assert.equal(await count('[data-error]'), 1)
        assert.equal(await count('[data-done]'), 0)
      }
      const status = await seek(100)
      assert.equal(await count('[data-error]'), network ? 1 : 0)
      assert.equal(await count('[data-done]'), id === 'c350a' ? 0 : 1)
      assert.equal(await count('.sources div'), ['c349a', 'c350a'].includes(id) ? 1 : 2)
      assert.match(status, id === 'c350a' ? /503/ : /v2/)
      if (id === 'c347a')
        assert.match(await frame.locator('.sources small').last().innerText(), /Dilewati|Skipped/)
      break
    }
    case 'c351a':
      await go()
      assert.match(await text('output'), /^1 /)
      await go()
      assert.match(await text('output'), /Belum|Not/)
      break
    case 'c352a':
      assert.match(await seek(48), /Masih berlaku|Fresh/)
      assert.match(await seek(50), /Kedaluwarsa|Stale/)
      break
    case 'c353a':
      assert.match(await seek(50), /^108 \/ 372 KB · 29%$/)
      assert.match(await seek(100), /^240 \/ 372 KB · 65%$/)
      assert.equal(await text('[aria-current] span'), 'WebP')
      break
    case 'c354a':
      assert.equal(await seek(25), 'A · 120 / 480 KB')
      assert.equal(await seek(50), 'B · 240 / 480 KB')
      assert.equal(await seek(100), 'B · 480 / 480 KB')
      break
    case 'm300a':
      assert.match(await seek(36), /400 KB$/)
      assert.match(await seek(61), /400 KB$/)
      assert.match(await seek(100), /1000 KB$/)
      break
    case 'm301a':
      assert.match(await seek(39), /^1 \/ 5/)
      assert.match(await seek(40), /^2 \/ 5/)
      assert.match(await seek(100), /^5 \/ 5/)
      break
    case 'm302a':
      for (const [at, limit] of [
        [0, 1],
        [50, 3],
        [100, 5],
      ]) {
        assert.ok((await seek(at)).endsWith(String(6 - limit)))
        assert.equal(await count('.workers .running'), limit)
      }
      break
    case 'm303a':
      assert.equal(await seek(64), '12 Mbit/s')
      assert.equal(await text('#value'), '8 s')
      assert.equal(await seek(100), '8 Mbit/s')
      break
    case 'm304a': {
      for (const [step, match] of [false, true, false].entries()) {
        if (step) await go()
        const values = await frame
          .locator('code')
          .evaluateAll((els) => els.map((el) => el.dataset.sha256))
        assert.equal(values.length, 2)
        for (const value of values) assert.match(value, /^[a-f0-9]{64}$/)
        assert.equal(values[0] === values[1], match)
        assert.deepEqual(
          (await frame.locator('code').allTextContents()).map((text) => text.trim()),
          values.map((v) => v.slice(0, 4) + '…' + v.slice(-4)),
        )
        assert.equal(
          await frame.locator('img').last().getAttribute('src'),
          match ? 'valley.webp' : 'ridge.webp',
        )
        assert.match(await text('output'), match ? /Cocok|Match/ : /Berbeda|Mismatch/)
      }
      break
    }
    case 'm305a':
      assert.ok((await seek(0)).endsWith('8'))
      assert.equal(await count('.line span:visible'), 8)
      assert.ok((await seek(100)).endsWith('1'))
      assert.equal(await count('.line span:visible'), 1)
      break
    case 'm306a':
      await seek(72)
      assert.equal(await count('.job.done'), 0)
      await seek(84)
      assert.equal(await text('.job.done span'), 'atlas.zip · 740 KB')
      break
    case 'm307a':
      await go()
      assert.deepEqual(await frame.locator('tbody tr:visible td:first-child').allTextContents(), [
        '02',
        '04',
      ])
      await go()
      assert.equal(await count('tbody tr:visible'), 4)
      break
    case 'm308a':
      assert.equal(await seek(0), 'Range: bytes=100-199')
      assert.equal(await seek(69), 'Range: bytes=169-199')
      await seek(100)
      assert.equal(await count('.segments .gap'), 0)
      assert.equal(await text('#value'), '300 / 300 B')
      break
    case 'm309a':
      assert.equal(await count('.report a'), 0)
      await go()
      await one('.report a').press('Enter')
      assert.ok(await one('#result').isVisible())
      assert.equal(await one('#result').evaluate((el) => document.activeElement === el), true)
      await go()
      assert.ok(await one('#result').isHidden())
      assert.equal(await count('.report a'), 0)
      break
    default:
      throw Error('Missing delivery outcome ' + id)
  }
}
