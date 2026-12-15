import { launch, context } from './browser.mjs'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'

const catalog = JSON.parse(readFileSync('.generated/examples.json'))
const jobs = catalog.flatMap(({ detail: d }) =>
  d.implementations
    .filter((v) => d.previewMode === 'interactive' && ['gsap', 'motion', 'animejs'].includes(v.engine))
    .map((impl) => ({
      id: d.id,
      locale: d.locale,
      trigger: d.trigger,
      revision: impl.revision,
      engine: impl.engine,
    })),
)
assert.ok(jobs.length)
const b = await launch()
const engine = b.browserType().name()
const verified = [],
  failed = []
const queue = [...jobs]
const enterLast = new Set([
  'g04a',
  'g95b',
  't57a',
  'c66a',
  'g104a',
  'j30a',
  'c71a',
  't25a',
  'f46a',
  'f47a',
])
async function check(p, { id, locale, trigger, engine }) {
  await p.goto((locale === 'id' ? '/id/contoh/' : '/en/examples/') + id + '?impl=' + engine)
  await p.waitForSelector('#stage[data-state=ready]')
  const frame = await (await p.locator('iframe').elementHandle()).contentFrame()
  const media = await frame.evaluateHandle(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const status = { reduced: query.matches }
    query.addEventListener('change', () => {
      status.reduced = query.matches
    })
    return status
  })
  // Observe a preference change just after a real action, before the transition would end.
  if (trigger === 'scroll') {
    await frame.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.68))
  } else if (id === 'b02a') {
    await frame.locator('nav a').first().press('Enter')
  } else if (id === 't45a' || id === 'd21a' || id === 't24a') {
    await frame.locator('input').press('End')
  } else {
    const target = enterLast.has(id)
      ? frame.locator('button').last()
      : frame.locator('button:enabled').first()
    if (id === 'c71a') await target.press('Enter')
    await target.press('Enter')
  }
  const before = await frame.evaluateHandle(() => {
    const el = document.activeElement
    return {
      el,
      pressed: el.getAttribute('aria-pressed'),
      expanded: el.getAttribute('aria-expanded'),
      value: el.value,
      checked: el.getAttribute('aria-checked'),
    }
  })
  const preference = async (reduce) => {
    await p.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' })
    await p.waitForSelector('#stages', { state: reduce ? 'visible' : 'hidden' })
    assert.equal(await p.locator('iframe').count(), 1)
    assert.equal(frame.isDetached(), false)
    await frame.waitForFunction(
      ({ status, expected }) =>
        status.reduced === expected &&
        matchMedia('(prefers-reduced-motion: reduce)').matches === expected,
      { status: media, expected: reduce },
    )
    await frame.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
    )
  }
  await preference(true)
  // B01a keeps its semantic playback clock. Only the icon transition must stop.
  const moving = await frame.evaluate(() => ({
    web: document
      .getAnimations()
      .filter((a) => a.playState === 'running')
      .map((a) => a.effect?.target?.tagName),
    gsap:
      window.gsap?.globalTimeline
        .getChildren(true, true, false)
        .filter((t) => t.isActive() && t.duration() > 0 && !t.targets()[0]?.matches?.('progress'))
        .map((t) => [t.targets()[0]?.tagName, t.duration()]) || [],
    particles: document.querySelectorAll('.ghost').length,
  }))
  assert.deepEqual(moving, { web: [], gsap: [], particles: 0 })
  if (id === 'b01a') {
    assert.equal(await frame.locator('button span').innerText(), locale === 'id' ? 'Jeda' : 'Pause')
    await frame.locator('button').press('Enter')
    assert.equal(await frame.locator('button span').innerText(), locale === 'id' ? 'Putar' : 'Play')
  }
  if (id === 'c59a') assert.equal(await frame.locator('i').count(), 0)
  if (id === 'l122a') assert.equal(await frame.innerText('strong'), 'Terminal')
  if (id === 'p66a') await frame.waitForFunction(() => document.querySelectorAll('li').length === 3)
  if (id === 'p54a') await frame.waitForSelector('button:not([aria-busy])')
  if (id === 'c70a') assert.equal(await frame.innerText('output'), '1')
  if (id === 'c71a') assert.equal(await frame.innerText('output'), '10')
  await preference(false)
  if (trigger !== 'scroll') {
    const same = await before.evaluate(({ el, pressed, expanded, value, checked }) => ({
      connected: el.isConnected,
      focused: el === document.activeElement,
      pressed: pressed === el.getAttribute('aria-pressed'),
      expanded: expanded === el.getAttribute('aria-expanded'),
      value: value === el.value,
      checked: checked === el.getAttribute('aria-checked'),
    }))
    assert.deepEqual(same, {
      connected: true,
      focused: true,
      pressed: true,
      expanded: true,
      value: true,
      checked: true,
    })
  }
  await media.dispose()
  await before.dispose()
  await p.locator('#tab-usage').click()
  assert.equal(await p.locator('iframe').count(), 0)
}
try {
  while (queue.length) {
    const { ctx, page: p, errors } = await context(b, 1300, 920)
    try {
      p.setDefaultTimeout(8000)
      for (let remaining = 32; remaining && queue.length; remaining--) {
        const job = queue.shift()
        try {
          await check(p, job)
          assert.deepEqual(errors, [])
          verified.push(job)
        } catch (e) {
          const error = e.message.slice(0, 640)
          console.log(job.id, job.locale, error)
          failed.push({ job, error, errors: [...errors] })
          await p.goto('about:blank')
          await p.emulateMedia({ reducedMotion: 'no-preference' })
        } finally {
          errors.length = 0
        }
      }
    } finally {
      await ctx.close()
    }
  }
} finally {
  await b.close()
  mkdirSync('test-results', { recursive: true })
  writeFileSync('test-results/motion-' + engine + '.json', JSON.stringify({ verified, failed }, null, 2))
}
console.log(
  verified.length,
  'versions retained after changing reduced motion twice,',
  failed.length,
  'failures',
)
assert.equal(verified.length, jobs.length)
