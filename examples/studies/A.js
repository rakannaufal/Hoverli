import {
  stage,
  t,
  scroll,
  seq,
  line,
  btn,
  demo,
  div,
  el,
  field,
  draw,
  scene,
  out,
  reduced,
} from './ui.js'
export function A75() {
  const s = scroll()
  let n = 0
  function add() {
    const follow = s.scrollHeight - s.scrollTop - s.clientHeight < 3
    line(s, '#' + ++n, t('Berkas diterima|File received') + ' · ' + n + ' KB')
    if (follow) s.scrollTop = s.scrollHeight
    out(
      follow
        ? 'Mengikuti pesan terbaru|Following latest message'
        : 'Posisi baca tetap|Reading position held',
    )
  }
  seq(8, add)
  demo(btn('Pesan baru|New message', add))
  btn('Terbaru|Latest', () => (s.scrollTop = s.scrollHeight))
}
export function A79() {
  const outer = scroll()
  outer.style.maxHeight = '205px'
  div('tile', outer, 'Artikel · 01|Article · 01')
  const inner = scroll(outer)
  inner.style.height = '100px'
  seq(8, (i) => line(inner, '#0' + (i + 1), t('Bab|Chapter') + ' ' + (i + 1)))
  seq(4, (i) => div('tile', outer, t('Artikel|Article') + ' · 0' + (i + 2)))
  let lock = false
  demo(
    btn('Kunci guliran|Contain scroll', (e) => {
      lock = !lock
      e.ariaPressed = String(lock)
      inner.style.overscrollBehavior = lock ? 'contain' : 'auto'
      out(lock ? 'Tertahan di daftar|Contained within list' : 'Terus ke artikel|Continues to article')
      inner.scrollTop = lock ? inner.scrollHeight : 0
    }),
  )
}
export function A90() {
  const s = scroll()
  const card = btn('01 · Lago', () => move(1), s)
  card.style.touchAction = 'none'
  seq(16, (i) => line(s, '#' + (i + 2), ['Nusa', 'Awan', 'Rinjani'][i % 3]))
  let timer
  function move(dir) {
    const next = dir === 1 ? card.nextElementSibling : card.previousElementSibling
    if (next) {
      if (dir > 0) next.after(card)
      else next.before(card)
      card.scrollIntoView({ block: 'nearest' })
      out(t('Posisi|Position') + ' ' + ([...s.children].indexOf(card) + 1))
    }
  }
  card.onpointerdown = (ev) => {
    ev.preventDefault()
    const ghost = card.cloneNode(true)
    ghost.style.cssText = 'position:fixed;pointer-events:none;z-index:2;opacity:.8'
    stage.append(ghost)
    const follow = (v) => {
      const r = s.getBoundingClientRect()
      ghost.style.left = r.left + 'px'
      ghost.style.top = v.clientY - 20 + 'px'
      clearInterval(timer)
      const d = v.clientY - r.top < 38 ? -1 : r.bottom - v.clientY < 38 ? 1 : 0
      if (d)
        timer = setInterval(() => {
          s.scrollTop += d * 10
        }, 55)
    }
    const stop = (v) => {
      clearInterval(timer)
      ghost.remove()
      window.removeEventListener('pointermove', follow)
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
      if (v.type === 'pointerup') {
        const dest = [...s.children].find(
          (e) => e !== card && e.getBoundingClientRect().bottom > v.clientY,
        )
        s.insertBefore(card, dest ?? null)
        out(t('Posisi|Position') + ' ' + ([...s.children].indexOf(card) + 1))
      }
    }
    window.addEventListener('pointermove', follow)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
    follow(ev)
  }
  demo(btn('Turun|Down', () => move(1)))
  btn('Naik|Up', () => move(-1))
}
export function A71() {
  const s = scroll()
  const fields = ['Nama|Name', 'Kota|City', 'Proyek|Project', 'Peran|Role', 'Tim|Team'].map((l, i) => {
    const label = el('label', s, '', l)
    label.style.display = 'grid'
    return field(
      l,
      ['Ayu', 'Solo', '', 'Editor', ''][i],
      (_, x) => x.removeAttribute('aria-invalid'),
      label,
    )
  })
  demo(
    btn('Kirim|Submit', () => {
      const f = fields.find((x) => !x.value.trim())
      if (!f) return out('Data lengkap|All fields complete')
      f.focus()
      f.setAttribute('aria-invalid', 'true')
      out(t('Lengkapi|Complete') + ' ' + f.getAttribute('aria-label'))
    }),
  )
  btn('Isi contoh|Fill example', () => {
    const f = fields.find((x) => !x.value.trim())
    if (f) {
      f.value = 'Nusa'
      f.removeAttribute('aria-invalid')
      f.focus()
    }
  })
}
export function A64() {
  const s = scroll()
  s.style.maxHeight = '155px'
  s.style.scrollSnapType = 'y mandatory'
  const clips = seq(2, (i) => {
    const e = div('', s)
    e.style.cssText = 'height:150px;scroll-snap-align:start'
    draw(scene(), e)
    e.querySelector('svg').style.filter = i ? 'hue-rotate(-20deg)' : 'none'
    const a = e
      .querySelector('g')
      .animate([{ transform: 'translateX(0)' }, { transform: 'translateX(255px)' }], {
        duration: i ? 2500 : 4200,
        iterations: Infinity,
        direction: 'alternate',
      })
    a.pause()
    return a
  })
  let playing = false
  function sync() {
    const n = Math.round(s.scrollTop / 155)
    clips.forEach((a, i) => {
      if (i === n && playing && !reduced.matches) a.play()
      else a.pause()
    })
    out((n ? '02 · ' : '01 · ') + t(playing && !reduced.matches ? 'Berjalan|Playing' : 'Jeda|Paused'))
  }
  s.onscroll = sync
  const play = demo(
    btn('Putar|Play', (e) => {
      if (reduced.matches) {
        const clip = clips[Math.round(s.scrollTop / 155)]
        clip.currentTime += 500
        out((clip.currentTime / 1000).toFixed(1) + ' s')
        return
      }
      playing = !playing
      e.textContent = t(playing ? 'Jeda|Pause' : 'Putar|Play')
      sync()
    }),
  )
  demo(btn('Adegan lain|Next scene', () => (s.scrollTop = s.scrollTop > 60 ? 0 : 155)))
  function motionPreference() {
    playing = false
    play.textContent = t(reduced.matches ? '+ 0,5 detik|+ 0.5 seconds' : 'Putar|Play')
    sync()
  }
  reduced.addEventListener('change', motionPreference)
  motionPreference()
}
export function A81() {
  const s = scroll()
  seq(11, (i) => line(s, t('Bagian|Section') + ' ' + (i + 1), '0' + ((i % 5) + 1)))
  s.onscroll = () => {
    const up = s.scrollTop > 1,
      down = s.scrollTop + s.clientHeight < s.scrollHeight - 1
    s.style.boxShadow = [up ? '0 -8px 10px -8px #095f9299' : '', down ? '0 8px 10px -8px #095f9299' : '']
      .filter(Boolean)
      .join(',')
    out(t(up && down ? 'Dua arah|Both ways' : up ? 'Ke atas|Above' : 'Ke bawah|Below'))
  }
  s.onscroll()
  demo(
    btn(
      'Gulir|Scroll',
      () => (s.scrollTop = s.scrollTop + s.clientHeight >= s.scrollHeight - 1 ? 0 : s.scrollTop + 130),
    ),
  )
}
