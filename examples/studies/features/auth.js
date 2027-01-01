import { t, stage, out, btn, line, row, box, txt, note, set, go, stepList } from './kit.js'
export function M37() {
  let state = 0,
    serial = 0
  const p = box()
  function paint() {
    set(
      p,
      [
        'Kotak masuk latihan kosong|Practice inbox empty',
        t('Tautan #|Link #') + serial + ' · 10 min',
        'Sesi latihan aktif|Practice session started',
        'Tautan kedaluwarsa|Link expired',
      ][state],
    )
    set(next, state === 1 ? 'Buka tautan|Open link' : 'Minta tautan|Request link')
    retry.disabled = state === 0
    expire.disabled = state !== 1
  }
  function use() {
    if (state === 1) {
      state = 2
      out('Tautan terpakai|Link consumed')
    } else
      out(state === 2 ? 'Sudah pernah dipakai|Already used' : 'Minta tautan baru|Request a new link')
    paint()
  }
  const next = go('', () => {
    if (state === 1) return use()
    serial++
    state = 1
    out('Simulasi email|Email simulation')
    paint()
  })
  const retry = btn('Buka lagi|Reopen', use),
    expire = btn('+11 min', () => {
      state = 3
      paint()
    })
  paint()
}
export function M38() {
  line(stage, 'Email', 'demo@example.test')
  let opened = false,
    verified = false
  const badge = note('Belum terverifikasi|Unverified')
  const mail = box()
  mail.hidden = true
  txt('Konfirmasi alamat ini?|Confirm this address?', mail)
  const confirm = go(
    'Ya, verifikasi|Yes, verify',
    () => {
      if (verified) return out('Alamat sudah dikonfirmasi|Already confirmed')
      verified = true
      inbox.dataset.sample = ''
      confirm.removeAttribute('data-sample')
      set(badge, 'Terverifikasi|Verified')
      out('Akun latihan aktif|Practice account active')
    },
    mail,
  )
  confirm.removeAttribute('data-sample')
  const inbox = go('Buka email latihan|Open sample email', () => {
    opened = !opened
    mail.hidden = !opened
    set(inbox, opened ? 'Tutup email|Close email' : 'Buka email latihan|Open sample email')
    if (opened) confirm.focus()
    confirm.toggleAttribute('data-sample', opened)
    inbox.toggleAttribute('data-sample', !opened)
  })
}
export function M42() {
  stepList(
    [
      'demo@example.test',
      'Kotak masuk latihan|Practice inbox',
      'Sandi pengganti|New password',
      'Perubahan tersimpan|Password changed',
    ],
    [
      'Lupa sandi?|Forgot password?',
      'Tautan berlaku 15 menit|Valid for 15 minutes',
      '••••••••••••',
      'Masuk kembali dengan sandi baru.|Sign in again with the new password.',
    ],
    ['Minta tautan|Request reset', 'Buka tautan|Open link', 'Simpan contoh|Save sample'],
  )
}
export function M44() {
  const data = [
    ['Dina', 'Bali.jpg', false],
    ['Studio', 'Brief.pdf', false],
  ]
  let i = 0
  const p = box()
  function paint() {
    p.replaceChildren()
    const [name, file, star] = data[i]
    line(p, name, file)
    const mark = btn(
      star ? 'Lepas tanda|Unstar' : 'Tandai|Star',
      () => {
        data[i][2] = !star
        paint()
      },
      p,
    )
    mark.setAttribute('aria-pressed', String(star))
    out(i ? 'Ruang kerja|Work space' : 'Ruang pribadi|Personal space')
  }
  paint()
  go('Ganti akun|Switch account', () => {
    i = 1 - i
    paint()
  })
}
export function M49() {
  let phase = 0
  const p = box()
  const next = go('', () => {
    phase = (phase + 1) % 4
    paint()
  })
  function paint() {
    p.replaceChildren()
    line(p, 'Email', phase ? '✓' : 'demo@example.test')
    line(p, 'SSO', phase >= 2 ? '✓' : 'Studio')
    set(
      next,
      [
        'Verifikasi email|Verify email',
        'Verifikasi SSO|Verify SSO',
        'Hubungkan|Link accounts',
        'Putuskan SSO|Unlink SSO',
      ][phase],
    )
    out(phase === 3 ? '2 metode aktif|2 linked methods' : 'Simulasi · 1 metode|Simulation · 1 method')
  }
  btn('Lepas email|Remove email', (button) => {
    if (phase !== 3) return out('Pertahankan satu metode|Keep one sign-in method')
    set(p, 'SSO · Studio')
    out('Email dilepas|Email unlinked')
    set(next, 'Mulai ulang|Start over')
    button.disabled = true
    next.onclick = () => document.querySelector('#restart').click()
  })
  paint()
}
export function M41() {
  const codes = ['DEMO-A', 'DEMO-B', 'DEMO-C'],
    used = new Set()
  const g = row()
  codes.forEach((s) => {
    btn(s, () => use(s), g)
  })
  function use(s) {
    if (used.has(s)) return out('Kode sudah terpakai|Code already used')
    used.add(s)
    const item = g.children[codes.indexOf(s)]
    item.style.textDecoration = 'line-through'
    item.setAttribute('aria-label', s + t(' terpakai| used'))
    out(3 - used.size + t(' kode tersisa| codes left'))
  }
  out('Simulasi · 3 kode|Simulation · 3 codes')
  go('Gunakan kode tersedia|Use next code', () => {
    const s = codes.find((c) => !used.has(c))
    if (s) use(s)
    else out('Kode habis|No codes left')
  })
}
