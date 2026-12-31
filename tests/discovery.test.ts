import { patternKey } from '../src/lib/pattern-key.mjs'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { comparisons } from '../src/lib/recognition'
import { motionStep, segments, signals } from '../src/lib/motion-review'
import { prepare, prepareReadings, search, searchReadings } from '../src/lib/search'
import { unpackIndex } from '../src/lib/search-index.mjs'
import config from '../.generated/config.json'
import { studyAliases } from '../examples/v8/aliases.mjs'

const examples = [
  ['N01', 'kartu bening seperti kaca buram', 'a transparent card with a blurry background'],
  ['N03', 'tombol timbul kayak menyatu sama background', 'button looks raised out of the background'],
  [
    'N06',
    'kartu warna cerah garis hitam tebal bayangan tegas',
    'bright cards with thick black borders and hard shadows',
  ],
  ['G36', 'kotak besar kecil kayak dashboard Apple', 'different size tiles like an Apple dashboard'],
  [
    'G03',
    'foto tinggi beda beda tersusun seperti Pinterest',
    'pictures of different heights stacked like Pinterest',
  ],
  ['A01', 'gambar diam teks jalan', 'image stays still while the text scrolls'],
  [
    'A01',
    'pas scroll gambarnya diem tapi tulisannya jalan',
    'the picture sticks while you scroll past the text',
  ],
  ['A02', 'judul tabel tetap terlihat saat digulir', 'table header stays visible while scrolling'],
  ['A02', 'judul tabel tidak ikut hilang saat digulir', 'headings stay in view while scrolling'],
  ['C05', 'pesan singkat menghilang setelah disimpan', 'a message disappears seconds after saving'],
  ['B01', 'garis berubah jadi bentuk baru', 'a path turns into a different outline'],
  ['C26', 'cahaya lewat berulang di kotak kosong', 'a streak moves over the loading screen'],
  ['I01', 'ketuk pertanyaan lalu jawaban terbuka', 'click the question and its answer opens'],
  ['I04', 'petunjuk saat kursor di ikon', 'a hint when hovering over the button'],
  ['I07', 'klik miniatur untuk membuka foto besar', 'click a thumbnail to open a large picture'],
  ['I02', 'panel tengah mengunci halaman', 'a centered panel blocks the page'],
  ['K10', 'tombol tambah hasil', 'a button adds more results'],
  ['H02', 'jejak tautan dari beranda', 'a trail of links back home'],
  ['H06', 'pintasan cari perintah', 'keyboard shortcut to search commands'],
  ['H07', 'nomor halaman di akhir daftar', 'page numbers below the results'],
  ['E11', 'geser deretan gambar', 'swipe photos with dots'],
  ['E300', 'foto dimuat saat mendekati layar', 'images only load when visible'],
  ['A05', 'background bergerak lebih lambat saat scroll', 'the background moves slower as I scroll'],
  ['C52', 'tombol ikut mendekati kursor', 'button moves toward my cursor'],
  ['B86', 'ikon menu berubah jadi silang', 'menu icon turns into an x'],
  ['C02', 'kotak abu abu sebelum konten muncul', 'grey boxes before the content loads'],
  ['D13', 'tulisan muncul per baris dari bawah', 'text rises line by line from behind a mask'],
  ['D23', 'tulisan jalan terus ke kiri', 'text keeps moving to the left'],
  ['E01', 'geser untuk bandingkan foto sebelum sesudah', 'drag to compare before and after photos'],
  [
    'A01',
    'pas halaman digulir fotonya nempel sampai section selesai',
    'the picture stays pinned until the section ends as I scroll',
  ],
  [
    'A05',
    'backgroundnya pelan dibanding tulisan waktu scroll',
    'the background moves at a different speed than the text when scrolling',
  ],
  ['G36', 'kartu disusun kotak besar kecil kayak dasbor', 'dashboard with cards of different sizes'],
  [
    'G03',
    'gambar beda tinggi di beberapa kolom tanpa celah',
    'photos stacked into uneven columns without gaps',
  ],
  ['C52', 'button seakan ketarik sama pointer', 'a button that follows the pointer'],
  ['B86', 'menu hamburger jadi ikon close', 'hamburger becomes a close icon'],
  ['C02', 'placeholder kotak abu waktu menunggu isi', 'gray rectangles until the content arrives'],
  ['D13', 'teks muncul baris demi baris', 'each line of text appears from below'],
  ['D23', 'teks berjalan horizontal terus menerus', 'a line of text moves sideways in a loop'],
  ['E01', 'foto sebelum dan sesudah pakai slider', 'photo comparison by dragging a divider'],
  ['N01', 'panel tembus pandang latar belakangnya kabur', 'blurred glass panels'],
  ['C51', 'klik muncul lingkaran seperti riak air', 'ripples on button press'],
  ['A09', 'indikator progress baca artikel pas scroll', 'reading progress as the page scrolls'],
  ['D15', 'huruf muncul satu satu seolah diketik', 'letters appear as if someone is typing'],
  ['A02', 'navbar tetap nempel saat digulir', 'top navigation stays fixed when I scroll'],
  // Longer questions and descriptions in everyday language.
  [
    'A01',
    'apa nama efek kalo pas kita scroll gambar di kiri ga ikut naik tapi paragrafnya ganti',
    'what do you call it when the photo stays put while the copy moves up as you scroll',
  ],
  [
    'A05',
    'pas digeser ke bawah backgroundnya ikut naik tapi lebih lambat dari isi depan',
    'on scroll the mountains in the back move slower than the foreground',
  ],
  [
    'A02',
    'kalau halaman panjang menu atasnya masih kelihatan terus waktu scroll',
    'what is the top menu called when it never leaves the screen as you scroll',
  ],
  [
    'A09',
    'garis kecil di atas makin panjang makin jauh kita baca artikel',
    'thin bar at the top fills up as I read down the page',
  ],
  [
    'B86',
    'tiga garis di pojok kalau dipencet jadi tanda x',
    'the three horizontal lines turn into a cross on tap',
  ],
  [
    'C52',
    'pas mouse dideketin tombolnya kayak ketarik magnet',
    'as soon as my cursor gets close the button pulls towards it',
  ],
  [
    'C51',
    'tombol waktu dipencet ada gelombang kecil dari titik klik',
    'a circle expands from where I tap the button',
  ],
  [
    'C02',
    'sebelum data keluar ada bayangan kotak kotak abu dulu',
    'before the feed loads I see blank gray blocks shaped like the posts',
  ],
  [
    'D15',
    'aku mau tulisan yang muncul kayak orang lagi ngetik',
    'how do I make the heading look like someone is typing it',
  ],
  [
    'D23',
    'tulisan yang muter jalan dari kanan ke kiri terus kayak berita',
    'whats the name for a never ending strip of text scrolling across the page',
  ],
  ['D13', 'teks naik dari bawah sebaris sebaris pas masuk layar', 'words slide up one line at a time'],
  [
    'E01',
    'garis di tengah yang digeser buat lihat beda foto editan sama asli',
    'slide a handle to reveal two versions of the same photo',
  ],
  [
    'G03',
    'foto tinggi pendek saling ngisi ruang kosong kayak di pinterest',
    'gallery where the next photo goes under the shortest column',
  ],
  [
    'G36',
    'tampilan kotak kotak ada yang lebar ada yang kecil tapi sejajar kaya widget ios',
    'tiles of varying sizes that line up like widgets in a grid',
  ],
  [
    'N01',
    'panel transparan di atas gambar buram mirip kaca',
    'whats that style with see through panels over a blurred photo',
  ],
  [
    'N03',
    'button warnanya sama dengan latar dan kelihatan menonjol karena shadow halus',
    'soft shadows make controls look like they pop out of the same surface',
  ],
  [
    'N06',
    'desain tombol dengan outline hitam tebal dan bayangan kotak tajam',
    'what style has colorful blocks with bold black outlines and solid shadows',
  ],
  ['P02', 'ada titik kecil ngikutin gerakan mouse', 'a small dot trails behind the cursor'],
  [
    'O02',
    'kartu seolah miring 3d ngikutin arah mouse',
    'card tilts in 3d when I move my pointer over it',
  ],
] as const
import { readIndex } from '../scripts/read-index.mjs'
for (const lang of ['id', 'en'] as const) {
  const read = (path: string) => JSON.parse(readFileSync('public' + path, 'utf8'))
  const packed = readIndex(config.indexFiles[lang])
  const records = prepare(unpackIndex(packed, lang), packed.facts)
  const guides = prepareReadings(read(config.termFiles[lang]), (letter) => letter)
  const find = (input: string) => search(records, input, {}, [])
  describe('descriptions ' + lang, () => {
    it('ranks the curated scenarios without overriding bookmarks or engine filters', () => {
      for (const [id, queries] of Object.entries(studyAliases)) {
        for (const q of queries) expect(find(q)[0]?.id, q).toBe(id)
      }
      const phrase = '  Huruf  Acak jadi Kata  '
      expect(search(records, phrase, { saved: ['yes'] }, [])).toEqual([])
      expect(search(records, phrase, { saved: ['yes'] }, ['d14a'])[0]?.id).toBe('d14a')
      expect(search(records, phrase, { engines: ['three'] }, []).some((row) => row.id === 'd14a')).toBe(
        false,
      )
    })
    it('can show every comparison and recording hint without loading the full glossary', () => {
      const needed = new Set([
        ...comparisons(lang).flatMap(({ options }) => Object.keys(options)),
        ...signals.flatMap((signal) => segments(motionStep, [signal]).flatMap((s) => s.patterns)),
      ])
      const quick = prepareReadings(packed.facts, (letter) => letter)
      const ids = new Set(records.map(({ row }) => patternKey(row.id).toUpperCase()))
      for (const id of needed) {
        if (ids.has(id)) continue
        const full = guides.find(({ term }) => term.id === id)
        expect(full, id).toBeDefined()
        expect(quick.find(({ term }) => term.id === id)).toEqual(full)
      }
    })
    it.each(examples)('finds %s from %s / %s', (code, id, en) => {
      const query = lang === 'id' ? id : en
      const demo = find(query)[0]
      const guide = searchReadings(guides, query, {})[0]
      const best = code === 'G36' ? guide : demo
      expect(best?.id.toUpperCase()).toMatch(new RegExp('^' + code + '[A-Z]?$'))
      if (best)
        expect(
          code === 'G36' ? searchReadings(guides, best.name, {})[0]?.id : find(best.name)[0]?.name,
        ).toBe(code === 'G36' ? code : best.name)
    })
    it('respects implementation, goal, bookmarks and negative cues', () => {
      const q = 'foto tidak bergerak ketika teks bergulir'
      expect(find(q)[0]?.id).toBe('a01a')
      expect(find('gambar diam teks jalan').map((row) => row.id)).toEqual(['a01a'])
      expect(find('the picture stays still as different text moves')[0]?.id).toBe('a01a')
      expect(find('tombol tidak ikut kursor').some((row) => row.id.startsWith('c52'))).toBe(false)
      expect(find('button does not follow mouse').some((row) => row.id.startsWith('c52'))).toBe(false)
      expect(find('tulisan tidak ngetik').some((row) => row.id.startsWith('d15'))).toBe(false)
      expect(find('foto tidak dimuat saat terlihat').some((row) => row.id.startsWith('e300'))).toBe(
        false,
      )
      expect(find('a question without an answer').some((row) => row.id.startsWith('i01'))).toBe(false)
      expect(find('a circle never expands on tap').some((row) => row.id.startsWith('c51'))).toBe(false)
      expect(find('a small tile').some((row) => row.id.startsWith('g03'))).toBe(false)
      expect(searchReadings(guides, 'kotak kecil', {}).some((term) => term.id === 'G36')).toBe(false)
      expect(find('foto di kiri tidak ikut naik saat teks terus scroll')[0]?.id).toBe('a01a')
      expect(find('image on the left stays still as text keeps scrolling')[0]?.id).toBe('a01a')
      expect(find('teks jalan ke kiri dan terus berulang')[0]?.id).toBe('d23a')
      expect(find('gray rectangles until the content arrives')[0]?.id).toMatch(/^c02/)
      expect(find('persegi abu saat memuat isi')[0]?.id).toMatch(/^c02/)
      expect(find(q + ' GSAP').every((row) => row.engines.includes('gsap'))).toBe(true)
      expect(search(records, q, { engines: ['animejs'], saved: ['yes'] }, ['a01a'])).toEqual([])
      expect(search(records, q, { goal: ['feedback'] }, []).some((row) => row.id === 'a01a')).toBe(false)
      expect(searchReadings(guides, 'beda ukuran kotak', { engines: ['gsap'] })).toEqual([])
      expect(searchReadings(guides, 'kotak beda ukuran GSAP', {})).toEqual([])
    })
    it.each([
      ['A78', 'konten otomatis bertambah di bawah', 'more results automatically at the end'],
      ['J61', 'label kolom naik saat diketik', 'the field label moves up when typing'],
      ['N42', 'tombol pastel terlihat menggembung', 'puffy buttons with pastel colors'],
    ])('recognizes guide %s from a description', (id, local, english) => {
      expect(searchReadings(guides, lang === 'id' ? local : english, {})[0]?.id).toBe(id)
    })
  })
}
