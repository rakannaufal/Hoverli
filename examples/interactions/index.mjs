import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { buildSync } from 'esbuild'
import { additions } from './additions.mjs'
import { studies } from '../studies/index.mjs'
import { topics } from '../topics.mjs'
import { engines } from '../engines.mjs'

// Link to an existing dictionary term whenever the behavior already has a name.
const lessons = {
  avatars: [
    'S538',
    'list',
    'press',
    'organize',
    'Anggota tim yang tersembunyi|Hidden team members',
    'Daftar kolaborator|Collaborator list',
    'Inisial memberi petunjuk identitas tanpa memenuhi baris.|Initials hint at identities while keeping the row short.',
    'Dua orang bisa memiliki inisial yang sama.|Two people may share initials.',
    'Tampilkan daftar nama lengkap.|List full names.',
    'Nama seluruh anggota terlihat.|All team members are visible.',
  ],
  qr: [
    'L960',
    'field',
    'input',
    'explore',
    'Label QR untuk stok|Inventory QR label',
    'Pelabelan stok|Inventory labels',
    'Pola mengikuti isi label saat diketik.|The symbol updates as the label changes.',
    'Gunakan data contoh singkat tanpa informasi pribadi.|Use short sample labels without personal information.',
    'Cetak kode barang sebagai teks.|Print a plain item code.',
    'Kode mewakili isi kolom.|The code represents the field value.',
  ],
  slideconfirm: [
    'F28',
    'slider',
    'drag',
    'prevent',
    'Arsipkan dengan menggeser|Slide to archive',
    'Pengarsipan draf|Draft archiving',
    'Ambang geser mencegah ketukan yang tidak disengaja.|The threshold prevents accidental taps.',
    'Pertahankan pilihan keyboard dan cara membatalkan.|Keep keyboard controls and a way to cancel.',
    'Gunakan tombol dan konfirmasi.|Use a confirmation button.',
    'Arsip aktif setelah ambang terlewati.|Archiving activates past the threshold.',
  ],
  strength: [
    'J93',
    'field',
    'input',
    'feedback',
    'Empat syarat sandi|Four password requirements',
    'Panduan formulir akun|Account form guidance',
    'Setiap bagian mewakili satu aturan yang terpenuhi.|Each segment represents a met rule.',
    'Contoh ini menghitung aturan, bukan keamanan sandi.|This example counts rules and cannot assess password security.',
    'Gunakan daftar syarat dengan tanda centang.|Use a checklist of conditions.',
    'Jumlah syarat berubah bersama isian.|The count follows the input.',
  ],
  amount: [
    'J70',
    'field',
    'input',
    'feedback',
    'Pintasan nominal rupiah|Rupiah amount shortcuts',
    'Simulasi nominal|Amount simulator',
    'Pemisah ribuan membantu memeriksa besarnya nominal.|Thousands separators help check the order of magnitude.',
    'Pertahankan nilai angka terpisah dari format tampilan.|Keep the numeric value separate from its formatting.',
    'Tawarkan pilihan nominal tetap.|Offer fixed amounts.',
    'Nilai tampil dengan pemisah ribuan.|The amount uses thousands separators.',
  ],
  smartdate: [
    'J401',
    'field',
    'input',
    'explore',
    'Tanggal dari kata sehari-hari|Dates from everyday words',
    'Penjadwalan kiriman|Delivery scheduling',
    'Kata waktu diterjemahkan menjadi tanggal kalender yang dapat diperiksa.|Relative dates become explicit calendar dates for review.',
    'Hanya dua frasa dan format hari/bulan/tahun yang dikenali.|Only two phrases and day/month/year are supported.',
    'Sediakan kalender.|Provide a calendar.',
    'Hari dan tanggal terbaca lengkap.|The full day and date appear.',
  ],
  timefield: [
    'J37',
    'selector',
    'input',
    'explore',
    'Jam keberangkatan analog|Analogue departure clock',
    'Jadwal perjalanan|Travel schedule',
    'Jarum membantu membaca perubahan jam dan menit.|Clock hands illustrate changes to hours and minutes.',
    'Tampilkan angka untuk membedakan pagi dan malam.|Use numbers to distinguish morning from evening.',
    'Pakai kolom waktu bawaan.|Use a native time field.',
    'Jam digital dan posisi jarum sesuai.|The hands match the time fields.',
  ],
  cascade: [
    'J57',
    'selector',
    'input',
    'prevent',
    'Pilihan kota menurut provinsi|Cities by province',
    'Tujuan kiriman|Delivery address',
    'Pilihan anak hanya memuat kota di provinsi aktif.|The child field lists cities in the selected province.',
    'Beri tahu jika nilai lama perlu dipilih ulang.|Explain when users must select again.',
    'Gunakan satu pencarian lokasi.|Use a single location search.',
    'Daftar kota mengikuti provinsi.|Cities follow the province.',
  ],
  dragvalue: [
    'F75',
    'field',
    'drag',
    'explore',
    'Lebar kolom lewat label|Column width from a label',
    'Editor tata letak|Layout editor',
    'Perubahan angka langsung terlihat pada lebar bidang.|The field width reflects the current number.',
    'Seret pada label sulit ditemukan tanpa petunjuk.|Dragging a label is hard to discover without a cue.',
    'Gunakan penggeser nilai.|Use a range slider.',
    'Bidang berubah sesuai persentase.|The field matches the percentage.',
  ],
  edit: [
    'I57',
    'field',
    'press',
    'organize',
    'Ubah judul di tempat|Rename a project in place',
    'Daftar proyek|Project list',
    'Judul tetap berada dalam konteks saat disunting.|The title stays in context while editing.',
    'Pisahkan tindakan simpan dan batal.|Keep save and cancel distinct.',
    'Buka dialog penggantian nama.|Open a rename dialog.',
    'Nama baru menggantikan judul lama.|The new name replaces the old title.',
  ],
  richtext: [
    'J79',
    'field',
    'press',
    'organize',
    'Pemformatan catatan|Note formatting',
    'Catatan proyek|Project notes',
    'Pilihan format bekerja pada teks yang disorot.|Formatting applies to the selected text.',
    'Contoh ini tidak menyimpan isi. Bersihkan markup sebelum menyimpan di aplikasi nyata.|This exercise stores nothing. Sanitize markup before saving in an application.',
    'Gunakan kolom teks biasa.|Use plain text.',
    'Format terlihat pada teks pilihan.|The selection shows the chosen formatting.',
  ],
  sign: [
    'J82',
    'field',
    'drag',
    'explore',
    'Sketsa dan urungkan goresan|Sketch and undo strokes',
    'Latihan menggambar|Drawing exercise',
    'Koordinat penunjuk membentuk goresan yang bisa dibatalkan.|Pointer positions produce strokes that can be undone.',
    'Jangan masukkan tanda tangan asli atau data identitas.|Never enter real signatures or identity data.',
    'Pilih contoh bentuk.|Choose a sample shape.',
    'Goresan terakhir dapat diurungkan.|The last stroke can be undone.',
  ],
  transfer: [
    'J58',
    'list',
    'press',
    'organize',
    'Berkas untuk diekspor|Files to export',
    'Pilihan ekspor|Export selection',
    'Dua daftar menunjukkan item yang dipilih dan yang tersisa.|Two lists show selected and remaining items.',
    'Jaga fokus saat baris berpindah.|Keep focus when moving rows.',
    'Pakai daftar centang tunggal.|Use a checklist.',
    'Nama berpindah ke daftar tujuan.|Names move to the target list.',
  ],
  wizard: [
    'M03',
    'progress',
    'press',
    'organize',
    'Urutan ekspor gambar|Image export steps',
    'Pengaturan ekspor|Export options',
    'Ukuran dan format diperiksa sebelum selesai.|Size and format are reviewed before completion.',
    'Jangan menghilangkan pilihan saat kembali.|Retain selections when moving back.',
    'Tampilkan semua pilihan dalam satu formulir.|Show all options in one form.',
    'Ringkasan memuat ukuran dan format.|The summary shows size and format.',
  ],
  phone: [
    'J15',
    'field',
    'input',
    'prevent',
    'Awalan telepon internasional|International calling codes',
    'Contoh nomor kontak|Sample contact number',
    'Kode negara menentukan pengelompokan digit.|The country code controls digit grouping.',
    'Contoh hanya untuk dua negara dan tidak memverifikasi kepemilikan nomor.|The example covers two countries and cannot verify ownership.',
    'Gunakan kolom telepon dengan petunjuk format.|Use a phone field with format hints.',
    'Nomor ditampilkan dengan awalan negara.|The number includes the country prefix.',
  ],
  keypad: [
    'J75',
    'field',
    'press',
    'feedback',
    'Papan angka untuk kode latihan|Practice code keypad',
    'Simulasi masukan digit|Digit entry simulator',
    'Titik menunjukkan jumlah digit yang terisi.|Dots show the number of digits entered.',
    'Kode publik untuk latihan saja. Jangan pakai PIN pribadi.|This public code is for practice. Never enter a personal PIN.',
    'Pakai isian numerik tunggal.|Use a single numeric field.',
    'Kode contoh memberi hasil pemeriksaan.|The practice code produces a result.',
  ],
  discard: [
    'M08',
    'dialog',
    'press',
    'prevent',
    'Konfirmasi saat menutup catatan|Confirm closing an edited note',
    'Penyunting catatan|Note editor',
    'Konfirmasi muncul hanya setelah isi berubah.|Confirmation appears only after edits.',
    'Sediakan jalan kembali tanpa kehilangan draf.|Allow a return without losing the draft.',
    'Simpan perubahan otomatis.|Save automatically.',
    'Pengguna bisa melanjutkan atau membuang draf.|The user may resume or discard the draft.',
  ],
  tour: [
    'M12',
    'panel',
    'press',
    'explain',
    'Tur alat pustaka|Library tools tour',
    'Pengenalan alat|Tool introduction',
    'Sorotan mengaitkan satu petunjuk dengan satu alat.|A highlight connects one instruction to one tool.',
    'Jangan menutupi kontrol utama.|Keep primary controls accessible.',
    'Pakai keterangan di samping ikon.|Label each icon.',
    'Petunjuk mengikuti alat aktif.|The hint follows the active tool.',
  ],
  swipe: [
    'F02',
    'list',
    'drag',
    'organize',
    'Arsip pesan dengan sapuan|Swipe to archive a message',
    'Kotak masuk|Inbox',
    'Aksi tetap dekat dengan pesan yang dipilih.|The action stays close to the selected message.',
    'Sediakan alternatif tanpa geser.|Provide a non-swipe option.',
    'Tampilkan tindakan pada tiap baris.|Show row actions directly.',
    'Pesan dapat diarsipkan lalu dipulihkan.|The message can be archived and restored.',
  ],
  keypress: [
    'P411',
    'button',
    'press',
    'feedback',
    'Tampilkan tombol yang ditekan|Show the last key pressed',
    'Panduan pintasan|Shortcut tutorial',
    'Penekanan tombol terlihat selama tombol ditahan.|The pressed state remains visible while the key is down.',
    'Batasi pendengar pada area contoh.|Keep key listeners scoped to the example.',
    'Gunakan keterangan tombol statis.|Use static key labels.',
    'Tombol terakhir tetap terbaca.|The last key remains readable.',
  ],
  org: [
    'L96',
    'chart',
    'press',
    'explore',
    'Cabang tim studio|Studio team branches',
    'Direktori tim|Team directory',
    'Setiap cabang dapat ditutup sendiri tanpa mengubah cabang lain.|Each branch collapses independently.',
    'Hindari hierarki lebar di layar sempit.|Avoid wide hierarchies on narrow screens.',
    'Gunakan daftar bertingkat.|Use a nested list.',
    'Cabang lain mempertahankan keadaannya.|Other branches retain their state.',
  ],
  approval: [
    'M60',
    'progress',
    'press',
    'organize',
    'Urutan pemeriksaan artikel|Article review sequence',
    'Alur editorial|Editorial workflow',
    'Urutan peran menunjukkan siapa yang bertindak berikutnya.|Role order shows who acts next.',
    'Simulasi lokal ini tidak memberi hak akses.|This local simulation grants no permissions.',
    'Gunakan daftar tugas per peran.|Use a task list by role.',
    'Tahap aktif dan hasil tinjauan berubah.|The current stage and review outcome change.',
  ],
  pos: [
    'R398',
    'panel',
    'press',
    'organize',
    'Kasir kedai simulasi|Practice café register',
    'Pencatatan pesanan|Order entry',
    'Jumlah pesanan dan total terlihat sebelum selesai.|Counts and totals are visible before completion.',
    'Tidak ada pembayaran atau pencatatan nyata.|No payment or real order is created.',
    'Gunakan daftar barang dengan kolom jumlah.|Use an item list with quantity fields.',
    'Total berubah mengikuti pilihan menu.|The total reflects the selected items.',
  ],
  divider: [
    'F799',
    'path',
    'drag',
    'feedback',
    'Petik garis antarlagu|Pluck a playlist divider',
    'Pemisah daftar putar|Playlist separator',
    'Tarikan garis memberi umpan balik tentang arah sentuhan.|Line tension indicates the direction of touch.',
    'Pastikan gerak dapat dinonaktifkan.|Allow motion to be disabled.',
    'Gunakan pemisah statis.|Use a static separator.',
    'Garis kembali ke posisi semula.|The line returns to rest.',
  ],
  settings: [
    'J402',
    'switch',
    'press',
    'prevent',
    'Pengaturan turunan toko|Dependent store preferences',
    'Opsi pengiriman|Delivery preferences',
    'Sakelar utama menonaktifkan pilihan turunan tanpa menghapus nilainya.|A master switch disables dependent controls without clearing their values.',
    'Tunjukkan mengapa pilihan turunan dinonaktifkan.|Explain why dependent settings are disabled.',
    'Sembunyikan kelompok sesuai kebutuhan.|Hide the group when unnecessary.',
    'Pilihan lama kembali saat fitur aktif.|Previous choices return when enabled.',
  ],
}

const css = readFileSync(new URL('./controls.css', import.meta.url), 'utf8')
const bundles = new Map()
function source(key) {
  if (!bundles.has(key)) {
    const file = fileURLToPath(new URL('./scenes/' + key + '.js', import.meta.url))
    const script = buildSync({
      entryPoints: [file],
      bundle: true,
      write: false,
      format: 'iife',
      charset: 'utf8',
      target: 'es2022',
    }).outputFiles[0].text
    bundles.set(key, script)
  }
  return bundles.get(key)
}

const originals = Object.entries(lessons).map(([key, fields]) => {
  const [pattern, component, trigger, goal, title, where, why, caution, alt, ending] = fields
  const [, name, idHint, enHint, engine = 'js'] = additions[key]
  const topic = {
    P: 'button',
    L: 'data',
    F: 'gesture',
    M: 'navigation',
    J: 'input',
    R: 'data',
    S: 'layout',
    I: 'input',
  }[pattern[0]]
  return {
    key,
    pattern,
    id: pattern.toLowerCase() + 'a',
    component,
    trigger,
    goal,
    mode: 'interactive',
    topic,
    render(t) {
      const pick = (pair) => t(...pair.split('|'))
      const instruction = t(idHint, enHint)
      return {
        title: pick(title),
        where: pick(where),
        why: pick(why),
        caution: pick(caution),
        alt: pick(alt),
        aliases: name,
        instruction,
        stages: [pick(title), instruction, pick(ending)],
        engine,
        html: '<main></main>',
        css,
        get js() {
          return source(key)
        },
      }
    },
  }
})

export const interactions = [...originals, ...studies]

export function interactionTerms(terms, categories) {
  const index = new Map(terms.map((term) => [term.id, term]))
  for (const entry of interactions) {
    const { pattern, key, topic } = entry
    const original = index.get(pattern)
    const id = entry.render((a) => a)
    const en = entry.render((_, b) => b)
    const category = categories.find((row) => row.code === pattern[0])
    const [, group, groupEn] = topics.find((row) => row[0] === topic)
    const tool = engines[id.engine]
    index.set(pattern, {
      id: pattern,
      name: entry.name ?? additions[key][1],
      alias_id: id.title,
      category: category.name,
      category_en: category.en,
      description: id.why,
      description_en: en.why,
      use_case: id.where,
      use_case_en: en.where,
      group,
      group_en: groupEn,
      kind: 'Interaksi',
      kind_en: 'Interaction',
      ...original,
      tool,
      tool_en: tool,
      technique: original?.technique ?? entry.name ?? additions[key][1],
      technique_en: original?.technique_en ?? entry.name ?? additions[key][1],
    })
  }
  return [...index.values()]
}
