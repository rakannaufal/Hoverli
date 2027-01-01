import {
  t,
  stage,
  el,
  div,
  out,
  btn,
  range,
  path,
  dot,
  draw,
  reduced,
  change,
  seq,
  scroll,
  line,
  art,
  row,
  box,
  txt,
  note,
  set,
  go,
  check,
  input,
  popup,
} from './kit.js'
export function A74() {
  const view = div('viewport')
  view.tabIndex = 0
  view.style.overflowAnchor = 'none'
  const top = box(view)
  txt('01 · Semeru', top)
  const picture = art(top, 2)
  picture.hidden = true
  const anchor = note('02 · Bromo', view)
  seq(4, (i) => line(view, '0' + (3 + i), ['Batur', 'Lawu', 'Merapi', 'Agung'][i]))
  view.scrollTop = anchor.offsetTop - view.offsetTop - 5
  const lock = check('Jaga posisi baca|Keep reading position', true, () => {})
  go('Ubah gambar di atas|Toggle image above', () => {
    const before = anchor.getBoundingClientRect().top
    picture.hidden = !picture.hidden
    if (lock.checked) view.scrollTop += anchor.getBoundingClientRect().top - before
    out(
      t(picture.hidden ? 'Gambar dilepas|Image removed' : 'Gambar dimuat|Image loaded') +
        ' · ' +
        Math.round(anchor.getBoundingClientRect().top - before) +
        ' px',
    )
  })
}
export function A80() {
  const page = scroll()
  seq(8, (i) => line(page, 'Bali', '0' + (i + 1)))
  page.scrollTop = 70
  const open = go('Lihat foto|Open photo', () => {
    const y = page.scrollTop
    page.style.overflow = 'hidden'
    open.removeAttribute('data-sample')
    const dlg = el('dialog')
    dlg.setAttribute('aria-label', 'Bali')
    const list = scroll(dlg)
    art(list, 2)
    seq(4, (i) => txt('Bali · ' + (i + 1), list))
    list.style.overscrollBehavior = 'contain'
    go('Tutup|Close', () => dlg.close(), dlg)
    dlg.onclose = () => {
      page.style.overflow = ''
      page.scrollTop = y
      dlg.remove()
      open.dataset.sample = ''
      out(t('Posisi daftar|List position') + ' · ' + y + ' px')
    }
    dlg.showModal()
  })
}
export function H10() {
  const skip = go(
    'Langsung ke isi|Skip to content',
    () => {
      heading.focus()
      out('Fokus di artikel|Article focused')
    },
    stage,
  )
  const menu = row()
  ;['Foto|Photos', 'Video', 'Buku|Books'].forEach((v) => {
    btn(v, () => set(heading, v), menu)
  })
  const heading = note('Artikel utama|Main article')
  heading.tabIndex = -1
  btn('Baca lagi|Read more', () => {
    set(heading, 'Jalur di lereng Bromo|A trail along Bromo')
    out('Bab 2|Chapter 2')
  })
  skip.onfocus = () => out('Pintasan tersedia|Shortcut available')
}
export function I27() {
  const g = row()
  for (let i = 1; i <= 4; i++) {
    const b = btn(
      '0' + i,
      () => {
        g.querySelector('[data-sample]')?.removeAttribute('data-sample')
        popup('Album 0' + i, 'Foto perjalanan|Travel photos', () => {
          b.focus()
          out(t('Fokus kembali ke |Focus returned to ') + i)
          b.dataset.sample = ''
        })
      },
      g,
    )
    if (i === 4) b.dataset.sample = ''
  }
  art(stage, 2)
}
export function Q49() {
  const p = box()
  el('strong', p, '', 'Bromo · 2.329 m')
  txt('Jalur timur · 4 km|Eastern trail · 4 km', p)
  const b = btn(
    'Tandai jalur|Mark trail',
    () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')),
    p,
  )
  let high = false
  go('Kontras tinggi|High contrast', (e) => {
    high = !high
    e.setAttribute('aria-pressed', String(high))
    p.style.cssText = high
      ? 'color:#001b34;background:white;border:3px solid #001b34;font-weight:800;--accent:#00315a;--button-line:#001b34;--ink:#001b34'
      : ''
    b.style.outline = high ? '2px solid #001b34' : ''
    out(high ? 'Kontras tinggi aktif|High contrast on' : 'Kontras standar|Standard contrast')
  })
}
export function Q52() {
  const p = box()
  el('strong', p, '', 'Danau Batur')
  txt('Jalur pendek menyusuri tepi danau.|The short path follows the shore.', p)
  function size(n) {
    p.style.fontSize = n + '%'
    out(n + '%')
  }
  const r = range('Huruf|Type', 200, 100, size, 100, stage, 10)
  go('Ubah ukuran|Resize', () => change(r, +r.value === 200 ? 100 : 200))
}
export function Q57() {
  const rail = div('stream')
  const msg = t('Jalur timur dibuka · Jalur barat tutup · |East trail open · West trail closed · ')
  const text = el('span', rail, '', msg.repeat(2))
  const b = go('', () => toggle(text.style.animationPlayState !== 'paused'))
  function toggle(pause) {
    text.style.animationPlayState = pause ? 'paused' : 'running'
    set(b, pause ? 'Lanjutkan|Continue' : 'Jeda|Pause')
    out(pause ? 'Dijeda|Paused' : 'Berjalan|Running')
  }
  toggle(reduced.matches)
  const update = () => toggle(reduced.matches)
  reduced.addEventListener('change', update)
  return () => reduced.removeEventListener('change', update)
}
export function Q05() {
  const breadcrumb = txt('/journal')
  const p = box()
  const h = el('h3', p, '', 'Jurnal|Journal')
  h.style.margin = '0'
  h.tabIndex = -1
  const sub = txt('3 artikel|3 stories', p)
  let detail = false
  go('Buka artikel|Open story', (b) => {
    detail = !detail
    set(b, detail ? 'Kembali|Back' : 'Buka artikel|Open story')
    set(breadcrumb, detail ? '/journal/batur' : '/journal')
    set(h, detail ? 'Batur' : 'Jurnal|Journal')
    set(sub, detail ? 'Bali · 4 km' : '3 artikel|3 stories')
    h.focus()
    out(t('Fokus · |Focus · ') + h.textContent)
  })
}
export function Q63() {
  const own = input('Pemesan|Booked by', 'Dina', () => set(b, t('Gunakan |Use ') + own.value))
  const guest = input('Peserta|Guest', '', () => out('Diubah terpisah|Edited separately'))
  guest.placeholder = t('Nama peserta|Guest name')
  const b = go('Gunakan Dina|Use Dina', () => {
    if (!own.value.trim()) return out('Isi nama pemesan|Enter a booking name')
    guest.value = own.value
    guest.focus()
    out('Peserta · ' + guest.value + '|Guest · ' + guest.value)
  })
}
export function Q56() {
  const p = box()
  function plot(grey) {
    p.style.filter = grey ? 'grayscale(1)' : 'none'
    draw(
      path('M20 94L122 38L236 78L335 24') +
        path('M20 45L122 90L236 24L335 96', 'var(--ink)').replace(
          '<path ',
          '<path stroke-dasharray="8 6" ',
        ) +
        [
          [20, 94],
          [122, 38],
          [236, 78],
          [335, 24],
        ]
          .map(([x, y]) => dot(x, y))
          .join(''),
      p,
      118,
    )
    txt(t('● Kunjungan   /   – – Pesanan|● Visits   /   – – Orders'), p)
    out(grey ? 'Skala abu-abu|Grayscale' : 'Warna|Color')
  }
  let grey = false
  plot(grey)
  go('Bandingkan|Compare', () => {
    grey = !grey
    plot(grey)
  })
}
