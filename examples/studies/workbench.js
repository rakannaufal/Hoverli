import { t, el, stage, controls, $, div, reduced, scene, path, dot } from './ui.js'
export { t, stage, controls, $, div, el }
let render, escapeAction, nextFocus
export function focus(key) {
  nextFocus = key
}
export function onEscape(fn) {
  escapeAction = fn
}
export function redraw() {
  const previous = document.activeElement.id
  const before = stage.textContent
  stage.replaceChildren()
  controls.replaceChildren()
  $('output').textContent = ''
  escapeAction = null
  $('#restart').removeAttribute('data-sample')
  render()
  if (before && before !== stage.textContent && !reduced.matches) {
    for (const effect of stage.getAnimations()) effect.cancel()
    stage.animate(
      [
        { opacity: 0.72, transform: 'translateY(3px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 180, easing: 'cubic-bezier(.2,.78,.2,1)' },
    )
  }
  const target =
    $('.next:enabled') ||
    $('.primary:enabled') ||
    $('main button:enabled:not(#restart)') ||
    $('#restart')
  target.dataset.sample = ''
  if (previous || nextFocus) {
    const retained = document.getElementById(nextFocus || previous)
    const dest = retained && !retained.disabled ? retained : target
    dest.focus({ preventScroll: true })
    if (dest.matches(':focus-visible')) dest.scrollIntoView({ block: 'nearest' })
  }
  nextFocus = null
}
export function lesson(setup) {
  function start() {
    render = setup()
    redraw()
  }
  $('#restart').onclick = start
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.defaultPrevented && escapeAction) {
      e.preventDefault()
      escapeAction()
      redraw()
    }
  })
  start()
}
export function label(copy, p = stage, cls = 'muted') {
  const node = el('div', p, cls)
  node.textContent = t(copy)
  return node
}
export function result(copy) {
  $('output').textContent = t(copy)
}
export function group(cls = 'strip', p = stage) {
  return div(cls, p)
}
export function action(key, copy, fn, p = stage, cls = '') {
  const b = el('button', p, cls, copy)
  b.type = 'button'
  b.id = key
  b.onclick = () => {
    fn()
    redraw()
  }
  return b
}
export const primary = (key, copy, fn, p = controls) => action(key, copy, fn, p, 'primary')
export function option(key, copy, on, fn, p, cls = '') {
  const b = action(key, copy, fn, p, cls)
  b.setAttribute('aria-pressed', String(on))
  return b
}
export function edit(key, copy, value, fn, p = stage, type = 'text') {
  const wrap = el('label', p, 'stacked', copy)
  const e = el(type === 'textarea' ? 'textarea' : 'input', wrap)
  e.id = key
  if (type !== 'textarea') e.type = type
  else e.rows = 2
  e.maxLength = type === 'textarea' ? 160 : 48
  e.autocomplete = 'off'
  e.value = value
  e.oninput = () => fn(e.value)
  e.onkeydown = (ev) => {
    if (ev.key === 'Enter' && !ev.isComposing && type !== 'textarea' && !ev.defaultPrevented) {
      ev.preventDefault()
      $('.primary:enabled')?.click()
    }
  }
  return e
}
export function steps(n, total) {
  const bar = group('steps')
  bar.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < total; i++) el('i', bar, i < n ? 'done' : '')
}
export function art(p, style = 0, motion = false, small = false) {
  const a = div('artwork' + (small ? ' narrow' : ''), p)
  a.setAttribute('aria-hidden', 'true')
  const shapes = [
    path('M22 78H338', 'var(--line)', 3) + dot(70, 78, 6) + dot(290, 78, 6),
    '<circle cx="180" cy="78" r="62" stroke="var(--line)" stroke-width="2" fill="none"/>' +
      dot(180, 78, 46, 'var(--second)'),
    scene(),
    path('M8 118C76 118 58 40 126 40S184 118 242 118S293 40 352 40', 'var(--contour-sky)', 12) +
      dot(126, 40, 22) +
      dot(242, 118, 22),
  ]
  const type = style % 4
  const anim = motion && !reduced.matches ? (type === 0 ? 'moving' : 'moving pulse') : ''
  a.innerHTML =
    '<svg viewBox="0 0 360 156" xmlns="http://www.w3.org/2000/svg">' +
    shapes[type] +
    (type < 2
      ? '<g class="' +
        anim +
        '">' +
        dot(180, 78, type === 0 ? 27 : 30) +
        dot(173, 71, 7, 'white') +
        '</g>'
      : '') +
    '</svg>'
  return a
}
export function sample(key, copy, shape, fn, parent, selected = false, motion = false) {
  const b = option(key, copy, selected, fn, parent, 'swatch')
  b.prepend(art(b, shape, motion))
  return b
}
export function toggle(labels, selected, fn, parent = stage, prefix = 'pick') {
  const box = group('strip', parent)
  labels.forEach((copy, i) => {
    option(prefix + i, copy, selected === i, () => fn(i), box)
  })
  return box
}
export function invalid(key, copy) {
  const input = document.getElementById(key)
  input.setAttribute('aria-invalid', 'true')
  const msg = label(copy, input.parentElement, 'warn')
  msg.id = key + '-error'
  input.setAttribute('aria-describedby', msg.id)
}
