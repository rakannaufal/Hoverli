import {
  stage,
  btn,
  div,
  demo,
  grid,
  line,
  out,
  t,
  range,
  seq,
  width,
  bar,
  draw,
  dot,
  path,
  tabs,
} from './ui.js'
const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID')
export function R18() {
  const a = line(stage, '250 g', rp(15000)),
    b = line(stage, '500 g', rp(28000))
  function show(g) {
    b.firstChild.textContent = g + ' g'
    a.classList.toggle('mark', 60 <= 28000 / g)
    b.classList.toggle('mark', 60 >= 28000 / g)
    out('A ' + rp(60) + ' / g · B ' + rp(28000 / g) + ' / g')
  }
  demo(range('B · g', 700, 500, show, 250))
  show(500)
}
export function R25() {
  const n = [0, 0, 0]
  function show() {
    const valid = n[0] >= 2 && n[1] >= 1 && n[2] >= 1
    finish.disabled = !valid
    out(valid ? 'Paket siap|Bundle ready' : 'Min. 2 + 1 + 1')
  }
  ;['Kopi|Coffee', 'Cangkir|Cup', 'Kartu|Card'].forEach((l, i) => {
    const r = line(stage, l, 0)
    const value = r.lastChild
    btn(
      '−',
      () => {
        n[i] = Math.max(0, n[i] - 1)
        value.textContent = n[i]
        show()
      },
      r,
    ).ariaLabel = '− ' + t(l)
    const add = btn(
      '+',
      () => {
        value.textContent = ++n[i]
        show()
      },
      r,
    )
    add.ariaLabel = '+ ' + t(l)
    add.dataset.sample = ''
  })
  const finish = btn('Kemas|Pack', () => out('✓ ' + n.join(' + ')))
  show()
}
export function R31() {
  const room = div(),
    list = div('grid'),
    selected = [false, false],
    variants = [0, 0]
  function show() {
    draw(
      path('M10 130H350M62 114V84H191V114M106 84V48H144V84M269 125V49', 'var(--action)', 5) +
        path('M232 55L250 17H290L307 55Z', 'var(--action)', 2, '#a9d7fc') +
        dot(124, 60, 13) +
        dot(270, 37, 13),
      room,
      140,
    )
    list.replaceChildren()
    let sum = 0
    selected.forEach((on, i) => {
      if (on) {
        const price = [75, 120][i] + variants[i] * 25
        sum += price
        const l = line(list, i ? 'Lampu|Lamp' : 'Vas|Vase', rp(price * 1000))
        btn(
          variants[i] ? 'L' : 'S',
          () => {
            variants[i] ^= 1
            show()
          },
          l,
        )
      }
    })
    out(rp(sum * 1000))
  }
  const buttons = ['Vas|Vase', 'Lampu|Lamp'].map((l, i) => {
    const b = btn(l, (e) => {
      selected[i] = !selected[i]
      e.ariaPressed = String(selected[i])
      show()
    })
    b.dataset.sample = ''
    return b
  })
  room.onclick = (e) =>
    buttons[Number(e.clientX > room.getBoundingClientRect().left + room.clientWidth / 2)].click()
  show()
}
export function R45() {
  let merged = false,
    stock = 4
  const box = div('grid')
  function show() {
    box.replaceChildren()
    if (!merged) {
      line(box, 'Tamu|Guest', 'S × 2 · M × 1')
      line(box, 'Akun|Account', 'S × 3')
    } else {
      line(box, 'S', Math.min(stock, 5) + ' / 5', stock < 5)
      line(box, 'M', 1)
    }
    out(merged && stock < 5 ? 'S · stok terbatas|S · limited stock' : 'S · ' + stock)
  }
  demo(
    btn('Gabung / pisah|Merge / split', () => {
      merged = !merged
      show()
    }),
  )
  range(
    'Stok S|Stock S',
    7,
    4,
    (v) => {
      stock = v
      show()
    },
    1,
  )
  show()
}
export function R47() {
  let n = 3
  const track = bar(),
    label = line(stage, 'Atlas', ''),
    ship = line(stage, 'Ongkir|Shipping', '')
  function show() {
    const value = n * 24000
    label.lastChild.textContent = n + ' × ' + rp(24000)
    ship.lastChild.textContent = value >= 100000 ? '✓ 0' : rp(12000)
    width(track, value / 1000)
    out(value < 100000 ? t('Kurang |Remaining ') + rp(100000 - value) : 'Gratis ongkir|Free shipping')
  }
  demo(
    btn('+ 1', () => {
      n++
      show()
    }),
  )
  btn('− 1', () => {
    n = Math.max(1, n - 1)
    show()
  })
  show()
}
export function R49() {
  let qty = 3,
    stock = 4
  const item = line(stage, 'Atlas', qty)
  line(stage, 'Lago', '1')
  function check() {
    correct.hidden = stock >= qty
    out(stock < qty ? t('Tersedia |Available ') + stock : '✓ ' + t('Stok cukup|In stock'))
  }
  demo(
    btn('Stok −1|Stock −1', () => {
      stock = Math.max(1, stock - 1)
      out(t('Stok|Stock') + ' · ' + stock)
    }),
  )
  demo(btn('Periksa|Check', check))
  const correct = btn('Sesuaikan|Adjust', () => {
    qty = Math.min(qty, stock)
    item.lastChild.textContent = qty
    check()
  })
  correct.hidden = true
}
export function R65() {
  const s = div('grid')
  let state = 0
  function show() {
    s.replaceChildren()
    line(s, 'Atlas', state === 0 ? '32k' : state === 1 ? '32k → 35k' : '35k', state > 0)
    if (state !== 2) line(s, 'Lago', state ? 'Habis|Sold out' : '18k')
    out(['Riwayat|Past order', 'Periksa perubahan|Review changes', 'Keranjang · 1|Basket · 1'][state])
  }
  demo(
    btn('Lanjut|Continue', () => {
      state = (state + 1) % 3
      show()
    }),
  )
  show()
}
export function R68() {
  line(stage, 'Lago · M', rp(95000))
  const opts = tabs(['S', 'L', 'XL'], (i) => {
    const diff = [-15000, 12000, 0][i]
    out(
      i === 2
        ? t('Stok habis|Unavailable')
        : t(diff < 0 ? 'Dikembalikan |Refund ' : 'Tambahan |Pay ') + rp(Math.abs(diff)),
    )
  })
  seq(3, (i) => (opts.children[i].dataset.sample = ''))
  opts.lastChild.click()
}
export function R77() {
  let month = 0,
    resume = 0
  const g = grid(4)
  function show() {
    g.replaceChildren()
    seq(4, (i) =>
      div(
        'tile' + (i === 0 ? ' mark' : ''),
        g,
        'M' + (month + i + 1) + ' · ' + (month + i < resume ? 'Ⅱ' : '19k'),
      ),
    )
    out(month < resume ? t('Aktif lagi|Resumes') + ' M' + (resume + 1) : 'Aktif|Active')
  }
  demo(
    btn('Jeda|Pause', (b) => {
      resume = month + 2
      b.disabled = true
      show()
    }),
  )
  btn('+ 1 ' + t('bulan|month'), () => {
    month++
    stage.nextElementSibling.firstChild.disabled = month < resume
    show()
  }).dataset.sample = ''
  show()
}
export function R970() {
  let n = 2
  const box = div('grid')
  function show() {
    box.replaceChildren()
    let sum = 0
    ;[80, 60, 45, 30].slice(0, n).forEach((p, i) => {
      line(box, ['A', 'B', 'C', 'D'][i], i % 2 ? 'Gratis|Free' : rp(p * 1000), i % 2)
      if (!(i % 2)) sum += p
    })
    out(rp(sum * 1000))
  }
  demo(
    btn('+ 1', () => {
      n = n === 4 ? 1 : n + 1
      show()
    }),
  )
  btn('− 1', () => {
    n = Math.max(1, n - 1)
    show()
  })
  show()
}
export function R971() {
  let price = 75000,
    locked = null,
    hours = 0
  const box = div('big tile')
  function show() {
    if (hours >= 2) locked = null
    box.textContent = rp(locked ?? price)
    out(t('Tarif|Fare') + ' ' + rp(price) + ' · ' + (locked ? 2 - hours + ' h' : t('Terbuka|Unlocked')))
  }
  demo(
    btn('Kunci|Lock', () => {
      locked = price
      hours = 0
      show()
    }),
  )
  demo(
    btn('+ 5k', () => {
      price += 5000
      show()
    }),
  )
  demo(
    btn('+ 2 h', () => {
      hours += 2
      show()
    }),
  )
  show()
}
