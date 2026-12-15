import { el, t, lang, all, plainClick } from './dom'
import { routes, other } from '../lib/shared'
import { duration, type Destination, type AuthStatus } from '../lib/pro'
import { api, message, destination, nextPath, withIntent } from './service'
const mode = el('#content').dataset.step as 'register' | 'verify' | 'login'
const verify = mode === 'verify',
  register = mode === 'register'
const u = routes(lang),
  alt = routes(other(lang))
const area = el(verify ? '#challenge' : '#access'),
  progress = el('#progress'),
  error = el('#access-error'),
  retry = el('#retry')
const failure = el('#message'),
  swap = el<HTMLAnchorElement>('#switch-mode')
const context = el('#purpose'),
  changeLang = el<HTMLAnchorElement>('[data-lang]')
let intent = destination()
let busy = false,
  clock = 0
type Delivery = {
  purpose: string
  alias: string | null
  destination: Destination
  code: string | null
  seconds: number
  resendIn: number
  locked: boolean
}
function links() {
  if (intent.months)
    context.textContent = t('Melanjutkan Pro ', 'Continuing to Pro · ') + duration(intent.months, lang)
  if (intent.order)
    context.textContent = t('Masuk untuk memeriksa pesanan Anda.', 'Sign in to check your order.')
  if (intent.add && !intent.months && !intent.order)
    context.textContent = t(
      'Masuk untuk membuka pilihan di papan.',
      'Sign in to open your board selection.',
    )
  changeLang.href = verify ? alt.verify : withIntent(alt[mode], intent)
  swap.href = withIntent(register || verify ? u.login : u.register, intent)
  if (verify) el<HTMLAnchorElement>('#new-user').href = withIntent(u.register, intent)
}
function feedback(text: string) {
  error.hidden = !text
  failure.textContent = text
  retry.hidden = true
  el('#account-link').hidden = true
}
async function work(callback: () => Promise<void>) {
  if (busy) return
  busy = true
  feedback('')
  progress.textContent = t('Memeriksa…', 'Checking…')
  area.setAttribute('aria-busy', 'true')
  const commands = all<HTMLButtonElement>('button:not(:disabled)', area)
  for (const button of commands) button.disabled = true
  try {
    await callback()
  } catch (err) {
    const code = err instanceof Error ? err.message : 'offline'
    feedback(message(err))
    retry.hidden = !area.hidden && !['offline', 'TimeoutError', 'Failed to fetch'].includes(code)
    el('#account-link').hidden = code !== 'signed'
    if (code === 'expired' || code === 'signup') area.hidden = true
    failure.focus()
  } finally {
    progress.textContent = ''
    for (const button of commands) button.disabled = false
    area.removeAttribute('aria-busy')
    busy = false
    if (verify && !area.hidden) tick()
  }
}

let expiry = 0,
  resendAt = 0,
  locked = false
function tick() {
  const seconds = Math.max(0, Math.ceil((expiry - Date.now()) / 1000))
  const wait = Math.max(0, Math.ceil((resendAt - Date.now()) / 1000))
  const resend = el<HTMLButtonElement>('#resend')
  resend.disabled = busy || wait > 0
  resend.textContent = t('Kirim ulang kode', 'Resend code') + (wait ? ' (' + wait + ' s)' : '')
  el('#expires').textContent = locked
    ? t('Batas percobaan tercapai. Minta kode baru.', 'Attempt limit reached. Request a fresh code.')
    : seconds
      ? t('Sisa waktu ', 'Time left ') +
        Math.floor(seconds / 60) +
        ':' +
        String(seconds % 60).padStart(2, '0')
      : t('Kode kedaluwarsa. Minta kode baru.', 'Code expired. Request another one.')
  el<HTMLButtonElement>('#confirm-code').disabled = busy || locked || !seconds
  if (locked || !seconds) {
    el('.inbox').hidden = true
    el('#receipt').textContent = ''
    if (!wait) clearInterval(clock)
  }
}
async function delivery() {
  const value = await api<Delivery>('auth/challenge')
  intent = value.destination
  links()
  if (value.purpose === 'register') {
    swap.href = withIntent(u.register, intent)
    swap.textContent = t('Ubah email pendaftaran', 'Change registration email')
    el('#new-user').hidden = true
  }
  if (value.purpose === 'link' || value.purpose === 'unlink') {
    context.textContent =
      value.purpose === 'link'
        ? t('Tautkan Google simulasi ke akun ini.', 'Link simulated Google to this account.')
        : t('Lepas Google simulasi dari akun ini.', 'Unlink simulated Google from this account.')
    swap.href = u.account + '#methods'
    swap.textContent = t('Kembali ke akun', 'Back to account')
    el('#new-user').hidden = true
  }
  el('#recipient').textContent = value.alias || t('Kunci akun uji lama', 'Legacy test account key')
  el('#receipt').textContent = value.code || ''
  el('.inbox').hidden = !value.code
  const otp = el<HTMLInputElement>('#otp')
  otp.value = ''
  area.hidden = false
  expiry = Date.now() + 1000 * value.seconds
  resendAt = Date.now() + 1000 * value.resendIn
  locked = value.locked
  clearInterval(clock)
  tick()
  clock = window.setInterval(tick, 1000)
  otp.focus({ preventScroll: true })
}
async function boot() {
  const info = await api<AuthStatus>('auth/status?flow=access')
  if (info.mode !== 'local') {
    feedback(
      t(
        'Akun uji belum terhubung. Galeri tetap gratis.',
        'Test accounts are unavailable. The gallery stays free.',
      ),
    )
    retry.hidden = false
    return
  }
  if (verify) return delivery()
  if (info.signedIn) {
    location.replace(nextPath(intent))
    return
  }
  area.hidden = false
}
type Result = { ok: true; destination: Destination }
if (verify) {
  for (const link of [swap, el<HTMLAnchorElement>('#new-user')]) {
    link.onclick = (event) => {
      if (!plainClick(event)) return
      event.preventDefault()
      void work(async () => {
        await api('auth/cancel', 'POST', {})
        clearInterval(clock)
        el('#receipt').textContent = ''
        el<HTMLInputElement>('#otp').value = ''
        location.replace(link.href)
      })
    }
  }
  const otp = el<HTMLInputElement>('#otp')
  el('#fill-code').onclick = () => {
    otp.value = el('#receipt').textContent || ''
    otp.focus()
  }
  el('#resend').onclick = () =>
    work(async () => {
      await api('auth/resend', 'POST', {})
      await delivery()
      el<HTMLDetailsElement>('.inbox').open = true
    })
  el<HTMLFormElement>('#verify').onsubmit = (e) => {
    e.preventDefault()
    void work(async () => {
      try {
        const result = await api<Result>('auth/verify', 'POST', { otp: otp.value })
        otp.value = ''
        el('#receipt').textContent = ''
        location.replace(nextPath(result.destination))
      } catch (err) {
        if (err instanceof Error && err.message === 'code') await delivery()
        throw err
      }
    })
  }
} else {
  const email = el<HTMLInputElement>('#email'),
    fake = el<HTMLInputElement>('#google-email')
  const terms = document.querySelector<HTMLInputElement>('#accept')
  const dialog = el<HTMLDialogElement>('#google-choice')
  const purpose = register ? 'register' : 'login'
  for (const input of [email, fake]) input.oninput = () => input.setCustomValidity('')
  function identify(field: HTMLInputElement, google = false) {
    if (terms && !terms.reportValidity()) return
    const alias = field.value.trim().toLowerCase()
    if (!/^[a-z0-9][a-z0-9_-]{0,40}@example\.test$/.test(alias)) {
      field.setCustomValidity(
        t(
          'Gunakan nama rekaan, misalnya kincir@example.test.',
          'Use a fictional address like wheel@example.test.',
        ),
      )
      field.reportValidity()
      return
    }
    if (google) {
      dialog.close()
      email.value = alias
    }
    void work(async () => {
      const result = await api<Result>(google ? 'auth/google' : 'auth/code', 'POST', {
        alias,
        purpose,
        accepted: !!terms?.checked,
        destination: intent,
      })
      location.assign(google ? nextPath(result.destination) : u.verify)
    })
  }
  el<HTMLFormElement>('#identify').onsubmit = (e) => {
    e.preventDefault()
    identify(email)
  }
  el('#google').onclick = () => {
    if (terms && !terms.reportValidity()) return
    fake.value = email.value || 'kincir@example.test'
    dialog.showModal()
    fake.select()
  }
  el('#close-google').onclick = () => dialog.close()
  el<HTMLFormElement>('#google-form').onsubmit = (e) => {
    e.preventDefault()
    identify(fake, true)
  }
  if (!register)
    el<HTMLFormElement>('#existing').onsubmit = (e) => {
      e.preventDefault()
      void work(async () => {
        const input = el<HTMLInputElement>('#saved-key')
        await api('auth/code', 'POST', {
          key: input.value.trim(),
          purpose: 'legacy',
          destination: intent,
        })
        input.value = ''
        location.assign(u.verify)
      })
    }
}
links()
retry.onclick = () => work(boot)
addEventListener('pagehide', () => {
  clearInterval(clock)
  if (verify) {
    el('#receipt').textContent = ''
    el<HTMLInputElement>('#otp').value = ''
  }
  area.hidden = true
})
addEventListener('pageshow', (e) => {
  if (e.persisted) void work(boot)
})
void work(boot)
