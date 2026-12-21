import { compareControl } from './compare-control'
import { comparisons, distinction, patternId } from '../lib/recognition'
import { routes, type Row, type Reading } from '../lib/shared'
import { node, t, lang, plainClick } from './dom'
import '../styles/compare.css'
import { setPreviewImage } from './preview-image'

export type Candidate = Row | Reading
export type Inspect = (item: Candidate) => void
const u = routes(lang)
export const questions = comparisons(lang)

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

export function catalogOf(rows: Candidate[]) {
  const result = new Map<string, Candidate>()
  for (const item of rows) {
    const id = patternId(item)
    if (!result.has(id)) result.set(id, item)
  }
  return result
}
export function choices(
  catalog: Map<string, Candidate>,
  ids: string[],
  open: Inspect,
  keep?: Inspect,
  implementation?: (row: Row) => string | undefined,
) {
  const items = node('ul', '', 'compare-list')
  const visible = [...new Set(ids)].filter((id) => catalog.has(id)).slice(0, 3)
  for (const id of visible) {
    const item = catalog.get(id)
    if (!item) continue
    const entry = node('li')
    const link = node('a')
    link.dataset.candidate = item.id
    link.setAttribute('aria-haspopup', 'dialog')
    const name = node('strong', item.name)
    name.lang = 'en'
    const demo = 'copy' in item
    if (demo) {
      const engine = implementation?.(item)
      const index = engine ? item.engines.indexOf(engine) : 0
      const media = node('img')
      media.width = 450
      media.height = 240
      media.alt = ''
      if (keep) {
        media.sizes =
          '(max-width: 750px) 34vw, ' + (visible.length === 2 ? 'min(48vw, 580px)' : 'min(30vw, 380px)')
        const poster = node('span', '', 'card-media')
        poster.append(media)
        link.className = 'pick'
        link.append(poster)
      } else link.append(media)
      setPreviewImage(media, item, lang, index)
      link.href = u.detail(item.id, 'preview', engine)
    } else {
      link.href = u.term(item.id)
      if (id === 'G36' || id === 'N51') {
        const illustration = node('span', '', 'study-' + id)
        illustration.ariaHidden = 'true'
        illustration.append(node('i'), node('i'), node('i'), node('i'))
        link.append(illustration)
      } else if (keep) {
        const guide = node('span', id, 'guide-cover')
        guide.ariaHidden = 'true'
        guide.prepend(galleryIcon('pages', 32))
        link.append(guide)
      }
    }
    const copy = node('span', '', 'compare-copy')
    copy.append(
      name,
      node('span', distinction(id, lang) || (demo ? item.copy[lang].description : item.description)),
    )
    link.append(copy)
    const action = node(
      'small',
      demo ? t('Coba demo', 'Try demo') : t('Baca panduan teks', 'Read text guide'),
    )
    if (keep) {
      if (!demo) action.textContent = t('Baca panduan', 'Read guide')
      action.prepend(galleryIcon(demo ? 'play' : 'pages', 16))
      link.append(action)
    } else copy.append(action)
    link.onclick = (event) => {
      if (!plainClick(event)) return
      event.preventDefault()
      link.focus({ preventScroll: true })
      open(item)
    }
    entry.append(link)
    if (keep) {
      const choose = node('button')
      choose.type = 'button'
      choose.dataset.choice = item.id
      choose.append(node('span', t('Pilih pola', 'Choose')), node('span', ' · ' + item.name, 'sr'))
      choose.onclick = () => keep(item)
      entry.append(choose)
    }
    if (demo) compareControl(entry, item.id, item.name, implementation?.(item) || item.engines[0])
    items.append(entry)
  }
  return items
}

export function compare(
  host: HTMLElement,
  candidates: Map<string, Candidate>,
  ids: string[],
  open: Inspect,
  implementation: (row: Row) => string | undefined,
  firstResult: string | undefined,
) {
  const selected = ids.filter((id) => candidates.has(id))
  const group = questions.find((item) => selected[0] && Object.hasOwn(item.options, selected[0]))
  const options = [...new Set([...selected, ...Object.keys(group?.options ?? {})])].filter((id) =>
    candidates.has(id),
  )
  // A single suggestion must add something beyond the leading result.
  // Preserve a lone text guide when there is no matching gallery card.
  if (!options.length || (options.length === 1 && options[0] === firstResult)) return
  const heading = node(
    'h2',
    options.length > 1 && group ? group.question : t('Cocok dengan ciri ini?', 'Does this match?'),
  )
  heading.id = 'suggested-title'
  host.replaceChildren(heading, choices(candidates, options, open, undefined, implementation))
  host.hidden = false
}
