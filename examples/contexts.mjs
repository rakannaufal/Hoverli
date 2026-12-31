// The application follows the specific example, including scenarios of the same pattern.
const applications = {
  a01a: [
    'Artikel teknik dengan satu diagram di samping beberapa langkah',
    'Technical article with one diagram beside multiple steps',
  ],
  a01b: [
    'Catatan perjalanan dengan peta yang mengikuti posisi pembaca',
    'Travel log with a map that follows the reader’s position',
  ],
  a02a: ['Judul kolom pada daftar stok gudang', 'Column headings on a warehouse stock list'],
  a03a: [
    'Peta rute yang terungkap sepanjang artikel perjalanan',
    'Route map that unfolds through a travel story',
  ],
  a04a: ['Grafik di bagian tengah laporan kunjungan', 'Chart midway through a traffic report'],
  a05a: ['Pembuka cerita perjalanan di daerah pegunungan', 'Opening scene of a mountain travel story'],
  a06a: ['Album foto dengan satu bab per layar', 'Photo album with one chapter per screen'],
  a07a: ['Daftar isi di sisi dokumentasi API', 'Contents sidebar in API documentation'],
  a09a: ['Penanda posisi di atas artikel panjang', 'Reading position above a long article'],
  a29a: [
    'Tur panorama tiga lokasi dalam satu pameran',
    'Panoramic tour of three locations in an exhibition',
  ],
  b01a: ['Tombol putar dan jeda di pemutar media', 'Play and pause control in a media player'],
  b01b: [
    'Penanda suara aktif pada daftar cuplikan rekaman',
    'Playing indicator in a list of audio clips',
  ],
  b02a: [
    'Gambar kecil yang menjadi sampul artikel majalah',
    'Magazine thumbnail that becomes the article cover',
  ],
  b02b: [
    'Foto produk yang membesar ke panel detail di toko cetakan',
    'Product photo expanding into a print shop’s detail panel',
  ],
  b03a: [
    'Dua suasana lanskap di ruang gambar yang sama',
    'Two moods of a landscape in the same picture area',
  ],
  b04a: [
    'Pilihan bentuk kelopak pada editor ilustrasi',
    'Petal shape selector in an illustration editor',
  ],
  b05a: ['Pengelola berkas dengan tampilan kisi dan daftar', 'File manager with grid and list views'],
  b08a: [
    'Transisi dari titik sentuh ke foto panorama berikutnya',
    'Reveal of the next panorama from a point of contact',
  ],
  b09a: [
    'Pilihan warna dengan sampel utama di tengah',
    'Color selector with a featured swatch in the center',
  ],
  b37a: [
    'Peralihan antarjudul bab dalam video perjalanan',
    'Chapter title transition in a travel video',
  ],
  b105a: [
    'Infografik yang memperlihatkan cara membaca jalur',
    'Infographic demonstrating how to follow a route',
  ],
  b118a: ['Sakelar dengan umpan balik saat statusnya berubah', 'Switch that responds to a state change'],
  b153a: [
    'Panduan yang memperlihatkan langkah awal sebelum hasilnya',
    'Walkthrough showing a prerequisite before its result',
  ],
  b154a: ['Pelacak dua proses yang bisa berjalan bersamaan', 'Tracker for two independent processes'],
  b196a: ['Penanda kendaraan yang menyusuri rute di peta', 'Vehicle marker following a mapped route'],
  c01a: ['Tombol simpan perubahan di halaman profil', 'Save changes button on a profile page'],
  c02a: [
    'Halaman artikel saat judul dan gambar masih dimuat',
    'Article page while the headline and image load',
  ],
  c03a: [
    'Progres unggahan beberapa berkas dengan jumlah diketahui',
    'Upload progress for a known number of files',
  ],
  c05a: ['Konfirmasi setelah menyalin tautan dokumen', 'Confirmation after copying a document link'],
  c13a: ['Persentase unduhan di samping nama berkas', 'Download percentage beside a file name'],
  c17a: ['Daftar langkah penyiapan akun baru', 'New account setup checklist'],
  c53a: ['Tombol utama di samping ringkasan artikel', 'Primary action beside an article summary'],
  d01a: [
    'Judul artikel yang dibuka di ponsel dan monitor lebar',
    'Article headline across phones and wide monitors',
  ],
  d06a: [
    'Ringkasan di indeks bacaan dengan judul beragam',
    'Summaries in a reading index with varied headlines',
  ],
  d08a: ['Total kilometer di akhir laporan perjalanan', 'Total distance at the end of a trip report'],
  d10a: ['Paragraf pertama sebuah esai berseri', 'First paragraph of a serialized essay'],
  d11a: ['Nama pemilik pada pembuka portofolio', 'Creator name in a portfolio introduction'],
  d12a: ['Kalimat pembuka film dokumenter pendek', 'Opening sentence of a short documentary'],
  d13a: ['Tajuk majalah dengan beberapa baris pendek', 'Magazine headline with short stacked lines'],
  e01a: [
    'Perbandingan hasil koreksi warna dengan gambar asal',
    'Comparison of color grading with the original illustration',
  ],
  e02a: [
    'Pembukaan foto lebar dari satu bidang kecil pada sampul',
    'Cover revealing a wide photo from a small crop',
  ],
  e03a: [
    'Pembesaran bagian gambar untuk memeriksa bahan cetak',
    'Detail lens to inspect a print’s surface',
  ],
  e05a: ['Keterangan lokasi yang bisa dipilih pada denah', 'Selectable location labels on a plan'],
  e11a: ['Album foto produk di atas deskripsi barang', 'Product photo album above its description'],
  f01a: [
    'Perubahan urutan tempat singgah di perencana perjalanan',
    'Reordering stops in a trip planner',
  ],
  f09a: ['Pembagi panel antara kode dan pratinjau', 'Divider between code and preview panes'],
  f46a: ['Posisi catatan yang dibatasi tepi papan kerja', 'Note constrained to a workspace boundary'],
  f47a: [
    'Deretan media yang bisa diseret ke kedua ujungnya',
    'A draggable strip of media with two endpoints',
  ],
  g01a: [
    'Daftar ilustrasi di sisi pratinjau ukuran besar',
    'Illustration picker beside a large preview',
  ],
  g01b: [
    'Kotak masuk dengan daftar percakapan dan isi pesan',
    'Inbox with a conversation list and message pane',
  ],
  g02a: [
    'Sampul buku dan sinopsis dalam katalog penerbit',
    'Book cover and synopsis in a publisher’s catalog',
  ],
  g03a: ['Arsip poster dengan berbagai rasio gambar', 'Poster archive with different aspect ratios'],
  g05a: ['Foto panorama selebar layar di antara paragraf', 'Full-width panorama between paragraphs'],
  g06a: ['Perbandingan fasilitas beberapa kelas pelatihan', 'Feature comparison across training plans'],
  h01a: [
    'Pilihan tampilan contoh atau sumber kode pada dokumentasi',
    'Preview and code views in documentation',
  ],
  h02a: [
    'Jalur dari artikel ke kategori koleksi induk',
    'Path from an article to its parent collection',
  ],
  h03a: ['Navigasi sisi pada editor gambar di tablet', 'Side navigation for a tablet image editor'],
  h04a: ['Tujuan utama aplikasi perjalanan di ponsel', 'Main destinations in a mobile travel app'],
  h06a: ['Pencarian perintah di aplikasi ilustrasi', 'Command lookup in an illustration tool'],
  h07a: [
    'Arsip yang perlu ditelusuri ulang berdasarkan halaman',
    'Archive that readers revisit by page number',
  ],
  i01a: ['Silabus kelas dengan rincian per bab', 'Class syllabus with expandable chapter details'],
  i02a: ['Konfirmasi penerapan tema baru', 'Confirmation before applying a new theme'],
  i03a: ['Palet tinta yang terbuka di dekat alat gambar', 'Ink palette beside a drawing tool'],
  i04a: ['Keterangan tombol ekspor yang menggunakan ikon', 'Explanation for an icon-only export button'],
  i05a: ['Pilihan pengurutan daftar nilai pada layar ponsel', 'Sort options for a mobile score list'],
  i07a: ['Tinjauan foto ukuran besar dari galeri', 'Full-size inspection of a gallery photo'],
  j01a: ['Pemeriksaan format email pada formulir pendaftaran', 'Email format check on a sign-up form'],
  j01b: [
    'Pemeriksaan tanggal pulang di formulir tiket perjalanan',
    'Return date check in a ticket booking form',
  ],
  j02a: ['Pencarian stasiun pada formulir rute kereta', 'Station lookup in a train route form'],
  j03a: ['Pemilihan periode pendek pada laporan penjualan', 'Period selector on a sales report'],
  j06a: ['Sisa karakter pada kolom biografi profil', 'Remaining characters in a profile bio'],
  j08a: ['Pengaturan jumlah tiket per pengunjung', 'Ticket quantity per visitor'],
  j09a: ['Formulir nama penumpang untuk perjalanan bersama', 'Passenger names on a group booking'],
  k01a: [
    'Perpustakaan pola dengan filter pemicu dan teknologi',
    'Pattern library filtered by trigger and technology',
  ],
  k02a: [
    'Pencarian nama di daftar pola yang sudah dimuat',
    'Name lookup in an already loaded pattern list',
  ],
  k03a: ['Batas harga aktif di halaman hasil belanja', 'Active price limit on a shopping results page'],
  k06a: ['Pilihan urutan judul di indeks buku', 'Title sorting in a book index'],
  l01a: [
    'Tabel keberangkatan yang dapat diurutkan berdasarkan waktu',
    'Departure schedule sortable by time',
  ],
  l02a: ['Perbandingan waktu tempuh beberapa rute', 'Comparison of travel times across routes'],
  l03a: ['Daftar pesanan dengan rincian produk per baris', 'Order list with line items inside each row'],
  l04a: ['Pilihan beberapa foto untuk diekspor dari album', 'Photo selection for an album export'],
  m01a: [
    'Perpustakaan pribadi sebelum koleksi pertama dibuat',
    'Personal library before the first collection',
  ],
  m02a: [
    'Pemulihan posisi catatan setelah tidak sengaja diarsipkan',
    'Restoring a note after an accidental archive',
  ],
  m02b: [
    'Mengembalikan kartu tugas ke kolom dan posisi asal',
    'Returning a task to its original column and position',
  ],
  m04a: [
    'Tinjauan tanggal dan tujuan sebelum memesan tiket',
    'Reviewing travel dates and destinations before booking',
  ],
  n01a: ['Kontrol berlapis di atas peta dengan detail visual', 'Controls layered over a detailed map'],
  n02a: ['Indeks resep yang dibaca sambil memasak', 'Recipe index used while cooking'],
  n03a: ['Tombol pada simulasi panel perangkat audio', 'Buttons on a simulated audio deck'],
  n05a: [
    'Jadwal dan nomor ruang dalam katalog pameran',
    'Schedule and room numbers in an exhibition catalog',
  ],
  n06a: ['Pilihan cetakan dalam toko stiker', 'Print options in a sticker store'],
  n07a: ['Ringkasan laporan yang dicetak satu warna', 'Single-ink printed report summary'],
  n08a: ['Identitas warna sampul album instrumental', 'Color identity for an instrumental album cover'],
  o01a: [
    'Kartu belajar dengan pertanyaan di depan dan jawaban di baliknya',
    'Study card with a question on the front and answer on the back',
  ],
  o02a: [
    'Pratinjau sudut pandang poster di etalase digital',
    'Poster angle preview in a digital storefront',
  ],
  o03a: ['Hubungan antarruang pada denah pameran kecil', 'Room layout for a small exhibition'],
  o04a: [
    'Penjelasan susunan material di dalam sol sepatu',
    'Construction diagram of the materials in a shoe sole',
  ],
  p02a: ['Penunjuk pada area eksplorasi karya interaktif', 'Pointer in an interactive artwork explorer'],
  p04a: ['Label tindakan pada gambar proyek portofolio', 'Action label over a portfolio project image'],
  p08a: ['Umpan balik sentuhan pada kanvas gambar', 'Touch feedback on a drawing canvas'],
  p09a: ['Penentuan koordinat pada alat pemetaan', 'Coordinate selection in a mapping tool'],
  q01a: ['Kontrol formulir di atas berbagai warna latar', 'Form controls on changing backgrounds'],
  q02a: ['Grup isian yang saling berkaitan dalam formulir panjang', 'Related fields in a long form'],
  q06a: [
    'Tugas berikut yang menerima fokus setelah baris dihapus',
    'Next task receiving focus when a row is removed',
  ],
  q08a: [
    'Tombol pemindah tugas antarkolom tanpa seret',
    'Buttons to move tasks between columns without dragging',
  ],
  q46a: [
    'Pengaturan gerak di halaman dengan transisi ruang',
    'Motion preference on a page with spatial transitions',
  ],
  r04a: ['Panel ukuran dan harga dari daftar poster', 'Size and price panel from a poster catalog'],
  r05a: ['Penambahan kartu pos satu varian ke keranjang', 'Adding a single-variant postcard to a cart'],
  r06a: ['Pilihan cetakan dengan harga sesuai varian', 'Print selector with per-variant pricing'],
  r12a: [
    'Perbandingan bahan cetak dengan spesifikasi serupa',
    'Comparison of print materials with similar specifications',
  ],
  s01a: ['Daftar percakapan yang perlu dibalas', 'Inbox of conversations awaiting a reply'],
  s05a: [
    'Balasan yang merujuk satu pesan dalam percakapan panjang',
    'Reply referencing one message in a long thread',
  ],
  s06a: ['Reaksi peserta pada pesan diskusi kelompok', 'Participant reactions in a group discussion'],
  t01a: [
    'Tur produk dengan tiga adegan dalam satu bagian gulir',
    'Three product scenes within a single scroll section',
  ],
  t24a: [
    'Pemeriksaan posisi animasi pada waktu tertentu',
    'Checking animation poses at an exact point in time',
  ],
  t25a: ['Pemutar dengan tombol lompat antarbagian', 'Player with chapter jump controls'],
  t28a: ['Pengaturan kecepatan demo untuk belajar gerak', 'Playback speed control in a motion tutorial'],
  t29a: [
    'Indikator yang kembali ke posisi awal setelah satu isyarat',
    'Indicator returning to its starting point after one cue',
  ],
  t31a: [
    'Penekanan titik tengah pada pilihan simetris',
    'Center emphasis on a symmetric set of options',
  ],
  t39a: [
    'Kompas yang berpindah melintasi batas nol derajat',
    'Compass rotating across the zero-degree boundary',
  ],
  t40a: [
    'Panel yang bisa ditutup lagi saat masih terbuka sebagian',
    'Panel that can close while still opening',
  ],
}
export function application(id, t) {
  const pair = applications[id]
  if (pair?.length !== 2 || pair.some((entry) => !entry.trim()))
    throw Error('Missing application for ' + id)
  return t(...pair)
}
