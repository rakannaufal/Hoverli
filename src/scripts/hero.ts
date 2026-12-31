const scene = document.querySelector<HTMLElement>('.canopy')
const mast = document.querySelector('.mast')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } })
  .connection

const strip = document.querySelector<HTMLElement>('.technologies')
const track = strip?.querySelector<HTMLElement>('.technology-track')
const list = track?.querySelector('ul')
if (strip && track && list) {
  let visible = false
  let manual = false
  let paused = false
  // Only the moving version needs a second, screen-reader-hidden copy.
  const update = () => {
    const auto = !manual && !paused && !reduce.matches && !connection?.saveData
    if (auto && !strip.hasAttribute('data-auto')) {
      const offset = strip.scrollLeft
      strip.scrollLeft = 0
      const copy = list.cloneNode(true) as HTMLUListElement
      copy.setAttribute('aria-hidden', 'true')
      track.append(copy)
      strip.setAttribute('data-auto', '')
      const loop = track.getAnimations()[0]
      if (offset && loop?.effect)
        loop.currentTime =
          (offset / list.getBoundingClientRect().width) * Number(loop.effect.getTiming().duration)
    } else if (!auto && strip.hasAttribute('data-auto')) {
      // Hand the current visual position to native touch and keyboard scrolling.
      const offset = strip.getBoundingClientRect().left - list.getBoundingClientRect().left
      strip.removeAttribute('data-auto')
      list.nextElementSibling?.remove()
      strip.scrollLeft = offset
    }
    strip.toggleAttribute('data-running', auto && visible && !document.hidden)
  }
  const browse = () => {
    manual = true
    update()
  }
  strip.addEventListener('focus', browse)
  strip.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') strip.focus({ preventScroll: true })
  })
  strip.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') browse()
    if (event.key !== ' ' || event.repeat) return
    event.preventDefault()
    paused = !paused
    manual = false
    update()
  })
  strip.addEventListener('blur', () => {
    manual = false
    update()
  })
  new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    update()
  }).observe(strip)
  connection?.addEventListener('change', update)
  reduce.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
}

if (scene && mast) {
  const observer = new IntersectionObserver(([entry]) =>
    mast.classList.toggle('scrolled', !!entry && !entry.isIntersecting),
  )
  observer.observe(scene)
}

if (scene && !document.hidden && !reduce.matches && !connection?.saveData) {
  const controller = new AbortController()
  const { signal } = controller
  const observer = new IntersectionObserver(([entry]) => {
    if (!signal.aborted && entry?.isIntersecting) scene.setAttribute('data-running', '')
    else finish()
  })
  function finish() {
    scene?.removeAttribute('data-running')
    observer.disconnect()
    controller.abort()
  }
  scene.querySelector('.weave')?.addEventListener('animationend', finish, { signal })
  reduce.addEventListener('change', finish, { signal })
  connection?.addEventListener(
    'change',
    () => {
      if (connection.saveData) finish()
    },
    { signal },
  )
  document.addEventListener('visibilitychange', finish, { signal })
  observer.observe(scene)
}

const stroke = scene?.querySelector<SVGPathElement>('.pen path')
const artwork = scene?.querySelector<HTMLElement>('.artwork')
if (scene && stroke && artwork) {
  const fine = matchMedia('(any-hover: hover) and (any-pointer: fine) and (forced-colors: none)')
  let bounds: DOMRect | undefined
  let x = 0,
    y = 0,
    bendX = 0,
    bendY = 0,
    tailX = 0,
    tailY = 0
  let frame = 0,
    last = 0,
    moved = false

  const reset = () => {
    if (!bounds) return
    cancelAnimationFrame(frame)
    frame = 0
    bounds = undefined
    stroke.removeAttribute('d')
    artwork.style.removeProperty('--dx')
    artwork.style.removeProperty('--dy')
  }

  // The two followers converge at different rates, leaving a short Bézier curve behind the pointer.
  const draw = (time: number) => {
    if (!bounds) return
    const dt = Math.min(48, Math.max(1, time - last))
    last = time
    const bend = 1 - Math.exp(-dt / 34)
    const tail = 1 - Math.exp(-dt / 72)
    bendX += (x - bendX) * bend
    bendY += (y - bendY) * bend
    tailX += (bendX - tailX) * tail
    tailY += (bendY - tailY) * tail
    if (moved) {
      artwork.style.setProperty('--dx', (x / bounds.width - 0.5) * 16 + 'px')
      artwork.style.setProperty('--dy', (y / bounds.height - 0.5) * 12 + 'px')
      moved = false
    }
    const length = Math.hypot(x - tailX, y - tailY)
    if (length < 1 && Math.hypot(x - bendX, y - bendY) < 1) {
      frame = 0
      stroke.removeAttribute('d')
      return
    }
    stroke.setAttribute('d', `M${tailX} ${tailY}Q${bendX} ${bendY} ${x} ${y}`)
    stroke.style.opacity = String(Math.min(0.85, length / 22))
    frame = requestAnimationFrame(draw)
  }
  scene.addEventListener('pointermove', (event) => {
    if (
      event.pointerType !== 'mouse' ||
      !fine.matches ||
      reduce.matches ||
      connection?.saveData ||
      document.hidden
    )
      return reset()
    if (!bounds) {
      bounds = scene.getBoundingClientRect()
      bendX = tailX = event.clientX - bounds.left
      bendY = tailY = event.clientY - bounds.top
    }
    x = event.clientX - bounds.left
    y = event.clientY - bounds.top
    const distance = Math.hypot(x - tailX, y - tailY)
    if (distance > 160) {
      const scale = 160 / distance
      tailX = x + (tailX - x) * scale
      tailY = y + (tailY - y) * scale
      bendX = x + (bendX - x) * scale
      bendY = y + (bendY - y) * scale
    }
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }
    moved = true
  })
  scene.addEventListener('pointerleave', reset)
  scene.addEventListener('pointercancel', reset)
  window.addEventListener('scroll', reset, { passive: true })
  window.addEventListener('resize', reset)
  window.addEventListener('blur', reset)
  window.addEventListener('pagehide', reset)
  document.addEventListener('visibilitychange', reset)
  document.addEventListener('keydown', reset)
  fine.addEventListener('change', reset)
  reduce.addEventListener('change', reset)
  connection?.addEventListener('change', reset)
}

const topics = document.querySelector('.topics')
const study = document.querySelector('.code-band')
if (topics) {
  const updatePlayback = () => {
    const still = document.hidden || reduce.matches || !!connection?.saveData
    topics.toggleAttribute('data-still', still)
    study?.toggleAttribute('data-scroll', !still)
    if (still) for (const row of topics.querySelectorAll('[data-peek]')) row.removeAttribute('data-peek')
  }
  updatePlayback()
  connection?.addEventListener('change', updatePlayback)
  reduce.addEventListener('change', updatePlayback)
  document.addEventListener('visibilitychange', updatePlayback)
  if (matchMedia('(hover: none)').matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio < 0.7) continue
          observer.unobserve(entry.target)
          if (!topics.hasAttribute('data-still')) entry.target.setAttribute('data-peek', '')
        }
      },
      { threshold: 0.7 },
    )
    for (const link of topics.querySelectorAll('a')) observer.observe(link)
  }
}
