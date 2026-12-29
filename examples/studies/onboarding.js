import {
  t,
  stage,
  controls,
  el,
  lesson,
  label,
  group,
  action,
  primary,
  edit,
  steps,
  art,
  sample,
  toggle,
  result,
  focus,
  onEscape,
  invalid,
} from './workbench.js'
export function M13() {
  lesson(() => {
    const chosen = new Set([0])
    let guided = true,
      comparing = false
    const names = ['Geser|Slide', 'Denyut|Pulse']
    return () => {
      if (guided) steps(chosen.size + (comparing ? 1 : 0), 3)
      const box = group('pair')
      names.forEach((name, i) => {
        const b = sample(
          'motion' + i,
          name,
          i,
          () => {
            comparing = false
            if (chosen.has(i)) chosen.delete(i)
            else chosen.add(i)
          },
          box,
          chosen.has(i),
          comparing,
        )
        if (!chosen.has(i)) b.dataset.suggestion = ''
      })
      if (guided) action('skip', 'Lewati|Skip', () => (guided = false), controls)
      if (comparing) {
        result(
          'Geser berpindah posisi. Denyut berubah ukuran.|Slide changes position. Pulse changes size.',
        )
        primary('stop', 'Kembali|Back', () => (comparing = false))
      } else {
        const compare = primary('compare', 'Bandingkan|Compare', () => (comparing = true))
        compare.disabled = chosen.size < 2
        if (compare.disabled) box.querySelector('[data-suggestion]').classList.add('next')
        if (guided)
          result(
            chosen.size < 2
              ? 'Pilih gerakan yang belum ditandai.|Select an unmarked motion.'
              : 'Sekarang tekan Bandingkan.|Now choose Compare.',
          )
      }
    }
  })
}
export function M14() {
  lesson(() => {
    let task = '',
      name = '',
      draft = '',
      picked = -1,
      choice = 0,
      error = false,
      open = true
    return () => {
      if (!open) {
        if (picked !== -1) art(stage, picked)
        label('', stage, 'note').textContent = name || t('Papan tanpa nama|Untitled board')
        primary('tasks', 'Lihat persiapan|View checklist', () => (open = true))
      } else if (task === 'name') {
        edit('title', 'Nama papan|Board name', draft, (v) => (draft = v))
        if (error) invalid('title', 'Isi nama papan.|Enter a board name.')
        primary('save', 'Simpan|Save', () => {
          if (!draft.trim()) {
            error = true
            focus('title')
            return
          }
          name = draft.trim()
          task = ''
          focus('reference')
        })
      } else if (task === 'art') {
        const g = group('pair')
        ;['Gunung|Mountain', 'Ombak|Wave'].forEach((n, i) => {
          sample('tile' + i, n, i + 2, () => (choice = i), g, choice === i)
        })
        primary('add', 'Tambahkan|Add', () => {
          picked = choice
          task = ''
          focus('reference')
        })
      } else {
        const n = Number(!!name) + Number(picked !== -1)
        steps(n, 2)
        for (const [k, l, done] of [
          ['name', 'Beri nama|Name the board', !!name],
          ['reference', 'Pilih referensi|Pick a reference', picked !== -1],
        ]) {
          const b = action(
            k,
            l,
            () => {
              task = k === 'name' ? k : 'art'
              draft = name || 'Nusa'
              error = false
              focus(k === 'name' ? 'title' : 'tile0')
            },
            stage,
            'choice' + (!done ? ' next' : ''),
          )
          el('span', b, 'badge', done ? 'Selesai|Done' : 'Mulai|Start')
        }
        result(n + ' / 2 ' + t('selesai|done'))
        action(
          'hide',
          'Lihat papan|View board',
          () => (open = false),
          controls,
          n === 2 ? 'primary' : '',
        )
      }
      if (task) {
        const cancel = () => (task = '')
        onEscape(cancel)
        action('cancel', 'Batal|Cancel', cancel, controls)
      }
    }
  })
}
export function M18() {
  lesson(() => {
    let goal = -1,
      query = '',
      saved = false
    return () => {
      if (goal < 0) {
        label('Apa yang ingin kamu lakukan?|What would you like to do?')
        const g = group('pair')
        ;['Cari nama efek|Identify motion', 'Susun referensi|Collect ideas'].forEach((n, i) => {
          sample(
            'goal' + i,
            n,
            i ? 2 : 3,
            () => {
              goal = i
              focus(i ? 'add' : 'query')
            },
            g,
          )
        })
        return
      }
      if (!goal) {
        const input = edit('query', 'Ciri gerakan|Motion clue', query, (v) => {
          query = v
          match()
        })
        const list = group('stacked')
        function match() {
          list.replaceChildren()
          for (const [type, tags] of [
            ['Slide', 'geser slide pindah move'],
            ['Pulse', 'denyut pulse ukuran size'],
          ])
            if (tags.includes(query.trim().toLowerCase())) label(type, list, 'hint')
          if (!list.children.length) label('Coba “geser” atau “denyut”.|Try “slide” or “pulse”.', list)
        }
        match()
        primary(
          'example',
          query ? 'Hapus pencarian|Clear search' : 'Coba kata contoh|Try a clue',
          () => {
            query = query ? '' : t('geser|slide')
            focus(input.id)
          },
        )
      } else {
        if (saved) art(stage, 2)
        label(
          saved
            ? 'Papan Nusa · 1 referensi|Nusa board · 1 reference'
            : 'Papan Nusa masih kosong.|Nusa board is empty.',
          stage,
          'note',
        )
        primary(
          'add',
          saved ? 'Keluarkan|Remove' : 'Tambahkan Gunung|Add Mountain',
          () => (saved = !saved),
        )
      }
      action('goals', 'Ganti tujuan|Switch goals', () => (goal = -1), controls)
    }
  })
}
export function M19() {
  lesson(() => {
    let role = 0,
      state = 0
    return () => {
      const roles = toggle(['Desainer|Designer', 'Peninjau|Reviewer'], role, (i) => (role = i))
      const r = group('note spread')
      art(r, 2, false, true)
      label(
        [
          'Draf sampul|Cover draft',
          'Siap ditinjau|Ready for review',
          'Perlu revisi|Revision requested',
          'Disetujui|Approved',
        ][state],
        r,
        '',
      )
      if (!role && (state === 0 || state === 2))
        primary(
          'submit',
          state ? 'Kirim revisi|Send revision' : 'Kirim draf|Submit draft',
          () => (state = 1),
        )
      else if (role && state === 1) {
        primary('approve', 'Setujui|Approve', () => (state = 3))
        action('change', 'Minta revisi|Request changes', () => (state = 2), controls)
      } else {
        roles.children[1 - role].classList.add('next')
        result(
          state === 3
            ? 'Sampul siap terbit.|Cover ready to publish.'
            : role
              ? 'Tunggu pengiriman dari desainer.|Waiting for the designer.'
              : 'Buka peran peninjau untuk memutuskan.|Switch to reviewer to decide.',
        )
      }
    }
  })
}
export function M15() {
  lesson(() => {
    let mine = false,
      pick = 0
    const copied = new Set(),
      names = ['Lanskap|Landscape', 'Kurva|Curves']
    return () => {
      toggle(['Contoh|Sample', 'Papan saya|My board'], +mine, (i) => {
        mine = !!i
        if (mine && !copied.has(pick)) pick = [...copied][0] ?? 0
      })
      if (mine && !copied.size) label('Belum ada salinan.|No copies yet.', stage, 'note')
      else {
        const g = group('pair')
        names.forEach((n, i) => {
          if (!mine || copied.has(i)) sample('ref' + i, n, i + 2, () => (pick = i), g, i === pick)
        })
        label(
          pick
            ? 'Catatan · Ritme bergelombang|Note · A rolling rhythm'
            : 'Catatan · Tiga lapisan bukit|Note · Three layers of hills',
        )
      }
      if (mine) {
        if (copied.size)
          action(
            'remove',
            'Hapus salinan|Remove copy',
            () => {
              copied.delete(pick)
              pick = [...copied][0] ?? 0
            },
            controls,
          )
        primary('source', 'Lihat sumber|See original', () => (mine = false))
      } else
        primary(
          'copy',
          copied.has(pick) ? 'Lihat salinan|View copy' : 'Salin bagian ini|Copy this section',
          () => {
            copied.add(pick)
            mine = true
          },
        )
    }
  })
}
export function M16() {
  lesson(() => {
    const original = ['Rinjani', 'Bromo', 'Semeru']
    let practice = null
    return () => {
      label(
        practice
          ? 'Latihan · Perubahan sementara|Practice · Temporary changes'
          : 'Koleksi asli · 3 tempat|Original collection · 3 places',
        stage,
        'hint',
      )
      ;(practice || original).forEach((name, i) => {
        const r = group('spread')
        label(i + 1 + '   ' + name, r, '')
        if (practice) {
          if (i)
            action(
              'up' + i,
              'Naik|Up',
              () => {
                ;[practice[i - 1], practice[i]] = [practice[i], practice[i - 1]]
              },
              r,
              'mini' + (i === 1 && name === 'Bromo' ? ' next' : ''),
            )
          action(
            'drop' + i,
            'Hapus|Delete',
            () => practice.splice(i, 1),
            r,
            'mini' + (!i && practice.length === 3 && name === 'Bromo' ? ' next' : ''),
          )
        }
      })
      if (practice) {
        if (!practice.length) label('Koleksi latihan kosong.|Practice collection is empty.')
        const leave = () => (practice = null)
        primary('leave', 'Keluar dari latihan|Exit practice', leave)
        onEscape(leave)
      } else primary('try', 'Masuk latihan|Practice', () => (practice = original.slice()))
    }
  })
}
export function M20() {
  lesson(() => {
    let cuts = 0,
      tip = false,
      snap = false
    return () => {
      const strip = group('clip')
      for (let i = 0; i <= cuts; i++) {
        const part = group(i === cuts && snap ? 'trim' : '', strip)
        art(part, (i % 2) + 2)
      }
      label(
        snap
          ? 'Titik potong tepat di detik ke-8.|Cut aligned at 8 seconds.'
          : cuts + 1 + ' ' + t('klip · 10 detik|clips · 10 seconds'),
      )
      if (cuts < 2)
        primary('cut', cuts ? 'Potong lagi|Cut again' : 'Potong klip|Cut clip', () => {
          cuts++
          tip = cuts === 2
        })
      else if (tip) {
        label(
          'Sejajarkan potongan terakhir ke penanda 8 detik.|Snap the final cut to the 8-second marker.',
          stage,
          'hint reveal',
        )
        primary('align', 'Sejajarkan|Snap', () => {
          snap = true
          tip = false
        })
        const skip = () => (tip = false)
        action('skip', 'Lewati|Skip', skip, controls)
        onEscape(skip)
      } else {
        primary('help', 'Bantuan|Help', () => (tip = true))
        if (snap) action('undo', 'Urungkan|Undo', () => (snap = false), controls)
      }
    }
  })
}
export function M27() {
  lesson(() => {
    let page = 0
    const answers = [-1, -1],
      names = ['Geser|Slide', 'Denyut|Pulse', 'Lanskap|Landscape', 'Kurva|Curves']
    return () => {
      steps(page, 2)
      if (page < 2) {
        label(
          page
            ? 'Pilih bentuk yang disukai.|Pick a shape.'
            : 'Pilih gerakan yang disukai.|Pick a movement.',
        )
        const g = group('pair')
        for (const i of [page * 2, page * 2 + 1]) {
          const b = sample(
            'pick' + i,
            names[i],
            i,
            () => {
              answers[page] = i
              page++
            },
            g,
            answers[page] === i,
            true,
          )
          if (i === page * 2) b.classList.add('next')
        }
        action(
          'skip',
          'Lewati|Skip',
          () => {
            answers[page++] = -1
          },
          controls,
        )
      } else {
        const sorted = [...new Set([...answers, 0, 1, 2, 3])].filter((i) => i !== -1)
        for (const i of sorted) {
          const name = t(names[i])
          label(
            name + (answers.includes(i) ? t(' · pilihanmu| · your pick') : ''),
            stage,
            answers.includes(i) ? 'hint' : 'muted',
          )
        }
        primary('revise', 'Ubah jawaban|Change answers', () => (page = 0))
      }
    }
  })
}
