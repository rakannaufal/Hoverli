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
  art,
  toggle,
  result,
  focus,
  onEscape,
  redraw,
} from './workbench.js'
export function I34() {
  lesson(() => {
    let full = false,
      tip = false,
      sharing = false,
      seen = false
    function dismiss() {
      tip = false
      seen = true
      focus('share')
    }
    return () => {
      const r = group('spread note')
      if (full) art(r, 2, false, true)
      label(full ? 'Nusa · 1' : 'Nusa · 0', r, '')
      const b = action(
        'share',
        'Bagikan|Share',
        () => {
          dismiss()
          sharing = true
          focus('close')
        },
        r,
        full && !sharing ? 'primary' : '',
      )
      b.disabled = !full || sharing
      if (!full)
        primary('add', 'Tambah referensi|Add a reference', () => {
          full = true
          tip = !seen
          focus('share')
        })
      if (tip) {
        const help = group('hint float spread')
        help.id = 'tip'
        b.setAttribute('aria-describedby', 'tip')
        label('Bagikan papan ini dengan tim.|Share this board with your team.', help, '')
        action('dismiss', 'Tutup|Dismiss', dismiss, help)
        onEscape(dismiss)
      } else if (sharing) {
        label('Pratinjau tim · Hanya baca|Team preview · Read only', stage, 'hint')
        const back = () => {
          sharing = false
          focus('share')
        }
        primary('close', 'Kembali|Back', back)
        onEscape(back)
      } else if (full) {
        action(
          'help',
          'Bantuan|Help',
          () => {
            tip = true
            focus('share')
          },
          controls,
        )
        action('empty', 'Kosongkan|Clear', () => (full = false), controls)
      }
    }
  })
}
export function M22() {
  lesson(() => {
    let files = ['Bali', 'Alor', 'Toba', 'Banda', 'Meru'],
      manual = false,
      batch = false,
      selected = []
    return () => {
      label(t('Diarsipkan|Archived') + ' · ' + (5 - files.length) + ' / 5')
      if (!files.length) {
        result('Semua berkas diarsipkan.|All files archived.')
        return
      }
      if (files.length === 3 && !manual && !batch) {
        label(
          'Masih ada tiga. Pilih beberapa sekaligus?|Three left. Select several at once?',
          stage,
          'hint reveal',
        )
        primary('many', 'Pilih sekaligus|Select several', () => {
          batch = true
          selected = files.slice()
        })
        action('later', 'Satu per satu|Individually', () => (manual = true), controls)
      }
      const list = group('strip')
      files.forEach((f) => {
        const b = action(
          f,
          f,
          () => {
            if (batch)
              selected = selected.includes(f) ? selected.filter((x) => x !== f) : [...selected, f]
            else files = files.filter((x) => x !== f)
          },
          list,
        )
        if (batch) b.setAttribute('aria-pressed', String(selected.includes(f)))
      })
      if (batch) {
        primary('move', t('Arsipkan|Archive') + ' (' + selected.length + ')', () => {
          files = files.filter((x) => !selected.includes(x))
          batch = false
          manual = true
        }).disabled = !selected.length
        action('cancel', 'Batal|Cancel', () => (batch = false), controls)
      } else result('Pilih berkas untuk mengarsipkan.|Choose a file to archive it.')
    }
  })
}
export function H77() {
  lesson(() => {
    const names = ['Rata kiri|Align left', 'Rata tengah|Center', 'Rata kanan|Align right']
    let align = 1,
      open = false,
      query = ''
    const close = () => {
      open = false
      focus('help')
    }
    return () => {
      const paper = group('note stacked')
      paper.style.alignItems = ['flex-start', 'center', 'flex-end'][align]
      for (const width of [70, 94, 58]) el('i', paper, 'paper-line').style.width = width + '%'
      const choose = (i) => {
        align = i
        focus('practice')
      }
      if (open) {
        const input = edit('query', 'Cari pintasan|Find shortcut', query, (v) => {
          query = v
          filter()
        })
        const keys = group('strip')
        names.forEach((n, i) => {
          action('key' + i, i + 1 + ' · ' + t(n), () => choose(i), keys, 'mini')
        })
        const empty = label('Tidak ada pintasan yang cocok.|No matching shortcut.')
        function filter() {
          const matches = names.map((n) => t(n).toLowerCase().includes(query.trim().toLowerCase()))
          Array.from(keys.children).forEach((key, i) => {
            key.hidden = !matches[i]
            key.classList.toggle('next', i === matches.findIndex((v, j) => v && j !== align))
          })
          empty.hidden = matches.some(Boolean)
          keys.hidden = !empty.hidden
        }
        filter()
        input.onkeydown = (e) => {
          if (e.key === 'Enter') keys.querySelector('button:not([hidden])')?.click()
        }
        const practice = action(
          'practice',
          'Latihan · 1, 2, 3|Practice · 1, 2, 3',
          () => choose((align + 1) % 3),
          controls,
        )
        practice.onkeydown = (e) => {
          if (/^[123]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
            choose(+e.key - 1)
            redraw()
          }
        }
        action('close', 'Tutup|Close', close, controls)
        onEscape(close)
      } else
        primary('help', 'Daftar pintasan|Show shortcuts', () => {
          open = true
          focus('query')
        })
      result(names[align])
    }
  })
}
export function M69() {
  lesson(() => {
    let size = 1,
      done = false,
      end = ''
    return () => {
      const thumb = group('note spread')
      art(thumb, 2, false, true)
      el('strong', thumb, '', size ? '2.4 MB' : '640 KB')
      label('Batas lampiran 1 MB|Attachment limit 1 MB', thumb)
      if (!done) {
        toggle(['640 KB', '2.4 MB'], size, (i) => (size = i))
        primary('export', 'Ekspor|Export', () => (done = true))
      } else if (end) result(end)
      else {
        label(
          size
            ? 'Terlalu besar untuk dilampirkan.|Too large to attach.'
            : 'Siap menjadi lampiran.|Ready to attach.',
          stage,
          'hint',
        )
        primary('suggest', size ? 'Kompres|Compress' : 'Bagikan|Share', () => {
          if (size) size = 0
          else end = 'Terkirim ke tim contoh.|Shared with the sample team.'
        })
        action('finish', 'Selesai|Finish', () => (end = 'Ekspor selesai.|Export complete.'), controls)
      }
      if (done)
        action(
          'again',
          'Ukuran lain|Other size',
          () => {
            size = 1 - size
            end = ''
            done = false
          },
          controls,
        )
    }
  })
}
export function M972() {
  lesson(() => {
    let selected = -1,
      trying = false,
      on = false
    const read = new Set(),
      titles = ['Bandingkan gerak|Compare motion', 'Pangkas gambar|Crop an image']
    return () => {
      if (selected < 0) {
        label(t('Belum dibaca|Unread') + ' · ' + (2 - read.size))
        titles.forEach((name, i) => {
          const b = action(
            'release' + i,
            'v1.' + (3 - i) + '  ' + t(name),
            () => {
              selected = i
              read.add(i)
            },
            stage,
            'choice' + (!read.has(i) ? ' next' : ''),
          )
          el('span', b, 'badge', read.has(i) ? 'Dibaca|Read' : 'Baru|New')
        })
        if (read.size < 2)
          action(
            'mark',
            'Tandai semua dibaca|Mark all read',
            () => {
              read.add(0)
              read.add(1)
            },
            controls,
          )
        return
      }
      el('strong', stage, '', titles[selected])
      if (trying) {
        if (selected === 0) {
          const g = group('pair')
          art(g, 0, on)
          art(g, 1, on)
        } else art(stage, 2).style.clipPath = on ? 'inset(0 24% round 12px)' : 'none'
        action(
          'run',
          on ? 'Ulangi|Reset' : selected ? 'Pangkas|Crop' : 'Putar|Play',
          () => (on = !on),
          controls,
          on ? '' : 'next',
        )
      } else
        label(
          selected
            ? 'Fokuskan foto pada bagian tengah.|Focus a photo on the center.'
            : 'Putar dua gerakan berdampingan.|Play two movements side by side.',
          stage,
          'hint',
        )
      const goBack = () => {
        if (trying) {
          trying = false
          focus('try')
        } else {
          focus('release' + selected)
          selected = -1
        }
      }
      if (!trying)
        primary('try', 'Coba sekarang|Try now', () => {
          trying = true
          on = false
        })
      action(
        'back',
        trying ? 'Catatan rilis|Release notes' : 'Semua versi|All versions',
        goBack,
        controls,
        trying ? 'primary' : '',
      )
      onEscape(goBack)
    }
  })
}
export function M973() {
  lesson(() => {
    let canvas = false,
      moved = false
    return () => {
      const flip = action(
        'preview',
        'Pratinjau kanvas|Canvas preview',
        () => (canvas = !canvas),
        stage,
        'choice',
      )
      flip.setAttribute('role', 'switch')
      flip.setAttribute('aria-checked', String(canvas))
      el('span', flip, 'badge', canvas ? 'Aktif|On' : 'Nonaktif|Off')
      const board = group(canvas ? 'pair' : 'stacked')
      for (const i of [0, 1]) {
        const area = group('note stacked', board)
        label(i ? 'Selesai|Done' : 'Ide|Ideas', area)
        if (i === +moved) {
          el('strong', area, '', 'Nusa')
          if (canvas)
            action(
              'move',
              moved ? 'Kembalikan|Move back' : 'Pindahkan|Move note',
              () => (moved = !moved),
              area,
              moved ? '' : 'next',
            )
        } else label('Kosong|Empty', area)
      }
      result(
        canvas
          ? 'Pindahkan catatan, lalu matikan pratinjau.|Move a note and switch preview off.'
          : 'Daftar · 1 catatan|List · 1 note',
      )
    }
  })
}
export function C971() {
  lesson(() => {
    let menu = false,
      editor = false,
      used = false,
      cancelled = false
    return () => {
      const card = group('note spread')
      const photo = art(card, 2, false, true)
      if (used) photo.style.clipPath = 'inset(0 22% round 8px)'
      el('b', card, '', used ? 'Nusa · 1:1' : 'Nusa · 16:9')
      if (!editor) {
        const open = action('menu', 'Alat foto|Photo tools', () => (menu = !menu), card)
        open.setAttribute('aria-expanded', String(menu))
        if (!used) el('span', open, 'badge', 'Baru|New')
        if (menu) {
          const crop = action(
            'crop',
            'Potong persegi|Square crop',
            () => {
              editor = true
              menu = false
            },
            stage,
            'choice next',
          )
          if (!used) el('span', crop, 'badge', 'Baru|New')
          onEscape(() => (menu = false))
        }
        if (used) result('Alat sudah dipakai. Penanda dihapus.|Tool used. Badge cleared.')
        else if (cancelled) result('Dibatalkan. Tanda Baru masih ada.|Cancelled. The New badge remains.')
      } else {
        art(stage, 2).style.clipPath = 'inset(0 31% round 10px)'
        primary('apply', 'Terapkan|Apply', () => {
          used = true
          editor = false
          focus('menu')
        })
        const cancel = () => {
          editor = false
          cancelled = true
          focus('menu')
        }
        action('cancel', 'Batal|Cancel', cancel, controls)
        onEscape(cancel)
      }
    }
  })
}
export function I970() {
  lesson(() => {
    let exported = false,
      help = false,
      query = '',
      guide = -1,
      step = 0,
      cropped = false
    const names = ['Potong gambar|Crop image', 'Ekspor|Export']
    const instructions = [
      [
        'Pilih gambar di kanvas.|Select the picture.',
        'Pilih Potong di bawah gambar.|Choose Crop underneath.',
      ],
      [
        'Atur bingkai foto.|Adjust the frame.',
        'Pilih Ekspor untuk menyimpan simulasi.|Choose Export to save the simulation.',
      ],
    ]
    return () => {
      if (!help) {
        const image = art(stage, 2)
        if (cropped) image.style.clipPath = 'inset(0 22% round 10px)'
        action(
          'crop',
          cropped ? 'Pulihkan|Restore' : 'Potong|Crop',
          () => (cropped = !cropped),
          controls,
        )
        action(
          'export',
          'Ekspor|Export',
          () => {
            exported = true
          },
          controls,
        )
        primary('help', 'Bantuan|Help', () => {
          help = true
          focus(guide < 0 ? 'query' : 'step' + step)
        })
        if (exported) result('Ekspor simulasi selesai.|Simulated export complete.')
        return
      }
      if (guide < 0) {
        edit('query', 'Cari topik|Search topics', query, (v) => {
          query = v
          filter()
        })
        const list = group('stacked')
        names.forEach((n, i) => {
          action(
            'guide' + i,
            n,
            () => {
              guide = i
              step = 0
            },
            list,
            'choice',
          )
        })
        const empty = label('Topik tidak ditemukan.|No topic found.')
        function filter() {
          for (const b of list.children)
            b.hidden = !b.textContent.toLowerCase().includes(query.toLowerCase().trim())
          const visible = list.querySelector(':not([hidden])')
          empty.hidden = !!visible
          for (const b of list.children) b.classList.toggle('next', b === visible)
        }
        filter()
      } else {
        label(names[guide], stage, 'hint')
        const bar = toggle(['1', '2'], step, (i) => (step = i), stage, 'step')
        if (!step) bar.children[1].classList.add('next')
        label(instructions[guide][step], stage, 'note')
        action('all', 'Semua topik|All topics', () => (guide = -1), controls)
      }
      const back = () => {
        help = false
        focus('help')
      }
      primary('editor', 'Editor', back)
      onEscape(back)
    }
  })
}
