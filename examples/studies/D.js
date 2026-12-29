import { t, stage, el, div, btn, range, demo, field, out, seq, change, line, scroll } from './ui.js'
export function D07() {
  const title = div(
    'big well',
    stage,
    'Peta perjalanan menuju pesisir utara di pagi hari|A walk along the northern coastline at dawn',
  )
  title.style.maxWidth = '15ch'
  demo(
    btn('Seimbangkan|Balance', (e) => {
      const on = title.style.textWrap !== 'balance'
      title.style.textWrap = on ? 'balance' : 'wrap'
      e.ariaPressed = String(on)
      out(title.style.textWrap)
    }),
  )
}
export function D60() {
  const box = div('well big')
  box.lang = 'ja'
  box.style.lineHeight = 2
  box.innerHTML = seq(
    5,
    (i) =>
      '<ruby>' +
      ['海', '空', '山', '川', '森'][i] +
      '<rt>' +
      ['うみ', 'そら', 'やま', 'かわ', 'もり'][i] +
      '</rt></ruby>',
  ).join('　')
  demo(
    btn('Pelafalan|Pronunciation', () => {
      for (const e of box.querySelectorAll('rt')) e.hidden = !e.hidden
    }),
  )
  range('Lebar|Width', 100, 100, (v) => (box.style.width = v + '%'), 68)
}
export function D75() {
  const example = div('well big')
  let isolate = false
  function show() {
    example.innerHTML = 'Lago · ' + (isolate ? '<bdi>ليلى</bdi>' : 'ليلى') + ' 120 · € 45'
    out(isolate ? 'bdi · isolate' : 'inline')
  }
  demo(
    btn('Isolasi|Isolate', (e) => {
      isolate = !isolate
      e.ariaPressed = String(isolate)
      show()
    }),
  )
  show()
}
export function D81() {
  const segmenter = new Intl.Segmenter(),
    sample = 'Amé 👩‍👧'
  const input = field('Teks|Text', sample, update)
  function update() {
    out(
      [...segmenter.segment(input.value)].length +
        t(' karakter · | characters · ') +
        Array.from(input.value).length +
        t(' titik kode| code points'),
    )
  }
  demo(
    btn('Hapus satu|Delete one', () => {
      const last = [...segmenter.segment(input.value)].at(-1)
      change(input, last ? input.value.slice(0, last.index) : sample)
    }),
  )
  btn('Ulangi|Reset', () => change(input, sample))
  update()
}
export function D87() {
  const s = scroll()
  let source
  for (const l of ['Luas pulau|Island area', 'Tinggi bukit|Hill elevation']) {
    const b = btn(
      t(l) + ' [1]',
      (e) => {
        source = e
        back.focus()
        out(e.textContent)
      },
      s,
    )
    b.style.marginBottom = '44px'
  }
  const back = btn(
    '[1] Atlas · Kembali|[1] Atlas · Return',
    () => {
      source?.focus()
      out(t('Rujukan|Reference') + ' ' + (source?.textContent || '1'))
    },
    s,
  )
  source = s.firstChild
  demo(source)
  demo(back)
  demo(s.children[1])
  demo(back)
}
export function D96() {
  const phrases = [
    'di tepi laut|at the seaside',
    'pagi yang tenang|quiet morning',
    'perahu nelayan|fishing boats',
  ].map(t)
  const p = div('well')
  p.textContent = phrases.join(' · ')
  const address = field('Tautan|Link', '', () => {})
  address.readOnly = true
  let i = 0
  function select() {
    address.value = '#:~:text=' + encodeURIComponent(phrases[i])
    p.textContent = phrases.join(' · ')
  }
  function open() {
    p.replaceChildren()
    const phrase = decodeURIComponent(address.value.slice(9))
    for (const s of phrases) el(s === phrase ? 'mark' : 'span', p, '', s + ' ')
    out(phrase)
  }
  demo(
    btn('Pilih frasa|Select phrase', () => {
      i = (i + 1) % 3
      select()
    }),
  )
  demo(btn('Buka|Open', open))
  select()
}
export function D80() {
  const n = [0, 1, 2, 3, 11, 100]
  let index = 1,
    lang = 'ar'
  const box = div('big tile')
  function show() {
    const v = n[index],
      rule = new Intl.PluralRules(lang).select(v)
    box.lang = lang
    box.dir = 'auto'
    box.textContent =
      lang === 'ar'
        ? {
            zero: 'لا نتائج',
            one: 'نتيجة واحدة',
            two: 'نتيجتان',
            few: v + ' نتائج',
            many: v + ' نتيجةً',
            other: v + ' نتيجة',
          }[rule]
        : v + (rule === 'one' ? ' result' : ' results')
    out(v + ' · ' + rule)
  }
  demo(
    btn('Jumlah|Count', () => {
      index = (index + 1) % n.length
      show()
    }),
  )
  btn('العربية / EN', () => {
    lang = lang === 'ar' ? 'en' : 'ar'
    show()
  })
  show()
}
export function D970() {
  const title = div('well big')
  title.style.cssText = 'white-space:nowrap; overflow:auto;line-height:1.3'
  const input = field('Judul|Title', 'Danau Toba', sizeHeading)
  input.maxLength = 30
  function sizeHeading() {
    title.textContent = input.value
    let n = 50
    do {
      title.style.fontSize = n + 'px'
      if (title.scrollWidth <= title.clientWidth) break
      n--
    } while (n >= 11)
    out(title.style.fontSize)
  }
  demo(
    btn('Ganti judul|Change title', () =>
      change(
        input,
        input.value.length > 12 ? 'Danau Toba' : t('Pagi di Danau Toba|Morning at Lake Toba'),
      ),
    ),
  )
  new ResizeObserver(sizeHeading).observe(stage)
  sizeHeading()
}
export function D971() {
  let calls = 0,
    step = 0
  const input = field('Kata|Word', '', () => {})
  const match = div('entry')
  function search() {
    calls++
    match.textContent =
      input.value === '山'
        ? t('山 · Gunung|山 · Mountain')
        : input.value === '海'
          ? t('海 · Laut|海 · Sea')
          : t('Tidak ada hasil|No matches')
    out(t('Pencarian|Searches') + ' · ' + calls)
  }
  let composing = false
  input.oncompositionstart = () => (composing = true)
  input.oncompositionend = () => {
    composing = false
    search()
  }
  input.oninput = (e) => {
    if (!composing && !e.isComposing && e.inputType !== 'insertCompositionText') search()
  }
  demo(
    btn('Ketik contoh|Compose sample', () => {
      if (!step) input.dispatchEvent(new CompositionEvent('compositionstart'))
      input.value = ['y', 'や', 'やま', '山'][step]
      input.dispatchEvent(new InputEvent('input', { isComposing: true }))
      if (step === 3) input.dispatchEvent(new CompositionEvent('compositionend'))
      step = (step + 1) % 4
    }),
  )
  line(stage, '山 · yama', '海 · umi')
  out('Pencarian · 0|Searches · 0')
}
