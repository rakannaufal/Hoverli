import assert from 'node:assert/strict'

const selector = 'button,a[href],input,select,textarea,summary'
// Use the original DOM order even when a control moves or becomes hidden.
const paths = {
  c22b: [0, 1, 3, 1, 2],
  g95b: [0, 0, 1, 1, 2, 2, 3, 3],
  g92b: [2, 0, 1, 2],
  c29b: [0, 0],
  c70b: [0, 2, 1, 1],
  h36a: [0, 1, 0, 2, 3],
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
  const recorder = await recordControls(p)
  const controls = await p.$$(
    mode === 'auto' ? selector.replace('button', 'button:not([hidden])') : selector,
  )
  const total = controls.length
  let actions = 0
  if (trigger === 'scroll') {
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
    } else {
      await p.locator('.stage, #go, button').first().hover()
    }
  }
  if (id === 'g94b') {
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
