// Independent bilingual cues. A match requires complementary observations.
// Keep these separate from exact term names and technology filters.
const synonyms: Record<string, string> = {
  tile: 'box boxes blocks block card cards kartu kotak persegi rectangle rectangles panel panels ubin tile tiles grid petak',
  glass: 'kaca glass frosted',
  clear: 'transparan tembus bening jernih translucent transparent seethrough',
  blur: 'blur blurred blurry buram kabur kabut berkabut samar',
  bg: 'background latar bg backdrop belakang',
  button: 'tombol button buttons btn controls',
  raised: 'timbul raised extruded embos embossed menonjol mencuat',
  soft: 'soft halus lembut menyatu blends blended recessed cekung',
  shadow: 'bayang bayangan shadow shadows',
  hard: 'hard harsh flat solid tegas tajam pekat offset kaku kasar',
  bright: 'neon bright bold cerah mencolok kontras terang',
  border: 'bingkai outline outlines garis border borders tepi stroke',
  thick: 'tebal hitam thick black heavy',
  variety:
    'beragam berbeda beda various unequal varying varied different mixed uneven variasi bervariasi',
  size: 'ukuran size sizes sized besar large lebar span spans merentang',
  compact: 'kecil small mungil pendek short',
  dashboard: 'dashboard dasbor mosaik mosaic bento widget widgets',
  height: 'tinggi heights height panjang tall',
  column: 'columns column kolom tersusun tumpuk stacked stack celah gaps',
  packing: 'shortest terpendek',
  photo:
    'gambar image images photo photos picture pictures foto ilustrasi video media visual objek object illustration',
  scroll:
    'scroll gulir digulir digeser scrolling menggulir bergulir digulirkan scrolls diskrol discroll skrol',
  stay: 'stick stuck sticks sticky fixed diam diem tetap menempel nempel stay stays still pinned pin berhenti tertahan terkunci freezes',
  move: 'move moves moving gerak bergerak jalan berjalan bergeser melaju lewat naik',
  slow: 'pelan lambat perlahan slowly slower slow kecepatan speed speeds delay',
  text: 'teks text tulisan kata word words copy narasi paragraf paragraph artikel letters huruf',
  header: 'header headings heading kepala judul navbar bilah navigation navigasi menu',
  table: 'table tabel spreadsheet',
  mouse: 'mouse cursor kursor penunjuk pointer',
  pull: 'ikut ngikut mengikuti ngikutin mendekat ketarik tertarik menarik magnet ditarik mendekati toward towards pull pulls pulled attracts attracted follows follow following chasing chases trails trailing',
  icon: 'ikon icon hamburger burger garis bars lines menu',
  change: 'ubah berubah ganti mengganti berganti turn turns into transforms morphs jadi menjadi becomes',
  cross: 'silang x close tutup cross',
  grey: 'abu grey gray kelabu placeholder skeleton kerangka',
  wait: 'sebelum before nunggu menunggu loading load dimuat memuat tampil loads loaded muncul konten content',
  line: 'baris sebaris line lines kalimat',
  reveal:
    'reveal appears appear emerges rises muncul keluar naik mask masker bawah bottom up behind below',
  loop: 'terus menerus berulang loop looping nonstop infinite keeps continuously repeats endless ticker',
  side: 'left right kiri kanan samping horizontal sideways across',
  drag: 'geser ngeser seret drag dragging swipe digeser perosot slider handle',
  diff: 'bandingkan membandingkan perbandingan compare comparison comparing versi versions',
  before: 'sebelum before awal asli original',
  after: 'sesudah after setelah akhir editan edited',
  ripple: 'riak gelombang ripple ripples ombak',
  click: 'click klik tekan ditekan tap pressed sentuh dipencet',
  type: 'mengetik diketik ketik ngetik typed typing types typewriter',
  scramble: 'acak random scramble scrambled acakan berantakan',
  rotate: 'rotate berputar muter spin spins spinning rotating',
  circle: 'bola lingkaran circle ring bulat titik dot',
  shine: 'berkilau kilau shimmer shine shimmering berkedip',
  tilt: 'tilt tilts miring condong menunduk',
  stack: 'menumpuk bertumpuk stacking stacks tumpukan',
  draw: 'draw draws drawing digambar menggambar terbentuk tergambar',
  progress: 'progress progres kemajuan indikator indicator',
  reading: 'baca dibaca membaca artikel read reading article',
  bar: 'garis bar bilah',
  grow: 'panjang memanjang membesar melebar terisi bertambah grows expands fills longer',
  slide: 'slide slides bergantian next berikutnya berganti carousel',
  color: 'warna colors colour color warni colorful',
  gradient: 'gradasi gradient gradients gradien',
  stagger: 'bergiliran bertahap bergantian berurutan sequential sequentially stagger staggered',
  fade: 'fade fades fading memudar menghilang pudar',
}
const vocabulary = new Map<string, string[]>()
for (const [cue, words] of Object.entries(synonyms))
  for (const word of new Set(words.split(' ')))
    vocabulary.set(word, [...(vocabulary.get(word) || []), cue])

// Each rule lists required cues, with alternatives separated by |.
const rules = [
  ['N01', 'clear|glass', 'tile|bg|blur'],
  ['N51', 'blur', 'clear|glass'],
  ['N03', 'raised', 'soft|bg|button|tile'],
  ['N03', 'soft', 'shadow', 'button|tile|bg'],
  ['N06', 'thick', 'border', 'bright|shadow|hard'],
  ['N06', 'shadow', 'hard', 'bright|border'],
  ['G36', 'tile', 'size|dashboard|compact', 'variety|dashboard|compact'],
  ['G03', 'height', 'variety|compact', 'photo|tile|column'],
  ['G03', 'column', 'variety|packing', 'photo|tile'],
  ['A05', 'slow', 'move|scroll', 'photo|bg'],
  ['A05', 'move', 'scroll', 'bg'],
  ['A01', 'photo', 'stay', 'text|scroll|move'],
  ['A02', 'header', 'stay', 'table|scroll'],
  ['A10', 'stack', 'tile', 'scroll'],
  ['A03', 'border', 'draw', 'scroll'],
  ['A09', 'progress', 'scroll'],
  ['A09', 'reading', 'bar', 'grow|progress'],
  ['C52', 'button', 'mouse', 'pull|move'],
  ['P02', 'mouse', 'pull', 'circle|photo'],
  ['B86', 'icon', 'cross', 'change|header'],
  ['C02', 'grey', 'wait', 'tile|line|text'],
  ['C26', 'shine', 'wait|grey'],
  ['C11', 'rotate', 'circle', 'wait'],
  ['C51', 'ripple', 'button|click'],
  ['C51', 'circle', 'grow', 'click'],
  ['D13', 'text', 'line', 'reveal'],
  ['D14', 'text', 'scramble'],
  ['D15', 'text|header', 'type'],
  ['D23', 'text', 'move', 'loop|side'],
  ['D23', 'text', 'scroll', 'side', 'loop'],
  ['E01', 'before', 'after', 'photo|drag|diff'],
  ['E01', 'diff', 'drag', 'photo|tile'],
  ['E11', 'photo', 'slide', 'drag|side'],
  ['O02', 'tilt', 'mouse', 'tile|photo'],
  ['N08', 'color', 'gradient', 'bg|soft'],
  ['B09', 'stagger', 'reveal', 'tile|photo'],
  ['B61', 'fade', 'reveal'],
] as const

export function describedPatterns(query: string): string[] {
  if (!query.includes(' ')) return []
  const cues = new Set<string>()
  const words = query
    .replace(
      /\b(tidak|gak|ga|nggak|tak|not|doesn t|doesnt|never)\s+(ikut\s+)?(bergerak|gerak|naik|move|moves|moving|leave|leaves)\b/g,
      'still',
    )
    .replace(/\b(masih|selalu) (kelihatan|terlihat)\b/g, 'still')
    .replace(/\bin the back\b/g, 'background')
    .replace(/\bnever ending\b/g, 'endless')
    .replace(/\bsee through\b/g, 'seethrough')
    .replace(/\b(tidak|nggak|gak|ga|bukan|tak|not|never|no|doesn t|doesnt)\s+\w+/g, '')
    .split(' ')
  for (const word of words) {
    const normalized = word.length > 5 ? word.replace(/nya$/, '') : word
    for (const cue of vocabulary.get(normalized) || []) cues.add(cue)
  }
  if (cues.size < 2) return []
  if (cues.has('slow') && cues.has('move')) cues.delete('stay')
  const matches = new Map<string, number>()
  for (const [id, ...parts] of rules) {
    // "Left" may describe the position of a pinned photo, not text direction.
    if (id === 'D23' && cues.has('photo') && (cues.has('slow') || cues.has('stay'))) continue
    const evidence = new Set<string>()
    for (const options of parts) {
      const cue = options.split('|').find((cue) => cues.has(cue) && !evidence.has(cue))
      if (cue) evidence.add(cue)
    }
    if (evidence.size === parts.length) matches.set(id, parts.length)
  }
  return [...matches].sort((a, b) => b[1] - a[1]).map(([id]) => id)
}
