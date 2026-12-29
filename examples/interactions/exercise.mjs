// Drive the same controls users see, in the isolated frame.
export function exercise({ engine, i }) {
  const one = (s) => document.querySelector(s)
  const input = one('input')
  const click = (s = 'button', n = 0) => document.querySelectorAll(s)[n].click()
  const fill = (value, el = input) => {
    el.value = String(value)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }
  const triggers = (times, cb) => {
    if (times.includes(i)) cb(times.indexOf(i))
  }
  const samples = () => triggers([10, 50], (x) => click('button', 1 - x))
  if (engine.startsWith('study-')) {
    const controls = document.querySelectorAll('[data-sample]')
    if (!controls.length) throw Error('Missing recording action for ' + engine)
    const first = controls[0]
    if (engine === 'study-T27') {
      // The timeline reaches the decision after one second. Wait for it before choosing.
      if (i === 6) first.click()
      if (i === 54) {
        if (controls[1].disabled) throw Error('Timeline never reached its pause')
        controls[1].click()
      }
    } else if (first.type === 'range') {
      const start = Number(first.min)
      const span = Number(first.max) - start
      if (i >= 6 && i <= 76)
        fill(start + span * (0.5 - 0.46 * Math.cos((i - 6) * Math.PI / 35)), first)
    } else triggers([8, 30, 53, 73], (j) => controls[j % controls.length].click())
    return
  }
  switch (engine) {
    case 'avatars':
      triggers([12, 61], () => click())
      break
    case 'slideconfirm':
      if (i >= 8 && i <= 44) fill(50 - 50 * Math.cos(((i - 8) / 36) * Math.PI))
      if (i === 44) input.dispatchEvent(new Event('change'))
      if (i === 74) click()
      break
    case 'strength':
    case 'timefield':
      triggers([7, 32, 60], () => click())
      break
    case 'amount':
      triggers([7, 26, 48, 68], (j) => click('button', [0, 1, 2, 1][j]))
      break
    case 'smartdate':
    case 'phone':
    case 'qr':
      samples()
      break
    case 'cascade':
      triggers([8, 25, 44, 63], (j) => {
        const sel = document.querySelectorAll('select')[j % 2]
        sel.selectedIndex = j < 2 ? 1 : 2
        sel.dispatchEvent(new Event('change'))
      })
      break
    case 'dragvalue':
      fill(60 + Math.round(36 * Math.sin((2 * Math.PI * i) / 90)))
      break
    case 'edit':
      if (i === 9) click('#title')
      if (i >= 16 && i <= 43 && i % 3 === 1) fill('Ubud 2027'.slice(0, 1 + (i - 16) / 3))
      if (i === 56) click('.primary')
      break
    case 'richtext':
      triggers([9, 27, 45, 68], (n) => click('button', n % 3))
      break
    case 'sign':
      if (i === 7) click()
      if (i === 76) click('button', 1)
      break
    case 'transfer':
      if (i === 6) click('#list0 button', 1)
      if (i === 24) click('.move')
      if (i === 46) click('#list1 button', 1)
      if (i === 63) click('.move', 1)
      break
    case 'wizard':
      if (i === 6) click('#options button', 1)
      if (i === 32) click('#options button', 0)
      triggers([20, 45, 65, 83], () => click('.primary'))
      break
    case 'keypad':
      triggers([8, 22, 36, 50, 79], (j) => click('button', [1, 3, 5, 7, 9][j]))
      break
    case 'discard':
      if (i === 7) fill(one('textarea').value + ' 11.00', one('textarea'))
      if (i === 21) click('#close')
      if (i === 50) click('#discard')
      if (i === 72) click('#open')
      break
    case 'tour':
      triggers([7, 32, 60], () => click('.primary'))
      break
    case 'swipe':
      if (i === 8) click('#item')
      if (i === 36) click('#archive')
      if (i === 65) click('#undo')
      break
    case 'keypress':
      triggers([6, 17, 28, 39, 50, 61, 72, 83], (j) => {
        one('button').dispatchEvent(
          new KeyboardEvent(j % 2 ? 'keyup' : 'keydown', {
            key: 'asds'[Math.floor(j / 2)],
            bubbles: true,
          }),
        )
      })
      break
    case 'org':
      triggers([8, 28, 48, 65], (j) => click('button', j % 2))
      break
    case 'approval':
      triggers([7, 25, 43, 62, 83], (j) => click(j === 0 ? '#revise' : '.primary'))
      break
    case 'pos':
      triggers([9, 25, 44, 62, 82], (j) => {
        if (j < 3) click('#menu button', [1, 2, 1][j])
        else click('.primary')
      })
      break
    case 'divider':
      triggers([8, 50], () => click())
      break
    case 'settings':
      triggers([7, 27, 51, 72], (j) => click('button', [2, 0, 0, 2][j]))
      break
    default:
      throw new Error(engine)
  }
}
