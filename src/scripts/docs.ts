import { el, all, t, node, plainClick } from './dom'
import { cardPreview } from './card-preview'

const compact = el<HTMLDetailsElement>('.compact-toc')
const summary = el('summary', compact)
const mast = el('.mast')
const headings = all('article h2[id]')
const sections = all('article > section')
const navigation = all<HTMLAnchorElement>('aside .chapters a')
const language = el<HTMLAnchorElement>('[data-lang]')
const techniques = all('.techniques li')
const previews = document.querySelector<HTMLElement>('.doc-picks')
if (previews) cardPreview(previews)

function translation() {
  const target = document.getElementById(location.hash.slice(1))
  const group = target?.closest<HTMLDetailsElement>('.techniques details')
  if (group && !group.open) {
    group.open = true
    target?.scrollIntoView()
  }
  language.hash =
    target && (headings.includes(target) || techniques.includes(target)) ? location.hash : ''
}
translation()
window.addEventListener('hashchange', translation)

let selected = ''
function highlight() {
  const first = headings[0]
  if (!first) return
  const margin = parseFloat(getComputedStyle(first).scrollMarginBlockStart)
  const threshold = Math.max(mast.offsetHeight + margin + 14, Math.min(innerHeight * 0.26, 176))
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const next = atEnd
    ? headings.at(-1)
    : headings.findLast((h) => h.getBoundingClientRect().top <= threshold) || first
  if (!next || next.id === selected) return
  selected = next.id
  for (const link of navigation) {
    if (link.hash === `#${selected}`) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}
let scheduled = false
function refresh() {
  if (scheduled) return
  scheduled = true
  requestAnimationFrame(() => {
    scheduled = false
    highlight()
  })
}
highlight()
window.addEventListener('scroll', refresh, { passive: true })
window.addEventListener('resize', refresh)
document.querySelector('.techniques')?.addEventListener('toggle', refresh, true)

// Index the rendered guide only. Searching never downloads the gallery or sends the query.
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
const index = new Map(
  sections.map((section) => [
    el('h2', section).id,
    normalize(
      all(':scope > :not(.techniques)', section)
        .map((e) => e.textContent)
        .join(' '),
    ),
  ]),
)
const methods = techniques.map((row) => {
  const label = `${el('.engine', row).textContent} · ${el('strong', row).textContent}`
  const text = normalize(`${label} ${row.querySelector('code')?.textContent || ''}`)
  return { id: row.id, label, text }
})

for (const nav of all('.reference aside nav')) {
  const input = el<HTMLInputElement>('input', nav)
  const groups = all('.chapters', nav)
  const results = el('.tech-results', nav)
  const list = el('ul', results)
  const empty = el('.no-sections', nav)
  const status = el('[role="status"]', nav)
  function filter() {
    const query = normalize(input.value)
    const words = query.split(' ')
    const matches = (value: string) =>
      query ? words.every((word) => value.includes(word)) : !input.value.trim()
    let count = 0
    for (const group of groups) {
      for (const item of all('li', group)) {
        const link = el<HTMLAnchorElement>('a', item)
        item.hidden = !matches(index.get(link.hash.slice(1)) || '')
        if (!item.hidden) count++
      }
      group.hidden = !group.querySelector('li:not([hidden])')
    }
    list.replaceChildren()
    if (query) {
      for (const method of methods.filter((item) => matches(item.text))) {
        const li = node('li')
        const link = node('a', method.label)
        link.href = `#${method.id}`
        li.append(link)
        list.append(li)
        count++
      }
    }
    results.hidden = !list.childElementCount
    empty.hidden = count > 0
    status.textContent = !input.value.trim()
      ? ''
      : count
        ? `${t('Hasil pencarian panduan', 'Guide search results')} ${count}`
        : empty.textContent
  }
  input.addEventListener('input', filter)
  input.addEventListener('keydown', (event) => {
    if (event.isComposing || event.key !== 'Enter') return
    event.preventDefault()
    nav.querySelector<HTMLAnchorElement>('li:not([hidden]) a')?.click()
  })
  nav.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || !plainClick(event)) return
    const link = event.target.closest('a')
    if (!link) return
    const group = document.getElementById(link.hash.slice(1))?.closest('details')
    if (group) group.open = true
    compact.open = false
    if (input.value) {
      input.value = ''
      requestAnimationFrame(filter)
    }
  })
}
compact.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && compact.open && !event.defaultPrevented) {
    compact.open = false
    summary.focus()
  }
})
document.addEventListener('keydown', (event) => {
  if (
    event.key !== '/' ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.defaultPrevented ||
    (event.target instanceof Element &&
      event.target.closest('input, textarea, select, [contenteditable]'))
  )
    return
  event.preventDefault()
  const mobile = summary.getClientRects().length > 0
  if (mobile) compact.open = true
  el<HTMLInputElement>(mobile ? '#mobile-docs-search' : '#desktop-docs-search').focus()
})
