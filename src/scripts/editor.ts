import { el, node, all, t, lang, resetCopy } from './dom'
import { date, type Board, type BoardItem, type Membership, type Share } from '../lib/pro'
import { routes, engines } from '../lib/shared'
import { loadChoices, optionsFor } from './choices'
import { destination } from './service'
import { briefText, downloadBrief, saveText } from './brief'
import type { api } from './service'
import type { task, announce, ask, copy } from './account'
type Actions = {
  task: typeof task
  api: typeof api
  announce: typeof announce
  ask: typeof ask
  copy: typeof copy
  afterTask: (control: HTMLElement) => void
}
type Summary = { id: string; title: string; count: number }
export function editor({ task, api, announce, ask, copy, afterTask }: Actions) {
  const select = el<HTMLSelectElement>('#item-select'),
    form = el<HTMLFormElement>('#editor')
  const input = el<HTMLInputElement>('#board-name'),
    list = el('#items'),
    nav = el('#board-list'),
    preview = el('#preview-items')
  const review = el<HTMLDialogElement>('#review'),
    url = el<HTMLInputElement>('#share-url'),
    create = el<HTMLButtonElement>('#create-link')
  const recent = el('#recent-patterns')
  const sample = el('#recent-sample')
  function overview(title?: string, cards: HTMLLIElement[] = []) {
    const hasBoard = !!title && cards.length > 0
    recent.hidden = !hasBoard
    sample.hidden = hasBoard
    el('#recent-heading').textContent = hasBoard ? title : t('Contoh papan', 'Sample board')
    recent.replaceChildren(...(hasBoard ? cards.map((card) => card.cloneNode(true)) : []))
  }
  const search = el<HTMLInputElement>('#search-item')
  const { add, impl } = destination()
  type OptionData = {
    value: string
    label: string
    id: string
    engine: string
    revision: string
    alternate: string
  }
  let choices: OptionData[] = []
  const currentItem = (choice: OptionData): BoardItem => ({
    id: choice.id,
    engine: choice.engine,
    revision: choice.revision,
    locale: lang,
    note: '',
    reason: '',
  })
  let pending: BoardItem | null = null
  function filter(selected = '') {
    const visible = optionsFor(choices, search.value, selected)
    select.replaceChildren(...visible.map((o) => new Option(o.label, o.value)))
    el<HTMLButtonElement>('#add-item').disabled = !visible.length
    el('#item-status').textContent = visible.length
      ? ''
      : t('Tidak ditemukan. Coba kata lain.', 'No matches. Try another search.')
  }
  search.oninput = () => filter()
  search.onkeydown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      select.focus()
    }
  }
  async function loadPicker() {
    if (choices.length) return
    const data = await loadChoices(select)
    choices = data.flatMap(([id, title, , keys, revisions, alternate]) =>
      keys.map((engine, i) => {
        const revision = revisions[i],
          translated = alternate[i]
        if (!revision || !translated) throw Error('invalid')
        return {
          id,
          engine,
          value: id + '-' + engine,
          revision,
          alternate: translated,
          label:
            title + ' · ' + (engine === 'guide' ? t('Panduan teks', 'Text guide') : engines[engine]),
        }
      }),
    )
    const pick = choices.find((o) => o.id === add && o.engine === impl)
    if (pick) {
      pending = currentItem(pick)
      el('#return-choice').hidden = false
      el('#return-choice').textContent = t('Siap ditambahkan · ', 'Ready to add · ') + pick.label
    }
    filter(pick?.value)
  }
  let summaries: Summary[] = [],
    current: Board | null = null
  let items: BoardItem[] = [],
    editing = false,
    dirty = false
  const brief = el<HTMLButtonElement>('#export-brief')
  const composer = el<HTMLDetailsElement>('#compose-brief')
  const context = all<HTMLInputElement | HTMLSelectElement>('[data-context]', composer)
  const draft = el<HTMLTextAreaElement>('#brief-text')
  const download = el<HTMLButtonElement>('#download-draft')
  const resetDraft = () => {
    composer.open = false
    for (const field of context) field.value = ''
    draft.value = ''
    el('#brief-review').hidden = true
  }
  draft.oninput = () => {
    download.disabled = !draft.value.trim()
  }
  download.onclick = () => {
    if (current && editing && !dirty && draft.value.trim()) saveText(draft.value, lang)
  }
  el('#make-brief').onclick = () =>
    task(async () => {
      const board = current
      if (!board || dirty || !editing || !items.length) return
      if (
        draft.value &&
        !(await ask(
          t('Ganti draf saat ini?', 'Replace this draft?'),
          t('Suntingan akan diganti dengan isi papan.', 'Board content will replace your edits.'),
        ))
      )
        return
      const text = await briefText(board, lang)
      if (current !== board || dirty || !editing) return
      const lines = context
        .filter((field) => field.value.trim())
        .map((field) => field.dataset.context + ' · ' + field.value.trim())
      draft.value = [...lines, ...(lines.length ? [''] : []), text].join('\n')
      download.disabled = false
      el('#brief-review').hidden = false
      draft.focus()
    })
  brief.onclick = () =>
    task(async () => {
      if (!current || dirty || !editing || !items.length) return
      await downloadBrief(current, lang)
      announce(t('Brief disiapkan tanpa catatan privat.', 'Brief prepared without private notes.'))
    })
  const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
  const change = (state = true) => {
    dirty = state
    el('#unsaved').textContent = dirty ? t('Perubahan belum disimpan', 'Unsaved changes') : ''
    for (const selector of ['#duplicate', '#present'])
      el<HTMLButtonElement>(selector).disabled = dirty || (selector === '#present' && !items.length)
    el<HTMLAnchorElement>('#export').hidden = dirty
    brief.hidden = dirty || !editing || !items.length
    composer.hidden = brief.hidden
    if (dirty) addEventListener('beforeunload', beforeUnload)
    else removeEventListener('beforeunload', beforeUnload)
  }
  const discard = async () =>
    !dirty ||
    (await ask(
      t('Tinggalkan perubahan?', 'Discard changes?'),
      t('Perubahan yang belum disimpan akan hilang.', 'Your unsaved edits will be lost.'),
    ))
  const choiceFor = (item: BoardItem) => choices.find((o) => o.value === item.id + '-' + item.engine)
  const labelFor = (item: BoardItem) =>
    (choiceFor(item)?.label || item.id) +
    (item.locale === lang ? '' : ' (' + item.locale.toUpperCase() + ')')
  const path = () => {
    if (!current) throw Error('missing')
    return 'boards/' + current.id
  }
  function button(label: string, action: () => void, name = label, icon?: 'up' | 'arrowDown' | 'trash') {
    const control = node('button', label, 'plain')
    if (icon) {
      const source = el<HTMLTemplateElement>('#board-icons').content.querySelector(
        '[data-icon="' + icon + '"]',
      )
      if (source) {
        control.className = 'icon-btn'
        control.title = label
        control.replaceChildren(source.cloneNode(true))
      }
    }
    control.type = 'button'
    if (name !== label) control.ariaLabel = name
    control.onclick = action
    return control
  }
  function draw() {
    const cards: HTMLLIElement[] = []
    list.replaceChildren(
      ...items.map((item, index) => {
        const row = node('li'),
          name = labelFor(item)
        const top = node('div', '', 'line'),
          title = node('a', index + 1 + '. ' + name, 'text-link')
        title.href = routes(item.locale).pattern(item.id, item.engine)
        title.target = '_blank'
        title.rel = 'noreferrer'
        top.append(title)
        row.append(top)
        const option = choiceFor(item)
        const revision = item.locale === lang ? option?.revision : option?.alternate
        if (cards.length < 3 && revision === item.revision && option) {
          const card = node('li')
          const link = title.cloneNode(false) as HTMLAnchorElement
          link.className = 'pattern-link'
          if (option.engine !== 'guide') {
            const image = node('img')
            image.alt = ''
            image.loading = 'lazy'
            image.src = '/library/' + item.locale + '/' + option.id + '/' + revision + '/card.webp'
            image.onerror = () => image.remove()
            link.append(image)
          }
          const [pattern, ...details] = name.split(' · ')
          link.append(node('strong', pattern), node('span', details.join(' · ')))
          card.append(link)
          cards.push(card)
        }
        if (revision !== item.revision) {
          const target = title.href
          title.removeAttribute('href')
          row.append(
            node(
              'p',
              t('Revisi tersimpan sudah tidak tersedia.', 'Saved revision no longer available.'),
              'error',
            ),
          )
          if (revision && editing) {
            const preview = node('a', t('Lihat versi baru', 'Preview new revision'), 'text-link')
            preview.href = target
            preview.target = '_blank'
            preview.rel = 'noreferrer'
            row.append(
              preview,
              button(t('Pakai versi baru', 'Use new revision'), () =>
                task(async () => {
                  if (
                    !(await ask(
                      t('Perbarui versi?', 'Update revision?'),
                      item.revision + ' / ' + revision,
                    ))
                  )
                    return
                  item.revision = revision
                  change()
                  draw()
                  afterTask(el('#save-board'))
                }),
              ),
            )
          }
        }
        if (editing) {
          const actions = node('div', '', 'row-actions')
          const move = (offset: number) => {
            items.splice(index, 1)
            items.splice(index + offset, 0, item)
            change()
            draw()
            list.children[index + offset]?.querySelector<HTMLButtonElement>('button:enabled')?.focus()
          }
          const up = button(
            t('Naik', 'Up'),
            () => move(-1),
            t('Naik satu posisi · ', 'Up one position · ') + name,
            'up',
          )
          const down = button(
            t('Turun', 'Down'),
            () => move(1),
            t('Turun satu posisi · ', 'Down one position · ') + name,
            'arrowDown',
          )
          up.disabled = index === 0
          down.disabled = index === items.length - 1
          const remove = button(
            t('Keluarkan dari papan', 'Remove from board'),
            () => {
              items.splice(index, 1)
              change()
              draw()
              const next = list.children[Math.min(index, items.length - 1)]
              ;(next?.querySelector<HTMLElement>('a') || select).focus()
            },
            t('Keluarkan dari papan · ', 'Remove from board · ') + name,
            'trash',
          )
          remove.classList.add('error')
          actions.append(up, down, remove)
          top.append(actions)
        }
        for (const key of ['reason', 'note'] as const) {
          const text =
            key === 'note'
              ? t('Catatan privat', 'Private note')
              : t('Alasan untuk klien', 'Client-facing reason')
          const label = node('label', text),
            field = node('textarea')
          field.value = item[key]
          field.maxLength = key === 'note' ? 1500 : 500
          field.readOnly = !editing
          field.rows = 2
          field.ariaLabel = text + ' · ' + name
          field.oninput = () => {
            item[key] = field.value
            change()
          }
          label.append(field)
          row.append(label)
        }
        return row
      }),
    )
    preview.replaceChildren(...cards)
    overview(current?.title, cards)
    el('#board-preview').hidden = !cards.length
    el('#board-action').textContent = editing
      ? t('Edit papan', 'Edit board')
      : t('Lihat rincian', 'View details')
    if (!items.length)
      list.append(
        node('li', t('Pilih contoh yang ingin ditambahkan.', 'Select an example to add.'), 'notice'),
      )
  }
  function links() {
    const shares = current?.shares || []
    el('#active-links').hidden = !shares.length
    el('#links').replaceChildren(
      ...shares.map((share, i) => {
        const line = node('div', '', 'line')
        line.append(
          node(
            'span',
            String(i + 1) +
              ' · ' +
              share.count +
              t(' contoh sampai ', ' examples through ') +
              date(share.expires, lang),
          ),
        )
        const remove = button(t('Cabut tautan', 'Revoke link'), () =>
          task(async () => {
            if (
              !current ||
              !(await ask(
                t('Cabut tautan?', 'Revoke link?'),
                t(
                  'Penerima tidak bisa membuka tautan ini lagi.',
                  'Recipients can no longer open this link.',
                ),
              ))
            )
              return
            await api(path() + '/shares/' + share.id, 'DELETE', {})
            current.shares = current.shares.filter((v) => v.id !== share.id)
            links()
            announce(t('Tautan dicabut.', 'Link revoked.'))
            afterTask(el('#present'))
          }),
        )
        remove.classList.add('error')
        line.append(remove)
        return line
      }),
    )
  }
  function menu() {
    el('#board-count').textContent = summaries.length + t(' dari 24 papan', ' of 24 boards')
    nav.replaceChildren(
      ...summaries.map((b) => {
        const ctrl = button(b.title, () =>
          task(async () => {
            if (current?.id === b.id) afterTask(input)
            else if (await discard()) {
              show(await api<Board>('boards/' + b.id))
              afterTask(el('#board-list [aria-current]'))
            }
          }),
        )
        ctrl.dataset.board = b.id
        ctrl.append(node('span', ' ' + b.count))
        ctrl.ariaLabel = b.title + ' · ' + b.count + t(' pola', b.count === 1 ? ' pattern' : ' patterns')
        if (b.id === current?.id) ctrl.setAttribute('aria-current', 'page')
        return ctrl
      }),
    )
  }
  function show(board: Board | null) {
    resetDraft()
    current = board
    form.hidden = !board && !editing
    el('#no-boards').hidden = !!board || !editing
    input.value = board?.title || ''
    input.readOnly = !editing
    items = structuredClone(board?.items || [])
    if (!board && pending && el('#return-choice').hidden === false) items.push({ ...pending })
    el('#project-actions').hidden = !board
    for (const id of ['#append', '#save-board', '#new-board', '#present', '#duplicate'])
      el(id).hidden = !editing
    if (board) el<HTMLAnchorElement>('#export').href = '/api/downloads/' + board.id
    change(false)
    menu()
    draw()
    links()
  }
  async function openBoard(board: Board) {
    summaries = await api<Summary[]>('boards')
    show(board)
  }
  function clear() {
    resetDraft()
    change(false)
    current = null
    editing = false
    summaries = []
    items = []
    form.hidden = true
    input.value = url.value = ''
    nav.replaceChildren()
    preview.replaceChildren()
    overview()
    el('#board-preview').hidden = true
    el('#new-board').hidden = el('#no-boards').hidden = true
    el('#board-count').textContent = ''
    list.replaceChildren()
    el('#links').replaceChildren()
    el('#selection').replaceChildren()
    el('#active-links').hidden = true
    el('#public-title').textContent = ''
    el('#visit').removeAttribute('href')
    el('#export').removeAttribute('href')
    if (review.open) review.close()
  }
  async function load(sub: Membership) {
    if (!sub.readable) {
      clear()
      return
    }
    await loadPicker()
    if (editing && !sub.active) {
      editing = false
      show(current)
    }
    editing = sub.active
    summaries = await api<Summary[]>('boards')
    const match = summaries.find((b) => b.id === current?.id) || summaries[0]
    show(match ? await api<Board>('boards/' + match.id) : null)
  }
  input.oninput = () => change()
  el('#new-board').onclick = () =>
    task(async () => {
      if (await discard()) {
        show(null)
        afterTask(input)
      }
    })
  el('#add-item').onclick = () => {
    const selected = choices.find((o) => o.value === select.value)
    if (!selected) {
      announce(t('Belum ada contoh yang tersedia.', 'No examples are available.'), true)
      return
    }
    const item = currentItem(selected)
    if (items.some((other) => other.id === item.id && other.engine === item.engine)) {
      announce(t('Contoh ini sudah ada di papan.', 'This example is already on the board.'))
      return
    }
    if (items.length >= 30) {
      announce(t('Maksimal 30 contoh per papan.', 'Up to 30 examples per board.'))
      return
    }
    items.push(item)
    change()
    draw()
    list.lastElementChild?.querySelector('textarea')?.focus()
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    void task(async () => {
      if (!input.value.trim()) {
        afterTask(input)
        throw Error('invalid')
      }
      const value = { title: input.value.trim(), items }
      const board = current
        ? await api<Board>(path(), 'PUT', { ...value, version: current.version })
        : await api<Board>('boards', 'POST', value)
      const initial = pending
      if (initial && items.some((i) => i.id === initial.id && i.engine === initial.engine)) {
        el('#return-choice').hidden = true
        history.replaceState(null, '', location.pathname + '#boards')
      }
      await openBoard(board)
      announce(t('Papan disimpan.', 'Board saved.'))
      if (el('#notice-area').getBoundingClientRect().bottom < 0) input.scrollIntoView()
    })
  }
  el('#duplicate').onclick = () =>
    task(async () => {
      if (!current || dirty) return
      const board = await api<Board>(path() + '/duplicate', 'POST', {
        title: (t('Salinan · ', 'Copy · ') + current.title).slice(0, 90),
        version: current.version,
      })
      await openBoard(board)
      afterTask(input)
      announce(t('Papan disalin tanpa tautan lama.', 'Board copied without old links.'))
    })
  el('#delete-board').onclick = () =>
    task(async () => {
      if (
        !current ||
        !(await ask(
          t('Hapus papan?', 'Delete board?'),
          t(
            'Papan ini, semua catatan dan tautannya akan dihapus permanen.',
            'This permanently deletes the board, notes, and links.',
          ),
        ))
      )
        return
      await api(path(), 'DELETE', { version: current.version })
      current = null
      await load(await api<Membership>('me/subscription'))
      announce(t('Papan dihapus.', 'Board deleted.'))
    })
  el('#present').onclick = () => {
    if (!current || dirty || !items.length) return
    el('#public-title').textContent = current.title
    el('#selection').replaceChildren(
      ...items.map((item, i) => {
        const label = node('label', '', 'tick'),
          field = node('input'),
          copy = node('span')
        field.type = 'checkbox'
        field.value = String(i)
        field.onchange = () => {
          create.disabled = !el('#selection').querySelector('input:checked')
        }
        copy.append(node('strong', labelFor(item)), item.reason)
        label.append(field, copy)
        return label
      }),
    )
    url.value = ''
    el('#share-output').hidden = true
    create.hidden = false
    create.disabled = true
    el('#share-message').textContent = ''
    review.showModal()
  }
  create.onclick = () =>
    task(async () => {
      if (!current || dirty) return
      const positions = all<HTMLInputElement>('#selection input:checked').map((field) =>
        Number(field.value),
      )
      if (!positions.length) return
      const { token, ...share } = await api<Share & { token: string }>(path() + '/shares', 'POST', {
        version: current.version,
        positions,
      })
      current.shares.unshift(share)
      links()
      url.value = location.origin + '/share/' + token + '?lang=' + lang
      el<HTMLAnchorElement>('#visit').href = url.value
      el('#share-output').hidden = false
      create.hidden = true
      for (const field of all<HTMLInputElement>('#selection input')) field.disabled = true
      url.focus()
      url.select()
    })
  el('#copy-share').onclick = () => copy(url)
  review.oncancel = (e) => {
    if (review.getAttribute('aria-busy') === 'true') e.preventDefault()
  }
  el('#close-review').onclick = () => review.close()
  review.onclose = () => {
    resetCopy(el('#copy-share'))
    url.value = ''
    el('#visit').removeAttribute('href')
  }
  function suspend() {
    const draft = dirty ? { board: current, title: input.value, items: structuredClone(items) } : null
    clear()
    return draft
  }
  function recover(draft: NonNullable<ReturnType<typeof suspend>>) {
    if (!editing) return
    show(draft.board)
    input.value = draft.title
    items = draft.items
    change()
    draw()
  }
  return {
    load,
    loadPicker,
    clear,
    pending: add && impl ? { id: add, engine: impl } : null,
    discard,
    suspend,
    recover,
  }
}
