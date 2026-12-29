import {
  stage,
  t,
  seq,
  div,
  el,
  btn,
  demo,
  grid,
  range,
  change,
  field,
  scroll,
  out,
  clamp,
  drag,
  draw,
  dot,
} from './ui.js'
export function J28() {
  const g = div()
  let lo = 20,
    hi = 80
  function paint() {
    draw(
      `<rect x="10" y="30" width="340" height="8" rx="4" fill="var(--line)"/><rect x="${10 + lo * 3.4}" y="30" width="${(hi - lo) * 3.4}" height="8" fill="var(--action)"/>` +
        dot(10 + lo * 3.4, 34, 10) +
        dot(10 + hi * 3.4, 34, 10),
      g,
      66,
    )
    a.value = lo
    b.value = hi
    out('Rp ' + lo + '.000 – ' + hi + '.000')
  }
  const a = demo(
      range('Min', 100, lo, (v) => {
        lo = Math.min(v, hi)
        paint()
      }),
    ),
    b = range('Max', 100, hi, (v) => {
      hi = Math.max(v, lo)
      paint()
    })
  let low
  drag(g, (x, _y, start) => {
    const n = clamp(Math.round((x - 10) / 3.4))
    if (start) low = Math.abs(n - lo) <= Math.abs(n - hi)
    change(low ? a : b, n)
  })
  paint()
}
export function J41() {
  const g = grid(5)
  let first = 0,
    last = 0
  const days = seq(15, (i) => {
    const n = i + 1
    const d = btn(
      n,
      () => {
        if (!first || last || n <= first) {
          first = n
          last = 0
        } else if (first < 8 && n > 8) return out('Tanggal 8 tutup|Closed on day 8')
        else last = n
        days.forEach((b, k) => {
          b.ariaPressed = String(k + 1 >= first && k + 1 <= (last || first))
        })
        out(
          last
            ? first + '–' + last + ' · ' + (last - first) + t(' malam| nights')
            : first + t(' · pilih akhir| · choose end'),
        )
      },
      g,
    )
    d.disabled = n === 8
    return d
  })
  for (const i of [2, 5, 6, 10]) days[i].dataset.sample = ''
  out('Juni · 8 tutup|June · 8 closed')
}
export function J45() {
  const s = scroll()
  s.style.cssText =
    'height:150px;padding:50px 0;scroll-snap-type:y mandatory;gap:0;background:linear-gradient(transparent 50px,var(--soft) 50px 100px,transparent 100px)'
  const go = (i) =>
    s.scrollTo({
      top: i * 50,
      behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
    })
  seq(12, (i) => {
    const e = btn(String(5 * i).padStart(2, '0'), () => go(i), s)
    e.style.cssText =
      'scroll-snap-align:center;height:50px;border:0;background:transparent;font-size:1.3rem;color:var(--ink)'
  })
  s.onscroll = () => out(5 * Math.round(s.scrollTop / 50) + t(' menit| min'))
  s.onscroll()
  demo(btn('+ 15', () => go((Math.round(s.scrollTop / 50) + 3) % 12)))
  btn('− 5', () => go(Math.max(0, Math.round(s.scrollTop / 50) - 1)))
}
export function J48() {
  const canvas = el('canvas')
  canvas.width = 240
  canvas.height = 86
  const c = canvas.getContext('2d')
  for (let i = 0; i < 240; i++) {
    c.fillStyle = 'hsl(' + (188 + i / 5) + ' 80% ' + (30 + i / 5) + '%)'
    c.fillRect(i, 0, 1, 86)
  }
  c.globalCompositeOperation = 'destination-out'
  c.globalAlpha = 0.52
  c.beginPath()
  c.arc(180, 38, 32, 0, 7)
  c.fill()
  const box = div('flex')
  function pick(x, y) {
    x = clamp(x, 1, 238)
    y = clamp(y, 1, 84)
    box.replaceChildren()
    const matrix = grid(3, box)
    const pixels = c.getImageData(x - 1, y - 1, 3, 3).data
    seq(9, (i) => {
      const v = pixels.slice(i * 4, i * 4 + 4),
        cell = div('', matrix)
      cell.style.cssText = `width:16px;height:16px;border-radius:3px;background:rgba(${v[0]},${v[1]},${v[2]},${v[3] / 255});${i === 4 ? 'outline:2px solid var(--ink)' : ''}`
    })
    el(
      'b',
      box,
      '',
      '#' + Array.from(pixels.slice(16, 20), (v) => v.toString(16).padStart(2, '0')).join(''),
    )
    out('X ' + x + ' · Y ' + y + ' · α ' + Math.round(pixels[19] / 2.55) + '%')
  }
  drag(canvas, (x, y) => pick(Math.round((x * 2) / 3), Math.round((y * 86) / 156)))
  demo(range('X', 238, 30, (v) => pick(v, 40), 1))
  pick(30, 40)
}
export function J72() {
  let cm = 100,
    inch = false
  const input = field(
    'Panjang|Length',
    100,
    (v) => {
      cm = Number(v) * (inch ? 2.54 : 1)
      show(false)
    },
    stage,
    'number',
  )
  function show(set = true) {
    if (set) input.value = Number((cm / (inch ? 2.54 : 1)).toFixed(5))
    out((inch ? 'in' : 'cm') + ' · ' + t('Acuan|Base') + ' ' + Number(cm.toFixed(6)) + ' cm')
  }
  demo(
    btn('cm / in', () => {
      inch = !inch
      show()
    }),
  )
  show()
}
export function J77() {
  const editor = div('well')
  editor.contentEditable = 'true'
  editor.ariaLabel = t('Komentar|Comment')
  editor.textContent = t('Hai @|Hi @')
  const options = grid(2)
  editor.oninput = () => {
    options.hidden = !editor.textContent.includes('@')
    out([...editor.querySelectorAll('b')].map((x) => x.dataset.uid).join(', '))
  }
  for (const uid of ['D17', 'K26'])
    btn(
      'Ayu · ' + uid,
      () => {
        const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT)
        let n = walker.nextNode()
        while (n && (!n.data.includes('@') || n.parentElement.closest('b'))) n = walker.nextNode()
        if (!n) return
        const tail = n.splitText(n.data.indexOf('@'))
        tail.deleteData(0, 1)
        const chip = el('b', editor, 'mark', '@Ayu')
        chip.contentEditable = 'false'
        chip.dataset.uid = uid
        tail.before(chip)
        options.hidden = true
        out(uid)
        editor.focus()
      },
      options,
    )
  demo(options.children[1])
  demo(
    btn('Tulis ulang|Rewrite', () => {
      editor.textContent = t('Hai @|Hi @')
      editor.oninput()
    }),
  )
}
export function J78() {
  const box = div('grid')
  function reset() {
    box.replaceChildren()
    const input = field('Blok|Block', '/', (v) => (menu.hidden = !v.startsWith('/')), box)
    const menu = btn(
      '/ ' + t('Sisipkan tabel|Insert table'),
      () => {
        const g = grid(2, box)
        seq(4, (i) => field('Sel|Cell', ['Lago', '12', 'Nusa', '08'][i], () => {}, g))
        menu.remove()
        input.remove()
        g.firstChild.focus()
      },
      box,
    )
    menu.dataset.sample = ''
  }
  demo(btn('Ulangi|Reset', reset))
  reset()
}
export function J81() {
  const top = grid(2),
    numerator = field('Pembilang|Numerator', '1', show, top, 'number'),
    lower = div('grid', top)
  lower.style.borderLeft = '2px solid var(--line)'
  const b = field('Penyebut|Denominator', '2', show, lower, 'number'),
    c = field('Pembagi|Divisor', '3', show, lower, 'number')
  c.style.borderTop = '2px solid var(--action)'
  c.hidden = true
  function show() {
    const val = +numerator.value / (+b.value / (c.hidden ? 1 : +c.value))
    if (!numerator.value || !b.value || (!c.hidden && !c.value))
      return out('Lengkapi angka|Fill in all numbers')
    if (!Number.isFinite(val) || (!c.hidden && !+c.value))
      return out('Pembagi tidak boleh nol|Cannot divide by zero')
    out((c.hidden ? 'a / b = ' : 'a / (b / c) = ') + val.toFixed(3))
  }
  ;[numerator, b, c].forEach((e, i) => {
    e.onkeydown = (v) => {
      if (['ArrowDown', 'ArrowUp'].includes(v.key)) {
        v.preventDefault()
        ;[numerator, b, c][clamp(i + (v.key === 'ArrowUp' ? -1 : 1), 0, c.hidden ? 1 : 2)].focus()
      }
    }
  })
  demo(
    btn('± ' + t('Pecahan|Fraction'), () => {
      c.hidden = !c.hidden
      show()
    }),
  )
  show()
}
export function J100() {
  let linked = false
  el('b', stage, '', 'Pengiriman|Shipping')
  const a = field('Pengiriman|Shipping', 'Solo', sync)
  el('b', stage, '', 'Tagihan|Billing')
  const b = field('Tagihan|Billing', 'Bandung', () => {})
  function sync() {
    if (linked) b.value = a.value
    b.readOnly = linked
  }
  demo(
    btn('Samakan|Link', (e) => {
      linked = !linked
      e.ariaPressed = String(linked)
      sync()
    }),
  )
  demo(btn('Pindah|Move', () => change(a, a.value === 'Solo' ? 'Bogor' : 'Solo')))
}
export function J115() {
  const scores = [0, 0, 0],
    rows = ['Layanan|Service', 'Kecepatan|Speed', 'Kemasan|Packaging'].map((l, i) => {
      const r = div('entry')
      el('b', r, '', l)
      seq(3, (k) => {
        const b = btn(
          k + 1,
          () => {
            scores[i] = k + 1
            ;[...r.querySelectorAll('button')].forEach((e, j) => {
              e.ariaPressed = String(j === k)
            })
            r.classList.remove('mark')
          },
          r,
        )
        b.ariaLabel = t(l) + ' ' + (k + 1)
        if (k === i) b.dataset.sample = ''
      })
      return r
    })
  demo(
    btn('Kirim|Submit', () => {
      rows.forEach((r, i) => {
        r.classList.toggle('mark', !scores[i])
      })
      out(scores.includes(0) ? 'Lengkapi baris bertanda|Complete the marked rows' : scores.join(' / '))
    }),
  )
}
export function J970() {
  const draft = field('Draf|Draft', 'npm run ', () => {})
  const query = field('Cari|Search', 'git', () => {
    i = 0
    show()
  })
  const result = div('entry')
  let i = 0
  function show() {
    const items = ['git status', 'npm run check', 'git log', 'git diff'].filter((s) =>
      s.includes(query.value),
    )
    result.textContent = items[i % items.length] || t('Tidak ada hasil|No matches')
    recall.disabled = !items.length
  }
  demo(
    btn('Lebih lama|Older', () => {
      i++
      show()
    }),
  )
  let old = draft.value
  const recall = btn('Ambil|Recall', () => {
    old = draft.value
    draft.value = result.textContent
  })
  btn('Batal|Cancel', () => (draft.value = old))
  show()
}
