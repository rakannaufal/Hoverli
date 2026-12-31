import { engineNames, type Row } from '../lib/shared'
import { deviceMark, recommendationFor } from './gallery-icon'
import type { Facet } from '../lib/search'
import { all, el, lang, node, t } from './dom'
import { pendingPreview, setPreviewImage } from './preview-image'
import { selectedDemos as picks } from './compare-control'

type Options = {
  load: () => Promise<Row[]>
  inspect: (row: Row, engine: string) => void
  pause: () => void
  label: (key: Facet, value: string) => string
}
function button(text: string, primary = false) {
  const btn = node('button', text, primary ? 'action primary' : 'action')
  btn.type = 'button'
  return btn
}
export function setup({ load, inspect, pause, label }: Options) {
  const tray = node('section')
  tray.id = 'compare-tray'
  tray.setAttribute('aria-label', t('Demo terpilih', 'Selected demos'))
  const feedback = node('span')
  feedback.setAttribute('role', 'status')
  const items = node('div')
  const open = button(t('Bandingkan', 'Compare'), true)
  open.id = 'compare-open'
  open.setAttribute('aria-haspopup', 'dialog')
  const clear = button(t('Kosongkan', 'Clear'))
  clear.id = 'compare-clear'
  tray.append(feedback, items, clear, open)
  const modal = node('dialog')
  modal.id = 'compare-dialog'
  modal.setAttribute('aria-labelledby', 'comparison-heading')
  const heading = node('h2', t('Bandingkan demo', 'Compare demos'))
  heading.id = 'comparison-heading'
  const close = button(t('Tutup', 'Close'))
  const bar = node('header')
  bar.append(heading, close)
  const grid = node('div', '', 'comparison-grid')
  modal.append(bar, grid)
  el('.list-area').append(tray, modal)
  let last: HTMLElement | undefined
  let playing: HTMLVideoElement | undefined
  let stop = () => {}
  let serial = 0
  function refresh() {
    serial++
    tray.hidden = !picks.size
    for (const control of all('[data-compare]')) {
      control.setAttribute('aria-pressed', String(picks.has(control.dataset.compare || '')))
    }
    open.disabled = picks.size < 2
    feedback.textContent = picks.size === 1 ? t('Pilih satu lagi', 'Pick one more') : picks.size + ' / 3'
    items.replaceChildren()
    for (const [id, { name }] of picks) {
      const remove = button('')
      remove.append(
        node('span', name),
        el('[data-icon=close]', el<HTMLTemplateElement>('#action-icons').content).cloneNode(true),
      )
      remove.title = t('Hapus ', 'Remove ') + name
      remove.setAttribute('aria-label', remove.title)
      remove.onclick = () => {
        picks.delete(id)
        refresh()
        if (picks.size) clear.focus({ preventScroll: true })
        else restore()
      }
      items.append(remove)
    }
  }
  function restore() {
    const target = last?.isConnected && last.getClientRects().length ? last : el('#search')
    target.focus({ preventScroll: true })
  }
  clear.onclick = () => {
    picks.clear()
    refresh()
    restore()
  }
  function toggle(control: HTMLElement) {
    const id = control.dataset.compare
    if (!id || !control.isConnected) return
    last = control
    if (!picks.delete(id)) {
      if (picks.size === 3) {
        feedback.textContent = t('Maksimal 3 demo', 'Max. 3 demos')
        return
      }
      picks.set(id, {
        name: el('strong', control.parentElement || control).textContent || id,
        engine: control.dataset.engine || '',
      })
    }
    refresh()
  }
  function column(row: Row) {
    const copy = row.copy[lang]
    const selected = picks.get(row.id)?.engine
    const index = selected ? Math.max(0, row.engines.indexOf(selected)) : 0
    const engine = row.engines[index] || ''
    const card = node('article')
    const title = node('h3', row.name)
    title.lang = 'en'
    const image = node('img')
    image.alt = ''
    const media = node('div', '', 'card-media')
    media.append(image)
    const play = button(t('Putar', 'Play'))
    const details = button(t('Buka demo', 'Open demo'), true)
    const controls = node('div')
    controls.append(play, details)
    const notice = node('span')
    notice.setAttribute('role', 'status')
    function playback(state: boolean) {
      play.textContent = state ? t('Hentikan', 'Stop') : t('Putar', 'Play')
      play.setAttribute('aria-label', play.textContent + ' ' + row.name)
    }
    playback(false)
    details.setAttribute('aria-label', details.textContent + ' ' + row.name)
    details.onclick = () => {
      stop()
      modal.close()
      inspect(row, engine)
    }
    play.onclick = async () => {
      const same = playing?.parentElement === media
      stop()
      if (same) return
      notice.textContent = t('Memuat…', 'Loading…')
      const clip = node('video')
      playing = clip
      clip.muted = true
      clip.playsInline = true
      clip.ariaHidden = 'true'
      clip.disablePictureInPicture = true
      media.append(clip)
      playback(true)
      stop = () => {
        playing = undefined
        clip.onended = clip.onerror = clip.onplaying = null
        clip.pause()
        clip.removeAttribute('src')
        clip.load()
        clip.remove()
        playback(false)
        notice.textContent = ''
        stop = () => {}
      }
      const fail = () => {
        if (playing !== clip) return
        stop()
        notice.textContent = t(
          'Pratinjau gagal. Coba lagi atau buka demo.',
          'Preview unavailable. Retry or open the demo.',
        )
      }
      clip.onended = stop
      clip.onerror = fail
      clip.onplaying = () => {
        notice.textContent = ''
        clip.classList.add('playing')
      }
      if (!image.src && !pendingPreview(image)) setPreviewImage(image, row, lang, index, true)
      await pendingPreview(image)
      if (playing !== clip) return
      if (!image.src) return fail()
      clip.src = new URL('preview.mp4', image.src).href
      try {
        await clip.play()
      } catch {
        fail()
      }
    }
    setPreviewImage(image, row, lang, index, true)
    const info = (key: string, value: string) => {
      const box = node('div')
      box.append(node('span', key), node('p', value))
      return box
    }
    const device = info(t('Perangkat yang cocok', 'Recommended devices'), recommendationFor(row).label)
    const icon = deviceMark(row)
    icon.setAttribute('aria-hidden', 'true')
    el('p', device).prepend(icon)
    card.append(
      title,
      media,
      controls,
      notice,
      device,
      info(t('Pemicu', 'Trigger'), label('trigger', row.trigger)),
      info(t('Komponen', 'Component'), label('component', row.component)),
      info(t('Teknologi', 'Technology'), engineNames([engine])),
      info(t('Cara kerja', 'How it works'), copy.description || copy.title),
    )
    return card
  }
  open.onclick = async () => {
    const token = ++serial
    open.disabled = true
    feedback.textContent = t('Memuat…', 'Loading…')
    try {
      const rows = await load()
      if (token !== serial || document.querySelector('dialog[open]')) return
      const columns = Array.from(picks.keys(), (id) => {
        const row = rows.find((item) => item.id === id)
        if (!row) throw Error()
        return column(row)
      })
      grid.replaceChildren(...columns)
      pause()
      feedback.textContent = picks.size + ' / 3'
      open.disabled = false
      open.focus({ preventScroll: true })
      modal.showModal()
      grid.scrollLeft = modal.scrollTop = 0
      close.focus()
    } catch {
      feedback.textContent = t('Gagal. Coba lagi.', 'Load failed. Retry.')
    } finally {
      open.disabled = picks.size < 2
    }
  }
  close.onclick = () => modal.close()
  modal.onclose = () => {
    stop()
    grid.replaceChildren()
  }
  modal.onclick = (e) => {
    if (e.target === modal) {
      const rect = modal.getBoundingClientRect()
      if (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      )
        modal.close()
    }
  }
  window.addEventListener('popstate', () => {
    serial++
    if (modal.open) modal.close()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop()
  })
  window.addEventListener('pagehide', () => stop())
  return toggle
}
