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
  invalid,
  steps,
} from './workbench.js'
export function M47() {
  lesson(() => {
    let account = 0,
      rejected = false,
      joined = false,
      error = false
    return () => {
      label('Studio Nusa · Peninjau|Studio Nusa · Reviewer', stage, 'hint')
      label('Untuk Rani · Tim desain|For Rani · Design team')
      if (joined || rejected) {
        result(
          joined
            ? 'Rani bergabung sebagai peninjau.|Rani joined as reviewer.'
            : 'Undangan ditolak.|Invitation declined.',
        )
        return
      }
      const bar = toggle(['Dara', 'Rani'], account, (i) => {
        account = i
        error = false
      })
      if (error) {
        result('Profil tidak cocok. Beralih ke Rani.|Wrong profile. Switch to Rani.')
        bar.children[1].classList.add('next')
      }
      action('reject', 'Tolak|Decline', () => (rejected = true), controls)
      primary('accept', 'Terima|Accept', () => {
        if (account) joined = true
        else error = true
      })
    }
  })
}
export function M48() {
  lesson(() => {
    let access = 0,
      reason = t('Ulas tata letak|Review the layout'),
      pending = false,
      error = false,
      cancelled = false
    const levels = ['Baca|Read', 'Sunting|Edit']
    return () => {
      label('Brief · Studio Nusa', stage, 'hint')
      if (pending) {
        label(t('Menunggu persetujuan · |Pending approval · ') + t(levels[access]))
        label('', stage, 'note').textContent = reason
        primary('cancel', 'Batalkan permintaan|Cancel request', () => {
          pending = false
          cancelled = true
        })
        return
      }
      toggle(levels, access, (i) => (access = i))
      edit('reason', 'Alasan|Reason', reason, (v) => (reason = v))
      if (error) invalid('reason', 'Masukkan alasan.|Provide a reason.')
      if (cancelled) result('Dibatalkan. Dokumen tetap terkunci.|Cancelled. Document still locked.')
      primary('ask', 'Minta akses|Request access', () => {
        error = !reason.trim()
        cancelled = false
        if (error) focus('reason')
        else pending = true
      })
    }
  })
}
export function M59() {
  lesson(() => {
    const sections = ['Ilustrasi|Illustration', 'Warna|Colors']
    let part = 0,
      note = t('Sertakan dua referensi.|Include two references.'),
      delegated = false,
      receiver = false,
      error = false
    return () => {
      if (!delegated) {
        toggle(sections, part, (i) => (part = i))
        edit('note', 'Catatan untuk Rani|Note for Rani', note, (v) => (note = v))
        if (error) invalid('note', 'Tambahkan konteks tugas.|Add context for this task.')
        primary('send', 'Serahkan ke Rani|Delegate to Rani', () => {
          error = !note.trim()
          if (error) focus('note')
          else delegated = true
        })
      } else {
        label(
          receiver ? 'Tugas Rani|Rani’s assignment' : 'Pembagian pekerjaan|Section owners',
          stage,
          'hint',
        )
        if (receiver) {
          el('strong', stage, '', sections[part])
          label('', stage, 'note').textContent = note
        } else {
          sections.forEach((name, i) => {
            label(t(name) + ' · ' + (part === i ? 'Rani' : t('Saya|Me')), stage, 'note')
          })
          action('undo', 'Tarik kembali|Recall', () => (delegated = false), controls)
        }
        primary(
          'who',
          receiver ? 'Lihat pengirim|View sender' : 'Lihat penerima|View recipient',
          () => (receiver = !receiver),
        )
      }
    }
  })
}
export function M61() {
  lesson(() => {
    let design = false,
      legal = 0,
      version = 1
    return () => {
      const count = Number(design) + Number(legal === 1)
      steps(count, 2)
      const a = group('note spread')
      el('strong', a, '', 'Desain|Design')
      if (design) label('Disetujui|Approved', a, 'badge')
      else primary('design', 'Setujui desain|Approve design', () => (design = true), a)
      const b = group('note spread')
      el('strong', b, '', 'Legal · v' + version)
      if (legal === 1) label('Disetujui|Approved', b, 'badge')
      else if (legal === 2)
        primary(
          'revise',
          'Kirim revisi|Submit revision',
          () => {
            legal = 0
            version++
          },
          b,
        )
      else {
        action('legal', 'Setujui|Approve', () => (legal = 1), b, design && version > 1 ? 'primary' : '')
        action(
          'request',
          'Minta revisi|Request revision',
          () => (legal = 2),
          b,
          design && version === 1 ? 'next' : '',
        )
      }
      result(
        count === 2
          ? 'Siap terbit · 2/2|Ready to publish · 2/2'
          : legal === 2
            ? 'Legal meminta revisi lisensi.|Legal requested a license revision.'
            : t('Disetujui · |Approved · ') + count + '/2',
      )
    }
  })
}
export function M108() {
  lesson(() => {
    let now = 0,
      duration = 1,
      view = -1
    const links = []
    const issue = () => {
      links.push(now + duration)
      view = -1
    }
    return () => {
      const title = group('spread')
      el('strong', title, '', 'T + ' + now + t(' jam| h'))
      label('Jam simulasi|Simulated clock', title)
      if (!links.length) {
        toggle(['1 jam|1 h', '4 jam|4 h'], duration === 1 ? 0 : 1, (i) => (duration = i ? 4 : 1))
        primary('create', 'Buat tautan|Create link', issue)
      } else {
        const active = links.at(-1) > now
        links.forEach((expiry, i) => {
          const b = action(
            'link' + i,
            'Nusa / ' + (i + 1),
            () => (view = i),
            stage,
            'choice' + (!active && view < 0 && i === links.length - 1 ? ' next' : ''),
          )
          el(
            'span',
            b,
            'badge',
            expiry > now ? t('Sisa |Left ') + (expiry - now) + ' h' : 'Kedaluwarsa|Expired',
          )
        })
        if (active)
          primary('advance', 'Majukan 1 jam|Advance 1 h', () => {
            now++
            view = -1
          })
        else primary('replace', 'Buat pengganti|Replace link', issue)
        if (view >= 0)
          result(
            t('Penerima · |Recipient · ') +
              (view + 1) +
              ' · ' +
              t(links[view] > now ? 'Terbuka|Open' : 'Akses berakhir|Access expired'),
          )
        else label('Pilih tautan untuk menguji akses.|Choose a link to check access.')
      }
    }
  })
}
