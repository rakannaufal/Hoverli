const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const ease = 'cubic-bezier(0.18, 0.8, 0.22, 1)'
const running = new WeakMap<Element, Animation>()

function play(target: Element, from: Keyframe, duration: number) {
  if (reduceMotion.matches || !target.animate) return
  running.get(target)?.cancel()
  const animation = target.animate([from, {}], { duration, easing: ease })
  running.set(target, animation)
  animation.onfinish = () => running.delete(target)
}

export function revealResults(list: HTMLElement, direction = 0) {
  const translate = direction ? `${direction * 16}px 0` : '0 8px'
  play(list, { translate }, 245)
}

// Only animate intentional toggles. Fragment navigation and focus jumps need the final layout.
const folds = new Map<HTMLDetailsElement, () => void>()
function togglePanel(event: MouseEvent, details: HTMLDetailsElement) {
  event.preventDefault()
  const from = details.getBoundingClientRect().height
  folds.get(details)?.()
  details.open = !details.open
  animatePanel(details, from)
}

function animatePanel(details: HTMLDetailsElement, from: number) {
  const to = details.getBoundingClientRect().height
  if (Math.abs(from - to) < 1) return
  const opening = details.open
  details.dataset.folding = ''
  // Keep departing links and fields out of the tab order while they are still painted.
  const retiring = opening
    ? []
    : [...details.querySelectorAll<HTMLElement>(':scope > :not(summary, [inert])')]
  for (const element of retiring) element.inert = true
  const motion = details.animate([{ height: `${from}px` }, { height: `${to}px` }], {
    duration: opening ? 275 : 210,
    easing: ease,
  })
  // A form may finish loading during expansion. A shortcut may also close the panel early.
  const changes = new MutationObserver(() => {
    const height = details.getBoundingClientRect().height
    clear()
    if (opening && details.open && !details.hidden) animatePanel(details, height)
  })
  changes.observe(details, {
    attributeFilter: opening ? ['open', 'hidden'] : ['open'],
    subtree: opening,
  })
  const clear = () => {
    changes.disconnect()
    motion.onfinish = motion.oncancel = null
    motion.cancel()
    for (const element of retiring) element.inert = false
    folds.delete(details)
    delete details.dataset.folding
  }
  folds.set(details, clear)
  motion.onfinish = motion.oncancel = clear
}

function finishFolds() {
  for (const clear of folds.values()) clear()
}
reduceMotion.addEventListener('change', finishFolds)
window.addEventListener('resize', finishFolds)

const nav = document.querySelector('.main-nav')
function moveMarker(previous?: Element) {
  if (reduceMotion.matches || !previous) return
  const marker = nav?.querySelector('[aria-current] .nav-marker')
  if (!marker || previous.contains(marker)) return
  const start = previous.getBoundingClientRect()
  const end = marker.getBoundingClientRect()
  if (!start.width || !end.width) return
  const offset = start.left - end.left + (start.width - end.width) / 2
  play(marker, { transform: `translateX(${offset}px) scaleX(${start.width / end.width})` }, 270)
}

// Move only the indicator. Page snapshots can absorb clicks during a fast second navigation.
if (document.referrer && nav && !reduceMotion.matches) {
  const previous = new URL(document.referrer)
  if (previous.origin === location.origin && previous.pathname !== location.pathname) {
    moveMarker(
      Array.from(nav.querySelectorAll('a')).find((a) => a.pathname === previous.pathname && !a.hash),
    )
  }
}

document.addEventListener('click', (event) => {
  if (reduceMotion.matches || !(event.target instanceof Element) || event.button !== 0) return
  const control = event.target.closest('a[href], button:enabled, summary')
  if (!control || control.matches('.skip, .mast > .brand, [aria-disabled=true]')) return

  const details = control.parentElement
  if (
    !event.defaultPrevented &&
    control.matches('summary') &&
    details instanceof HTMLDetailsElement &&
    !details.classList.contains('dropdown') &&
    typeof details.animate === 'function' &&
    CSS.supports('selector(details::details-content)')
  )
    togglePanel(event, details)

  const icons = control.querySelectorAll(':scope > [data-icon], :scope > img:only-child')
  for (const icon of icons) play(icon, { scale: 0.75 }, 210)
  if (!icons.length && !control.matches('[role="switch"]'))
    play(control, { boxShadow: 'inset 0 0 0 2px rgb(9 95 146 / 32%)' }, 210)

  if (!event.defaultPrevented && control.matches('a[href^="#"]')) {
    finishFolds()
    const root = document.documentElement
    // A second keyboard jump can interrupt a long scroll and leave focus offscreen.
    if (event.detail === 0 && control.closest('.reference aside, .support')) {
      root.classList.remove('follow-anchor')
      return
    }
    root.classList.add('follow-anchor')
    requestAnimationFrame(() => root.classList.remove('follow-anchor'))
  }
})
