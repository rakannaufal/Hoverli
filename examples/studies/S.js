import {
  stage,
  div,
  btn,
  el,
  out,
  grid,
  t,
  tabs,
  demo,
  field,
  seq,
  range,
  draw,
  drag,
  scene,
  bar,
  width,
  change,
} from './ui.js'
export function S10() {
  const drafts = ['Halo Ayu', 'Lago?'],
    pos = [2, 4]
  let i = 0
  const bar = tabs(['Ayu', 'Lio'], (j) => {
    drafts[i] = input.value
    pos[i] = input.selectionStart
    i = j
    input.value = drafts[i]
    input.focus()
    input.setSelectionRange(pos[i], pos[i])
    out(t('Posisi|Caret') + ' ' + pos[i])
  })
  const input = field('Pesan|Message', drafts[i], () => {})
  bar.lastChild.dataset.sample = ''
  bar.firstChild.dataset.sample = ''
  demo(
    btn('Kirim|Send', () => {
      if (input.value) {
        input.value = ''
        out('Pesan terkirim|Message sent')
      }
    }),
  )
}
export function S24() {
  const map = div()
  let follow = true,
    peer = 0,
    self = 0
  function show() {
    draw(
      `<g transform="translate(${-self * 90} 0) scale(${1 + self * 0.4})">${scene(120)}<circle cx="${85 + 185 * peer}" cy="60" r="11" fill="white" stroke="var(--action)" stroke-width="4"/></g>`,
      map,
    )
    out(follow ? 'Mengikuti Ayu|Following Ayu' : 'Bebas|Independent')
  }
  demo(
    btn('Ayu · ⇄', () => {
      peer = 1 - peer
      if (follow) self = peer
      show()
    }),
  )
  btn('Ikuti|Follow', () => {
    follow = true
    self = peer
    show()
  })
  drag(map, (x) => {
    follow = false
    self = 1 - x / 360
    show()
  })
  btn('Geser|Pan', () => {
    follow = false
    self = 1 - self
    show()
  })
  show()
}
export function S27() {
  const words = [
      ['Pantai|Coast', 'Laut|Sea'],
      ['tenang|quiet', 'biru|blue'],
    ],
    state = [-1, -1],
    list = div('grid')
  function show() {
    list.replaceChildren()
    state.forEach((v, i) => {
      if (v !== -1) return
      const l = div('entry', list, t(words[i][0]) + ' / ' + t(words[i][1]))
      btn('✓', () => resolve(1, i), l).ariaLabel = t('Terima|Accept')
      btn('×', () => resolve(0, i), l).ariaLabel = t('Tolak|Reject')
    })
    out(words.map((pair, i) => t(pair[Math.max(0, state[i])])).join(' · '))
  }
  function resolve(v, i = state.indexOf(-1)) {
    if (i === -1) state.fill(-1)
    else state[i] = v
    show()
  }
  demo(btn('Terima|Accept', () => resolve(1)))
  demo(btn('Tolak|Reject', () => resolve(0)))
  show()
}
export function S29() {
  const quote = t('peta|map'),
    initial = t('Lihat peta ini|Check this map')
  const input = field('Catatan|Note', initial, show),
    paper = div('well')
  function show() {
    const index = input.value.indexOf(quote)
    paper.textContent = input.value
    if (index < 0) return out('Kutipan hilang|Quote removed')
    paper.textContent = input.value.slice(0, index)
    el('mark', paper, '', quote)
    paper.append(input.value.slice(index + quote.length))
    out(t('Ayu · Perbarui koordinat · |Ayu · Update coordinates · ') + (index + 1))
  }
  demo(btn('Sisipkan|Insert', () => change(input, t('Lusa · |Later · ') + input.value)))
  demo(btn('Hapus kutipan|Remove quote', () => change(input, input.value.replace(quote, ''))))
  btn('Ulangi|Reset', () => change(input, initial))
  show()
}
export function S48() {
  const g = grid(4),
    days = seq(4, (i) => div('tile', g, 3 + i * 7 + ' · ' + (i === 3 ? 11 : 9) + 'h'))
  const group = tabs(
    ['Ini|This', 'Berikutnya|Future', 'Semua|All'],
    (n) => {
      days.forEach((b, i) => {
        const move = n === 0 ? i === 1 : n === 1 ? i >= 1 : true
        b.classList.toggle('chosen', move)
        b.textContent = 3 + i * 7 + ' · ' + (move ? 14 : i === 3 ? 11 : 9) + 'h'
      })
      out('10 Jun · 14:00')
    },
    stage,
    -1,
  )
  for (const b of group.children) b.dataset.sample = ''
}
export function S50() {
  const g = grid(4),
    scores = [
      [1, 1, 0],
      [0, 1, 1],
      [1, 1, 0],
    ],
    votes = []
  for (const label of ['Jun', '11', '12', '13']) div('tile', g, label)
  function show() {
    const totals = seq(3, (j) => scores.reduce((n, r) => n + r[j], 0))
    out(
      totals.includes(3)
        ? t('Semua bisa|Everyone available') +
            ' · ' +
            totals.flatMap((v, j) => (v === 3 ? [j + 11] : [])).join(', ')
        : t('Belum ada irisan · |No overlap · ') + Math.max(...totals) + '/3',
    )
  }
  scores.forEach((r, i) => {
    div('tile', g, ['Lio', 'Ayu', 'Ira'][i])
    r.forEach((v, j) => {
      const b = btn(
        v ? '✓' : '–',
        (e) => {
          r[j] ^= 1
          e.ariaPressed = String(!!r[j])
          e.textContent = r[j] ? '✓' : '–'
          show()
        },
        g,
      )
      b.ariaPressed = String(!!v)
      b.ariaLabel = ['Lio', 'Ayu', 'Ira'][i] + ' ' + (11 + j)
      votes.push(b)
    })
  })
  votes[1].dataset.sample = ''
  votes[3].dataset.sample = ''
  show()
}
export function S58() {
  const original = 'Lago · Lago / Nusa · Lago'
  let s = original,
    pos = 0
  const q = field('Cari|Find', 'Lago', () => {
      pos = 0
      show()
    }),
    r = field('Ganti|Replace', 'Bali', () => {}),
    result = div('well')
  function show() {
    const n = q.value ? s.indexOf(q.value, pos) : -1
    result.textContent = s
    if (n >= 0) {
      result.textContent = s.slice(0, n)
      el('mark', result, '', q.value)
      result.append(s.slice(n + q.value.length))
    }
    return n
  }
  function next(skip) {
    const n = show()
    if (n < 0) return
    const value = skip ? q.value : r.value
    s = s.slice(0, n) + value + s.slice(n + q.value.length)
    pos = n + value.length
    show()
  }
  demo(btn('Ganti|Replace', () => next(false)))
  demo(btn('Lewati|Skip', () => next(true)))
  btn('Semua|All', () => {
    if (q.value) s = s.slice(0, pos) + s.slice(pos).split(q.value).join(r.value)
    pos = s.length
    show()
  })
  btn('Ulangi|Reset', () => {
    s = original
    pos = 0
    show()
  })
  show()
}
export function S60() {
  let tick = 0,
    timer
  const time = div('tile big'),
    meter = bar()
  function show() {
    const rest = tick % 8 >= 5
    time.textContent =
      t(rest ? 'Jeda|Break' : 'Fokus|Focus') + ' · ' + (rest ? 8 - (tick % 8) : 5 - (tick % 8)) + ' s'
    width(meter, (100 * (tick % 8)) / 8)
    out(t('Siklus|Cycles') + ' · ' + Math.floor(tick / 8))
  }
  demo(
    btn('Mulai|Start', (e) => {
      if (timer) {
        clearInterval(timer)
        timer = 0
      } else
        timer = setInterval(() => {
          tick++
          show()
        }, 1000)
      e.textContent = t(timer ? 'Jeda|Pause' : 'Lanjut|Continue')
    }),
  )
  btn('+ 5 s', () => {
    tick += 5
    show()
  })
  show()
  window.addEventListener('pagehide', () => clearInterval(timer))
}
export function S970() {
  const rates = [60, 90, 120]
  let minutes = 30
  const fields = rates.map((r, i) => {
    const l = el('label', stage, 'entry', ['Ayu', 'Danu', 'Jia'][i] + ' · ' + r + 'k/h')
    const e = field(l.textContent, '', show, l, 'checkbox')
    e.checked = true
    return e
  })
  function show() {
    out(
      minutes +
        ' min · Rp ' +
        (
          (rates.reduce((s, r, i) => s + (fields[i].checked ? r : 0), 0) * 1000 * minutes) /
          60
        ).toLocaleString('id-ID'),
    )
  }
  demo(
    range(
      'Menit|Minutes',
      90,
      30,
      (v) => {
        minutes = v
        show()
      },
      5,
      undefined,
      5,
    ),
  )
  show()
}
export function S971() {
  const days = grid(2),
    values = [0, 0],
    block = btn(
      'Atlas · 30 min',
      (_, e) => {
        if (!e.detail || !dropped) add(0)
      },
      stage,
    )
  block.style.touchAction = 'none'
  function add(i) {
    if (values[0] + values[1] < 120) values[i] += 30
    show()
  }
  const labels = ['Senin|Monday', 'Selasa|Tuesday']
  const buttons = labels.map((l, i) => demo(btn(l, () => add(i), days)))
  function show() {
    values.forEach((n, i) => {
      buttons[i].textContent = t(labels[i]) + ' · ' + n
    })
    out(t('Sisa|Remaining') + ' ' + (120 - values[0] - values[1]) + ' min')
  }
  let dropped = false
  block.onpointerdown = (e) => {
    dropped = false
    block.setPointerCapture(e.pointerId)
  }
  block.onpointerup = (e) => {
    const i = buttons.findIndex((b) => b === document.elementFromPoint(e.clientX, e.clientY))
    dropped = i >= 0 || document.elementFromPoint(e.clientX, e.clientY) !== block
    if (i >= 0) add(i)
  }
  labels.forEach(
    (l, i) =>
      void btn('− ' + t(l), () => {
        values[i] = Math.max(0, values[i] - 30)
        show()
      }),
  )
  show()
}
