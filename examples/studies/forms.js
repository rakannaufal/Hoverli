import {
  stage,
  controls,
  t,
  lesson,
  label,
  group,
  action,
  primary,
  edit,
  sample,
  toggle,
  result,
  focus,
  onEscape,
  invalid,
  steps,
  art,
} from './workbench.js'
export function I38() {
  lesson(() => {
    let day = 0,
      title = '',
      time = '',
      error = false
    const appointments = new Map()
    const close = () => {
      focus('day' + day)
      day = 0
      error = false
    }
    return () => {
      const days = group('strip')
      for (const d of [10, 11, 12, 13, 14]) {
        const b = action(
          'day' + d,
          String(d),
          () => {
            if (day === d) {
              close()
              return
            }
            day = d
            error = false
            ;[title, time] = appointments.get(d) || [t('Ulas desain|Design review'), '10:30']
            focus('event')
          },
          days,
          'mini' + (!day && d === 12 ? ' next' : ''),
        )
        b.setAttribute('aria-expanded', String(day === d))
        b.setAttribute(
          'aria-label',
          t('Tanggal |June ') + d + (appointments.has(d) ? ' · ' + appointments.get(d)[0] : ''),
        )
        if (appointments.has(d)) b.classList.add('mark')
      }
      if (!day) {
        if (!appointments.size)
          label('Pilih tanggal untuk menambah acara.|Choose a date to add an event.', stage, 'note')
        for (const [d, [name, hour]] of appointments)
          label('', stage, 'hint').textContent = d + ' · ' + hour + '   ' + name
        return
      }
      const pop = group('float note stacked')
      pop.style.setProperty('--pin', (day - 10) * 20 + 9 + '%')
      const fields = group('pair', pop)
      edit('event', 'Acara|Event', title, (v) => (title = v), fields)
      edit('time', 'Jam|Time', time, (v) => (time = v), fields, 'time')
      if (error) invalid(error, 'Wajib diisi.|Required.')
      const row = group('strip', pop)
      action('cancel', 'Batal|Cancel', close, row)
      onEscape(close)
      primary(
        'save',
        'Simpan|Save',
        () => {
          error = !title.trim() ? 'event' : !time ? 'time' : ''
          if (error) {
            focus(error)
            return
          }
          appointments.set(day, [title.trim(), time])
          close()
        },
        row,
      )
    }
  })
}
export function J97() {
  lesson(() => {
    let business = false,
      review = false,
      company = 'Studio Nusa',
      number = 'HO-42',
      error = ''
    return () => {
      if (review) {
        label(business ? 'Perusahaan|Business' : 'Pribadi|Personal', stage, 'hint')
        if (business) label('', stage, 'note').textContent = company + ' · ' + number
        else label('Nama pelanggan · Dara|Customer · Dara', stage, 'note')
        primary('back', 'Sunting data|Edit details', () => (review = false))
        return
      }
      const bar = toggle(['Pribadi|Personal', 'Perusahaan|Business'], +business, (i) => {
        business = !!i
        error = ''
      })
      if (business) {
        const inputs = group('pair reveal')
        edit('company', 'Nama usaha|Company', company, (v) => (company = v), inputs)
        edit('reg', 'Nomor usaha|Business ID', number, (v) => (number = v), inputs)
        if (error) invalid(error, 'Wajib diisi.|Required.')
      } else {
        label('Pelanggan · Dara|Customer · Dara', stage, 'note')
        bar.children[1].classList.add('next')
      }
      primary('review', 'Periksa faktur|Review invoice', () => {
        error = business && (!company.trim() ? 'company' : !number.trim() ? 'reg' : '')
        if (error) focus(error)
        else review = true
      })
    }
  })
}
export function M53() {
  lesson(() => {
    let current = -1,
      draft = '',
      error = false,
      sent = false
    const values = ['', ''],
      sections = ['Nama proyek|Project name', 'Anggaran (Rp)|Budget (IDR)']
    return () => {
      if (sent) {
        label('', stage, 'note').textContent = values[0] + ' · Rp ' + values[1]
        result('Proposal simulasi terkirim.|Sample proposal submitted.')
        return
      }
      if (current < 0) {
        steps(values.filter(Boolean).length, 2)
        for (const i of [0, 1]) {
          const b = action(
            'section' + i,
            sections[i],
            () => {
              current = i
              draft = values[i] || (i ? '450000' : 'Nusa')
              error = false
              focus('part')
            },
            stage,
            'choice' + (i === (values[1] ? 0 : 1) && !values[i] ? ' next' : ''),
          )
          label('', b, 'badge').textContent = values[i] || t('Belum diisi|Incomplete')
        }
        primary('send', 'Kirim proposal|Submit proposal', () => (sent = true)).disabled =
          !values.every(Boolean)
        return
      }
      edit('part', sections[current], draft, (v) => (draft = v), stage, current ? 'number' : 'text')
      if (error)
        invalid(
          'part',
          current
            ? 'Isi anggaran positif.|Enter a positive amount.'
            : 'Beri nama proyek.|Name the project.',
        )
      const cancel = () => {
        focus('section' + current)
        current = -1
      }
      action('cancel', 'Batal|Cancel', cancel, controls)
      onEscape(cancel)
      primary('save', 'Simpan bagian|Save section', () => {
        if (!draft.trim() || (current && !(Number.isSafeInteger(+draft) && +draft > 0))) {
          error = true
          focus('part')
          return
        }
        values[current] = draft.trim()
        cancel()
      })
    }
  })
}
export function J971() {
  lesson(() => {
    const events = ['Lokakarya|Workshop', 'Pameran|Exhibition'],
      days = [
        ['6 Jun', '7 Jun'],
        ['7 Jun', '8 Jun'],
      ]
    let event = -1,
      day = '',
      count = 0,
      editAt = 0
    return () => {
      const reply = (index, copy) =>
        action(
          'answer' + index,
          copy,
          () => (editAt = index),
          stage,
          'reply' + (index === 0 && day && count && editAt === 3 ? ' next' : ''),
        )
      label('Pilih acara.|Choose an event.', stage, 'bubble')
      if (editAt === 0) {
        toggle(
          events,
          event,
          (i) => {
            event = i
            if (!days[i].includes(day)) day = ''
            editAt = !day ? 1 : !count ? 2 : 3
          },
          stage,
          'event',
        ).children[event === 0 ? 1 : 0].classList.add('next')
        return
      }
      reply(0, events[event])
      label(
        day || !count ? 'Kapan?|When?' : 'Tanggal berubah. Pilih lagi.|Dates changed. Choose again.',
        stage,
        'bubble',
      )
      if (editAt === 1 || !day) {
        toggle(
          days[event],
          days[event].indexOf(day),
          (i) => {
            day = days[event][i]
            editAt = count ? 3 : 2
          },
          stage,
          'day',
        )
        if (!day) stage.lastChild.firstChild.classList.add('next')
      } else reply(1, day)
      if (day || count) {
        if (editAt === 2 || !count) {
          label('Berapa orang?|How many people?', stage, 'bubble')
          toggle(
            ['1', '2', '3'],
            count - 1,
            (i) => {
              count = i + 1
              editAt = 3
            },
            stage,
            'people',
          ).children[1].classList.add('next')
        } else reply(2, count + t(' orang| guests'))
      }
      if (editAt === 3 && day)
        result('Pilihan lengkap. Ketuk jawaban untuk mengubahnya.|All set. Tap an answer to edit.')
    }
  })
}
export function M55() {
  lesson(() => {
    const drafts = new Map()
    let name = 'Nusa',
      description = '',
      active = '',
      error = '',
      finished = false,
      pending = ''
    return () => {
      if (finished) {
        label('', stage, 'hint').textContent = name + ' · ' + description
        primary('new', 'Permohonan baru|New request', clear)
        return
      }
      function load(key) {
        active = key
        name = key
        description = drafts.get(key)
        pending = ''
        error = ''
        focus(description ? 'name' : 'detail')
      }
      if (pending) {
        label('Ada perubahan yang belum disimpan.|There are unsaved changes.', stage, 'hint')
        primary('stay', 'Kembali ke isian|Keep editing', () => (pending = ''))
        action('discard', 'Buang dan buka draf|Discard and open draft', () => load(pending), controls)
        return
      }
      edit('name', 'Nama draf|Draft name', name, (v) => (name = v))
      edit('detail', 'Kebutuhan|Request', description, (v) => (description = v))
      if (error)
        invalid(
          error,
          error === 'detail'
            ? 'Jelaskan kebutuhan.|Describe the request.'
            : 'Gunakan nama unik.|Choose a unique name.',
        )
      function clear() {
        active = ''
        name = ''
        description = ''
        finished = false
        error = ''
        focus('name')
      }
      function store(done) {
        const key = name.trim()
        error =
          !key || (active !== key && drafts.has(key))
            ? 'name'
            : done && !description.trim()
              ? 'detail'
              : ''
        if (error) {
          focus(error)
          return
        }
        if (active) drafts.delete(active)
        if (done) {
          finished = true
          return
        }
        drafts.set(key, description)
        clear()
      }
      primary('save', 'Simpan draf|Save draft', () => store(false))
      action('submit', 'Kirim|Submit', () => store(true), controls)
      if (drafts.size) {
        const g = group('strip')
        label('Lanjutkan|Resume', g)
        Array.from(drafts.keys()).forEach((key, i) => {
          const b = action(
            'draft' + i,
            '',
            () => {
              if (name !== active || description !== (drafts.get(active) ?? '')) pending = key
              else load(key)
            },
            g,
            !active ? 'next' : '',
          )
          b.textContent = key
          b.disabled = key === active
        })
      }
      result('Draf tersedia selama demo ini.|Drafts last for this demo only.')
    }
  })
}
export function M70() {
  lesson(() => {
    let device = 0,
      name = 'Nusa',
      photo = -1,
      error = false
    return () => {
      steps(device, 2)
      if (device === 0) {
        edit('project', 'Laptop · Nama proyek|Laptop · Project', name, (v) => (name = v))
        if (error) invalid('project', 'Beri nama proyek.|Name the project.')
        primary('phone', 'Lanjutkan di ponsel|Continue on phone', () => {
          error = !name.trim()
          if (!error) device = 1
          else focus('project')
        })
      } else if (device === 1) {
        label('Ponsel simulasi · Pilih foto|Sample phone · Choose a picture', stage, 'hint')
        const g = group('pair')
        ;['Bukit|Hills', 'Grafik|Graph'].forEach((n, i) => {
          sample(
            'photo' + i,
            n,
            i + 2,
            () => {
              photo = i
              device = 2
            },
            g,
          ).classList.add('next')
        })
        action('cancel', 'Kembali ke laptop|Back to laptop', () => (device = 0), controls)
      } else {
        art(stage, photo + 2)
        label('', stage, 'note').textContent = 'Laptop · ' + name
        result('Foto diterima dari ponsel.|Picture received from phone.')
        primary('replace', 'Ganti foto|Replace picture', () => (device = 1))
      }
    }
  })
}
export function M63() {
  lesson(() => {
    let mode = 0,
      name = 'Nusa',
      date = '',
      error = '',
      saved = false
    return () => {
      if (mode === 1) {
        const g = group('pair')
        edit('name', 'Brief', name, (v) => (name = v), g)
        edit('date', 'Tanggal baru|New date', date, (v) => (date = v), g, 'date')
        label('Draf · Perlu persetujuan baru|Draft · Needs fresh approval')
        if (error) invalid(error, 'Wajib diisi.|Required.')
        if (!date)
          action('example', 'Pilih 15 Jun|Use June 15', () => (date = '2027-06-15'), controls, 'next')
        action('cancel', 'Batal|Cancel', () => (mode = 0), controls)
        primary('save', 'Simpan|Save', () => {
          error = !name.trim() ? 'name' : !date ? 'date' : ''
          if (error) focus(error)
          else {
            mode = 2
            saved = true
          }
        })
        return
      }
      label(mode ? 'Salinan · Draf|Copy · Draft' : 'Asli · Disetujui|Original · Approved', stage, 'hint')
      label('', stage, 'note').textContent = mode ? name + ' · ' + date : 'Nusa · 2027-05-01'
      if (!saved)
        primary('copy', 'Gandakan|Duplicate', () => {
          mode = 1
          name = 'Nusa'
          date = ''
          error = ''
        })
      else
        primary(
          'other',
          mode ? 'Lihat asli|See original' : 'Lihat salinan|See copy',
          () => (mode = mode ? 0 : 2),
        )
    }
  })
}
export function J99() {
  lesson(() => {
    let city = 'Solo',
      street = '',
      conflict = false,
      imported = false
    return () => {
      const fields = group('pair')
      edit('city', 'Kota|City', city, (v) => (city = v), fields).readOnly = conflict
      edit('street', 'Jalan|Street', street, (v) => (street = v), fields).readOnly = conflict
      if (conflict) {
        label('Profil · Bandung, Jl. Melati|Profile · Bandung, Jl. Melati', stage, 'hint')
        action('keep', 'Pertahankan isian|Keep typed values', () => (conflict = false), controls)
        primary('replace', 'Gunakan profil|Use profile', () => {
          city = 'Bandung'
          street = 'Jl. Melati'
          conflict = false
        })
      } else {
        primary('fill', 'Isi dari profil|Fill from profile', () => {
          if (!city.trim()) city = 'Bandung'
          if (!street.trim()) street = 'Jl. Melati'
          conflict = city !== 'Bandung' || street !== 'Jl. Melati'
          imported = true
        })
        action(
          'clear',
          'Kosongkan|Clear',
          () => {
            city = ''
            street = ''
            imported = false
          },
          controls,
        )
        if (imported) result('Isian dapat disunting sendiri.|Fields remain editable.')
      }
    }
  })
}
