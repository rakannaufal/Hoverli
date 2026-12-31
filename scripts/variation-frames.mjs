// Seek only the finite animations the interface actually started. Always hold
// the settled state for at least one frame, including when a transition is slow.
export async function actionFrames(page, shot, slots) {
  const motions = await page.evaluateHandle(() =>
    document.getAnimations().filter((motion) => {
      const { endTime } = motion.effect.getComputedTiming()
      if (!Number.isFinite(endTime) || motion.playState !== 'running') return false
      motion.pause()
      motion.currentTime = 0
      return true
    }),
  )
  const frames = []
  try {
    const duration = await motions.evaluate((list) =>
      Math.max(0, ...list.map((m) => m.effect.getComputedTiming().endTime)),
    )
    const count = Math.min(slots, Math.ceil((duration * 15) / 1000))
    for (let i = 1; i < count; i++) {
      await motions.evaluate(
        (list, time) => {
          for (const motion of list)
            if (motion.playState === 'paused')
              motion.currentTime = Math.min(time, motion.effect.getComputedTiming().endTime)
        },
        (duration * i) / count,
      )
      frames.push(await shot())
    }
    if (duration)
      await motions.evaluate((list) => {
        for (const motion of list) if (motion.playState === 'paused') motion.finish()
      })
    frames.push(await shot())
  } finally {
    await motions.dispose()
  }
  while (frames.length < slots) frames.push(frames.at(-1))
  return frames
}

// Exercise the standalone example at card size, using its own input handlers.
export async function variationFrames(page, item, shot, first) {
  const { series, id, section, subject, pilot } = item
  const slides = []
  const slider = ['R1', 'R2', 'R5', 'R7', 'R8', 'X3', 'X4'].includes(series)
  const sweep = (!pilot && slider) || id === 'h631a'
  const hold = section === 'X1.01'
  const steps = sweep ? 32 : hold || section === 'X5.01' || section === 'X5.03' ? 8 : 6
  for (let i = 0; i < steps; i++) {
    const slots = Math.ceil(((i + 1) * 32) / steps) - slides.length
    if (!i && !sweep) {
      slides.push(...Array(slots).fill(first))
      continue
    }
    await page.evaluate(
      async ({ i, series, id, subject, hold, sweep, pilot }) => {
        const one = (s) => document.querySelector(s)
        const click = (s) => {
          const e = one(s)
          if (e && !e.disabled && !e.closest('[hidden]')) e.click()
        }
        const input = (v, s = '#level') => {
          const el = one(s)
          el.value = v
          el.dispatchEvent(new Event('input', { bubbles: true }))
        }
        if (sweep) {
          const p = (1 - Math.cos((i * Math.PI) / 31)) / 2
          const field = one('#level')
          if (series === 'X4') {
            // Exercise the second operation as well as the picture itself.
            // Save, swap, bound, midpoint and offset each yield a different state.
            if (i <= 15) input(i * 5)
            if (i === 5) click('#action')
            if (i === 16) click('#restore')
            if (i === 21) window.returnPosition = +field.value
            if (i > 21) input((window.returnPosition * (31 - i)) / 10)
          } else input(+field.min + (+field.max - +field.min) * (id === 'h631a' ? 1 - p : p))
        } else if (hold) {
          const action = one(id === 'c630a' ? '#hold' : '#action')
          if (i === 1) {
            const raf = window.requestAnimationFrame
            window.requestAnimationFrame = (fn) => {
              window.advanceHold = fn
              return 1
            }
            action.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter' }))
            window.advanceHold?.(performance.now() + 80)
            window.requestAnimationFrame = raf
            window.holdStart = performance.now()
          } else {
            const raf = window.requestAnimationFrame
            window.requestAnimationFrame = (fn) => {
              window.advanceHold = fn
              return 1
            }
            window.advanceHold?.(window.holdStart + i * 240)
            window.requestAnimationFrame = raf
            if (i === 7)
              action.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter' }))
          }
        } else if (pilot) {
          const commands = {
            b627a: ['#action', '#action', '#action', '#action', '#action'],
            g633a: ['#action', '#close', '#action', '#action', '#action'],
            l634a: ['#action', '#reset', '#action', '#reset', '#action'],
            l635a: ['#C', '#action', '#action', '#B', '#action'],
            b637a: ['#action', '#action', '#undo', '#action', '#undo'],
            b638a: ['#track2', '#action', '#undo', '#track1', '#undo'],
            m640a: ['#action', '#jump', '#replace', '#action', '#jump'],
          }
          click(commands[id][i - 1])
        } else if (series === 'R3' || series === 'R9') {
          click(one('.parts span:not(.done)') ? '#action' : '#reset')
        } else if (series === 'R4') {
          if (i === 1) click('#open')
          if (one('#query')) {
            // A single letter cannot show how subsequence search skips letters.
            const query = document.documentElement.lang === 'id' ? 'bf' : 'opn'
            input(['', 'o', '', subject === 3 ? query : 'e', '', ''][i], '#query')
          }
          click(['', '#n2', '#n1', '#n1', '#n3', '#back'][i])
        } else if (series === 'R6') {
          if (one('input')) input(['', 'a', '', 'u', '', ''][i], 'input')
          click('#location' + [0, 1, 2, 1, 0, 2][i])
        } else if (series === 'X2') {
          click(['', '#item3', '#edit', one('#apply') ? '#apply' : '#item1', '#edit', '#reset'][i])
        } else if (series === 'X5' && one('#quiet')) {
          // Show the moving edit, then repeat the same operation with reduced motion.
          if (i === 1) click('.strip button:nth-child(2)')
          if (i === 2 || i === 6) click('#action')
          if (i === 4 || i === 7) click('#undo')
          if (i === 5) click('#quiet')
        } else if (series === 'X5' && one('#play')) {
          if (i === 1) {
            // Starting on C puts the last item one tick away. Focus pause and
            // end-of-list stop would then look identical even though they differ.
            click('.strip button:first-child')
            window.setInterval = (fn) => {
              window.advancePlayback = fn
              return 1
            }
            window.clearInterval = () => {
              window.advancePlayback = null
            }
            click('#play')
          }
          if (i === 2) {
            window.advancePlayback?.()
            one('.strip button').focus()
          }
          if (i === 3 || i === 4) {
            if (subject === 3) click('#play')
            else window.advancePlayback?.()
          }
          if (i === 5) click('#action')
          if (i === 7) click('#undo')
        } else {
          if (one('#level')) input([0, 15, 74, 40, 92, 61][i])
          if (i === 1) click('.strip button:nth-child(2)')
          if (i === 2) {
            if (one('#all')) click('.strip button:nth-child(3)')
            if (one('#target')) {
              one('#target').value = '4'
              click('#move')
            }
            click('#dir')
          }
          if (i === 3) click('#action')
          if (i === 4 && one('#accept'))
            click(subject === 4 ? '.strip [aria-pressed=true]' : subject === 3 ? '#action' : '#accept')
          if (i === 5) click('#undo')
        }
        if (!sweep) {
          for (const animation of document.getAnimations()) {
            const timing = animation.effect.getTiming()
            if (timing.iterations === Infinity) continue
            if (i === 2 && one('#quiet') && animation.effect.target === one('.strip')) {
              animation.pause()
              animation.currentTime = timing.duration * 0.3
            }
          }
          await Promise.all([...document.images].filter((img) => img.src).map((img) => img.decode()))
        }
      },
      { i, series, id, subject, hold, sweep, pilot },
    )
    if (sweep) slides.push(await shot())
    else slides.push(...(await actionFrames(page, shot, slots)))
  }
  if (!slides.some((frame) => !first.equals(frame)) || !slides.some((frame) => !slides[0].equals(frame)))
    throw Error('Unchanged variation ' + id)
  return slides
}
