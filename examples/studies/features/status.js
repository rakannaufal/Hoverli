import {
  t,
  stage,
  controls,
  out,
  btn,
  bar,
  width,
  line,
  box,
  txt,
  note,
  set,
  go,
  select,
  check,
  input,
  advance,
} from './kit.js'
export function C89() {
  const saved = t('Ke Bali|To Bali'),
    draft = saved + ' · 14 Jun'
  const f = input('Judul|Title', saved, () => {})
  const panel = box()
  txt('10.24 · ' + draft, panel)
  txt('Draf lokal ditemukan|Local draft found', panel)
  let old
  go('Pulihkan|Restore', (b) => {
    if (!panel.hidden) {
      old = f.value
      f.value = draft
    } else f.value = old
    panel.hidden = !panel.hidden
    out(panel.hidden ? 'Draf dipulihkan|Draft restored' : 'Teks awal dipulihkan|Original text restored')
    set(b, panel.hidden ? 'Urungkan|Undo' : 'Pulihkan|Restore')
    dismiss.hidden = panel.hidden
  })
  const dismiss = btn('Abaikan|Dismiss', () => {
    panel.hidden = true
    controls.replaceChildren()
    out('Draf diabaikan|Draft dismissed')
  })
}
export function C97() {
  let used = 40
  const meter = bar()
  const n = note('')
  function update(delta) {
    if (used + delta > 100) return out('Penyimpanan penuh|Storage full')
    used = Math.max(0, used + delta)
    width(meter, used)
    set(n, used + ' / 100 MB')
    out(100 - used + t(' MB tersisa| MB left'))
    remove.disabled = !used
  }
  go('+20 MB', () => update(20))
  const remove = btn('−20 MB', () => update(-20))
  update(0)
}
export function C81() {
  const f = input('Judul|Title', t('Bali · Mei|Bali · May'), () => {})
  const pick = select(['Editor', 'Pembaca|Reader'], (i) => {
    f.readOnly = !!i
    f.classList.toggle('hint', !!i)
    out(
      i
        ? 'Bisa disalin, izin edit diperlukan|Copy allowed, editing needs access'
        : 'Judul dapat diubah|Title is editable',
    )
  })
  advance(pick, 2, 'Ganti peran|Switch role')
}
export function C99() {
  let count = 2,
    pending = 0,
    paused = false
  const p = box()
  function paint() {
    p.replaceChildren()
    ;[count, count - 1].forEach((n) => {
      line(p, t('Kabar |Story ') + n, '10.' + ((10 + n) % 60))
    })
    out(t(paused ? 'Ditahan · |On hold · ' : 'Langsung · |Live · ') + pending)
  }
  function add() {
    if (paused) pending++
    else count++
    paint()
  }
  go('Jeda|Pause', (b) => {
    paused = !paused
    if (!paused) {
      count += pending
      pending = 0
    }
    set(b, paused ? 'Tampilkan semua|Show all' : 'Jeda|Pause')
    add()
  })
  btn('Kabar baru|Add story', add)
  paint()
}
export function M07() {
  let choice = 1
  const f = input('Versi lokal|Local edit', t('Bali · Mei|Bali · May'), preview)
  const other = t('Bali · Juni|Bali · June')
  line(stage, 'Tim|Team', other)
  function draft() {
    return [f.value, other, f.value + ' / ' + other][choice]
  }
  function preview() {
    out(draft())
  }
  const pick = select(
    ['Lokal|Local', 'Tim|Team', 'Gabung|Merge'],
    (i) => {
      choice = i
      preview()
    },
    stage,
    1,
  )
  let version = 1
  go('Terapkan versi|Apply version', () => {
    const value = draft()
    if (!value.trim() || value.length > 60) return out('Gunakan 1–60 karakter|Use 1–60 characters')
    f.value = value
    pick(0)
    out('V' + ++version + ' · ' + f.value)
  })
}
export function M84() {
  const a = check('Teks besar|Large text', true, () => {}),
    b = check('Tampilkan foto|Show photos', false, () => {})
  const p = note('Foto aktif · teks standar|Photos on · regular text')
  p.hidden = true
  go('Tinjau setelan awal|Preview defaults', (e) => {
    if (!p.hidden) {
      a.checked = false
      b.checked = true
      out('Setelan dipulihkan|Defaults restored')
    }
    p.hidden = !p.hidden
    set(e, p.hidden ? 'Tinjau setelan awal|Preview defaults' : 'Pulihkan|Restore')
  })
}
