import {
  t,
  controls,
  el,
  div,
  out,
  btn,
  scroll,
  line,
  art,
  row,
  box,
  txt,
  note,
  set,
  go,
  check,
  input,
} from './kit.js'
export function M23() {
  const p = box()
  txt('Belum ada album|No albums yet', p)
  const hint = note('Mulai dengan album perjalanan.|Start with a travel album.')
  let count = 0
  go('Buat album|Create album', (b) => {
    if (!count) p.replaceChildren()
    hint.hidden = true
    count++
    line(p, 'Album ' + count, t('0 foto|0 photos'))
    set(b, 'Album baru|New album')
    if (count >= 3) b.disabled = true
    out(count + ' / 3')
  })
}
export function M24() {
  const p = box()
  const items = ['Jadwal|Schedule', 'Tamu|Guests', 'Lokasi|Venue']
  function build(template) {
    p.replaceChildren()
    if (template)
      items.forEach((s) => {
        check(s, false, () => out('Tugas diperbarui|Task updated'), p)
      })
    else txt('Belum ada tugas|No tasks yet', p)
    out(template ? '3 tugas contoh|3 sample tasks' : 'Proyek kosong|Blank project')
  }
  txt('Siapkan daftar tugas|Start a task list', p)
  go('Templat acara|Event template', () => build(true))
  btn('Kosong|Blank', () => build(false))
}
export function M21() {
  let i = 0
  const p = box()
  const b = go('', () => {
    i = i < 0 ? 0 : -1
    paint()
  })
  const next = btn('Lanjut|Next', () => {
    i++
    if (i === 3) i = -1
    paint()
  })
  function paint() {
    p.replaceChildren()
    art(p, i < 0 ? 2 : i)
    txt(
      i < 0
        ? 'Album Bali|Bali album'
        : ['1 · Pilih foto|1 · Choose photo', '2 · Atur judul|2 · Edit title', '3 · Bagikan|3 · Share'][
            i
          ],
      p,
    )
    set(b, i < 0 ? 'Bantuan · buka tur|Help · reopen tour' : 'Lewati|Skip tour')
    next.hidden = i < 0
    set(next, i === 2 ? 'Selesai|Finish' : 'Lanjut|Next')
  }
  paint()
}
export function M58() {
  const answers = ['Bali', 'Juni', '3']
  const fields = ['Tujuan|Destination', 'Bulan|Month', 'Tamu|Guests']
  const p = box()
  function show() {
    p.replaceChildren()
    controls.replaceChildren()
    answers.forEach((s, i) => {
      const b = btn(t(fields[i]) + ' · ' + s, () => edit(i), p)
      if (i === 0) b.dataset.sample = ''
      b.className = 'choice'
    })
    out('Tinjau pesanan|Review booking')
  }
  function edit(i) {
    p.replaceChildren()
    controls.replaceChildren()
    txt(fields[i], p)
    const f = input(fields[i], answers[i], () => {}, p)
    f.focus()
    f.select()
    go('Simpan|Save', () => {
      if (!f.value.trim()) return out('Isi jawaban|Enter an answer')
      answers[i] = f.value.trim()
      show()
    })
    btn('Batal|Cancel', show)
  }
  show()
}
export function J120() {
  const p = box()
  txt('Panduan · Bab 3|Guide · Part 3', p)
  const form = div('stacked', p)
  form.hidden = true
  const f = input('Masukan latihan|Practice note', '', () => {}, form)
  f.placeholder = t('Saran untuk bab ini|Suggestions for this chapter')
  go('Tulis saran|Leave feedback', (b) => {
    if (form.hidden) {
      form.hidden = false
      set(b, 'Kirim simulasi|Simulate submit')
      f.focus()
      out('Data tetap lokal|Local only')
    } else if (!f.value.trim()) out('Isi pesan dahulu|Enter a note first')
    else {
      form.hidden = true
      f.value = ''
      set(b, 'Tulis lagi|Write another')
      out('Simulasi selesai|Simulation complete')
    }
  })
  btn('Isi contoh|Sample note', () => {
    f.value = t('Tambah contoh peta|Add a map example')
    out(f.value)
  })
}
export function I32() {
  const g = row()
  txt('Lisensi tim|Team license', g)
  const b = go('i', () => show(p.hidden), g)
  b.setAttribute('aria-label', t('Info lisensi|License information'))
  b.classList.add('mini')
  const p = note('Satu tim hingga 5 orang.|One team of up to 5 members.')
  p.id = 'explanation'
  b.setAttribute('aria-controls', p.id)
  function show(v) {
    p.hidden = !v
    b.setAttribute('aria-expanded', String(v))
  }
  show(false)
  b.onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      show(false)
    }
  }
}
export function I53() {
  const p = scroll()
  const details = ['Waktu?|When?', 'Tempat?|Where?', 'Bawa apa?|What to bring?'].map((q, i) => {
    const d = el('details', p)
    el('summary', d, '', q).style.minHeight = '44px'
    txt(['09.00', 'Bali', 'Air minum|Water'][i], d)
    d.ontoggle = paint
    return d
  })
  const button = go('', () => {
    const open = details.some((d) => !d.open)
    details.forEach((d) => {
      d.open = open
    })
    paint()
  })
  function paint() {
    const n = details.filter((d) => d.open).length
    set(button, n === 3 ? 'Tutup semua|Collapse all' : 'Buka semua|Expand all')
    out(n + ' / 3')
  }
  paint()
}
