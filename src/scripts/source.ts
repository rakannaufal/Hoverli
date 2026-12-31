import { el, t, copyText, resetCopy } from './dom'
import { folder, zipFor, type Detail, type Implementation } from '../lib/shared'
type Source = {
  id: string
  locale: string
  revision: string
  engine: string
  files: Record<string, string>
  hashes: Record<string, string>
}
let controller: AbortController | undefined
let current: Detail, variant: Implementation
let content: Source | undefined
const area = el('#source')
const manual = el<HTMLTextAreaElement>('#manual-copy')
const pre = el('pre', el('.source'))
function closeManual() {
  manual.hidden = true
  manual.value = ''
  pre.hidden = false
}
const archive = el<HTMLAnchorElement>('#zip')
const note = el('#file-note')
const selector = el<HTMLSelectElement>('#source-file')
const copy = el<HTMLButtonElement>('#copy')
const retry = el('#reload-code')
function reset() {
  resetCopy(copy)
  closeManual()
  copy.disabled = selector.disabled = true
  retry.hidden = true
  archive.hidden = true
  content = undefined
  selector.replaceChildren()
  note.textContent = ''
  note.classList.remove('error')
  area.textContent = ''
}
export function cancelCode() {
  controller?.abort()
  reset()
}
export async function hash(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, '0')).join('')
}
function render() {
  resetCopy(copy)
  copy.title = t('Salin ', 'Copy ') + selector.value
  copy.setAttribute('aria-label', copy.title)
  closeManual()
  area.textContent = content?.files[selector.value] || ''
  pre.scrollTo(0, 0)
  note.textContent = ''
}
export async function source(d: Detail, impl: Implementation) {
  cancelCode()
  current = d
  variant = impl
  const path = '/library' + folder(d, impl)
  controller = new AbortController()
  const { signal } = controller
  el('#requirements').textContent = impl.spec
  el('#setup').textContent =
    impl.steps +
    (impl.assets.length
      ? ' ' + t('Aset dalam ZIP', 'Assets in the ZIP') + ' · ' + impl.assets.join(', ')
      : '')
  el('#license').textContent = impl.license
  area.textContent = t('Memuat berkas…', 'Loading files…')
  try {
    const res = await fetch(path + '/source.json', { signal })
    if (!res.ok) throw Error()
    const data: Source = await res.json()
    if (
      data.id !== d.id ||
      data.locale !== d.locale ||
      data.engine !== impl.engine ||
      data.revision !== impl.revision ||
      !data.files['index.html']
    )
      throw Error()
    const revision = (await hash(JSON.stringify(data.hashes, null, 2) + '\n')).slice(0, 12)
    if (
      revision !== impl.revision ||
      Object.keys(data.hashes).length !== Object.keys(data.files).length + impl.assets.length
    )
      throw Error()
    if (impl.assets.some((file) => !data.hashes[file] || Object.hasOwn(data.files, file))) throw Error()
    for (const [key, text] of Object.entries(data.files)) {
      if (!/^[\w.-]+$/.test(key) || typeof text !== 'string' || (await hash(text)) !== data.hashes[key])
        throw Error()
    }
    if (signal.aborted) return
    content = data
    selector.replaceChildren(...Object.keys(data.files).map((f) => new Option(f, f)))
    archive.href = zipFor(d, impl)
    archive.download = d.id + '-' + impl.engine + '-' + d.locale + '.zip'
    archive.hidden = copy.disabled = selector.disabled = false
    render()
  } catch {
    if (signal.aborted) return
    note.classList.add('error')
    note.textContent = t(
      'Berkas gagal dimuat atau versinya tidak cocok. Muat ulang sebelum menyalin.',
      'Files could not be loaded or verified. Reload before copying.',
    )
    area.textContent = ''
    retry.hidden = false
  }
}
selector.onchange = render
retry.onclick = () => source(current, variant)
const wrap = el<HTMLInputElement>('#wrap')
wrap.checked = matchMedia('(max-width: 580px)').matches
function updateWrap() {
  el('.source').classList.toggle('wrap', wrap.checked)
}
updateWrap()
wrap.onchange = updateWrap
copy.onclick = async () => {
  const data = content,
    file = selector.value
  if (!data?.files[file]) return
  note.textContent = ''
  closeManual()
  const result = await copyText(
    copy,
    data.files[file],
    () => content === data && selector.value === file,
  )
  if (result === 'copied') {
    note.textContent = t('Berkas tersalin.', 'File copied.')
  } else if (result === 'manual') {
    manual.value = data.files[file]
    pre.hidden = true
    manual.hidden = false
    manual.focus()
    manual.select()
    note.textContent = t(
      'Teks dipilih. Tekan Ctrl+C atau ⌘C untuk menyalin.',
      'Text selected. Press Ctrl+C or ⌘C to copy.',
    )
  }
}
