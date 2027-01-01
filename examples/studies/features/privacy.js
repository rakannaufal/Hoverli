import {
  t,
  stage,
  el,
  out,
  btn,
  line,
  art,
  row,
  box,
  txt,
  note,
  set,
  go,
  check,
  choices,
} from './kit.js'
export function M29() {
  const p = box()
  art(p, 3)
  const status = txt('Pilih kota atau gunakan lokasi contoh.|Pick a city or use a sample location.', p)
  let pending = false
  const near = go('Terdekat|Nearby', () => {
    if (pending) return finish(true)
    pending = true
    set(status, 'Izinkan lokasi simulasi?|Allow sample location?')
    set(near, 'Izinkan|Allow')
    set(city, 'Tolak|Deny')
  })
  function finish(ok) {
    pending = false
    set(near, 'Terdekat|Nearby')
    set(city, 'Pilih Bali|Select Bali')
    set(status, ok ? 'Sanur · 800 m' : 'Bali · 3 cabang|Bali · 3 stores')
    out(ok ? 'Lokasi contoh|Sample location' : 'Tanpa izin lokasi|No location access')
  }
  const city = btn('Pilih Bali|Select Bali', () => finish(false))
}
export function M99() {
  const events = ['Komentar|Comments', 'Undangan|Invitations']
  const settings = events.map((x, i) => {
    const g = row()
    el('strong', g, '', x)
    return ['Email', 'App'].map((s, j) =>
      check(s, i === j, () => out('Tersimpan di demo|Saved in demo'), g),
    )
  })
  let i = 0
  go('Uji peristiwa|Test event', () => {
    out(
      t(events[i]) +
        ' · ' +
        (settings[i]
          .map((e, j) => (e.checked ? ['Email', 'App'][j] : ''))
          .filter(Boolean)
          .join(' + ') || t('Senyap|Silent')),
    )
    i = 1 - i
  })
}
export function M100() {
  const weekly = line(stage, 'Mingguan|Weekly', 'Aktif|On')
  line(stage, 'Rilis produk|Releases', 'Aktif|On')
  let off = false
  go('Berhenti dari mingguan|Leave weekly list', (b) => {
    off = !off
    set(weekly.lastChild, off ? 'Mati|Off' : 'Aktif|On')
    set(b, off ? 'Urungkan|Undo' : 'Berhenti dari mingguan|Leave weekly list')
    out('Rilis tetap aktif|Release emails stay on')
  })
}
export function M103() {
  const p = note('“Promo 99%”')
  const reason = choices('Alasan|Reason', ['Spam', 'Penipuan|Scam', 'Pelecehan|Abuse'], () => {})
  let step = 0
  const next = go('Tinjau|Review', () => {
    if (step === 2) {
      document.querySelector('#restart').click()
      return
    }
    step++
    reason.disabled = true
    set(
      p,
      step === 1
        ? '“Promo 99%” · ' + reason.selectedOptions[0].textContent
        : t('Bukti simulasi|Sample receipt') + ' #A28',
    )
    set(next, step === 1 ? 'Konfirmasi simulasi|Confirm simulation' : 'Ulangi|Replay')
    cancel.disabled = step === 2
  })
  const cancel = btn('Ubah|Edit', () => {
    step = 0
    reason.disabled = false
    set(p, '“Promo 99%”')
    set(next, 'Tinjau|Review')
    reason.focus()
  })
}
export function M106() {
  const fields = ['demo@example.test', 'Rp245.000']
  let current = -1
  const rows = fields.map((_, i) => btn('', () => show(i === current ? -1 : i), stage))
  function show(i) {
    current = i
    rows.forEach((b, j) => {
      set(b, t(j ? 'Saldo|Balance' : 'Email') + ' · ' + (j === i ? fields[j] : '••••••'))
      b.setAttribute('aria-pressed', String(j === i))
    })
    out(i < 0 ? 'Semua disamarkan|All hidden' : 'Satu nilai terlihat|One value visible')
  }
  show(-1)
  go('Ganti visibilitas|Cycle visibility', () => show(current === 1 ? -1 : current + 1))
}
