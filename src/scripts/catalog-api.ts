import { el, t, all, resetCopy, copyText } from './dom'

const form = el<HTMLFormElement>('#playground')
const submit = el<HTMLButtonElement>('#request-send')
const copy = el<HTMLButtonElement>('#copy-url')
const resource = el<HTMLSelectElement>('#resource')
const request = el('#request-url')
const snippet = el('#request-code')
const sample = el('figure:has(#request-code)')
const copyCode = el<HTMLButtonElement>('button', sample)
const copyStatus = el('.copy-status', sample)
const output = el('#response-json')
const status = el('#request-status')
const copied = el('#copied')
const fallback = el<HTMLInputElement>('#url-fallback')
let controller: AbortController | undefined
let target: URL | undefined
const reset = () => {
  resetCopy(copy)
  resetCopy(copyCode)
  controller?.abort()
  controller = undefined
  status.textContent = ''
  status.removeAttribute('data-failed')
  output.textContent = ''
  output.hidden = true
  copied.textContent = copyStatus.textContent = ''
  fallback.hidden = true
  form.removeAttribute('aria-busy')
  for (const group of all('[data-for]', form)) {
    group.hidden = group.dataset.for !== resource.value
    for (const control of all<HTMLInputElement | HTMLSelectElement>('input,select', group))
      control.disabled = group.hidden
  }
  const data = new FormData(form)
  const value = (name: string) => String(data.get(name) || '').trim()
  const endpoint =
    resource.value === 'detail'
      ? 'examples/' + value('id')
      : resource.value === 'categories'
        ? 'categories'
        : 'examples'
  if (!form.checkValidity()) {
    target = undefined
    copyCode.disabled = copy.disabled = true
    submit.disabled = false
    request.textContent = snippet.textContent = t('Periksa nilai parameter.', 'Check the parameters.')
    return
  }
  const url = new URL('/api/v1/' + endpoint, location.origin)
  for (const key of ['lang', 'category', 'engine', 'q', 'page', 'limit']) {
    const v = value(key)
    if (!v) continue
    // Number inputs also accept scientific notation and leading zeroes.
    const normalized = key === 'page' || key === 'limit' ? String(Number(v)) : v
    if (key !== 'page' || normalized !== '1') url.searchParams.set(key, normalized)
  }
  target = url
  submit.disabled = copyCode.disabled = copy.disabled = false
  request.textContent = url.pathname + url.search
  snippet.textContent = `const res = await fetch(${JSON.stringify(url.href)}, { credentials: "omit" })
if (!res.ok) throw new Error(String(res.status))
const data = await res.json()
console.log(data)`
}
form.addEventListener('input', reset)
window.addEventListener('pageshow', reset)
window.addEventListener('pagehide', () => controller?.abort())
reset()
copy.addEventListener('click', async () => {
  const url = target
  if (!url) return
  copied.textContent = ''
  fallback.hidden = true
  const result = await copyText(copy, url.href, () => target === url)
  if (result === 'copied') {
    copied.textContent = t('URL disalin.', 'URL copied.')
  } else if (result === 'manual') {
    copied.textContent = t('Salin URL dari kolom berikut.', 'Copy the URL from the field below.')
    fallback.value = url.href
    fallback.hidden = false
    fallback.focus()
    fallback.select()
  }
})
form.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (controller || !target) return
  controller = new AbortController()
  const signal = controller.signal
  const timeout = window.setTimeout(() => controller?.signal === signal && controller.abort(), 10000)
  output.hidden = true
  submit.disabled = true
  status.textContent = t('Mengambil data…', 'Fetching data…')
  status.removeAttribute('data-failed')
  form.setAttribute('aria-busy', 'true')
  try {
    const response = await fetch(target, { credentials: 'omit', signal, redirect: 'error' })
    if (!response.headers.get('content-type')?.includes('application/json'))
      throw Error('Invalid content type')
    const payload = await response.json()
    if (signal.aborted || controller?.signal !== signal) return
    const message =
      response.status === 429
        ? t('Batas permintaan tercapai. Coba lagi nanti.', 'Rate limit reached. Try again later.')
        : response.status === 404
          ? t('ID tidak ditemukan.', 'ID not found.')
          : response.status === 400
            ? t('Periksa parameter.', 'Check your parameters.')
            : !response.ok
              ? t('Katalog belum tersedia.', 'Catalog unavailable.')
              : Array.isArray(payload?.items)
                ? payload.items.length
                  ? payload.items.length +
                    t(' dari ', ' of ') +
                    payload.total +
                    t(' hasil.', ' results.')
                  : t(
                      'Halaman ini kosong. Ubah filter atau nomor halaman.',
                      'No results on this page. Change the filters or page number.',
                    )
                : payload?.name
    if (typeof message !== 'string') throw Error('Invalid response')
    status.textContent = 'HTTP ' + response.status + ' · ' + message
    status.toggleAttribute('data-failed', !response.ok)
    output.textContent = JSON.stringify(payload, null, 2)
    output.hidden = false
    output.scrollTop = 0
  } catch {
    if (controller?.signal === signal) {
      status.setAttribute('data-failed', '')
      status.textContent = t(
        'Permintaan gagal. Periksa koneksi dan kirim ulang.',
        'Request failed. Check your connection and try again.',
      )
    }
  } finally {
    window.clearTimeout(timeout)
    if (controller?.signal === signal) {
      controller = undefined
      submit.disabled = false
      form.removeAttribute('aria-busy')
    }
  }
})
