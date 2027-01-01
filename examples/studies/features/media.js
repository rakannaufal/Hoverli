import {
  t,
  stage,
  el,
  div,
  out,
  btn,
  range,
  scene,
  reduced,
  change,
  art,
  row,
  box,
  txt,
  set,
  go,
  select,
} from './kit.js'
function player(setup) {
  const screen = div('visual')
  screen.innerHTML =
    '<svg viewBox="0 0 360 156" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    scene() +
    '</svg>'
  const caption = txt('', screen, 'caption')
  const video = screen.firstElementChild
  const group = row()
  let time = 0,
    speed = 1,
    playing = false,
    timer = 0,
    previous = 0
  const play = btn('Putar|Play', () => run(!playing), group)
  const seek = range('Detik|Seconds', 24, 0, paint, 0, group, 0.1)
  const clock = el('b', group)
  const state = {
    caption,
    run,
    paint,
    rate: (n) => (speed = n),
    get time() {
      return time
    },
    get playing() {
      return playing
    },
    tick: () => {},
    update: () => {},
  }
  function paint(value) {
    time = Math.max(0, Math.min(24, value))
    seek.value = time
    clock.textContent = Math.floor(time) + ' / 24'
    video.lastElementChild.setAttribute('transform', 'translate(' + time * 12 + ' 0)')
    video.style.transform = 'scale(' + (1 + time / 120) + ')'
    state.update(time)
  }
  function tick(now) {
    if (!playing) return
    paint(time + ((now - previous) * speed) / 1000)
    previous = now
    state.tick(time)
    if (time >= 24) run(false)
    else if (playing) timer = requestAnimationFrame(tick)
  }
  function run(on) {
    cancelAnimationFrame(timer)
    playing = on
    set(play, on ? 'Jeda|Pause' : 'Putar|Play')
    if (on) {
      if (time === 24) paint(0)
      previous = performance.now()
      timer = requestAnimationFrame(tick)
    }
  }
  function stop() {
    if (document.hidden || reduced.matches) run(false)
  }
  setup(state)
  paint(time)
  document.addEventListener('visibilitychange', stop)
  reduced.addEventListener('change', stop)
  return () => {
    run(false)
    document.removeEventListener('visibilitychange', stop)
    reduced.removeEventListener('change', stop)
  }
}
export function J108() {
  const queue = new Set([0])
  const p = row()
  const names = ['bali.svg', 'rute.svg', 'peta.svg']
  function paint() {
    p.replaceChildren()
    for (const i of queue) {
      const b = btn(
        names[i] + ' ×',
        () => {
          queue.delete(i)
          paint()
        },
        p,
      )
      b.className = 'swatch'
      b.prepend(art(b, [2, 3, 1][i], false, true))
      b.setAttribute('aria-label', t('Hapus |Remove ') + names[i])
    }
    if (!queue.size) txt('Tanpa lampiran|No attachments', p)
    out(queue.size + ' / 3')
  }
  paint()
  go('Tambah contoh|Add sample', () => {
    const i = names.findIndex((_, n) => !queue.has(n))
    if (i < 0) return out('Hapus satu lampiran|Remove an attachment')
    queue.add(i)
    paint()
  })
}
export function J109() {
  const g = row()
  const square = art(g, 2)
  square.style.flex = '1'
  square.style.height = '72px'
  const circle = art(g, 2)
  circle.style.cssText = 'width:72px;height:72px;border-radius:50%'
  let x = 0,
    z = 2
  function paint() {
    for (const e of [square, circle]) {
      e.firstElementChild.style.transform = 'translateX(' + x + '%) scale(' + z + ')'
      e.firstElementChild.setAttribute('preserveAspectRatio', 'xMidYMid slice')
    }
    out('×' + z + ' · ' + x + '%')
  }
  const r = range(
    'Posisi|Position',
    40,
    0,
    (v) => {
      x = v
      paint()
    },
    -40,
    stage,
  )
  range(
    'Zoom',
    3,
    2,
    (v) => {
      z = v
      paint()
    },
    1.8,
    stage,
    0.1,
  )
  paint()
  go('Geser|Move', () => change(r, x > 0 ? -36 : 36))
}
export function J84() {
  const p = box()
  p.tabIndex = 0
  txt('Tempel di sini · PNG / JPEG|Paste here · PNG / JPEG', p)
  const f = el('input')
  f.type = 'file'
  f.accept = 'image/png,image/jpeg'
  f.setAttribute('aria-label', t('Pilih gambar|Choose image'))
  let generation = 0
  function clear() {
    generation++
    p.replaceChildren()
  }
  async function show(file) {
    if (!file || file.size > 1000000 || !['image/png', 'image/jpeg'].includes(file.type))
      return out('Pilih PNG / JPEG ≤ 1 MB|Choose PNG / JPEG ≤ 1 MB')
    clear()
    const request = generation
    try {
      const image = await createImageBitmap(file, { resizeWidth: 300 })
      if (request === generation) {
        const canvas = el('canvas', p, 'artwork')
        canvas.width = image.width
        canvas.height = Math.min(300, image.height)
        canvas.getContext('2d').drawImage(image, 0, 0)
        canvas.setAttribute('aria-label', t('Gambar lokal|Local image'))
        out('Diproses di perangkat|On device only')
      }
      image.close()
    } catch {
      if (request === generation)
        out('Gambar tidak bisa dibuka. Coba contoh.|Image blocked. Try the sample.')
    }
  }
  f.onchange = () => show(f.files[0])
  stage.onpaste = (e) => {
    e.preventDefault()
    show(e.clipboardData?.files[0])
  }
  go('Contoh lokal|Local sample', () => {
    clear()
    art(p, 2)
    out('Bali · SVG')
  })
  return () => {
    clear()
    stage.onpaste = null
  }
}
export function E62() {
  const p = box()
  const fallback = txt('Pemandangan pegunungan Bali|Mountains of Bali', p)
  const image = el('img', p, 'artwork')
  image.alt = fallback.textContent
  const src =
    'data:image/svg+xml,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 156">' + scene() + '</svg>',
    )
  fallback.style.height = '78px'
  function paint(ok) {
    image.hidden = !ok
    fallback.hidden = ok
    set(b, ok ? 'Simulasikan gagal|Simulate failure' : 'Muat ulang|Retry')
    out(ok ? 'Foto dimuat|Loaded' : 'Deskripsi pengganti|Alternative text')
  }
  image.onload = () => paint(true)
  image.onerror = () => paint(false)
  const b = go('Simulasikan gagal|Simulate failure', () => {
    if (image.hidden) image.src = src
    else {
      paint(false)
      image.removeAttribute('src')
    }
  })
  image.src = src
}
export function E10() {
  return player((p) => {
    const labels = ['Bali', 'Batur', 'Bromo']
    const g = row()
    const buttons = labels.map((s, i) => btn(s, () => p.paint(i * 8), g))
    p.update = (time) => {
      const n = Math.min(2, Math.floor(time / 8))
      set(p.caption, labels[n])
      buttons.forEach((b, i) => {
        b.setAttribute('aria-pressed', String(n === i))
      })
    }
    go('Bab berikut|Next chapter', () => p.paint(((Math.floor(p.time / 8) + 1) % 3) * 8))
  })
}
export function E79() {
  return player((p) => {
    let i = 0
    const rates = [1, 1.5, 2, 0.5]
    const pick = select(
      rates.map((r) => r + '×'),
      (n) => {
        i = n
        p.rate(rates[n])
        set(p.caption, rates[n] + '×')
      },
    )
    go('Ubah laju dan putar|Change speed and play', () => {
      pick((i + 1) % 4)
      p.run(true)
    })
  })
}
export function E82() {
  return player((p) => {
    let lang = 0
    const lines = [
      ['Di kaki gunung', 'Angin pagi', 'Langit cerah'],
      ['By the mountain', 'Morning breeze', 'Clear skies'],
    ]
    p.update = (n) => {
      p.caption.hidden = lang === 2
      p.caption.lang = lang === 0 ? 'id' : 'en'
      set(p.caption, lines[lang]?.[Math.min(2, Math.floor(n / 8))] || '')
    }
    const pick = select(['Indonesia', 'English', 'Mati|Off'], (n) => {
      lang = n
      p.paint(p.time)
    })
    go('Ganti bahasa|Switch language', () => pick(lang === 0 ? 1 : 0))
  })
}
export function E93() {
  return player((p) => {
    let saved = 0
    p.paint(11)
    const reopen = go('Tutup tayangan|Close player', (b) => {
      if (!saved) {
        saved = p.time || 0.1
        p.run(false)
        p.paint(0)
        out(t('Terakhir · |Last position · ') + Math.round(saved) + ' s')
        set(b, 'Lanjutkan|Resume')
      } else {
        p.paint(saved)
        saved = 0
        p.run(true)
        set(b, 'Tutup tayangan|Close player')
        out('Dilanjutkan|Resumed')
      }
    })
    btn('Dari awal|From start', () => {
      saved = 0
      p.paint(0)
      p.run(true)
      set(reopen, 'Tutup tayangan|Close player')
      out('')
    })
  })
}
export function E90() {
  return player((p) => {
    let a = 4,
      b = 7,
      loop = false
    const update = () => set(p.caption, 'A ' + a + ' s · B ' + b + ' s')
    update()
    p.tick = (n) => {
      if (loop && n >= b) p.paint(a)
    }
    btn('A', () => {
      if (p.time >= b) return out('A < B')
      a = Math.floor(p.time)
      update()
    })
    btn('B', () => {
      if (p.time <= a) return out('B > A')
      b = Math.ceil(p.time)
      update()
    })
    go('Ulang A–B|Loop A–B', (e) => {
      loop = !loop
      e.setAttribute('aria-pressed', String(loop))
      if (loop) p.paint(a)
      p.run(loop)
      out(loop ? 'Aktif|On' : 'Mati|Off')
    })
  })
}
export function E94() {
  return player((p) => {
    const queue = ['Bromo', 'Batur', 'Agung']
    const next = () => {
      queue.push(queue.shift())
      p.paint(0)
      show()
    }
    const show = () => {
      set(p.caption, queue[0])
      out(queue.slice(1).join(' · '))
    }
    show()
    p.tick = (n) => {
      if (n >= 24) next()
    }
    go('Berikutnya|Skip', next)
    btn('Tukar urutan|Swap next two', () => {
      ;[queue[1], queue[2]] = [queue[2], queue[1]]
      show()
    })
  })
}
