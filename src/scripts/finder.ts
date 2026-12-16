import { engines, routes, type Locale } from '../lib/shared'
import { distinction, patternId } from '../lib/recognition'
import { search, searchReadings, type SearchRecord, type prepareReadings } from '../lib/search'
import { type AuthStatus, type Board, type BoardItem, type Membership, plans, money } from '../lib/pro'
import { el, lang, node, t, copyText } from './dom'
import { hash } from './source'
import { catalogOf, choices, questions, type Candidate, type Inspect } from './compare'
import { api, message, onSessionChange, withIntent } from './service'
import { downloadBrief } from './brief'
import { mediaPanel } from './reference-panel'
import '../styles/finder.css'

const u = routes(lang)
function button(label: string, action: () => void, style = '') {
  const control = node('button', label, style)
  control.type = 'button'
  control.onclick = action
  return control
}
function link(label: string, href: string) {
  const a = node('a', label, 'text-link')
  a.href = href
  return a
}
const subjects = [
  t('Gulir', 'Scrolling'),
  t('Susunan kartu', 'Card layout'),
  t('Efek kaca', 'Glass'),
  t('Bayangan dan warna', 'Shadows and colors'),
  t('Kursor', 'Pointer'),
  t('Memuat', 'Loading'),
  t('Teks', 'Text'),
  t('Ikon', 'Icons'),
  t('Foto', 'Photos'),
]
type Pick = { item: Candidate; reason: string; engine: string }
async function boardItem({ item, reason, engine }: Pick): Promise<BoardItem> {
  const revision =
    'copy' in item
      ? item.copy[lang].revisions[item.engines.indexOf(engine)]
      : (await hash(JSON.stringify(item))).slice(0, 12)
  if (!revision) throw Error('revision')
  return { id: item.id, engine, locale: lang, revision, reason, note: '' }
}
function noteFor(item: Candidate) {
  return (
    distinction(patternId(item), lang) ||
    ('copy' in item ? item.copy[lang].description : item.description)
  )
}

export function startFinder(
  host: HTMLElement,
  records: SearchRecord[],
  quickGuides: ReturnType<typeof prepareReadings>,
  inspect: Inspect,
  close: (leaving?: boolean) => void,
  loadGuides: () => Promise<ReturnType<typeof prepareReadings>>,
) {
  const catalog = catalogOf([...records.map(({ row }) => row), ...quickGuides.map(({ term }) => term)])
  const title = node('h2', t('Apa yang kamu lihat?', 'What did you see?'))
  title.tabIndex = -1
  title.id = 'finder-title'
  const head = node('div', '', 'line')
  head.append(
    title,
    button(t('Tutup', 'Close'), () => close(), 'text-link'),
  )
  const modes = node('div', '', 'group finder-modes')
  const workspace = node('div', '', 'finder-input')
  const answer = node('div', '', 'finder-answer')
  const correction = node('input')
  correction.type = 'search'
  correction.maxLength = 160
  correction.autocomplete = 'off'
  correction.placeholder = t('“Ikon menu jadi silang”', '“Menu icon turns into an X”')
  const refine = node(
    'label',
    t(
      'Belum cocok? Cari ciri lain di seluruh katalog.',
      'No match? Search the full catalog by description.',
    ),
    'refine',
  )
  refine.append(correction)
  const selection = node('section', '', 'confirmed')
  const access = node('div', '', 'finder-status')
  access.setAttribute('role', 'status')
  const boardName = node('input')
  boardName.maxLength = 90
  boardName.required = true
  boardName.placeholder = t('Nama proyek tanpa data klien', 'Project name without client data')
  const actions = node('div', '', 'finder-project')
  let pro = false,
    checking = false,
    saving = false,
    ended = false
  let mode = 'cues'
  let intent = 0
  let downloadsVisible = false
  let area = ''
  const references = { image: 0, video: 0 }
  let cleanup: ReturnType<typeof mediaPanel> | undefined
  const picks: Pick[] = []
  const open: Inspect = (item) => {
    cleanup?.pause()
    inspect(item)
  }
  function present(question: string, ids: string[], source = '', matches = catalog) {
    area = source
    if (matches === catalog) correction.value = ''
    const heading = node('h3', question)
    heading.tabIndex = -1
    answer.replaceChildren()
    if (!question) return
    answer.append(heading)
    if (ids.length) answer.append(choices(matches, ids, open, confirm))
  }
  function confirm(item: Candidate) {
    if (saving) return
    const engine = 'copy' in item ? item.engines[0] : 'guide'
    if (!engine) return
    const pick = {
      item,
      reason: area,
      engine,
    }
    if (pro) {
      const previous = picks.find((p) => p.item.id === item.id)
      if (previous) {
        if (area && !(previous.reason + ' · ').includes(area + ' · ')) {
          const combined = [area, previous.reason].filter(Boolean).join(' · ')
          if (combined.length > 500) {
            access.textContent = t(
              'Pendekkan arahan pola ini sebelum menambah referensi. Batasnya 500 karakter.',
              'Shorten this pattern’s direction before adding another reference. The limit is 500 characters.',
            )
            return
          }
          previous.reason = combined
        }
      } else if (picks.length >= 30) {
        access.textContent = message(Error('limit'))
        return
      } else picks.push(pick)
    } else picks.splice(0, picks.length, pick)
    drawSelection()
    el('h3', selection).focus()
  }
  function choiceLink(path: string) {
    const choice = picks[0]
    return choice && !pro ? withIntent(path, { add: choice.item.id, impl: choice.engine }) : path
  }
  async function unlock(after: () => void) {
    if (pro) {
      after()
      return
    }
    if (checking) return
    checking = true
    const ticket = ++intent
    access.textContent = t('Memeriksa akses Pro…', 'Checking Pro access…')
    try {
      const info = await api<AuthStatus>('auth/status')
      if (ended || ticket !== intent) return
      const sub = info.signedIn ? await api<Membership>('me/subscription') : null
      if (ended || ticket !== intent) return
      if (!sub?.active) {
        access.replaceChildren(
          node(
            'p',
            info.mode === 'disabled'
              ? t(
                  'Simulasi Pro sedang nonaktif. Gambar dan pilihan ciri tetap gratis.',
                  'The Pro simulation is offline. Image and cue matching are still free.',
                )
              : t(
                  'Rekaman dan brief gabungan memerlukan Pro aktif.',
                  'Recordings and combined briefs require active Pro.',
                ),
          ),
          link(t('Lihat contoh dan harga Pro', 'View Pro sample and pricing'), choiceLink(u.pro)),
        )
        if (info.mode !== 'disabled' && !info.signedIn)
          access.append(link(t('Masuk akun uji', 'Sign in to a test account'), choiceLink(u.login)))
        access.scrollIntoView({ block: 'nearest' })
        return
      }
      pro = true
      access.textContent = t(
        'Pro aktif. Pilihan tersimpan hanya setelah kamu menekan Simpan proyek.',
        'Pro active. Choices are saved only when you select Save project.',
      )
      drawSelection()
      after()
    } catch (error) {
      if (ticket === intent && !ended) access.textContent = message(error)
    } finally {
      if (ticket === intent) checking = false
    }
  }
  async function save() {
    if (saving || !pro || !picks.length) return
    if (!boardName.value.trim()) {
      boardName.value = ''
      boardName.reportValidity()
      return
    }
    saving = true
    downloadsVisible = false
    selection.inert = true
    actions.inert = true
    access.textContent = t('Menyimpan pilihan…', 'Saving choices…')
    try {
      const items = await Promise.all(picks.map(boardItem))
      if (ended) return
      const board = await api<Board>('boards', 'POST', { title: boardName.value.trim(), items })
      if (ended) return
      picks.length = 0
      boardName.value = ''
      drawSelection()
      const downloads = node('div', '', 'group')
      const saved = node(
        'p',
        t(
          'Proyek tersimpan. Brief tidak memuat catatan privat.',
          'Project saved. Private notes stay out of the brief.',
        ),
      )
      for (const locale of ['id', 'en'] as Locale[]) {
        const download = button(
          t('Unduh brief ', 'Download brief ') + locale.toUpperCase(),
          async () => {
            download.disabled = true
            try {
              await downloadBrief(board, locale)
            } catch (error) {
              saved.textContent = message(error)
            } finally {
              download.disabled = false
            }
          },
        )
        downloads.append(download)
      }
      access.replaceChildren(
        saved,
        downloads,
        link(t('Buka papan proyek', 'Open project boards'), u.account + '#boards'),
      )
      downloadsVisible = true
      downloads.querySelector('button')?.focus()
    } catch (error) {
      access.textContent = message(error)
    } finally {
      selection.inert = actions.inert = false
      saving = false
    }
  }
  function drawSelection() {
    selection.replaceChildren()
    actions.replaceChildren()
    details.href = choiceLink(u.pro) + '#compare'
    if (!checking && !pro) access.replaceChildren()
    if (!picks.length) return
    const heading = node(
      'h3',
      pro ? t('Pilihan untuk proyek', 'Project selections') : t('Pola pilihanmu', 'Your chosen pattern'),
    )
    heading.tabIndex = -1
    selection.append(heading)
    for (const [index, pick] of picks.entries()) {
      const { item } = pick
      const row = node('div', '', 'chosen')
      const name = node('strong', item.name)
      name.lang = 'en'
      const detail = 'copy' in item ? item.copy[lang].where : item.application
      const remove = button(
        t('Hapus', 'Remove'),
        () => {
          picks.splice(index, 1)
          drawSelection()
          ;(selection.querySelector('h3') || title).focus()
        },
        'text-link',
      )
      remove.ariaLabel = remove.textContent + ' · ' + item.name
      const top = node('div', '', 'line')
      top.append(name, remove)
      row.append(top)
      if (pro) {
        const reason = node('label', t('Arahan untuk klien', 'Client direction') + ' · ' + item.name)
        const field = node('textarea')
        field.rows = 2
        field.maxLength = 500
        field.value = pick.reason
        field.placeholder = noteFor(item)
        field.oninput = () => {
          pick.reason = field.value
        }
        reason.append(field)
        row.append(reason)
        if ('copy' in item && item.engines.length > 1) {
          const label = node('label', t('Teknologi contoh', 'Example technology'))
          const select = node('select')
          for (const engine of item.engines)
            select.add(new Option(engines[engine], engine, false, engine === pick.engine))
          select.onchange = () => {
            pick.engine = select.value
          }
          label.append(select)
          row.append(label)
        }
      } else {
        const summary = [pick.reason, noteFor(item)].filter(Boolean).join(' · ')
        row.append(node('p', summary), node('p', detail))
        const value = [
          item.name,
          summary,
          detail,
          new URL(u.pattern(item.id), location.origin).href,
        ].join('\n')
        const buttons = node('div', '', 'group')
        const status = node('p')
        status.setAttribute('role', 'status')
        for (const [label, text] of [
          [t('Salin nama', 'Copy name'), item.name],
          [t('Salin brief singkat', 'Copy short brief'), value],
        ] as const) {
          const copy = button(label, async () => {
            const result = await copyText(copy, text, () => row.isConnected)
            if (result === 'copied') status.textContent = t('Tersalin.', 'Copied.')
            if (result === 'manual') {
              const area = node('textarea')
              area.readOnly = true
              area.ariaLabel = label
              area.value = text
              status.replaceChildren(area)
              area.focus()
              area.select()
            }
          })
          buttons.append(copy)
        }
        row.append(buttons, status)
      }
      selection.append(row)
    }
    if (pro) {
      const project = node('label', t('Nama proyek', 'Project name'))
      project.append(boardName)
      actions.append(
        project,
        node(
          'p',
          t(
            'Judul, pola pilihan, teknologi dan arahan disimpan di papan privat lokal. Foto dan video tidak disimpan. Gunakan data rekaan.',
            'Save the title, confirmed patterns, technologies and directions to a private local board. Photos and videos are excluded. Use fictional data.',
          ),
        ),
        button(t('Simpan proyek', 'Save project'), save, 'action primary'),
      )
    } else
      actions.append(
        node(
          'p',
          t(
            'Keputusan untuk satu pola bisa disalin gratis. Pro menyatukan beberapa pilihan ke dalam satu brief.',
            'Copy one pattern for free. Pro combines confirmed choices into a project brief.',
          ),
        ),
        button(t('Gabungkan pilihan · Pro', 'Combine choices · Pro'), () =>
          unlock(() => boardName.focus()),
        ),
      )
  }
  let searchVersion = 0
  async function refineSearch() {
    const version = ++searchVersion
    const text = correction.value.trim()
    if (!text) {
      answer.replaceChildren()
      return
    }
    const current = () => !ended && version === searchVersion && text === correction.value.trim()
    const waiting = node('p', t('Mencari…', 'Searching…'))
    waiting.setAttribute('role', 'status')
    answer.replaceChildren(waiting)
    let guides: ReturnType<typeof prepareReadings>
    try {
      guides = await loadGuides()
    } catch {
      if (!current()) return
      waiting.textContent = t('Kamus gagal dimuat.', 'The glossary could not be loaded.')
      answer.append(
        button(t('Coba lagi', 'Try again'), () => {
          correction.focus()
          void refineSearch()
        }),
      )
      return
    }
    if (!current()) return
    const found = catalogOf([...search(records, text, {}, []), ...searchReadings(guides, text, {})])
    const ids = [...found.keys()].sort(
      (a, b) =>
        Number(found.get(b)?.name.toLowerCase() === text.toLowerCase()) -
        Number(found.get(a)?.name.toLowerCase() === text.toLowerCase()),
    )
    present(
      ids.length
        ? t('Cocok dengan yang ini?', 'Does one of these fit?')
        : t('Belum ada yang cocok. Coba ciri yang lain.', 'No match yet. Try another clue.'),
      ids,
      area,
      found,
    )
  }
  correction.oninput = refineSearch
  function switchMode(next: string) {
    intent++
    checking = false
    if (!saving && !downloadsVisible) access.replaceChildren()
    cleanup?.close()
    cleanup = undefined
    mode = next
    area = correction.value = ''
    for (const control of modes.querySelectorAll('button'))
      control.ariaPressed = String(control.value === mode)
    workspace.replaceChildren()
    answer.replaceChildren()
    if (mode === 'cues') {
      const menu = node('div', '', 'group finder-cues')
      const show = (index: number) => {
        const group = questions[index]
        if (!group) return
        for (const [i, child] of [...menu.children].entries())
          child.setAttribute('aria-pressed', String(i === index))
        correction.value = ''
        present(group.question, Object.keys(group.options))
      }
      for (const [i, subject] of subjects.entries()) menu.append(button(subject, () => show(i)))
      workspace.append(menu)
      show(0)
    } else cleanup = mediaPanel(workspace, mode === 'video', present, () => pro, unlock, references)
  }
  for (const [key, label] of [
    ['cues', t('Pilih ciri', 'Choose a clue')],
    ['image', t('Gambar', 'Image')],
    ['video', t('Rekaman · Pro', 'Recording · Pro')],
  ] as const) {
    const control = button(label, () => {
      if (key === mode) return
      if (key === 'video') void unlock(() => switchMode(key))
      else switchMode(key)
    })
    control.value = key
    modes.append(control)
  }
  const pricing = node(
    'p',
    t(
      'Satu gambar dan satu area gratis. Beberapa area, rekaman, serta brief proyek tersedia di simulasi Pro mulai ',
      'One image area is free. Explore multiple areas, recordings and project briefs with simulated Pro from ',
    ) +
      money(plans[0].amount, lang) +
      t(' per bulan.', ' per month.'),
    'notice',
  )
  const details = link(t('Rincian Pro', 'Pro details'), u.pro + '#compare')
  pricing.append(' ', details)
  host.replaceChildren(head, modes, workspace, answer, refine, selection, actions, access, pricing)
  switchMode('cues')
  const stop = onSessionChange(() => close())
  const leave = () => close(true)
  const hide = () => {
    if (document.hidden) cleanup?.pause()
  }
  document.addEventListener('visibilitychange', hide)
  window.addEventListener('pagehide', leave)
  return {
    pause: () => cleanup?.pause(),
    close: () => {
      ended = true
      cleanup?.close()
      picks.length = 0
      stop()
      window.removeEventListener('pagehide', leave)
      document.removeEventListener('visibilitychange', hide)
    },
  }
}
