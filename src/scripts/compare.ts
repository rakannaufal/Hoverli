import { comparisons, distinction, patternId } from '../lib/recognition'
import { routes, type Row, type Reading } from '../lib/shared'
import { node, t, lang, plainClick } from './dom'
import '../styles/compare.css'

export type Candidate = Row | Reading
export type Inspect = (item: Candidate) => void
const u = routes(lang)
export const questions = comparisons(lang)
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
  for (const id of [...new Set(ids)].slice(0, 3)) {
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
      media.src =
        '/library/' + lang + '/' + item.id + '/' + item.copy[lang].revisions[index] + '/card.webp'
      link.append(media)
      link.href = u.detail(item.id, 'preview', engine)
    } else {
      link.href = u.term(item.id)
      if (id === 'G36' || id === 'N51') {
        const illustration = node('span', '', 'study-' + id)
        illustration.ariaHidden = 'true'
        illustration.append(node('i'), node('i'), node('i'), node('i'))
        link.append(illustration)
      }
    }
    const copy = node('span', '', 'compare-copy')
    copy.append(
      name,
      node('span', distinction(id, lang) || (demo ? item.copy[lang].description : item.description)),
      node('small', demo ? t('Coba demo', 'Try demo') : t('Baca panduan teks', 'Read text guide')),
    )
    link.append(copy)
    link.onclick = (event) => {
      if (!plainClick(event)) return
      event.preventDefault()
      link.focus({ preventScroll: true })
      open(item)
    }
    entry.append(link)
    if (keep) {
      const choose = node('button', t('Pilih pola ini', 'Choose this pattern'))
      choose.type = 'button'
      choose.ariaLabel = choose.textContent + ' · ' + item.name
      choose.onclick = () => keep(item)
      entry.append(choose)
    }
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
) {
  const selected = ids.filter((id) => candidates.has(id))
  const group = questions.find((item) => selected[0] && Object.hasOwn(item.options, selected[0]))
  const options = [...new Set([...selected, ...Object.keys(group?.options ?? {})])].filter((id) =>
    candidates.has(id),
  )
  if (!options.length) return
  const heading = node(
    'h2',
    options.length > 1 && group ? group.question : t('Cocok dengan ciri ini?', 'Does this match?'),
  )
  heading.id = 'suggested-title'
  host.replaceChildren(heading, choices(candidates, options, open, undefined, implementation))
  host.hidden = false
}
