import {
  stage,
  controls,
  t,
  el,
  lesson,
  label,
  group,
  action,
  primary,
  edit,
  toggle,
  result,
  focus,
  onEscape,
  invalid,
  steps,
  art,
} from './workbench.js'
export function J10() {
  lesson(() => {
    const names = ['Nama|Name', 'Kota|City'],
      values = ['', '']
    let sent = false,
      attempted = false,
      active = -1
    return () => {
      if (sent) {
        label('', stage, 'note').textContent = values.join(' · ')
        result('Pendaftaran simulasi berhasil.|Sample registration complete.')
        return
      }
      if (attempted) {
        const errors = group('stacked')
        errors.id = 'issues'
        errors.tabIndex = -1
        const missing = values.filter((v) => !v.trim()).length
        label(
          missing
            ? missing + t(' kolom belum diisi| required fields left')
            : 'Semua isian lengkap.|All fields complete.',
          errors,
          'hint',
        )
        for (const i of [0, 1])
          if (!values[i].trim())
            action(
              'issue' + i,
              t('Isi |Enter ') + t(names[i]),
              () => {
                active = i
                focus('field' + i)
              },
              errors,
              'choice' + (active === -1 ? ' next' : ''),
            )
      } else
        label(
          'Pendaftaran lokakarya · 2 kolom wajib|Workshop registration · 2 required fields',
          stage,
          'note',
        )
      names.forEach((n, i) => {
        if (active !== i) {
          const b = action(
            'open' + i,
            n,
            () => {
              active = i
              focus('field' + i)
            },
            stage,
            'choice',
          )
          b.setAttribute('aria-expanded', 'false')
          el('span', b, 'badge').textContent = values[i] || t('Buka|Open')
        } else {
          edit('field' + i, n, values[i], (v) => (values[i] = v))
          if (attempted && !values[i].trim()) invalid('field' + i, 'Wajib diisi.|Required.')
          if (!values[i])
            action(
              'example',
              'Gunakan contoh|Use example',
              () => {
                values[i] = i ? 'Solo' : 'Dara'
                active = -1
                focus('issues')
              },
              stage,
              'next',
            )
          action(
            'done',
            'Selesai|Done',
            () => {
              active = -1
              focus('open' + i)
            },
            stage,
          )
        }
      })
      primary('submit', 'Kirim|Submit', () => {
        attempted = true
        active = -1
        sent = values.every((v) => v.trim())
        if (!sent) focus('issues')
      })
    }
  })
}
export function J98() {
  lesson(() => {
    let branch = 0,
      time = '09:00',
      note = t('Dekat jendela|By the window')
    const slots = [
      ['09:00', '10:00'],
      ['10:00', '11:00'],
    ]
    return () => {
      const branches = toggle(['Bandung', 'Solo'], branch, (i) => (branch = i))
      if (!branch) branches.children[1].classList.add('next')
      const choices = toggle(
        slots[branch],
        slots[branch].indexOf(time),
        (i) => (time = slots[branch][i]),
        stage,
        'hour',
      )
      if (!slots[branch].includes(time)) {
        label(
          time + t(' tidak tersedia. Pilih jam baru.| unavailable. Pick another time.'),
          stage,
          'hint reveal',
        )
        choices.firstChild.classList.add('next')
      } else {
        result(t('Jam terpilih · |Selected time · ') + time)
        branches.children[1 - branch].classList.add('next')
      }
      edit('note', 'Catatan|Note', note, (v) => (note = v))
    }
  })
}
export function J104() {
  lesson(() => {
    let title = t('Akses papan|Board access'),
      body = t('Papan tidak terbuka.|My board will not open.'),
      failed = false,
      sent = false,
      error = ''
    return () => {
      if (sent) {
        el('strong', stage).textContent = title
        label('', stage, 'note').textContent = body
        result('Tiket simulasi terkirim · #104|Sample ticket sent · #104')
        return
      }
      edit('title', 'Judul|Subject', title, (v) => (title = v))
      edit('message', 'Pesan|Message', body, (v) => (body = v), stage, 'textarea')
      if (error) invalid(error, 'Wajib diisi.|Required.')
      else if (failed)
        result('Koneksi terputus. Pesan masih ada.|Disconnected. Your message is still here.')
      primary('send', failed ? 'Coba lagi|Retry' : 'Kirim tiket|Send ticket', () => {
        error = !title.trim() ? 'title' : !body.trim() ? 'message' : ''
        if (error) focus(error)
        else if (failed) sent = true
        else {
          failed = true
          focus('message')
        }
      })
    }
  })
}
export function M88() {
  lesson(() => {
    const orders = new Map()
    let request = 1,
      waiting = false,
      receipt = '',
      checks = 0
    return () => {
      const ledger = group('note stacked')
      label('Catatan pesanan simulasi|Simulated order ledger', ledger)
      el('strong', ledger, 'big', orders.size + ' ' + t('pesanan|orders'))
      if (orders.size) label([...orders.values()].slice(-3).join(' · '), ledger)
      function send() {
        if (!orders.has(request)) orders.set(request, 'H-' + (400 + orders.size))
        if (!waiting && !receipt) {
          waiting = true
          checks = 0
        } else {
          receipt = orders.get(request)
          waiting = false
          checks++
        }
      }
      if (waiting)
        result('Bukti tidak sampai. Cek sebelum mengulang.|Receipt lost. Check before retrying.')
      if (receipt)
        result(
          t('Bukti terkonfirmasi · |Confirmed receipt · ') +
            receipt +
            t(' · Pemeriksaan | · Check ') +
            checks,
        )
      if (!receipt)
        primary(
          'submit',
          waiting ? 'Cek dan coba lagi|Check and retry' : 'Buat pesanan|Place order',
          send,
        )
      else {
        action('check', 'Periksa lagi|Recheck', send, controls)
        primary('new', 'Pesanan baru|New order', () => {
          request++
          receipt = ''
          send()
        })
      }
    }
  })
}
export function M90() {
  lesson(() => {
    let step = 0,
      photo = true,
      details = true
    const cancel = () => {
      step = 0
      photo = true
      details = true
    }
    return () => {
      if (!step) {
        const r = group('note spread')
        art(r, 2, false, true)
        el('strong', r, '', 'Nusa.png')
        result('Ekspor gagal · E42|Export failed · E42')
        primary('report', 'Laporkan masalah|Report issue', () => (step = 1))
      } else {
        steps(step, 3)
        label('E42 · PNG', stage, 'hint')
        if (step === 1) {
          const g = group('strip')
          const togglePhoto = action(
            'photo',
            'Lampiran|Attachment',
            () => (photo = !photo),
            g,
            photo ? 'next' : '',
          )
          togglePhoto.setAttribute('aria-pressed', String(photo))
          const toggleDetails = action('details', 'Rincian|Details', () => (details = !details), g)
          toggleDetails.setAttribute('aria-pressed', String(details))
          primary('preview', 'Pratinjau|Preview', () => (step = 2))
        }
        if (photo) art(stage, 2, false, true)
        if (details) label('1920 × 1080 · 2.4 MB')
        if (step === 2) {
          action('edit', 'Ubah|Edit', () => (step = 1), controls)
          primary('send', 'Kirim simulasi|Simulate report', () => (step = 3))
        }
        if (step < 3) {
          action('cancel', 'Batal|Cancel', cancel, controls)
          onEscape(cancel)
        } else result('Simulasi selesai. Tidak ada data terkirim.|Simulation complete. No data sent.')
      }
    }
  })
}
