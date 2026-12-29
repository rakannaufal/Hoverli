import { stage, btn, el, div, demo, seq, t, field, line, tabs, out, range, grid } from './ui.js'
export function M33() {
  const account = ['Atlas'],
    box = div('entry'),
    checks = ['Atlas', 'Lago'].map((l) =>
      field(l, '', () => {}, el('label', stage, 'well', l), 'checkbox'),
    )
  for (const c of checks) c.checked = true
  function draw() {
    box.textContent = t('Akun|Account') + ' · ' + account.join(', ')
  }
  demo(
    btn('Bawa draf|Import drafts', (b) => {
      for (const c of checks)
        if (c.checked) account.push(c.ariaLabel + (account.includes(c.ariaLabel) ? ' (2)' : ''))
      draw()
      b.disabled = true
      reset.disabled = false
      out('Versi lama tetap ada|Originals preserved')
    }),
  )
  const reset = demo(
    btn('Ulangi|Reset', () => {
      account.length = 1
      draw()
      stage.nextElementSibling.firstChild.disabled = false
      reset.disabled = true
      out('')
    }),
  )
  reset.disabled = true
  draw()
}
export function M54() {
  const option = tabs(['Pribadi|Personal', 'Tim|Team'], select),
    group = div('grid')
  function select(i) {
    group.replaceChildren()
    out('')
    div('well', group, i ? 'Jumlah anggota|Team size' : 'Tujuan|Purpose')
    tabs(
      i ? ['2–5', '6–10'] : ['Belajar|Learn', 'Berkarya|Create'],
      (k) => out(option.children[i].textContent + ' · ' + group.lastChild.children[k].textContent),
      group,
      -1,
    )
  }
  for (const b of option.children) b.dataset.sample = ''
  select(1)
  option.lastChild.click()
}
export function M82() {
  const state = ['Lago']
  let i = 0,
    n = 0
  const log = div('flex')
  function paint() {
    log.replaceChildren()
    state.forEach((s, k) => {
      div('tile' + (k === i ? ' chosen' : ''), log, s)
    })
    undo.disabled = !i
    redo.disabled = i === state.length - 1
    out(state[i])
  }
  const edit = demo(
    btn('Sunting|Edit', () => {
      state.splice(++i, Infinity, 'Lago ' + ++n)
      paint()
    }),
  )
  const undo = demo(
      btn('Urungkan|Undo', () => {
        i--
        paint()
      }),
    ),
    redo = btn('Ulangi|Redo', () => {
      i++
      paint()
    })
  edit.click()
  edit.click()
  paint()
}
export function M86() {
  const rows = ['A', 'B', 'C'].map((s) => line(stage, s, ''))
  let selected = false
  function update(done) {
    rows.forEach((r, i) => {
      r.lastChild.textContent = t(
        i === 1
          ? 'Terkunci|Locked'
          : done
            ? 'Diarsipkan|Archived'
            : selected
              ? 'Akan diarsipkan|Will archive'
              : 'Aktif|Active',
      )
    })
    apply.disabled = !selected || done
  }
  demo(
    btn('Tinjau|Preview', () => {
      selected = true
      update(false)
    }),
  )
  const apply = demo(
    btn('Terapkan|Apply', () => {
      selected = false
      update(true)
      out('2 / 3')
    }),
  )
  update(false)
}
export function M89() {
  const f = field('Catatan|Note', 'Atlas · 04', () => {})
  let value, pos
  demo(
    btn('Akhiri sesi|Expire session', (b) => {
      if (f.hidden) {
        f.value = value
        f.hidden = false
        f.focus()
        f.setSelectionRange(pos, pos)
        out('Draf kembali|Draft restored')
      } else {
        value = f.value
        pos = f.selectionStart
        f.value = ''
        f.hidden = true
        out('Sesi simulasi berakhir|Simulated session expired')
      }
      b.textContent = t(f.hidden ? 'Masuk kembali|Resume session' : 'Akhiri sesi|Expire session')
    }),
  )
}
export function M109() {
  for (const name of ['Atlas / A', 'Atlas / B']) {
    const l = div('entry')
    el('b', l, '', name)
    let revoked = false
    const check = btn(
      'Uji|Test',
      () => out(name + ' · ' + t(revoked ? 'Ditolak|Denied' : 'Terbuka|Granted')),
      l,
    )
    const b = btn(
      'Cabut|Revoke',
      (e) => {
        revoked = !revoked
        e.textContent = t(revoked ? 'Pulihkan|Restore' : 'Cabut|Revoke')
        check.click()
      },
      l,
    )
    if (name.endsWith('A')) demo(b)
  }
}
export function M114() {
  const s = div('well big', stage, 'Akun simulasi|Demo account')
  let step = 0
  function move(n) {
    step = n
    s.textContent = t(
      [
        'Akun simulasi|Demo account',
        'Ekspor tertunda|Export pending',
        'Ekspor siap|Export ready',
        'Akun ditutup|Account closed',
      ][step],
    )
    next.textContent = t(
      [
        'Tutup akun|Close account',
        'Siapkan berkas|Prepare file',
        'Simpan & tutup|Save & close',
        'Ulangi|Reset',
      ][step],
    )
    skip.hidden = step !== 1
  }
  const next = demo(
      btn('', () => {
        if (step === 2) {
          // Embedded lessons cannot initiate downloads. Offer the same sample as selectable text.
          if (window.self === window.top) {
            const a = el('a')
            a.download = 'atlas.txt'
            a.href = 'data:text/plain,Atlas%20-%20demo'
            a.textContent = t('Unduh arsip|Download archive')
          } else {
            const archive = field('Arsip simulasi|Sample archive', 'Atlas - demo', () => {})
            archive.readOnly = true
            archive.onfocus = () => archive.select()
            out('Pilih teks untuk menyalin arsip|Select the text to copy the archive')
          }
        }
        if (step === 3) {
          stage.querySelector('a, input')?.remove()
          out('')
        }
        move((step + 1) % 4)
      }),
    ),
    skip = btn('Lewati|Skip', () => move(3))
  move(0)
}
export function M115() {
  let guest = true
  const keys = ['Ayu', 'Lago Studio', '@ayu']
  const flags = keys.map((l, i) => {
    const c = field(l, '', show, el('label', stage, 'entry', l), 'checkbox')
    c.checked = i !== 2
    return c
  })
  const preview = div('tile mark')
  function show() {
    preview.textContent =
      keys.filter((_, i) => !guest || flags[i].checked).join(' · ') || t('Profil privat|Private profile')
    out(guest ? 'Tamu|Guest' : 'Pemilik|Owner')
  }
  demo(
    btn('Tukar peran|Switch roles', () => {
      guest = !guest
      show()
    }),
  )
  show()
}
export function M118() {
  let h = 21,
    pending = 0,
    sent = 0
  const clock = div('tile big')
  function quiet() {
    return h >= 22 || h < 7
  }
  function paint() {
    if (!quiet()) {
      sent += pending
      pending = 0
    }
    clock.textContent = h + ':00 · ' + t(quiet() ? 'Tenang|Quiet' : 'Aktif|Active')
    out(sent + t(' terkirim · | sent · ') + pending + t(' tertunda| queued'))
  }
  demo(
    btn('+ 3 h', () => {
      h = (h + 3) % 24
      paint()
    }),
  )
  demo(
    btn('Biasa|Normal', () => {
      if (quiet()) pending++
      else sent++
      paint()
    }),
  )
  btn('Penting|Urgent', () => {
    sent++
    paint()
  })
  paint()
}
export function M970() {
  const g = grid(6),
    cells = seq(18, (i) => div('tile', g, i + 1))
  function update(n) {
    let count = 0
    cells.forEach((e, i) => {
      const active = (i * 39 + 13) % 100 < n
      if (active) count++
      e.classList.toggle('chosen', active)
      e.textContent = (active ? '✓ ' : '') + (i + 1)
    })
    out(n + '% · ' + count + ' / 18')
  }
  demo(range('Aktif|Active', 100, 40, update))
  update(40)
}
export function M971() {
  const labels = ['Kursi|Seat', 'Kupon|Coupon'],
    nodes = labels.map((l) => line(stage, l, '✓', true))
  let i = 0
  function advance() {
    i = (i + 1) % 4
    nodes.forEach((e, j) => {
      const held = i === 0 || i === 1 || (i === 2 && !j)
      e.lastChild.textContent = t(held ? 'Ditahan|Reserved' : 'Dilepas|Released')
      e.classList.toggle('mark', held)
    })
    out(
      [
        'Ulangi reservasi|Reservation restarted',
        'Pembayaran gagal|Payment failed',
        'Kupon kembali|Coupon restored',
        'Kursi tersedia|Seat available',
      ][i],
    )
  }
  demo(btn('Langkah berikut|Next step', advance))
  out('Reservasi simulasi|Sample reservation')
}
