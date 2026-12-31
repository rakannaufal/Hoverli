export const id = document.documentElement.lang === 'id'
export const t = (s) => (typeof s === 'string' && s.includes('|') ? s.split('|')[id ? 0 : 1] : String(s))
export const stage = document.querySelector('#stage'),
  controls = document.querySelector('#controls')
export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const $ = (s) => document.querySelector(s)
export function el(tag, parent = stage, cls = '', label = '') {
  const e = document.createElement(tag)
  e.className = cls
  e.textContent = t(label)
  parent.append(e)
  return e
}
export const div = (c = '', p = stage, s = '') => el('div', p, c, s)
export const row = (p = stage) => div('flex', p)
export const grid = (n, p = stage) => {
  const e = div('grid', p)
  e.style.gridTemplateColumns = 'repeat(' + n + ',minmax(0,1fr))'
  return e
}
export function line(p, name, value, active = false) {
  const e = div('entry' + (active ? ' mark' : ''), p)
  el('span', e, '', name)
  el('b', e, '', value)
  return e
}
export function out(s) {
  const o = $('output'),
    v = t(s)
  if (o.textContent !== v) {
    o.textContent = v
    if (!reduced.matches)
      o.animate(
        [
          { opacity: 0.55, transform: 'translateY(3px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 160 },
      )
  }
}
export function btn(label, fn, p = controls) {
  const e = el('button', p, '', label)
  e.onclick = (ev) => fn(e, ev)
  return e
}
export function demo(e) {
  e.dataset.sample = ''
  if (e.tagName === 'BUTTON') e.classList.add('primary')
  return e
}
export function field(label, value, fn, p = stage, type = 'text') {
  const e = el('input', p)
  e.type = type
  e.value = value
  e.setAttribute('aria-label', t(label))
  e.oninput = () => fn(e.value, e)
  return e
}
export function range(label, max, v, fn, min = 0, p = controls, step = 1) {
  const l = el('label', p, '', label),
    e = field(label, v, (x) => fn(+x), l, 'range')
  e.min = min
  e.max = max
  e.step = step
  e.value = v
  return e
}
export function change(e, v) {
  e.value = v
  e.dispatchEvent(new Event('input', { bubbles: true }))
}
export function tabs(labels, fn, p = stage, init = 0) {
  const bar = row(p)
  const select = (i) => {
    Array.from(bar.children).forEach((e, j) => {
      e.setAttribute('aria-pressed', String(i === j))
    })
    fn(i)
  }
  labels.forEach((l, i) => {
    btn(l, () => select(i), bar).setAttribute('aria-pressed', String(i === init))
  })
  return bar
}
export const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, n))
export const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
export function scroll(p = stage) {
  const s = div('scroll', p)
  s.tabIndex = 0
  return s
}
export function bar(p = stage) {
  return el('i', div('track', p))
}
export function width(e, n) {
  e.style.width = clamp(n) + '%'
}
export function draw(markup, p = stage, h = 156) {
  p.innerHTML = `<svg class="scene" viewBox="0 0 360 ${h}" aria-hidden="true">${markup}</svg>`
}
export const path = (d, stroke = 'var(--action)', w = 3, fill = 'none') =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="${fill}"/>`
export const dot = (x, y, r = 6, c = 'var(--action)') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
export const text = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle">${s}</text>`
export function point(e, ev) {
  const r = e.getBoundingClientRect()
  return [
    clamp(((ev.clientX - r.left) * 360) / r.width, 0, 360),
    clamp(((ev.clientY - r.top) * 156) / r.height, 0, 156),
  ]
}
export function drag(e, fn, done = () => {}, cancel = () => {}) {
  e.style.touchAction = 'none'
  e.style.cursor = 'grab'
  e.onpointerdown = (ev) => {
    if (!ev.isPrimary || ev.button !== 0) return
    e.setPointerCapture(ev.pointerId)
    fn(...point(e, ev), true, ev)
  }
  e.onpointermove = (ev) => {
    if (e.hasPointerCapture(ev.pointerId)) fn(...point(e, ev), false, ev)
  }
  e.onpointerup = (ev) => {
    if (e.hasPointerCapture(ev.pointerId)) done(...point(e, ev), ev)
  }
  e.onpointercancel = cancel
}
export function animate(duration, fn, end = () => {}) {
  let frame
  const begin = performance.now()
  function tick(time) {
    const x = reduced.matches ? 1 : clamp((time - begin) / duration, 0, 1)
    fn(x)
    if (x < 1) frame = requestAnimationFrame(tick)
    else end()
  }
  frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}
// Keep the focus target stable when a scene replaces its SVG.
export function aim(label, pick, initial = [180, 78], surface = stage) {
  let [x, y] = initial
  surface.tabIndex = 0
  surface.setAttribute('role', 'button')
  surface.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowUp ArrowDown Enter Space')
  function update() {
    surface.setAttribute('aria-label', t(label) + ' · ' + x + ', ' + y)
    surface.querySelector('[data-reticle]')?.remove()
    if (!surface.matches(':focus-visible')) return
    const svg = surface.querySelector('svg')
    if (svg) {
      const ring = document.createElementNS(svg.namespaceURI, 'g')
      ring.dataset.reticle = ''
      ring.innerHTML = dot(x, y, 9, 'white') + dot(x, y, 7) + dot(x, y, 3, 'white')
      svg.append(ring)
    }
  }
  surface.onfocus = update
  surface.onblur = () => surface.querySelector('[data-reticle]')?.remove()
  surface.onkeydown = (e) => {
    if (e.defaultPrevented) return
    const step = e.shiftKey ? 1 : 12
    if (e.key === 'ArrowLeft') x = Math.max(0, x - step)
    else if (e.key === 'ArrowRight') x = Math.min(360, x + step)
    else if (e.key === 'ArrowUp') y = Math.max(0, y - step)
    else if (e.key === 'ArrowDown') y = Math.min(156, y + step)
    else if (e.key === 'Enter' || e.key === ' ') {
      if (!e.repeat) pick(x, y)
    } else return
    e.preventDefault()
    update()
  }
  surface.onclick = (e) => {
    if (e.detail === 0) {
      pick(x, y)
      update()
    }
  }
  update()
}

// A stroke can also be built with individual taps or keyboard points.
export function trace(label, pick, stroke, cancel, initial) {
  aim(label, pick, initial)
  let origin, moving
  drag(
    stage,
    (x, y, first, e) => {
      if (first) {
        origin = [x, y]
        moving = false
        return
      }
      if (!moving) {
        if (Math.hypot(x - origin[0], y - origin[1]) < 5) return
        moving = true
        stroke(...origin, true, false)
      }
      stroke(x, y, false, false, e)
    },
    (x, y, e) => {
      if (moving) stroke(x, y, false, true, e)
      else pick(x, y)
    },
    cancel,
  )
}

export function region(show, commit, reset) {
  let start
  function clear() {
    start = null
    reset()
  }
  function mark(x, y, first, last) {
    if (first) start = [x, y]
    if (!start) return
    const [a, b] = start
    const w = Math.abs(x - a),
      h = Math.abs(y - b)
    if (last && w >= 8 && h >= 8) {
      start = null
      commit(Math.min(a, x), Math.min(b, y), w, h)
      return
    }
    show(path('M' + start + 'H' + x + 'V' + y + 'H' + a + 'Z', 'white', 3, '#095f9233') + dot(a, b))
    out(
      last
        ? 'Pilih sudut yang lebih jauh|Pick a farther corner'
        : 'Pilih sudut kedua|Pick the second corner',
    )
  }
  trace(
    'Panah lalu Enter untuk tiap sudut|Arrows then Enter for each corner',
    (x, y) => mark(x, y, !start, !!start),
    mark,
    clear,
    [108, 42],
  )
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !start) return
    e.preventDefault()
    clear()
  })
  return clear
}
export function scene(x = 0) {
  return `<rect width="360" height="156" fill="#e2f0fb"/>${dot(258, 45, 24, 'white')}${path('M0 107L68 41L93 64L157 20L244 102L298 56L360 91V160H0Z', 'none', 0, '#a9d7fc')}${path('M0 124L89 83L160 123L252 75L360 113V160H0Z', 'none', 0, '#167de8')}${path('M0 142Q90 104 164 141T360 115V160H0Z', 'none', 0, 'var(--action)')}<g transform="translate(${x} 0)">${path('M25 44q6 -8 12 0q6 -8 12 0', 'var(--action)', 2)}</g>`
}
