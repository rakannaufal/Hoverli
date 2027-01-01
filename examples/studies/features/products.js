import {
  t,
  stage,
  div,
  out,
  range,
  bar,
  width,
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
  choices,
  advance,
  price,
} from './kit.js'
export function R07() {
  const p = box()
  let size = 1
  function paint() {
    p.replaceChildren()
    ;[38, 39, 40].forEach((n, i) => {
      line(p, 'EU ' + n, 24 + i * 0.5 + ' cm', size === i)
    })
    out('EU ' + (38 + size) + ' · UK ' + (5 + size))
  }
  const r = range(
    'cm',
    25,
    24.5,
    (v) => {
      size = (v - 24) * 2
      paint()
    },
    24,
    stage,
    0.5,
  )
  paint()
  go('Ukuran berikut|Next size', () => change(r, 24 + ((size + 1) % 3) * 0.5))
}
export function R09() {
  const p = box()
  const cap = choices('Volume', ['12 L', '18 L', '24 L'], paint)
  const material = choices('Bahan|Fabric', ['Kanvas|Canvas', 'Nilon|Nylon'], paint)
  function paint() {
    p.replaceChildren()
    const n = cap.selectedIndex,
      m = material.selectedIndex
    material.options[0].disabled = n === 2
    if (n === 2 && !m) material.selectedIndex = 1
    line(p, cap.selectedOptions[0].textContent, material.selectedOptions[0].textContent)
    width(bar(p), 50 + 25 * n)
    out(
      price(150000 + n * 40000 + material.selectedIndex * 20000) +
        (n === 2 ? t(' · hanya nilon| · nylon only') : ''),
    )
  }
  paint()
  go('Ganti kapasitas|Next capacity', () => {
    cap.selectedIndex = (cap.selectedIndex + 1) % 3
    paint()
  })
}
export function R14() {
  const waiting = new Set()
  const inventory = [0, 0, 3]
  let i = 0
  const status = note('')
  function paint() {
    set(
      status,
      'EU ' +
        (38 + i) +
        ' · ' +
        inventory[i] +
        (waiting.has(i) ? t(' · pengingat aktif| · alert on') : ''),
    )
    set(
      b,
      inventory[i]
        ? 'Simulasikan habis|Simulate sellout'
        : waiting.has(i)
          ? 'Stok masuk|Restock'
          : 'Ingatkan saya|Notify me',
    )
  }
  const b = go('', () => {
    if (inventory[i]) {
      inventory[i] = 0
      out('')
    } else if (waiting.has(i)) {
      inventory[i] = 5
      waiting.delete(i)
      out(t('Notifikasi contoh · |Sample alert · ') + (38 + i))
    } else waiting.add(i)
    paint()
  })
  select(['38', '39', '40'], (n) => {
    i = n
    out('')
    paint()
  })
}
export function R20() {
  const p = box()
  const history = [170, 140, 180, 160, 145, 155, 140, 170, 150, 180, 165, 150]
  const pick = select(['7 hari|7 days', '30 hari|30 days'], (n) => {
    const values = history.slice(n ? 0 : -4)
    p.replaceChildren()
    const g = row(p)
    g.style.alignItems = 'end'
    values.forEach((x) => {
      const item = div('', g)
      item.style.cssText =
        'flex:1;border-radius:6px 6px 0 0;background:var(--accent);height:' + (x - 105) + 'px'
      item.title = price(x * 1000)
    })
    line(p, 'Terendah|Lowest', price(Math.min(...values) * 1000))
    out(t('Sekarang · |Now · ') + price(values.at(-1) * 1000))
  })
  advance(pick, 2, 'Bandingkan|Compare')
}
export function R22() {
  line(stage, 'Tas|Bag', price(220000))
  const p = box()
  let saved = false
  function show() {
    p.replaceChildren()
    line(p, t('Topi|Hat') + ' · ' + t(saved ? 'Tersimpan|Saved' : 'Keranjang|Cart'), price(50000))
    out('Total · ' + price(saved ? 220000 : 270000))
  }
  show()
  go('Simpan topi|Save hat', (b) => {
    saved = !saved
    set(b, saved ? 'Kembalikan|Move back' : 'Simpan topi|Save hat')
    show()
  })
}
export function R26() {
  const p = box()
  line(p, 'Kamera|Camera', price(900000))
  const costs = [110000, 80000]
  const extras = ['Tripod', 'Tas|Bag'].map((s, i) =>
    check(t(s) + ' · ' + price(costs[i]), !i, () => paint(false), p),
  )
  function paint(added) {
    const total = extras.reduce((sum, c, i) => sum + (c.checked ? costs[i] : 0), 900000)
    out(
      (added ? t('Keranjang · |Cart · ') : '') +
        (extras.filter((c) => c.checked).length + 1) +
        ' item · ' +
        price(total),
    )
  }
  paint(false)
  go('Tambah paket|Add bundle', () => paint(true))
}
export function R35() {
  const g = row(),
    p = box()
  const low = check('≤ 2 ★', false, paint, g),
    photo = check('Foto|Photos', false, paint, g)
  function paint() {
    p.replaceChildren()
    const items = [
      [5, true],
      [2, false],
      [1, true],
    ].filter(([n, img]) => (!low.checked || n <= 2) && (!photo.checked || img))
    items.forEach(([n, img]) => {
      line(p, '★'.repeat(n), img ? 'Foto|Photo' : 'Teks|Text')
    })
    out(items.length + ' / 3')
  }
  paint()
  go('Ubah filter|Cycle filters', () => {
    if (low.checked && photo.checked) {
      low.checked = false
      photo.checked = false
      paint()
    } else if (low.checked) photo.click()
    else low.click()
  })
}
export function R39() {
  line(stage, 'Buku 1|Book 1', '4 Mei|May 4')
  const early = check('Buku 2 · prapesan|Book 2 · preorder', false, paint)
  const p = box()
  function paint() {
    p.replaceChildren()
    if (early.checked) line(p, 'Buku 2 · 20 Mei|Book 2 · May 20', price(80000))
    else txt('Stok siap kirim|In stock', p)
    out(
      (early.checked ? '2' : '1') +
        t(' kiriman · | shipment(s) · ') +
        price(early.checked ? 145000 : 65000),
    )
  }
  paint()
  go('Ubah pesanan|Toggle preorder', () => early.click())
}
