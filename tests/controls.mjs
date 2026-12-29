import assert from 'node:assert/strict'
import { checkInteraction, isInteraction } from './interaction-outcomes.mjs'
import { variations } from '../examples/v8/release.mjs'
const series = new Map(variations.filter((d) => !d.pilot).map((d) => [d.id, d]))

const selector = 'button,a[href],input,select,textarea,summary'
// Use the original DOM order even when a control moves or becomes hidden.
const paths = {
  c22b: [0, 1, 3, 1, 2],
  g95b: [0, 0, 1, 1, 2, 2, 3, 3],
  g92b: [2, 0, 1, 2],
  c29b: [0, 0],
  c70b: [0, 2, 1, 1],
  h36a: [0, 1, 0, 2, 3],
  h310a: [0, 4, 3, 2, 1, 6, 7, 5],
  h311a: [2, 1, 3, 4, 5, 0],
  h312a: [0, 3, 2, 4, 5, 6, 7, 1],
  h315a: [0, 1, 2, 3, 0],
  h316a: [1, 3, 1, 2, 0],
  j31a: [0, 1, 0],
  d09a: [1, 0],
  h40a: [0, 1, 2, 1, 3],
  g118a: [0, 1, 0, 2, 0, 3],
  h41a: [0, 1, 0, 2, 0, 3],
  p50a: [0, 1, 0, 2],
  b01b: [1, 0, 0], // Always mute before testing playback.
  b02a: [0, 2, 1, 2],
  b02b: [0, 2, 1, 2],
  e11a: [1, 0],
  f01a: [1, 0, 2, 3, 4, 5],
  h06a: [0, 1, 2, 0, 3, 0, 4, 0, 5],
  i02a: [0, 1, 0, 2],
  i03a: [0, 1, 0, 2, 0, 3],
  i05a: [0, 1, 0, 2, 0, 3],
  j03a: [1, 2, 0],
  j08a: [1, 0],
  m02a: [0, 1, 2, 3, 3, 3],
  m02b: [0, 1, 2, 3, 3, 3],
  m04a: [0, 1, 2, 1, 1, 1],
  r04a: [0, 2, 1, 2],
  s05a: [0, 2, 1, 2],
  t40a: [0, 0],
  h610a: [0, 1, 0, 2],
  c629a: [0, 2, 1],
  h632a: [0, 3, 5, 1, 5, 2, 4, 6],
  h639a: [0, 2, 1, 3],
}
async function activate(control, id) {
  const type = await control.evaluate((el) => el.type || el.localName)
  if (await control.evaluate((el) => el.readOnly)) {
    await control.focus()
    await control.evaluate((el) => el.select())
    assert.ok(
      await control.evaluate(
        (el) => el.value.length > 0 && el.selectionEnd - el.selectionStart === el.value.length,
      ),
    )
  } else if (type === 'select-one') {
    const count = await control.evaluate((el) => el.options.length)
    for (let i = 1; i <= count; i++) await control.selectOption({ index: i % count })
  } else if (type === 'range') {
    await control.press('End')
    await control.press('Home')
  } else if (type === 'date') {
    await control.fill('2027-03-20')
  } else if (type === 'time') {
    await control.fill('15:00')
  } else if (type === 'email') {
    await control.fill('reader@example.test')
  } else if (['search', 'text', 'textarea'].includes(type)) {
    await control.fill('Bandung')
    if (id === 'h06a') await control.fill('')
  } else {
    await control.click()
  }
}
// Record actual events from the replay, including controls created after the first click.
// Read labels, never field values. The recorder is only installed in the isolated test frame.
async function recordControls(frame) {
  return frame.evaluateHandle((selector) => {
    const events = []
    const stop = new AbortController()
    function record(event) {
      const control = event.target.closest?.(selector)
      if (!control || (event.type === 'focusin' && !control.readOnly)) return
      const labelledBy = (control.getAttribute('aria-labelledby') || '')
        .split(/\s+/)
        .filter(Boolean)
        .map((id) => document.getElementById(id)?.textContent)
        .join(' ')
        .trim()
      const label =
        labelledBy ||
        control.getAttribute('aria-label') ||
        control.labels?.[0]?.textContent ||
        (control.matches('button,a,summary') && control.textContent) ||
        control.title
      events.push({
        event: event.type,
        tag: control.localName,
        id: control.id,
        label: label.replace(/\s+/g, ' ').trim().slice(0, 100),
      })
    }
    for (const type of ['click', 'input', 'change', 'focusin'])
      document.addEventListener(type, record, { capture: true, signal: stop.signal })
    return () => {
      stop.abort()
      return events
    }
  }, selector)
}
export async function exerciseControls(p, { id, trigger, mode }) {
  const item = series.get(id)
  const recorder = await recordControls(p)
  const controls = await p.$$(
    mode === 'auto' ? selector.replace('button', 'button:not([hidden])') : selector,
  )
  const total = controls.length
  let actions = 0
  if (id === 'd393a') {
    // The print-only reference navigates away. Collect the click before its document unloads.
    assert.equal(total, 1)
    const link = p.locator('.on-paper a[href="ridge.webp"]')
    assert.ok(await link.isHidden())
    const page = p.page()
    const image = new URL('ridge.webp', p.url()).href
    try {
      await page.emulateMedia({ media: 'print' })
      await link.waitFor({ state: 'visible' })
      assert.match(await link.evaluate((el) => getComputedStyle(el, '::after').content), /ridge\.webp/)
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false)
      const [events, response] = await Promise.all([
        recorder.evaluate(
          (finish) =>
            new Promise((done) =>
              document.addEventListener('click', () => done(finish()), { once: true }),
            ),
        ),
        page.waitForResponse(image),
        link.click(),
      ])
      assert.ok(response.ok())
      assert.equal(response.headers()['content-type'], 'image/webp')
      assert.equal(events.length, 1)
      assert.ok(events[0].event === 'click' && events[0].label && events[0].tag === 'a')
      return { controls: total, actions: 1, events }
    } finally {
      await recorder.dispose()
      await page.emulateMedia({ media: 'screen' })
    }
  }
  if (id === 'd372a') {
    const panel = p.locator('.art[role=region]')
    await panel.press('End')
    await p.waitForFunction(() => document.querySelector('.art').scrollTop > 0)
    assert.equal(await p.evaluate(() => scrollY), 0)
    await panel.evaluate((el) => (el.scrollTop = 0))
  } else if (id === 'a601a' || id === 'a603a') {
    const track = p.locator(id === 'a601a' ? '.track' : '.tour')
    await track.evaluate((el) => (el.scrollTop = el.scrollHeight))
    assert.ok(await track.evaluate((el) => el.scrollTop > 0))
    if (id === 'a601a') await p.waitForFunction(() => document.querySelector('#level').value === '100')
    else await p.waitForSelector('#p2[aria-pressed=true]')
    await track.evaluate((el) => (el.scrollTop = 0))
    if (id === 'a601a') await p.waitForFunction(() => document.querySelector('#level').value === '0')
    else await p.waitForSelector('#p0[aria-pressed=true]')
  } else if (item?.series === 'R1') {
    const track = p.locator('#track')
    await track.evaluate((el) => (el.scrollTop = el.scrollHeight))
    await p.waitForFunction(() => document.querySelector('#level').value === '100')
    assert.equal(await p.evaluate(() => scrollY), 0)
    await track.evaluate((el) => (el.scrollTop = 0))
    await p.waitForFunction(() => document.querySelector('#level').value === '0')
  } else if (trigger === 'scroll' && isInteraction(id)) {
    // The new lessons scroll a nested panel, leaving the outer preview stationary.
    const panel = p.locator('.scroll').first()
    await panel.evaluate((el) => {
      if (el.scrollHeight <= el.clientHeight) throw Error('Missing scrollable content')
      const start = el.scrollTop
      // The first scroll-snap point can be a few pixels below zero due to padding.
      el.scrollTop = start > (el.scrollHeight - el.clientHeight) / 2 ? 0 : el.scrollHeight
      if (el.scrollTop === start) throw Error('Panel did not scroll')
      el.scrollTop = start
    })
  } else if (trigger === 'scroll') {
    await p.evaluate(async () => {
      scrollTo(0, document.documentElement.scrollHeight)
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    })
    assert.ok(await p.evaluate(() => scrollY > 0), 'Example must allow scrolling')
    await p.evaluate(() => scrollTo(0, 0))
  }
  if (trigger === 'hover') {
    if (id === 'o02a') {
      await p.locator('main > div').hover({ position: { x: 12, y: 28 } })
      await p.waitForFunction(
        () => parseFloat(document.querySelector('main > div').style.getPropertyValue('--tilt')) < 0,
      )
    } else if (await p.locator('.art canvas').count()) {
      const canvas = p.locator('.art canvas')
      const { width, height } = await canvas.boundingBox()
      for (const percent of [20, 80]) {
        await canvas.hover({ position: { x: (width * percent) / 100, y: height / 2 } })
        const value = await p.locator('#control').inputValue()
        assert.ok(Math.abs(Number(value) - percent) <= 1, 'Pointer position should drive the range')
        const caption = await p.locator('#value').textContent()
        if (/^k(33[7-9]|34[0-4])a$/.test(id)) {
          const state = await canvas.getAttribute('aria-label')
          assert.ok(caption && state.startsWith(caption + ' · '))
          assert.equal(await p.locator('#control').getAttribute('aria-valuetext'), state)
        } else assert.equal(caption, value + '%')
      }
    } else {
      await p.locator('.stage, #go, button').first().hover()
    }
  }
  // These variations replace nodes when selection, filtering or history changes.
  // Locate each button again after a state transition.
  if (isInteraction(id)) {
    actions = await checkInteraction(p, id)
  } else if (item?.series === 'R4') {
    if (await p.locator('#open').count()) {
      await p.click('#open')
      actions++
    }
    if (await p.locator('#query').count()) {
      await p.fill('#query', 'missing-111')
      assert.equal(await p.locator('nav button:visible').count(), 0)
      await p.fill('#query', '')
      actions += 2
    }
    for (const target of ['#n2', '#n1', '#n3', '#n0', '#back', '#reset']) {
      await p.locator(target).click()
      actions++
    }
    assert.ok(await p.locator('#back').isDisabled())
  } else if (item?.series === 'X2') {
    for (const n of [1, 2, 3, 4]) {
      await p.click('#item' + n)
      await p.click('#edit')
      if (await p.locator('#apply').count()) {
        await p.click('#apply')
        actions++
      }
      assert.equal(await p.locator('dialog[open]').count(), 0)
      await p.click('#reset')
      actions += 3
    }
  } else if (['X1.01', 'X1.03', 'X5.03'].includes(item?.section)) {
    // Each selection rebuilds the strip, so resolve the next button by key.
    const timeline = () => p.locator('.strip button').allTextContents()
    for (const n of [0, 1, 2, 3]) {
      const option = p.locator('.strip [data-key="' + n + '"]')
      await option.click()
      assert.equal(await option.getAttribute('aria-pressed'), 'true')
      actions++
    }
    if (item.section === 'X1.03') {
      await activate(p.locator('#level'), id)
      actions++
    } else if (item.section === 'X5.03') {
      await p.click('#play')
      await p.locator('.strip button').first().focus()
      actions++
    }
    const before = await timeline()
    if (item.section === 'X1.01') {
      assert.equal(total, 6)
      const action = p.locator('#action')
      await action.press('Enter')
      assert.ok(await p.locator('#undo').isDisabled())
      assert.deepEqual(await timeline(), before)
      await action.press('Enter', { delay: 1250 })
      assert.notDeepEqual(await timeline(), before)
      actions++
    } else await p.click('#action')
    assert.ok(await p.locator('#undo').isEnabled())
    await p.click('#undo')
    assert.deepEqual(await timeline(), before)
    actions += 2
  } else if (id === 'f710a') {
    // Selecting a clip replaces the strip's buttons. Resolve each from the new DOM.
    assert.equal(total, 7)
    for (const key of [0, 1, 2, 3]) {
      const option = p.locator('.strip [data-key="' + key + '"]')
      await option.click()
      assert.equal(await option.getAttribute('aria-pressed'), 'true')
      actions++
    }
    await p.locator('#level').press('End')
    await p.click('#action')
    assert.match(await p.innerText('output'), /^D/)
    await p.click('#undo')
    assert.match(await p.innerText('output'), /^A/)
    actions += 3
  } else if (id === 'g622a') {
    assert.equal(total, 6)
    for (const control of controls) {
      await control.press('Enter')
      assert.equal(await control.getAttribute('aria-pressed'), 'true')
      actions++
    }
  } else if (id === 'g94b') {
    assert.equal(total, 6)
    for (let i = 0; i < 4; i++) {
      const record = p.locator('#records button').nth(i)
      const key = await record.textContent()
      await record.click()
      assert.equal(await p.locator('h2').textContent(), key)
      await p.click('#go')
      await p.waitForSelector('#records button.current:focus')
      assert.equal(await p.locator('.current').textContent(), key)
      actions += 2
    }
    const first = await p.locator('#records button').first().textContent()
    await p.click('#next')
    assert.notEqual(await p.locator('#records button').first().textContent(), first)
    actions++
  } else if (id === 'h44a') {
    const slider = p.locator('input')
    await slider.press('Home')
    await p.waitForSelector('#go:visible')
    await p.click('#go')
    const extra = p.locator('#more button').last()
    const goal = await extra.textContent()
    await extra.click()
    assert.equal(await p.locator('[aria-current]').textContent(), goal)
    assert.ok(await p.locator('#more').isHidden())
    await slider.press('End')
    await p.waitForSelector('#go[hidden]', { state: 'attached' })
    for (const button of await p.locator('nav .row:first-child button').all()) {
      await button.click()
      assert.equal(await p.locator('h1').textContent(), await button.textContent())
      actions++
    }
    actions += 4
    assert.equal(actions, total + 2)
  } else if (id === 'h02a') {
    const home = await p.locator('nav button').first().innerText()
    await p.locator('nav button').last().click()
    await p.locator('nav button').first().click()
    assert.equal(await p.locator('h1').innerText(), home)
    await p.click('#go')
    await p.click('#go')
    assert.equal(await p.locator('nav button').count(), 2)
    actions = 4
  } else {
    const order = paths[id] || controls.map((_, i) => i)
    assert.equal(new Set(order).size, total)
    for (const index of order) {
      await activate(controls[index], id)
      actions++
      if (/^h31[0-6]a$/.test(id)) {
        const places = await controls[index].getAttribute('data-place')
        if (places) {
          const selected = p.locator('[aria-current=page]')
          assert.equal(await selected.getAttribute('data-place'), places)
          assert.equal(
            await p.locator('output').textContent(),
            await selected.getAttribute('aria-label'),
          )
          assert.equal(
            await p
              .locator('img:not([hidden])')
              .evaluateAll((list) => list.map((el) => el.dataset.photo).join(' ')),
            places,
          )
        }
        if (id === 'h310a' && (index === 2 || index === 5))
          assert.equal(await p.evaluate(() => document.activeElement.id), index === 2 ? 'day0' : 'day1')
        if (id === 'h311a') assert.equal(await p.locator('[aria-expanded=true]').count(), 1)
        if (id === 'h312a' && index === 4) assert.ok(await p.locator('#list1').isHidden())
        if (id === 'h315a')
          assert.equal(await p.locator('#rail span').first().isVisible(), actions < order.length)
        if (id === 'h316a' && places)
          assert.equal(await p.locator('#places').isVisible(), places === '3')
      }
    }
  }
  if (id === 'j09a') {
    assert.equal(await p.locator('input').count(), 2)
    await p.fill('section:last-of-type input', 'Test')
    await p.click('section button')
    assert.equal(await p.locator('input').count(), 1)
    assert.equal(await p.evaluate(() => document.activeElement.id), 'go')
    actions += 2
  }
  if (id === 'c22a') {
    const action = p.locator('#go')
    const refresh = await action.textContent()
    const times = () => p.locator('time').allTextContents()
    const message = p.locator('[role=status]')
    await p.waitForSelector('section[aria-busy=true]')
    assert.deepEqual(await times(), ['09:25', '08:10'])
    await p.waitForSelector('section:not([aria-busy])')
    assert.match(await message.textContent(), /Gagal memperbarui|Refresh failed/)
    assert.match(await action.textContent(), /Coba lagi|Retry/)
    assert.deepEqual(await times(), ['09:25', '08:10'])
    await action.press('Enter')
    actions++
    await p.waitForSelector('section[aria-busy=true]')
    assert.deepEqual(await times(), ['09:25', '08:10'])
    await p.waitForSelector('section:not([aria-busy])')
    assert.deepEqual(await times(), ['09:35', '08:12'])
    assert.match(await message.textContent(), /Jadwal diperbarui|Schedule refreshed/)
    assert.equal(await action.textContent(), refresh)
    assert.ok(await action.evaluate((el) => el === document.activeElement))
  }
  if (id === 'c01a') await p.waitForSelector('#go:enabled')
  if (id === 'c02a') {
    await p.waitForSelector('article[aria-busy="false"]')
    assert.equal(await p.locator('#go').isHidden(), true)
    assert.equal(await p.locator('article h2').isVisible(), true)
  }
  if (id === 'm02a' || id === 'm02b')
    assert.equal(await p.locator('section').first().locator('button:visible').count(), 3)
  if (id === 'q06a') assert.equal(await p.locator('div button').count(), 3)
  if (id === 'e11a' || id === 'j08a') assert.equal(await controls[0].isDisabled(), true)
  if (id === 'h01a') assert.equal(await controls[1].getAttribute('aria-selected'), 'true')
  if (id === 's06a') assert.equal(await p.locator('[aria-pressed=true]').count(), 2)
  assert.equal(await p.locator('dialog[open]').count(), 0)
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false)
  const events = await recorder.evaluate((finish) => finish())
  await recorder.dispose()
  if (actions > 0) assert.ok(events.length > 0, `No control events for ${id}`)
  for (const entry of events) assert.ok(entry.label, `Missing label in ${id} on ${entry.tag}`)
  return { controls: total, actions, events }
}
