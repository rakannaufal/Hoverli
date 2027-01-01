import {
  t,
  out,
  btn,
  bar,
  width,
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
  download,
} from './kit.js'
export function R71() {
  const g = row()
  const team = check('Tim|Team', false, paint, g),
    exporting = check('PDF', true, paint, g)
  const p = box()
  function paint() {
    p.replaceChildren()
    ;['Basic', 'Plus', 'Studio'].forEach((s, i) => {
      const fit = (!team.checked || i === 2) && (!exporting.checked || i >= 1)
      line(p, s, fit ? 'Cocok|Match' : 'Tidak|No', fit)
    })
  }
  paint()
  go('Ubah kebutuhan tim|Toggle team access', () => team.click())
}
export function R72() {
  const p = box()
  const pick = select(['Bulanan|Monthly', 'Tahunan|Yearly'], (n) => {
    p.replaceChildren()
    line(p, 'Per bulan|Per month', price(n ? 20000 : 25000))
    line(p, 'Total', price(n ? 240000 : 25000))
    out(n ? 'Hemat Rp60.000 per tahun|Save Rp60,000 yearly' : '12 × Rp25.000')
  })
  advance(pick, 2, 'Ganti periode|Switch period')
}
export function R73() {
  let day = 10
  const p = note('')
  const meter = bar()
  function show() {
    set(p, day + ' Jun · ' + t('Berakhir 14 Jun|Ends Jun 14'))
    width(meter, ((day - 7) / 7) * 100)
    out(
      day < 14
        ? 14 - day + t(' hari lagi · bisa edit| days left · editing on')
        : 'Hanya baca · tanpa tagihan|Read only · no charge',
    )
  }
  show()
  go('Hari berikut|Next day', (b) => {
    day++
    b.disabled = day === 14
    show()
  })
}
export function R76() {
  let used = 7
  const meter = bar(),
    p = note('')
  const schedule = btn('Jadwalkan|Schedule', () => {
    set(p, 'Mulai 1 Jul|Starts Jul 1')
    schedule.disabled = true
    drop.disabled = true
    out('Jadwal tersimpan|Scheduled')
  })
  const drop = go('Arsipkan 1 GB|Archive 1 GB', () => {
    used--
    paint()
  })
  function paint() {
    width(meter, used * 10)
    set(p, used + ' GB / 5 GB')
    schedule.disabled = used > 5
    drop.disabled = used <= 1
    out(used > 5 ? 'Melebihi batas baru|Above the new limit' : 'Siap ganti paket|Ready to change')
  }
  paint()
}
export function R78() {
  const p = box()
  line(p, 'Akses hingga|Access until', '30 Jun')
  let phase = 0
  const b = go('', () => {
    phase = (phase + 1) % 3
    paint()
  })
  function paint() {
    set(
      b,
      [
        'Batalkan perpanjangan|Cancel renewal',
        'Ya, hentikan|Yes, stop renewal',
        'Aktifkan lagi|Renew again',
      ][phase],
    )
    out(
      [
        'Tagihan 1 Jul|Next charge Jul 1',
        'Akses tetap sampai 30 Jun|Access continues through Jun 30',
        'Bukti #S03 · tanpa tagihan|Receipt #S03 · no renewal',
      ][phase],
    )
    keep.hidden = phase !== 1
  }
  const keep = btn('Pertahankan|Keep', () => {
    phase = 0
    paint()
  })
  paint()
}
export function R70() {
  const p = box()
  let period = 0
  const pick = select(['Apr', 'Mei|May', 'Jun'], (n) => {
    period = n
    p.replaceChildren()
    line(p, '#INV-0' + (n + 4), price(20000 + n * 5000))
    txt('Faktur latihan|Practice invoice', p)
    out('')
  })
  go('Bulan berikut|Next month', () => pick((period + 1) % 3))
  const isolated = window.self !== window.top
  btn(isolated ? 'Lihat teks faktur|View invoice text' : 'Unduh .txt|Save .txt', () => {
    if (isolated) {
      out(
        t('Faktur latihan · |Sample invoice · ') +
          Array.from(p.querySelectorAll('span,b'))
            .map((e) => e.textContent)
            .join(' ') +
          t(' · Unduh .txt di paket lokal| · Save .txt in the local package'),
      )
      return
    }
    download(
      'sample-0' + (period + 4) + '.txt',
      t('Simulasi|Simulation') +
        '\n' +
        Array.from(p.querySelectorAll('span,b'))
          .map((e) => e.textContent)
          .join(' '),
    )
    out('Jika unduhan diblokir, coba paket lokal.|If blocked, try the local package.')
  })
}
export function M110() {
  const g = row()
  const who = choices('Akun|User', ['Semua|All', 'Dina', 'Rafi'], paint, g),
    what = choices('Aksi|Action', ['Semua|All', 'Edit', 'PDF'], paint, g)
  for (const label of g.children) label.style.flex = '1 0 136px'
  const p = box()
  function paint() {
    p.replaceChildren()
    ;[
      [1, 1],
      [2, 1],
      [1, 2],
    ].forEach(([i, j], n) => {
      if (
        (!who.selectedIndex || i === who.selectedIndex) &&
        (!what.selectedIndex || what.selectedIndex === j)
      )
        line(p, '09.0' + n + ' · ' + who.options[i].text, what.options[j].text)
    })
    if (!p.children.length) txt('Tidak ada catatan|No events', p)
  }
  paint()
  go('Akun berikut|Next user', () => {
    who.selectedIndex = (who.selectedIndex + 1) % 3
    paint()
  })
}
export function M107() {
  const p = box()
  let review = false
  function paint() {
    p.replaceChildren()
    line(p, 'Dina · 2d', 'Tim|Team')
    line(p, 'Rafi · 93d', review ? 'Langsung|Direct' : 'Editor')
    out(
      review
        ? 'Rafi · hapus akses langsung?|Rafi · revoke direct access?'
        : '1 akun lama|1 inactive user',
    )
  }
  paint()
  go('Tinjau 90+ hari|Review 90+ days', (b) => {
    if (review) {
      p.lastChild.remove()
      b.disabled = true
      out('Akses Rafi dicabut · simulasi|Access revoked · simulation')
    } else {
      review = true
      set(b, 'Cabut|Revoke')
      paint()
    }
  })
}
