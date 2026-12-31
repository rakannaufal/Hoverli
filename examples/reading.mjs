// The final state can be read without running any code in a frame.
const endings = {
  a01b: [
    'Penanda berhenti di dermaga, 7 km dari stasiun.',
    'The marker reaches the pier, 7 km from the station.',
  ],
  a02a: [
    'Judul kolom tetap bersebelahan dengan angka pada baris terakhir.',
    'The column headings remain aligned with the last row.',
  ],
  a03a: [
    'Garis terisi dari titik kiri bawah hingga ujung kanan atas.',
    'The line fills from the lower left to the upper right.',
  ],
  a04a: [
    'Batang mencapai tinggi masing-masing dan membentuk grafik lengkap.',
    'The bars reach their respective heights to complete the chart.',
  ],
  a05a: [
    'Judul dan latar bergerak dengan jarak berbeda sehingga lereng tampak lebih jauh.',
    'The title and landscape travel different distances, giving the hills depth.',
  ],
  a06a: [
    'Tepi bab terdekat sejajar dengan batas bidang baca.',
    'The nearest chapter aligns with the reading edge.',
  ],
  a07a: [
    'Penanda beralih ke nama bab yang masuk ke area baca.',
    'The marker follows the chapter entering the reading area.',
  ],
  a09a: [
    'Garis penuh di ujung artikel dan berkurang saat pembaca kembali.',
    'The bar fills at the end and shrinks when moving back.',
  ],
  a29a: [
    'Panorama berikutnya masuk dari kanan. Gulir biasa berlanjut setelah bagian terakhir.',
    'Each panorama enters from the right. Normal scrolling resumes after the last one.',
  ],
  b01b: [
    'Gelombang melebar saat diputar dan kembali datar ketika dijeda.',
    'The waveform expands during playback and flattens on pause.',
  ],
  b02a: [
    'Gambar kecil menjadi sampul artikel. Kembali memulihkan fokus pada gambar pilihan.',
    'The thumbnail becomes the cover. Returning restores focus to that thumbnail.',
  ],
  b02b: [
    'Panel menampilkan cetakan yang dipilih beserta ukurannya, 30 × 40 cm.',
    'The panel shows the chosen print and its dimensions, 30 × 40 cm.',
  ],
  b03a: [
    'Pemandangan danau berwarna menggantikan bukit monokrom pada posisi yang sama.',
    'The color lake scene replaces the monochrome hills in place.',
  ],
  b04a: [
    'Dua sudut mengecil sehingga lingkaran berubah menjadi kelopak.',
    'Two corners sharpen to turn the circle into a petal.',
  ],
  b05a: [
    'Keempat nomor berurutan dari atas ke bawah, tetap dalam urutan awal.',
    'The four numbers form a vertical list in the original order.',
  ],
  b08a: [
    'Lingkaran dari kiri bawah membuka gambar danau hingga menutupi layar gambar.',
    'A circle grows from the lower left until the lake fills the image area.',
  ],
  b09a: [
    'Warna tengah muncul pertama, diikuti pasangan warna di kiri dan kanan.',
    'The middle swatch appears first, followed by pairs on either side.',
  ],
  b37a: [
    'Tepi diagonal membuka gambar dari kiri atas ke kanan bawah.',
    'A diagonal edge reveals the new scene from top left to bottom right.',
  ],
  b105a: [
    'Kontur selesai digambar tanpa memindahkan objek di atasnya.',
    'The stroke is revealed in place. No object travels along it.',
  ],
  b118a: [
    'Titik berpindah ke sisi berlawanan. Posisi akhir sesuai status sakelar.',
    'The dot settles on the opposite side, matching the switch state.',
  ],
  b153a: [
    'Jalur warna baru mulai setelah jalur sketsa penuh.',
    'The color track waits for the sketch track to fill.',
  ],
  b154a: ['Kedua jalur dimulai dan selesai bersamaan.', 'The two tracks start and finish together.'],
  b196a: [
    'Titik tiba di ujung rute. Bentuk garis tetap sama.',
    'The marker reaches the destination. The path stays unchanged.',
  ],
  c01a: [
    'Tombol tidak dapat ditekan saat menyimpan, lalu tersedia lagi saat selesai.',
    'The button is unavailable during the save and enabled again on completion.',
  ],
  c02a: [
    'Gambar dan judul mengisi ruang yang sudah disiapkan.',
    'The image and title fill their reserved space.',
  ],
  c03a: [
    'Setiap langkah menambah 25% sampai empat langkah selesai.',
    'Each step adds 25% until all four are complete.',
  ],
  c05a: [
    'Salinan tetap ada di daftar setelah pesan pemberitahuan ditutup.',
    'The copy stays in the list after the toast is dismissed.',
  ],
  c13a: [
    'Angka tengah dan panjang busur selalu menyatakan persentase yang sama.',
    'The center number and the arc express the same percentage.',
  ],
  c17a: [
    'Tugas dicoret dan penghitung bertambah hingga 3 dari 3.',
    'Tasks are crossed out and the count reaches 3 of 3.',
  ],
  c53a: [
    'Tombol terangkat saat fokus lalu berlabel sudah dibaca setelah ditekan.',
    'The focused button lifts. Activation changes its label to Read.',
  ],
  d01a: [
    'Teks menyesuaikan lebar bidang dalam rentang ukuran yang dibatasi.',
    'The title follows the container within a bounded size range.',
  ],
  d06a: [
    'Ringkasan tiga baris terbuka menjadi paragraf lengkap.',
    'The three-line excerpt expands into a full paragraph.',
  ],
  d08a: ['Angka berhenti pada jarak akhir 128 km.', 'The counter reaches its final distance of 128 km.'],
  d10a: [
    'Huruf pertama menempati beberapa baris di samping isi paragraf.',
    'The first letter spans multiple lines next to the paragraph.',
  ],
  d11a: [
    'Setiap huruf hadir terpisah hingga kalimat terbaca utuh.',
    'Individual letters appear until the text is complete.',
  ],
  d12a: ['Satu kata lengkap hadir pada tiap giliran.', 'Each step reveals a whole word.'],
  d13a: [
    'Baris utuh melewati batas bawah masker dan berhenti di posisi baca.',
    'Whole lines rise through the mask and stop at their reading positions.',
  ],
  e02a: [
    'Potongan lengkung membuka lanskap penuh, lalu dapat ditutup kembali.',
    'The arch opens to a full landscape and can close again.',
  ],
  e03a: [
    'Area bundar memperlihatkan bagian gambar dua kali lebih besar.',
    'A circular area shows the selected detail at double size.',
  ],
  e05a: [
    'Nomor satu menunjukkan puncak. Nomor dua menunjukkan permukaan air.',
    'Marker one identifies the summit and marker two the water surface.',
  ],
  e11a: [
    'Gambar kedua menunjukkan bukit. Hanya kontrol kembali yang aktif.',
    'The second image shows the hills. Only Previous remains available.',
  ],
  f01a: [
    'Tempat berpindah urutan dan posisi baru diumumkan di bawah daftar.',
    'The place changes order and the new position appears below the list.',
  ],
  f09a: [
    'Panel indeks dapat mengisi 32% hingga 64% bidang. Sisa ruang untuk artikel.',
    'The index occupies 32% to 64% of the space. The article takes the rest.',
  ],
  f46a: [
    'Seluruh sisi kartu tetap berada di dalam kanvas.',
    'Every side of the tile stays inside the canvas.',
  ],
  f47a: [
    'Keping melambat setelah dilepas dan berhenti sebelum keluar bidang.',
    'The puck slows after release and stops within the track.',
  ],
  g01a: [
    'Memilih Danau mengganti gambar tanpa menghilangkan daftar.',
    'Choosing Lake replaces the illustration while keeping the list.',
  ],
  g01b: [
    'Pesan terbuka dan penanda baru pada baris tersebut hilang.',
    'The chosen message opens and its unread marker disappears.',
  ],
  g02a: [
    'Kolom berubah menjadi susunan vertikal saat bidang mengecil.',
    'Columns stack vertically on narrower screens.',
  ],
  g03a: [
    'Tinggi tiap poster dipertahankan saat jumlah kolom berubah.',
    'Each poster keeps its height when the column count changes.',
  ],
  g05a: [
    'Gambar menyentuh kedua tepi layar sedangkan teks tetap di kolom tengah.',
    'The image reaches both edges while text stays centered in its column.',
  ],
  g06a: [
    'Sorotan berpindah ke seluruh kolom kelas yang dipilih.',
    'The highlight moves to the full column for the selected class.',
  ],
  h01a: [
    'Panel kode menunjukkan aturan radius yang menghasilkan lingkaran.',
    'The code panel shows the radius rule that produces the circle.',
  ],
  h02a: [
    'Jejak memendek di kategori induk dan memanjang saat membuka buku.',
    'The trail shortens at the parent and grows when opening the book.',
  ],
  h03a: [
    'Judul dokumen berganti sesuai area yang dipilih di kiri.',
    'The document title follows the selected section on the left.',
  ],
  h04a: [
    'Pilihan tiket menampilkan nomor A · 04 dan menandai tujuan aktif.',
    'The ticket view shows A · 04 and marks the active destination.',
  ],
  h06a: [
    'Perintah mengubah ukuran kanvas dan menutup kotak pencarian.',
    'The command changes the canvas dimensions and closes search.',
  ],
  h07a: [
    'Halaman ketiga memuat edisi Juli, Agustus dan September.',
    'The third page lists the July, August, and September issues.',
  ],
  i01a: [
    'Isi bab baru terbuka dan bab sebelumnya tertutup.',
    'The new chapter opens and the previous one closes.',
  ],
  i02a: [
    'Terapkan mengganti tema. Batal mengembalikan fokus tanpa mengubahnya.',
    'Apply changes the theme. Cancel restores focus without changing it.',
  ],
  i03a: [
    'Teks memakai tinta pilihan dan palet tertutup.',
    'The text uses the selected ink and the palette closes.',
  ],
  i04a: [
    'Ikon menjelaskan tindakan. Setelah ditekan, ukuran 1280 × 720 px tampil.',
    'The hint names the action. Activation reveals 1280 × 720 px.',
  ],
  i05a: [
    'Urutan dari kecil menjadi 15, 32, 48. Urutan dari besar membaliknya.',
    'Ascending order gives 15, 32, 48. Descending reverses it.',
  ],
  i07a: [
    'Lanskap terbuka utuh. Menutupnya mengembalikan fokus ke gambar kecil.',
    'The full landscape opens. Closing returns focus to the thumbnail.',
  ],
  j01a: [
    'Format tidak lengkap ditandai. Alamat yang valid menghapus pesan kesalahan.',
    'Incomplete addresses are flagged. A valid address clears the error.',
  ],
  j01b: [
    'Tanggal pulang hanya diterima pada hari keberangkatan atau setelahnya.',
    'The return must be on or after the departure date.',
  ],
  j02a: [
    'Memilih nama stasiun lengkap mengubah status menjadi terpilih.',
    'Choosing a complete station name confirms the selection.',
  ],
  j03a: [
    'Periode hari, pekan dan bulan menampilkan 18, 124 dan 506 pembaca.',
    'Day, week, and month show 18, 124, and 506 readers.',
  ],
  j06a: [
    'Pesan terlalu panjang tampil setelah karakter keempat puluh.',
    'A warning appears after the fortieth character.',
  ],
  j08a: [
    'Tombol kurang berhenti pada satu, tambah berhenti pada empat.',
    'Decrease stops at one ticket and increase at four.',
  ],
  j09a: [
    'Kolom baru menerima fokus. Menghapusnya mempertahankan isian lain.',
    'A new field receives focus. Removing it keeps the remaining values.',
  ],
  k01a: ['Gulir dan CSS menyisakan Pinned Section.', 'Scroll and CSS leave only Pinned Section.'],
  k02a: [
    'Kata “pa” menyisakan Parallax Scrolling dan SVG Path Morph.',
    'The text “pa” leaves Parallax Scrolling and SVG Path Morph.',
  ],
  k03a: [
    'Menghapus batas bawah mengembalikan produk Rp35.000.',
    'Removing the minimum brings the Rp35,000 item back.',
  ],
  k06a: ['Card Flip berada di awal urutan A–Z.', 'Card Flip comes first in alphabetical order.'],
  l01a: [
    'Jam 14:05 berada di atas saat diurutkan dari waktu terakhir.',
    'The 14:05 departure comes first in descending order.',
  ],
  l02a: [
    'Batang terpanjang menunjukkan 56 menit jalan kaki ke hutan.',
    'The longest bar shows a 56-minute walk to the forest.',
  ],
  l03a: [
    'Baris detail pesanan pertama menampilkan satu poster.',
    'The first order expands to reveal one poster.',
  ],
  l04a: [
    'Satu pilihan memberi tanda campuran. Memilih semua memberi tanda centang.',
    'One photo creates a mixed state. Selecting all shows a check.',
  ],
  m01a: [
    'Papan kosong diganti oleh koleksi pertama dengan nol item.',
    'The empty view gives way to the first collection with zero items.',
  ],
  m02a: [
    'Urungkan mengembalikan catatan ke posisi awal tanpa duplikat.',
    'Undo restores the note to its original position without a duplicate.',
  ],
  m02b: [
    'Pemindahan terakhir dipulihkan lebih dulu. Dua kali urungkan memulihkan urutan awal.',
    'The latest move is undone first. Two undos restore the initial order.',
  ],
  m04a: [
    'Ringkasan menyebut rute pilihan dan satu tiket. Ubah mempertahankan pilihan.',
    'The review shows the route and one ticket. Edit preserves the choice.',
  ],
  n02a: [
    'Nama resep membuka bahan di bidang berwarna yang sama.',
    'Each recipe opens its ingredients in the same color block.',
  ],
  n03a: [
    'Permukaan tombol Bass menjadi cekung dan label menunjukkan status aktif.',
    'The Bass button appears pressed in and its label reads On.',
  ],
  n05a: [
    'Nomor, judul dan waktu membentuk tiga kolom lurus di setiap baris.',
    'Numbers, titles, and times align in three columns.',
  ],
  n06a: [
    'Bayangan mengecil saat tombol ditekan dan jumlah stiker bertambah.',
    'The shadow contracts on press and the sticker count increases.',
  ],
  n07a: [
    'Angka 48 paling besar. Jenis pohon dan edisi memakai ukuran lebih kecil.',
    'The number 48 dominates. Species and edition appear in smaller type.',
  ],
  n08a: [
    'Pusat warna jingga berpindah di antara ungu dan biru.',
    'The orange center shifts between violet and blue.',
  ],
  o02a: [
    'Tepi poster mendekat atau menjauh sesuai sudut yang dipilih.',
    'The poster edge tilts toward or away from the viewer.',
  ],
  o03a: [
    'Keempat ruang tetap bertetangga saat dilihat dari atas.',
    'The four rooms retain their neighbors in the overhead view.',
  ],
  p02a: [
    'Lingkaran menyusul penunjuk lalu berhenti tepat di titik terakhir.',
    'The ring catches up and stops at the final pointer location.',
  ],
  p04a: [
    'Label mengikuti penunjuk. Judul karya muncul di bawah gambar saat ditekan.',
    'The label follows the pointer. Pressing shows the title below.',
  ],
  p08a: [
    'Riak menyebar dari sentuhan dan angka bertambah satu.',
    'The ripple spreads from the tap and the count increases by one.',
  ],
  p09a: [
    'Dua garis berpotongan pada titik yang nilainya tampil sebagai X dan Y.',
    'The lines cross at the point described by X and Y.',
  ],
  q01a: [
    'Garis terang dan gelap menandai tombol tujuan saat memakai Tab.',
    'A light and dark outline identifies the destination under keyboard focus.',
  ],
  q02a: [
    'Batas grup tetap aktif saat fokus berpindah dari asal ke tujuan.',
    'The group stays highlighted while moving from origin to destination.',
  ],
  q06a: [
    'Fokus beralih ke tugas terdekat atau tombol pulihkan jika daftar kosong.',
    'Focus moves to a nearby task or Restore when the list is empty.',
  ],
  q08a: [
    'Logo berpindah ke kolom selesai dengan satu ketukan.',
    'The logo moves to Done with a single tap.',
  ],
  r04a: [
    'Poster pilihan tampil bersama ukuran dan harga tanpa meninggalkan daftar.',
    'The selected poster opens with size and price in the listing.',
  ],
  r05a: [
    'Dua kartu pos berjumlah Rp24.000 di keranjang simulasi.',
    'Two postcards total Rp24,000 in the sample cart.',
  ],
  r06a: [
    'Ukuran A3 memperbesar ilustrasi dan menampilkan harga Rp50.000.',
    'Choosing A3 enlarges the print and shows Rp50,000.',
  ],
  r12a: [
    'Ukuran dan warna disembunyikan agar berat kertas mudah dibandingkan.',
    'Size and color disappear to isolate paper weight.',
  ],
  s01a: [
    'Penanda baru hilang pada percakapan yang dibuka.',
    'The unread marker disappears on the opened conversation.',
  ],
  s05a: [
    'Jawaban singkat memuat kutipan pertanyaan yang dipilih.',
    'The short reply includes the selected question.',
  ],
  s06a: [
    'Reaksi pertama menambah satu. Tekanan kedua menariknya kembali.',
    'The first press adds one. The second retracts it.',
  ],
  t01a: [
    'Bentuk, warna dan gerak tampil berurutan pada satu posisi tetap.',
    'Shape, color, and motion appear in order at one fixed position.',
  ],
  t24a: [
    'Posisi tengah berarti setengah perjalanan dan rotasi 90°.',
    'At the midpoint the marker is halfway across and rotated 90°.',
  ],
  t25a: [
    'Tombol 0%, 50% dan 100% menunjuk awal, tengah dan akhir lintasan.',
    'The 0%, 50%, and 100% buttons address the start, middle, and end.',
  ],
  t28a: [
    'Kecepatan dua kali lipat mempersingkat waktu tanpa mengubah tujuan.',
    'Double speed halves the duration without changing the destination.',
  ],
  t29a: [
    'Setelah mencapai ujung kanan, penanda kembali ke titik awal.',
    'After reaching the right edge the marker returns to the start.',
  ],
  t31a: [
    'Kedua tepi memulai urutan. Batang tengah muncul terakhir.',
    'The outer bars begin. The center bar appears last.',
  ],
  t39a: [
    'Jarum melewati utara dengan putaran pendek 20°.',
    'The needle crosses north in a short 20° turn.',
  ],
  t40a: [
    'Gerak berbalik dari posisi saat tombol ditekan lagi.',
    'A second press reverses movement from the current position.',
  ],
}
export function steps(item, data, term, t) {
  if (data.stages) return data.stages
  const ending = data.ending ? [data.ending, data.ending] : endings[item.id]
  if (!ending) throw Error('Missing static outcome ' + item.id)
  return [t(term.description, term.description_en) + '.', data.instruction, t(...ending)]
}
export function inclusive(trigger, t) {
  const notes = {
    scroll: [
      'Gunakan Page Down atau spasi di dalam contoh. Sediakan urutan baca yang sama ketika gerak dimatikan.',
      'Use Page Down or Space inside the example. Preserve reading order when motion is off.',
    ],
    press: [
      'Gunakan Tab lalu Enter atau spasi pada tombol. Sampaikan hasil tindakan melalui teks atau status kontrol.',
      'Tab to a button and use Enter or Space. Keep outcomes clear in text or control state.',
    ],
    drag: [
      'Sediakan kontrol keyboard sebagai alternatif menyeret. Pastikan urutan baca mengikuti posisi baru.',
      'Provide keyboard controls as an alternative to dragging. Keep reading order aligned with the new position.',
    ],
    focus: [
      'Tekan Tab dan Shift+Tab untuk mengikuti perpindahan fokus dua arah. Periksa batas fokus pada latar terang dan gelap.',
      'Use Tab and Shift+Tab to follow focus in both directions. Check outlines on light and dark surfaces.',
    ],
    hover: [
      'Pada layar sentuh, berikan hasil yang setara melalui ketukan atau kontrol tersendiri. Pertahankan fokus keyboard.',
      'Provide an equivalent tap or separate control for touch devices. Preserve keyboard focus.',
    ],
    view: [
      'Periksa urutan baca dengan pembaca layar dan pastikan isi terbaca saat teks diperbesar dua kali.',
      'Check screen reader order and readability at twice the normal text size.',
    ],
    input: [
      'Tab menuju isian. Gunakan label yang tetap terlihat dan hubungkan pesan validasi dengan isian terkait.',
      'Tab to the input. Keep labels visible and associate validation messages with the right field.',
    ],
  }
  return t(...notes[trigger])
}
