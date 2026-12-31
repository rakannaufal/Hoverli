import { patternKey } from '../src/lib/pattern-key.mjs'
import { expect, it } from 'vitest'
import { prepare, search, suggestion } from '../src/lib/search'
import { readIndex } from '../scripts/read-index.mjs'
import { unpackIndex } from '../src/lib/search-index.mjs'
import config from '../.generated/config.json'
// This regression set helped tune the vocabulary. Report external evaluation separately.
const phrases = [
  ['id', 'ilustrasi berhenti di layar saat cerita terus digulir', 'A01'],
  ['id', 'bar navigasi tetap nangkring di atas saat dibaca', 'A02'],
  ['id', 'bukit jauh ikut bergerak pelan saat halaman digulir', 'A05'],
  ['id', 'blok abu mengikuti bentuk daftar sampai data datang', 'C02'],
  ['id', 'notifikasi simpan muncul sebentar lalu hilang sendiri', 'C05'],
  ['id', 'teks seolah diketik satu per satu', 'D15'],
  ['id', 'berita berjalan mendatar berulang di bawah', 'D23'],
  ['id', 'geser pembatas buat lihat beda foto editan dan asli', 'E01'],
  ['id', 'foto produk berganti saat disapu ke samping', 'E11'],
  ['id', 'urutan tugas berubah saat kartu diseret ke atas', 'F01'],
  ['id', 'susun foto beda tinggi biar celah terisi', 'G03'],
  ['id', 'jalur kategori induk di atas produk', 'H02'],
  ['id', 'buka jawaban dengan mengetuk baris pertanyaan', 'I01'],
  ['id', 'jendela konfirmasi menutupi layar dan mengunci latar', 'I02'],
  ['id', 'keterangan mungil muncul saat kursor di ikon', 'I04'],
  ['id', 'opsi pilihan muncul dari tepi bawah ponsel', 'I05'],
  ['id', 'lingkaran kecil membuntuti gerak mouse', 'P02'],
  ['id', 'garis tepi penanda elemen yang dipilih dengan tab', 'Q01'],
  ['id', 'tombol seperti tertarik saat kursor mendekat', 'C52'],
  ['id', 'lingkaran kecil berputar selama menunggu', 'C11'],
  ['en', 'diagram stays put while I scroll through the narrative', 'A01'],
  ['en', 'site navigation stays at the top as I scroll the page', 'A02'],
  ['en', 'distant hills slide more slowly as the page scrolls', 'A05'],
  ['en', 'grey shapes reserve each line while data loads', 'C02'],
  ['en', 'temporary saved message fades away on its own', 'C05'],
  ['en', 'letters appear one at a time like someone is typing', 'D15'],
  ['en', 'news text keeps moving sideways along the bottom', 'D23'],
  ['en', 'slide the divider to reveal the original and edited photo', 'E01'],
  ['en', 'swipe sideways to cycle through product photos', 'E11'],
  ['en', 'drag a task up the list to change its order', 'F01'],
  ['en', 'arrange photos of different heights to fill gaps', 'G03'],
  ['en', 'parent category trail above the product', 'H02'],
  ['en', 'tap a question row to expand the answer beneath it', 'I01'],
  ['en', 'confirmation window blocks the rest of the page', 'I02'],
  ['en', 'hover over an icon to see a tiny explanation', 'I04'],
  ['en', 'actions slide up from the bottom edge of the phone', 'I05'],
  ['en', 'a small circle trails behind the mouse', 'P02'],
  ['en', 'outline shows which item has keyboard focus', 'Q01'],
  ['en', 'button moves toward my pointer when I get close', 'C52'],
  ['en', 'spinning circle while waiting for results', 'C11'],
  // Additional bilingual paraphrases from the December review.
  ['id', 'pas scroll tulisan lanjut tapi fotonya nunggu sampai bab selesai', 'A01'],
  ['en', 'picture freezes for the duration of a chapter as the copy keeps going', 'A01'],
  ['id', 'menu atas selalu kelihatan walaupun sudah ke bawah', 'A02'],
  ['en', 'the top menu never leaves the screen as you read down', 'A02'],
  ['id', 'waktu scroll awan di belakang lebih lambat dari gedung di depan', 'A05'],
  ['en', 'clouds in the back move less than the buildings as you scroll', 'A05'],
  ['id', 'sebelum konten keluar ada kotak abu abu mirip bentuk artikelnya', 'C02'],
  ['en', 'empty grey bars stand in for the headline until the article arrives', 'C02'],
  ['id', 'habis salin ada pesan kecil di pojok terus lenyap', 'C05'],
  ['en', 'a little copied notice disappears after a couple seconds', 'C05'],
  ['id', 'huruf muncul berurutan seperti orang ngetik', 'D15'],
  ['en', 'words get written out letter by letter', 'D15'],
  ['id', 'tulisan geser terus dari kanan ke kiri lalu ngulang', 'D23'],
  ['en', 'the headlines run right to left in an endless loop', 'D23'],
  ['id', 'tarik garis di tengah gambar untuk membandingkan sebelum dan sesudah', 'E01'],
  ['en', 'drag a line across the picture to compare before and after', 'E01'],
  ['id', 'geser gambar sebelum dan sesudah', 'E01'],
  ['en', 'drag to compare two images', 'E01'],
  ['id', 'geser ke kiri buat pindah ke foto barang berikutnya', 'E11'],
  ['en', 'flick left to see the next picture of the item', 'E11'],
  ['id', 'pindah posisi tugas dengan tarik lalu lepas di urutan baru', 'F01'],
  ['en', 'grab a todo and drop it between two others to reorder it', 'F01'],
  ['id', 'foto seperti pinterest tingginya campur tapi rapat', 'G03'],
  ['en', 'a pinterest style wall of tightly packed pictures of uneven height', 'G03'],
  ['id', 'teks beranda lalu katalog lalu sepatu biar tahu posisi sekarang', 'H02'],
  ['en', 'home then shop then shoes links showing where I am on the site', 'H02'],
  ['id', 'klik judul pertanyaan isinya kebuka di bawah judul itu', 'I01'],
  ['en', 'click an FAQ heading and its content opens right below it', 'I01'],
  ['id', 'muncul kotak tanya yakin hapus dan halaman belakang tidak bisa diklik', 'I02'],
  ['en', 'a dialog asks if I am sure and the page behind it stops responding', 'I02'],
  ['id', 'arahin mouse ke ikon nanti keluar penjelasan singkat', 'I04'],
  ['en', 'a hint pops up if I rest my mouse on a symbol', 'I04'],
  ['id', 'daftar aksi naik dari bawah layar hp', 'I05'],
  ['en', 'a panel of options rises from the foot of the mobile screen', 'I05'],
  ['id', 'ada titik yang ngekor di belakang panah mouse', 'P02'],
  ['en', 'a dot chases my pointer a little behind it', 'P02'],
  ['id', 'saat pencet tab muncul garis mengelilingi tombol aktif', 'Q01'],
  ['en', 'a ring surrounds the button when I tab to it', 'Q01'],
  ['id', 'tombol ikut mendekat ke arah mouse sebelum disentuh', 'C52'],
  ['en', 'the button gets pulled a few pixels towards my cursor', 'C52'],
  ['id', 'roda muter terus sambil nunggu halaman terbuka', 'C11'],
  ['en', 'a wheel goes round and round until the page is ready', 'C11'],
] as const
for (const lang of ['id', 'en'] as const) {
  it('keeps natural-language regression results in the top three for ' + lang, () => {
    const raw = readIndex(config.indexFiles[lang])
    const records = prepare(unpackIndex(raw, lang), raw.facts)
    expect(suggestion(records, 'toats')).toBe('Toast Notification')
    expect(suggestion(records, 'spinenr')).toBe('Spinner')
    const missing = []
    for (const [locale, query, expected] of phrases) {
      if (locale !== lang) continue
      const ids = search(records, query, {}, []).map((row) => patternKey(row.id).toUpperCase())
      if (![...new Set(ids)].slice(0, 3).includes(expected)) missing.push({ query, expected })
    }
    expect(missing).toEqual([])
  })
}
