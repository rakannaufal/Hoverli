import { deviceFit, type deviceGuides, type DeviceSource } from '../lib/demo-devices'
import { el, lang, node, t } from './dom'

const advice: ReturnType<typeof deviceGuides> = JSON.parse(el('#device-advice').textContent || '')
export const recommendationFor = (item: DeviceSource) => deviceFit(item, t, advice)

// The gallery already includes these symbols for its filters and cards.
export function galleryIcon(name: string, size = 20) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const use = document.createElementNS(ns, 'use')
  svg.setAttribute('class', 'topic-icon')
  svg.setAttribute('aria-hidden', 'true')
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.dataset.icon = name
  use.setAttribute('href', '#topic-' + name)
  svg.append(use)
  return svg
}

export function deviceMark(item: DeviceSource) {
  const { platform, title, icons } = recommendationFor(item)
  const mark = node('span', '', 'device-mark')
  mark.dataset.platform = platform
  mark.lang = lang
  mark.title = title
  mark.setAttribute('role', 'img')
  mark.setAttribute('aria-label', title)
  mark.append(...icons.map((icon) => galleryIcon(icon, 17)))
  return mark
}
