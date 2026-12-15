;(() => {
  const query = new URLSearchParams(location.hash.slice(1))
  const key = query.get('key')
  const host = query.get('host')
  if (!key || !host || parent === window) return
  const { port1: port, port2: peer } = new MessageChannel()
  let ready = false
  let failed = false
  let paused = false
  let played = false
  let effects = []
  function fail() {
    failed = true
    if (ready) port.postMessage('error')
  }
  window.addEventListener('error', fail, true)
  window.addEventListener('unhandledrejection', fail)
  window.addEventListener(
    'load',
    () => {
      ready = true
      parent.postMessage({ type: failed ? 'error' : 'ready', key }, host, [peer])
    },
    { once: true },
  )
  window.addEventListener('example:start', () => {
    played = true
    port.postMessage('playing')
  })
  window.addEventListener('example:end', () => port.postMessage('ended'))
  window.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      !event.defaultPrevented &&
      !document.querySelector('dialog[open],:popover-open')
    )
      port.postMessage('escape')
  })
  // Fragment links must not add a hidden history step to the surrounding gallery.
  window.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    )
      return
    const link = event.target.closest?.('a[href^="#"]')
    if (!link) return
    event.preventDefault()
    location.replace(link.href)
  })
  // Only cancel a mouse press captured by this document. Never synthesize a click.
  let mouse
  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    const id = event.pointerId
    const owner = event.composedPath().find((node) => node.hasPointerCapture?.(id))
    mouse = owner && { id, owner }
  })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    window.addEventListener(
      type,
      (event) => {
        if (event.pointerId === mouse?.id) mouse = undefined
      },
      true,
    )
  }
  function cancelMouse() {
    if (!mouse) return
    const { id, owner } = mouse
    mouse = undefined
    if (!owner.isConnected || !owner.hasPointerCapture(id)) return
    owner.releasePointerCapture(id)
    owner.dispatchEvent(
      new PointerEvent('pointercancel', {
        pointerId: id,
        pointerType: 'mouse',
        isPrimary: true,
        bubbles: true,
      }),
    )
  }
  function suspend(next) {
    if (next === paused) return
    paused = next
    if (next) {
      effects = document.getAnimations().filter((anim) => anim.playState === 'running')
      for (const anim of effects) anim.pause()
      window.gsap?.globalTimeline.pause()
      window.anime?.engine?.pause()
    } else {
      for (const anim of effects) if (anim.playState === 'paused') anim.play()
      effects = []
      window.gsap?.globalTimeline.resume()
      window.anime?.engine?.resume()
    }
    dispatchEvent(new Event(paused ? 'example:suspend' : 'example:resume'))
  }
  port.onmessage = ({ data }) => {
    if (data === 'cancel-mouse') return cancelMouse()
    if (data === 'dispose') {
      dispatchEvent(new Event('pagehide'))
      port.close()
    } else if (
      data === 'play' &&
      !paused &&
      !played &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      played = true
      dispatchEvent(new Event('example:play'))
    } else if (data === 'pause' || data === 'resume') suspend(data === 'pause')
  }
})()
