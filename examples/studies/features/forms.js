import { t, stage, out, btn, field, change, line, row, box, set, go, check, input } from './kit.js'
export function J04() {
  const f = field('Sandi contoh|Sample password', 'Contoh-204', () => {}, stage, 'password')
  f.readOnly = true
  go('Tampilkan sandi|Show password', (b) => {
    const masked = f.type === 'password'
    f.type = masked ? 'text' : 'password'
    set(b, masked ? 'Sembunyikan|Hide' : 'Tampilkan sandi|Show password')
    out(masked ? 'Sandi contoh terlihat|Sample visible' : 'Tersamarkan|Hidden')
  })
}
export function J20() {
  const all = check('Semua izin|All permissions', false, (v) => {
    items.forEach((e) => {
      e.checked = v
    })
    update()
  })
  const g = row()
  const items = ['Baca|Read', 'Edit', 'Salin|Copy', 'Cetak|Print'].map((s, i) =>
    check(s, i < 2, update, g),
  )
  function update() {
    const n = items.filter((e) => e.checked).length
    all.indeterminate = n > 0 && n < 4
    all.checked = n === 4
    out(n + ' / 4')
  }
  update()
  go('Ubah semua|Toggle all', () => all.click())
}
export function J60() {
  const tags = new Set(['CSS', 'UI'])
  const g = row()
  const f = input('Label|Tag', 'SVG', () => {})
  function paint() {
    g.replaceChildren()
    tags.forEach((x) => {
      const b = btn(
        x + ' ×',
        () => {
          tags.delete(x)
          paint()
          f.focus()
        },
        g,
      )
      b.setAttribute('aria-label', t('Hapus |Remove ') + x)
    })
    out(tags.size + ' / 6')
  }
  function add() {
    const s = f.value.trim().replaceAll('|', '').slice(0, 16)
    if (!s || tags.has(s)) return out('Isi label baru|Enter a new tag')
    if (tags.size >= 6) return out('Maksimal enam|Limit of six')
    tags.add(s)
    f.value = ''
    paint()
  }
  paint()
  go('Tambah label|Add tag', add)
  f.onkeydown = (e) => {
    if (['Enter', ','].includes(e.key)) {
      e.preventDefault()
      add()
    }
    if (e.key === 'Backspace' && !f.value) {
      tags.delete([...tags].at(-1))
      paint()
    }
  }
}
export function J94() {
  const f = input('Nama pengguna|Username', 'mi', paint)
  const p = box()
  function paint() {
    p.replaceChildren()
    const s = f.value
    const tests = [s.length >= 4, /^[a-z]/i.test(s), /^[a-z0-9]+$/i.test(s)]
    tests.forEach((ok, i) => {
      line(
        p,
        [
          '4+ karakter|4+ characters',
          'Awalan huruf|Letter first',
          'Huruf dan angka|Letters and numbers',
        ][i],
        ok ? 'OK' : 'Belum|No',
        ok,
      )
    })
    out(tests.filter(Boolean).length + ' / 3')
  }
  paint()
  go('Coba contoh|Try sample', () => change(f, f.value === 'mila7' ? '2 mi' : 'mila7'))
}
