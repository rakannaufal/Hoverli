export function animateAbout() {
  const lake = document.querySelector<HTMLElement>('.about .lake')
  const slider = lake?.querySelector('input')
  const hint = document.getElementById('lake-hint')
  if (lake && slider && hint) {
    const sync = () => lake.style.setProperty('--about-color', slider.value + '%')
    const stopReveal = () => {
      lake.dataset.used = ''
    }
    slider.addEventListener('focus', stopReveal)
    slider.addEventListener('pointerdown', stopReveal)
    slider.addEventListener('input', () => {
      stopReveal()
      sync()
    })
    slider.hidden = hint.hidden = false
    sync()
    window.addEventListener('pageshow', sync)
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const stats = document.querySelector('.about .stats')
  if (!stats || motion.matches || !('IntersectionObserver' in window)) return

  const format = new Intl.NumberFormat(document.documentElement.lang)
  const counters = Array.from(stats.querySelectorAll<HTMLElement>('[data-total]'), (element) => ({
    element,
    total: Number(element.dataset.total),
  }))
  let frame = 0
  let start = 0

  function onVisibility() {
    if (document.hidden) finish()
  }

  function finish() {
    cancelAnimationFrame(frame)
    if (stats) observer.unobserve(stats)
    document.removeEventListener('visibilitychange', onVisibility)
    for (const { element } of counters) element.textContent = ''
  }

  function count(now: number) {
    const progress = Math.min(1, Math.max(0, now - start) / 1400)
    if (progress === 1 || motion.matches || document.hidden) return finish()
    const eased = 1 - (1 - progress) ** 3
    for (const { element, total } of counters) {
      const text = format.format(Math.round(total * eased))
      if (element.textContent !== text) element.textContent = text
    }
    frame = requestAnimationFrame(count)
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === stats && frame) {
          if (!entry.isIntersecting) finish()
          continue
        }
        if (entry.intersectionRatio < 0.35) continue
        if (entry.target === stats) {
          start = performance.now()
          document.addEventListener('visibilitychange', onVisibility)
          count(start)
        } else {
          entry.target.setAttribute('data-seen', '')
          observer.unobserve(entry.target)
        }
      }
    },
    { threshold: [0, 0.35] },
  )

  observer.observe(stats)
  if (lake) observer.observe(lake)
  motion.addEventListener(
    'change',
    () => {
      observer.disconnect()
      finish()
    },
    { once: true },
  )
}
