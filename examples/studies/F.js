import {
  stage,
  div,
  btn,
  demo,
  grid,
  seq,
  range,
  draw,
  drag,
  point,
  path,
  dot,
  text,
  scene,
  out,
  clamp,
  aim,
  region,
  trace,
} from './ui.js'
export function F20() {
  const g = grid(2),
    menu = div('grid', g),
    panel = div('well grid', g)
  let safe = true,
    previous
  function open(i) {
    panel.replaceChildren()
    const choices = [
      ['Garis|Line', 'Lingkaran|Circle'],
      ['Ukuran|Size', 'Warna|Color'],
      ['Unduh|Download', 'Cetak|Print'],
    ][i]
    for (const s of choices) btn(s, () => out(s), panel)
    ;[...menu.children].forEach((b, k) => {
      b.ariaPressed = String(k === i)
    })
  }
  ;['Bentuk|Shapes', 'Gaya|Style', 'Berkas|File'].forEach((name, i) => {
    const b = btn(name, () => open(i), menu)
    b.onpointermove = (e) => {
      const r = panel.getBoundingClientRect()
      const x = e.clientX,
        y = e.clientY
      const prev = previous
      previous = { x, y }
      if (safe && prev && prev.x < x && prev.x < r.left) {
        const ratio = (x - prev.x) / (r.left - prev.x)
        if (y >= prev.y + (r.top - prev.y) * ratio && y <= prev.y + (r.bottom - prev.y) * ratio) return
      }
      open(i)
    }
  })
  menu.onpointerleave = () => (previous = null)
  demo(
    btn('Lintasan diagonal|Diagonal path', () => {
      open(0)
      if (!safe) open(1)
      out(safe ? 'Tetap di Bentuk|Stayed in Shapes' : 'Berpindah ke Gaya|Switched to Style')
    }),
  )
  demo(
    btn('Koridor|Corridor', (e) => {
      safe = !safe
      e.ariaPressed = String(safe)
    }),
  ).ariaPressed = 'true'
  open(1)
}
export function F32() {
  let pos = 30,
    last = 0,
    factor = 1
  function paint() {
    forward.textContent = '+ ' + 10 * factor
    back.textContent = '− ' + 10 * factor
    fine.ariaPressed = String(factor < 1)
    out(pos.toFixed(2) + ' s · ×' + factor)
    draw(
      seq(55, (i) =>
        path(
          'M' + (16 + 6 * i) + ' 120v-' + (10 + Math.sin(i * 0.7) ** 2 * 35),
          i / 55 < pos / 100 ? 'var(--action)' : 'var(--line)',
          4,
        ),
      ).join('') + dot(16 + pos * 3.3, 124, 8),
    )
  }
  drag(stage, (x, y, start) => {
    if (start) last = x
    factor = y < 40 ? 0.1 : y < 86 ? 0.4 : 1
    pos = clamp(pos + ((x - last) * factor) / 3.3)
    last = x
    paint()
  })
  const forward = demo(
    btn('+ 10', () => {
      pos = clamp(pos + 10 * factor)
      paint()
    }),
  )
  const fine = demo(
    btn('Presisi|Fine', () => {
      factor = factor === 1 ? 0.1 : 1
      paint()
    }),
  )
  const back = btn('− 10', () => {
    pos = clamp(pos - 10 * factor)
    paint()
  })
  paint()
}
export function F45() {
  function spin(v) {
    const nearest = 15 * Math.round(v / 15),
      angle = Math.abs(v - nearest) <= 3 ? nearest : v
    draw(
      seq(24, (i) =>
        dot(
          180 + 70 * Math.cos((i * Math.PI) / 12),
          78 + 70 * Math.sin((i * Math.PI) / 12),
          2,
          'var(--line)',
        ),
      ).join('') +
        `<g transform="rotate(${angle} 180 78)"><rect x="128" y="49" width="104" height="58" rx="10" fill="#a9d7fc"/>${path('M180 78h65') + dot(245, 78)}</g>` +
        dot(180, 78),
    )
    out(v + '° · ' + angle + '°')
    r.value = v
  }
  const r = demo(range('Sudut|Angle', 180, 33, spin, -180))
  drag(stage, (x, y) => spin(Math.round((Math.atan2(y - 78, x - 180) * 180) / Math.PI)))
  spin(33)
}
function movable(copy) {
  let x = 83,
    y = 80,
    old = [x, y],
    clones = [],
    keep = copy,
    active = false
  const paint = () =>
    draw(
      (copy ? '' : path('M40 80H320', 'var(--line)', 8) + dot(old[0], old[1], 32, '#a9d7fc')) +
        [...clones, ...(active && keep ? [old] : []), [x, y]]
          .map(
            ([a, b], i) =>
              dot(
                a,
                b,
                27,
                i < clones.length || (active && keep && i === clones.length)
                  ? '#a9d7fc'
                  : 'var(--action)',
              ) + dot(a, b, 10, 'white'),
          )
          .join(''),
    )
  function move(a, b, start, e) {
    if (start) {
      active = true
      old = [x, y]
      if (copy) keep = e.altKey || toggle.ariaPressed === 'true'
    }
    if (!active) return
    x = clamp(a, 28, 332)
    y = clamp(b, 28, 128)
    paint()
  }
  function finish() {
    if (!active) return
    if (keep) clones.push(old)
    active = false
    out(copy ? String(clones.length + 1) : '✓')
    paint()
  }
  function cancel() {
    if (!active) return
    ;[x, y] = old
    active = false
    out('Posisi dipulihkan|Position restored')
    paint()
  }
  drag(stage, move, finish, cancel)
  aim(
    'Panah lalu Enter untuk memindahkan|Arrows then Enter to move',
    (a, b) => {
      move(a, b, !active, {})
      if (copy) finish()
      else out('Sedang diseret|Dragging')
    },
    [83, 80],
  )
  const toggle = copy
    ? btn('Salin|Copy', (e) => (e.ariaPressed = String(e.ariaPressed !== 'true')))
    : null
  if (toggle) toggle.ariaPressed = 'true'
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && active) {
      e.preventDefault()
      cancel()
    }
  })
  demo(
    btn('Pindah|Move', () => {
      move(x >= 270 ? 66 : x + 70, 80, !active, {})
      if (copy) finish()
      else out('Sedang diseret|Dragging')
    }),
  )
  if (!copy) {
    demo(btn('Batal|Cancel', cancel))
    btn('Simpan|Drop', finish)
  } else
    btn('Ulangi|Reset', () => {
      clones = []
      x = 83
      y = 80
      active = false
      paint()
      out('1')
    })
  paint()
}
export function F48() {
  movable(true)
}
export function F80() {
  movable(false)
}
export function F50() {
  let linked = false,
    started = false
  function paint(x = 280, y = 47) {
    draw(
      (linked || started ? path(`M77 78C158 78 173 ${y} ${x} ${y}`) : '') +
        dot(70, 78, 14) +
        dot(280, 47, 14) +
        dot(280, 118, 14, '#a9d7fc') +
        text(70, 112, 'A') +
        text(320, 52, 'A') +
        text(320, 123, 'B'),
    )
  }
  function connect(valid) {
    started = false
    linked = valid
    paint()
    out(valid ? 'A · Terhubung|A · Connected' : 'A ≠ B · Ditolak|A ≠ B · Rejected')
  }
  drag(
    stage,
    (x, y, start) => {
      if (start) started = Math.hypot(x - 70, y - 78) < 32
      if (started) paint(x, y)
    },
    (x, y) => {
      if (started) connect(Math.hypot(x - 280, y - 47) < 33)
    },
    () => {
      started = false
      paint()
    },
  )
  demo(btn('A – A', () => connect(true)))
  demo(btn('A – B', () => connect(false)))
  paint()
}
export function F52() {
  const names = ['Bali', 'Sumba', 'Lago', 'Solo']
  const selected = new Set(['Bali', 'Lago'])
  const list = div('grid')
  list.setAttribute('aria-live', 'polite')
  const targets = []
  function positions() {
    const last = names.length - selected.size
    targets.forEach((b, i) => {
      b.disabled = !selected.size || last === 0 || (i > 0 && i < 3 && i >= last)
      b.style.opacity = b.disabled ? '0.55' : '1'
    })
  }
  function move(n) {
    const subset = names.filter((x) => selected.has(x)),
      rest = names.filter((x) => !selected.has(x))
    rest.splice(n, 0, ...subset)
    names.splice(0, 4, ...rest)
    paint()
  }
  function paint() {
    list.replaceChildren()
    names.forEach((s) => {
      const b = btn(
        s,
        () => {
          if (selected.has(s)) selected.delete(s)
          else selected.add(s)
          b.ariaPressed = String(selected.has(s))
          positions()
        },
        list,
      )
      b.ariaPressed = String(selected.has(s))
      b.draggable = true
      b.ondragstart = (ev) => {
        ev.dataTransfer.setData('text/plain', s)
        if (!selected.has(s)) b.click()
      }
      b.ondragover = (ev) => ev.preventDefault()
      b.ondrop = (ev) => {
        ev.preventDefault()
        move(names.indexOf(s))
      }
    })
  }
  targets.push(btn('Awal|Start', () => move(0)))
  for (const n of [1, 2]) {
    const b = btn(String(n + 1), () => move(n))
    if (n === 1) b.dataset.sample = ''
    targets.push(b)
    b.setAttribute(
      'aria-label',
      (document.documentElement.lang === 'id' ? 'Posisi ' : 'Position ') + (n + 1),
    )
  }
  targets.push(demo(btn('Akhir|End', () => move(4))))
  paint()
  positions()
}
export function F57() {
  const pts = seq(18, (i) => [44 + (i % 6) * 54, 31 + Math.floor(i / 6) * 47])
  let poly = []
  function show() {
    let count = 0
    const marks = pts
      .map(([x, y]) => {
        let inside = false
        poly.forEach(([a, b], i) => {
          const [c, d] = poly[(i + 1) % poly.length]
          if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) inside = !inside
        })
        if (inside) count++
        return inside
          ? dot(x, y, 9) + dot(x, y, 3, 'white')
          : dot(x, y, 7, 'var(--ink)') + dot(x, y, 5, 'white')
      })
      .join('')
    draw(
      (poly.length ? path('M' + poly.join('L') + 'Z', '#167de8', 2, '#a9d7fc66') : '') +
        marks +
        (poly.length && poly.length < 40 ? poly.map(([x, y]) => dot(x, y, 4)).join('') : ''),
    )
    out(count + ' / ' + pts.length)
  }
  function sample() {
    poly = [
      [20, 15],
      [275, 17],
      [232, 128],
      [171, 52],
      [103, 140],
      [32, 91],
    ]
    show()
  }
  const add = (x, y) => {
    poly.push([x, y])
    show()
  }
  trace(
    'Panah lalu Enter untuk menambah titik|Arrows then Enter to add a point',
    add,
    (x, y, start) => {
      if (start) poly = []
      add(x, y)
    },
    () => {
      poly = []
      show()
    },
    [24, 18],
  )
  demo(btn('Contoh|Sample', sample))
  btn('Urungkan|Undo', () => {
    poly.pop()
    show()
  })
  demo(
    btn('Bersihkan|Clear', () => {
      poly = []
      show()
    }),
  )
  show()
}
export function F61() {
  const g = grid(4)
  const cells = seq(8, (i) => {
    const b = btn(
      '0' + (i + 1),
      (e) => {
        e.ariaPressed = String(e.ariaPressed !== 'true')
        show()
      },
      g,
    )
    b.ariaPressed = String(i % 3 === 0)
    return b
  })
  function show() {
    out(cells.filter((x) => x.ariaPressed === 'true').length + ' / 8')
  }
  demo(
    btn('Balik pilihan|Invert selection', () => {
      for (const b of cells) b.click()
    }),
  )
  show()
}
function viewport(kind) {
  let x = 0,
    y = 0,
    z = 1,
    start,
    anchor = [252, 66],
    pan = false,
    holding = false,
    clear
  function paint(extra = '') {
    if (kind === 'pan') {
      x = clamp(x, 360 * (1 - z), 0)
      y = clamp(y, 156 * (1 - z), 0)
    }
    draw(
      `<g transform="translate(${x} ${y}) scale(${z})">${scene()}</g>` +
        (kind === 'cursor' ? dot(...anchor, 6) : '') +
        extra,
    )
    out('× ' + z.toFixed(2) + ' · ' + Math.round(x) + ', ' + Math.round(y))
  }
  function zoom(k) {
    const next = clamp(z * k, 1, 8)
    x = anchor[0] - ((anchor[0] - x) * next) / z
    y = anchor[1] - ((anchor[1] - y) * next) / z
    z = next
    paint()
  }
  function zoomBox(a, b, w, h) {
    const next = Math.min(8 / z, 360 / w, 156 / h)
    x = 180 + (x - a - w / 2) * next
    y = 78 + (y - b - h / 2) * next
    z *= next
    paint()
  }
  if (kind === 'cursor') {
    stage.onwheel = (e) => {
      e.preventDefault()
      anchor = point(stage, e)
      zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15)
    }
    const choose = (a, b) => {
      anchor = [a, b]
      paint()
    }
    drag(stage, choose)
    aim('Panah lalu Enter untuk memilih pusat|Arrows then Enter to set the anchor', choose, anchor)
    demo(btn('+', () => zoom(1.6)))
    btn('−', () => zoom(0.625))
  }
  if (kind === 'box') {
    clear = region(paint, zoomBox, paint)
    demo(
      btn('Perbesar puncak|Zoom to peak', () => {
        clear()
        zoomBox(76, 7, 155, 67)
      }),
    )
  }
  if (kind === 'pan') {
    z = 1.6
    function select(a, b) {
      if (pan || holding) {
        x += 180 - a
        y += 78 - b
        paint()
      } else paint(dot(a, b))
    }
    stage.addEventListener(
      'keydown',
      (e) => {
        if (e.code === 'Space') {
          e.preventDefault()
          holding = true
          out('Geser|Pan')
        }
      },
      true,
    )
    function release() {
      if (!holding) return
      holding = false
      if (!pan) out('Pilih|Select')
    }
    window.addEventListener('blur', release)
    document.addEventListener('keyup', (e) => {
      if (e.code === 'Space') release()
    })
    trace(
      'Panah lalu Enter untuk memilih atau menggeser|Arrows then Enter to select or pan',
      select,
      (a, b, first) => {
        if (first) start = [a - x, b - y]
        if (pan || holding) {
          x = a - start[0]
          y = b - start[1]
          paint()
        } else select(a, b)
      },
    )
    demo(
      btn('Geser 48|Pan 48', () => {
        x = x < -120 ? 0 : x - 48
        paint()
      }),
    )
    btn('Mode geser|Pan mode', (b) => {
      pan = !pan
      b.ariaPressed = String(pan)
    }).ariaPressed = 'false'
  }
  btn('Ulangi|Reset', () => {
    clear?.()
    x = 0
    y = 0
    anchor = [252, 66]
    z = kind === 'pan' ? 1.6 : 1
    paint()
  })
  paint()
}
export function F69() {
  viewport('box')
}
export function F70() {
  viewport('cursor')
}
export function F72() {
  viewport('pan')
}
export function F970() {
  let depth = 0,
    timer
  let moved = false
  const item = btn(
      'Atlas.svg',
      (_, e) => {
        if (!e.detail || !moved) open()
      },
      stage,
    ),
    folder = div('well big')
  item.style.touchAction = 'none'
  function open() {
    depth = Math.min(3, depth + 1)
    paint()
  }
  function paint() {
    folder.textContent = ['Nusa', 'Nusa / UI', 'UI / SVG', '✓ Atlas.svg'][depth]
    out(depth === 3 ? 'Tersimpan|Saved' : 'Atlas.svg · ' + depth)
  }
  item.onpointerdown = (e) => {
    moved = false
    item.setPointerCapture(e.pointerId)
  }
  item.onpointermove = (e) => {
    if (!item.hasPointerCapture(e.pointerId)) return
    if (document.elementFromPoint(e.clientX, e.clientY) === folder) {
      moved = true
      if (!timer)
        timer = setInterval(() => {
          if (depth < 2) open()
        }, 560)
    } else {
      clearInterval(timer)
      timer = 0
    }
  }
  item.onpointerup = (e) => {
    clearInterval(timer)
    timer = 0
    if (depth === 2 && document.elementFromPoint(e.clientX, e.clientY) === folder) open()
  }
  function cancel() {
    clearInterval(timer)
    timer = 0
    depth = 0
    paint()
  }
  item.onpointercancel = cancel
  demo(btn('Masuk|Enter', open))
  btn('Batal|Cancel', cancel)
  paint()
}
