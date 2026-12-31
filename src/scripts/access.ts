import { el, t, lang, all, plainClick } from './dom'
import { routes, other } from '../lib/shared'
import { duration, type Destination, type AuthStatus } from '../lib/pro'
import { api, message, destination, nextPath, withIntent, notifySession } from './service'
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
let production = false,
  googleOnly = false,
  termsVersion: string | undefined
let busy = false,
  clock = 0
type Delivery = {
  purpose: string
  alias: string | null
  destination: Destination
  code?: string | null
  seconds: number
  resendIn: number
  locked: boolean
}
function links() {
  if (!verify) {
    if (intent.identify) {
      context.textContent = t(
        'Masuk atau daftar gratis untuk melanjutkan ke Kenali pola.',
        'Sign in or register for free to return to Identify patterns.',
      )
    } else if (intent.bookmark) {
      context.textContent = register
        ? t('Daftar gratis untuk menyimpan demo pilihanmu.', 'Sign up for free to bookmark this demo.')
        : t(
            'Setelah masuk, demo ini otomatis tersimpan di browser ini.',
            'Sign in to save this demo automatically in this browser.',
          )
    } else if (intent.months) {
      const term = duration(intent.months, lang)
      context.textContent = register
        ? t(`Daftar untuk melanjutkan pembelian Pro ${term}.`, `Sign up to continue with Pro (${term}).`)
        : t(`Masuk untuk melanjutkan pembelian Pro ${term}.`, `Sign in to continue with Pro (${term}).`)
    } else if (intent.order)
      context.textContent = register
        ? t(
            'Sudah memesan Pro? Masuk dengan email yang kamu gunakan saat memesan.',
            'Already ordered Pro? Sign in with the email you used for the order.',
          )
        : t('Masuk untuk memeriksa pesananmu.', 'Sign in to check your order.')
    else if (intent.add)
      context.textContent = register
        ? t(
            'Daftar untuk melanjutkan dengan pola pilihanmu.',
            'Sign up to continue with your selected pattern.',
          )
        : t(
            'Masuk untuk melanjutkan dengan pola pilihanmu.',
            'Sign in to continue with your selected pattern.',
          )
  }
  changeLang.href = verify ? alt.verify : withIntent(alt[mode], intent)
  swap.href = withIntent(register || verify ? u.login : u.register, intent)
  const passwordLogin = document.querySelector<HTMLAnchorElement>('#password-login')
  if (passwordLogin) passwordLogin.href = withIntent(u.login, intent)
  if (passwordLogin || (register && new URLSearchParams(location.search).get('method') === 'code')) {
    for (const link of [changeLang, swap]) {
      const url = new URL(link.href)
      url.searchParams.set('method', 'code')
      link.href = url.href
    }
  }
  if (verify) el<HTMLAnchorElement>('#new-user').href = withIntent(u.register, intent)
}
function feedback(text: string) {
  error.hidden = !text
  failure.textContent = text
  retry.hidden = true
  el('#account-link').hidden = true
}
function accessMessage(err: unknown) {
  if (googleOnly && err instanceof Error && ['google', 'link'].includes(err.message))
    return t(
      'Verifikasi belum selesai. Coba lagi dengan akun Google yang diizinkan.',
      'Verification did not finish. Try again with the approved Google account.',
    )
  return message(err)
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
    feedback(accessMessage(err))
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
        ? t('Tautkan Google ke akun ini.', 'Link Google to this account.')
        : t('Lepas Google dari akun ini.', 'Unlink Google from this account.')
    swap.href = u.account + '#methods'
    swap.textContent = t('Kembali ke akun', 'Back to account')
    el('#new-user').hidden = true
  }
  el('#recipient').textContent = value.alias || t('Kunci akun uji lama', 'Legacy test account key')
  el('#receipt').textContent = production ? '' : value.code || ''
  el('.inbox').hidden = production || !value.code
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
  production = info.mode === 'production'
  googleOnly = !!info.googleOnly
  termsVersion = info.terms
  el('.sandbox').hidden = info.mode !== 'local'
  if (info.mode === 'disabled') {
    feedback(
      t(
        'Layanan akun belum tersedia. Coba lagi nanti atau buka galeri gratis.',
        'Accounts are unavailable. Try again later or browse the free gallery.',
      ),
    )
    retry.hidden = false
    return
  }
  if (verify) {
    if (googleOnly) {
      location.replace(withIntent(u.login, intent))
      return
    }
    if (production)
      context.textContent = t(
        'Masukkan enam angka yang dikirim ke email Anda.',
        'Enter the six digits sent to your email.',
      )
    return delivery()
  }
  if (info.signedIn) {
    if (new URLSearchParams(location.search).get('authResult') === 'google') notifySession()
    location.replace(nextPath(intent))
    return
  }
  if (production) {
    const email = el<HTMLInputElement>('#email')
    email.maxLength = 254
    email.autocomplete = 'email'
    email.removeAttribute('placeholder')
    el('#email-label').textContent = t('Alamat email', 'Email address')
    el('#address-note').textContent = t(
      'Kode 6 digit akan dikirim ke email ini dan berlaku selama 5 menit.',
      'We’ll email you a 6-digit code that expires in 5 minutes.',
    )
    el('#code-label').textContent = register
      ? t('Kirim kode pendaftaran', 'Send sign-up code')
      : t('Kirim kode masuk', 'Send sign-in code')
    el('#google').removeAttribute('aria-haspopup')
    if (info.localPreview && !googleOnly)
      context.textContent = t(
        'Uji lokal. Gunakan akun Google atau alamat email penguji yang sama.',
        'Local testing. Use the approved Google account or its email address.',
      )
    if (googleOnly) {
      context.textContent = t(
        'Uji lokal khusus akun Google yang diizinkan.',
        'Local testing is limited to the approved Google account.',
      )
      email.disabled = true
      el('#identify .rule').hidden = true
      el('#identify label:has(#email)').hidden = true
      el('#address-note').hidden = true
      el('#request-code').hidden = true
    }
    if (!register) el('.legacy').hidden = true
    const code = new URLSearchParams(location.search).get('authError')
    if (code && ['signup', 'google', 'link', 'suspended'].includes(code))
      feedback(accessMessage(new Error(code)))
  }
  area.hidden = false
  if (
    info.mode === 'local' &&
    document.querySelector('#password-login') &&
    location.hash === '#google-choice'
  ) {
    history.replaceState(history.state, '', location.pathname + location.search)
    openTestGoogle()
  }
}
function openTestGoogle() {
  const field = el<HTMLInputElement>('#google-email')
  field.value = el<HTMLInputElement>('#email').value || 'kincir@example.test'
  field.setCustomValidity('')
  el<HTMLDialogElement>('#google-choice').showModal()
  field.select()
}
type Result = { ok: true; destination: Destination; redirect?: string }
function googleRedirect(result: Result) {
  const url = new URL(result.redirect || '')
  if (url.origin !== 'https://accounts.google.com') throw Error('google')
  location.assign(url.href)
}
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
      if (!production) el<HTMLDetailsElement>('.inbox').open = true
    })
  el<HTMLFormElement>('#verify').onsubmit = (e) => {
    e.preventDefault()
    void work(async () => {
      try {
        const result = await api<Result>('auth/verify', 'POST', { otp: otp.value, language: lang })
        otp.value = ''
        el('#receipt').textContent = ''
        if (result.redirect) googleRedirect(result)
        else location.replace(nextPath(result.destination))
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
    if (!production && !/^[a-z0-9][a-z0-9_-]{0,40}@example\.test$/.test(alias)) {
      field.setCustomValidity(
        t(
          'Gunakan nama rekaan, misalnya kincir@example.test.',
          'Use a fictional address like wheel@example.test.',
        ),
      )
      field.reportValidity()
      return
    }
    if (google && !production) {
      dialog.close()
      email.value = alias
    }
    void work(async () => {
      const result = await api<Result>(google ? 'auth/google' : 'auth/code', 'POST', {
        alias: google && production ? undefined : alias,
        purpose,
        language: lang,
        terms: register ? termsVersion : undefined,
        accepted: !!terms?.checked,
        destination: intent,
      })
      if (google && production) googleRedirect(result)
      else location.assign(google ? nextPath(result.destination) : u.verify)
    })
  }
  el<HTMLFormElement>('#identify').onsubmit = (e) => {
    e.preventDefault()
    identify(email)
  }
  el('#google').onclick = () => {
    if (terms && !terms.reportValidity()) return
    if (production) return identify(email, true)
    openTestGoogle()
  }
  el('#close-google').onclick = () => dialog.close()
  dialog.onclose = () => el('#google').focus({ preventScroll: true })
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
