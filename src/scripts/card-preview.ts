import { cardViewport } from '../../examples/engines.mjs'
import { pendingPreview } from './preview-image'

// A card owns the only video until intent changes. The interactive player lives in the dialog.
export function cardPreview(list: HTMLElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } })
    .connection
  let current: HTMLElement | undefined
  let timer = 0
  let video: HTMLVideoElement | undefined
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.target === current && !entry.isIntersecting)) stop()
  })
  function stop() {
    window.clearTimeout(timer)
    observer.disconnect()
    current = undefined
    if (!video) return
    video.onplaying = video.onerror = video.onended = null
    video.pause()
    video.removeAttribute('src')
    video.load()
    video.remove()
    video = undefined
  }
  function start(card: HTMLElement) {
    if (current === card) return
    stop()
    if (
      import.meta.env.PUBLIC_AUTO_PLAY === '0' ||
      reduced.matches ||
      connection?.saveData ||
      document.hidden ||
      document.querySelector('dialog[open]')
    )
      return
    const media = card.querySelector<HTMLElement>('.card-media')
    const image = media?.querySelector('img')
    if (!media || !image) return
    current = card
    observer.observe(card)
    timer = window.setTimeout(async () => {
      await pendingPreview(image)
      if (current !== card) return
      if (!/\/(?:card|poster)\.webp$/.test(image.src)) return stop()
      if (!card.isConnected || current !== card) return stop()
      const clip = document.createElement('video')
      const crop = card.matches('.result')
        ? cardViewport(media.dataset.engine, card.dataset.id)
        : undefined
      if (crop) {
        clip.style.transformOrigin = '50% ' + (100 * crop.top) / (480 - crop.height) + '%'
        clip.style.transform = 'scale(' + 900 / crop.width + ')'
      }
      video = clip
      clip.muted = true
      clip.playsInline = true
      clip.loop = card.matches('.result')
      clip.onended = stop
      clip.setAttribute('aria-hidden', 'true')
      clip.disablePictureInPicture = true
      clip.onplaying = () => {
        if (clip === video && current === card) clip.classList.add('playing')
      }
      clip.onerror = () => {
        if (clip === video) stop()
      }
      clip.src = new URL('preview.mp4', image.src).href
      media.append(clip)
      void clip.play().catch(() => {
        if (video === clip) stop()
      })
    }, 125)
  }
  list.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return
    const card = (event.target as Element).closest<HTMLElement>('a.result, a.pick')
    if (card) start(card)
  })
  list.addEventListener('focusin', (event) => {
    const card = (event.target as Element).closest<HTMLElement>('a.result, a.pick')
    if (card?.matches(':focus-visible')) start(card)
  })
  for (const type of ['pointerout', 'focusout'] as const) {
    list.addEventListener(type, (event) => {
      if (current && !current.contains(event.relatedTarget as Node | null)) stop()
    })
  }
  list.addEventListener('pointercancel', stop)
  document.addEventListener('visibilitychange', stop)
  window.addEventListener('pagehide', stop)
  reduced.addEventListener('change', stop)
  // Connection changes include routine bandwidth and latency estimates.
  connection?.addEventListener('change', () => {
    if (connection.saveData) stop()
  })
  return stop
}
