import { proEnabled } from '../lib/features.mjs'
import { moment } from '../lib/pro'
import { lang, node, t } from './dom'
import { button, field, notice, table, type Run } from './staff-ui'
import { focusPanel } from './workspace'

const plans = {
  free: t('Gratis', 'Free'),
  pro: t('Pro aktif', 'Active Pro'),
  expired: t('Mantan Pro', 'Former Pro'),
}
const filters = {
  all: t('Semua pengguna', 'All users'),
  ...(proEnabled ? plans : {}),
  suspended: t('Ditangguhkan', 'Suspended'),
}
const actions = {
  'customer-signout': t('Akhiri semua sesi', 'End all sessions'),
  'customer-suspend': t('Tangguhkan akses', 'Suspend access'),
  'customer-resume': t('Pulihkan akses', 'Restore access'),
}
type Action = keyof typeof actions
type Customer = {
  id: string
  name: string
  email: string
  plan: keyof typeof plans
  suspended_at: string | null
}
type Detail = Customer & { joined: string; google: boolean; sessions: number; version: number }
type Page = { rows: Customer[]; more: boolean }
const access = (item: Customer) => (item.suspended_at ? filters.suspended : t('Aktif', 'Active'))
const signIn = t('Akses masuk', 'Sign-in')
const plan = t('Paket', 'Plan')

export async function renderCustomers(root: HTMLElement, run: Run) {
  const status = notice('customer-status')
  status.tabIndex = -1
  const panel = node('div', '', 'column')
  const search = node('form', '', 'customer-search')
  const query = node('input')
  query.type = 'search'
  query.placeholder = t('Nama, email lengkap, atau ID', 'Name, full email, or ID')
  query.maxLength = 254
  query.spellcheck = false
  const filter = node('select')
  for (const [value, label] of Object.entries(filters)) filter.add(new Option(label, value))
  const submit = button('customers', t('Cari', 'Search'), true)
  submit.type = 'submit'
  const reset = button('customer-reset', t('Atur ulang', 'Reset'))
  search.append(
    field('customer-query', t('Cari pengguna', 'Find a user'), query),
    field('customer-filter', proEnabled ? t('Paket atau akses', 'Plan or access') : signIn, filter),
    submit,
    reset,
  )
  const content = node('div', '', 'column')
  panel.append(search, content)
  root.replaceChildren(status, panel)
  let busy = false
  let pages = ['']
  let current = ''
  let selected = ''
  let cancel: (() => void) | undefined

  async function request<T>(task: () => Promise<T>, done: (data: T) => void, receipt = '') {
    if (busy || !root.isConnected) return
    const focused = document.activeElement
    busy = panel.inert = submit.disabled = true
    panel.setAttribute('aria-busy', 'true')
    status.textContent = receipt || t('Memproses…', 'Working…')
    try {
      const result = await task()
      if (!root.isConnected) return
      status.textContent = ''
      panel.inert = false
      done(result)
    } catch (error) {
      if (!root.isConnected) return
      const failure = error instanceof Error ? error.message : t('Permintaan gagal.', 'Request failed.')
      status.textContent = [receipt, failure].filter(Boolean).join(' ')
      focusPanel(status)
    } finally {
      busy = panel.inert = submit.disabled = false
      panel.removeAttribute('aria-busy')
      if (
        focused instanceof HTMLElement &&
        panel.contains(focused) &&
        document.activeElement === document.body
      )
        focused.focus({ preventScroll: true })
    }
  }
  function list(path: string[], criteria: string, focus = true) {
    return request(
      async () => (await run('customers', path.at(-1), criteria)) as Page,
      (page) => {
        pages = path
        current = criteria
        const separator = current.indexOf(':')
        filter.value = current.slice(0, separator)
        query.value = current.slice(separator + 1)
        query.setCustomValidity('')
        cancel = undefined
        search.hidden = false
        const result = table(t('Akun pelanggan', 'Customer accounts'), [
          t('Pengguna', 'User'),
          ...(proEnabled ? [plan] : []),
          signIn,
          t('Tindakan', 'Action'),
        ])
        result.view.id = 'customer-list'
        let back: HTMLButtonElement | undefined
        for (const item of page.rows) {
          const identity = node('div')
          if (item.name) identity.append(node('strong', item.name))
          identity.append(node('span', item.email))
          const open = button('customer', t('Lihat detail', 'View details'))
          open.setAttribute(
            'aria-label',
            open.textContent + ' · ' + item.email + ' · ' + item.id.slice(-8),
          )
          open.onclick = () => void detail(item.id)
          if (item.id === selected) back = open
          result.add(identity, ...(proEnabled ? [plans[item.plan]] : []), access(item), open)
        }
        const nav = node('div', '', 'group')
        if (pages.length > 1) {
          const prev = button('customer-prev', t('Sebelumnya', 'Previous'))
          prev.onclick = () => void list(pages.slice(0, -1), current)
          nav.append(prev)
        }
        const last = page.rows.at(-1)
        if (page.more && last) {
          const next = button('customer-next', t('Berikutnya', 'Next'))
          next.onclick = () => void list([...pages, last.id], current)
          nav.append(next)
        }
        content.replaceChildren()
        if (last) content.append(result.view)
        else
          content.append(
            node(
              'p',
              t(
                'Pengguna tidak ditemukan. Coba kata kunci lain atau atur ulang filter.',
                'No users found. Try another search or reset the filter.',
              ),
            ),
          )
        if (nav.childElementCount) content.append(nav)
        status.textContent =
          t('Halaman ', 'Page ') +
          pages.length +
          ' · ' +
          page.rows.length +
          t(' pengguna', page.rows.length === 1 ? ' user' : ' users')
        if (focus) focusPanel(back ?? query)
        selected = ''
      },
    )
  }

  function detail(id: string, receipt = '') {
    return request(
      async () => (await run('customer', id)) as Detail,
      (item) => {
        selected = item.id
        cancel = undefined
        search.hidden = true
        const back = button('customer-back', t('Kembali ke daftar', 'Back to users'))
        back.onclick = () => void list(pages, current)
        const title = node('h3', item.name || item.email)
        title.tabIndex = -1
        const facts = node('dl', '', 'customer-facts')
        const add = (label: string, value: string) => facts.append(node('dt', label), node('dd', value))
        if (item.name) add('Email', item.email)
        add(t('ID pengguna', 'User ID'), item.id)
        if (proEnabled) add(plan, plans[item.plan])
        add(t('Terdaftar', 'Joined'), moment(item.joined, lang))
        add(t('Google tertaut', 'Google linked'), item.google ? t('Ya', 'Yes') : t('Tidak', 'No'))
        add(t('Sesi aktif', 'Active sessions'), String(item.sessions))
        add(signIn, access(item) + (item.suspended_at ? ' · ' + moment(item.suspended_at, lang) : ''))
        const controls = node('div', '', 'group')
        const prompt = node('div')
        const refresh = button('customer-refresh', t('Muat ulang', 'Reload'))
        refresh.onclick = () => void detail(item.id)
        controls.append(refresh)
        function action(key: Action) {
          const start = button(key, actions[key])
          start.onclick = () => {
            controls.hidden = true
            const form = node('form', '', 'staff-form')
            const reason = node('select')
            reason.required = true
            reason.add(new Option(t('Pilih alasan', 'Select a reason'), ''))
            if (key === 'customer-resume')
              reason.add(new Option(t('Peninjauan selesai', 'Review completed'), 'resolved'))
            else {
              reason.add(new Option(t('Permintaan pemilik', 'Owner request'), 'request'))
              reason.add(new Option(t('Keamanan akun', 'Account security'), 'security'))
              reason.add(new Option(t('Pelanggaran ketentuan', 'Terms violation'), 'policy'))
            }
            const proof = node('input')
            proof.required = true
            proof.pattern = '[a-f0-9]{64}'
            proof.maxLength = 64
            proof.spellcheck = false
            // Native validation bubbles can outlive this inline form when Escape
            // removes it. Keep constraint validation, but own the error and focus.
            const validation = node('p')
            validation.id = 'customer-validation'
            validation.setAttribute('role', 'alert')
            reason.setAttribute('aria-describedby', 'customer-impact customer-validation')
            proof.setAttribute('aria-describedby', validation.id)
            for (const input of [reason, proof]) {
              input.oninvalid = (event) => {
                event.preventDefault()
                input.setAttribute('aria-invalid', 'true')
                const first = !reason.validity.valid ? reason : proof
                validation.textContent =
                  first === reason
                    ? t('Pilih alasan sebelum melanjutkan.', 'Choose a reason to continue.')
                    : t(
                        'Masukkan SHA-256 bukti berupa 64 karakter 0–9 atau a–f.',
                        'Enter the 64-character evidence SHA-256 using 0–9 or a–f.',
                      )
                focusPanel(first)
              }
              input.oninput = () => {
                input.removeAttribute('aria-invalid')
                validation.textContent = ''
              }
            }
            const confirm = button('customer-confirm', actions[key], true)
            confirm.type = 'submit'
            const close = button('customer-cancel', t('Batal', 'Cancel'))
            cancel = () => {
              cancel = undefined
              prompt.replaceChildren()
              controls.hidden = false
              start.focus()
            }
            close.onclick = cancel
            const footer = node('div', '', 'group')
            footer.append(close, confirm)
            const impact =
              key === 'customer-suspend'
                ? t(
                    'Semua sesi berakhir. Pengguna tidak bisa masuk sampai akses dipulihkan.',
                    'All sessions end. Sign-in is blocked until access is restored.',
                  ) +
                  (proEnabled
                    ? t(' Langganan dan tagihan tetap berjalan.', ' Subscriptions and billing continue.')
                    : '')
                : key === 'customer-signout'
                  ? t(
                      'Pengguna akan keluar dari semua perangkat dan bisa langsung masuk kembali.',
                      'The user will be signed out on every device and can sign in again immediately.',
                    )
                  : t(
                      'Pengguna bisa masuk kembali. Sesi lama tetap berakhir.',
                      'The user can sign in again. Old sessions stay closed.',
                    )
            const warning = node('p', impact)
            warning.id = 'customer-impact'
            form.append(
              node('h4', actions[key] + ' · ' + item.email + ' · ID ' + item.id.slice(-8)),
              warning,
              field('customer-reason', t('Alasan', 'Reason'), reason),
              field('customer-proof', t('SHA-256 bukti', 'Evidence SHA-256'), proof),
              validation,
              footer,
            )
            form.onsubmit = (event) => {
              event.preventDefault()
              void request(
                () => run(key, item.id, item.version + ':' + reason.value, proof.value),
                () => {
                  cancel = undefined
                  prompt.replaceChildren()
                  controls.replaceChildren(refresh)
                  controls.hidden = false
                  const receipt =
                    key === 'customer-suspend'
                      ? t('Akses ditangguhkan.', 'Access suspended.')
                      : key === 'customer-resume'
                        ? t('Akses dipulihkan.', 'Access restored.')
                        : t('Semua sesi diakhiri.', 'All sessions ended.')
                  facts.remove()
                  status.textContent = receipt
                  queueMicrotask(() => void detail(item.id, receipt))
                },
              )
            }
            prompt.replaceChildren(form)
            reason.focus({ preventScroll: true })
            form.scrollIntoView({ block: 'start', behavior: 'instant' })
            if (reason.getBoundingClientRect().bottom > innerHeight) focusPanel(reason)
          }
          controls.append(start)
        }
        if (item.suspended_at) action('customer-resume')
        else {
          if (item.sessions) action('customer-signout')
          action('customer-suspend')
        }
        content.replaceChildren(back, title, facts, controls, prompt)
        status.textContent = receipt
        focusPanel(title)
      },
      receipt,
    )
  }
  panel.onkeydown = (event) => {
    if (event.key === 'Escape' && !busy && cancel) {
      event.preventDefault()
      cancel()
    }
  }
  function find() {
    const term = query.value.trim()
    query.setCustomValidity(
      term.length > 80 && !term.includes('@')
        ? t(
            'Masukkan maksimal 80 karakter atau email lengkap.',
            'Enter up to 80 characters or a full email address.',
          )
        : '',
    )
    if (query.reportValidity()) void list([''], filter.value + ':' + term, false)
  }
  query.oninput = () => query.setCustomValidity('')
  search.onsubmit = (event) => {
    event.preventDefault()
    find()
  }
  filter.onchange = find
  reset.onclick = () => {
    search.reset()
    find()
  }
  await list(pages, 'all:', false)
}
