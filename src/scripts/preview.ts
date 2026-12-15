import { el, t, node, dataAttr } from './dom'
import { imageFor, folder, type Detail, type Implementation } from '../lib/shared'

const origin = dataAttr(el('.gallery'), 'preview')
const poster = el<HTMLImageElement>('#poster')
const phonePoster = el<HTMLSourceElement>('#poster-mobile')
const stage = el('#stage'),
  mount = el('#frame'),
  loading = el('#preparing')
const stop = el('#stop'),
  replay = el('#replay'),
  load = el('#load-demo')
const still = el('#still'),
  steps = el('#stages'),
  failure = el('#demo-error'),
  note = el('#demo-note')
const filters = el<HTMLDialogElement>('#filter-dialog'),
  viewer = el<HTMLDialogElement>('#viewer'),
  mast = el('.mast'),
  bar = el('.viewer-bar'),
  wide = el('#wide')
const autoplay = import.meta.env.PUBLIC_AUTO_PLAY !== '0'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } })
  .connection
type State = 'idle' | 'loading' | 'ready' | 'playing' | 'ended' | 'stopped' | 'error'
let current: Detail | undefined, variant: Implementation
let channel: MessagePort | undefined, cancel: AbortController | undefined
let timeout = 0,
  pending = 0,
  generation = 0,
  settle = 0
let manual = false,
  motionOff = false,
  suspended = false
let state: State = 'idle',
  choice = '',
  showSteps = false
const auto = () => current?.previewMode === 'auto'
const saveData = () => connection?.saveData && !manual
const limited = () => reduced.matches || motionOff

function update() {
  const fixed = current?.previewMode === 'static'
  const wait = state === 'loading'
  const error = state === 'error'
  const stopped = state === 'stopped'
  const blocked = !channel && !wait && saveData()
  const playOnRequest = auto() && !autoplay && !limited() && state === 'ready' && !manual
  const posterOnly = motionOff && !fixed
  loading.hidden = !!channel
  loading.textContent =
    error || stopped || blocked || posterOnly
      ? t('Gambar diam', 'Still preview')
      : t('Menyiapkan contoh…', 'Loading example…')
  stage.toggleAttribute('data-waiting', !channel)
  stage.toggleAttribute('data-still', !channel && (error || stopped || !!blocked || posterOnly))
  stage.setAttribute('aria-busy', String(wait))
  el('#skip-demo').hidden = !channel
  load.hidden = (!error && !blocked && !playOnRequest) || posterOnly
  el('span', load).textContent = error
    ? t('Coba lagi', 'Retry')
    : playOnRequest
      ? t('Putar contoh', 'Play demo')
      : t('Muat demo', 'Load demo')
  stop.hidden = state !== 'playing' || !auto() || limited()
  replay.hidden =
    !auto() || limited() || !(stopped || state === 'ended' || state === 'playing') || !!blocked
  failure.hidden = !error
  if (error)
    failure.textContent = t(
      'Contoh belum bisa dijalankan. Periksa koneksi atau coba lagi.',
      'The example could not start. Check your connection or try again.',
    )
  note.textContent =
    blocked && !error
      ? t('Hemat data aktif. Muat demo saat diperlukan.', 'Data saver is on. Load the demo when ready.')
      : reduced.matches && !fixed
        ? t('Minim gerak aktif.', 'Reduced motion is on.')
        : stopped
          ? t('Pemutaran dihentikan.', 'Playback stopped.')
          : ''
  note.hidden = !note.textContent
  steps.hidden = !(showSteps || posterOnly)
  still.hidden = fixed && !error
  still.setAttribute('aria-expanded', String(!steps.hidden))
  still.textContent =
    error || reduced.matches || stopped
      ? steps.hidden
        ? t('Lihat langkah', 'Show steps')
        : t('Sembunyikan langkah', 'Hide steps')
      : motionOff
        ? t('Tampilkan demo', 'Show demo')
        : t('Lihat tanpa gerak', 'View without motion')
  if (stage.dataset.state !== state) stage.dataset.state = state
}

function release() {
  generation++
  cancel?.abort()
  window.clearTimeout(timeout)
  window.clearTimeout(pending)
  pending = 0
  channel?.postMessage('dispose')
  channel?.close()
  channel = undefined
  suspended = false
  stage.removeAttribute('data-paused')
  mount.replaceChildren()
}
export function dispose(closing = false) {
  release()
  if (closing) choice = ''
  if (state === 'playing' || state === 'ended') state = 'stopped'
  if (state !== 'stopped') state = 'idle'
  current = undefined
}
function fail() {
  release()
  showSteps = true
  state = 'error'
  update()
}
function run() {
  if (!current) return
  release()
  const key = crypto.randomUUID(),
    id = generation
  state = 'loading'
  update()
  const iframe = document.createElement('iframe')
  iframe.sandbox.add('allow-scripts')
  iframe.title = current.name + ' · ' + current.title
  iframe.referrerPolicy = 'no-referrer'
  iframe.src =
    origin +
    folder(current, variant) +
    '/index.html#' +
    new URLSearchParams({ key, host: location.origin })
  cancel = new AbortController()
  window.addEventListener(
    'message',
    (event) => {
      if (
        event.source !== iframe.contentWindow ||
        event.origin !== 'null' ||
        event.data?.key !== key ||
        event.ports.length !== 1 ||
        id !== generation ||
        channel
      )
        return
      if (event.data.type !== 'ready' || !event.ports[0]) return fail()
      channel = event.ports[0]
      window.clearTimeout(timeout)
      cancel?.abort()
      channel.onmessage = ({ data }) => {
        if (id !== generation) return
        if (data === 'error') return fail()
        if (data === 'escape') return wide.dispatchEvent(new Event('closepreview'))
        if (!auto() || (data !== 'playing' && data !== 'ended')) return
        state = data
        const keepFocus = document.activeElement === stop && state === 'ended'
        update()
        if (keepFocus) replay.focus({ preventScroll: true })
      }
      state = 'ready'
      update()
      syncPreview()
    },
    { signal: cancel.signal },
  )
  timeout = window.setTimeout(() => {
    if (id === generation) fail()
  }, 8000)
  iframe.onerror = () => {
    if (id === generation) fail()
  }
  mount.replaceChildren(iframe)
}

function ratio() {
  if (document.hidden || filters.open || !stage.offsetHeight) return 0
  const rect = stage.getBoundingClientRect()
  const toolbar = bar.getBoundingClientRect()
  const bounds =
    viewer.matches(':modal') && !wide.matches(':popover-open') ? viewer.getBoundingClientRect() : null
  const header = wide.matches(':popover-open') ? 0 : (bounds?.top ?? mast.offsetHeight)
  const stuck = header > 0 && toolbar.top <= header + 1 && getComputedStyle(bar).position === 'sticky'
  const top = stuck ? Math.max(header, toolbar.bottom) : header
  const bottom = bounds?.bottom ?? innerHeight
  const available = Math.max(1, bottom - top)
  return (
    Math.max(0, Math.min(bottom, rect.bottom) - Math.max(top, rect.top)) /
    Math.min(rect.height, available)
  )
}

export function syncPreview() {
  if (
    !current ||
    state === 'error' ||
    state === 'stopped' ||
    (motionOff && current.previewMode !== 'static')
  )
    return
  const part = ratio()
  const visible = part > 0
  if (!visible || (part < 0.6 && state === 'ready')) {
    window.clearTimeout(pending)
    pending = 0
  }
  if (channel && suspended === visible) {
    suspended = !visible
    channel.postMessage(suspended ? 'pause' : 'resume')
    stage.toggleAttribute('data-paused', suspended)
  }
  if (!visible || pending) return
  if (state === 'idle' && !saveData()) {
    const delay = settle - performance.now()
    if (delay <= 0) run()
    else
      pending = window.setTimeout(() => {
        pending = 0
        syncPreview()
      }, Math.ceil(delay))
  } else if (state === 'ready' && auto() && (manual || autoplay) && !limited() && part >= 0.6) {
    pending = window.setTimeout(() => {
      pending = 0
      if (state === 'ready' && ratio() >= 0.6 && !limited()) channel?.postMessage('play')
    }, 200)
  }
}
export function renderPreview(d: Detail, impl: Implementation, defer = false) {
  dispose()
  current = d
  variant = impl
  if (choice !== impl.revision) {
    state = 'idle'
    choice = impl.revision
    manual = false
  }
  settle = performance.now() + (defer ? 200 : 0)
  showSteps = reduced.matches && d.previewMode !== 'static'
  phonePoster.srcset = imageFor(d, impl, true)
  poster.src = imageFor(d, impl)
  poster.alt = d.description
  stage.dataset.mode = d.previewMode
  stage.removeAttribute('data-paused')
  el('#instruction').textContent = d.instruction
  el('span', replay).textContent = d.id === 'c02a' ? t('Muat ulang', 'Reload') : t('Ulangi', 'Replay')
  steps.replaceChildren(...d.stages.map((text) => node('li', text)))
  update()
  requestAnimationFrame(syncPreview)
}
poster.onerror = () => {
  poster.hidden = true
}
poster.onload = () => {
  poster.hidden = false
}
stop.onclick = () => {
  release()
  state = 'stopped'
  update()
  replay.focus({ preventScroll: true })
}
load.onclick = replay.onclick = () => {
  manual = true
  if (channel && state === 'ready' && auto() && !autoplay) {
    if (ratio() < 0.6) stage.scrollIntoView({ block: 'center' })
    el('#instruction').focus({ preventScroll: true })
    update()
    syncPreview()
    return
  }
  showSteps = reduced.matches
  state = 'idle'
  settle = 0
  update()
  el('#instruction').focus({ preventScroll: true })
  if (ratio() < 0.6) stage.scrollIntoView({ block: 'center' })
  syncPreview()
}
still.onclick = () => {
  if (reduced.matches || state === 'error' || state === 'stopped') showSteps = !showSteps
  else {
    motionOff = !motionOff
    release()
    state = 'idle'
    showSteps = false
  }
  update()
  syncPreview()
}
reduced.addEventListener('change', () => {
  if (!current) return
  if (auto() && (state === 'stopped' || state === 'ended' || state === 'playing')) {
    release()
    state = 'stopped'
  } else if (auto() || motionOff) {
    // Interactive examples update in place so a preference change preserves focus and inputs.
    release()
    state = 'idle'
  }
  motionOff = false
  showSteps = reduced.matches && current.previewMode !== 'static'
  update()
  syncPreview()
})
connection?.addEventListener('change', () => {
  if (current) {
    update()
    syncPreview()
  }
})
addEventListener('pagehide', () => {
  release()
  state =
    auto() && (state === 'ended' || state === 'playing' || state === 'stopped') ? 'stopped' : 'idle'
})
addEventListener('pageshow', () => {
  if (current) {
    update()
    syncPreview()
  }
})
// Chromium may deliver mouse release to the parent when crossing an isolated iframe.
function releaseOutside(event: PointerEvent) {
  if (
    event.pointerType === 'mouse' &&
    event.buttons === 0 &&
    channel &&
    document.activeElement === mount.firstElementChild
  )
    channel.postMessage('cancel-mouse')
}
window.addEventListener('pointerup', releaseOutside, true)
window.addEventListener('pointercancel', releaseOutside, true)
document.addEventListener('visibilitychange', syncPreview)
filters.addEventListener('close', syncPreview)
new ResizeObserver(measure).observe(stage)
new IntersectionObserver(syncPreview, { threshold: [0, 0.6, 1] }).observe(stage)
let queued = false
function measure() {
  if (!queued) {
    queued = true
    requestAnimationFrame(() => {
      queued = false
      syncPreview()
    })
  }
}
for (const target of [window, wide, el('#viewer')])
  target.addEventListener('scroll', measure, { passive: true })
window.addEventListener('resize', measure)
