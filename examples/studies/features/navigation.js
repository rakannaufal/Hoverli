import {
  t,
  el,
  div,
  out,
  btn,
  reduced,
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
  select,
  input,
} from './kit.js'
export function H62() {
  let pos = 0,
    chosen = 18
  const page = div('viewport')
  const status = note('Foto · Bali · 21 hasil|Photos · Bali · 21 results')
  function list() {
    page.replaceChildren()
    seq(21, (n) => {
      const b = btn(
        'Bali · ' + (n + 1),
        () => {
          pos = page.scrollTop
          chosen = n + 1
          page.replaceChildren()
          art(page, 2)
          set(status, 'Bali · ' + chosen)
          page.scrollTop = 0
          set(back, 'Kembali ke hasil|Return to results')
          back.onclick = () => {
            list()
            page.scrollTop = pos
            page.children[chosen - 1].focus({ preventScroll: true })
          }
        },
        page,
      )
      b.className = 'choice'
    })
    set(status, 'Foto · Bali · 21 hasil|Photos · Bali · 21 results')
    set(back, 'Buka #' + chosen + '|Open #' + chosen)
    back.onclick = () => page.children[chosen - 1].click()
  }
  const back = go('', () => {})
  list()
  page.scrollTop = 16 * 44
}
export function H28() {
  let history = ['Bali', 'Lombok', 'Flores']
  const g = row()
  const latest = note('')
  const open = go('Buka Flores|Open Flores', () => visit('Flores'))
  const drop = btn('Hapus terbaru|Remove latest', () => {
    history.shift()
    render()
  })
  function visit(s) {
    history = [s, ...history.filter((x) => x !== s)]
    render()
  }
  function render() {
    g.replaceChildren()
    history.forEach((x) => {
      btn(x, () => visit(x), g)
    })
    drop.disabled = !history.length
    set(latest, history.join(' · ') || 'Riwayat kosong|No recent items')
    const next = history.at(-1) || 'Flores'
    set(open, t('Buka |Open ') + next)
    open.onclick = () => visit(next)
  }
  render()
}
export function H59() {
  const parts = ['Rute|Route', 'Biaya|Costs', 'Bekal|Packing']
  const list = scroll()
  const link = input('Tautan|Link', '#costs', () => {})
  link.readOnly = true
  parts.forEach((s, i) => {
    const id = ['route', 'costs', 'packing'][i]
    const b = btn(
      '# ' + t(s),
      () => {
        link.value = '#' + id
        jump()
      },
      list,
    )
    b.id = id
  })
  function jump() {
    const node = document.getElementById(link.value.slice(1))
    node.focus()
    out(node.textContent)
  }
  go('Buka bagian|Open section', jump)
  btn('Salin|Copy', async () => {
    link.select()
    try {
      await navigator.clipboard.writeText(link.value)
      out('Tersalin|Copied')
    } catch {
      out('Salin teks terpilih|Copy the selection')
    }
  })
}
export function H52() {
  const tabs = div('wide')
  const sheet = note('')
  const items = [
    'Ringkasan|Overview',
    'Lampiran|Files',
    'Anggota|Members',
    'Tugas|Tasks',
    'Riwayat|History',
    'Jadwal|Schedule',
  ]
  let at = 0
  function show(i) {
    at = i
    Array.from(tabs.children).forEach((b, j) => {
      b.setAttribute('aria-pressed', String(i === j))
    })
    const b = tabs.children[i]
    tabs.scrollLeft = b.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - b.clientWidth) / 2
    set(
      sheet,
      [
        'Bali · 3 hari|Bali · 3 days',
        'bali.pdf',
        'Dina, Rafi',
        'Pesan tiket|Book tickets',
        '12 Jun · Rafi',
        '15 Jun · 08.30',
      ][i],
    )
  }
  items.forEach((s, i) => {
    const b = btn(s, () => show(i), tabs)
    b.onkeydown = (e) => {
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
        const n = (i + (e.key === 'ArrowLeft' ? 5 : 1)) % 6
        tabs.children[n].focus()
        show(n)
      }
    }
  })
  show(0)
  go('Ujung lain|Opposite end', () => show(at === 5 ? 0 : 5))
}
export function H91() {
  const panel = box()
  const urls = ['https://example.org/docs', 'https://example.net/map', 'https://example.org/guide']
  let pos = 0
  function inspect(i) {
    panel.replaceChildren()
    const u = new URL(urls[i]),
      external = u.origin !== new URL(urls[0]).origin
    el('strong', panel, '', t(['Panduan|Documentation', 'Peta ↗|Map ↗', 'Rute|Routes'][i]))
    txt(u.host + u.pathname, panel)
    out(external ? 'Situs lain · simulasi|External site · simulation' : 'Situs saat ini|Same website')
  }
  inspect(pos)
  go('Periksa tujuan berikut|Inspect next destination', () => {
    pos = (pos + 1) % 3
    inspect(pos)
  })
}
export function H65() {
  const current = note('1 / 60')
  const e = input('Nomor halaman|Page number', '42', () => {})
  e.inputMode = 'numeric'
  const apply = go('Buka halaman|Go to page', () => {
    const n = Number(e.value)
    if (!Number.isInteger(n) || n < 1 || n > 60) {
      out('Pilih 1–60|Choose 1–60')
      e.focus()
      return
    }
    set(current, n + ' / 60')
    out(n * 10 - 9 + '–' + n * 10 + ' · 600')
  })
  e.onkeydown = (ev) => {
    if (ev.key === 'Enter') apply.click()
  }
}
export function H79() {
  const menu = row()
  let buffer = '',
    last = 0,
    at = 0
  const items = ['Bali', 'Bandung', 'Lombok', 'Solo']
  function find(q) {
    const i = items.findIndex((s) => s.toLowerCase().startsWith(q))
    if (i < 0) return out('Tidak cocok|No match')
    at = i
    menu.children[i].focus()
    out(q + ' · ' + items[i])
  }
  items.forEach((s) => {
    const b = btn(s, () => out(t('Pilihan · |Selected · ') + s), menu)
    b.onkeydown = (e) => {
      if (!/^[a-z]$/i.test(e.key) || e.metaKey || e.ctrlKey) return
      const now = Date.now()
      buffer = (now - last > 900 ? '' : buffer) + e.key.toLowerCase()
      last = now
      find(buffer)
    }
  })
  go('Coba awalan|Try a prefix', () => find(at === 2 ? 'ban' : 'lo'))
}
export function H60() {
  const link = note('/bag/42?tab=reviews')
  const content = box()
  function open() {
    const tab = new URLSearchParams(link.textContent.split('?')[1]).get('tab')
    content.replaceChildren()
    el('strong', content, '', 'No. 42')
    txt(tab === 'reviews' ? 'Ulasan · 12|Reviews · 12' : 'Ukuran · 32 cm|Size · 32 cm', content)
  }
  select(['Ulasan|Reviews', 'Ukuran|Size'], (i) => {
    set(link, '/bag/42?tab=' + (i ? 'size' : 'reviews'))
    set(content, 'Siap dibuka|Ready to open')
  })
  go('Buka tautan lokal|Open local link', open)
}
export function A08() {
  const view = div('viewport')
  view.tabIndex = 0
  const head = note('Catatan perjalanan|Travel notes', view)
  Object.assign(head.style, {
    position: 'sticky',
    top: '0',
    transition: reduced.matches ? 'none' : 'transform .19s',
  })
  seq(9, (i) => line(view, t('Hari |Day ') + (i + 1), ['Bali', 'Lombok', 'Flores'][i % 3]))
  let last = 0
  view.onscroll = () => {
    head.style.transform = view.scrollTop > last && view.scrollTop > 44 ? 'translateY(-115%)' : ''
    last = view.scrollTop
  }
  go('Gulir daftar|Scroll list', () => (view.scrollTop = view.scrollTop > 92 ? 45 : 134))
}
