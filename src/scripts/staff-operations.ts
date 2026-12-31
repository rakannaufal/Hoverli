import { money, moment } from '../lib/pro'
import { lang, node, t } from './dom'
import { button, demoMode, field, notice, reference, table, type Run } from './staff-ui'

const duties = {
  support: t('Dukungan', 'Support'),
  editor: t('Editor', 'Editor'),
  finance: t('Keuangan', 'Finance'),
  reviewer: t('Pemeriksa rilis', 'Release reviewer'),
  'reviewer-finance': t('Pemeriksa keuangan', 'Finance reviewer'),
  access: t('Pengelola akses', 'Access manager'),
  owner: t('Pemilik', 'Owner'),
  auditor: t('Auditor', 'Auditor'),
}
export type Duty = Exclude<keyof typeof duties, 'reviewer-finance'>
export function dutyName(duty: Duty, scope: string | null) {
  return duties[duty === 'reviewer' && scope === 'finance' ? 'reviewer-finance' : duty]
}
type Staff = {
  principal: string
  duty: Duty
  review_scope: string | null
  expires_at: string
  revoked_at: string | null
}
type Proposal = {
  id: string
  requester: string
  target: string
  decision: string
  created_at: string
  evidence: string
  amount: number | null
  remaining: number | null
  provider: string | null
  blocked: boolean
  checks: {
    baseline: string
    demo: string
    license: string
    accessibility: string
    archive: string
    count: number
    changes: { id: string; before: string; after: string }[]
  } | null
  action: 'refund' | 'review' | 'release' | 'settlement' | 'grant'
}
type Audit = {
  id: number
  actor: string
  action: string
  related?: string
  proposal?: string
  subject: string
  reference: string
  occurred_at: string
}
const actions = {
  refund: t('Pengembalian dana', 'Refund'),
  grant: t('Pemberian akses', 'Access grant'),
  release: t('Rilis', 'Release'),
  settlement: t('Pencocokan transaksi', 'Settlement match'),
  review: t('Penyelesaian kasus', 'Case resolution'),
}
const labels = {
  'refund-approve': t('Setujui refund', 'Approve refund'),
  'refund-reject': t('Tolak refund', 'Reject refund'),
  grant: t('Usulkan akses', 'Propose access'),
  revoke: t('Cabut akses', 'Revoke access'),
  approve: t('Setujui', 'Approve'),
  decline: t('Tolak', 'Decline'),
}
const date = (v: string) => moment(v, lang)
const actor = t('Identitas staf', 'Staff identity')
const customerActions: Record<string, string> = {
  vouchers: t('Lihat voucher', 'View vouchers'),
  'credit-list': t('Lihat tiket kredit', 'View credit cases'),
  'credit-check': t('Periksa kredit', 'Check credit'),
  'credit-propose': t('Ajukan koreksi', 'Propose reversal'),
  'credit-approve': t('Kembalikan kredit', 'Reverse credit'),
  'credit-decline': t('Tolak koreksi', 'Decline reversal'),
  'voucher-create': t('Ajukan voucher', 'Submit voucher'),
  'voucher-approve': t('Setujui voucher', 'Approve voucher'),
  'voucher-reject': t('Tolak voucher', 'Reject voucher'),
  'voucher-pause': t('Jeda voucher', 'Pause voucher'),
  'voucher-resume': t('Aktifkan voucher', 'Resume voucher'),
  customers: t('Daftar pengguna', 'List users'),
  customer: t('Detail pengguna', 'View user'),
  'customer-signout': t('Akhiri sesi', 'End sessions'),
  'customer-suspend': t('Tangguhkan akses', 'Suspend access'),
  'customer-resume': t('Pulihkan akses', 'Restore access'),
}
const decisions: Record<string, string> = {
  service: t('Masalah layanan', 'Service issue'),
  mistake: t('Kesalahan pembelian', 'Purchase error'),
  duplicate: t('Pembayaran ganda', 'Duplicate payment'),
  other: t('Lainnya', 'Other'),
  'no-charge': t('Tanpa tagihan', 'No charge'),
  reconciled: t('Sudah cocok', 'Matched'),
  refunded: t('Sudah dikembalikan', 'Refunded'),
  'manual-test': t('Pembayaran uji', 'Test payments'),
  'manual-live': t('Pembayaran nyata', 'Live payments'),
}
const proofLabel = t('SHA-256 bukti', 'Evidence SHA-256')
function fingerprint(value: string) {
  const item = node('details')
  item.append(node('summary', t('Lihat bukti', 'View reference')), node('code', value))
  return item
}

export async function renderOperations(
  root: HTMLElement,
  view: 'staff' | 'audit' | 'pending',
  principal: string,
  run: Run,
) {
  const panel = node('div', '', 'column')
  const controls = node('div', '', 'group')
  const reload = button(view, t('Muat ulang', 'Reload'))
  const prev = button('previous', t('Sebelumnya', 'Previous'))
  const next = button('next', t('Berikutnya', 'Next'))
  const message = notice('staff-operations-status')
  const list = node('div')
  const detail = node('div')
  const pages = ['']
  let cursor = ''
  let busy = false
  controls.append(reload, prev, next)
  prev.hidden = next.hidden = true
  panel.append(controls, message, detail, list)
  root.replaceChildren(panel)
  function block(value: boolean) {
    busy = value
    panel.setAttribute('aria-busy', String(value))
    filters.inert = controls.inert = detail.inert = list.inert = value
    reload.disabled = value
  }
  function failure(error: unknown) {
    message.textContent =
      error instanceof Error ? error.message : t('Permintaan gagal.', 'Request failed.')
  }

  function decide(
    action: keyof typeof labels,
    target: string,
    decision: string,
    summary: string,
    back: HTMLElement,
    previousProof?: string,
  ) {
    if (busy) return
    const form = node('form', '', 'staff-form')
    const proof = node('input')
    proof.required = true
    proof.pattern = '[a-f0-9]{64}'
    proof.title = t(
      'Gunakan 64 karakter heksadesimal huruf kecil.',
      'Use 64 lowercase hexadecimal characters.',
    )
    proof.spellcheck = false
    proof.autocapitalize = 'off'
    const rejection = node('select')
    rejection.required = true
    for (const [value, label] of [
      ['', t('Pilih alasan', 'Select a reason')],
      ['policy', t('Di luar kebijakan', 'Outside policy')],
      ['duplicate', t('Duplikat', 'Duplicate')],
      ['evidence', t('Bukti kurang', 'Insufficient evidence')],
    ] as const)
      rejection.add(new Option(label, value))
    const confirm = button('confirm', labels[action], true)
    confirm.type = 'submit'
    const cancel = button('cancel', t('Batal', 'Cancel'))
    const reset = () => {
      detail.replaceChildren()
      back.focus()
    }
    cancel.onclick = reset
    form.onkeydown = (e) => {
      if (e.key === 'Escape' && !busy) reset()
    }
    const group = node('div', '', 'group')
    group.append(confirm, cancel)
    form.append(
      node('h3', labels[action]),
      node('p', summary),
      field('staff-proof', proofLabel, proof),
      group,
    )
    if (action === 'refund-reject')
      form.insertBefore(
        field('refund-reason', t('Alasan penolakan', 'Reason for rejection'), rejection),
        group,
      )
    if (previousProof) proof.oninput = () => proof.setCustomValidity('')
    detail.replaceChildren(form)
    proof.focus()
    form.onsubmit = async (e) => {
      e.preventDefault()
      if (busy) return
      block(true)
      message.textContent = t('Memeriksa keputusan…', 'Checking decision…')
      try {
        if (previousProof === proof.value)
          throw Error(t('Gunakan bukti pemeriksaan yang berbeda.', 'Use independent review evidence.'))
        const response = await run(
          action,
          target,
          action === 'refund-reject' ? rejection.value : decision,
          proof.value,
        )
        const receipt = typeof response === 'string' ? response : (response as { id: string }).id
        detail.replaceChildren()
        block(false)
        await load(0, t('Tercatat', 'Recorded') + ' · ' + String(receipt))
        reload.focus({ preventScroll: true })
      } catch (error) {
        block(false)
        failure(error)
        proof.focus()
      }
    }
  }
  if (view === 'staff') {
    const form = node('form', '', 'staff-form')
    const input = node('input')
    input.pattern = '[a-z_][a-z0-9_]{2,62}'
    input.title = t(
      '3–63 karakter. Huruf kecil, angka, atau garis bawah. Awali dengan huruf atau garis bawah.',
      '3–63 lowercase letters, digits or underscores. Start with a letter or underscore.',
    )
    input.required = true
    input.spellcheck = false
    input.autocapitalize = 'off'
    const duty = node('select')
    duty.required = true
    duty.add(new Option(t('Pilih tugas', 'Choose duty'), ''))
    for (const [id, label] of Object.entries(duties)) duty.add(new Option(label, id))
    const ask = button('grant', t('Tinjau usulan', 'Review proposal'))
    ask.type = 'submit'
    form.append(
      node(
        'p',
        t(
          'Gunakan identitas yang sudah terdaftar. Pengelola lain harus menyetujui akses selama 30 hari.',
          'Use a provisioned identity. Another manager must approve the 30-day grant.',
        ),
      ),
      field('staff-target', actor, input),
      field('staff-role', t('Tugas', 'Duty'), duty),
      ask,
    )
    form.onsubmit = (e) => {
      e.preventDefault()
      if (busy) return
      if (input.value === principal) {
        message.textContent = t(
          'Anda tidak dapat mengusulkan akses sendiri.',
          'You cannot request your own access.',
        )
        return
      }
      decide('grant', input.value, duty.value, input.value + ' · ' + duty.selectedOptions[0]?.text, ask)
    }
    form.oninput = () => detail.replaceChildren()
    panel.prepend(form)
  }
  function staffRows(rows: Staff[]) {
    const result = table(t('Tugas staf', 'Staff duties'), [
      actor,
      t('Tugas', 'Duty'),
      t('Status', 'Status'),
      t('Tindakan', 'Action'),
    ])
    cursor = rows.at(-1)?.principal ?? ''
    if (demoMode())
      rows = [...rows].sort(
        (a, b) => Number(b.principal.startsWith('demo_')) - Number(a.principal.startsWith('demo_')),
      )
    for (const r of rows) {
      const revoke = button('revoke', labels.revoke)
      revoke.onclick = () =>
        decide(
          'revoke',
          r.principal,
          '',
          t(
            'Hak staf langsung dicabut. Login pelanggan tetap terpisah. Staf ',
            'Staff access ends immediately. Customer sign-in is separate. Staff member ',
          ) + r.principal,
          revoke,
        )
      const active = Date.parse(r.expires_at) > Date.now()
      const status = r.revoked_at
        ? t('Dicabut', 'Revoked') + ' · ' + date(r.revoked_at)
        : (active
            ? Date.parse(r.expires_at) - Date.now() <= 7 * 86400000
              ? t('Segera berakhir', 'Expiring soon')
              : t('Hingga', 'Until')
            : t('Kedaluwarsa', 'Expired')) +
          ' · ' +
          date(r.expires_at)
      result.add(
        reference(r.principal),
        dutyName(r.duty, r.review_scope),
        status,
        r.principal === principal ? t('Anda', 'You') : r.revoked_at || !active ? '–' : revoke,
      )
    }

    return result.view
  }
  function pendingRows(rows: Proposal[]) {
    const result = table(t('Usulan aktif', 'Active proposals'), [
      t('Usulan', 'Proposal'),
      t('Pengusul', 'Requested by'),
      t('Objek', 'Subject'),
      t('Keputusan', 'Decision'),
    ])
    for (const r of rows) {
      const self = r.requester === principal || (r.action === 'grant' && r.target === principal)
      const actionsBox = node('div', '', 'group')
      const decision =
        r.action === 'grant' && Object.hasOwn(duties, r.decision)
          ? duties[r.decision as keyof typeof duties]
          : r.action === 'release' && r.decision === 'gallery'
            ? t('Galeri', 'Gallery')
            : r.action === 'release' && r.decision === 'accounts'
              ? t('Akun', 'Accounts')
              : Object.hasOwn(decisions, r.decision)
                ? (decisions[r.decision] ?? r.decision)
                : r.decision
      const channel = r.provider === 'local' ? t('Simulasi', 'Simulation') : r.provider?.toUpperCase()
      const description = actions[r.action] + ' · ' + decision
      const refund = r.action === 'refund'
      const choices = refund
        ? (['refund-approve', 'refund-reject'] as const)
        : (['approve', 'decline'] as const)
      for (const action of choices) {
        const control = button(action, labels[action])
        control.disabled = !!r.blocked || (action === 'approve' && r.action === 'release' && !r.checks)
        control.onclick = () =>
          decide(
            action,
            r.id,
            refund ? String(r.amount) : '',
            [description, channel, r.amount ? money(r.amount, lang) : '', r.target, r.requester, r.id]
              .filter(Boolean)
              .join(' · '),
            control,
            refund ? r.evidence : undefined,
          )
        actionsBox.append(control)
      }
      const who = node('div')
      who.append(reference(r.requester))
      who.append(node('p', date(r.created_at), 'staff-muted'), fingerprint(r.evidence))
      who.append(
        node(
          'p',
          t('Batas ', 'Due ') + date(new Date(Date.parse(r.created_at) + 86400000).toISOString()),
          'staff-muted',
        ),
      )
      const proposal = node('div', actions[r.action], 'staff-proposal')
      if (r.action === 'settlement') proposal.append(reference(decision))
      else proposal.append(' · ' + decision)
      if (r.amount != null) proposal.append(node('p', channel + ' · ' + money(r.amount, lang)))
      if (refund) {
        proposal.append(
          node(
            'p',
            t('Sisa setelah reservasi ', 'Remaining after reservations ') +
              money(r.remaining ?? 0, lang),
            'staff-muted',
          ),
          node(
            'p',
            t('Transfer perlu dikonfirmasi penyedia.', 'Payout needs provider confirmation.'),
            'staff-muted',
          ),
        )
        if (r.blocked)
          proposal.append(node('strong', t('Ditahan untuk rekonsiliasi', 'On hold for reconciliation')))
      }
      const target = node('div')
      target.append(reference(r.target))
      if (r.action === 'release') {
        const checks = r.checks
        if (!checks)
          target.append(
            node(
              'p',
              t('Bukti belum lengkap atau kedaluwarsa.', 'Evidence missing or expired.'),
              'staff-muted',
            ),
          )
        else {
          target.replaceChildren(
            node('strong', t('Sebelum', 'Before')),
            reference(checks.baseline),
            node('strong', t('Diajukan', 'Proposed')),
            reference(r.target),
          )
          const proofs = node('details')
          proofs.append(node('summary', t('4 bukti valid', '4 valid proofs')))
          for (const [key, label] of [
            ['demo', 'Demo'],
            ['license', t('Lisensi', 'License')],
            ['accessibility', t('Aksesibilitas', 'Accessibility')],
            ['archive', 'ZIP'],
          ] as const)
            proofs.append(node('p', label), node('code', checks[key]))
          target.append(proofs)
          if (checks.count) {
            const changes = node('details')
            changes.append(
              node(
                'summary',
                t('Revisi', 'Revisions') + ' · ' + checks.changes.length + '/' + checks.count,
              ),
            )
            for (const item of checks.changes)
              changes.append(node('p', item.id + ' · ' + item.before + ' / ' + item.after))
            target.append(changes)
          }
        }
      }
      result.add(
        proposal,
        who,
        target,
        self ? t('Perlu pemeriksa lain', 'Another reviewer required') : actionsBox,
      )
    }
    return result.view
  }
  const since = node('input'),
    until = node('input'),
    person = node('input'),
    subjectID = node('input'),
    kind = node('select')
  let applied: string[] = []
  let subjectFilter = ''
  const filters = node('form', '', 'staff-form')
  if (view === 'audit') {
    since.type = until.type = 'date'
    person.maxLength = 63
    person.pattern = '[a-z_][a-z0-9_]{2,62}'
    subjectID.maxLength = 80
    kind.add(new Option(t('Semua tindakan', 'All actions'), ''))
    kind.add(new Option(t('Perubahan akses', 'Access changes'), 'access-changes'))
    for (const name of [
      ...Object.keys(customerActions),
      'grant',
      'revoke',
      'approve',
      'decline',
      'release',
      'review',
      'settlement',
      'refund-propose',
      'refund-approve',
      'refund-reject',
      'ticket',
      'claim',
      'reopen',
      'close',
      'escalate',
      'resolve-escalation',
      'finance-export',
      'business',
      'session',
    ])
      kind.add(new Option(customerActions[name] ?? name, name))
    const apply = button('filter-audit', t('Terapkan', 'Apply'), true)
    apply.type = 'submit'
    const reset = button('reset-audit', t('Atur ulang', 'Reset'))
    reset.onclick = () => {
      filters.reset()
      filters.requestSubmit()
    }
    const group = node('div', '', 'group')
    group.append(apply, reset)
    filters.append(
      field('audit-from', t('Mulai (WIB)', 'From (WIB)'), since),
      field('audit-to', t('Sampai (WIB)', 'Through (WIB)'), until),
      field('audit-person', actor, person),
      field('audit-kind', t('Tindakan', 'Action'), kind),
      field('audit-target', t('ID sasaran atau usulan', 'Target or proposal ID'), subjectID),
      group,
    )
    filters.onsubmit = (event) => {
      event.preventDefault()
      if (busy) return
      if (since.value && until.value && since.value > until.value) {
        message.textContent = t(
          'Tanggal akhir harus sama atau setelah tanggal mulai.',
          'End date must be on or after the start date.',
        )
        since.focus()
        return
      }
      applied = [since.value, until.value, person.value.trim(), kind.value]
      subjectFilter = subjectID.value.trim()
      pages.splice(1)
      void load(0)
    }
    panel.prepend(filters)
  }
  function auditRows(rows: Audit[]) {
    const result = table(t('Aktivitas staf', 'Staff activity'), [
      t('Waktu', 'Time'),
      actor,
      t('Operasi', 'Operation'),
      t('Referensi', 'Reference'),
    ])
    for (const r of rows) {
      const subject = node('div')
      subject.append(reference(r.subject))
      subject.append(fingerprint(r.reference))
      if (r.proposal || (r.related && r.related !== r.subject)) {
        const trace = button('audit-trace', t('Riwayat sasaran', 'Target history'))
        trace.className = 'text-link'
        trace.onclick = () => {
          filters.reset()
          subjectID.value = r.related ?? r.subject
          filters.requestSubmit()
          subjectID.focus()
        }
        subject.append(trace)
      }
      result.add(date(r.occurred_at), reference(r.actor), customerActions[r.action] ?? r.action, subject)
    }
    cursor = String(rows.at(-1)?.id ?? '')
    return result.view
  }
  async function load(direction: number, receipt = '') {
    if (busy || !panel.isConnected) return
    const origin = direction > 0 ? cursor : (pages.at(direction < 0 ? -2 : -1) ?? '')
    block(true)
    message.textContent = t('Memuat…', 'Loading…')
    detail.replaceChildren()
    list.replaceChildren()
    try {
      const data =
        view === 'audit' && applied.length
          ? await run(view, subjectFilter, [origin, ...applied].join('|'))
          : await run(view, origin)
      if (!Array.isArray(data)) throw Error(t('Data tidak lengkap.', 'Incomplete data.'))
      if (direction > 0) pages.push(origin)
      else if (direction < 0) pages.pop()
      const hint =
        view === 'pending'
          ? t('Usulan berlaku 24 jam.', 'Proposals are valid for 24 hours.')
          : t('Halaman ', 'Page ') + pages.length
      message.textContent = [
        receipt,
        hint,
        data.length ? data.length + t(' entri', ' entries') : t('Belum ada entri.', 'No entries yet.'),
      ]
        .filter(Boolean)
        .join(' · ')
      if (data.length)
        list.append(
          view === 'staff' ? staffRows(data) : view === 'audit' ? auditRows(data) : pendingRows(data),
        )
      prev.hidden = pages.length < 2
      next.hidden = view === 'pending' || data.length < 100
    } catch (error) {
      failure(error)
      if (receipt) message.textContent = receipt + ' · ' + message.textContent
    } finally {
      block(false)
    }
  }
  prev.onclick = () => void load(-1)
  next.onclick = () => void load(1)
  reload.onclick = () => void load(0)
  await load(0)
}

export async function renderInbox(root: HTMLElement, duty: Duty, run: Run) {
  root.replaceChildren()
  const status = notice('inbox-status')
  try {
    if (duty === 'access') {
      const counts = (await run('access-summary')) as { waiting: number; expiring: number }
      const group = node('div', '', 'group')
      for (const [target, title, value] of [
        ['pending', t('Usulan perlu ditinjau', 'Awaiting your review'), counts.waiting],
        ['staff', t('Akses berakhir dalam 7 hari', 'Access expiring within 7 days'), counts.expiring],
      ] as const) {
        const a = node('a', title + ' · ' + value, 'text-link')
        a.href = '#' + target
        group.append(a)
      }
      root.append(group)
    }
    const rows = (await run('escalations')) as { ticket: string; sent_at: string }[]
    if (!rows.length) return
    const box = node('details')
    box.append(
      node('summary', t('Eskalasi dari dukungan', 'Support escalations') + ' · ' + rows.length),
      status,
    )
    for (const row of rows) {
      const line = node('div', '', 'group')
      const resolve = button('resolve-escalation', t('Tandai selesai', 'Mark resolved'))
      resolve.onclick = async () => {
        if (resolve.disabled) return
        resolve.disabled = true
        try {
          await run('resolve-escalation', row.ticket, row.sent_at)
          await renderInbox(root, duty, run)
          root.querySelector('summary')?.focus()
        } catch (error) {
          status.textContent = String(error)
          resolve.disabled = false
        }
      }
      line.append(reference(row.ticket), node('span', date(row.sent_at), 'staff-muted'), resolve)
      box.append(line)
    }
    root.append(box)
  } catch {
    const retry = button('inbox-retry', t('Muat ulang pemberitahuan', 'Reload notices'))
    retry.onclick = () => void renderInbox(root, duty, run)
    root.append(retry)
  }
}
