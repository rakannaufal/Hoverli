import {
  t,
  stage,
  el,
  div,
  out,
  btn,
  range,
  bar,
  width,
  change,
  seq,
  line,
  row,
  box,
  txt,
  set,
  go,
  select,
  check,
  input,
  price,
} from './kit.js'
function table(head, rows, p = stage) {
  const table = el('table', p)
  const header = el('tr', el('thead', table))
  head.forEach((h) => {
    el('th', header, '', h).scope = 'col'
  })
  const body = el('tbody', table)
  rows.forEach((values) => {
    const tr = el('tr', body)
    values.forEach((v) => {
      el('td', tr, '', v)
    })
  })
  return body
}
export function F60() {
  const p = box(),
    selected = new Set()
  let page = 0
  function paint() {
    p.replaceChildren()
    for (let i = 0; i < 3; i++) {
      const id = page * 3 + i + 1
      check(
        'Foto ' + id + '|Photo ' + id,
        selected.has(id),
        (v) => {
          if (v) selected.add(id)
          else selected.delete(id)
          total()
        },
        p,
      )
    }
    total()
  }
  function total() {
    set(all, selected.size === 12 ? 'Bersihkan|Clear' : 'Semua 12|All 12')
    out(selected.size + ' / 12 · ' + t('Halaman |Page ') + (page + 1))
  }
  const all = go('Semua 12|All 12', () => {
    if (selected.size === 12) selected.clear()
    else seq(12, (i) => selected.add(i + 1))
    paint()
  })
  paint()
  btn('Halaman ini|This page', () => {
    seq(3, (i) => selected.add(page * 3 + i + 1))
    paint()
  })
  btn('Lanjut|Next', () => {
    page = (page + 1) % 4
    paint()
  })
}
export function L25() {
  const body = table(
    ['Item', 'Stok|Stock'],
    [
      ['A', '12'],
      ['B', '8'],
    ],
  )
  Array.from(body.rows).forEach((tr, i) => {
    const td = tr.cells[1]
    let value = td.textContent
    function show() {
      td.replaceChildren()
      const button = btn(value, () => edit(), td)
      button.setAttribute(
        'aria-label',
        t('Edit stok |Edit stock ') + tr.cells[0].textContent + ' ' + value,
      )
      if (!i) button.dataset.sample = ''
    }
    function edit() {
      td.replaceChildren()
      const g = row(td)
      const f = input('Stok|Stock', value, () => {}, g)
      f.inputMode = 'numeric'
      f.select()
      function save() {
        if (!/^\d{1,4}$/.test(f.value)) return out('0–9999')
        value = f.value
        show()
        td.firstChild.focus()
        out('Tersimpan|Saved')
      }
      const b = btn('OK', save, g)
      if (!i) b.dataset.sample = ''
      btn(
        'Batal|Cancel',
        () => {
          show()
          td.firstChild.focus()
        },
        g,
      )
      f.onkeydown = (e) => {
        if (e.key === 'Enter') save()
        if (e.key === 'Escape') {
          e.preventDefault()
          show()
          td.firstChild.focus()
        }
      }
    }
    show()
  })
}
export function L22() {
  const rows = [
    ['Dina', 'Solo'],
    ['Dina', 'Bali'],
    ['Rafi', 'Bali'],
  ]
  const p = div('viewport')
  function group(i) {
    p.replaceChildren()
    for (const [name, items] of Object.entries(
      rows.reduce((o, r) => {
        o[r[i]] ??= []
        o[r[i]].push(r)
        return o
      }, {}),
    )) {
      const d = el('details', p)
      el('summary', d, 'entry', name + ' · ' + items.length).style.minHeight = '44px'
      items.forEach(([a, b]) => {
        line(d, a, b)
      })
    }
    p.firstChild.open = true
    out(i ? 'Kota|City' : 'Pelanggan|Customer')
  }
  let i = 0
  group(0)
  go('Ganti kolom grup|Switch grouping', () => {
    i = 1 - i
    group(i)
  })
}
export function L23() {
  const p = div('viewport')
  p.tabIndex = 0
  p.setAttribute('role', 'region')
  p.setAttribute('aria-label', t('Subtotal per kota|Subtotals by city'))
  function paint(limit) {
    p.replaceChildren()
    const rows = []
    for (const [city, sales] of [
      ['Bali', [120, 45]],
      ['Solo', [25, 150]],
    ]) {
      const items = sales.filter((n) => n >= limit)
      for (const n of items) rows.push([city, price(n * 1000)])
      rows.push(['Subtotal', price(items.reduce((a, b) => a + b, 0) * 1000)])
    }
    const b = table(['Kota|City', 'Nilai|Sales'], rows, p)
    Array.from(b.rows)
      .filter((r) => r.cells[0].textContent === 'Subtotal')
      .forEach((r) => {
        r.className = 'spot'
      })
  }
  paint(0)
  let on = false
  go('≥ Rp100.000', (b) => {
    on = !on
    paint(on ? 100 : 0)
    b.setAttribute('aria-pressed', String(on))
  })
}
export function L30() {
  const p = div('viewport')
  p.tabIndex = 0
  p.setAttribute('role', 'region')
  p.setAttribute('aria-label', t('Pesanan tersaring|Filtered orders'))
  p.style.maxHeight = '96px'
  let min = 0,
    paid = false
  const rows = [
    [4, 'OK'],
    [2, 'OK'],
    [5, 'Belum|No'],
  ]
  function paint() {
    p.replaceChildren()
    const data = rows.filter(([n, s]) => n >= min && (!paid || s === 'OK'))
    table(['Jumlah|Count', 'Lunas|Paid'], data, p)
    out(data.length + ' / 3')
  }
  const g = row()
  check(
    'Lunas|Paid',
    false,
    (v) => {
      paid = v
      paint()
    },
    g,
  )
  const r = range(
    'Min',
    6,
    0,
    (v) => {
      min = v
      paint()
    },
    0,
    g,
  )
  paint()
  go('Ubah batas|Adjust minimum', () => change(r, min === 3 ? 0 : 3))
}
export function L35() {
  const g = div('pair')
  const rows = div('stacked', g),
    detail = box(g)
  let active = -1
  const items = ['Sanur', 'Ubud', 'Kuta']
  function inspect(i) {
    active = i
    detail.replaceChildren()
    el('strong', detail, '', items[i])
    txt(['12 km', '9 km', '7 km'][i], detail)
    btn(
      'Tutup|Close',
      () => {
        active = -1
        detail.hidden = true
        rows.children[i].focus()
      },
      detail,
    )
    detail.hidden = false
  }
  items.forEach((s, i) => {
    btn(s, () => inspect(i), rows)
  })
  inspect(0)
  go('Baris berikut|Next row', () => inspect((active + 1) % 3))
}
export function L34() {
  const v = div('viewport')
  v.tabIndex = 0
  v.setAttribute('role', 'region')
  v.setAttribute('aria-label', t('Harga per cabang|Prices by branch'))
  const sheet = div('', v)
  const rows = 10000, columns = 24, h = 36, w = 104
  sheet.style.cssText = `height:${rows * h}px;width:${columns * w}px;position:relative`
  sheet.setAttribute('role', 'table')
  sheet.setAttribute('aria-rowcount', String(rows))
  sheet.setAttribute('aria-colcount', String(columns))
  let previous = ''
  function paint() {
    const start = Math.max(0, Math.floor(v.scrollTop / h) - 1)
    const end = Math.min(rows, Math.ceil((v.scrollTop + v.clientHeight) / h) + 1)
    const left = Math.max(0, Math.floor(v.scrollLeft / w) - 1)
    const right = Math.min(columns, Math.ceil((v.scrollLeft + v.clientWidth) / w) + 1)
    const range = [start, end, left, right].join('/')
    if (range === previous) return
    previous = range
    sheet.replaceChildren()
    for (let i = start; i < end; i++) {
      const e = div('', sheet)
      e.setAttribute('role', 'row')
      e.setAttribute('aria-rowindex', String(i + 1))
      e.style.cssText = `display:flex;position:absolute;left:${left * w}px;top:${i * h}px`
      for (let j = left; j < right; j++) {
        const cell = el('span', e, 'entry', j ? price(1500 + i * 10 + j * 100) : '#' + (i + 1))
        cell.setAttribute('role', j ? 'cell' : 'rowheader')
        cell.setAttribute('aria-colindex', String(j + 1))
        cell.style.cssText = `width:${w}px;height:${h}px;font-variant-numeric:tabular-nums`
      }
    }
    out(t('Baris |Rows ') + (start + 1) + '–' + end + t(' · Kolom | · Columns ') + (left + 1) + '–' + right)
  }
  v.onscroll = paint
  const observer = new ResizeObserver(paint)
  observer.observe(v)
  paint()
  go('Lompat 2.500 baris|Jump 2,500 rows', () => {
    v.scrollTop = v.scrollTop >= 7500 * h ? 0 : v.scrollTop + 2500 * h
    paint()
  })
  return () => observer.disconnect()
}
export function L28() {
  const nums = [42, 65, 85]
  const body = table(
    ['Kota|City', 'Penjualan|Sales'],
    ['Solo', 'Malang', 'Bali'].map((s, i) => [s, nums[i]]),
  )
  function paint(max) {
    nums.forEach((n, i) => {
      body.rows[i].cells[1].style.background =
        'linear-gradient(to right,var(--soft) ' + (100 * n) / max + '%,transparent 0)'
    })
    out('100% = ' + max)
  }
  let max = 100
  paint(max)
  go('Ubah skala|Rescale', () => {
    max = max === 100 ? 160 : 100
    paint(max)
  })
}
export function A14() {
  const v = div('viewport')
  v.tabIndex = 0
  v.classList.add('scroll')
  v.style.display = 'block'
  const cols = seq(12, (i) => 'B' + (i + 1))
  const body = table(
    ['ID', ...cols],
    seq(20, (i) => ['#' + (i + 1), ...cols.map((_, j) => i * 12 + j)]),
    v,
  )
  const sheet = body.parentElement
  sheet.style.minWidth = '740px'
  for (const tr of sheet.rows)
    for (const td of tr.cells) {
      const first = td.cellIndex === 0,
        top = tr.rowIndex === 0
      if (!first && !top) continue
      Object.assign(td.style, {
        position: 'sticky',
        background: first && top ? 'var(--action)' : 'var(--soft)',
        color: first && top ? 'var(--paper)' : 'var(--ink)',
        left: first ? '0' : '',
        top: top ? '0' : '',
        zIndex: first && top ? '2' : '1',
      })
    }
  go('Geser tabel|Shift table', () => v.scrollTo(v.scrollLeft ? 0 : 260, v.scrollTop ? 0 : 172))
}
export function L140() {
  const p = box()
  let month = 0,
    tabular = false
  function show() {
    const data = [
      ['Solo', month ? 78 : 26],
      ['Bali', month ? 50 : 44],
    ]
    p.replaceChildren()
    if (tabular) table(['Cabang|Store', 'Pesanan|Orders'], data, p)
    else
      data.forEach(([city, v]) => {
        line(p, city, v)
        width(bar(p), v)
      })
  }
  select(['Mei|May', 'Jun'], (i) => {
    month = i
    show()
  })
  go('Tabel|Table', (b) => {
    tabular = !tabular
    set(b, tabular ? 'Grafik|Chart' : 'Tabel|Table')
    show()
  })
}
