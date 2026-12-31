import {
  stage,
  el,
  btn,
  demo,
  seq,
  out,
  range,
  draw,
  drag,
  path,
  dot,
  scene,
  clamp,
  grid,
  div,
  tabs,
  change,
  animate,
  aim,
  region,
  t,
} from './ui.js'
export function E15() {
  const gallery = div('grid'),
    ratios = [1.5, 0.87, 1.16, 1.78, 1.35, 1.23]
  function show() {
    gallery.replaceChildren()
    let i = 0
    while (i < ratios.length) {
      const take = gallery.clientWidth > 335 ? 4 : 3
      const row = div('flex', gallery)
      row.style.cssText = 'gap:4px;flex-wrap:nowrap'
      const list = ratios.slice(i, i + take)
      const h = (gallery.clientWidth - 4 * (list.length - 1)) / list.reduce((a, b) => a + b)
      for (const ratio of list) {
        const img = div('', row)
        img.style.flex = String(ratio)
        draw(scene(i * 25), img)
        const svg = img.firstChild
        svg.setAttribute('preserveAspectRatio', 'xMidYMid slice')
        svg.setAttribute('viewBox', `${(360 - 156 * ratio) / 2} 0 ${156 * ratio} 156`)
        svg.style.height = Math.min(h, 120) + 'px'
        svg.style.filter = 'hue-rotate(' + -6 * i++ + 'deg)'
      }
    }
  }
  demo(
    range(
      'Lebar|Width',
      100,
      100,
      (x) => {
        gallery.style.width = x + '%'
        show()
      },
      70,
    ),
  )
  new ResizeObserver(show).observe(gallery)
  show()
}
export function E20() {
  let a = 85,
    b = 30,
    w = 90,
    h = 70
  function paint() {
    draw(
      scene() +
        `<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="4" stroke="white" stroke-width="3" fill="#095f9233"/>` +
        dot(a, b),
    )
    out(Math.round(a / 3.6) + '% · ' + Math.round(b / 1.56) + '%')
  }
  const clear = region(
    (extra) => draw(scene() + extra),
    (...bounds) => {
      ;[a, b, w, h] = bounds
      paint()
    },
    paint,
  )
  demo(range('Lebar|Width', 100, 100, (v) => (stage.style.width = v + '%'), 60))
  btn('Contoh|Sample', () => {
    a = 205
    b = 12
    w = 94
    h = 68
    clear()
  })
  btn('Batal|Cancel', clear)
  paint()
}
export function E27() {
  const g = grid(2),
    views = seq(2, (i) => {
      const box = div('', g)
      draw(scene(), box)
      const svg = box.firstChild
      svg.style.aspectRatio = '1.25'
      if (i) svg.style.filter = 'saturate(.35)'
      return svg
    })
  let z = 2,
    x = 182,
    y = 77,
    sx,
    sy
  function paint() {
    for (const svg of views)
      svg.setAttribute('viewBox', [x - 97.5 / z, y - 78 / z, 195 / z, 156 / z].join(' '))
    out('× ' + z.toFixed(1) + ' · ' + Math.round(x) + ', ' + Math.round(y))
  }
  for (const e of views)
    drag(e, (a, b, start) => {
      if (start) {
        sx = x + (a * 0.54) / z
        sy = y + b / z
      }
      x = clamp(sx - (a * 0.54) / z, 50, 300)
      y = clamp(sy - b / z, 35, 120)
      paint()
    })
  demo(
    range(
      'Zoom',
      5,
      2,
      (v) => {
        z = v
        paint()
      },
      1,
      undefined,
      0.1,
    ),
  )
  ;['Kiri|Left', 'Atas|Up', 'Kanan|Right', 'Bawah|Down'].forEach((label, i) => {
    const move = btn('', () => {
      x = clamp(x + [-12, 0, 12, 0][i], 50, 300)
      y = clamp(y + [0, -12, 0, 12][i], 35, 120)
      paint()
    })
    move.setAttribute('aria-label', t(label))
    move.innerHTML =
      '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" style="transform:rotate(' +
      i * 90 +
      'deg)">' +
      path('M16 10H4M10 4L4 10L10 16', 'currentColor', 2) +
      '</svg>'
  })
  paint()
}
export function E67() {
  function paint(v) {
    const x = (360 - v) / 2
    draw(
      `<rect x="${x}" y="20" width="${v}" height="116" rx="15" fill="white" stroke="var(--action)" stroke-width="4"/>` +
        [x + 18, 342 - x]
          .map((a) => [38, 118].map((b) => dot(a, b, 11, '#a9d7fc') + dot(a, b, 5)).join(''))
          .join('') +
        path(`M${x + 36} 21V135M${324 - x} 21V135M${x} 56h${v}M${x} 100h${v}`, 'var(--line)', 1),
    )
    out('36 + ' + (v - 72) + ' + 36 px')
  }
  demo(range('Lebar|Width', 344, 250, paint, 106))
  paint(250)
}
function film(stepping) {
  const screen = div()
  if (!stepping) screen.style.cssText = 'width:min(100%, 62svh, 346px);justify-self:center'
  let frame = stepping ? 30 : 0,
    stop,
    lines
  function show(n) {
    frame = n
    draw(scene(n * 2.4) + dot(45 + n * 2.2, 68 + 28 * Math.sin(n / 6), 9, 'white'), screen)
    out((stepping ? '#' + n + ' · ' : '') + (n / 24).toFixed(3) + ' s')
    if (lines)
      [...lines.children].forEach((b, i) => {
        b.ariaPressed = String(i === Math.floor(n / 36))
      })
  }
  if (stepping) {
    demo(btn('+ 1', () => show((frame + 1) % 108)))
    btn('− 1', () => show((frame + 107) % 108))
    btn('0', () => show(0))
  } else {
    lines = tabs(
      ['Angin tiba|Wind arrives', 'Awan lewat|Clouds pass', 'Hari cerah|Clear sky'],
      (i) => {
        stop?.()
        change(r, i * 36)
      },
      stage,
    )
    const r = demo(
      range('Waktu|Time', 107, 0, (n) => {
        stop?.()
        show(n)
      }),
    )
    btn('Putar|Play', () => {
      stop?.()
      const from = frame === 107 ? 0 : frame
      stop = animate(((108 - from) * 1000) / 24, (x) => {
        r.value = Math.round(from + x * (107 - from))
        show(+r.value)
      })
    })
  }
  show(frame)
}
export function E85() {
  film(false)
}
export function E91() {
  film(true)
}
export function E108() {
  function paint(v) {
    draw(
      scene(v) +
        seq(
          10,
          (i) =>
            `<svg x="${Math.sin(i * 23) * v}" y="${i * 15.6}" width="360" height="16" viewBox="0 ${i * 15.6} 360 16"><g transform="translate(360 0) scale(-1 1)" opacity="${1 - v / 140}">${scene()}</g></svg>`,
        ).join(''),
    )
    out(v === 140 ? 'Bingkai baru|New keyframe' : 'Δ ' + v + ' px')
  }
  demo(range('Blok|Blocks', 140, 55, paint))
  paint(55)
}
function raster(w = 240, h = 104) {
  const canvas = el('canvas')
  canvas.width = w
  canvas.height = h
  canvas.style.imageRendering = 'pixelated'
  return canvas.getContext('2d', { willReadFrequently: true })
}
function image(c) {
  const g = c.createLinearGradient(0, 0, 0, 100)
  g.addColorStop(0, '#a9d7fc')
  g.addColorStop(1, '#f2f8fc')
  c.fillStyle = g
  c.fillRect(0, 0, 240, 104)
  c.fillStyle = '#095f92'
  c.beginPath()
  c.arc(110, 50, 36, 0, Math.PI * 2)
  c.fill()
  c.fillStyle = 'white'
  c.fillRect(96, 36, 12, 32)
  c.fillRect(116, 36, 12, 32)
  c.fillRect(106, 47, 14, 9)
  c.fillStyle = '#167de8'
  c.fillRect(0, 87, 240, 17)
}
export function E970() {
  const c = raster(),
    src = document.createElement('canvas')
  src.width = 240
  src.height = 104
  const raw = src.getContext('2d')
  image(raw)
  // Accumulate horizontal luma gradients, then trace the lowest-cost vertical seam.
  const pixels = raw.getImageData(0, 0, 240, 104),
    rows = seq(104, (y) => seq(240, (x) => 4 * (y * 240 + x)))
  let normal = false
  function paint(n) {
    c.canvas.width = 240 - n
    if (normal) {
      c.drawImage(src, 0, 0, 240 - n, 104)
      return
    }
    const data = c.createImageData(240 - n, 104)
    const grid = rows.map((r) => r.slice())
    for (let count = 0; count < n; count++) {
      const cost = []
      for (let y = 0; y < 104; y++) {
        const row = grid[y]
        cost.push(
          row.map(
            (v, x) =>
              Math.abs(pixels.data[v] - pixels.data[row[x + 1] ?? v]) +
              Math.abs(pixels.data[v] - pixels.data[row[x - 1] ?? v]) +
              Math.abs(x - row.length / 2) * 0.001 +
              (y
                ? Math.min(
                    cost[y - 1][x],
                    cost[y - 1][x - 1] ?? Infinity,
                    cost[y - 1][x + 1] ?? Infinity,
                  )
                : 0),
          ),
        )
      }
      let x = cost[103].indexOf(Math.min(...cost[103]))
      for (let y = 103; y >= 0; y--) {
        grid[y].splice(x, 1)
        if (y) x = [x, x - 1, x + 1].reduce((a, b) => (cost[y - 1][b] < cost[y - 1][a] ? b : a))
      }
    }
    grid.flat().forEach((v, i) => {
      data.data.set(pixels.data.subarray(v, v + 4), i * 4)
    })
    c.putImageData(data, 0, 0)
    out(240 - n + ' px · ' + (normal ? 'Scale' : 'Seam'))
  }
  const r = range('Potong|Remove', 70, 56, paint)
  demo(
    btn('Skala / seam|Scale / seam', () => {
      normal = !normal
      paint(+r.value)
      out(240 - r.value + ' px · ' + (normal ? 'Scale' : 'Seam'))
    }),
  )
  paint(56)
}
export function E971() {
  const c = raster(24, 10),
    cols = ['#e2f0fb', '#a9d7fc', '#167de8', '#095f92']
  const pixels = seq(240, (i) => {
    const x = i % 24,
      y = Math.floor(i / 24)
    return (x - 6) ** 2 + (y - 5) ** 2 <= 15 || (x - 18) ** 2 + (y - 5) ** 2 < 11 ? 2 : x === 10 ? 1 : 0
  })
  let start = 126,
    connected = true,
    tol = 0
  function show() {
    const ok = (i) => Math.abs(pixels[i] - pixels[start]) <= tol
    const set = new Set(connected ? [start] : pixels.flatMap((_, i) => (ok(i) ? [i] : [])))
    for (const i of set)
      for (const n of [i - 24, i + 24, i % 24 > 0 ? i - 1 : -1, i % 24 < 23 ? i + 1 : -1])
        if (ok(n)) set.add(n)
    pixels.forEach((v, i) => {
      c.fillStyle = set.has(i) ? cols[3] : cols[v]
      c.fillRect(i % 24, Math.floor(i / 24), 1, 1)
    })
    out(set.size + ' px')
  }
  drag(c.canvas, (x, y) => {
    start = Math.min(23, Math.floor(x / 15)) + 24 * Math.min(9, Math.floor(y / 15.6))
    show()
  })
  demo(
    btn('Terhubung|Connected', (b) => {
      connected = !connected
      b.ariaPressed = String(connected)
      show()
    }),
  ).ariaPressed = 'true'
  range('Toleransi|Tolerance', 2, 0, (v) => {
    tol = v
    show()
  })
  show()
}
export function E972() {
  const pts = [
      [60, 30],
      [290, 8],
      [320, 134],
      [96, 149],
    ],
    rect = [
      [70, 12],
      [290, 12],
      [290, 144],
      [70, 144],
    ]
  let active = 0,
    fixed = false
  function paint() {
    const p = fixed ? rect : pts
    const map = (a, b) =>
      [0, 1].map(
        (i) => (p[0][i] * (1 - a) + p[1][i] * a) * (1 - b) + (p[3][i] * (1 - a) + p[2][i] * a) * b,
      )
    draw(
      path('M' + p.join('L') + 'Z', 'var(--action)', 2, 'white') +
        seq(6, (i) =>
          path(
            'M' + map(0.15, 0.15 + i * 0.13) + 'L' + map(i === 5 ? 0.5 : 0.84, 0.15 + i * 0.13),
            i ? 'var(--line)' : 'var(--action)',
            6,
          ),
        ).join('') +
        p.map((v) => dot(...v)).join(''),
    )
    out(
      fixed
        ? 'Terkoreksi|Corrected'
        : t('Sudut |Corner ') + (active + 1) + ' · ' + pts[active].map(Math.round).join(', '),
    )
  }
  function adjust(x, y, start = true) {
    fixed = false
    if (start) active = y < 78 ? (x < 180 ? 0 : 1) : x < 180 ? 3 : 2
    pts[active] = [
      clamp(x, active === 1 || active === 2 ? 190 : 9, active === 1 || active === 2 ? 351 : 170),
      clamp(y, active < 2 ? 8 : 86, active < 2 ? 70 : 148),
    ]
    paint()
  }
  drag(stage, adjust)
  aim('Panah lalu Enter untuk memindahkan sudut|Arrows then Enter to move a corner', adjust, [60, 30])
  demo(
    btn('Koreksi|Correct', () => {
      fixed = !fixed
      paint()
    }),
  )
  btn('Contoh|Preset', () => {
    fixed = false
    pts[0][1] = pts[0][1] === 30 ? 8 : 30
    paint()
  })
  paint()
}
export function E973() {
  const c = raster()
  let key = 0
  function paint(n) {
    const g = c.createLinearGradient(0, 0, 240, 0)
    g.addColorStop(0, '#3dd673')
    g.addColorStop(1, '#7ada7f')
    c.fillStyle = g
    c.fillRect(0, 0, 240, 104)
    c.fillStyle = '#095f92'
    c.beginPath()
    c.arc(120, 52, 38, 0, 7)
    c.fill()
    const pix = c.getImageData(0, 0, 240, 104),
      v = pix.data
    for (let i = 0; i < v.length; i += 4) {
      const [r, g, b] = key ? [9, 95, 146] : [61, 214, 115]
      if (Math.hypot(v[i] - r, v[i + 1] - g, v[i + 2] - b) <= n) v[i + 3] = 0
    }
    c.putImageData(pix, 0, 0)
    c.canvas.style.background = 'linear-gradient(145deg,#e2f0fb 51%,#a9d7fc 51%)'
    out('Δ RGB · ' + n)
  }
  const r = demo(range('Toleransi|Tolerance', 68, 39, paint))
  btn('Hijau / biru|Green / blue', () => {
    key = 1 - key
    paint(+r.value)
  })
  paint(39)
}
export function E974() {
  const c = raster()
  function render(n) {
    c.clearRect(0, 0, 240, 104)
    for (let j = 0; j < 3; j++) {
      c.filter = n === j || n >= 3 ? 'none' : 'blur(3px)'
      c.fillStyle = ['#095f92', '#167de8', '#a9d7fc'][j]
      const h = 50 + j * 19
      c.fillRect(j * 78 + 13, 96 - h, 60, h)
      c.fillStyle = j === 2 ? '#132033' : 'white'
      c.font = 'bold 18px sans-serif'
      c.fillText(n === 4 ? '#' + (j + 1) : 'H', j * 78 + 32, 85)
      if (n !== 4) for (let k = 0; k < 4; k++) c.fillRect(j * 78 + 21, 100 - h + k * 4, 44, 2)
    }
    out(['01', '02', '03', 'Gabungan|Stacked', 'Peta fokus|Focus map'][n])
  }
  const group = tabs(['1', '2', '3', 'Gabung|Merge', 'Peta|Map'], render, stage, 2)
  seq(4, (i) => (group.children[i].dataset.sample = ''))
  render(2)
}
export function E975() {
  let audio
  const samples = seq(
    24000,
    (i) => Math.sin(i * 0.14 + Math.sin(i / 113) * 5) * 0.13 * (1 + Math.cos(i / 810)),
  )
  function show(v) {
    draw(
      seq(90, (i) => {
        const h = 8 + Math.abs(samples[i * 260]) * 200
        return path(
          'M' + (i * 4 + 2) + ' ' + (78 - h) + 'v' + 2 * h,
          i < v * 0.9 ? 'var(--action)' : 'var(--line)',
          3,
        )
      }).join('') + path('M' + v * 3.6 + ' 9v138', '#167de8', 2),
    )
    out((v * 0.03).toFixed(2) + ' s')
    if (audio?.state !== 'running') return
    const buf = audio.createBuffer(1, 480, 8000)
    buf.copyToChannel(
      Float32Array.from(samples.slice(Math.floor(v * 235), Math.floor(v * 235) + 480)),
      0,
    )
    const node = audio.createBufferSource()
    node.buffer = buf
    node.connect(audio.destination)
    node.start()
  }
  const r = demo(range('Waktu|Time', 100, 35, show))
  drag(stage, (x) => change(r, x / 3.6))
  btn('Suara|Sound', async (b, e) => {
    if (!e.isTrusted) return
    if (audio) {
      await audio.close()
      audio = null
    } else {
      audio = new AudioContext()
      await audio.resume()
    }
    b.ariaPressed = String(!!audio)
  })
  window.addEventListener('pagehide', () => audio?.close())
  show(35)
}
