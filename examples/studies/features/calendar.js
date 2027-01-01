import {
  t,
  stage,
  div,
  out,
  btn,
  range,
  path,
  dot,
  draw,
  change,
  seq,
  line,
  row,
  box,
  note,
  set,
  go,
  select,
  check,
  choices,
  advance,
} from './kit.js'
function mapView(p, points, selected = 0, extra = '') {
  const roads =
    path('M-20 118L123 93L225 13L370 42', 'var(--line)', 19) +
    path('M118 -20L140 70L116 164M-10 8L58 85L225 127L370 110', 'var(--line)', 11)
  draw(
    roads +
      extra +
      points
        .map(
          ([x, y, s], i) =>
            dot(x, y, i === selected ? 12 : 7, i === selected ? 'var(--action)' : 'var(--ink)') +
            '<text x="' +
            x +
            '" y="' +
            (y - 17) +
            '" text-anchor="middle">' +
            s +
            '</text>',
        )
        .join(''),
    p,
    145,
  )
}
export function S47() {
  const g = row()
  const week = choices('Ke-|Week', ['1', '2', '3', '4'], paint, g)
  const day = choices('Hari|Day', ['Sen|Mon', 'Sel|Tue', 'Rab|Wed', 'Kam|Thu', 'Jum|Fri'], paint, g)
  const p = box()
  function paint() {
    p.replaceChildren()
    seq(3, (m) => {
      const offset = (day.selectedIndex + 8 - new Date(2027, m, 1).getDay()) % 7
      line(
        p,
        ['Jan', 'Feb', 'Mar'][m] + ' 2027',
        day.selectedOptions[0].text + ' ' + (1 + offset + week.selectedIndex * 7),
      )
    })
  }
  week.selectedIndex = day.selectedIndex = 1
  paint()
  go('Pekan berikut|Next week', () => {
    week.selectedIndex = (week.selectedIndex + 1) % 4
    paint()
  })
}
export function S49() {
  const p = box()
  function paint(v) {
    p.replaceChildren()
    for (const [city, diff] of [
      ['Jakarta', 0],
      ['Tokyo', 2],
      ['London', -7],
    ]) {
      const hour = v + diff
      line(
        p,
        city,
        String((hour + 24) % 24).padStart(2, '0') +
          '.00 · ' +
          (hour < 0 ? 9 : hour >= 24 ? 11 : 10) +
          ' Jan',
      )
    }
  }
  const f = range('WIB', 23, 15, paint, 0, stage)
  paint(15)
  go('Uji tengah malam|Cross midnight', () => change(f, +f.value === 23 ? 1 : 23))
}
export function S51() {
  line(stage, 'Rapat|Meeting', '10.00–11.00')
  const p = note('')
  let hour = 9
  function show(n) {
    hour = n
    set(p, 'Studio · ' + n + '.00–' + (n + 1) + '.00')
    out(n === 10 ? 'Bentrok · coba 11.00|Overlap · try 11.00' : 'Slot tersedia|Slot available')
  }
  show(hour)
  go('Geser satu jam|Shift one hour', () => show(hour === 11 ? 9 : hour + 1))
  btn('Cari kosong|Find opening', () => show(11))
}
export function R15() {
  const p = div('visual')
  let city = 0
  const names = [
    ['Solo', 'Jebres', 'Laweyan'],
    ['Bali', 'Kuta', 'Sanur'],
  ]
  const g = row()
  function show(i) {
    const [name, a, b] = names[city]
    mapView(
      p,
      [
        [86, 68, a],
        [254, 89, b],
      ],
      i,
    )
    out(
      name +
        ' · ' +
        (i ? b : a) +
        ' · ' +
        t(i ? '3 km · buka|3 km · open' : '1 km · tutup|1 km · closed'),
    )
    g.replaceChildren()
    ;[a, b].forEach((s, j) => {
      btn(s, () => show(j), g)
    })
  }
  show(0)
  go('Ganti kota|Switch city', () => {
    city = 1 - city
    show(city)
  })
}
export function R16() {
  const p = box()
  let at = 0
  const pick = select(['Sanur', 'Kuta'], (i) => {
    at = i
    p.replaceChildren()
    line(p, 'Tas|Bag', i ? '0' : '3')
    line(p, 'Topi|Hat', i ? '7' : '2')
    out(i ? 'Hanya topi · 30 min|Hat only · 30 min' : 'Keduanya · 45 min|Both items · 45 min')
  })
  go('Lokasi lain|Other branch', () => pick(1 - at))
}
export function K70() {
  const p = box()
  const places = [
    [76, 66, 'Kuta'],
    [178, 104, 'Ubud'],
    [270, 49, 'Sanur'],
  ]
  let map = false,
    i = 0
  function show() {
    p.replaceChildren()
    if (map) mapView(p, places, i)
    else
      places.forEach((a, j) => {
        line(p, a[2], j === i ? '✓' : j + 1 + ' km', j === i)
      })
    out(places[i][2])
  }
  show()
  go('Peta|Map', (b) => {
    map = !map
    set(b, map ? 'Daftar|List' : 'Peta|Map')
    show()
  })
  btn('Lokasi lain|Next place', () => {
    i = (i + 1) % 3
    show()
  })
}
export function L123() {
  const p = div('visual'),
    g = row()
  const stops = check('Halte|Stops', true, paint, g)
  const bus = check('Jalur bus|Bus route', false, paint, g)
  function paint() {
    mapView(
      p,
      stops.checked
        ? [
            [55, 108, 'A'],
            [145, 76, 'B'],
            [265, 34, 'C'],
          ]
        : [],
      -1,
      bus.checked ? path('M55 108L123 93L145 76L225 13L265 34', 'var(--action)', 5) : '',
    )
  }
  paint()
  go('Ubah jalur|Toggle route', () => bus.click())
}
export function M119() {
  const p = div('visual')
  const pick = select(['Area', 'Titik|Pin'], (i) => {
    mapView(
      p,
      i ? [[201, 87, 'A']] : [],
      0,
      i
        ? ''
        : '<circle cx="180" cy="73" r="62" fill="var(--action)" fill-opacity=".16" stroke="var(--action)" stroke-dasharray="6 4"/>',
    )
    out(i ? 'Titik rekaan|Fictional location' : 'Radius 2 km')
  })
  advance(pick, 2, 'Ubah presisi|Change precision')
}
