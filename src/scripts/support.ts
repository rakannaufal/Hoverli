import { all, el, t } from './dom'

const language = el<HTMLAnchorElement>('[data-lang]')
const input = document.querySelector<HTMLInputElement>('#faq-query')

if (input) {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
  const groups = all('.faq-group').map((group) => ({
    group,
    items: all<HTMLDetailsElement>('.question', group).map((item) => ({
      item,
      text: normalize(
        all('summary, p, .text-link', item)
          .map((e) => e.textContent)
          .join(' '),
      ),
    })),
  }))
  const status = el('#faq-status')
  const empty = el('.faq-empty')
  const filter = () => {
    const query = input.value.trim()
    const words = normalize(query).split(' ').filter(Boolean)
    let count = 0
    for (const { group, items } of groups) {
      for (const { item, text } of items) {
        item.hidden = !!query && (!words.length || !words.every((word) => text.includes(word)))
        if (!item.hidden) count++
      }
      group.hidden = !items.some(({ item }) => !item.hidden)
    }
    empty.hidden = count !== 0
    status.textContent = !query
      ? ''
      : count
        ? t(
            `${count} pertanyaan ditemukan`,
            count === 1 ? '1 matching question' : `${count} matching questions`,
          )
        : el('h2', empty).textContent
  }
  input.addEventListener('input', filter)
  el('button', empty).addEventListener('click', () => {
    input.value = ''
    filter()
    input.focus()
  })
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.isComposing || !input.value.trim()) return
    event.preventDefault()
    const first = document.querySelector<HTMLDetailsElement>('.question:not([hidden])')
    if (first) {
      const summary = el('summary', first)
      if (!first.open) summary.click()
      summary.focus({ preventScroll: true })
      first.scrollIntoView({ block: 'start' })
    }
  })
  document.addEventListener('keydown', (event) => {
    if (
      event.key !== '/' ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      (event.target instanceof Element &&
        event.target.closest('input,textarea,select,[contenteditable]'))
    )
      return
    event.preventDefault()
    input.focus()
  })
  el('#questions').addEventListener(
    'toggle',
    (event) => {
      const item = event.target
      if (!(item instanceof HTMLDetailsElement)) return
      if (item.open) language.hash = item.id
      else if (language.hash === '#' + item.id) language.hash = ''
    },
    true,
  )
  window.addEventListener('pageshow', filter)
}
function reveal() {
  const item = document.getElementById(location.hash.slice(1))
  const valid = item?.matches('.policy > section, .question')
  language.hash = valid ? location.hash : ''
  if (valid && item instanceof HTMLDetailsElement) {
    if (item.hidden && input) {
      input.value = ''
      input.dispatchEvent(new Event('input'))
    }
    item.open = true
    item.scrollIntoView({ block: 'start' })
  }
}
reveal()
window.addEventListener('hashchange', reveal)
