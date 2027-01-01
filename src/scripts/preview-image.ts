import { resolveRevisions } from '../lib/search-index.mjs'
import type { Row, Locale } from '../lib/shared'

const loading = new WeakMap<HTMLImageElement, Promise<void>>()
export function pendingPreview(image: HTMLImageElement) {
  return loading.get(image)
}

// The first page is server-rendered. Later cards are inserted and reused by search.
export function watchCardImages(list: HTMLElement) {
  function failed(image: HTMLImageElement) {
    if (image.src.endsWith('/card.webp')) {
      image.src = new URL('poster.webp', image.src).href
    } else if (image.src.endsWith('/poster.webp')) {
      image.dataset.unavailable = 'true'
    }
  }
  list.addEventListener('error', ({ target }) => {
    if (target instanceof HTMLImageElement && target.matches('.card-media img')) failed(target)
  }, true)
  for (const image of list.querySelectorAll<HTMLImageElement>('.card-media img[src]'))
    if (image.complete && !image.naturalWidth) failed(image)
  window.addEventListener('online', () => {
    for (const image of list.querySelectorAll<HTMLImageElement>('img[data-unavailable]')) {
      if (image.src) {
        delete image.dataset.unavailable
        image.src = new URL('card.webp', image.src).href
      } else retries.get(image)?.()
    }
  })
}

const retries = new WeakMap<HTMLImageElement, () => void>()

export function setPreviewImage(
  image: HTMLImageElement,
  row: Row,
  lang: Locale,
  index = 0,
  full = false,
) {
  const revisions = row.copy[lang].revisions
  const apply = () => {
    const revision = revisions[index]
    if (!revision) throw Error('Missing preview revision')
    const base = '/library/' + lang + '/' + row.id + '/' + revision
    if (image.sizes) image.srcset = base + '/card.webp 360w, ' + base + '/poster.webp 900w'
    image.src = base + (full ? '/poster.webp' : '/card.webp')
  }
  if (revisions[index]) return apply()
  const load = () => {
    image.removeAttribute('data-unavailable')
    const request = resolveRevisions(revisions)
      .then(apply)
      .catch(() => {
        // The link and text stay usable offline. Retry on renewed intent.
        image.dataset.unavailable = 'true'
        const card = image.closest('a')
        const retry = () => {
          card?.removeEventListener('pointerenter', retry)
          card?.removeEventListener('focus', retry)
          retries.delete(image)
          load()
        }
        retries.set(image, retry)
        card?.addEventListener('pointerenter', retry)
        card?.addEventListener('focus', retry)
      })
      .finally(() => loading.delete(image))
    loading.set(image, request)
  }
  load()
}
