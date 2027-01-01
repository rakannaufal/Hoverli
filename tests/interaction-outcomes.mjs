import assert from 'node:assert/strict'
import { interactions } from '../examples/interactions/index.mjs'
import { studies } from '../examples/studies/index.mjs'

const ids = new Set(interactions.map(({ id }) => id))
const studyIds = new Set(studies.map(({ id }) => id))
export const isInteraction = (id) => ids.has(id)

async function checkStudy(frame, id) {
  const controls = frame.locator('[data-sample]:visible:enabled')
  const snapshot = () =>
    frame.evaluate(() => {
      const ui = document.querySelector('main')
      return [
        ui.innerHTML,
        ...Array.from(ui.querySelectorAll('input,textarea,select,.scroll'), (el) => [
          el.value,
          el.checked,
          el.scrollTop,
        ]),
        ...Array.from(ui.querySelectorAll('canvas'), (el) => el.toDataURL()),
      ].join('|')
    })
  const background = id === 'a80a' ? frame.locator('#stage > .scroll').first() : null
  const offset = background && await background.evaluate((el) => {
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2
    return el.scrollTop
  })
  if (background) assert.ok(offset > 0)
  const initial = await snapshot()
  const internalScroll = id === 'h69a' || id === 'h71a'
  const galleryTop = () => frame.page().evaluate(() => window.scrollY)
  const before = internalScroll ? await galleryTop() : null
  let actions = 0
  for (let i = 0; i < 3; i++) {
    const count = await controls.count()
    if (!count) break
    const control = controls.nth(i % count)
    if (await control.evaluate((el) => el.type === 'range')) {
      const atMax = await control.evaluate((el) => +el.value === +el.max)
      await control.press(atMax ? 'Home' : 'End')
    } else await control.click()
    actions++
    await frame.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    if (initial !== (await snapshot())) break
  }
  assert.ok(actions > 0, id + ' has no usable control')
  assert.notEqual(await snapshot(), initial, id + ' did not respond')
  if (id === 'h62a') {
    await controls.first().press('Enter')
    await frame.waitForSelector('.choice:focus')
    assert.match(await frame.innerText('.choice:focus'), /18$/)
    assert.ok(await frame.locator('.viewport').evaluate((el) => el.scrollTop > 0))
    actions++
  }
  if (id === 'j20a') {
    const boxes = frame.locator('input[type=checkbox]')
    assert.equal(await frame.locator('input:checked').count(), 5)
    await boxes.nth(1).press('Space')
    assert.ok(await boxes.first().evaluate((el) => el.indeterminate && !el.checked))
    await frame.locator('#restart').click()
    assert.equal(await frame.innerText('output'), '2 / 4')
    actions += 2
  }
  if (id === 'k36a') {
    const model = frame.locator('select').last()
    await model.selectOption({ label: 'Arc 9' })
    assert.equal(await frame.innerText('output'), 'Arc 9')
    await controls.first().click()
    assert.equal(await model.inputValue(), '0')
    assert.equal(await model.locator('option:has-text("Arc 9")').count(), 0)
    assert.match(await frame.innerText('output'), /Air 1/)
    actions += 2
  }
  if (id === 'c89a') {
    const title = frame.locator('input')
    assert.match(await title.inputValue(), /14 Jun/)
    await controls.first().press('Enter')
    assert.doesNotMatch(await title.inputValue(), /14 Jun/)
    await frame.locator('#controls button').last().click()
    assert.equal(await frame.locator('#controls button').count(), 0)
    actions += 2
  }
  if (id === 'i27a' || id === 'a80a') {
    await frame.waitForSelector('dialog[open]')
    if (background) {
      assert.equal(await background.evaluate((el) => el.style.overflow), 'hidden')
      await frame.locator('dialog .scroll').evaluate((el) => { el.scrollTop = el.scrollHeight })
      assert.equal(await background.evaluate((el) => el.scrollTop), offset)
    }
    await frame.locator('dialog button').press('Escape')
    await frame.waitForSelector('[data-sample]:focus')
    assert.equal(await frame.locator('dialog').count(), 0)
    if (id === 'i27a') assert.equal(await frame.innerText('button:focus'), '04')
    else {
      assert.equal(await background.evaluate((el) => el.scrollTop), offset)
      assert.equal(await background.evaluate((el) => el.style.overflow), '')
    }
    actions++
  }
  if (id === 'r46a') {
    assert.match(await frame.innerText('output'), /115\.000/)
    await frame.locator('#controls button').last().click()
    assert.match(await frame.innerText('output'), /Minimum Rp100\.000/)
    await frame.locator('input').fill('INVALID')
    await controls.first().press('Enter')
    assert.match(await frame.innerText('output'), /tidak dikenal|Unknown code/)
    actions += 3
  }
  if (internalScroll) {
    assert.ok(await frame.locator('.scroll').evaluate((el) => el.scrollTop > 0))
    assert.equal(await galleryTop(), before, id + ' moved the gallery instead of just the list')
  }
  if (id === 'h71a') {
    assert.equal(await frame.innerText('output'), 'B')
    await controls.last().press('Enter')
    assert.equal(await frame.innerText('output'), 'D')
    assert.equal(await galleryTop(), before)
    actions++
  }
  if (id === 'a64a') {
    const states = () =>
      frame.evaluate(() =>
        Array.from(document.querySelectorAll('svg g'), (node) => node.getAnimations()[0].playState),
      )
    assert.deepEqual(await states(), ['running', 'paused'])
    await controls.last().click()
    await frame.waitForFunction(() => document.querySelector('output').textContent.startsWith('02'))
    assert.deepEqual(await states(), ['paused', 'running'])
    await controls.first().click()
    assert.deepEqual(await states(), ['paused', 'paused'])
    actions += 2
  }
  if (id === 'i11a') {
    assert.ok(await frame.locator('dialog[open]').isVisible())
    await controls.first().click()
    actions++
  }
  if (id === 'c07a') {
    await frame.waitForSelector('[data-sample]:enabled')
    assert.match(await frame.innerText('.big'), /128/)
    await frame.locator('#stage button').last().click()
    await controls.first().click()
    await frame.waitForSelector('[data-sample]:enabled')
    assert.match(await frame.innerText('.big'), /129/)
    actions += 2
  }
  if (id === 't27a') {
    await frame.locator('button').nth(1).click()
    assert.equal(await frame.innerText('output'), 'A')
    actions++
  }
  return actions
}

// Exercise the real controls, including new nodes and disabled choices after a state change.
export async function checkInteraction(frame, id) {
  if (studyIds.has(id)) return checkStudy(frame, id)
  let actions = 0
  const element = (selector, index = 0) => frame.locator(selector).nth(index)
  const click = async (selector = 'button', index = 0) => {
    await element(selector, index).click()
    actions++
  }
  const key = async (selector, value) => {
    await element(selector).press(value)
    actions++
  }
  const fill = async (value, selector = 'input') => {
    await element(selector).fill(value)
    actions++
  }
  const output = () => element('output').innerText()
  const count = (selector) => frame.locator(selector).count()
  switch (id) {
    case 's538a':
      await click()
      assert.equal(await count('#members span:visible'), 6)
      await key('button', 'Space')
      assert.ok(await element('#members').isHidden())
      break
    case 'l960a': {
      const symbol = element('svg path')
      const original = await symbol.getAttribute('d')
      await click()
      assert.notEqual(await symbol.getAttribute('d'), original)
      await fill('☀')
      assert.equal(await symbol.getAttribute('d'), null)
      assert.equal(await element('input').getAttribute('aria-invalid'), 'true')
      await click('button', 1)
      assert.ok(await symbol.isVisible())
      assert.equal(await output(), '8 / 17')
      break
    }
    case 'f28a':
      await key('input', 'End')
      assert.ok(await element('.track.done').isVisible())
      await click()
      assert.equal(await element('input').inputValue(), '0')
      break
    case 'j93a':
      await click()
      assert.equal(await count('i.filled'), 4)
      await fill('A1')
      assert.equal(await count('i.filled'), 1)
      break
    case 'j70a':
      await fill('1234567')
      await click()
      await click('button', 1)
      assert.equal(await element('input').inputValue(), '1.294.567')
      await click('button', 2)
      assert.equal(await element('input').inputValue(), '0')
      break
    case 'j401a':
      await fill('31/02/2026')
      assert.equal(await element('input').getAttribute('aria-invalid'), 'true')
      await click()
      assert.equal(await element('input').getAttribute('aria-invalid'), 'false')
      await click('button', 1)
      await fill('29/02/2028')
      assert.match(await output(), /2028/)
      break
    case 'j37a': {
      const before = await element('line', 1).getAttribute('style')
      await click()
      assert.equal(await element('select', 1).inputValue(), '30')
      assert.notEqual(await element('line', 1).getAttribute('style'), before)
      await element('select').selectOption('23')
      await element('select', 1).selectOption('45')
      actions += 2
      await click()
      assert.deepEqual(await frame.locator('select').evaluateAll((nodes) => nodes.map((n) => n.value)), [
        '00',
        '00',
      ])
      break
    }
    case 'j57a':
      await element('select').selectOption('Bali')
      assert.deepEqual(await element('select', 1).locator('option').allTextContents(), [
        'Denpasar',
        'Gianyar',
        'Tabanan',
      ])
      await element('select', 1).selectOption('Gianyar')
      actions += 2
      assert.equal(await output(), 'Gianyar, Bali')
      break
    case 'f75a':
      await key('input', 'ArrowUp')
      assert.equal(await element('input').inputValue(), '65')
      await fill('200')
      await key('input', 'Tab')
      assert.equal(await element('input').inputValue(), '100')
      break
    case 'i57a':
      await click('#title')
      await fill('Studio')
      await click('.primary')
      await click('#title')
      await fill('Album')
      await click('#cancel')
      assert.equal(await element('#title').innerText(), 'Studio')
      break
    case 'j79a':
      for (const i of [0, 1, 2]) await click('button', i)
      assert.equal(await count('button[aria-pressed=true]'), 3)
      assert.ok(
        await element('[contenteditable]').evaluate(
          (el) => el.querySelectorAll('i,b,u,strong,em,span').length > 0,
        ),
      )
      break
    case 'j82a': {
      const canvas = element('canvas')
      const blank = await canvas.evaluate((el) => el.toDataURL())
      await click()
      await frame.waitForFunction(
        (source) => document.querySelector('canvas').toDataURL() !== source,
        blank,
      )
      await click('button', 1)
      assert.equal(await canvas.evaluate((el) => el.toDataURL()), blank)
      break
    }
    case 'j58a':
      await click('#list0 button', 1)
      await click('.move')
      assert.equal(await count('#list1 button'), 3)
      for (const i of [0, 1, 2]) await click('#list1 button', i)
      await click('.move', 1)
      assert.equal(await count('#list0 button'), 3)
      break
    case 'm03a':
      for (const i of [0, 1, 2]) await click('#options button', i)
      await click('.primary')
      await click('#back')
      assert.equal(await element('[aria-pressed=true]').innerText(), '16:9')
      await click('.primary')
      await click('#options button', 0)
      await click('.primary')
      await click('.primary')
      assert.equal(await element('#options').innerText(), '16:9 · PNG ✓')
      await click('.primary')
      break
    case 'j15a':
      await click('button', 1)
      assert.equal(await output(), '+65 8000 0000')
      await click()
      await element('select').selectOption('65')
      actions++
      await fill('81234567')
      assert.equal(await output(), '+65 8123 4567')
      break
    case 'j75a':
      for (const i of [0, 2, 4, 6, 8, 10, 11, 9, 1, 3, 5, 7]) await click('button', i)
      assert.match(await output(), /Kode cocok|Correct code/)
      break
    case 'm08a': {
      const original = await element('textarea').inputValue()
      await fill('Feedback', 'textarea')
      await click('#close')
      await click('#cancel')
      assert.equal(await element('textarea').inputValue(), 'Feedback')
      await click('#close')
      await click('#discard')
      await click('#open')
      assert.equal(await element('textarea').inputValue(), original)
      await fill('Meeting', 'textarea')
      await click('#save')
      await click('#open')
      assert.equal(await element('textarea').inputValue(), 'Meeting')
      break
    }
    case 'm12a':
      await click('.primary')
      assert.match(await output(), /^2\/3/)
      await click('#prev')
      assert.ok(await element('#prev').isDisabled())
      break
    case 'f02a':
      await click('#item')
      await click('#archive')
      assert.ok(await element('#item').isHidden())
      await click('#undo')
      assert.equal(await element('#item').getAttribute('aria-expanded'), 'false')
      break
    case 'p411a':
      for (const i of [0, 1, 2]) await click('button', i)
      assert.equal(await output(), 'D')
      await key('button', 's')
      assert.equal(await output(), 'S')
      break
    case 'l96a':
      await click()
      assert.ok((await element('#team0').isHidden()) && (await element('#team1').isVisible()))
      await click('button', 1)
      assert.ok(await element('#team1').isHidden())
      break
    case 'm60a':
      await click('#revise')
      assert.match(await output(), /revisi|revision/)
      for (let i = 0; i < 3; i++) await click('.primary')
      assert.match(await output(), /Siap terbit|Ready to publish/)
      break
    case 'r398a':
      for (const i of [1, 2, 0]) await click('#menu button', i)
      await click('#undo')
      assert.match(await output(), /Rp45\.000/)
      await click('.primary')
      assert.equal(await count('#menu button:disabled'), 3)
      await click('.primary')
      assert.match(await output(), /Rp0/)
      break
    case 'f799a':
      await key('button', 'Space')
      await frame.waitForFunction(
        () => document.querySelector('path').getAttribute('d') === 'M4 54 Q180 54 356 54',
      )
      break
    case 'j402a':
      await click('button', 2)
      await click('button', 1)
      await click()
      assert.equal(await count('button:disabled'), 2)
      await click()
      assert.equal(await element('button', 1).getAttribute('aria-checked'), 'false')
      assert.equal(await element('button', 2).getAttribute('aria-checked'), 'true')
      break
    default:
      throw Error('No interaction test for ' + id)
  }
  return actions
}
