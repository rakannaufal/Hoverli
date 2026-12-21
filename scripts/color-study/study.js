const byId = (id) => document.getElementById(id)
const size = 24
const search = byId('search')
const results = byId('results')
const engine = byId('engine')
const frame = byId('frame')
const aliases = window.studyAliases
let current
let locale
let page = 0
let scope = 'all'
const series = byId('series')
const families = window.studyFamilies
let matches = []
const label = (id, en) => (locale === 'id' ? id : en)
const terms = lessons.map((row) =>
  [
    row.key,
    row.pilot,
    row.section,
    families[row.series],
    row.cue,
    row.name,
    ...row.id,
    ...row.en,
    row.palette,
    ...row.engines.flat(),
    ...(aliases[row.key] || []),
  ]
    .join(' ')
    .toLowerCase(),
)
function showResults() {
  const total = Math.ceil(matches.length / size)
  byId('status').textContent = matches.length
    ? matches.length.toLocaleString(locale) + ' ' + label('demo', 'demos')
    : label('Tidak ada hasil. Coba nama atau ID lain.', 'No results. Try a different name or ID.')
  byId('position').textContent = total ? page + 1 + ' / ' + total : ''
  byId('next').disabled = page + 1 >= total
  byId('prev').disabled = page === 0
  results.replaceChildren()
  for (const row of matches.slice(page * size, (page + 1) * size)) {
    const link = document.createElement('a')
    link.href = '#' + locale + '/' + row.key
    link.textContent = row.name
    const subtitle = document.createElement('small')
    subtitle.textContent = (row.pilot || row.section || row.key) + ' · ' + row[locale][0]
    link.append(subtitle)
    if (row === current) link.setAttribute('aria-current', 'page')
    results.append(link)
  }
  const selected = results.querySelector('[aria-current]')
  results.scrollLeft = selected ? selected.offsetLeft - results.offsetLeft : 0
  results.scrollTop = selected ? selected.offsetTop - results.offsetTop : 0
}
function filter(selected = false) {
  const tokens = search.value.toLowerCase().trim().split(/\s+/)
  const phrase = tokens.join(' ')
  matches = lessons.filter(
    (row, i) =>
      (scope === 'all' || (scope === 'pilots' ? row.pilot : row.series)) &&
      (!series.value || row.series === series.value) &&
      tokens.every((token) => terms[i].includes(token)),
  )
  const direct = (row) => {
    if (row.key === phrase || row.pilot?.toLowerCase() === phrase) return 3
    if (aliases[row.key]?.some((a) => a.toLowerCase() === phrase)) return 2
    return row.name.toLowerCase() === phrase ? 1 : 0
  }
  if (phrase) matches.sort((a, b) => direct(b) - direct(a))
  page = selected ? Math.max(0, Math.floor(matches.indexOf(current) / size)) : 0
  showResults()
}
function play() {
  const root = 'demo/' + locale + '/' + current.key + '/' + engine.value + '/'
  byId('open').href = root + 'index.html'
  byId('zip').href = root + current.key + '.zip'
  const offline = location.protocol === 'file:'
  frame.hidden = offline
  byId('replay').hidden = offline
  byId('fallback').hidden = !offline
  if (offline) {
    byId('fallback').textContent = label(
      'Berkas lokal. Pilih Buka penuh untuk mencoba demo.',
      'Local file. Select Open demo to try it.',
    )
    return
  }
  frame.title = current.name + ' · ' + current[locale][0]
  frame.src = root + 'index.html'
}
function view() {
  const [language, id] = location.hash.slice(1).split('/')
  const row = lessons.find((x) => x.key === id) || lessons[0]
  const previous = current === row ? engine.value : ''
  current = row
  const next = language === 'en' ? 'en' : 'id'
  if (locale !== next) {
    locale = next
    document.documentElement.lang = locale
    document.title = 'Hoverli · ' + label('Studi galeri V8', 'V8 gallery study')
    const copy = {
      edition: ['Galeri V8', 'Gallery V8'],
      all: ['Semua', 'All'],
      drafts: ['Baru', 'New'],
      pilots: ['Prototipe', 'Prototypes'],
      label: ['Cari demo', 'Find a demo'],
      prev: ['Sebelumnya', 'Previous'],
      next: ['Berikutnya', 'Next'],
      replay: ['Ulangi', 'Replay'],
      open: ['Buka penuh', 'Open demo'],
      zip: ['Unduh ZIP', 'Download ZIP'],
      lang: ['English', 'Indonesia'],
    }
    for (const [key, pair] of Object.entries(copy)) byId(key).textContent = label(...pair)
    engine.setAttribute('aria-label', label('Teknologi', 'Technology'))
    const selectedFamily = series.value
    series.setAttribute('aria-label', label('Kelompok demo baru', 'New demo family'))
    series.replaceChildren(
      new Option(label('Semua kelompok', 'All families'), ''),
      ...Object.entries(families).map(([k, n]) => new Option(k + ' · ' + label(...n.split('|')), k)),
    )
    series.value = selectedFamily
    search.placeholder = label('Nama, ciri, atau ID', 'Name, description, or ID')
    results.setAttribute('aria-label', label('Daftar demo', 'Examples'))
    filter(true)
  } else {
    const position = matches.indexOf(row)
    if (position >= 0 && Math.floor(position / size) !== page) {
      page = Math.floor(position / size)
      showResults()
    }
    results.querySelector('[aria-current]')?.removeAttribute('aria-current')
    results
      .querySelector('[href="#' + locale + '/' + row.key + '"]')
      ?.setAttribute('aria-current', 'page')
  }
  const selected = results.querySelector('[aria-current]')
  if (selected) {
    const box = selected.getBoundingClientRect(),
      area = results.getBoundingClientRect()
    if (box.top < area.top || box.bottom > area.bottom) results.scrollTop += box.top - area.top
    if (box.left < area.left || box.right > area.right) results.scrollLeft += box.left - area.left
  }
  const other = label('en', 'id')
  byId('lang').href = '#' + other + '/' + row.key
  byId('lang').lang = other
  byId('name').textContent = row.name
  const [scenario, task, where, why, risk, alt] = row[locale]
  byId('scenario').textContent = row.series
    ? [row.pilot || row.section, scenario, row.engines[0][1]].join(' · ')
    : scenario
  byId('task').textContent = task
  byId('where').textContent = label('Cocok untuk ', 'Use case · ') + where
  const notes = byId('notes')
  notes.hidden = !row.series
  notes.replaceChildren()
  if (row.series) {
    for (const [heading, content] of [
      [label('Cara kerja', 'How it works'), why],
      [label('Perhatian', 'Watch out'), risk],
      [label('Alternatif', 'Alternative'), alt],
    ]) {
      const term = document.createElement('dt')
      const detail = document.createElement('dd')
      term.textContent = heading
      detail.textContent = content
      notes.append(term, detail)
    }
  }
  engine.replaceChildren(
    ...row.engines.map(([key, title]) => new Option(title, key, false, key === previous)),
  )
  engine.hidden = row.engines.length < 2
  play()
}
search.addEventListener('input', () => filter(!search.value.trim()))
function setScope(key) {
  scope = key
  for (const option of ['all', 'drafts', 'pilots'])
    byId(option).setAttribute('aria-pressed', String(option === scope))
  filter(true)
  if (matches.length && !matches.includes(current)) location.hash = locale + '/' + matches[0].key
}
for (const key of ['all', 'drafts', 'pilots'])
  byId(key).onclick = () => {
    series.value = ''
    setScope(key)
  }
series.onchange = () => setScope(scope === 'all' && series.value ? 'drafts' : scope)
byId('prev').onclick = () => {
  if (page > 0) {
    page--
    showResults()
  }
}
byId('next').onclick = () => {
  if ((page + 1) * size < matches.length) {
    page++
    showResults()
  }
}
engine.onchange = play
byId('replay').onclick = play
window.addEventListener('hashchange', view)
view()
