import { proEnabled } from '../lib/features.mjs'
import { compareControl } from './compare-control'
import { deviceMark, recommendationFor } from './gallery-icon'
import {
  routes,
  other,
  shapeFor,
  engineNames,
  exampleTitle,
  pageTitle,
  PAGE_SIZE,
  pageNumbers,
  isTerm,
  type Reading,
  type TermEntry,
  type Row,
  type Detail,
  type Tab,
  type Implementation,
} from '../lib/shared'
import type { Facet, Filters, prepare, prepareReadings } from '../lib/search'
import {
  eligibleProfiles,
  hasProjectFilters,
  loadProjects,
  projectKeys,
  projectProfiles,
  recommend,
  type Profile,
} from '../lib/project-data'
import { patternKey, organize, sections, type Listing } from '../lib/gallery-list'
import { unpackIndex, loadIndex, loadVersion, hasRevisions } from '../lib/search-index.mjs'
import { setPreviewImage, watchCardImages } from './preview-image'
import {
  all,
  el,
  t,
  lang,
  node,
  feedback,
  plainClick,
  safeID,
  dataAttr,
  actionIcon,
  copyText,
  resetCopy,
} from './dom'
import { dispose, renderPreview, syncPreview } from './preview'
import { cardPreview } from './card-preview'
import { revealResults } from './interaction'
import { source, cancelCode, hash } from './source'
import { patternId, shortBrief } from '../lib/recognition'
import { simpleText } from '../lib/shared'
import finderCSS from '../styles/finder.css?url'
import comparisonCSS from '../styles/demo-comparison.css?url&no-inline'
import suggestionsCSS from '../styles/compare.css?url&no-inline'

const urls = routes(lang),
  alternate = routes(other(lang)),
  box = el('.gallery')
const list = el('#results'),
  pages = el('#pages'),
  viewer = el<HTMLDialogElement>('#viewer')
// Finder comparisons and gallery results share a single preview player.
const stopClip = cardPreview(el('.list-area'))
const panel = el('#detail'),
  switching = el('#switching'),
  pendingTitle = el('#pending-title'),
  pendingStatus = el('#pending-status'),
  pendingFeedback = el('#pending-feedback'),
  retry = el('#retry')
const input = el<HTMLInputElement>('#search'),
  sort = el<HTMLSelectElement>('#sort')
const selector = el<HTMLSelectElement>('#implementation')
const ready = JSON.parse(el('#initial').textContent || '') as Detail
const tabs = all<HTMLButtonElement>('[data-tab]'),
  tabNames: Tab[] = ['preview', 'code', 'usage']
const dialog = el<HTMLDialogElement>('#filter-dialog'),
  form = el<HTMLFormElement>('#filter-form'),
  wide = el('#wide')
const pickers = all<HTMLInputElement>('input', form)
const menus = all<HTMLButtonElement>('[data-facet]', box)
const filterButton = el('#filters')
const filterLabel = filterButton.title
const bookmark = el<HTMLButtonElement>('#save'),
  queryStatus = el('#query-status')
const params = new URLSearchParams(location.search)
const firstPage = Number(box.dataset.page)
const preset = box.dataset.category || ''
const initialTab = params.get('tab') as Tab
const labels = new Map(
  pickers.map((c) => [
    c.name + ':' + c.value,
    c.labels?.[0]?.querySelector('span')?.textContent || c.value,
  ]),
)
const label = (key: Facet, value: string) => labels.get(key + ':' + value) ?? value
const heading = el('#gallery-title')
const translation = el<HTMLAnchorElement>('[data-lang]')
const exampleLanguage = el<HTMLAnchorElement>('#example-lang')
const template = el<HTMLAnchorElement>(
  'a.result[data-version]',
  document.querySelector<HTMLTemplateElement>('#demo-template')?.content ?? list,
).cloneNode(true) as HTMLAnchorElement
// Don't issue a request for the original card while cloning each result.
el('img', template).removeAttribute('src')
watchCardImages(list)
const readingTemplate = el<HTMLAnchorElement>('a', el<HTMLTemplateElement>('#reading-template').content)
const formats = all<HTMLButtonElement>('[data-format]')
type Format = 'demo' | 'text'
let format: Format = el('[data-format=text]').getAttribute('aria-pressed') === 'true' ? 'text' : 'demo'
let readingDetail: Reading | undefined
let guides: ReturnType<typeof prepareReadings> = []
let quickGuides: ReturnType<typeof prepareReadings> = []
const availableGuides = () => (guides.length ? guides : quickGuides)
function primary(detail: Detail) {
  const first = detail.implementations[0]
  if (!first) throw Error('Missing example implementation')
  return first
}
let current = ready,
  impl: Implementation = primary(current)
let tab: Tab = tabNames.includes(initialTab) ? initialTab : 'preview'
let filters: Filters = preset ? { letter: [preset] } : {}
let page = firstPage
let rows: Row[] = [],
  records: ReturnType<typeof prepare> = []
let versionFiles: string[] = []
let listing: Listing<Row | Reading> = { items: [], groups: [] }
const loading: Partial<Record<Format, Promise<void>>> = {}
// The initial page and individual examples work without the search dictionary.
// Fetch the ranking code alongside the first index, sharing it across both formats.
let lookup: typeof import('../lib/search')
const counts: Record<string, number> = JSON.parse(dataAttr(box, 'counts'))
const hasIndex = (kind: Format) => (kind === 'demo' ? records.length > 0 : guides.length > 0)
let request: AbortController | undefined
let generation = 0,
  searchID = 0
let active = current.id
let pendingEngine = ''
let fromList = false
let saved: string[] = []
let savedKey: string | undefined
let sessionCheck = 0
let watchingSession = false
const resumeToken = location.hash.match(/^#bookmark=([a-f0-9-]{36})$/)?.[1]
function sessionHint() {
  try {
    return document.cookie.split('; ').includes('guide_active=1')
  } catch {
    return false
  }
}
const bookmarksReady =
  !bookmark.hidden && (resumeToken || sessionHint() || location.hash === '#saved')
    ? refreshBookmarks(resumeToken)
    : undefined
let version = dataAttr(box, 'version')
const isDetail = () => box.classList.contains('is-detail')
const index = (kind: Format = format) => {
  if (!loading[kind]) {
    list.setAttribute('aria-busy', 'true')
    queryStatus.hidden = true
    // Keep the count in place for quick requests. Slow ones reuse its space.
    const pending = window.setTimeout(() => {
      if (kind !== format) return
      queryStatus.textContent = t('Memuat…', 'Loading…')
      queryStatus.hidden = false
    }, 160)
    const fetchIndex = async (key: string) => {
      const response = await fetch(dataAttr(box, key))
      if (!response.ok) throw Error()
      return response.json()
    }
    loading[kind] = Promise.all([
      import('../lib/search'),
      kind === 'demo' ? loadIndex(dataAttr(box, 'index')) : fetchIndex('terms'),
      bookmarksReady,
    ])
      .then(([module, fields]) => {
        lookup = module
        const terms: TermEntry[] = kind === 'text' ? fields : fields?.facts
        if (
          !Array.isArray(terms) ||
          (kind === 'text' ? terms.length !== Number(box.dataset.termCount) : !terms.length) ||
          !terms.every(
            (term) =>
              Array.isArray(term) &&
              [3, 6].includes(term.length) &&
              isTerm(term[0]) &&
              term.every((value) => typeof value === 'string' && value.trim()),
          )
        )
          throw Error()
        if (kind === 'text') {
          guides = lookup.prepareReadings(terms, (letter) => label('letter', letter))
          return
        }
        const data: Row[] = unpackIndex(fields, lang)
        if (
          !Array.isArray(data) ||
          data.length !== Number(box.dataset.total) ||
          !data.every(
            (r) =>
              safeID(r.id) &&
              Array.isArray(fields.versions) &&
              hasRevisions(r.copy[lang].revisions, r.engines.length) &&
              labels.has('component:' + r.component) &&
              labels.has('topic:' + r.topic),
          )
        )
          throw Error()
        rows = data
        versionFiles = fields.versions
        records = lookup.prepare(rows, terms)
        quickGuides = lookup.prepareReadings(terms, (letter) => label('letter', letter))
      })
      .catch((error) => {
        delete loading[kind]
        throw error
      })
      .finally(() => {
        window.clearTimeout(pending)
        if (kind !== format && loading[format] && !hasIndex(format)) return
        list.removeAttribute('aria-busy')
        queryStatus.hidden = true
      })
  }
  return loading[kind]
}
function indexError(repeat: () => void = () => find()) {
  const btn = node('button', t('Coba lagi', 'Try again'), 'text-link')
  btn.onclick = repeat
  queryStatus.replaceChildren(
    document.createTextNode(t('Hasil belum diperbarui. ', 'Results could not be updated. ')),
    btn,
  )
  queryStatus.hidden = false
}
function state() {
  return {
    guides: true,
    query: input.value,
    format,
    filters,
    page,
    sort: sort.value,
    id: active,
    version,
    tab,
    engine: panel.hidden ? pendingEngine : impl.engine,
    detail: isDetail(),
    fromList,
    scroll: scrollY,
    focus: (document.activeElement as HTMLElement)?.closest<HTMLElement>('[data-id]')?.dataset.id,
    comparison: !!document.activeElement?.closest('#suggested'),
    finder: !!document.activeElement?.closest('#finder'),
  }
}
type SavedView = ReturnType<typeof state>
let saveTimer = 0
// Commit ordinary navigation synchronously so a reload opens the visible page.
// Throttle only sustained bursts, leaving history capacity for opening details.
const historyInterval = 420
const historyBurst = 12
let nextListWrite = 0
function cancelSave() {
  window.clearTimeout(saveTimer)
  saveTimer = 0
}
function stash() {
  cancelSave()
  history.replaceState(state(), '', isDetail() ? undefined : listTarget())
}
// Keep filtering synchronously, but group edits that stay on the same URL.
// WebKit limits history operations even when they only replace the current entry.
function saveSoon() {
  cancelSave()
  saveTimer = window.setTimeout(stash, 200)
}
addEventListener('pagehide', () => {
  if (saveTimer) stash()
})
const href = (route = urls) =>
  readingDetail
    ? route.term(readingDetail.id)
    : route.detail(current.id, tab, impl === current.implementations[0] ? '' : impl.engine)
function pageURL(n: number, route = urls) {
  if (viewingV8()) return route.list(n) + '#v8'
  const letter = filters.letter?.length === 1 && filters.letter[0]
  // Keep existing static URLs while numbering each format from one.
  if (format === 'text') {
    const demos = letter ? (counts[letter] ?? 0) : Number(box.dataset.total)
    n += Math.ceil(demos / PAGE_SIZE)
  }
  return letter ? route.category(letter, n) : route.list(n)
}
// Only the public collection gets a shareable URL. Keep arbitrary queries and
// personal filters out of links and server logs.
function viewingV8() {
  return (
    format === 'demo' &&
    input.value.trim().toLowerCase() === 'v8' &&
    !Object.values(filters).some((values) => values?.length)
  )
}
function listTarget() {
  if (viewingV8()) return pageURL(page)
  if (
    location.hash === '#saved' &&
    filters.saved?.length &&
    !input.value &&
    page === 1 &&
    Object.values(filters).filter((values) => values?.length).length === 1
  )
    return pageURL(1) + '#saved'
  return (
    pageURL(page) +
    (filters.letter?.length !== 1 && page === 1 && location.hash === '#search' ? '#search' : '')
  )
}
function listLinks(updateHistory = true) {
  const letter = filters.letter?.length === 1 ? filters.letter[0] : undefined
  const category = letter && label('letter', letter)
  const galleryName =
    format === 'text' ? t('Kamus pola', 'Pattern glossary') : t('Galeri pola', 'Pattern gallery')
  const name = category || t('Galeri pola', 'Pattern gallery')
  if (heading.textContent !== name) heading.textContent = name
  if (isDetail()) return
  const title = pageTitle(
    (category || galleryName) +
      (category && format === 'text' ? ' · ' + galleryName : '') +
      (page > 1 ? ' · ' + page : ''),
  )
  if (document.title !== title) document.title = title
  const translated = pageURL(page, alternate)
  if (translation.getAttribute('href') !== translated) translation.href = translated
  if (!updateHistory) return
  const target = listTarget()
  if (location.pathname + location.search + location.hash === target) return saveSoon()
  cancelSave()
  // Burst pagination can exceed WebKit's history budget. Keep the latest view and
  // always flush it before pushing a detail entry, even during fast filtering.
  const commit = () => {
    saveTimer = 0
    nextListWrite = Math.max(nextListWrite, performance.now()) + historyInterval
    history.replaceState(state(), '', target)
  }
  const remaining = nextListWrite - (historyBurst - 1) * historyInterval - performance.now()
  if (remaining <= 0) commit()
  else saveTimer = window.setTimeout(commit, remaining)
}
function link() {
  if (!isDetail()) {
    listLinks()
    return
  }
  cancelSave()
  if (!active || panel.hidden) return
  document.title = pageTitle(
    readingDetail ? readingDetail.name : exampleTitle(lang, current.name, current.title),
  )
  translation.href = exampleLanguage.href = href(alternate)
  history.replaceState(state(), '', href())
}
let typedEngine = ''
let recommendations = new Map<string, Profile>()
function preferredEngine(engines?: string[], id = '') {
  if (id && recommendations.has(id)) return recommendations.get(id)?.engine
  if (id && hasProjectFilters(filters)) return eligibleProfiles(id, filters, typedEngine)[0]?.engine
  if (typedEngine && engines?.includes(typedEngine)) return typedEngine
  return filters.engines?.find((engine) => engines?.includes(engine))
}
function resultHref(id: string, engines?: string[]) {
  const preferred = preferredEngine(engines, id)
  return urls.detail(id, 'preview', preferred && preferred !== engines?.[0] ? preferred : '')
}
function hidePanel(status: string, name = '', scenario = '') {
  resetCopy(el('#share'))
  generation++
  request?.abort()
  if (!panel.hidden) {
    dispose()
    cancelCode()
    panel.hidden = true
    switching.hidden = false
    viewer.setAttribute('aria-labelledby', 'pending')
  }
  if (!retry.hidden) retry.hidden = true
  pendingFeedback.hidden = true
  pendingFeedback.replaceChildren()
  if (name) {
    const title = node('strong', name)
    title.lang = 'en'
    pendingTitle.replaceChildren(title, scenario ? ' · ' + scenario : '')
  } else pendingTitle.replaceChildren()
  pendingStatus.textContent = status
}
function marks() {
  const selected = saved.includes(current.id)
  bookmark.setAttribute('aria-pressed', String(selected))
  bookmark.title = selected
    ? t('Hapus dari tersimpan', 'Remove bookmark')
    : savedKey
      ? t('Simpan di perangkat', 'Save on this device')
      : t('Masuk untuk menyimpan', 'Sign in to bookmark')
  bookmark.setAttribute(
    'aria-label',
    savedKey ? t('Simpan di perangkat', 'Save on this device') : bookmark.title,
  )
  el('.pinned-actions').hidden = !selected
  const selection = '?add=' + current.id + '&impl=' + impl.engine
  const board = document.querySelector<HTMLAnchorElement>('#add-board')
  if (board) board.href = urls.account + selection
  el<HTMLAnchorElement>('#correction-link').href =
    urls.about + '?example=' + current.id + '&impl=' + impl.engine + '#correction'
}
function summary(profile: Profile) {
  return [
    ...profile.project.map((p) => label('project', p)),
    ...profile.style.map((s) => label('style', s)),
    ...profile.intensity.map((v) => label('intensity', v)),
    Math.ceil(profile.bytes / 1024) + ' KiB',
  ].join(' · ')
}
async function usageFacts(id: string, engine: string) {
  const host = el('#project-fit')
  host.hidden = true
  try {
    await loadProjects()
  } catch {
    return
  }
  if (readingDetail || tab !== 'usage' || current.id !== id || impl.engine !== engine) return
  const profile = projectProfiles(id).find((p) => p.engine === engine)
  if (!profile) return
  const devices = profile.tested.map((d) => label('device', d)).join(', ')
  host.replaceChildren(
    node('strong', summary(profile)),
    node(
      'small',
      profile.project.length
        ? t(
            'Tinjauan visual untuk desain. Periksa lisensi sebelum publikasi.',
            'Visual design review. Check licensing before publishing.',
          )
        : t('Proyek dan gaya belum ditinjau.', 'Project and style awaiting review.'),
    ),
    node(
      'small',
      t(
        'Estimasi gerak dari pratinjau. Ukuran versi bahasa terbesar, bukan ukuran kelancaran.',
        'Motion estimated from preview. Largest language build shown. File size does not measure smoothness.',
      ),
    ),
    node(
      'small',
      devices
        ? t('Kontrol awal diuji di Chromium · ', 'Initial control tested in Chromium · ') + devices
        : t(
            'Kontrol belum terverifikasi pada perangkat uji.',
            'Controls not yet verified on test devices.',
          ),
    ),
  )
  host.hidden = false
}
function paint() {
  resetCopy(el('#share'))
  dispose()
  cancelCode()
  tabs.forEach((btn) => {
    const on = btn.dataset.tab === tab
    btn.tabIndex = on ? 0 : -1
    btn.setAttribute('aria-selected', String(on))
    el('#' + btn.dataset.tab).hidden = !on
  })
  if (tab === 'preview') renderPreview(current, impl)
  if (tab === 'code') void source(current, impl)
  if (tab === 'usage' && import.meta.env.PUBLIC_PROJECT_FILTERS !== '0')
    void usageFacts(current.id, impl.engine)
  feedback('')
}
function selectTab(next: Tab) {
  if (tab !== next) {
    tab = next
    paint()
    viewer.scrollTop = 0
    if (!fromList) window.scrollTo(0, 0)
  }
  link()
}
function updateStep() {
  if (!active) return
  const visible = listing.items
  // Before the index is needed, the server-rendered page is the only list in memory.
  const local = all('a.result', list).findIndex((r) => r.dataset.id === active)
  const pos = visible.length
    ? visible.findIndex((r) => r.id === active)
    : local < 0
      ? -1
      : (page - 1) * PAGE_SIZE + local
  const length = visible.length || Number(box.dataset.listSize)
  for (const btn of all<HTMLButtonElement>('[data-step]')) {
    const target = pos + Number(btn.dataset.step)
    btn.disabled = pos < 0 || target < 0 || target >= length
  }
  const back = el<HTMLAnchorElement>('#back')
  const parent = safeID(active) ? patternKey(active) : active
  back.href = fromList ? pageURL(page) : urls.category(parent.charAt(0).toUpperCase())
  back.title = fromList
    ? t('Tutup dan kembali ke hasil', 'Close and return to results')
    : t('Kembali ke kategori', 'Back to category')
  back.setAttribute('aria-label', back.title)
}
function showMeaning(item: Reading | Detail) {
  const manual = el<HTMLTextAreaElement>('#brief-copy')
  const status = el('#brief-message')
  manual.value = status.textContent = ''
  manual.hidden = true
  for (const id of ['#copy-name', '#copy-brief']) {
    const button = el<HTMLButtonElement>(id)
    resetCopy(button)
    button.onclick = async () => {
      const text = id === '#copy-name' ? item.name : shortBrief(item, lang, location.origin, impl.engine)
      const result = await copyText(
        button,
        text,
        () => (readingDetail ?? current) === item && viewer.open,
      )
      if (result === 'stale') return
      manual.hidden = result !== 'manual'
      if (result === 'manual') {
        manual.value = text
        manual.focus()
        manual.select()
      }
      status.textContent =
        result === 'manual'
          ? t('Pilih teks dan salin.', 'Select the text and copy it.')
          : t('Tersalin.', 'Copied.')
    }
  }
  const code = 'pattern' in item ? item.pattern : item.id
  el('#term-code').textContent = code + ' · ' + label('letter', item.letter)
  el('#term-alias').textContent = item.alias
  el('#term-alias').hidden = lang !== 'id' || item.alias === item.name
  el('#description').textContent = item.description
  el('#term-application').textContent = item.application
  el('#term-technique').textContent = item.technique
}
function recordUsage(event: string) {
  if (
    import.meta.env.PUBLIC_USAGE_METRICS !== '1' ||
    navigator.doNotTrack === '1' ||
    ('globalPrivacyControl' in navigator && navigator.globalPrivacyControl)
  )
    return
  void fetch('/api/usage', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-guide': '1' },
    body: JSON.stringify({ event }),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    redirect: 'error',
    signal: AbortSignal.timeout(4000),
  }).catch(() => {})
}
function show(detail: Detail, engine: string) {
  readingDetail = undefined
  viewer.classList.remove('reading')
  el('#usage').setAttribute('role', 'tabpanel')
  el('#usage').setAttribute('aria-labelledby', 'tab-usage')
  current = detail
  active = detail.id
  const match = current.implementations.find((m) => m.engine === engine)
  impl = match || primary(current)
  panel.hidden = false
  switching.hidden = true
  viewer.setAttribute('aria-labelledby', 'pattern-name scenario')
  el('#pattern-name').textContent = current.name
  el('#scenario').textContent = current.title
  showMeaning(current)
  const fit = recommendationFor(current)
  el('#device-label').textContent = fit.label
  el('#device-reason').textContent = fit.reason
  for (const mark of all('#device-fit .device-mark, [data-usage] .device-mark'))
    mark.replaceWith(deviceMark(current))
  el('#related').hidden = !['B01', 'B02', 'B105', 'B196', 'B04'].includes(current.pattern)
  for (const field of all('[data-field]'))
    field.textContent = current[field.dataset.field as 'why' | 'caution' | 'alt' | 'access' | 'where']
  selector.replaceChildren(
    ...current.implementations.map((m) => new Option(m.label, m.engine, false, m === impl)),
  )
  selector.hidden = current.implementations.length === 1
  el('#single-tech').hidden = !selector.hidden
  el('#single-tech').textContent = impl.label
  updateStep()
  paint()
  marks()
  if (engine && !match)
    feedback(
      t(
        'Implementasi ini tidak tersedia. Versi utama ditampilkan.',
        'This implementation is unavailable. Showing the default.',
      ),
    )
}
function focusDetail(target = el('#pattern-name')) {
  target.focus({ preventScroll: true })
  viewer.scrollTop = 0
  if (!fromList) window.scrollTo(0, 0)
}
type Options = {
  push?: boolean
  focus?: boolean
  engine?: string
  restoring?: boolean
}
async function select(id: string, revision: string, opts: Options = {}) {
  const guide = isTerm(id) ? availableGuides().find((g) => g.term.id === id)?.term : undefined
  if (!guide && (!safeID(id) || (revision && !/^[0-9a-f]{12}$/.test(revision)))) return
  const row = listing.items.find((r) => r.id === id) ?? rows.find((r) => r.id === id)
  const versions = row && 'engines' in row ? row.engines : undefined
  const engine = opts.engine ?? preferredEngine(versions, id) ?? ''
  const choice = engine === versions?.[0] ? '' : engine
  const anchor = list.querySelector<HTMLAnchorElement>(`a.result[data-id="${id}"]`)
  if (opts.push) {
    ++searchID
    // WebKit needs a focused opener to release modal focus on pointer dismissal.
    if (!document.activeElement?.closest('[data-candidate]')) anchor?.focus({ preventScroll: true })
    stopClip()
    cancelSave()
    history.replaceState({ ...state(), focus: anchor?.dataset.id ?? id }, '', listTarget())
    fromList = true
    history.pushState(
      { ...state(), id, version: revision, detail: true, engine },
      '',
      guide ? urls.term(id) : urls.detail(id, tab, choice),
    )
    box.classList.add('is-detail')
  }
  // Name the selection from the local list. Only verified metadata can enable its actions.
  const name = row?.name ?? anchor?.querySelector('strong')?.textContent ?? ''
  const scenario =
    row && 'copy' in row
      ? row.copy[lang].title
      : (anchor?.querySelector('.result-scenario')?.textContent ?? '')
  hidePanel(t('Menyiapkan contoh…', 'Loading example…'), name, scenario)
  const sequence = generation
  active = id
  readingDetail = guide
  viewer.classList.toggle('reading', !!guide)
  version = revision
  pendingEngine = engine
  list.querySelector('a.result[aria-current]')?.removeAttribute('aria-current')
  anchor?.setAttribute('aria-current', 'true')
  updateStep()
  if (isDetail()) {
    translation.href = exampleLanguage.href = guide
      ? alternate.term(id)
      : alternate.detail(id, tab, choice)
    document.title = pageTitle(
      name && scenario
        ? exampleTitle(lang, name, scenario)
        : pendingTitle.textContent || pendingStatus.textContent || '',
    )
  }
  if (!viewer.open) {
    if (fromList) viewer.showModal()
    else viewer.show()
  }
  if (guide) {
    el('#project-fit').hidden = true
    panel.hidden = false
    switching.hidden = true
    viewer.setAttribute('aria-labelledby', 'pattern-name')
    el('#pattern-name').textContent = guide.name
    showMeaning(guide)
    for (const btn of tabs) el('#' + btn.dataset.tab).hidden = btn.dataset.tab !== 'usage'
    el('#usage').removeAttribute('role')
    el('#usage').removeAttribute('aria-labelledby')
    feedback('')
    if (!opts.restoring) link()
    if (opts.focus) focusDetail()
    return
  }
  const pending = el('#pending')
  if (opts.focus) focusDetail(pending)
  request = new AbortController()
  try {
    if (!revision) {
      const position = rows.findIndex((item) => item.id === id)
      revision = await loadVersion(versionFiles, position, request.signal, lang, id)
      if (sequence !== generation) return
      version = revision
    }
    if (isDetail() && !opts.restoring && !opts.push)
      history.replaceState(state(), '', urls.detail(id, tab, choice))
    let detail = ready
    if (id !== ready.id || version !== box.dataset.version) {
      const res = await fetch(`/library/${lang}/${id}/${version}.json`, {
        signal: request.signal,
      })
      if (!res.ok) throw Error()
      const text = await res.text()
      if ((await hash(text)).slice(0, 12) !== revision) throw Error()
      detail = JSON.parse(text)
    }
    if (sequence !== generation) return
    if (
      detail.id !== id ||
      detail.locale !== lang ||
      !detail.implementations.every((m) => /^[0-9a-f]{12}$/.test(m.revision))
    )
      throw Error()
    const moveFocus = opts.focus && document.activeElement === pending
    show(detail, engine)
    if (opts.push && !opts.restoring) recordUsage('demo:' + id)
    if (!opts.restoring) link()
    if (moveFocus) focusDetail()
    else if (!opts.restoring && isDetail()) {
      el('#announcement').textContent = detail.name + ', ' + detail.title
    }
  } catch {
    if (sequence !== generation) return
    pendingStatus.textContent = t(
      'Contoh gagal dimuat. Periksa koneksi.',
      'This example could not load. Check your connection.',
    )
    retry.hidden = false
    retry.onclick = () => select(id, revision, { ...opts, push: false, focus: true })
  }
}
function matchingEngines(row: Row) {
  const recommended = recommendations.get(row.id)
  if (recommended) return [recommended.engine]
  if (hasProjectFilters(filters))
    return eligibleProfiles(row.id, filters, typedEngine).map((p) => p.engine)
  if (typedEngine && row.engines.includes(typedEngine)) return [typedEngine]
  const selected = filters.engines
  return selected?.length ? row.engines.filter((engine) => selected.includes(engine)) : row.engines
}
const finder = el('#finder')
const finderSlot = el('.finder-slot')
const identify = document.querySelector<HTMLButtonElement>('#identify')
const suggested = el('#suggested')
let discover: ReturnType<typeof import('./finder').startFinder> | undefined
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
let fold: Animation | undefined
const styles = new Map<string, Promise<void>>()

// Astro hoists static CSS imports from the lazy module into every gallery page.
function loadStyles(url: string) {
  const loaded = styles.get(url)
  if (loaded) return loaded
  const ready = new Promise<void>((resolve, reject) => {
    const link = node('link')
    link.rel = 'stylesheet'
    link.href = url
    link.onload = () => resolve()
    link.onerror = () => {
      link.remove()
      styles.delete(url)
      reject(new Error('Gallery stylesheet unavailable'))
    }
    document.head.append(link)
  })
  styles.set(url, ready)
  return ready
}

function settleFinder() {
  fold?.cancel()
  fold = undefined
  delete finderSlot.dataset.folding
  if (finder.inert) {
    finder.hidden = true
    finder.replaceChildren()
  }
}

// Retarget from the painted height, including when loading finishes mid-transition.
function resizeFinder(change: () => void, instant = false) {
  const animate = !instant && !reduceMotion.matches && !document.hidden
  const from = animate ? finderSlot.getBoundingClientRect().height : 0
  const opacity = from ? getComputedStyle(finderSlot).opacity : '0'
  fold?.cancel()
  change()
  const to = animate && !finder.inert ? finder.getBoundingClientRect().height : 0
  if (Math.abs(to - from) < 1) return settleFinder()
  finderSlot.dataset.folding = ''
  const motion = finderSlot.animate(
    [
      { height: from + 'px', opacity },
      { height: to + 'px', opacity: to ? 1 : 0 },
    ],
    {
      duration: to ? 320 : 235,
      easing: 'cubic-bezier(0.34, 0.06, 0.16, 1)',
      fill: 'both',
    },
  )
  fold = motion
  motion.onfinish = () => {
    if (fold === motion) settleFinder()
  }
}
reduceMotion.addEventListener('change', () => {
  settleFinder()
  for (const marker of finder.querySelectorAll('.finder-marker'))
    for (const animation of marker.getAnimations()) animation.cancel()
})
window.addEventListener('resize', settleFinder)

function inspect(item: Row | Reading) {
  discover?.pause()
  void select(item.id, 'copy' in item ? item.copy[lang].version : '', {
    push: true,
    focus: true,
    engine: 'copy' in item && finder.inert ? preferredEngine(item.engines, item.id) : '',
  })
}
function setFinderOpen(open: boolean) {
  finder.inert = !open
  if (open) finder.hidden = false
  identify?.setAttribute('aria-checked', String(open))
  identify?.setAttribute('aria-expanded', String(open))
}
function closeFinder(leaving = false, instant = leaving) {
  stopClip()
  if (!leaving && location.hash === '#identify')
    history.replaceState(history.state, '', location.pathname + location.search)
  resizeFinder(() => {
    setFinderOpen(false)
    discover?.close()
    discover = undefined
  }, instant)
  if (leaving) return
  identify?.focus()
  void suggestPatterns()
}
async function openFinder() {
  if (!proEnabled || !identify) return
  stopClip()
  suggested.hidden = true
  const direct = location.hash === '#identify'
  const request = node('p', t('Menyiapkan pembanding…', 'Preparing comparisons…'))
  request.tabIndex = -1
  request.role = 'status'
  resizeFinder(() => {
    setFinderOpen(true)
    finder.setAttribute('aria-labelledby', 'identify')
    finder.replaceChildren(request)
  }, direct)
  try {
    const [module] = await Promise.all([
      import('./finder'),
      index('demo'),
      loadStyles(suggestionsCSS),
      loadStyles(finderCSS),
    ])
    if (!request.isConnected || finder.inert) return
    resizeFinder(() => {
      discover = module.startFinder(
        finder,
        records,
        quickGuides,
        inspect,
        closeFinder,
        resizeFinder,
        async () => {
          await index('text')
          return guides
        },
      )
    }, direct)
    finder.setAttribute('aria-labelledby', 'finder-title')
    const heading = el('#finder-title', finder)
    heading.focus({ preventScroll: true })
    // Keep the switch in view when possible. Direct links start at the comparison.
    if (direct) finder.scrollIntoView({ block: 'start' })
    else heading.scrollIntoView({ block: 'nearest' })
  } catch {
    if (!request.isConnected || finder.inert) return
    request.textContent = t('Pembanding gagal dimuat.', 'Comparison unavailable.')
    const retry = node('button', t('Coba lagi', 'Try again'), 'text-link')
    retry.onclick = openFinder
    resizeFinder(() => finder.append(retry))
    retry.focus()
  }
}
if (identify) identify.onclick = () => (finder.inert ? openFinder() : closeFinder())
let suggestionTicket = 0
async function suggestPatterns() {
  const ticket = ++suggestionTicket
  suggested.hidden = true
  const query = simpleText(input.value)
  if (!finder.inert || page > 1 || query.length < 3 || isTerm(query.toUpperCase()) || safeID(query))
    return
  if (!lookup) return
  const ids = lookup.describedPatterns(query)
  const first = listing.items[0]
  const restricted = !!typedEngine || Object.values(filters).some((values) => values?.length)
  const known = availableGuides()
  if (first && simpleText(first.name) === query) ids.unshift(patternId(first))
  else if (!restricted && format === 'demo') {
    const match = known.find(({ name }) => name === query)
    if (match) ids.unshift(match.term.id)
  }
  if (!ids.length) return
  try {
    const [{ compare, catalogOf }] = await Promise.all([import('./compare'), loadStyles(suggestionsCSS)])
    if (ticket !== suggestionTicket || !finder.inert) return
    const pool =
      restricted || format === 'text'
        ? listing.items
        : [...listing.items, ...rows, ...known.map(({ term }) => term)]
    compare(
      suggested,
      catalogOf(pool),
      ids,
      inspect,
      (row) => preferredEngine(row.engines),
      first && patternId(first),
    )
    if (!first && !suggested.hidden) {
      el('#empty').hidden = true
      el('#total').textContent = t('Lihat saran pola', 'See suggested patterns')
    }
  } catch {
    // A missing optional comparison must not replace working gallery results.
  }
}
function collectResults() {
  const { queryEngine, searchReadings, search } = lookup
  typedEngine = queryEngine(input.value)
  const mode = sort.value
  recommendations.clear()
  el('#ranking-note').hidden = mode !== 'recommended' || format !== 'demo'
  const alphabetical = mode === 'az' || mode === 'za'
  const browsing = !input.value.trim()
  const bySubject = mode === 'component' || (mode === 'rank' && filters.component?.length === 1)
  if (format === 'text') {
    const terms = searchReadings(guides, input.value, filters)
    if (alphabetical) terms.sort((a, b) => (mode === 'az' ? 1 : -1) * a.name.localeCompare(b.name))
    listing = organize(terms, (term) => (alphabetical ? '' : term.letter), browsing)
    return listing.items
  }
  const found = search(records, input.value, filters, saved, alphabetical ? mode : 'rank')
  if (mode === 'recommended') {
    const ranked = recommend(found, filters, typedEngine)
    recommendations = ranked.chosen
    listing = organize(ranked.rows, () => '', false)
    return listing.items
  }
  if (browsing && bySubject) found.sort((a, b) => a.componentOrder - b.componentOrder)
  listing = organize(
    found,
    (row) => {
      if (alphabetical || (mode === 'rank' && viewingV8())) return ''
      if (mode === 'topic') return row.topic
      if (mode === 'component') return row.component
      if (mode === 'trigger') return row.trigger
      if (mode === 'technology') {
        // Keep multi-engine examples together, once, under their exact set of available versions.
        return matchingEngines(row).join(',')
      }
      return row.letter
    },
    mode === 'rank' && browsing && !bySubject,
  )
  return listing.items
}
// Reuse neighboring results as the query narrows or the reader goes back a page.
// Clip teardown precedes every render. Selection is applied again on reuse.
const recentCards = new Map<string, HTMLLIElement>()
function resultRow(r: Row | Reading) {
  if (!('engines' in r)) {
    const a = readingTemplate.cloneNode(true) as HTMLAnchorElement
    a.dataset.pattern = a.dataset.id = a.id = r.id
    a.href = urls.term(r.id)
    el('.reading-label span', a).textContent = r.id
    el('strong', a).textContent = r.name
    el('.reading-summary', a).textContent = r.description
    el('.reading-tech span', a).textContent = r.technique
    if (isDetail() && active === r.id) a.setAttribute('aria-current', 'true')
    const li = node('li')
    li.append(a)
    return li
  }
  const preferred = preferredEngine(r.engines, r.id)
  const recommendation = recommendations.get(r.id)
  const technologies = matchingEngines(r)
  const key =
    r.id + '/' + (preferred || '') + '/' + technologies.join(',') + (recommendation ? '/pick' : '')
  const previous = recentCards.get(key)
  if (previous) {
    recentCards.delete(key)
    recentCards.set(key, previous)
    const anchor = el('a', previous)
    if (isDetail() && r.id === active) anchor.setAttribute('aria-current', 'true')
    else anchor.removeAttribute('aria-current')
    compareControl(previous, r.id, r.name, preferred || r.engines[0])
    return previous
  }
  const a = template.cloneNode(true) as HTMLAnchorElement
  const copy = r.copy[lang]
  a.href = resultHref(r.id, r.engines)
  a.dataset.id = r.id
  a.dataset.version = copy.version
  a.dataset.pattern = patternKey(r.id).toUpperCase()
  const image = el<HTMLImageElement>('.card-media img', a)
  image.loading = 'lazy'
  el('.card-media', a).dataset.engine = preferred || r.engines[0]
  setPreviewImage(image, r, lang, preferred ? r.engines.indexOf(preferred) : 0)
  el('strong', a).textContent = r.name
  el('.result-scenario', a).textContent = copy.title
  el('.result-tech > span:last-child', a).textContent = engineNames(technologies)
  el('.device-mark', a).replaceWith(deviceMark(r))
  const thumb = el('.thumb', a)
  thumb.dataset.shape = r.glyph ? 'topic' : shapeFor(r.id)
  thumb.dataset.topic = r.topic
  const glyph = el('use', thumb)
  if (r.glyph) glyph.setAttribute('href', '#topic-' + r.glyph)
  else glyph.removeAttribute('href')
  if (isDetail() && r.id === active) a.setAttribute('aria-current', 'true')
  else a.removeAttribute('aria-current')
  const li = node('li')
  li.append(a)
  compareControl(li, r.id, r.name, preferred || r.engines[0])
  if (recommendation?.notes) {
    const [where, caution] = recommendation.notes[lang]
    const reason = node('p', '', 'project-reason')
    reason.append(node('strong', summary(recommendation)), node('br'), where, node('br'), caution)
    li.append(reason)
  }
  recentCards.set(key, li)
  if (recentCards.size > 2 * PAGE_SIZE) {
    const oldest = recentCards.keys().next().value
    if (oldest) recentCards.delete(oldest)
  }
  return li
}
// A new keystroke cancels work below the viewport. Focus and scroll always
// finish the current page before the next row can be reached.
let pendingRows: (() => void) | undefined
let settleSearch = 0
function finishRows() {
  window.clearTimeout(settleSearch)
  const append = pendingRows
  pendingRows = undefined
  append?.()
}
input.addEventListener('blur', finishRows)
list.addEventListener('focusin', finishRows)
window.addEventListener('scroll', finishRows, { passive: true })
function results(typing = false) {
  const { search, searchReadings, suggestion } = lookup
  stopClip()
  window.clearTimeout(settleSearch)
  pendingRows = undefined
  const pending: (() => void)[] = []
  // Technology queries change the destination of multi-engine cards. Keep
  // every implementation link on the current page immediately available.
  let remaining =
    typing && !typedEngine && format === 'demo' && input.value.trim()
      ? (innerWidth < 640 ? 1 : innerWidth < 1000 ? 2 : 3) * Math.ceil(innerHeight / 270)
      : PAGE_SIZE
  const count = listing.items.length,
    total = Math.max(1, Math.ceil(count / PAGE_SIZE))
  page = Math.max(1, Math.min(page, total))
  list.replaceChildren(
    ...sections(listing, page).map(({ key, items, count }, i) => {
      const block = node('div', '', 'result-group')
      const ul = node('ul')
      if (key) {
        const name =
          sort.value === 'technology'
            ? engineNames(key.split(','))
            : label(
                sort.value === 'topic' || sort.value === 'component' || sort.value === 'trigger'
                  ? sort.value
                  : 'letter',
                key,
              )
        const title = node('h2', name, 'group-title')
        title.id = 'group-' + i
        title.append(node('span', count))
        ul.setAttribute('aria-labelledby', title.id)
        block.append(title)
      }
      const initial = items.slice(0, remaining)
      ul.append(...initial.map(resultRow))
      remaining -= initial.length
      if (items.length > initial.length) {
        block.hidden = !initial.length
        pending.push(() => {
          ul.append(...items.slice(initial.length).map(resultRow))
          block.hidden = false
        })
      }
      block.append(ul)
      return block
    }),
  )
  if (pending.length) {
    pendingRows = () => {
      for (const append of pending) append()
    }
    settleSearch = window.setTimeout(finishRows, 160)
  }
  el('#empty').hidden = count > 0
  const relax = el<HTMLButtonElement>('#relax-filter')
  relax.hidden = true
  if (!count && format === 'demo') {
    let best = 0
    for (const key of Object.keys(filters) as Facet[]) {
      if (!filters[key]?.length || key === 'saved') continue
      const draft = { ...filters }
      delete draft[key]
      const alternatives = search(records, input.value, draft, saved)
      const n =
        sort.value === 'recommended'
          ? recommend(alternatives, draft, typedEngine).rows.length
          : alternatives.length
      if (n <= best) continue
      best = n
      relax.hidden = false
      relax.textContent =
        t('Lepas ', 'Remove ') +
        filters[key]?.map((v) => label(key, v)).join(', ') +
        ' · ' +
        n +
        t(' hasil', ' results')
      relax.onclick = () => {
        filters = draft
        input.focus()
        void find()
      }
    }
    if (!best && sort.value === 'recommended') {
      relax.hidden = false
      relax.textContent = t('Lihat semua hasil yang cocok', 'See all matches')
      relax.onclick = () => {
        sort.value = 'rank'
        input.focus()
        void find()
      }
    }
  }
  const related = lookup.referenceTarget(input.value)
  const hasGuide =
    format === 'demo' &&
    related &&
    isTerm(related) &&
    !Object.values(filters).some((values) => values?.length)
  if (!count) {
    const noBookmarks = !!filters.saved?.length && saved.length === 0
    const needsLogin = noBookmarks && !savedKey && !bookmark.hidden
    el('#empty h3').textContent = needsLogin
      ? t('Masuk untuk melihat favorit', 'Sign in to see your bookmarks')
      : noBookmarks
        ? t('Belum ada contoh tersimpan', 'No bookmarks yet')
        : hasGuide
          ? t('Ada panduan di Kamus', 'There’s a glossary guide')
          : t('Belum ada hasil', 'No results yet')
    el('#empty p').textContent = needsLogin
      ? t(
          'Gunakan akun dan browser yang sama saat menyimpan demo.',
          'Use the same account and browser you used to bookmark demos.',
        )
      : noBookmarks
        ? t(
            'Buka contoh di galeri lalu pilih ikon penanda untuk menyimpannya di perangkat ini.',
            'Open an example and select the bookmark icon to save it on this device.',
          )
        : hasGuide
          ? t(
              'Baca cara kerjanya dan kapan pola ini cocok digunakan.',
              'Read how the pattern works and when to use it.',
            )
          : t('Coba istilah lain atau hapus satu filter.', 'Try another term or remove a filter.')
  }
  const suggest = el('#suggestion')
  const other = el<HTMLButtonElement>('#other-format')
  const query = input.value.trim()
  const otherCount =
    count || !query
      ? 0
      : format === 'demo'
        ? searchReadings(guides, query, { letter: filters.letter ?? [] }).length
        : search(records, query, filters, saved).length
  const alternateFormat = format === 'demo' ? 'text' : 'demo'
  const pendingSearch = !count && !!query && !hasIndex(alternateFormat)
  other.hidden = !otherCount && !pendingSearch
  if (pendingSearch || otherCount) {
    other.textContent = hasGuide
      ? t('Lihat di Kamus', 'View in Glossary')
      : pendingSearch
        ? format === 'demo'
          ? t('Cari di Kamus', 'Search glossary')
          : t('Cari di Galeri', 'Search gallery')
        : (format === 'demo'
            ? t('Lihat di Kamus', 'View in Glossary')
            : t('Lihat di Galeri', 'View in Gallery')) +
          ' (' +
          otherCount +
          ')'
    other.onclick = () => {
      const target = format === 'demo' ? 'text' : 'demo'
      el('[data-format=' + target + ']').focus()
      switchFormat(target)
    }
  }
  const word =
    count === 0 && !otherCount && !hasGuide && format === 'demo' ? suggestion(records, input.value) : ''
  suggest.hidden = !word
  if (word) {
    suggest.textContent = t('Maksudmu ', 'Did you mean ') + word + '?'
    suggest.onclick = () => {
      input.value = word
      input.focus()
      void find()
    }
  }
  const head = listing.items[0]
  const comparison = head && head.id === related && simpleText(head.name) !== simpleText(query)
  el('#total').textContent =
    count +
    ' ' +
    (comparison
      ? t('hasil terkait', count === 1 ? 'related result' : 'related results')
      : t('hasil', count === 1 ? 'result' : 'results'))
  pages.hidden = total <= 1
  el('#skip-list').hidden = pages.hidden
  for (const step of all<HTMLAnchorElement>('a[rel]', pages)) {
    const target = page + (step.rel === 'next' ? 1 : -1)
    if (target >= 1 && target <= total) {
      step.href = pageURL(target)
      step.removeAttribute('aria-disabled')
    } else {
      step.removeAttribute('href')
      step.setAttribute('aria-disabled', 'true')
    }
  }
  el('.page-numbers', pages).replaceChildren(
    ...pageNumbers(page, total).map((n) => {
      if (n === null) {
        const gap = node('span', '…')
        gap.setAttribute('aria-hidden', 'true')
        return gap
      }
      const a = node('a', String(n))
      a.setAttribute('aria-label', t('Halaman ', 'Page ') + n)
      a.href = pageURL(n)
      a.dataset.page = String(n)
      if (page === n) a.setAttribute('aria-current', 'page')
      return a
    }),
  )
  updateStep()
  return suggestPatterns()
}
let paintedPicks = ''
function paintPicks() {
  const selection = format + JSON.stringify(filters)
  if (selection === paintedPicks) return
  paintedPicks = selection
  for (const btn of formats) btn.setAttribute('aria-pressed', String(btn.dataset.format === format))
  const textOnly = format === 'text'
  filterButton.hidden = textOnly
  for (const menu of menus) menu.hidden = (menu.dataset.facet === 'letter') !== textOnly
  for (const option of sort.options) {
    option.hidden = textOnly && !['rank', 'az', 'za'].includes(option.value)
  }
  const chips = el('#chips')
  chips.replaceChildren()
  let count = 0
  for (const [key, picks] of Object.entries(filters) as [Facet, string[]][]) {
    for (const value of picks) {
      count++
      const name = label(key, value)
      const button = node('button', name)
      button.title = t('Hapus filter ', 'Remove filter ') + name
      button.setAttribute('aria-label', button.title)
      button.append(actionIcon('close'))
      button.onclick = () => {
        filters[key] = picks.filter((p) => p !== value)
        input.focus()
        void find()
      }
      chips.append(button)
    }
  }
  if (count > 3) {
    const more = node('button', t('Semua filter (', 'All filters (') + count + ')')
    more.onclick = () => openFilters(more)
    chips.replaceChildren(more)
  }
  chips.hidden = count === 0
  const summary = filterLabel + (count ? ' (' + count + ')' : '')
  filterButton.title = summary
  filterButton.setAttribute('aria-label', summary)
  filterButton.classList.toggle('filtered', count > 0)
  for (const menu of menus) {
    const selected = (filters[menu.dataset.facet as Facet]?.length ?? 0) +
      (menu.dataset.facet === 'animation' ? filters.engines?.length ?? 0 : 0)
    menu.classList.toggle('filtered', selected > 0)
    menu.setAttribute('aria-label', menu.textContent.trim() + (selected ? ' (' + selected + ')' : ''))
  }
}
async function find(action: 'change' | 'typing' | 'restore' = 'change') {
  const ticket = ++searchID
  const needProfiles = sort.value === 'recommended' || hasProjectFilters(filters)
  if (!hasIndex(format) || needProfiles) {
    try {
      await Promise.all([index(), needProfiles ? loadProjects() : undefined])
    } catch {
      if (searchID === ticket) indexError()
      return
    }
    if (ticket !== searchID) return
  }
  cancelSave()
  // Read the sticky search position before replacing up to 40 cards. Measuring
  // the gallery afterwards would synchronously lay out every new result.
  if (action === 'typing' && finder.inert && box.getBoundingClientRect().top < 0)
    box.scrollIntoView({ block: 'start' })
  if (!queryStatus.hidden) queryStatus.hidden = true
  if (action !== 'restore') page = 1
  collectResults()
  if (action === 'typing' && input.value.trim())
    window.setTimeout(() => {
      if (searchID === ticket) recordUsage(listing.items.length ? 'search_found' : 'search_empty')
    }, 1000)
  paintPicks()
  const comparisons = results(action === 'typing')
  if (action === 'change') revealResults(list)
  listLinks(action !== 'restore')
  if (action === 'restore') await comparisons
}
function readPicks() {
  const draft: Filters = {}
  for (const input of pickers)
    if (input.checked) {
      const key = input.name as Facet
      draft[key] ??= []
      draft[key].push(input.value)
    }
  return draft
}
function countPicks() {
  const { queryEngine, search, searchReadings, matches, matchesReading, facetCounts } = lookup
  const picks = readPicks()
  const bookmarks = new Set(saved)
  const options = format === 'text' ? [] : search(records, input.value, {}, saved)
  const readings = format === 'demo' ? [] : searchReadings(guides, input.value, {})
  const engine = queryEngine(input.value)
  const countMatches = (candidate: Filters) =>
    engine && candidate.engines?.length && !candidate.engines.includes(engine)
      ? 0
      : options.filter((r) => matches(r, candidate, bookmarks, engine)).length +
        readings.filter((r) => matchesReading(r, candidate)).length
  const counts = new Map<Facet, Map<string, number>>()
  for (const check of pickers) {
    if (check.closest('[hidden]')) continue
    const key = check.name as Facet
    let totals = counts.get(key)
    if (!totals && format === 'demo') {
      totals = facetCounts(options, picks, bookmarks, key, engine)
      counts.set(key, totals)
    }
    const count = totals
      ? (totals.get(check.value) ?? 0)
      : countMatches({ ...picks, [key]: [check.value] })
    if (check.parentElement) el('small', check.parentElement).textContent = String(count)
  }
  const count =
    sort.value === 'recommended'
      ? recommend(search(records, input.value, picks, saved), picks, engine).rows.length
      : countMatches(picks)
  el('#apply').textContent =
    t('Tampilkan ', 'Show ') + count + t(' hasil', count === 1 ? ' result' : ' results')
}
async function openFilters(opener = filterButton) {
  const only = opener.dataset.facet as Facet | undefined
  const needProfiles =
    import.meta.env.PUBLIC_PROJECT_FILTERS !== '0' &&
    (!only || only === 'project' || hasProjectFilters(filters) || sort.value === 'recommended')
  if (!hasIndex(format) || needProfiles) {
    // Cancel only this menu intent. A later search or menu can reuse the same download.
    const intent = new AbortController()
    const cancel = () => intent.abort()
    for (const event of ['click', 'input', 'keydown', 'focusin', 'popstate'])
      window.addEventListener(event, cancel, {
        capture: true,
        signal: intent.signal,
      })
    try {
      await Promise.all([index(), needProfiles ? loadProjects() : undefined])
      if (intent.signal.aborted) return
    } catch {
      if (!intent.signal.aborted) indexError(() => openFilters(opener))
      return
    } finally {
      cancel()
    }
  }
  if (dialog.open) return
  for (const check of pickers) check.checked = !!filters[check.name as Facet]?.includes(check.value)
  el('[data-saved]').hidden = !!only || bookmark.hidden
  const included = (key: string) => !only || key === only || (only === 'animation' && key === 'engines')
  for (const group of all('[data-group]', form)) {
    group.hidden = !included(group.dataset.group ?? '')
  }
  el('#filter-title').textContent = only ? opener.textContent.trim() : t('Semua filter', 'All filters')
  dialog.classList.toggle('focused-filter', !!only && only !== 'animation')
  el('#reset').onclick = () => {
    for (const check of pickers) if (included(check.name)) check.checked = false
    countPicks()
  }
  countPicks()
  // WebKit does not focus buttons on pointer clicks. Give the native dialog a return target.
  opener.focus({ preventScroll: true })
  stopClip()
  dialog.showModal()
  syncPreview()
  el('.filter-options').scrollTop = 0
}
form.onchange = countPicks
form.onsubmit = (e) => {
  e.preventDefault()
  filters = readPicks()
  dialog.close()
  if (el('#chips').contains(document.activeElement)) filterButton.focus({ preventScroll: true })
  void find()
}
for (const menu of menus) menu.onclick = () => openFilters(menu)
filterButton.onclick = () => openFilters()
el('[data-cancel]').onclick = () => dialog.close()
el('#clear-search').onclick = () => {
  filters = {}
  sort.value = 'rank'
  input.value = ''
  input.focus()
  void find()
}
function switchFormat(next: Format) {
  if (next === format) return
  format = next
  if (format === 'text') {
    filters = filters.letter ? { letter: filters.letter } : {}
    if (!['az', 'za'].includes(sort.value)) sort.value = 'rank'
  }
  paintPicks()
  void find()
}
for (const btn of formats) {
  btn.onclick = () => switchFormat(btn.dataset.format === 'text' ? 'text' : 'demo')
}
sort.onchange = () => find()
input.addEventListener('input', (e) => {
  if (!(e as InputEvent).isComposing) void find('typing')
})
input.addEventListener('compositionend', () => find('typing'))
for (const card of all('a.result[data-version]', list)) {
  if (card.parentElement)
    compareControl(
      card.parentElement,
      dataAttr(card, 'id'),
      el('strong', card).textContent || '',
      el('.card-media', card).dataset.engine,
    )
}
let comparison: Promise<(control: HTMLElement) => void> | undefined
el('.list-area').addEventListener('click', async (event) => {
  const control = (event.target as Element).closest<HTMLElement>('[data-compare]')
  if (!control) return
  try {
    comparison ??= Promise.all([import('./demo-comparison'), loadStyles(comparisonCSS)]).then(([{ setup }]) =>
      setup({
        load: async () => {
          await index('demo')
          return rows
        },
        inspect: (row, engine) => {
          void select(row.id, row.copy[lang].version, {
            push: true,
            focus: true,
            engine,
          })
        },
        pause: () => {
          stopClip()
          discover?.pause()
        },
        label,
      }),
    )
    const toggle = await comparison
    toggle(control)
  } catch {
    comparison = undefined
    el('#announcement').textContent = t(
      'Perbandingan gagal dimuat. Coba lagi.',
      'Comparison unavailable. Please retry.',
    )
  }
})
list.onclick = async (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('[data-id]')
  if (!a || !plainClick(e)) return
  e.preventDefault()
  const id = dataAttr(a, 'id')
  if (isTerm(id) && !guides.length) {
    const ticket = ++searchID
    try {
      await index()
    } catch {
      if (ticket === searchID) indexError(() => a.click())
      return
    }
    if (ticket !== searchID || !a.isConnected) return
  }
  void select(id, a.dataset.version ?? '', { push: true, focus: true })
}
async function showPage(target: number) {
  const ticket = ++searchID
  try {
    await index()
  } catch {
    if (ticket === searchID) indexError(() => showPage(target))
    return
  }
  if (ticket !== searchID) return
  const visible = collectResults()
  const first = visible[(target - 1) * PAGE_SIZE]
  if (!first) return
  const direction = Math.sign(target - page)
  page = target
  results()
  revealResults(list, direction)
  listLinks()
  box.scrollIntoView()
  el('a.result', list).focus({ preventScroll: true })
}
pages.onclick = (e) => {
  const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]')
  if (!a || !plainClick(e)) return
  e.preventDefault()
  void showPage(a.rel ? page + (a.rel === 'next' ? 1 : -1) : Number(a.dataset.page))
}
for (const btn of tabs) {
  btn.onclick = () => selectTab(btn.dataset.tab as Tab)
  btn.onkeydown = (e) => {
    const i = tabs.indexOf(btn)
    const target = (
      {
        ArrowLeft: (i + 2) % 3,
        ArrowRight: (i + 1) % 3,
        Home: 0,
        End: 2,
      } as Record<string, number>
    )[e.key]
    if (target != null) {
      e.preventDefault()
      tabs[target]?.focus()
    }
  }
}
el('[data-usage]').onclick = () => {
  closeWide()
  selectTab('usage')
  el('#tab-usage').focus()
}
selector.onchange = () => {
  const next = current.implementations.find((i) => i.engine === selector.value)
  if (!next) return
  impl = next
  paint()
  marks()
  link()
}
function displayBookmarks(key?: string, ids: string[] = []) {
  const changed = savedKey !== key || saved.join() !== ids.join()
  savedKey = key
  saved = ids
  if (isDetail() && !readingDetail) marks()
  if (changed && dialog.open) countPicks()
  if (changed && filters.saved?.length && !isDetail() && hasIndex(format)) void find('restore')
}
async function refreshBookmarks(token?: string, click = false) {
  const ticket = ++sessionCheck
  const id = current.id
  const previousKey = savedKey
  const add = !!token || !saved.includes(id)
  const action = click || !!token
  if (action) bookmark.disabled = true
  let storage = false
  try {
    const module = await import('./bookmarks')
    if (!watchingSession) {
      watchingSession = true
      module.onSessionChange(() => {
        displayBookmarks()
        void refreshBookmarks()
      })
    }
    const account = await module.verifiedBookmarks()
    if (ticket !== sessionCheck) return
    if (
      !action ||
      !isDetail() ||
      readingDetail ||
      current.id !== id ||
      panel.hidden ||
      (token && !module.consumeBookmark(token, id))
    ) {
      displayBookmarks(account?.key, account?.read())
      return
    }
    if (!account) {
      displayBookmarks()
      storage = true
      if (click) module.loginForBookmark(id, tab, impl === primary(current) ? '' : impl.engine)
      else feedback(t('Sesi berakhir. Masuk kembali.', 'Session expired. Sign in again.'), true)
      return
    }
    if (previousKey && previousKey !== account.key) {
      displayBookmarks(account.key, account.read())
      feedback(
        t('Akun berubah. Periksa pilihanmu lagi.', 'Account changed. Check your selection again.'),
        true,
      )
      return
    }
    storage = true
    const next = await account.set(id, add)
    if (ticket !== sessionCheck) return
    displayBookmarks(account.key, next)
    if (current.id !== id || !isDetail()) return
    feedback(add ? '' : t('Dihapus dari tersimpan.', 'Bookmark removed.'))
    if (filters.saved?.length && fromList && !add) history.back()
  } catch {
    if (ticket !== sessionCheck) return
    if (!storage) displayBookmarks()
    if (action && current.id === id)
      feedback(
        storage
          ? t('Penyimpanan diblokir. Gunakan Salin tautan.', 'Storage is blocked. Use Copy link.')
          : t(
              'Sesi belum bisa diperiksa. Coba simpan lagi.',
              'Could not check your session. Try saving again.',
            ),
        true,
      )
  } finally {
    if (action) bookmark.disabled = false
  }
}
bookmark.onclick = () => void refreshBookmarks(undefined, true)
addEventListener('storage', (event) => {
  if (savedKey && (!event.key || event.key === savedKey) && !bookmark.disabled) void refreshBookmarks()
})
function syncBookmarks() {
  if (!bookmark.hidden && !bookmark.disabled && (savedKey || sessionHint())) void refreshBookmarks()
}
addEventListener('pageshow', (event) => {
  if (event.persisted) syncBookmarks()
})
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) syncBookmarks()
})
el('#share').onclick = async () => {
  if (panel.hidden) return
  feedback('')
  const url = new URL(href(), location.origin).href
  const result = await copyText(
    el('#share'),
    url,
    () => url === new URL(href(), location.origin).href && !panel.hidden,
  )
  if (result === 'copied') {
    feedback(t('Tautan tersalin.', 'Link copied.'))
  } else if (result === 'manual') {
    const copy = node('input')
    copy.value = url
    copy.readOnly = true
    copy.ariaLabel = readingDetail
      ? t('Tautan istilah', 'Term link')
      : t('Tautan contoh', 'Example link')
    feedback(t('Salin tautan ini secara manual. ', 'Copy this link manually. '))
    el('#feedback').append(copy)
    copy.select()
  }
}
const closeWideButton = el('[data-close-wide]')
const outside = all('.mast,.footer,.list-area,.mobile-return,.viewer-bar,body > .skip')
function expanded() {
  return wide.matches(':popover-open')
}
function closeWide() {
  if (!expanded()) return
  wide.hidePopover()
  wide.removeAttribute('popover')
  wide.removeAttribute('role')
  wide.removeAttribute('aria-modal')
  wide.removeAttribute('aria-labelledby')
  closeWideButton.hidden = true
  for (const item of outside) item.inert = false
  el('#expand').focus({ preventScroll: true })
  syncPreview()
}
el('#expand').onclick = () => {
  // The top layer keeps the original frame and its browsing context in place.
  wide.setAttribute('popover', 'manual')
  wide.setAttribute('role', 'dialog')
  wide.setAttribute('aria-modal', 'true')
  wide.setAttribute('aria-labelledby', 'pattern-name')
  closeWideButton.hidden = false
  wide.showPopover()
  for (const item of outside) item.inert = true
  closeWideButton.focus({ preventScroll: true })
  wide.scrollTop = 0
  syncPreview()
}
closeWideButton.onclick = closeWide
wide.addEventListener('closepreview', dismiss)
wide.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !e.defaultPrevented && expanded()) {
    e.preventDefault()
    closeWide()
  }
  if (!expanded()) return
  if (e.key !== 'Tab') return
  const buttons = all(
    'a[href],button:not(:disabled),iframe,input,select,textarea,[tabindex="0"]',
    wide,
  ).filter((item) => item.getClientRects().length)
  const first = buttons[0],
    last = buttons.at(-1)
  if (e.shiftKey && document.activeElement === first) {
    last?.focus()
    e.preventDefault()
  } else if (!e.shiftKey && document.activeElement === last) {
    first?.focus()
    e.preventDefault()
  }
})
dialog.onclick = (e) => {
  if (e.target !== dialog) return
  const rect = dialog.getBoundingClientRect()
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
    dialog.close()
}
function clearDetail() {
  generation++
  request?.abort()
  closeWide()
  dispose(true)
  cancelCode()
  viewer.close()
  readingDetail = undefined
  viewer.classList.remove('reading')
  box.classList.remove('is-detail')
  fromList = false
  tab = 'preview'
  list.querySelector('a.result[aria-current]')?.removeAttribute('aria-current')
}
function dismiss() {
  if (expanded()) closeWide()
  else if (fromList && viewer.open) history.back()
}
viewer.oncancel = (e) => {
  e.preventDefault()
  dismiss()
}
let outsidePress = false
function onBackdrop(e: MouseEvent) {
  if (e.target !== viewer || !fromList) return false
  const r = viewer.getBoundingClientRect()
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
}
viewer.onpointerdown = (e) => {
  outsidePress = onBackdrop(e)
}
viewer.onclick = (e) => {
  if (outsidePress && onBackdrop(e)) dismiss()
}
function openList(focusSearch = false) {
  if (isDetail()) {
    stash()
    clearDetail()
    history.pushState(state(), '', urls.gallery)
    listLinks()
  }
  box.scrollIntoView({ block: 'start' })
  const target = focusSearch ? input : el('#gallery-title')
  target.focus({ preventScroll: true })
}
for (const btn of all('[data-focus-search]'))
  btn.onclick = (e) => {
    if (plainClick(e)) {
      e.preventDefault()
      openList(true)
    }
  }
for (const btn of all<HTMLAnchorElement>('.mast [data-gallery]'))
  btn.onclick = (e) => {
    if (!plainClick(e) || preset || format === 'text' || (firstPage > 1 && !isDetail())) return
    e.preventDefault()
    if (!finder.inert) closeFinder(false, true)
    openList(true)
  }
document.addEventListener('keydown', (e) => {
  if (
    e.key === '/' &&
    !e.altKey &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.shiftKey &&
    !e.repeat &&
    !(e.target as Element)?.closest('input,textarea,select,[contenteditable],dialog') &&
    !expanded() &&
    !dialog.open
  ) {
    e.preventDefault()
    openList(true)
  }
})
for (const btn of all<HTMLButtonElement>('[data-step]')) {
  btn.onclick = async () => {
    const sequence = generation
    try {
      await index()
    } catch {
      if (sequence !== generation) return
      const message = t('Periksa koneksi lalu coba lagi.', 'Check your connection and try again.')
      if (panel.hidden) {
        pendingFeedback.hidden = false
        pendingFeedback.textContent = message
      } else feedback(message, true)
      return
    }
    if (sequence !== generation || !isDetail()) return
    const visible = collectResults()
    const pos = visible.findIndex((r) => r.id === active) + Number(btn.dataset.step)
    const next = visible[pos]
    if (!next) return
    page = Math.floor(pos / PAGE_SIZE) + 1
    results()
    await select(next.id, 'copy' in next ? next.copy[lang].version : '', {
      focus: true,
    })
  }
}
el('#back').onclick = (e) => {
  if (fromList && plainClick(e)) {
    e.preventDefault()
    history.back()
  }
}
async function restore(s: SavedView) {
  stopClip()
  const wasPage = page
  clearDetail()
  input.value = s.query
  sort.value = s.sort
  filters = { ...s.filters }
  if (filters.feature?.includes('dark'))
    filters.feature = [...new Set(filters.feature.map((key) => key === 'dark' ? 'access' : key))]
  if (import.meta.env.PUBLIC_PROJECT_FILTERS === '0') {
    for (const key of projectKeys) delete filters[key]
    if (s.sort === 'recommended') sort.value = 'rank'
  }
  format = s.format === 'text' ? 'text' : 'demo'
  page = s.page
  tab = s.detail ? s.tab : 'preview'
  fromList = s.fromList
  box.classList.toggle('is-detail', s.detail)
  // The original grid is still mounted behind a popup. Restore it even when offline.
  if (
    records.length ||
    guides.length ||
    format === 'text' ||
    isTerm(s.id) ||
    s.query ||
    s.sort !== 'rank' ||
    wasPage !== page ||
    JSON.stringify(filters) !== JSON.stringify(preset ? { letter: [preset] } : {})
  ) {
    const ticket = searchID + 1
    await find('restore')
    if (ticket !== searchID) return
  } else paintPicks()
  if (s.detail) {
    const row = rows.find((r) => r.id === s.id)
    const revision =
      row?.copy[lang].version ?? (s.id === ready.id ? dataAttr(box, 'version') : s.version)
    await select(s.id, revision, {
      engine: s.engine,
      restoring: true,
      focus: true,
    })
    if (!isDetail() || active !== s.id) return
  } else if (s.focus && (safeID(s.focus) || isTerm(s.focus))) {
    const card = list.querySelector<HTMLElement>(`[data-id="${s.focus}"]`)
    const source = s.finder ? finder : s.comparison ? suggested : null
    const match =
      source && !source.hidden
        ? source.querySelector<HTMLElement>(`[data-candidate="${s.focus}"]`)
        : null
    ;(match ?? card ?? input).focus({ preventScroll: true })
  }
  window.scrollTo(0, s.scroll)
  link()
}
function openV8(initial = false) {
  if (isDetail()) clearDetail()
  input.value = 'V8'
  format = 'demo'
  sort.value = 'rank'
  filters = {}
  // A direct collection link already opens at the list. Preserve normal page focus.
  if (!initial) openList()
  if (initial) page = firstPage
  void find(initial ? 'restore' : 'change')
}
addEventListener('popstate', (e) => {
  cancelSave()
  const term = location.hash.slice(1).toUpperCase()
  if (e.state?.guides) void restore(e.state)
  else if (term === 'IDENTIFY' && !isDetail() && finder.inert) void openFinder()
  else if (term === 'V8') openV8()
  else if (isTerm(term)) {
    if (isDetail()) clearDetail()
    void openTerm(term)
  } else if (!location.hash) location.reload()
})
translation.onclick = exampleLanguage.onclick = async (e) => {
  if (!plainClick(e)) return
  e.preventDefault()
  const next = (e.currentTarget as HTMLAnchorElement).href
  try {
    const check = await fetch(next, { method: 'HEAD' })
    if (!check.ok) throw Error()
    if (next !== translation.href) return
    const snapshot = state()
    stash()
    if (readingDetail) {
      location.assign(next)
      return
    }
    history.pushState({ ...snapshot, fromList: false, languageChange: true }, '', next)
    location.reload()
  } catch {
    const label = t('Bahasa belum dapat diganti. ', 'Could not switch languages. ')
    if (next !== translation.href) return
    // A language retry created while metadata is pending must survive the panel swap.
    const container = isDetail()
      ? panel.hidden || !pendingFeedback.hidden
        ? pendingFeedback
        : el('#feedback')
      : queryStatus
    container.hidden = false
    const again = node('button', t('Coba lagi', 'Try again'), 'text-link')
    again.setAttribute('aria-label', t('Coba lagi ganti bahasa', 'Try again to switch languages'))
    again.onclick = () => translation.click()
    container.replaceChildren(document.createTextNode(label), again)
    again.focus()
  }
}
addEventListener('offline', () => {
  feedback(
    t(
      'Koneksi terputus. Isi yang sudah dimuat tetap tersedia.',
      'Offline. Loaded content is still available.',
    ),
    true,
  )
})
addEventListener('online', () => feedback(''))
// Shared term URLs and old bookmarks open the original definition in the gallery.
async function openTerm(id: string) {
  const ticket = ++searchID
  try {
    await index('text')
  } catch {
    if (ticket === searchID) indexError(() => openTerm(id))
    return
  }
  if (ticket !== searchID) return
  format = guides.some((g) => g.term.id === id) ? 'text' : 'demo'
  filters = {}
  sort.value = 'rank'
  input.value = id
  await find()
  if (searchID !== ticket + 1) return
  const item = listing.items.find((item) => item.id === id || patternKey(item.id).toUpperCase() === id)
  if (!item) return
  if ('copy' in item) tab = 'usage'
  await select(item.id, 'copy' in item ? item.copy[lang].version : '', {
    push: true,
    focus: true,
  })
}
history.scrollRestoration = 'manual'
if (
  history.state?.guides &&
  (history.state.languageChange ||
    performance
      .getEntriesByType('navigation')
      .some((e) => (e as PerformanceNavigationTiming).type === 'back_forward'))
)
  void restore(history.state)
else {
  if (preset || format === 'text') paintPicks()
  if (isDetail()) {
    show(ready, params.get('impl') || '')
    link()
  }
  if (location.hash === '#search') openList(true)
  if (location.hash === '#saved' && !isDetail()) {
    format = 'demo'
    filters = { saved: ['yes'] }
    openList()
    void find()
  }
  if (location.hash === '#identify' && !isDetail()) void openFinder()
  if (location.hash === '#galeri' || location.hash === '#gallery') openList()
  const term = location.hash.slice(1).toUpperCase()
  if (!isDetail() && term === 'V8') openV8(true)
  if (!isDetail() && isTerm(term)) void openTerm(term)
}
