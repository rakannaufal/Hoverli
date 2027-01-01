import {
  t,
  el,
  out,
  btn,
  change,
  line,
  row,
  box,
  txt,
  note,
  set,
  go,
  select,
  check,
  input,
  choices,
  advance,
} from './kit.js'
export function K56() {
  let data = ['Bali', 'Semeru', 'Bromo']
  const f = input('Pencarian|Search', 'Lombok', () => {}),
    g = row()
  function paint() {
    g.replaceChildren()
    data.forEach((x) => {
      btn(
        x,
        () => {
          f.value = x
          search()
        },
        g,
      )
    })
    if (!data.length) txt('Belum ada pencarian|No recent searches', g)
  }
  function search() {
    const s = f.value.trim().replaceAll('|', '').slice(0, 20)
    if (!s) return out('Ketik kata kunci|Enter a query')
    data = [s, ...data.filter((x) => x !== s)].slice(0, 4)
    out(t('Terakhir · |Latest · ') + s)
    paint()
  }
  go('Cari|Search', search)
  btn('Bersihkan|Clear', () => {
    data = []
    out('')
    paint()
  })
  paint()
}
export function K28() {
  const all = ['Bali · Sanur', 'Bali · Ubud', 'Bali · Kuta', 'Lombok · Kuta']
  const f = input('Cari dalam hasil|Search within', 'Kuta', () => {})
  const p = box()
  let scope = true
  function show(q) {
    const result = all.filter(
      (x) => (!scope || x.startsWith('Bali')) && x.toLowerCase().includes(q.toLowerCase()),
    )
    set(p, result.join(' / ') || 'Kosong|No results')
    out((scope ? 'Bali' : t('Semua|All')) + ' · ' + result.length)
  }
  show('')
  go('Cari lagi|Search again', () => show(f.value))
  btn('Ubah cakupan|Switch scope', () => {
    scope = !scope
    show(f.value)
  })
}
export function K08() {
  const f = input('Kueri|Query', 'Bali', () => {})
  const c = check('Hanya foto|Photos only', true, () => {})
  const p = row()
  const saved = new Map()
  go('Simpan pencarian|Save search', () => {
    const q = f.value.trim().replaceAll('|', '').slice(0, 20)
    if (!q) return out('Isi kueri|Enter a query')
    const name = q + (c.checked ? ' · ' + t('Foto|Photos') : '')
    if (saved.has(name)) return out('Sudah tersimpan|Already saved')
    if (saved.size === 3) return out('Batas latihan 3|Practice limit 3')
    saved.set(name, c.checked)
    btn(
      name,
      () => {
        f.value = q
        c.checked = saved.get(name)
        out('Filter dipulihkan|Filters restored')
      },
      p,
    )
    f.value = ''
    c.checked = false
    out('Pilih untuk membuka|Select to restore')
  })
}
export function K36() {
  const models = [
    ['Air 1', 'Air 2'],
    ['Arc 8', 'Arc 9', 'Arc 10'],
  ]
  const brand = choices('Merek|Brand', ['Awan', 'Lengkung'], (i) => show(i))
  const view = box()
  function show(i) {
    view.replaceChildren()
    const label = t('Pilih model|Choose model')
    choices('Model', [label, ...models[i]], (n) => out(models[i][n - 1] || label), view)
    out(models[i].join(' · '))
  }
  show(0)
  go('Ganti merek|Switch brand', () => {
    brand.selectedIndex = 1 - brand.selectedIndex
    show(brand.selectedIndex)
  })
}
export function K46() {
  txt('Hotel · 2 tamu|Hotel · 2 guests')
  const f = input('Cari kota|Find a city', '', paint)
  f.placeholder = t('Ketik kota|Type a city')
  const g = row(),
    picked = new Set()
  function paint() {
    g.replaceChildren()
    for (const x of ['Depok', 'Solo', 'Blitar', 'Malang', 'Bandung'].filter((x) =>
      x.toLowerCase().includes(f.value.toLowerCase()),
    ))
      check(
        x,
        picked.has(x),
        (v) => {
          if (v) picked.add(x)
          else picked.delete(x)
          out([...picked].join(', '))
        },
        g,
      )
    if (!g.children.length) txt('Kota tidak ditemukan|No cities found', g)
  }
  paint()
  go('Cari “Bl”|Find “Bl”', (b) => {
    change(f, f.value ? '' : 'Bl')
    set(b, f.value ? 'Semua kota|All cities' : 'Cari “Bl”|Find “Bl”')
  })
}
export function K45() {
  const g = row()
  const colors = ['Biru|Blue', 'Putih|White', 'Hitam|Black'].map((s) => btn(s, () => out(s), g))
  const pick = select(['S', 'M', 'L'], (i) => {
    const counts = [
      [4, 0, 2],
      [0, 2, 1],
      [3, 1, 0],
    ][i]
    colors.forEach((b, j) => {
      b.disabled = !counts[j]
      set(b, t(['Biru|Blue', 'Putih|White', 'Hitam|Black'][j]) + ' · ' + counts[j])
    })
    out(t('Stok |Stock ') + counts.reduce((a, b) => a + b))
  })
  advance(pick, 3, 'Ukuran lain|Next size')
}
export function K09() {
  note('Bali')
  const g = box()
  const groups = [
    ['Album', 'Batur', 'Bromo'],
    ['Artikel|Stories', 'Sanur', 'Kuta'],
    ['Video', 'Ubud', 'Lovina'],
  ]
  function display(i) {
    g.replaceChildren()
    if (i < 0)
      groups.forEach(([s, a], j) => {
        btn(t(s) + ' · ' + a + ' +1', () => display(j), g)
      })
    else
      groups[i].slice(1).forEach((x) => {
        line(g, groups[i][0], x)
      })
    set(next, i < 0 ? 'Semua album|All albums' : 'Kembali|Back')
    next.onclick = () => display(i < 0 ? 0 : -1)
  }
  const next = go('', () => {})
  display(-1)
}
export function K21() {
  const dict = t('hp ponsel telepon|cell mobile phone').split(' ')
  const f = input('Kueri|Query', dict[0], paint)
  const p = box()
  let expanded = false
  function paint() {
    p.replaceChildren()
    const q = f.value.trim().toLowerCase()
    const results = dict.filter((s) => s === q || (expanded && dict.includes(q)))
    results.forEach((x, i) => {
      line(p, x, '0' + (i + 1))
    })
    out(results.length + ' ' + t('hasil|results'))
  }
  paint()
  go('Sertakan sinonim|Include synonyms', (b) => {
    expanded = !expanded
    b.setAttribute('aria-pressed', String(expanded))
    paint()
  })
}
export function K63() {
  const story = t(
    'Di timur Bali, perjalanan dimulai saat matahari terbit. Jalur melintasi ladang kopi dan berakhir di danau yang tenang.|East of Bali, our walk begins at sunrise. The path crosses coffee fields and ends beside the quiet lake.',
  )
  const f = input('Cari|Search', 'Bali', paint),
    p = box()
  function paint() {
    const q = f.value.trim()
    const i = story.toLowerCase().indexOf(q.toLowerCase())
    if (!q || i < 0) return set(p, 'Tidak ditemukan|Not found')
    p.replaceChildren((i > 25 ? '…' : '') + story.slice(Math.max(0, i - 25), i))
    el('mark', p, 'spot', story.slice(i, i + q.length))
    p.append(
      story.slice(i + q.length, i + q.length + 24) + (i + q.length + 24 < story.length ? '…' : ''),
    )
  }
  p.style.display = 'block'
  paint()
  go('Kata lain|Next word', () => change(f, f.value === 'Bali' ? t('kopi|coffee') : 'Bali'))
}
