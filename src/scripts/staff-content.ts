import { proEnabled } from '../lib/features.mjs'
import { categories, choiceFiles } from '../../.generated/config.json'
import { patternKey } from '../lib/pattern-key.mjs'
import { moment } from '../lib/pro'
import { engines, isTerm, routes, simpleText, type Locale } from '../lib/shared'
import { loadChoices } from './choices'
import { projectReview } from './staff-projects'
import { lang, node, safeID, t } from './dom'
import { button, demoMode, field, link, notice, reference, table, type Run } from './staff-ui'

const topics: Record<string, string> = {
  question: t('Pertanyaan umum', 'General question'),
  correction: t('Koreksi contoh', 'Example correction'),
  account: t('Akun', 'Account'),
  billing: t('Tagihan', 'Billing'),
  privacy: t('Privasi', 'Privacy'),
  license: t('Lisensi', 'License'),
}
type Ticket = {
  id: string
  topic: string
  language: Locale
  created_at: string
  closed_at: string | null
  assigned_to: string | null
  assigned_to_me: boolean
  escalation?: string
}
type Detail = Ticket & {
  message: string
  reply_to: string | null
  example_id: string | null
  engine: string | null
  revision: string | null
}
type TopicCount = { topic: string; open: number; unassigned: number; oldest: string }

function support(panel: HTMLElement, run: Run, initial: boolean) {
  const controls = node('div', '', 'group')
  const open = button('tickets', t('Tiket terbuka', 'Open tickets'))
  const closed = button('tickets-closed', t('Tiket ditutup', 'Closed tickets'))
  const report = button('support-report', t('Ringkasan antrean', 'Queue summary'))
  const unassigned = button('tickets-unassigned', t('Belum diambil', 'Unassigned'))
  const mine = button('tickets-mine', t('Tiket saya', 'My tickets'))
  controls.append(open, unassigned, mine, closed, report)
  const status = notice('staff-content-status')
  const results = node('div', '', 'column')
  const detail = node('section', '', 'column')
  detail.id = 'staff-ticket'
  detail.hidden = true
  panel.append(controls, status, detail, results)
  status.textContent = t(
    'Pilih antrean untuk melihat hingga 50 tiket atau buka ringkasan seluruh tiket terbuka.',
    'Choose a queue to view up to 50 tickets or see the summary of all open tickets.',
  )
  let busy = false
  async function request(work: () => Promise<void>) {
    if (busy) return
    busy = true
    const active = document.activeElement
    const enabled = panel.querySelectorAll<HTMLButtonElement | HTMLInputElement>(
      'button:enabled,input:enabled',
    )
    for (const el of enabled) el.disabled = true
    panel.setAttribute('aria-busy', 'true')
    status.textContent = t('Memeriksa permintaan…', 'Checking request…')
    try {
      await work()
    } catch (error) {
      status.textContent =
        error instanceof Error ? error.message : t('Permintaan gagal.', 'Request failed.')
    } finally {
      busy = false
      panel.removeAttribute('aria-busy')
      for (const el of enabled) el.disabled = false
      if (panel.isConnected && document.activeElement === document.body) {
        if (active instanceof HTMLElement && panel.contains(active)) active.focus()
        else if (active && active !== document.body) open.focus()
      }
    }
  }
  function hideDetail() {
    detail.replaceChildren()
    detail.hidden = true
  }
  function readTicket(ticket: Ticket, control: HTMLButtonElement, row: HTMLTableRowElement) {
    hideDetail()
    const heading = node('h3', t('Tiket ', 'Ticket ') + ticket.id)
    heading.tabIndex = -1
    const back = button('hide-ticket', t('Sembunyikan pesan', 'Hide message'))
    back.onclick = () => {
      hideDetail()
      control.focus()
    }
    const reason = node('input')
    reason.required = true
    reason.minLength = 5
    reason.maxLength = 120
    const close = button('close', t('Tutup tiket', 'Close ticket'), true)
    close.type = 'submit'
    const form = node('form', '', 'staff-form')
    const group = node('div', '', 'group')
    group.append(close, back)
    form.append(
      node(
        'p',
        t(
          'Tindak lanjuti melalui kanal terverifikasi. Untuk eskalasi, gunakan nomor tiket dan biarkan tiket terbuka.',
          'Follow up through a verified channel. For escalation, use the ticket ID and leave the ticket open.',
        ),
        'staff-muted',
      ),
      field(
        'staff-close-reason',
        t(
          'Alasan penutupan, 5–120 karakter tanpa data pribadi',
          'Reason for closing, 5–120 characters without personal data',
        ),
        reason,
      ),
      group,
    )
    reason.oninput = () => reason.setCustomValidity('')
    form.onsubmit = (event) => {
      event.preventDefault()
      const value = reason.value.trim()
      if (value.length < 5 || /@|:\/\/|\/share\/|\d{6}|(?:\d[ -]?){9,}/i.test(value)) {
        reason.setCustomValidity(
          t(
            'Tulis alasan singkat tanpa kontak, tautan atau kode pribadi.',
            'Enter a short reason without contact details, links or private codes.',
          ),
        )
        reason.reportValidity()
        return
      }
      void request(async () => {
        await run('close', ticket.id, value)
        hideDetail()
        row.remove()
        status.textContent = t(
          'Tiket ditutup. Muat ulang antrean untuk memperbarui daftar.',
          'Ticket closed. Reload the queue to refresh the list.',
        )
      })
    }
    return request(async () => {
      const data = (await run('ticket', ticket.id)) as Detail
      if (!panel.isConnected) return
      if (data.id !== ticket.id || typeof data.message !== 'string')
        throw Error(t('Periksa ulang tiket.', 'Check the ticket again.'))
      const message = node('p', data.message)
      message.className = 'staff-message'
      message.dir = 'auto'
      detail.append(
        heading,
        message,
        node(
          'p',
          data.reply_to
            ? t('Alamat balasan · ', 'Reply address · ') + data.reply_to
            : t('Tanpa alamat balasan', 'No reply address'),
        ),
      )
      if (data.example_id && safeID(data.example_id)) {
        const label = [data.example_id, data.engine, data.revision].filter(Boolean).join(' · ')
        detail.append(
          link(label, routes(ticket.language).detail(data.example_id, 'preview', data.engine || '')),
        )
      }
      const teams: Record<string, string> = {
        finance: t('Keuangan', 'Finance'),
        access: t('Pengelola akses', 'Access manager'),
        editor: 'Editor',
      }
      const routing = node('div', '', 'staff-form')
      function sent(team: string) {
        routing.replaceChildren(
          node(
            'p',
            t('Menunggu tindak lanjut dari ', 'Awaiting follow-up from ') +
              teams[team] +
              t(
                '. Buka lagi tiket setelah tim menyelesaikan eskalasi.',
                '. Reopen the message when the team has resolved the escalation.',
              ),
          ),
          back,
        )
        form.hidden = true
      }
      if (data.escalation) sent(data.escalation)
      else {
        const team = node('select')
        team.add(new Option(t('Pilih tim', 'Choose team'), ''))
        for (const [code, name] of Object.entries(teams)) {
          if (proEnabled || code !== 'finance') team.add(new Option(name, code))
        }
        const send = button('escalate', t('Kirim nomor tiket', 'Send ticket ID'))
        send.disabled = true
        team.onchange = () => {
          send.disabled = !team.value
        }
        send.onclick = () => {
          const to = team.value
          void request(async () => {
            await run('escalate', ticket.id, to)
            sent(to)
            status.textContent = t(
              'Nomor tiket dikirim. Pesan tetap privat.',
              'Ticket ID sent. The message stays private.',
            )
            heading.focus()
          })
        }
        routing.append(field('support-team', t('Eskalasi ke', 'Escalate to'), team), send)
      }
      detail.append(routing, form)
      detail.hidden = false
      status.textContent = topics[ticket.topic] ?? ticket.topic
      heading.focus()
    })
  }
  function select(selected: HTMLButtonElement) {
    hideDetail()
    results.replaceChildren()
    for (const control of [open, unassigned, mine, closed, report])
      control.setAttribute('aria-pressed', String(control === selected))
  }
  function list(done: boolean, filter = '') {
    const selected = done
      ? closed
      : filter === 'mine'
        ? mine
        : filter === 'unassigned'
          ? unassigned
          : open
    select(selected)
    return request(async () => {
      const tickets = (await run(
        done ? 'tickets-closed' : 'tickets',
        undefined,
        filter || undefined,
      )) as Ticket[]
      if (!panel.isConnected) return
      status.textContent = tickets.length
        ? t('Tiket ditampilkan · ', 'Tickets shown · ') + tickets.length
        : t('Tidak ada tiket di antrean ini.', 'No tickets in this queue.')
      if (!tickets.length) return
      const { view, add } = table(selected.textContent || '', [
        t('Nomor tiket', 'Ticket ID'),
        t('Topik', 'Topic'),
        t('Bahasa', 'Language'),
        done ? t('Ditutup', 'Closed') : t('Diterima', 'Received'),
        t('Penanganan', 'Assignment'),
      ])
      for (const item of tickets) {
        const action = node('div', '', 'group')
        const date = new Date(item.closed_at || item.created_at).toLocaleString(lang, {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
        const row = add(
          reference(item.id),
          topics[item.topic] ?? item.topic,
          item.language.toUpperCase(),
          done
            ? date
            : date +
                ' · ' +
                Math.max(
                  0,
                  Math.floor((Date.now() - Date.parse(item.created_at)) / 60000),
                ).toLocaleString(lang) +
                t(' menit', ' min'),
          action,
        )
        if (item.escalation)
          action.append(node('span', t('Eskalasi · ', 'Escalated · ') + item.escalation, 'staff-muted'))
        const read = button('ticket', t('Baca tiket', 'Read ticket'), true)
        read.onclick = () => void readTicket(item, read, row)
        const take = button('claim', t('Ambil tiket', 'Claim ticket'))
        const reopen = button('reopen', t('Buka kembali', 'Reopen'))
        for (const b of [read, take, reopen]) b.setAttribute('aria-label', b.textContent + ' ' + item.id)
        take.onclick = () =>
          void request(async () => {
            await run('claim', item.id)
            action.replaceChildren(read)
            status.textContent = t('Tiket ditugaskan kepadamu.', 'Ticket assigned to you.')
            read.focus()
          })
        reopen.onclick = () =>
          void request(async () => {
            await run('reopen', item.id)
            row.remove()
            status.textContent = t(
              'Tiket dibuka kembali. Lihat antrean terbuka.',
              'Ticket reopened. Check the open queue.',
            )
          })
        action.append(
          done
            ? item.assigned_to && !item.assigned_to_me
              ? t('Ditutup oleh petugas lain', 'Closed by another agent')
              : reopen
            : item.assigned_to_me
              ? read
              : item.assigned_to
                ? t('Ditangani petugas lain', 'Assigned to another agent')
                : take,
        )
      }
      results.append(view)
    })
  }
  mine.onclick = () => void list(false, 'mine')
  unassigned.onclick = () => void list(false, 'unassigned')
  open.onclick = () => void list(false)
  closed.onclick = () => void list(true)
  report.onclick = () => {
    select(report)
    void request(async () => {
      const counts = (await run('support-report')) as TopicCount[]
      if (!panel.isConnected) return
      const { view, add } = table(t('Semua tiket terbuka', 'All open tickets'), [
        t('Topik', 'Topic'),
        t('Terbuka', 'Open'),
        t('Belum ditugaskan', 'Unassigned'),
        t('Tiket tertua diterima', 'Oldest ticket received'),
      ])
      view.id = 'staff-support-report'
      let total = 0,
        unassigned = 0
      const seen = new Set<string>()
      for (const row of counts) {
        if (
          !Object.hasOwn(topics, row.topic) ||
          seen.has(row.topic) ||
          !Number.isSafeInteger(row.open) ||
          !Number.isSafeInteger(row.unassigned) ||
          row.open < 1 ||
          row.unassigned < 0 ||
          row.unassigned > row.open ||
          !Number.isFinite(Date.parse(row.oldest))
        )
          throw Error(t('Ringkasan tidak valid. Muat ulang.', 'Invalid summary. Reload to retry.'))
        seen.add(row.topic)
        total += row.open
        unassigned += row.unassigned
        const oldest = node('time', moment(row.oldest, lang))
        oldest.dateTime = row.oldest
        add(
          topics[row.topic] ?? row.topic,
          row.open.toLocaleString(lang),
          row.unassigned.toLocaleString(lang),
          oldest,
        )
      }
      status.textContent = total
        ? total.toLocaleString(lang) +
          t(' tiket terbuka · ', ' open · ') +
          unassigned.toLocaleString(lang) +
          t(' belum ditugaskan', ' unassigned')
        : t('Tidak ada tiket terbuka.', 'No open tickets.')
      if (total) results.append(view)
    })
  }
  if (initial) return list(false)
}

function proposal(run: Run) {
  const section = node('section', '', 'column')
  const form = node('form', '', 'staff-form')
  form.id = 'release-form'
  const artifact = node('input'),
    evidence = node('input'),
    scope = node('select')
  for (const input of [artifact, evidence]) {
    input.required = true
    input.pattern = '[a-f0-9]{64}'
    input.spellcheck = false
    input.autocapitalize = 'off'
    input.title = t('64 karakter heksadesimal huruf kecil', '64 lowercase hexadecimal characters')
  }
  scope.required = true
  scope.add(new Option(t('Pilih cakupan', 'Select scope'), ''))
  scope.add(new Option(t('Galeri', 'Gallery'), 'gallery'))
  scope.add(new Option(t('Akun', 'Accounts'), 'accounts'))
  scope.add(new Option(t('Pembayaran uji', 'Test payments'), 'manual-test'))
  scope.add(new Option(t('Pembayaran nyata', 'Live payments'), 'manual-live'))
  const review = button('review-release', t('Tinjau usulan', 'Review proposal'))
  review.type = 'submit'
  const artifactTitle = t('SHA-256 artefak', 'Artifact SHA-256')
  const evidenceTitle = t('SHA-256 dokumen bukti', 'Evidence document SHA-256')
  const scopeTitle = t('Cakupan rilis', 'Release scope')
  form.append(
    field('staff-scope', scopeTitle, scope),
    field('staff-artifact', artifactTitle, artifact),
    field('staff-evidence', evidenceTitle, evidence),
    review,
  )
  const confirm = node('div', '', 'column')
  confirm.hidden = true
  const status = notice('staff-release-status')
  section.append(
    node('h3', t('Usulan rilis', 'Release proposal')),
    node(
      'p',
      t(
        'Periksa perubahan di sumber berversi, hak tayang dan izin distribusi setiap revisi. Gunakan dua hash SHA-256 lengkap, 64 karakter heksadesimal huruf kecil.',
        'Check versioned changes and display and distribution rights for each revision. Enter both full SHA-256 hashes as 64 lowercase hexadecimal characters.',
      ),
      'staff-muted',
    ),
    form,
    confirm,
    status,
  )
  let busy = false
  form.onsubmit = (event) => {
    event.preventDefault()
    if (busy || form.hidden) return
    const hash = artifact.value,
      proof = evidence.value,
      mode = scope.value
    if (hash === proof) {
      status.textContent = t(
        'Periksa kedua berkas. Hash artefak dan bukti harus berbeda.',
        'Check both files. Artifact and evidence hashes must differ.',
      )
      evidence.focus()
      return
    }
    const send = button('release', t('Ajukan untuk ditinjau', 'Submit for review'), true)
    const edit = button('edit-release', t('Ubah usulan', 'Edit proposal'))
    const group = node('div', '', 'group')
    group.append(send, edit)
    form.hidden = true
    confirm.replaceChildren(
      node('strong', scopeTitle + ' · ' + scope.selectedOptions[0]?.text),
      node('p', artifactTitle + ' · ' + hash),
      node('p', evidenceTitle + ' · ' + proof),
      node(
        'p',
        t(
          'Peninjau lain harus menyetujui usulan dalam 24 jam. Pengajuan ini tidak menerbitkan perubahan.',
          'Another reviewer must approve within 24 hours. Submission does not publish changes.',
        ),
      ),
      group,
    )
    status.textContent = ''
    confirm.hidden = false
    edit.onclick = () => {
      confirm.hidden = true
      form.hidden = false
      scope.focus()
      status.textContent = ''
    }
    edit.focus()
    send.onclick = async () => {
      if (busy) return
      busy = send.disabled = edit.disabled = true
      status.textContent = t('Mengajukan usulan…', 'Submitting proposal…')
      try {
        const id = await run('release', hash, mode, proof)
        status.textContent =
          t('Usulan menunggu tinjauan', 'Proposal awaiting review') +
          (typeof id === 'string' ? ' · ' + id : '')
        form.reset()
        confirm.hidden = true
        confirm.replaceChildren()
        form.hidden = false
        scope.focus()
      } catch (error) {
        status.textContent =
          error instanceof Error
            ? error.message
            : t('Periksa status usulan sebelum mencoba lagi.', 'Check proposal status before retrying.')
        send.disabled = edit.disabled = false
        edit.focus()
      } finally {
        busy = false
      }
    }
  }
  return section
}

async function catalog(panel: HTMLElement, run: Run) {
  const search = node('input'),
    category = node('select'),
    technology = node('select'),
    language = node('select')
  search.type = 'search'
  search.maxLength = 100
  const all = t('Semua', 'All')
  category.add(new Option(all, ''))
  const names = new Map(categories.map(({ code, name, en }) => [code, code + ' · ' + t(name, en)]))
  for (const [code, label] of names) category.add(new Option(label, code))
  technology.add(new Option(all, ''))
  const labels: Record<string, string> = { ...engines, guide: t('Panduan teks', 'Text guide') }
  for (const [value, label] of Object.entries(labels)) technology.add(new Option(label, value))
  language.add(new Option('Indonesia', 'id'))
  language.add(new Option('English', 'en'))
  language.value = lang
  const review = node('select')
  for (const [value, label] of [
    ['', all],
    ['language', t('Terjemahan belum lengkap', 'Missing translation')],
    ['license', t('Izin perlu diperiksa', 'Check asset rights')],
    ['returned', t('Revisi dikembalikan', 'Returned revisions')],
  ] as const)
    review.add(new Option(label, value))
  const comparison = node('section', '', 'column catalog-comparison')
  type Change = { id: string; engine: string; locale: Locale; before: string; after: string }
  type Check = {
    valid: boolean | null
    declined_at: string | null
    changes: Change[] | null
    target: string
  }
  const checks = (await run('catalog-checks').catch(() => null)) as Check[] | null
  const filters = node('div', '', 'staff-form')
  filters.append(
    field('staff-query', t('Cari ID, nama atau revisi', 'Search by ID, name or revision'), search),
    field('staff-category', t('Kategori', 'Category'), category),
    field('staff-engine', t('Teknologi', 'Technology'), technology),
    field('staff-language', t('Bahasa konten', 'Content language'), language),
    field('staff-check', t('Pemeriksaan', 'Review'), review),
  )
  const status = notice('staff-catalog-status')
  const retry = button('reload-catalog', t('Coba lagi', 'Try again'))
  const { view, body, add } = table(t('Katalog', 'Catalog'), [
    t('Materi', 'Content'),
    t('Kategori', 'Category'),
    t('Teknologi', 'Technology'),
    t('Revisi', 'Revision'),
  ])
  view.id = 'staff-catalog'
  const nav = node('div', '', 'group')
  const prev = button('prev', t('Sebelumnya', 'Previous')),
    next = button('next', t('Berikutnya', 'Next'))
  nav.append(prev, next)
  const rights = node('div', '', 'group')
  rights.append(
    link(t('Lisensi latihan', 'Practice license'), routes(lang).license),
    link(t('Lisensi pustaka', 'Library notices'), '/guide/third-party-notices.txt'),
    link(t('Kredit merek', 'Mark credits'), '/technology-marks.txt'),
  )
  const linkToProposal = button('go-to-release', t('Ajukan revisi untuk ditinjau', 'Propose a release'))
  linkToProposal.className = 'action'
  linkToProposal.onclick = () => document.getElementById('staff-scope')?.focus()
  panel.append(
    linkToProposal,
    filters,
    status,
    retry,
    comparison,
    view,
    nav,
    node(
      'p',
      t(
        'Tautan membuka versi terbit di tab baru. Untuk materi asli, izin pengguna terbatas pada latihan lokal. Periksa bukti izin terpisah sebelum mengajukan rilis.',
        'Links open published content in a new tab. Original materials are licensed to users for local practice only. Verify separate permissions before proposing a release.',
      ),
      'staff-muted',
    ),
    rights,
  )
  type Entry = {
    id: string
    versions: [string, string]
    title: string
    letter: string
    engine: string
    revision: string
    text: string
  }
  const history = node('details')
  history.append(
    node('summary', t('Lima usulan terakhir dan bukti izin', 'Last five proposals and rights evidence')),
  )
  if (!Array.isArray(checks)) {
    history.append(
      node(
        'p',
        t(
          'Bukti belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.',
          'Could not load evidence. Reload the page to try again.',
        ),
      ),
    )
    if (review.options[3]) review.options[3].disabled = true
  } else {
    history.append(
      node(
        'p',
        t(
          'Izin perlu diperiksa jika tidak ada bukti rilis valid untuk revisi ini dalam lima usulan terakhir.',
          'Check rights when this revision has no valid evidence in your last five proposals.',
        ),
        'staff-muted',
      ),
    )
    for (const check of checks) {
      const line = node('div', '', 'group')
      line.append(
        reference(check.target),
        check.declined_at
          ? t('Dikembalikan', 'Returned')
          : check.valid
            ? t('Bukti valid', 'Valid evidence')
            : t('Bukti belum lengkap', 'Incomplete evidence'),
      )
      history.append(line)
    }
  }
  filters.after(history)
  let other = new Map<string, string>()
  const historyFor = (row: Entry) =>
    Array.isArray(checks)
      ? checks.find((check) =>
          check.changes?.some(
            (change) =>
              change.locale === language.value &&
              change.id === row.id &&
              change.engine === row.engine &&
              change.after === row.revision,
          ),
        )
      : undefined
  function compare(item: Entry, trigger: HTMLButtonElement) {
    const title = node('h3', item.title)
    title.tabIndex = -1
    const back = button('close-compare', t('Kembali ke katalog', 'Back to catalog'))
    back.onclick = () => {
      comparison.replaceChildren()
      trigger.focus()
    }
    const pair = node('div', '', 'staff-pair')
    const check = historyFor(item)
    const previous = check?.changes?.find(
      (change) =>
        change.id === item.id &&
        change.locale === language.value &&
        change.engine === item.engine &&
        change.after === item.revision,
    )
    for (const locale of [language.value as Locale, language.value === 'id' ? 'en' : 'id'] as const) {
      const revision = locale === language.value ? item.revision : other.get(item.id + '/' + item.engine)
      const box = node('figure')
      if (revision && safeID(item.id) && /^[a-f0-9]{12}$/.test(revision)) {
        const image = node('img')
        image.alt = item.title + ' · ' + locale.toUpperCase()
        image.onerror = () =>
          image.replaceWith(node('p', t('Pratinjau tidak tersedia.', 'Preview unavailable.')))
        image.src = '/library/' + locale + '/' + item.id + '/' + revision + '/poster.webp'
        box.append(image)
      }
      const caption = node('figcaption')
      caption.append(
        locale.toUpperCase() + ' · ',
        revision
          ? link(revision, routes(locale).pattern(item.id, item.engine))
          : t('Belum tersedia', 'Unavailable'),
      )
      box.append(caption)
      pair.append(box)
    }
    comparison.replaceChildren(
      title,
      pair,
      node(
        'p',
        previous
          ? t('Revisi sebelumnya ', 'Previous revision ') +
              previous.before +
              ' · ' +
              t('Revisi saat ini ', 'Current revision ') +
              previous.after
          : t(
              'Belum ada perbandingan revisi pada usulan terakhir.',
              'No revision comparison in recent proposals.',
            ),
        'staff-muted',
      ),
      back,
    )
    if (safeID(item.id) && import.meta.env.PUBLIC_PROJECT_FILTERS !== '0')
      back.before(projectReview(item.id, item.engine, item.versions))
    title.focus()
  }
  let entries: Entry[] = []
  let matches: Entry[] = []
  let page = 0
  const size = 20
  function show() {
    const locale = language.value as Locale
    const start = page * size
    body.replaceChildren()
    comparison.replaceChildren()
    const visible = matches.slice(start, start + size)
    status.textContent = visible.length
      ? start + 1 + '–' + (start + visible.length) + t(' dari ', ' of ') + matches.length
      : t('Tidak ada hasil. Ubah kata atau filter.', 'No results. Change your search or filters.')
    view.hidden = !visible.length
    nav.hidden = matches.length <= size
    prev.disabled = page === 0
    next.disabled = start + size >= matches.length
    for (const item of visible) {
      const anchor = link(item.id + ' · ' + item.title, routes(locale).pattern(item.id, item.engine))
      anchor.hreflang = locale
      const revision = node('div')
      const inspect = button('compare', t('Bandingkan', 'Compare'))
      inspect.className = 'action'
      inspect.onclick = () => compare(item, inspect)
      revision.append(node('code', item.revision), inspect)
      add(anchor, names.get(item.letter) ?? item.letter, labels[item.engine] ?? item.engine, revision)
    }
  }
  function filter() {
    const words = simpleText(search.value).split(' ')
    matches = entries.filter(
      (row) =>
        (!category.value || row.letter === category.value) &&
        (!technology.value || row.engine === technology.value) &&
        (!review.value ||
          (review.value === 'language'
            ? !other.has(row.id + '/' + row.engine)
            : review.value === 'returned'
              ? !!historyFor(row)?.declined_at
              : !historyFor(row)?.valid || !!historyFor(row)?.declined_at)) &&
        words.every((w) => row.text.includes(w)),
    )
    page = 0
    show()
  }
  const browse = (offset: number) => {
    page += offset
    show()
    body.querySelector('a')?.focus()
  }
  prev.onclick = () => browse(-1)
  next.onclick = () => browse(1)
  search.oninput = review.onchange = category.onchange = technology.onchange = filter
  async function load() {
    const locale = language.value as Locale
    comparison.replaceChildren()
    review.disabled = true
    view.hidden = nav.hidden = retry.hidden = true
    language.disabled = category.disabled = technology.disabled = search.disabled = true
    status.textContent = t('Memuat katalog…', 'Loading catalog…')
    view.dataset.choices = choiceFiles[locale]
    try {
      const alternate = node('div')
      alternate.dataset.choices = choiceFiles[locale === 'en' ? 'id' : 'en']
      const list = await loadChoices(view)
      const translations = await loadChoices(alternate)
      const paired = new Map(translations.map(([id, , version]) => [id, version]))
      other = new Map(
        translations.flatMap(([id, title, , keys, revisions]) =>
          keys.flatMap((engine, i) =>
            title.trim() && revisions[i] ? [[id + '/' + engine, revisions[i]] as const] : [],
          ),
        ),
      )
      review.disabled = false
      entries = list.flatMap(([id, title, version, keys, revisions]) =>
        keys.map((engine, i) => {
          const revision = revisions[i]
          if (!(safeID(id) || isTerm(id)) || !revision || !/^[a-f0-9]{12}$/.test(revision))
            throw Error('invalid')
          return {
            id,
            versions: (locale === 'id'
              ? [version, paired.get(id) || '']
              : [paired.get(id) || '', version]) as [string, string],
            title,
            letter: (safeID(id) ? patternKey(id) : id).charAt(0).toUpperCase(),
            engine,
            revision,
            text: simpleText([id, title, engine, labels[engine], revision].join(' ')),
          }
        }),
      )
      category.disabled = technology.disabled = search.disabled = false
      filter()
    } catch {
      status.textContent = t(
        'Katalog gagal dimuat. Periksa koneksi dan coba lagi.',
        'Catalog unavailable. Check your connection and retry.',
      )
      retry.hidden = false
    } finally {
      language.disabled = false
    }
  }
  language.onchange = retry.onclick = () => void load()
  await load()
}

export async function renderContent(
  root: HTMLElement,
  duty: 'support' | 'editor',
  run: Run,
  initial = demoMode(),
): Promise<void> {
  // Keep async replies attached to this session's panel only.
  const panel = node('div', '', 'column')
  root.replaceChildren(panel)
  if (duty === 'support') {
    await support(panel, run, initial)
  } else if (duty === 'editor') {
    const library = node('section', '', 'column')
    panel.append(library, proposal(run))
    await catalog(library, run)
  }
}
