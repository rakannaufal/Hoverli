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
  option,
  edit,
  art,
  result,
  focus,
  invalid,
  onEscape,
} from './workbench.js'
export function J55() {
  lesson(() => {
    const people = [
      'Rani · ' + t('Desain|Design'),
      'Rani · ' + t('Produk|Product'),
      'Dian · ' + t('Konten|Content'),
    ]
    const selected = new Set()
    let query = 'Rani'
    return () => {
      const input = edit('query', 'Nama atau tim|Name or team', query, (v) => {
        query = v
        filter()
      })
      const list = group('stacked')
      people.forEach((name, i) => {
        const b = option(
          'member' + i,
          name,
          selected.has(i),
          () => {
            if (selected.has(i)) selected.delete(i)
            else selected.add(i)
            query = ''
          },
          list,
          'choice',
        )
        el('span', b, 'badge', selected.has(i) ? 'Hapus|Remove' : 'Pilih|Add')
      })
      const empty = label('Tidak ditemukan. Coba nama tim.|No matches. Try a team name.')
      function filter() {
        let count = 0
        for (const b of list.children) {
          b.hidden = !people[+b.id.slice(6)].toLowerCase().includes(query.trim().toLowerCase())
          if (!b.hidden) count++
        }
        empty.hidden = !!count
      }
      filter()
      input.onkeydown = (e) => {
        if (e.key === 'Enter') list.querySelector('button:not([hidden])')?.click()
      }
      result(
        selected.size
          ? t('Terpilih · |Selected · ') + [...selected].map((i) => people[i]).join(', ')
          : 'Belum ada anggota dipilih.|No one selected.',
      )
    }
  })
}
export function J56() {
  lesson(() => {
    const branches = ['Web', 'Mobile'],
      leaves = [t('Ikon|Icons'), t('Foto|Photos')]
    let query = '',
      branch = -1,
      selection = ''
    return () => {
      const input = edit('search', 'Cari subfolder|Find a subfolder', query, (v) => {
        query = v
        filter()
      })
      const folders = group('stacked')
      branches.forEach((name, i) => {
        const section = group('stacked', folders)
        const parent = action(
          'branch' + i,
          name,
          () => {
            branch = branch === i ? -1 : i
            query = ''
          },
          section,
          'choice',
        )
        const state = el('span', parent, 'badge')
        const children = group('strip', section)
        leaves.forEach((leaf, j) => {
          const path = name + ' / ' + leaf
          const b = option(
            'leaf' + i + j,
            leaf,
            selection === path,
            () => {
              selection = path
              branch = i
              query = ''
            },
            children,
          )
          b.setAttribute('aria-label', path)
        })
        parent.setAttribute('aria-controls', 'folder' + i)
        children.id = 'folder' + i
        state.textContent = t('Buka|Open')
      })
      const empty = label('Tidak ada folder yang sesuai.|No matching folders.')
      function filter() {
        const term = query.trim().toLowerCase()
        Array.from(folders.children).forEach((section, i) => {
          const [parent, children] = section.children
          for (const b of children.children)
            b.hidden = !b.getAttribute('aria-label').toLowerCase().includes(term)
          section.hidden = !children.querySelector('button:not([hidden])')
          children.hidden = !term && branch !== i
          parent.setAttribute('aria-expanded', String(!children.hidden))
          parent.lastChild.textContent = t(children.hidden ? 'Buka|Open' : 'Tutup|Close')
          children.firstChild.classList.toggle('next', !children.hidden && !selection)
        })
        empty.hidden = !!folders.querySelector(':scope > :not([hidden])')
      }
      filter()
      input.onkeydown = (e) => {
        if (e.key === 'Enter')
          folders
            .querySelector(':scope > div:not([hidden]) > div:not([hidden]) button:not([hidden])')
            ?.click()
      }
      result(selection || 'Pilih subfolder tujuan.|Select a destination subfolder.')
    }
  })
}
export function J76() {
  lesson(() => {
    const commands = t(
      'ekspor gambar,ekspor video,potong gambar|export image,export video,crop image',
    ).split(',')
    let value = t('eks|exp'),
      closed = false
    return () => {
      const wrap = group('ghost')
      const ghost = el('span', wrap)
      ghost.setAttribute('aria-hidden', 'true')
      const input = el('input', wrap)
      input.maxLength = 26
      input.id = 'command'
      input.value = value
      input.autocomplete = 'off'
      input.setAttribute('aria-label', t('Perintah|Command'))
      input.setAttribute('aria-autocomplete', 'inline')
      const suggest = () =>
        !closed &&
        value &&
        commands.find((c) => c.startsWith(value.toLowerCase()) && c.length > value.length)
      const accept = primary('accept', 'Terima saran|Accept suggestion', () => {
        value = suggest() || value
        closed = true
        focus('command')
      })
      const close = () => {
        closed = true
        focus('command')
      }
      const dismiss = action('dismiss', 'Tolak|Dismiss', close, controls)
      action(
        'example',
        'Contoh lain|Other example',
        () => {
          value = value.startsWith(commands[0].slice(0, 2))
            ? commands[2].slice(0, 2)
            : commands[0].slice(0, 2)
          closed = false
          focus('command')
        },
        stage,
      )
      function update() {
        const match = suggest()
        ghost.replaceChildren()
        if (match) {
          el('b', ghost).textContent = value
          ghost.append(match.slice(value.length))
        }
        accept.disabled = dismiss.disabled = !match
        result(
          match
            ? t('Saran · |Suggestion · ') + match
            : commands.includes(value)
              ? 'Perintah siap dipakai.|Command ready.'
              : 'Ketik untuk mencari perintah.|Type to find a command.',
        )
        onEscape(match ? close : null)
      }
      input.oninput = () => {
        value = input.value
        closed = false
        update()
      }
      input.onkeydown = (e) => {
        if (e.key === 'ArrowRight' && input.selectionStart === value.length && suggest()) {
          e.preventDefault()
          accept.click()
        }
      }
      update()
    }
  })
}
export function J116() {
  lesson(() => {
    const names = [
      'Peta|Map',
      'Obrolan|Chat',
      'Papan|Board',
      'Arsip|Archive',
      'Catatan|Notes',
      'Kalender|Calendar',
    ]
    const picks = [-1, -1, -1]
    let slot = 0,
      sent = false
    return () => {
      if (sent) {
        picks.forEach((x, i) => {
          label(i + 1 + ' · ' + t(names[x]), stage, i ? 'note' : 'hint')
        })
        primary('back', 'Sunting|Edit', () => (sent = false))
        return
      }
      const row = group('strip')
      picks.forEach((x, i) => {
        option(
          'rank' + i,
          i + 1 + ' · ' + (x === -1 ? t('Pilih|Pick') : t(names[x])),
          i === slot,
          () => (slot = i),
          row,
        )
      })
      const all = group('strip')
      names.forEach((n, i) => {
        const prev = picks.indexOf(i)
        const b = action(
          'item' + i,
          n,
          () => {
            if (prev === slot) picks[slot] = -1
            else {
              if (prev !== -1) picks[prev] = picks[slot]
              picks[slot] = i
            }
            if (picks.includes(-1)) slot = picks.indexOf(-1)
          },
          all,
          'mini' + (i === picks.filter((x) => x !== -1).length && picks.includes(-1) ? ' next' : ''),
        )
        if (prev >= 0) el('span', b, 'badge', String(prev + 1))
      })
      primary('submit', 'Kirim peringkat|Submit ranking', () => (sent = true)).disabled =
        picks.includes(-1)
      result(t('Pilih fitur untuk posisi |Choose a feature for rank ') + (slot + 1))
    }
  })
}
export function J114() {
  lesson(() => {
    const axes = [
      ['Tenang|Calm', 'Dinamis|Dynamic'],
      ['Padat|Dense', 'Lapang|Airy'],
    ]
    const answers = [0, 0]
    let done = false
    return () => {
      if (!done) art(stage, 3, false, true)
      axes.forEach(([left, right], i) => {
        const r = group('spread')
        label(left, r)
        label(right, r)
        if (done) {
          const a = answers[i]
          label(
            !a
              ? 'Dilewati|Skipped'
              : a === 3
                ? 'Netral|Neutral'
                : t(a < 3 ? left : right) + ' · ' + a + '/5',
            stage,
            a ? 'hint' : 'note',
          )
        } else {
          const scale = group('scale')
          scale.setAttribute('role', 'group')
          scale.setAttribute('aria-label', t(left) + ' / ' + t(right))
          for (let n = 1; n <= 5; n++)
            option(
              'axis' + i + n,
              String(n),
              answers[i] === n,
              () => (answers[i] = answers[i] === n ? 0 : n),
              scale,
              !i && n === 3 && !answers[i] ? 'next' : 'mini',
            )
        }
      })
      primary('view', done ? 'Ubah nilai|Revise' : 'Bandingkan|Compare', () => (done = !done))
    }
  })
}
export function J101() {
  lesson(() => {
    let error = '',
      street = 'Jl. Danau 8',
      post = '40123',
      city = '',
      mode = 0
    return () => {
      if (mode === 3) {
        label('', stage, 'hint').textContent = [street, city, post].join(', ')
        primary('edit', 'Sunting|Edit', () => (mode = 2))
        return
      }
      const g = group('pair')
      edit('street', 'Jalan|Street', street, (v) => (street = v), g)
      edit('post', 'Kode pos|Postal code', post, (v) => (post = v), g)
      if (mode < 2) {
        if (mode) {
          label('Tidak ditemukan di direktori contoh.|No match in the sample directory.', stage, 'hint')
          primary('manual', 'Isi manual|Enter manually', () => {
            mode = 2
            focus('city')
          })
          action(
            'retry',
            'Ubah pencarian|Revise search',
            () => {
              mode = 0
              focus('street')
            },
            controls,
          )
        } else primary('search', 'Cari alamat|Find address', () => (mode = 1))
      } else {
        edit('city', 'Kota|City', city, (v) => (city = v))
        if (!city)
          action(
            'sample',
            'Pilih Bandung|Use Bandung',
            () => {
              city = 'Bandung'
              error = ''
            },
            controls,
            'next',
          )
        primary('review', 'Periksa|Review', () => {
          const key = !street.trim() ? 'street' : !post.trim() ? 'post' : !city.trim() ? 'city' : ''
          if (key) {
            error = key
            focus(key)
          } else {
            error = ''
            mode = 3
          }
        })
        if (error) invalid(error, 'Wajib diisi.|Required.')
      }
    }
  })
}
