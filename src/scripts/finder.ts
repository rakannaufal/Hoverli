import { engines, routes, type Locale } from '../lib/shared'
import { resolveRevisions } from '../lib/search-index.mjs'
import { setPreviewImage, pendingPreview } from './preview-image'
import { distinction, patternId } from '../lib/recognition'
import { search, searchReadings, type SearchRecord, type prepareReadings } from '../lib/search'
import { type AuthStatus, type Board, type BoardItem, type Membership, plans, money } from '../lib/pro'
import { actionIcon, el, lang, node, t, copyText } from './dom'
import { hash } from './source'
import { catalogOf, choices, questions, type Candidate, type Inspect } from './compare'
import { deviceMark, galleryIcon } from './gallery-icon'
import { api, message, onSessionChange, withIntent } from './service'
import { downloadBrief } from './brief'
import { mediaPanel } from './reference-panel'
import { allowances, type Balance } from '../lib/credits'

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
  ['scroll', t('Gulir', 'Scrolling')],
  ['grid', t('Susunan kartu', 'Card layout')],
  ['layers', t('Efek kaca', 'Glass')],
  ['palette', t('Warna', 'Color')],
  ['pointer', t('Kursor', 'Pointer')],
  ['loader', t('Memuat', 'Loading')],
  ['type', t('Teks', 'Text')],
  ['vector', t('Ikon', 'Icons')],
  ['image', t('Foto', 'Photos')],
] as const

function recordingSample(item: Candidate, inspect: Inspect) {
  const figure = node('figure', '', 'recording-sample')
  if (!('copy' in item)) return figure
  const poster = node('img')
  poster.alt = ''
  setPreviewImage(poster, item, lang, 0, true)
  const frame = node('div', '', 'sample-frame')
  const play = button(t('Putar contoh', 'Play sample'), async () => {
    await pendingPreview(poster)
    if (!poster.src) return demo.click()
    const video = node('video')
    video.muted = video.playsInline = video.controls = true
    video.ariaLabel = t('Contoh gerak paralaks', 'Sample of parallax motion')
    video.poster = poster.src
    video.src = new URL('preview.mp4', poster.src).href
    frame.replaceChildren(video)
    video.focus({ preventScroll: true })
    const fallback = () => {
      if (!video.isConnected) return
      frame.replaceChildren(poster, play)
      play.textContent = t('Buka demo', 'Open demo')
      play.onclick = () => demo.click()
      play.focus({ preventScroll: true })
    }
    video.onerror = fallback
    void video.play().catch((error) => {
      if (error.name !== 'AbortError') fallback()
    })
  })
  play.prepend(galleryIcon('play', 16))
  frame.append(poster, play)
  const caption = node('figcaption')
  const demo = button(
    t('Coba demo', 'Try demo'),
    () => {
      demo.focus({ preventScroll: true })
      inspect(item)
    },
    'text-link',
  )
  demo.dataset.candidate = item.id
  demo.setAttribute('aria-haspopup', 'dialog')
  demo.append(galleryIcon('forward', 16))
  const name = node('strong', item.name)
  name.append(deviceMark(item))
  caption.append(name, demo)
  figure.append(frame, caption)
  return figure
}

// Reuse the selected button's background so labels and hit targets never move.
function markOption(group: HTMLElement, selected: Element | null) {
  if (group.querySelector('[aria-pressed=true]') === selected) return
  const marker = group.querySelector('.finder-marker') ?? node('i', '', 'finder-marker')
  const from = selected && marker.isConnected ? marker.getBoundingClientRect() : null
  for (const control of group.querySelectorAll('button'))
    control.ariaPressed = String(control === selected)
  if (!selected) return marker.remove()
  for (const animation of marker.getAnimations()) animation.cancel()
  selected.append(marker)
  if (!from?.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const to = marker.getBoundingClientRect()
  if (!to.width || !to.height) return
  const transform = `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width}, ${from.height / to.height})`
  marker.animate([{ transform }, { transform: 'none' }], {
    duration: 260,
    easing: 'cubic-bezier(0.22, 0.8, 0.25, 1)',
  })
}

type Pick = { item: Candidate; reason: string; engine: string }
async function boardItem({ item, reason, engine }: Pick): Promise<BoardItem> {
  const revision =
    'copy' in item
      ? (await resolveRevisions(item.copy[lang].revisions))[item.engines.indexOf(engine)]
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
  resize: (change: () => void) => void,
  loadGuides: () => Promise<ReturnType<typeof prepareReadings>>,
) {
  const catalog = catalogOf([...records.map(({ row }) => row), ...quickGuides.map(({ term }) => term)])
  const title = node('h2', t('Kenali ', 'Identify '))
  title.append(node('em', t('pola', 'patterns')))
  title.tabIndex = -1
  title.id = 'finder-title'
  const head = node('header', '', 'finder-head')
  const intro = node('div')
  const hint = node('p')
  intro.append(title, hint)
  const exit = button('', () => close(), 'icon-btn')
  exit.ariaLabel = exit.title = t('Tutup pembanding', 'Close comparison')
  exit.append(actionIcon('close'))
  const line = node('div', '', 'line')
  line.append(intro, exit)
  const modes = node('div', '', 'finder-modes')
  modes.role = 'group'
  modes.ariaLabel = t('Cara mengenali pola', 'Identification method')
  head.append(line, modes)
  const body = node('div', '', 'finder-body')
  const workspace = node('div', '', 'finder-input')
  const comparison = node('div', '', 'finder-comparison')
  const answer = node('div', '', 'finder-answer')
  answer.id = 'finder-results'
  const announcement = node('span', '', 'sr')
  announcement.role = 'status'
  const correction = node('input')
  correction.type = 'search'
  correction.setAttribute('aria-controls', answer.id)
  correction.maxLength = 160
  correction.autocomplete = 'off'
  correction.placeholder = t('“Ikon jadi silang”', '“Icon turns into an X”')
  const refine = node('label', '', 'refine')
  refine.append(
    node('span', t('Cari pola dari ciri lain', 'Find a pattern by description'), 'sr'),
    galleryIcon('search', 18),
    correction,
  )
  const alternative = node(
    'p',
    t('Atau cari dari cirinya', 'Or describe the effect'),
    'finder-alternative',
  )
  comparison.append(alternative, refine, answer, announcement)
  body.append(workspace, comparison)
  const selection = node('section', '', 'confirmed')
  const access = node('div', '', 'finder-status')
  access.setAttribute('role', 'status')
  const preview = node('div', '', 'recording-preview')
  preview.hidden = true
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
  let currentCue = 0
  let original = { question: '', ids: [] as string[] }
  let intent = 0
  let downloadsVisible = false
  let area = ''
  const references = { image: 0, video: 0 }
  let cleanup: ReturnType<typeof mediaPanel> | undefined
  const picks: Pick[] = []
  const pause = () => {
    preview.querySelector('video')?.pause()
    cleanup?.pause()
  }
  const open: Inspect = (item) => {
    pause()
    inspect(item)
  }
  function markChoices() {
    for (const control of answer.querySelectorAll<HTMLButtonElement>('button[data-choice]')) {
      const chosen = picks.some(({ item }) => item.id === control.dataset.choice)
      control.toggleAttribute('data-chosen', chosen)
      const label = el('span', control)
      label.replaceChildren(
        galleryIcon(chosen ? 'check' : 'plus', 16),
        chosen ? t('Dipilih', 'Selected') : t('Pilih pola', 'Choose'),
      )
    }
  }
  function render(question: string, ids: string[], matches = catalog) {
    const heading = node('h3', question)
    heading.tabIndex = -1
    answer.replaceChildren()
    if (!question) {
      announcement.textContent = ''
      return
    }
    answer.append(heading)
    if (ids.length) {
      answer.append(choices(matches, ids, open, confirm))
      markChoices()
    } else if (matches !== catalog) {
      const clear = button(t('Hapus pencarian', 'Clear search'), () => {
        correction.value = ''
        correction.focus()
        void refineSearch()
      })
      clear.prepend(galleryIcon('again', 17))
      answer.append(clear)
    }
    announcement.textContent = [
      question,
      ...Array.from(answer.querySelectorAll('strong'), (name) => name.textContent),
    ].join(' ')
  }
  function present(question: string, ids: string[], source = '') {
    area = source
    original = { question, ids }
    correction.value = ''
    render(question, ids)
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
  async function unlock(after: () => void, target = access) {
    if (pro) {
      after()
      return
    }
    if (checking) return
    checking = true
    const ticket = ++intent
    target.textContent = t('Memeriksa akses Pro…', 'Checking Pro access…')
    try {
      const info = await api<AuthStatus>('auth/status')
      if (ended || ticket !== intent) return
      const sub = info.signedIn ? await api<Membership>('me/subscription') : null
      if (ended || ticket !== intent) return
      if (!sub?.active) {
        const offer = link(t('Lihat paket Pro', 'View Pro plans'), choiceLink(u.pro))
        if (target === access) {
          target.replaceChildren(
            node('p', t('Fitur ini memerlukan Pro aktif.', 'This feature requires Pro access.')),
            offer,
          )
        } else {
          offer.className = 'action primary'
          target.replaceChildren(offer)
        }
        if (info.mode !== 'disabled' && !info.signedIn)
          target.append(link(t('Masuk', 'Sign in'), choiceLink(u.login)))
        if (target === access) access.scrollIntoView({ block: 'nearest' })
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
      if (ticket === intent && !ended) {
        target.replaceChildren(
          node('p', message(error)),
          button(t('Coba lagi', 'Retry'), () => unlock(after, target)),
        )
      }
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
    markChoices()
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
    heading.prepend(galleryIcon('check', 22))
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
      remove.prepend(galleryIcon('trash', 17))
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
        const usage = node('p', detail)
        usage.prepend(node('strong', t('Contoh penggunaan', 'Where to use it')))
        row.append(node('p', summary), usage)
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
          if (!buttons.childElementCount) copy.className = 'action primary'
          copy.prepend(galleryIcon('copy', 17))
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
            'Saat disimpan, judul, pola, teknologi, dan arahan masuk ke papan privat di akunmu. Foto dan video tetap di perangkatmu.',
            'Saving adds the title, patterns, technologies and directions to a private board in your account. Photos and videos stay on your device.',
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
    markCue()
    if (!text) {
      render(original.question, original.ids)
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
    render(
      ids.length
        ? t('Cocok dengan yang ini?', 'Does one of these fit?')
        : t('Belum ada yang cocok. Coba ciri yang lain.', 'No match yet. Try another clue.'),
      ids,
      found,
    )
  }
  correction.oninput = refineSearch
  const menu = node('div', '', 'finder-cues')
  menu.role = 'group'
  menu.ariaLabel = t('Ciri yang terlihat', 'Visible clues')
  function markCue() {
    markOption(menu, correction.value.trim() ? null : menu.children.item(currentCue))
  }
  function showCue(index: number) {
    const group = questions[index]
    if (!group) return
    currentCue = index
    present(group.question, Object.keys(group.options))
    markCue()
  }
  for (const [i, [icon, subject]] of subjects.entries()) {
    const cue = button(subject, () => showCue(i))
    cue.setAttribute('aria-controls', answer.id)
    cue.prepend(galleryIcon(icon))
    menu.append(cue)
  }
  function mediaArtwork() {
    const photos = node('div', '', 'media-photos')
    photos.ariaHidden = 'true'
    for (const id of ['E11', 'E09', 'A05']) {
      const item = catalog.get(id)
      if (!item || !('copy' in item)) continue
      const image = node('img')
      image.draggable = false
      image.alt = ''
      setPreviewImage(image, item, lang)
      photos.append(image)
    }
    return photos
  }
  function showPreview(canLogin: boolean) {
    const sample = catalog.get('A05')
    const copy = node('div', '', 'recording-copy')
    const tag = node('strong', t('Contoh gratis', 'Free sample'))
    tag.prepend(galleryIcon('timeline', 19))
    const offer = node('div', '', 'finder-status group')
    offer.role = 'status'
    copy.append(
      tag,
      node('h3', t('Kenali gerak dari rekaman layar', 'Identify motion in screen recordings')),
      node(
        'p',
        t(
          'Coba rekaman bawaan tanpa kredit. Akun gratis mendapat dua analisis rekaman setiap bulan.',
          'Try the included clip without credits. Free accounts get two recording checks per month.',
        ),
      ),
      offer,
      node(
        'small',
        t('Paket Pro mulai ', 'Pro plans from ') +
          money(plans[0].amount, lang) +
          t(' per bulan.', ' per month.'),
      ),
    )
    preview.replaceChildren(copy)
    if (sample) preview.prepend(recordingSample(sample, open))
    preview.hidden = false
    body.hidden = summary.hidden = pricing.hidden = true
    offer.append(
      button(
        t('Analisis contoh', 'Analyze sample'),
        () => {
          pause()
          preview.hidden = true
          preview.replaceChildren()
          body.hidden = summary.hidden = false
          mountMedia('video', null, canLogin)
        },
        'action primary',
      ),
    )
    offer.append(link(t('Rincian Pro', 'Pro details'), u.pro))
    if (canLogin) offer.append(link(t('Masuk', 'Sign in'), withIntent(u.login, { identify: 'video' })))
  }
  function mountMedia(next: 'video' | 'image', credits: Balance | null, canLogin: boolean) {
    workspace.replaceChildren()
    if (!credits && canLogin) {
      const signin = link(
        t('Masuk dan pilih berkas sendiri', 'Sign in to use your file'),
        withIntent(u.login, { identify: next }),
      )
      signin.className = 'action primary'
      workspace.append(signin)
    }
    const sample = async () => {
      const item = catalog.get(next === 'video' ? 'A05' : 'E11')
      if (!item || !('copy' in item)) throw Error('missing')
      const image = node('img')
      setPreviewImage(image, item, lang, 0, true)
      await pendingPreview(image)
      if (!image.src) throw Error('missing')
      const url = next === 'video' ? new URL('preview.mp4', image.src) : image.src
      const response = await fetch(url, { credentials: 'omit', redirect: 'error' })
      if (!response.ok) throw Error('missing')
      return new File([await response.blob()], 'sample', {
        type: next === 'video' ? 'video/mp4' : 'image/webp',
      })
    }
    cleanup = mediaPanel(
      workspace,
      next === 'video',
      present,
      () => pro,
      unlock,
      references,
      mediaArtwork(),
      credits,
      credits ? undefined : sample,
    )
  }
  async function openMedia(next: 'video' | 'image', ticket: number) {
    const waiting = node('p', t('Memeriksa kredit…', 'Checking credits…'))
    waiting.role = 'status'
    workspace.append(waiting)
    try {
      const info = await api<AuthStatus>('auth/status')
      if (ended || intent !== ticket) return
      const credits = info.signedIn && !info.recognitionPaused ? await api<Balance>('me/credits') : null
      if (ended || intent !== ticket) return
      waiting.remove()
      pro = credits?.tier === 'pro'
      drawSelection()
      const canLogin = info.mode !== 'disabled' && !info.recognitionPaused
      if (!credits && next === 'video') return showPreview(canLogin)
      mountMedia(next, credits, canLogin)
    } catch (error) {
      if (ended || intent !== ticket) return
      workspace.replaceChildren(
        node('p', message(error)),
        button(t('Coba lagi', 'Retry'), () => switchMode(next)),
      )
    }
  }
  function switchMode(next: string) {
    intent++
    checking = false
    if (!saving && !downloadsVisible) access.replaceChildren()
    markOption(modes, modes.querySelector(`button[value="${next}"]`))
    hint.textContent =
      next === 'cues'
        ? t(
            'Belum tahu nama efeknya? Pilih ciri dan bandingkan contohnya.',
            'Know the effect but not its name? Choose a clue and compare examples.',
          )
        : next === 'image'
          ? t(
              'Pilih area untuk menemukan pola yang mirip. Ubah konteks tanpa kredit tambahan.',
              'Select an area to find similar patterns. Refine the context at no extra cost.',
            )
          : t('Gunakan rekaman berdurasi hingga 15 detik.', 'Use a recording up to 15 seconds long.')
    pricing.hidden = next !== 'cues'
    if (!preview.hidden) {
      pause()
      preview.replaceChildren()
      preview.hidden = true
      body.hidden = summary.hidden = false
    }
    cleanup?.close()
    cleanup = undefined
    mode = next
    body.dataset.mode = mode
    workspace.replaceChildren()
    if (mode === 'cues') {
      workspace.append(menu)
      showCue(currentCue)
    } else {
      present('', [])
      void openMedia(mode === 'video' ? 'video' : 'image', intent)
    }
  }
  for (const [key, label, icon] of [
    ['cues', t('Pilih ciri', 'Clues'), 'filter'],
    ['image', t('Gambar', 'Image'), 'image'],
    ['video', t('Rekaman', 'Recording'), 'play'],
  ] as const) {
    const control = button(label, () => {
      if (control.ariaPressed !== 'true') resize(() => switchMode(key))
    })
    control.value = key
    control.prepend(galleryIcon(icon, 18))
    modes.append(control)
  }
  const pricing = node(
    'p',
    t(
      `Gratis setiap bulan · ${allowances.free.image} gambar dan ${allowances.free.video} rekaman. Pro · ${allowances.pro.image} gambar dan ${allowances.pro.video} rekaman mulai `,
      `Free each month · ${allowances.free.image} images and ${allowances.free.video} recordings. Pro · ${allowances.pro.image} images and ${allowances.pro.video} recordings from `,
    ) +
      money(plans[0].amount, lang) +
      t(' per bulan.', ' per month.'),
    'notice',
  )
  const details = link(t('Rincian Pro', 'Pro details'), u.pro + '#compare')
  pricing.prepend(galleryIcon('info', 17))
  pricing.append(' ', details)
  const summary = node('div', '', 'finder-summary')
  summary.append(selection, actions)
  host.replaceChildren(head, preview, body, summary, access, pricing)
  const requested = new URLSearchParams(location.search).get('identify')
  switchMode(requested === 'image' || requested === 'video' ? requested : 'cues')
  const stop = onSessionChange(() => close())
  const leave = () => close(true)
  const hide = () => {
    if (document.hidden) pause()
    else void cleanup?.refresh()
  }
  const onPlay = (event: Event) => {
    if (event.target instanceof HTMLVideoElement && !host.contains(event.target)) pause()
  }
  document.addEventListener('play', onPlay, true)
  document.addEventListener('visibilitychange', hide)
  window.addEventListener('pagehide', leave)
  return {
    pause,
    close: () => {
      ended = true
      pause()
      cleanup?.close()
      picks.length = 0
      stop()
      document.removeEventListener('play', onPlay, true)
      window.removeEventListener('pagehide', leave)
      document.removeEventListener('visibilitychange', hide)
    },
  }
}
