import {
  t,
  stage,
  controls,
  out,
  btn,
  range,
  change,
  line,
  row,
  box,
  txt,
  set,
  go,
  select,
  input,
  price,
  stepList,
} from './kit.js'
export function R46() {
  let total = 125000
  const label = line(stage, 'Subtotal', price(total))
  const f = input('Kupon|Coupon', 'HEMAT', () => out(''))
  function apply() {
    if (f.value.trim().toUpperCase() !== 'HEMAT') return out('Kode tidak dikenal|Unknown code')
    if (total < 100000) return out('Minimum Rp100.000')
    out('−Rp10.000 · Total ' + price(total - 10000))
  }
  go('Terapkan|Apply', apply)
  btn('± Rp50.000', () => {
    total = total === 125000 ? 75000 : 125000
    set(label.lastChild, price(total))
    apply()
  })
}
export function R48() {
  const rates = { 40111: 12000, 60231: 18000, 80361: 24000 }
  const f = input('Kode pos|Postcode', '40111', paint)
  let kg = 1
  range(
    'kg',
    5,
    1,
    (v) => {
      kg = v
      paint()
    },
    1,
    stage,
  )
  function paint() {
    const rate = Object.hasOwn(rates, f.value) && rates[f.value]
    out(rate ? kg + ' kg · ' + price(rate * kg) : '40111 / 60231 / 80361')
  }
  paint()
  go('Ganti tujuan|Change destination', () => {
    const zip = Object.keys(rates)
    change(f, zip[(zip.indexOf(f.value) + 1) % zip.length])
  })
}
export function R50() {
  const p = box()
  line(p, 'Sebelumnya|Previous', price(80000))
  line(p, 'Saat ini|Current', price(90000), true)
  out('+Rp10.000')
  function decide(accept) {
    p.replaceChildren()
    txt(accept ? 'Harga baru disetujui|New price accepted' : 'Barang dihapus|Item removed', p)
    out('Total · ' + price(accept ? 90000 : 0))
    controls.replaceChildren()
    go('Ulangi|Replay', () => document.querySelector('#restart').click())
  }
  go('Terima harga|Accept price', () => decide(true))
  btn('Hapus|Remove', () => decide(false))
}
export function R51() {
  stepList(
    [
      'Tas kanvas|Canvas bag',
      'Tamu|Guest',
      'Tinjau pesanan|Review order',
      'Bukti latihan|Sample receipt',
    ],
    ['1 × Rp95.000', 'demo@example.test', 'Bali · Rp95.000', '#H-204 · demo@example.test'],
    [
      'Lanjut sebagai tamu|Continue as guest',
      'Gunakan alamat contoh|Use sample address',
      'Pesan simulasi|Place sample order',
    ],
  )
}
export function R56() {
  const slots = row()
  let date = 0
  const times = ['08–10', '12–14', '16–18']
  function show(n) {
    date = n
    slots.replaceChildren()
    times.forEach((time, i) => {
      const b = btn(
        time + (i === n ? t(' penuh| full') : ''),
        () => out(date + 16 + ' Jun · ' + time),
        slots,
      )
      b.disabled = i === n
    })
    out('Pilih jam|Choose time')
  }
  const pick = select(['16 Jun', '17 Jun', '18 Jun'], show)
  go('Hari berikut|Next day', () => pick((date + 1) % 3))
}
export function R57() {
  let amount = 50000
  const panel = box()
  btn('QR · Rp0', () => total(0))
  const bank = btn('VA · Rp2.000', () => total(2000))
  function total(fee) {
    out(t('Simulasi · |Simulation · ') + price(amount + fee))
  }
  function show() {
    bank.disabled = amount < 50000
    panel.replaceChildren()
    line(panel, 'Subtotal', price(amount))
    txt('VA · min. Rp50.000', panel)
    out('Pilih metode|Choose a method')
  }
  show()
  go('Ganti nilai|Switch amount', () => {
    amount = amount === 50000 ? 30000 : 50000
    show()
  })
}
export function R60() {
  stepList(
    ['#A08 · QR', '#A08 · QR', '#A08 · VA', '#A08 · VA'],
    [
      'Koneksi terputus|Connection lost',
      'Gagal terkonfirmasi|Failure confirmed',
      'Percobaan 2 · Rp75.000|Attempt 2 · Rp75.000',
      'Lunas · 1 pesanan latihan|Paid · 1 sample order',
    ],
    ['Cek status|Check status', 'Pilih VA|Use VA', 'Simulasikan bayar|Simulate payment'],
  )
}
export function R62() {
  stepList(
    ['Denpasar', 'Surabaya', 'Solo', 'Solo'],
    [
      '10 Jun · Diambil|Jun 10 · Picked up',
      '11 Jun · Transit',
      '12 Jun · Terlambat 1 hari|Jun 12 · Delayed by 1 day',
      '13 Jun · Diterima|Jun 13 · Delivered',
    ],
    'Perbarui pelacakan|Update tracking',
    (i, p) => {
      if (i < 3) txt(t('Perkiraan · |Expected · ') + (i === 2 ? 13 : 12) + ' Jun', p)
    },
  )
}
export function R63() {
  const a = [0, 1]
  const panel = box()
  function paint() {
    panel.replaceChildren()
    a.forEach((n, i) => {
      line(
        panel,
        '#P0' + (i + 1) + ' · ' + t(i ? 'Buku|Book' : 'Tas|Bag'),
        ['Dikemas|Packing', 'Dikirim|Shipped', 'Diterima|Delivered'][n],
      )
    })
    out(a.filter((n) => n === 2).length + t(' / 2 diterima| / 2 received'))
  }
  paint()
  a.forEach((_, i) => {
    go('P0' + (i + 1), (b) => {
      a[i]++
      if (a[i] === 2) b.disabled = true
      paint()
    })
  })
}
export function R69() {
  stepList(
    ['Permintaan|Request', 'Disetujui|Approved', 'Diproses bank|Bank processing', 'Diterima|Received'],
    [
      '10 Mei · Rp180.000|May 10 · Rp180.000',
      '11 Mei · Toko|May 11 · Store',
      '12 Mei · Bank|May 12 · Bank',
      '14 Mei · Rp180.000|May 14 · Rp180.000',
    ],
    'Majukan simulasi|Advance simulation',
    (i, p) => line(p, 'Saldo masuk|Amount credited', price(i === 3 ? 180000 : 0)),
  )
}
