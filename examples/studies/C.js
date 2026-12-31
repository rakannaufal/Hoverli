import { btn, div, demo, line, out, t, tabs, bar, width, stage, animate, reduced, el } from './ui.js'
export function C07() {
  let fail = true,
    liked = false
  const count = div('big tile')
  function draw() {
    count.textContent = liked ? '♥ 129' : '♡ 128'
  }
  tabs(['Ditolak|Reject', 'Diterima|Accept'], (i) => (fail = !i))
  demo(
    btn('Suka|Like', (e) => {
      const rollback = fail
      liked = !liked
      draw()
      e.disabled = true
      out('Menyimpan…|Saving…')
      setTimeout(() => {
        if (rollback) liked = !liked
        draw()
        e.disabled = false
        e.ariaPressed = String(liked)
        out(rollback ? 'Gagal · hitungan dipulihkan|Failed · count restored' : 'Tersimpan|Saved')
      }, 650)
    }),
  )
  draw()
}
export function C38() {
  let read = 1,
    n = 3
  function show() {
    stage.replaceChildren()
    for (let i = Math.max(0, read - 1); i < Math.min(n, read + 3); i++) {
      if (i === read) div('mark tile', stage, 'Belum dibaca|Unread')
      line(stage, '#' + (i + 1), ['Ayu', 'Danu', 'Mira'][i % 3])
    }
    out(n - read + t(' belum dibaca| unread'))
  }
  demo(
    btn('Pesan baru|New message', () => {
      n++
      show()
    }),
  )
  demo(
    btn('Baca satu|Read one', () => {
      read = Math.min(n, read + 1)
      show()
    }),
  )
  show()
}
export function C47() {
  const data = [2, 1]
  function show() {
    stage.replaceChildren()
    data.forEach((n, i) => {
      const l = line(stage, ['Atlas', 'Lago'][i], n + t(' balasan| replies'), n > 0)
      btn(
        'Baca|Read',
        () => {
          data[i]--
          show()
        },
        l,
      ).disabled = !n
    })
    out(
      data.reduce((a, b) => a + b) +
        t(' balasan · | replies · ') +
        data.filter(Boolean).length +
        t(' grup| groups'),
    )
  }
  data.forEach(
    (_, i) =>
      void demo(
        btn(['+ Atlas', '+ Lago'][i], () => {
          data[i]++
          show()
        }),
      ),
  )
  show()
}
export function C40() {
  const active = new Map(),
    bubble = div('well big')
  function update() {
    bubble.textContent = active.size
      ? [...active.keys()].join(' + ') + t(' mengetik| typing')
      : t('Percakapan|Conversation')
    if (!active.size) return
    const dots = el('span', bubble)
    dots.ariaHidden = 'true'
    for (let i = 0; i < 3; i++) {
      const dot = el('span', dots, '', '.')
      dot.style.display = 'inline-block'
      if (!reduced.matches)
        dot.animate(
          [{ transform: 'none' }, { transform: 'translateY(-0.18em)' }, { transform: 'none' }],
          { duration: 680, delay: i * 110, iterations: 4 },
        )
    }
  }
  reduced.addEventListener('change', update)
  for (const name of ['Ayu', 'Lio'])
    demo(
      btn(name, (e) => {
        function stop() {
          clearTimeout(active.get(name))
          active.delete(name)
          e.ariaPressed = 'false'
          update()
        }
        if (active.has(name)) return stop()
        active.set(name, setTimeout(stop, 3000))
        e.ariaPressed = 'true'
        update()
      }),
    )
  update()
}
export function C970() {
  const real = bar(),
    soft = bar()
  let last = 0,
    n = 0,
    stop
  const samples = [0, 38, 62, 98, 100]
  function show() {
    stop?.()
    const next = samples[n]
    width(real, next)
    stop = animate(640, (x) => {
      last += (next - last) * x
      const shown = x === 1 ? next : Math.floor(last)
      width(soft, shown)
      out(t('Paket|Packet') + ' ' + next + '% · ' + t('Tampilan|Display') + ' ' + shown + '%')
    })
  }
  demo(
    btn('Paket baru|Next packet', (e) => {
      n = (n + 1) % samples.length
      e.textContent = t(
        n === 3 ? 'Konfirmasi|Confirm' : n === 4 ? 'Ulangi|Restart' : 'Paket baru|Next packet',
      )
      show()
    }),
  )
  show()
}
