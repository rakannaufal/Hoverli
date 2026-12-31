import { proEnabled } from '../lib/features.mjs'
import { routes } from '../lib/shared'
import { all, el, lang, node, t } from './dom'
import { actorName, type Run } from './staff-ui'
import { focusPanel } from './workspace'
import { dutyName, renderOperations, renderInbox, type Duty } from './staff-operations'

type Session = {
  identity: {
    principal: string
    duty: Duty
    scope: string | null
    expires: string
  }
  mode: string
  binding: string
  expiresAt: number
}
const u = routes(lang)
const status = el('#staff-status')
const retry = el<HTMLButtonElement>('#staff-retry')
const form = document.querySelector<HTMLFormElement>('#staff-form')
const busy = t('Memeriksa akses…', 'Checking access…')
const offline = t(
  'Ruang staf belum tersedia. Hubungi pengelola akses jika masalah berlanjut.',
  'The staff workspace is unavailable. Contact your access manager if this continues.',
)
const changed = t(
  'Status berubah atau tindakan tidak tersedia. Periksa data terbaru sebelum mencoba lagi.',
  'The status has changed or the action is unavailable. Check the latest data before retrying.',
)
let session: Session | undefined
let timer = 0
let checking = false

function clearWorkspace() {
  session = undefined
  window.clearTimeout(timer)
  if (form) {
    form.reset()
    return
  }
  el('#staff-workspace').hidden = true
  el('#staff-logout').hidden = el('#staff-simulation').hidden = true
  el('#staff-principal').removeAttribute('title')
  window.dispatchEvent(new Event('identitychange'))
  for (const id of ['staff-inbox', 'staff-panel', 'staff-principal', 'staff-duty', 'staff-title'])
    el('#' + id).replaceChildren()
}
function leave() {
  clearWorkspace()
  location.replace(u.staffLogin)
}
async function post(data: Record<string, string | undefined>) {
  let response: Response
  try {
    response = await fetch('/api/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-guide': '1' },
      body: JSON.stringify(data),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(100000),
    })
  } catch {
    throw Error(
      t(
        'Koneksi terputus. Periksa hasil tindakan sebelum mengulang.',
        'Connection interrupted. Check the outcome before retrying.',
      ),
    )
  }
  if (response.ok) return response.json()
  if (response.status === 401) {
    if (form && data.action === 'session') return null
    if (!form) leave()
    throw Error(
      t(
        'Kode tidak valid atau sudah kedaluwarsa. Minta kode baru.',
        'Invalid or expired code. Request another code.',
      ),
    )
  }
  if (response.status === 403) {
    if (!form) clearWorkspace()
    retry.hidden = false
    status.textContent = t(
      'Akses ditolak. Periksa kembali tugas Anda.',
      'Access denied. Check your assigned duty.',
    )
    throw Error(status.textContent)
  }
  if (response.status === 429)
    throw Error(t('Terlalu banyak permintaan. Tunggu satu menit.', 'Too many requests. Wait a minute.'))
  if (response.status === 409) throw Error(changed)
  if (response.status === 400)
    throw Error(t('Periksa nilai dan format isian.', 'Check the values and format.'))
  throw Error(offline)
}
const run: Run = async (action, target, decision, evidence) => {
  const binding = session?.binding
  if (!binding) throw Error(changed)
  const data = await post({ action, target, decision, evidence, binding })
  if (binding !== session?.binding) throw Error(changed)
  return data.result
}
function menu({ duty, scope }: Session['identity']) {
  if (!proEnabled) {
    if (duty === 'support') return ['tickets']
    if (duty === 'auditor') return ['audit']
    if (duty === 'owner' || duty === 'finance' || scope === 'finance') return []
  }
  switch (duty) {
    case 'owner':
      return ['business', 'vouchers']
    case 'support':
      return ['tickets', 'vouchers', 'credits']
    case 'editor':
      return ['catalog']
    case 'finance':
      return ['report', 'refunds', 'reviews', 'vouchers', 'credits']
    case 'access':
      return ['customers', 'staff', 'pending']
    case 'auditor':
      return ['audit', 'vouchers', 'credits']
    case 'reviewer':
      return scope === 'finance'
        ? ['pending', 'report', 'refunds', 'reviews', 'vouchers', 'credits']
        : ['pending']
    default:
      return []
  }
}

async function showPanel(focus = false) {
  if (!session) return
  const { duty } = session.identity
  const views = menu(session.identity)
  const requested = location.hash.slice(1)
  const active = views.includes(requested) ? requested : views[0]
  const title = el('#staff-title')
  const nav = el('#staff-nav')
  if (
    duty === 'reviewer' &&
    views[0] === 'pending' &&
    nav.firstElementChild?.getAttribute('href') !== '#pending'
  )
    nav.prepend(el('#staff-nav a[href="#pending"]'))
  for (const a of all<HTMLAnchorElement>('#staff-nav a')) {
    const id = a.hash.slice(1)
    a.hidden = !views.includes(id)
    if (id === active) {
      a.setAttribute('aria-current', 'page')
      title.textContent = a.textContent
    } else a.removeAttribute('aria-current')
  }
  const inbox = node('div')
  el('#staff-inbox').replaceChildren(inbox)
  if (views.length && ['access', 'editor', 'finance'].includes(duty)) void renderInbox(inbox, duty, run)
  const panel = node('div')
  el('#staff-panel').replaceChildren(panel)
  el<HTMLAnchorElement>('[data-lang]').hash = active || ''
  if (!views.length) {
    title.textContent = t('Tidak ada tugas aktif', 'No active tasks')
    panel.textContent = t(
      'Fitur untuk peran ini sedang dinonaktifkan.',
      'Tools for this role are currently unavailable.',
    )
    if (focus) focusPanel(title)
    return
  }
  if (focus) focusPanel(title)
  panel.textContent = t('Memuat…', 'Loading…')
  try {
    if (active === 'credits') {
      const { renderCreditCases } = await import('./staff-credits')
      if (panel.isConnected) await renderCreditCases(panel, duty, run)
    } else if (active === 'vouchers') {
      const { renderVouchers } = await import('./staff-vouchers')
      if (panel.isConnected) await renderVouchers(panel, duty, run)
    } else if (duty === 'owner') {
      const { renderBusiness } = await import('./staff-business')
      if (panel.isConnected) await renderBusiness(panel, run)
    } else if (duty === 'support' || duty === 'editor') {
      const { renderContent } = await import('./staff-content')
      if (panel.isConnected) await renderContent(panel, duty, run, true)
    } else if (
      (duty === 'finance' || duty === 'reviewer') &&
      (active === 'report' || active === 'reviews' || active === 'refunds')
    ) {
      const { renderFinance } = await import('./staff-finance')
      if (panel.isConnected) await renderFinance(panel, duty, active, run, true)
    } else if (duty === 'access' && active === 'customers') {
      const { renderCustomers } = await import('./staff-customers')
      if (panel.isConnected) await renderCustomers(panel, run)
    } else if (active === 'staff' || active === 'pending' || active === 'audit') {
      await renderOperations(panel, active, session.identity.principal, run)
    } else throw Error(offline)
  } catch {
    if (!panel.isConnected) return
    panel.textContent = offline
    const reload = node('button', t('Muat ulang', 'Reload'), 'action')
    reload.onclick = () => location.reload()
    panel.append(reload)
  }
}
async function check() {
  if (checking) return
  checking = true
  retry.hidden = true
  if (!session) status.textContent = busy
  try {
    const info: Session | null = await post({ action: 'session' })
    if (form) {
      if (info) location.replace(u.admin)
      else {
        form.hidden = false
        status.textContent = ''
      }
      return
    }
    if (!info) return leave()
    if (session?.binding === info.binding) return
    clearWorkspace()
    session = info
    const { identity } = info
    const ttl = Math.min(info.expiresAt, Date.parse(identity.expires)) - Date.now()
    if (!Number.isFinite(ttl) || ttl <= 0)
      throw Error(
        t('Periksa waktu perangkat dan masa sesi.', 'Check your device time and session expiry.'),
      )
    timer = window.setTimeout(leave, Math.min(ttl, 900000))
    el('#staff-workspace').hidden = false
    const account = el('#staff-principal')
    account.textContent = actorName(identity.principal)
    account.title = identity.principal
    el('#staff-duty').textContent = dutyName(identity.duty, identity.scope)
    el('#staff-simulation').hidden = info.mode !== 'sandbox'
    el('#staff-logout').hidden = false
    window.dispatchEvent(new Event('identitychange'))
    status.textContent = ''
    void showPanel()
  } catch (error) {
    clearWorkspace()
    status.textContent = error instanceof Error ? error.message : offline
    retry.hidden = false
  } finally {
    checking = false
  }
}
retry.onclick = () => void check()
if (form) {
  const submit = el<HTMLButtonElement>('#staff-submit')
  const code = el<HTMLInputElement>('#staff-code')
  form.onsubmit = async (event) => {
    event.preventDefault()
    if (submit.disabled) return
    submit.disabled = true
    status.textContent = busy
    try {
      await post({ action: 'login', code: code.value })
      location.replace(u.admin)
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : offline
      submit.disabled = false
      code.focus()
    } finally {
      code.value = ''
    }
  }
} else {
  const logout = el<HTMLButtonElement>('#staff-logout')
  logout.onclick = async () => {
    if (logout.disabled) return
    logout.disabled = true
    clearWorkspace()
    status.textContent = t('Menutup sesi…', 'Closing session…')
    try {
      await post({ action: 'logout' })
      leave()
    } catch {
      status.textContent = t(
        'Sesi di server belum dipastikan berakhir. Coba keluar lagi.',
        'Server sign-out is unconfirmed. Try signing out again.',
      )
      logout.hidden = false
      logout.disabled = false
    }
  }
  window.addEventListener('hashchange', () => void showPanel(true))
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && session) void check()
  })
}
window.addEventListener('pagehide', clearWorkspace)
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload()
})
void check()
