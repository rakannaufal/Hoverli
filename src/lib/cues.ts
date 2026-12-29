// Independent bilingual cues. A match requires complementary observations.
// Keep these separate from exact term names and technology filters.
const synonyms: Record<string, string> = {
  tile: 'jendela modal dialog window blok box boxes blocks block card cards kartu kotak persegi rectangle rectangles panel panels ubin tile tiles grid petak',
  top: 'atas puncak top',
  order: 'urutan order reorder reorderable arrange susunan susun mengurutkan posisi position',
  task: 'tugas kartu todo task tasks list row item',
  parent: 'induk parent ancestor ancestors',
  sheet: 'options choices mobile actions pilihan aksi opsi ponsel phone hp',
  focus: 'tab fokus focus keyboard papan ketik',
  selected: 'aktif dipilih terpilih selected focused penanda highlight which',
  glass: 'kaca glass frosted',
  clear: 'transparan tembus bening jernih translucent transparent seethrough',
  blur: 'blur blurred blurry buram kabur kabut berkabut samar',
  bg: 'background latar bukit pemandangan pegunungan hills scenery mountains distant bg backdrop belakang',
  button: 'tombol button buttons btn controls',
  raised: 'timbul raised extruded embos embossed menonjol mencuat',
  soft: 'soft halus lembut menyatu blends blended recessed cekung',
  shadow: 'bayang bayangan shadow shadows',
  hard: 'hard harsh flat solid tegas tajam pekat offset kaku kasar',
  bright: 'neon bright bold cerah mencolok kontras terang',
  border: 'bingkai outline outlines garis border borders tepi stroke',
  thick: 'tebal hitam thick black heavy',
  variety:
    'beragam berbeda beda campur various unequal varying varied different mixed uneven variasi bervariasi',
  size: 'ukuran size sizes sized besar large lebar span spans merentang',
  compact: 'kecil small mungil pendek short',
  dashboard: 'dashboard dasbor mosaik mosaic bento widget widgets',
  height: 'tinggi heights height panjang tall',
  column: 'columns column kolom tersusun tumpuk stacked stack celah gaps',
  packing: 'shortest terpendek',
  photo:
    'diagram diagramme sketsa grafik gambar image images photo photos picture pictures foto ilustrasi video media visual objek object illustration',
  scroll:
    'scroll gulir digulir digeser scrolling menggulir bergulir digulirkan scrolls diskrol discroll skrol',
  stay: 'stick stuck sticks sticky fixed diam diem tetap menempel nempel stay stays still pinned pin berhenti tertahan terkunci freezes',
  move: 'move moves moving run runs gerak bergerak jalan berjalan bergeser melaju lewat naik',
  slow: 'pelan lambat perlahan slowly slower slow kecepatan speed speeds delay',
  text: 'berita headline headlines news ticker teks text tulisan kata word words copy narasi paragraf paragraph artikel letters huruf',
  header: 'header headings heading kepala judul navbar bilah navigation navigasi menu',
  table: 'table tabel spreadsheet',
  mouse: 'mouse cursor kursor penunjuk pointer',
  chase: 'ngekor ngikutin mengekor mengikuti trails follows chases trailing',
  pull: 'ikut ngikut membuntuti mengejar mengikuti ngikutin mendekat ketarik tertarik menarik magnet ditarik mendekati toward towards pull pulls pulled attracts attracted follows follow following chasing chases trails trailing',
  icon: 'ikon icon hamburger burger garis bars lines menu',
  change: 'ubah berubah ganti mengganti berganti turn turns into transforms morphs jadi menjadi becomes',
  cross: 'silang x close tutup cross',
  grey: 'abu grey gray kelabu placeholder skeleton kerangka',
  wait: 'sebelum before waiting wait datang sampai nunggu menunggu loading load dimuat memuat tampil loads loaded muncul konten content until',
  line: 'baris sebaris line lines kalimat',
  reveal:
    'reveal appears appear emerges rises muncul keluar naik mask masker bawah bottom up behind below',
  loop: 'terus menerus berulang berputar putar loop looping nonstop infinite keeps continuously repeats endless ticker',
  side: 'left right kiri kanan samping horizontal mendatar menyamping sideways across',
  swipe: 'flick swipe geser disapu usap',
  drag: 'geser diseret swiping ngeser seret drag dragging swipe digeser perosot slider handle',
  diff: 'bandingkan membandingkan perbandingan compare comparison comparing versi versions',
  before: 'sebelum before awal asli original',
  after: 'sesudah after setelah akhir editan edited',
  ripple: 'riak gelombang ripple ripples ombak wave waves',
  click: 'click klik tekan ditekan tap pressed sentuh dipencet diklik ketuk tekan',
  type: 'mengetik diketik ketik ngetik typed typing types typewriter',
  scramble: 'acak random scramble scrambled acakan berantakan',
  rotate: 'rotate berputar muter spin spins spinning rotating rotates',
  circle: 'bola lingkaran circle ring bulat titik dot roda wheel',
  shine: 'berkilau kilau shimmer shine shimmering berkedip cahaya streak glint',
  tilt: 'tilt tilts miring condong menunduk',
  stack: 'menumpuk bertumpuk stacking stacks tumpukan',
  draw: 'draw draws drawing digambar menggambar terbentuk tergambar',
  progress: 'progress progres kemajuan indikator indicator far sejauh',
  reading: 'baca dibaca membaca artikel read reading article',
  bar: 'garis bar bilah line',
  grow: 'panjang memanjang membesar melebar terisi bertambah grows expands fills longer spreads',
  slide: 'slide slides bergantian next berikutnya berganti carousel cycle cycling geseran pindah',
  color: 'warna colors colour color warni colorful',
  gradient: 'gradasi gradient gradients gradien',
  stagger: 'bergiliran bertahap bergantian berurutan sequential sequentially stagger staggered',
  fade: 'fade fades fading memudar menghilang pudar disappears vanishes hilang lenyap sirna',
  shape: 'shape shapes bentuk contour kontur path outlines',
  message: 'pesan pemberitahuan notifikasi konfirmasi confirmation message notification alert notice',
  brief: 'singkat sebentar sementara briefly short temporary seconds detik pojok sudut corner',
  saved: 'disimpan tersimpan simpan saving saved sukses berhasil success copied salin disalin',
  viewport: 'viewport layar terlihat tampak visible view screen enters dekat mendekati',
  load: 'dimuat memuat pemuatan loading load loaded loads',
  dots: 'titik dots dot deretan',
  home: 'home beranda utama',
  trail: 'urutan jejak trail kategori category path jalur hierarchy hierarki',
  page: 'halaman page pages link links tautan',
  numbers: 'nomor angka numbered numbers numerik',
  shortcut: 'shortcut keyboard combination kombinasi pintasan hotkey',
  command: 'command commands perintah aksi actions',
  find: 'cari pencarian search mencari',
  answer: 'jawaban answer answers isi detail details',
  question: 'pertanyaan question questions faq',
  expand: 'buka membuka dibuka terbuka kebuka expands expand opens open unfolds mengembang collapse',
  hierarchy: 'shop toko katalog catalog kategori category produk product',
  location: 'posisi lokasi location where',
  confirm: 'yakin sure confirm konfirmasi',
  keyboardTarget: 'button tombol input field link tautan',
  center: 'tengah centered centred center middle',
  block: 'blocks locks mengunci menghalangi terkunci prevents',
  tooltip: 'penjelasan keterangan petunjuk informasi explanation hint tip description bantuan label',
  hover: 'hover hovering hovered sorot disorot diarahkan mengambang',
  dark: 'gelap hitam dimmed dark redup digelapkan',
  thumb: 'thumbnail thumbnails miniatur kecil small preview',
  more: 'lebih menambah menambahkan ditambahkan tambah lagi more appends adds additional',
  results: 'hasil results daftar list posts konten entries data items',
  automatic: 'otomatis otomatisnya automatically auto sendiri',
  bottom: 'bawah dasar footer akhir bottom end ujung',
  clay: 'clay liat plastisin plasticine pastel',
  puffy: 'menggembung bengkak gemuk menggembul puffy inflated gembung',
  label: 'label placeholder judul',
  field: 'field input kolom isian formulir',
  tour: 'tour walkthrough tur tutorial',
  newFeature: 'baru new',
  badge: 'tanda lencana badge',
  used: 'dipakai digunakan pakai use used using',
  choice: 'dipilih memilih pilih pilihan selecting selection choose choosing',
  invalid: 'error errors kesalahan galat salah',
}
const vocabulary = new Map<string, string[]>()
for (const [cue, words] of Object.entries(synonyms))
  for (const word of new Set(words.split(' ')))
    vocabulary.set(word, [...(vocabulary.get(word) || []), cue])

// Each rule lists required cues, with alternatives separated by |.
const rules = [
  ['M13', 'tour', 'click'],
  ['C971', 'newFeature', 'badge', 'fade', 'used'],
  ['J97', 'field', 'reveal', 'choice'],
  ['J10', 'click', 'invalid', 'field'],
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
  ['A02', 'header', 'stay', 'table|scroll|top|reading'],
  ['F01', 'drag', 'task', 'order|change'],
  ['H02', 'parent', 'trail'],
  ['H02', 'home', 'hierarchy', 'location|trail'],
  ['I05', 'sheet', 'bottom', 'reveal|slide'],
  ['Q01', 'focus', 'border', 'selected|field'],
  ['Q01', 'focus', 'circle', 'keyboardTarget'],
  ['A10', 'stack', 'tile', 'scroll'],
  ['A03', 'border', 'draw', 'scroll'],
  ['A09', 'progress', 'scroll'],
  ['A09', 'reading', 'bar', 'grow|progress'],
  ['A78', 'bottom', 'automatic', 'results|more'],
  ['B01', 'shape', 'change', 'border|photo'],
  ['C05', 'message', 'brief|saved', 'fade|reveal|saved'],
  ['C52', 'button', 'mouse', 'pull|move'],
  ['P02', 'mouse', 'pull', 'circle|photo'],
  ['P02', 'mouse', 'chase', 'circle|photo'],
  ['B86', 'icon', 'cross', 'change|header'],
  ['C02', 'grey', 'wait', 'tile|line|text'],
  ['C26', 'shine', 'wait|grey'],
  ['C26', 'shine', 'tile|line', 'move|loop'],
  ['C11', 'rotate', 'circle', 'wait'],
  ['C51', 'ripple', 'button|click'],
  ['C51', 'circle', 'grow', 'click'],
  ['D13', 'text', 'line', 'reveal'],
  ['D14', 'text', 'scramble'],
  ['D15', 'text|header', 'type'],
  ['D23', 'text', 'move', 'loop|side'],
  ['D23', 'text', 'scroll', 'side', 'loop'],
  ['D23', 'text', 'swipe', 'side', 'loop'],
  ['E01', 'before', 'after', 'photo|drag|diff'],
  ['E01', 'diff', 'drag', 'photo|tile'],
  ['E11', 'photo', 'slide', 'drag|side'],
  ['E11', 'photo', 'slide', 'swipe'],
  ['E11', 'photo', 'drag', 'dots'],
  ['E300', 'photo', 'load', 'viewport'],
  ['H02', 'home', 'trail', 'page'],
  ['H06', 'command', 'find|shortcut'],
  ['H07', 'page', 'numbers', 'results|bottom|move'],
  ['I01', 'question', 'answer', 'expand|click'],
  ['I01', 'question', 'expand', 'header|click'],
  ['I02', 'tile', 'block', 'center|bg|page'],
  ['I02', 'tile', 'confirm', 'bg|page|block'],
  ['I04', 'tooltip', 'hover|mouse', 'icon|button|compact'],
  ['I07', 'photo', 'thumb', 'dark|size', 'click|expand'],
  ['J61', 'label', 'field', 'type', 'move|reveal'],
  ['K10', 'button', 'more', 'results'],
  ['N42', 'clay', 'puffy|soft|raised', 'button|tile'],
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
      /\b(tidak|gak|ga|nggak|tak|not|doesn t|doesnt|never)\s+(ikut\s+)?(bergerak|gerak|naik|hilang|move|moves|moving|leave|leaves|disappear)\b/g,
      'still',
    )
    .replace(/\b(masih|selalu) (kelihatan|terlihat)\b/g, 'still')
    .replace(/\bin the back\b/g, 'background')
    .replace(/\b(?:goes |turns )?round and round\b/g, 'spinning')
    .replace(/\b(?:letter by letter|one character at a time)\b/g, 'letters typing')
    .replace(/\b(?:tarik (?:lalu |dan )?lepas|grab|dragged)\b/g, 'drag')
    .replace(/\b(?:kaki layar|foot of (?:the )?(?:mobile )?screen)\b/g, 'bottom screen')
    .replace(/\b(?:stand in for|reserved for)\b/g, 'placeholder loading')
    .replace(/\b(?:tidak bisa diklik|stops responding)\b/g, 'blocks')
    .replace(/\bnever ending\b/g, 'endless')
    .replace(/\bsee through\b/g, 'seethrough')
    .replace(/\b(tidak|nggak|gak|ga|bukan|tak|not|never|no|doesn t|doesnt)\s+\w+/g, '')
    .split(' ')
  for (const word of words) {
    const normalized = word.length > 5 && !vocabulary.has(word) ? word.replace(/nya$/, '') : word
    for (const cue of vocabulary.get(normalized) || []) cues.add(cue)
  }
  if (cues.has('photo') && cues.has('scroll') && cues.has('text') && words.includes('nunggu'))
    cues.add('stay')
  if (cues.has('header') && cues.has('grey') && cues.has('wait')) cues.add('text')
  if (cues.has('tooltip') && cues.has('mouse') && words.includes('symbol')) cues.add('icon')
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
