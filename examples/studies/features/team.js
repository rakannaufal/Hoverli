import {
  t,
  stage,
  controls,
  el,
  out,
  btn,
  scene,
  seq,
  scroll,
  line,
  row,
  box,
  txt,
  note,
  set,
  go,
  select,
  input,
  advance,
} from './kit.js'
export function S04() {
  txt('Dina · Rapat jam 10?|Dina · Meet at 10? ', stage, 'bubble')
  const p = box()
  p.hidden = true
  const responses = [t('Bisa.|Works for me.')]
  const f = input('Balasan|Reply', t('Sampai jumpa|See you'), () => {}, p)
  let open = false
  const b = go('', () => {
    if (!open) {
      open = true
      p.hidden = false
      f.focus()
    } else {
      if (!f.value.trim()) return out('Isi balasan|Enter a reply')
      responses.push(f.value.trim())
      f.value = ''
      open = false
      p.hidden = true
    }
    paint()
  })
  function paint() {
    set(b, open ? 'Kirim balasan|Post reply' : responses.length + t(' balasan| replies'))
    out(open ? responses.join(' · ') : '')
  }
  paint()
}
export function S13() {
  const p = txt('Bali · 09.00', stage, 'bubble')
  const f = input('Pesan|Message', p.textContent, () => {})
  f.hidden = true
  go('Edit', (b) => {
    if (f.hidden) {
      f.hidden = false
      f.value = p.textContent
      f.focus()
      set(b, 'Simpan|Save')
      return
    }
    if (!f.value.trim()) return out('Isi pesan|Enter text')
    if (f.value !== p.textContent) {
      p.textContent = f.value
      out('Diedit|Edited')
    }
    set(b, 'Edit')
    f.hidden = true
  })
  btn('10.00', () => {
    f.hidden = false
    f.value = 'Bali · 10.00'
    set(controls.firstChild, 'Simpan|Save')
  })
}
export function S14() {
  const p = box()
  let local = true,
    remote = true
  function paint() {
    p.replaceChildren()
    line(p, 'Saya|Me', local ? 'Bali' : 'Dihapus|Deleted')
    line(p, 'Penerima|Recipient', remote ? 'Bali' : 'Ditarik|Unsent')
    out(remote ? 'Masih di penerima|Visible to recipient' : 'Ditarik untuk semua|Unsent for everyone')
  }
  paint()
  btn('Hapus di sini|Delete here', () => {
    local = false
    paint()
  })
  go('Tarik untuk semua|Unsend for all', () => {
    local = false
    remote = false
    paint()
  })
}
export function S16() {
  let hour = 8,
    send = 10,
    done = false
  const when = note('')
  txt('“Rapat dimulai”|“The meeting is starting”', stage, 'bubble')
  const edit = btn('+1 jam kirim|Send 1h later', () => {
    send++
    paint()
  })
  function paint() {
    done = hour >= send
    set(when, t('Sekarang |Now ') + hour + '.00')
    out(
      t(done ? 'Terkirim (simulasi) · |Sent (simulation) · ' : 'Terjadwal · |Scheduled · ') +
        send +
        '.00',
    )
    edit.disabled = done || send >= 20
  }
  paint()
  go('Majukan jam|Advance clock', (b) => {
    hour++
    paint()
    b.disabled = done
  })
}
export function S19() {
  const data = ['Bali', 'Sanur', 'Ubud', 'Sanur', 'Solo']
  const f = input('Cari pesan|Find a message', 'Sanur', () => {
    at = -1
  })
  let at = -1
  const p = scroll()
  data.forEach((x, i) => {
    line(p, x, '09.0' + i)
  })
  go('Cari berikut|Find next', () => {
    const i = seq(data.length, (j) => (j + at + 1) % data.length).find((j) =>
      data[j].toLowerCase().includes(f.value.toLowerCase()),
    )
    Array.from(p.children).forEach((r, j) => {
      r.classList.toggle('flag', j === i)
    })
    if (i === undefined) return out('Tidak ditemukan|No match')
    at = i
    p.scrollTop = Math.max(0, (i - 1) * 40)
    out('09.0' + i)
  })
}
export function M102() {
  let muted = false,
    n = 3
  const p = box()
  function paint() {
    p.replaceChildren()
    line(p, 'Studio · ' + n, muted ? 'Senyap|Muted' : 'Aktif|On')
    line(p, 'Bali · 2', 'Aktif|On')
    out(muted ? 'Aktif lagi dalam 1 jam|Back on in 1 hour' : 'Semua aktif|All on')
  }
  paint()
  go('Senyapkan 1 jam|Mute 1 hour', (b) => {
    muted = !muted
    set(b, muted ? '+1 jam|+1 hour' : 'Senyapkan 1 jam|Mute 1 hour')
    paint()
  })
  btn('Pesan baru|New message', () => {
    n++
    paint()
    out(muted ? 'Diterima tanpa notifikasi|Delivered quietly' : 'Ada notifikasi|Notification received')
  })
}
export function S30() {
  const p = btn('', () => {}, stage)
  p.className = 'visual'
  p.style.padding = '0'
  p.setAttribute('aria-label', t('Pindahkan pin 1|Move pin 1'))
  p.innerHTML =
    '<svg viewBox="0 0 360 156" preserveAspectRatio="none" aria-hidden="true">' + scene() + '</svg>'
  const pin = el('b', p, 'flag', '1')
  pin.style.position = 'absolute'
  pin.style.transform = 'translate(-50%,-50%)'
  let x = 32,
    y = 29
  function mark(a, b) {
    x = Math.max(6, Math.min(94, Math.round(a)))
    y = Math.max(16, Math.min(84, Math.round(b)))
    pin.style.left = x + '%'
    pin.style.top = y + '%'
    out('1 · ' + x + '%, ' + y + '%')
  }
  p.onclick = (e) => {
    const rect = p.getBoundingClientRect()
    if (e.detail)
      mark((100 * (e.clientX - rect.left)) / rect.width, (100 * (e.clientY - rect.top)) / rect.height)
    else mark(50, 50)
  }
  p.onkeydown = (e) => {
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      mark(
        x + (e.key === 'ArrowLeft' ? -3 : e.key === 'ArrowRight' ? 3 : 0),
        y + (e.key === 'ArrowUp' ? -3 : e.key === 'ArrowDown' ? 3 : 0),
      )
    }
  }
  mark(x, y)
  input('Catatan 1|Note 1', t('Terangkan bagian ini|Lighten this area'), () => {})
  go('Ubah lebar|Resize', () => {
    p.style.width = p.style.width === '70%' ? '100%' : '70%'
  })
}
export function S31() {
  let done = false,
    filter = 0
  const p = box()
  const toggle = go('', () => {
    if (filter !== +done) pick(+done)
    else {
      done = !done
      paint()
    }
  })
  function paint() {
    set(
      p,
      filter === +done
        ? 'Periksa kontras judul|Check title contrast'
        : 'Tidak ada diskusi|No discussions',
    )
    set(
      toggle,
      filter !== +done ? 'Cari utas|Find thread' : done ? 'Buka kembali|Reopen' : 'Selesai|Resolve',
    )
    out(done ? '1 selesai|1 resolved' : '1 aktif|1 open')
  }
  const pick = select(['Aktif|Open', 'Selesai|Resolved'], (i) => {
    filter = i
    paint()
  })
}
export function S37() {
  const p = box()
  const roles = ['Pembaca|Reader', 'Komentator|Commenter', 'Editor']
  const pick = select(roles, (n) => {
    p.replaceChildren()
    ;['Baca|Read', 'Komentar|Comment', 'Edit'].forEach((s, i) => {
      line(p, s, i <= n ? 'Ya|Yes' : 'Tidak|No')
    })
    out(t('Undang sebagai |Invite as ') + t(roles[n]))
  })
  advance(pick, 3, 'Ganti peran|Switch role')
}
export function S28() {
  const p = box()
  let index = 0
  const edits = [
    ['Dina', 'Senin|Monday', 'Rabu|Wednesday'],
    ['Rafi', '08.00', '10.00'],
  ]
  const results = []
  function paint() {
    p.replaceChildren()
    if (index >= edits.length) {
      txt(results.join(' · '), p)
      set(accept, 'Ulangi|Replay')
      reject.disabled = true
      return
    }
    const [name, prev, replacement] = edits[index]
    txt(name, p)
    const g = row(p)
    el('del', g, '', prev)
    el('ins', g, 'spot', replacement)
    out(results.join(' · '))
  }
  function apply(ok) {
    if (index === 2) return document.querySelector('#restart').click()
    results.push(t(edits[index++][ok ? 2 : 1]))
    paint()
  }
  const accept = go('Terima|Accept', () => apply(true)),
    reject = btn('Tolak|Reject', () => apply(false))
  paint()
}
