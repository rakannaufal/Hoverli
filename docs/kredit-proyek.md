# Kredit dan rekomendasi proyek

[Alur di galeri](galeri-lokal.md) · [Operasi](operasi.md) · [Sumber kuota](../src/lib/credits.ts)

## Saldo akun

| Pengguna | Gambar per bulan | Rekaman per bulan | Batas periode dalam WIB |
| --- | ---: | ---: | --- |
| Tamu | Contoh bawaan | Contoh bawaan | Tanpa saldo |
| Gratis | 20 | 2 | Tanggal 1 pukul 00.00 |
| Pro aktif | 100 | 20 | Hari dan jam mulai langganan, paling lambat saat paket berakhir |

Satu area dengan kandidat memakai satu kredit gambar. Rekaman dengan beberapa interval tetap memakai satu kredit rekaman. Memutar ulang, membuka hasil yang masih aktif, mengubah konteks, membandingkan, menyimpan dan mengekspor tidak memakai kredit. Tidak ada pembelian otomatis. Paket panjang mendapat jatah per bulan. Bulan pendek memakai hari terakhir, lalu kembali ke tanggal acuan. Sisa Gratis bulan yang sama berlaku lagi setelah Pro berakhir. Koreksi hanya memengaruhi periode asal.

## Batas kepercayaan dan privasi

- Berkas diproses di peramban tanpa model AI. Pemilih lokal memeriksa format, ukuran, resolusi dan durasi. Pengguna dapat memodifikasi aplikasi di perangkatnya. Layanan membatasi pemberian hasil resmi per akun. Identitas berkas acak tidak membuktikan dua unggahan berisi gambar yang sama.
- Sesi menentukan pemilik. Pemeriksaan asal permintaan, pembatasan laju, skema ketat dan batas panjang berlaku sebelum perubahan. API hanya menerima ID acak pemeriksaan dan media, satu kategori gambar atau durasi serta urutan kategori gerak. Jangan catat isi permintaan. Klien tidak menentukan biaya, periode atau paket.
- Transaksi per pemilik mencegah dua tab memakai saldo terakhir. Permintaan ulang memakai kunci yang sama. Bukti HMAC memeriksa kesamaan masukan tanpa menyimpan piksel atau urutan gerak. Hasil yang tidak bisa direkonstruksi saat permintaan yang sama diulang dikoreksi satu kali. Jika kunci layanan berganti atau halaman ditutup sebelum pemulihan, periksa riwayat dan gunakan laporan.
- Akun menampilkan maksimal 30 transaksi terakhir dalam 90 hari. Pembersihan terjadwal menghapus bukti lama beserta tiket terkait. Tinjau retensi, pemberitahuan pengguna, kebijakan cadangan dan izin akses sebelum aktivasi riil.
- Dukungan memeriksa tiket. Keuangan mengusulkan. Pemeriksa keuangan terpisah menyetujui atau menolak. Akses pembuat usulan diperiksa kembali saat persetujuan. Auditor dapat membaca. Pengelola tunggal tidak boleh menyetujui usulannya sendiri. Koreksi kredit tidak mengembalikan uang.
- Catatan privat papan tidak disertakan dalam brief. Konteks dan suntingan draf berada di tab aktif. Unduh teks sebelum berpindah papan. Periksa isinya sebelum membagikan.

## Bukti untuk filter

Setelah konten dibangun, ukur dari poster, sumber dan klip lokal menggunakan Node 24 dan FFmpeg. Jika hanya keputusan editorial yang berubah, gunakan pengukuran yang masih cocok dengan revisi.

```sh
npm run projects:measure
npm run projects:audit
npm run projects:check
```

`examples/project-reviews.json` berisi ID, versi Indonesia, versi Inggris, daftar proyek, daftar gaya dan intensitas jika ada koreksi. Nilai kosong untuk intensitas menggunakan estimasi dari klip Inggris 8 bingkai per detik. Kurasi memeriksa hierarki dan tugas, lalu menandai batas khusus di materi Penggunaan. Jangan memberi label berdasarkan nama teknologi saja. Ukuran menggunakan versi bahasa terbesar. Berkas lebih kecil belum tentu berjalan lebih mulus.

Di katalog Editor, pilih Bandingkan lalu Tinjau kecocokan proyek. Periksa kedua bahasa dan setiap teknologi. Pilih label dan intensitas lalu salin draf. Draf menyertakan kedua versi. Ganti baris untuk ID yang sudah ada atau tambahkan satu baris baru dalam `examples/project-reviews.json` melalui tinjauan kode. Editor tidak bisa menerbitkannya sendiri. Templat brief ada di `src/server/boards.ts` dan mengikuti peninjauan rilis yang sama.

Untuk merekam bukti baru, jalankan dari terminal kedua saat pratinjau lokal aktif. Contoh berikut memilih tiga ID. Gunakan daftar yang sama selama tiga langkah agar bukti kontrol dan pratinjau cocok. Hasil di luar pilihan dipertahankan. Jika ada kegagalan, perbaiki dahulu lalu ulangi kelompok tersebut.

```sh
export ONLY_EXAMPLES='^(a02a|h02a|c01a)$'
node tests/project-inputs.mjs
PROJECT_PILOT=1 FRAME_WORKERS=2 node tests/frames.mjs
node scripts/project-audit.mjs --record
unset ONLY_EXAMPLES
npm run projects:check
```

Tinjau `outputs/hoverli/audit-proyek.csv`. Satu baris mewakili satu implementasi. Hitung demo berdasarkan ID unik. Uji kontrol awal memakai keyboard dan emulasi sentuh di Chromium dengan gerak dikurangi. Aksi penunjuk berasal dari uji pratinjau. Hasil ini belum membuktikan kompatibilitas semua perangkat. Rekomendasi memerlukan tinjauan visual, pratinjau kedua bahasa, indikasi pengurangan gerak di sumber, dan bukti interaksi. Kecocokan Corporate tidak memberi hak penggunaan komersial.

Untuk studi seret dan hover, verifikasi hasil tugas tanpa seretan atau sorotan. Contohnya, seleksi tabel harus memilih enam sel yang tepat dan menjumlahkan nilainya menjadi 39. Jalankan kelompok yang sama untuk setiap langkah.

```sh
export ONLY_EXAMPLES="$(node --input-type=module -e "import {studies} from './examples/studies/index.mjs'; console.log('^(' + studies.filter(s=>['drag','hover'].includes(s.trigger)).map(s=>s.id).join('|') + ')$')")"
node tests/project-inputs.mjs
PROJECT_PILOT=1 FRAME_WORKERS=2 node tests/frames.mjs
npm run test:alternatives
node scripts/project-audit.mjs --record --alternatives
unset ONLY_EXAMPLES
npm run projects:check
```

Setiap revisi ID dan EN harus lulus dengan keyboard serta ketukan tanpa seret. Bukti mengikuti pasangan revisi dan teknologi dalam `examples/project-checks.json`. Jika salah satu revisi berubah, pola tertahan sampai diuji lagi. Perekaman biasa mempertahankan hasil tugas yang masih berlaku. Studi sampel pena menguji jalur simulasi dengan titik pilihan pengguna. Pengukuran perangkat pena asli memerlukan perangkat fisik.

Tanpa `ONLY_EXAMPLES`, lajur pemeriksaan `node tests/project-inputs.mjs` menghasilkan `outputs/hoverli/perangkat-proyek.csv` untuk seluruh implementasi yang ditinjau. Pemeriksaan langsung versi Inggris mencatat lebar halaman awal serta apakah tombol Tab mencapai elemen berfokus terlihat pada 1.024 px, atau kontrol pertama menerima sentuhan pada 375 px. Demo statis, otomatis, gulir atau kanvas dapat berfungsi tanpa kontrol HTML. Bukti ini saja belum cukup untuk memasukkan pola ke Rekomendasi. Jangan gabungkan hasil dari kelompok berbeda atau mengedit status kelulusan secara manual.

Jika ada masalah pengukuran, gunakan `node tests/project-inputs.mjs --recheck` dalam sesi uji yang sama untuk mengulang kasus melebar atau kontrol yang belum terjangkau. Perintah ini mencocokkan ID, teknologi, revisi dan jenis input dengan hasil sebelumnya. Gunakan pemeriksaan lengkap saat peramban, cakupan atau kondisi perangkat berubah. Laporan perangkat tidak mengubah bukti kelayakan rekomendasi secara otomatis.

## Peluncuran dan pemulihan

1. Siapkan cadangan yang sudah diuji pemulihannya. Terapkan migrasi berurutan sampai 023 di lingkungan uji. Perubahan 020–023 membuat buku penggunaan, tiket dan pemeriksaan persetujuan. Terapkan ulang hak aplikasi, layanan publik dan pekerjaan retensi lewat alur migrasi. Jangan memberi browser akses tabel langsung.
2. Uji dengan akun sintetis. Jalankan `npm run test:migrations`, `npm run test:runtime`, `npm run test:retention` dan `npm run test:operations` pada basis data lokal terisolasi. Dengan layanan lokal aktif, jalankan `npm run test:projects`, `npm run test:pro`, `npm run test:account` dan `npm run test:bookmarks`.
3. Jika pemeriksaan pribadi bermasalah, atur `GUIDE_RECOGNITION=off` dan mulai ulang layanan. Galeri serta riwayat tetap tersedia. Jika perlu menonaktifkan filter baru, bangun ulang dengan `PUBLIC_PROJECT_FILTERS=0`. Jangan memulihkan versi yang melayani media pribadi tanpa pembatasan saldo. Pertahankan catatan kredit yang sudah ada.
4. Sebelum membuka layanan, pastikan pemeriksa independen tersedia dan kebijakan terbaru disahkan. Evaluasi empat minggu setelah beta resmi berjalan. Jangan menyimpan media atau kueri pribadi untuk pengukuran.
