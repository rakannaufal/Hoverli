const id = document.documentElement.lang === 'id'
const menu = document.querySelector<HTMLDetailsElement>('.mobile-nav')
if (menu) {
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false
      menu.querySelector('summary')?.focus()
    }
  })
  document.addEventListener('click', (event) => {
    if (event.target instanceof Node && !menu.contains(event.target)) menu.open = false
  })
  menu.addEventListener('focusout', (e) => {
    if (e.relatedTarget instanceof Node && !menu.contains(e.relatedTarget)) menu.open = false
  })
}

const cards = Array.from(document.querySelectorAll<HTMLAnchorElement>('.example-card'))
const dialog = document.querySelector<HTMLDialogElement>('dialog')
const search = document.querySelector<HTMLInputElement>('#search')
const filters = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-group]'))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let current: Element | undefined
function stopPreview() {
  const stage = current
  current = undefined
  if (!stage) return
  stage.classList.remove('preview')
  for (const node of stage.querySelectorAll('details'))
    node.open = node.matches('.questions details:first-child')
  for (const node of stage.querySelectorAll('.scroll,.rail'))
    node.scrollTo({ top: 0, left: 0, behavior: 'instant' })
}
function playPreview(card: Element) {
  if (
    document.hidden ||
    reduced.matches ||
    dialog?.open ||
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  )
    return
  const stage = card.querySelector('.poster')?.shadowRoot?.querySelector('.stage')
  if (!stage || stage === current) return
  stopPreview()
  current = stage
  stage.classList.add('preview')
  for (const item of stage.querySelectorAll('details')) item.open = !item.open
  stage.querySelector('.scroll')?.scrollTo({ top: 78, behavior: 'smooth' })
  stage.querySelector('.rail')?.scrollTo({ left: 210, behavior: 'smooth' })
}
reduced.addEventListener('change', stopPreview)
document.addEventListener('visibilitychange', stopPreview)

const tools = document.querySelector<HTMLElement>('#tools')
const result = tools?.querySelector('output')
const empty = document.querySelector<HTMLElement>('.no-results')
if (search && tools && result && empty && filters.length) {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
  const records = cards.map((card) => norm([card.dataset.terms, card.textContent].join(' ')))
  const fragment = location.hash.slice(1)
  let selected = filters.some((f) => f.dataset.group === fragment) ? fragment : 'all'
  const update = () => {
    stopPreview()
    const words = norm(search.value)
      .split(' ')
      .filter((word) => !['saat', 'yang', 'di', 'on', 'a', 'the', 'when'].includes(word))
    let count = 0
    for (const [index, card] of cards.entries()) {
      card.hidden =
        (selected !== 'all' && card.dataset.category !== selected) ||
        !words.every(
          (word) =>
            records[index]?.includes(word) || (word === 'digulir' && records[index]?.includes('gulir')),
        )
      if (!card.hidden) count++
    }
    for (const button of filters)
      button.setAttribute('aria-pressed', String(button.dataset.group === selected))
    empty.hidden = count !== 0
    result.value = count + (id || count === 1 ? ' demo' : ' demos')
  }
  tools.hidden = false
  update()
  if (fragment === 'search') search.focus()
  search.addEventListener('input', update)
  window.addEventListener('pageshow', update)
  document.addEventListener('keydown', (event) => {
    if (
      event.key === '/' &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !dialog?.open &&
      event.target !== search
    ) {
      event.preventDefault()
      search.focus()
    }
  })
  function select(key: string) {
    selected = key
    history.replaceState(null, '', location.pathname + (key === 'all' ? '' : '#' + key))
    const locale = document.querySelector<HTMLAnchorElement>('.locale')
    if (locale) locale.hash = key === 'all' ? '' : key
    update()
  }
  for (const button of filters)
    button.addEventListener('click', () => select(button.dataset.group || 'all'))
  empty.querySelector('button')?.addEventListener('click', () => {
    search.value = ''
    select('all')
    search.focus()
  })
}

function enhanceLesson(root: Element) {
  const restart = root.querySelector<HTMLButtonElement>('[data-restart]')
  const notice = root.querySelector<HTMLElement>('.notice')
  if (!restart || !notice) return
  restart.hidden = false
  restart.addEventListener('click', () => {
    const frame = root.querySelector('iframe')
    if (frame) frame.replaceWith(frame.cloneNode())
  })
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    button.hidden = false
    button.addEventListener('click', async () => {
      const code = button.closest('.file')?.querySelector('code')
      if (!code) return
      try {
        await navigator.clipboard.writeText(code.textContent || '')
        notice.textContent = id ? 'Kode disalin.' : 'Code copied.'
      } catch {
        const selection = getSelection()
        selection?.selectAllChildren(code)
        notice.textContent = id
          ? 'Salin teks yang dipilih dengan Ctrl+C atau ⌘C.'
          : 'Copy the selection with Ctrl+C or ⌘C.'
      }
    })
  }
  root.querySelector('details')?.addEventListener('toggle', () => {
    notice.textContent = ''
  })
}
const lesson = document.querySelector('.lesson')
if (lesson) enhanceLesson(lesson)
if (dialog && typeof dialog.showModal === 'function') {
  let trigger: HTMLAnchorElement | undefined
  for (const card of cards) {
    const template = document.querySelector<HTMLTemplateElement>(
      'template[data-for="' + card.dataset.key + '"]',
    )
    if (!template) continue
    card.setAttribute('aria-haspopup', 'dialog')
    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') playPreview(card)
    })
    card.addEventListener('focus', () => playPreview(card))
    card.addEventListener('blur', stopPreview)
    card.addEventListener('pointerleave', stopPreview)
    card.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      stopPreview()
      trigger = card
      dialog.replaceChildren(template.content.cloneNode(true))
      dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close())
      enhanceLesson(dialog)
      dialog.showModal()
      dialog.scrollTop = 0
    })
  }
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close()
  })
  dialog.addEventListener('close', () => {
    dialog.replaceChildren()
    trigger?.focus({ preventScroll: true })
    stopPreview()
  })
}
