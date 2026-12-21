import { resolveRevisions } from '../lib/search-index.mjs'
import type { Row, Locale } from '../lib/shared'

const loading = new WeakMap<HTMLImageElement, Promise<void>>()
export function pendingPreview(image: HTMLImageElement) {
  return loading.get(image)
}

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
          load()
        }
        card?.addEventListener('pointerenter', retry)
        card?.addEventListener('focus', retry)
      })
      .finally(() => loading.delete(image))
    loading.set(image, request)
  }
  load()
}
