# Pengembangan Hoverli

[README](../README.md) · [Menjalankan galeri](#menjalankan-galeri) · [Simulasi Pro](#papan-dan-langganan-uji) · [Konfigurasi](#konfigurasi-dan-operasi) · [Pengujian](#verifikasi)

Jalankan semua perintah dari direktori proyek. Untuk membaca panduan penggunaan, jalankan server lokal lalu buka [Dokumentasi](http://localhost:4321/id/docs) atau [Docs](http://localhost:4321/en/docs).

## Menjalankan galeri

Gunakan Node.js 24 sesuai [.nvmrc](../.nvmrc), npm dan Chrome. Pengujian Galeri V6 memakai Node 24.22.0 dan npm 11.19.1. Simulasi Pro memakai PostgreSQL 17.11. Galeri tidak memerlukan PostgreSQL, kunci API atau berkas `.env`. Gunakan direktori proyek yang berisi [package.json](../package.json).

```sh
npm ci --ignore-scripts
npm run dev
```

Buka [localhost:4321/id](http://localhost:4321/id). Proses yang sama melayani contoh pada `http://127.0.0.1:4322`. Gunakan nama host tersebut apa adanya agar kebijakan asal dan komunikasi pratinjau berlaku. Hentikan kedua server dengan Ctrl+C sebelum menjalankan mode lain di port yang sama.

Untuk meninjau keluaran build lengkap, jalankan langkah berikut.

```sh
npm run build
npm run preview
```

`build` membuat data turunan, dua poster per implementasi dan bahasa, ZIP, HTML dan program server lalu memeriksa hasil. Poster tersimpan per revisi. Chrome dibutuhkan saat menambah atau mengganti contoh, atau ketika poster belum tersedia. Tetapkan `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` ke browser kompatibel jika Chrome tidak ditemukan. Setelah mengubah sumber demo, mulai ulang `dev` atau ulangi `build` dan `preview`. Hentikan proses pratinjau lama sebelum membangun ulang agar hash CSP dan data mengikuti build yang sama.

### Mengisi tautan media sosial

Isi URL profil lengkap berawalan `https://` pada `socialLinks` di [src/lib/brand.mjs](../src/lib/brand.mjs) untuk X, Facebook, Instagram, dan Pinterest. Biarkan nilai kosong agar ikon tetap terlihat tanpa tautan. Jalankan ulang `npm run build` untuk memperbarui footer di kedua bahasa.

## Memeriksa alur pengunjung

Di [beranda](http://localhost:4321/id), gerakkan mouse di atas kisi biru. Garis mengikuti kursor sebentar dan gambar bergeser sedikit. Area klik tetap di tempat. Pilih gambar untuk membuka contoh dan baca kodenya di tab **Kode**. Gerak pembuka berlangsung sekali, paling lama 4,8 detik.

Deretan teknologi bergerak otomatis di bawah kisi. Sorot untuk menjeda atau sentuh untuk menggeser. Dengan keyboard, gunakan Tab untuk masuk lalu panah kiri dan kanan untuk menjelajah. Tekan spasi untuk mempertahankan jeda, lalu spasi lagi untuk melanjutkan. Saat minim gerak atau hemat data aktif, geser daftar secara manual.

Di bagian **Apa nama efek ini?**, bandingkan Pinned Section, Staggered Entrance, dan SVG Path Morph. Di **Jelajahi kategori**, sorot salah satu dari empat baris atau gunakan Tab untuk melihat ilustrasinya bergerak. Di ponsel, ilustrasi bergerak sekali saat baris masuk layar. Buka **16 kategori lainnya** untuk melihat sisa daftar. Setelah daftar kategori, baca **Di balik Pinned Section** untuk mencocokkan diagram kincir dengan aturan CSS. Mode minim gerak dan hemat data yang terdeteksi menonaktifkan gerak pembuka, jejak dan animasi diagram. Tanpa JavaScript, tautan dan contoh CSS tetap tersedia.

1. Pilih **Cari dari cirinya**. Ketik `gambar diam teks jalan` atau buka [Pinned Section](http://localhost:4321/id/contoh/a01a). Gulir di dalam contoh untuk mempertahankan diagram di samping langkah. Di beranda, tiga poster berfungsi sebagai tautan langsung tanpa memuat mesin animasi.
2. Beralih dari HTML / CSS ke GSAP untuk membandingkan implementasi. Buka [SVG Path Morph](http://localhost:4321/id/contoh/b01a?impl=gsap), lalu tekan Putar dan Jeda. **Lihat tanpa gerak** menampilkan urutan perubahan.
3. Pada [tab Kode](http://localhost:4321/id/contoh/b01a?tab=code&impl=gsap), pilih berkas untuk disalin atau unduh ZIP. Setelah ekstraksi, ikuti `README.md` dan `LICENSE.txt` di dalamnya. Untuk Pinned Section, versi HTML / CSS bisa dibuka langsung. Versi GSAP menyertakan lockfile dan memerlukan `npm ci --ignore-scripts` sebelum membuka `index.html`.
4. Buka **Penggunaan** untuk melihat alasan, batasan, alternatif, aksesibilitas dan istilah terkait. Salin tautan untuk membagikan contoh, tab dan teknologinya. Teks pencarian dan catatan pribadi tidak disertakan.
5. Gunakan `/` untuk pencarian, panah kiri atau kanan untuk memilih tab, Enter untuk membuka, dan Escape untuk menutup menu atau dialog. Di ponsel, tombol kembali mengembalikan hasil ke posisi terakhir. Favorit disimpan di browser perangkat ini.

### Menemukan nama dari ciri atau gambar

- Di [Galeri](http://localhost:4321/id/galeri#search), coba `fotonya diam saat teks bergulir`, `kotak beda ukuran` atau `a transparent card with a blurry background`. Cocokkan hingga tiga pola dengan ciri pembeda. Buka tab Penggunaan untuk menyalin nama, brief singkat dan tautan. Panduan tanpa demo tetap bisa menjadi jawaban.
- Buka [Kenali pola](http://localhost:4321/id/galeri#identify) atau [Identify patterns](http://localhost:4321/en/gallery#identify). Pilih ciri, atau pilih Gambar lalu tandai satu area. Gunakan PNG, JPEG atau WebP statis berizin yang sudah disamarkan, maksimal 8 MiB dan 16 megapiksel. Alternatif seret tersedia lewat pemilih area dan penggeser persen. Periksa hasil atau cari istilah lain sebelum memilih.
- Pencocokan lokal menggunakan kata kunci, warna, tepi dan susunan bidang. Tidak ada unggahan gambar, pembacaan teks pada gambar, pengenalan identitas atau layanan AI eksternal. Kandidat perlu ditinjau sendiri. Teknologi contoh menunjukkan salah satu cara penerapan.
- Dari [Pro](http://localhost:4321/id/pro), unduh contoh brief tanpa akun. Pada simulasi aktif, gunakan beberapa pilihan, beri arahan dan simpan proyek. Rekaman MP4 atau WebM yang didukung browser dibatasi 0,5–15 detik, 20 MiB dan 2.073.600 piksel. Browser mengirim durasi dan kategori gerak setiap 250 ms ke server lokal. Berkas, nama, audio dan piksel tetap di perangkat. Tutup pembanding atau hapus berkas untuk melepaskan pratinjau.

### Hak pakai

Baca [lisensi contoh](http://localhost:4321/id/lisensi), [ketentuan pustaka](http://localhost:4321/guide/third-party-notices.txt) dan [atribusi grafis](../public/technology-marks.txt). Nama, tautan dan teks brief dapat dibagikan kepada tim atau klien. Kode dan ilustrasi asli Hoverli tersedia untuk latihan lokal. Semua pustaka, font, logo dan merek tetap mengikuti hak masing-masing. Pro menyediakan analisis dan penyusunan brief. Sebelum rilis publik, verifikasi hak setiap materi dan sediakan kanal pengaduan yang dipantau.

### Menelusuri Galeri

Di [Galeri](http://localhost:4321/id/galeri) atau [Pattern gallery](http://localhost:4321/en/gallery), buka **Per kategori** untuk mengganti pengelompokan menjadi **Per topik**, **Per teknologi**, **Per komponen** atau **Per pemicu**. A–Z dan Z–A mengurutkan semua nama. Setiap skenario muncul sekali. Di bawah cuplikan ada ikon, nama, skenario dan pilihan teknologi.

Sorot kartu atau fokuskan dengan Tab untuk memutar satu video pendek tanpa suara. Mode minim gerak dan hemat data mempertahankan gambar diam. Klik, ketuk atau tekan Enter untuk mencoba demo di tab **Contoh**. Dari sini, buka **Kode** atau **Penggunaan**. Tutup dengan tombol silang, Escape atau tombol kembali browser untuk melanjutkan dari kartu semula. Tautan yang dibagikan membuka halaman detail mandiri.

- Buka **Topik**, lalu **Loading dan progres**. Tambahkan **Komponen** dan pilih **Tombol** untuk melihat proses menunggu dalam tombol. Pilih dua topik untuk melihat gabungannya.
- Ketik `huruf acak jadi kata` untuk menemukan [Text Scramble](http://localhost:4321/id/contoh/d14a), atau `kartu rapat lagi setelah filter` untuk [Filter Reflow Animation](http://localhost:4321/id/contoh/t58a). Buka [progres dua tahap](http://localhost:4321/id/contoh/c04a) untuk mencoba berbagai gaya indikator.
- Buka **Semua filter** lalu pilih **Gulir** di bagian **Pemicu** untuk melihat semua contoh yang mengikuti guliran, termasuk Pinned Timeline di Teknik GSAP. Tambahkan **GSAP** untuk membuka versi GSAP sejak pratinjau hingga kode dan ZIP.
- Pilih **Tombol** di bagian **Komponen** lalu **JavaScript** di **Teknologi** untuk melihat perilaku tombol yang dibuat dengan JavaScript tanpa pustaka. Coba juga mengetik `button gsap` atau `tombol javascript`.
- Ketik nama lengkap topik atau komponen bersama teknologi. `Animasi gulir GSAP` memilih topik Animasi gulir. `Gulir GSAP` memilih semua contoh dengan pemicu gulir, termasuk yang mengajarkan topik lain. `Kartu GSAP` dan `GSAP Card` memberi hasil yang sama. Untuk membatasi ke pustaka Motion saja, pakai filter teknologi atau ketik `Motion.js`.
- Menu **Kategori**, **Teknologi** dan **Komponen** menampilkan ikon seperti **Topik**, nama dan jumlah hasil. Ikon **Semua filter** juga menyediakan pemicu, tujuan dan contoh tersimpan. Dua teknologi yang dicentang menampilkan contoh dari salah satu atau keduanya. Gabungkan kelompok berbeda untuk mempersempit hasil.
- Hapus satu filter lewat tanda silang. Menutup dialog dengan Escape membatalkan draf. Tombol kembali dari detail memulihkan kelompok dan posisi daftar.
- Jika koneksi lambat, nama dan skenario pilihan tetap terlihat. Tombol tindakan muncul setelah data contoh terverifikasi. Jika gagal, pilih **Coba lagi** atau buka hasil lain.

### Mencari istilah

Di [Galeri](http://localhost:4321/id/galeri) atau [Gallery](http://localhost:4321/en/gallery), tekan `/` dan ketik nama, ciri, alias, teknik atau kode. Coba `gambar diam teks jalan`, `morph` atau `C21`. Hasil berubah saat mengetik. Kode seperti `C21` menampilkan semua skenario untuk satu istilah.

- **Galeri** terbuka lebih dulu. Pilih kartu untuk mencoba demo, membuka kode atau membaca tab **Penggunaan**. Contohnya [Motion Path](http://localhost:4321/id/contoh/b196a?tab=usage).
- **Kamus** menampilkan istilah tanpa demo. Buka [Hide on Scroll](http://localhost:4321/id/galeri#A08) untuk membaca penjelasan atau menyalin tautan. Filter khusus demo disembunyikan.
- Gunakan **Kategori** di kedua pilihan. Saat berpindah, kata pencarian dan kategori dipertahankan. Daftar dimulai dari halaman pertama. Jika hasil hanya ada di pilihan sebelah, gunakan tombol yang muncul di bawah pencarian.
- Escape menutup detail dan mengembalikan fokus ke kartu. Di kolom pencarian, Escape membersihkan isian tanpa mengubah filter. Jika indeks gagal dimuat pilih **Coba lagi**. Tanpa JavaScript, baca kartu dan berpindah halaman melalui tautan biasa.
- Alamat lama `/id/kamus` dan `/en/glossary` dialihkan permanen ke Galeri. Dengan JavaScript, kode di akhir tautan lama langsung membuka detailnya.

### Dokumentasi dan katalog JSON

Di [Dokumentasi](http://localhost:4321/id/docs), tekan `/` untuk mencari bagian, nama contoh, atau teknologi. Pilih baris pada [Pilihan teknologi](http://localhost:4321/id/docs#engines) untuk melihat kode yang sesuai di Galeri. Halaman lama `/id/api` dan `/en/api` mengembalikan HTTP 301 ke dokumentasi dalam bahasa yang sama.

Katalog JSON di `/api/v1/` tetap tersedia tanpa autentikasi dan tanpa PostgreSQL.

| Sumber | Contoh permintaan |
|---|---|
| Daftar kategori | [GET /api/v1/categories?lang=id](http://localhost:4321/api/v1/categories?lang=id) |
| Daftar dan filter | [GET /api/v1/examples?lang=id&category=A&engine=gsap&limit=2](http://localhost:4321/api/v1/examples?lang=id&category=A&engine=gsap&limit=2) |
| Skenario dan tautan ke kode | [GET /api/v1/examples/b01a?lang=en](http://localhost:4321/api/v1/examples/b01a?lang=en) |

`lang` bernilai `id` atau `en`, bawaan `id`. Daftar menerima `page` 1–9999, `limit` 1–40 (bawaan 12), `q` hingga 80 karakter, `category` dan `engine`. Gunakan satu nilai per kunci. Kegagalan parameter menghasilkan 400. Hasil kosong memakai 200 dan `items: []`. Katalog publik ini tidak memberikan izin distribusi komersial. [Implementasi API](../src/pages/api/v1/%5B...resource%5D.ts).

[Kontak](http://localhost:4321/id/kontak) menyusun catatan lokal yang dapat disalin atau diunduh. Tidak ada pengiriman pesan atau penyimpanan formulir di server. Dokumen hukum di situs menjelaskan penggunaan lokal.

### Bantuan dan navigasi

[FAQ](http://localhost:4321/id/faq), [Langganan](http://localhost:4321/id/bantuan/langganan), [Kontak](http://localhost:4321/id/kontak), [Privasi](http://localhost:4321/id/privasi), [Ketentuan](http://localhost:4321/id/ketentuan) dan [Lisensi](http://localhost:4321/id/lisensi) memakai [navigasi bantuan](../src/components/SupportLayout.astro). Perbarui [isi dua bahasa](../src/lib/articles.ts) bersama-sama. Pertahankan ID pertanyaan dan subjudul agar tautan langsung tetap berfungsi.

[Pencarian FAQ](../src/scripts/support.ts) memeriksa pertanyaan, jawaban, dan nama tautan di browser. Tekan Enter untuk membuka hasil pertama. Tekan Escape untuk membersihkan kolom. [Interaksi panel](../src/scripts/interaction.ts) memakai Web Animations API dan menghormati preferensi minim gerak. Tanpa JavaScript, pertanyaan dan daftar isi tetap bisa dibuka.

### Isi versi lokal

| Isi | Jumlah | Cara menghitung |
|---|---:|---|
| Istilah Galeri | 2.000 | ID unik dalam [katalog editorial](../examples/catalog.json) |
| Panduan teks | 1.312 | Istilah yang belum memiliki demo |
| Kartu per bahasa | 4.372 | 3.060 skenario dan 1.312 panduan teks, maksimal 40 kartu per halaman |
| Kategori | 20 | Kelompok A sampai T |
| Komponen Galeri | 22 | [Satu komponen utama per skenario](../examples/components.mjs) |
| Topik Galeri | 13 | [Perilaku utama](../examples/topics.mjs), terpisah dari komponen dan teknologi |
| Pola dengan demo | 688 | Nama pola berbeda berdasarkan ID |
| Contoh | 3.060 | 2.567 interaktif, 489 otomatis sekali, 4 statis |
| Implementasi per bahasa | 3.065 | 3.060 skenario, lima di antaranya memiliki dua implementasi |
| ZIP | 6.130 | 3.065 implementasi dalam dua bahasa |

[Daftar teknologi](../examples/engines.mjs) · [Sumber logo dan atribusi](../public/technology-marks.txt) · [Ikon dan filter](../src/lib/filter-icons.ts)

Satu skenario dapat memiliki beberapa implementasi. Bahasa dan pilihan teknologi tidak menambah hitungan contoh. Halaman menampilkan maksimal 40 hasil sekaligus. Lihat [sumber contoh](../examples/index.mjs), [konteks penggunaan](../examples/contexts.mjs), dan [proses pengemasan](../scripts/manifest.mjs).

Nama situs mengikuti [nama merek](../src/lib/brand.mjs). ZIP demo mempertahankan atribusi asli UI/UX Guide di `LICENSE.txt` agar revisi, poster dan rekaman yang sudah ada tetap cocok. Ketentuan penggunaan tetap sama.

## Papan dan langganan uji

**Gunakan data rekaan.** Di loopback, login Google, kode email dan pembayaran disimulasikan. Tidak ada OAuth Google sungguhan, email keluar, pengambilan nomor kartu atau uang berpindah. Harga uji adalah Rp69.000 untuk satu bulan, Rp372.000 untuk enam bulan dan Rp690.000 untuk satu tahun. Pilih perpanjangan manual atau otomatis sesuai metode. Total dibedakan dari nilai rata-rata per bulan.

1. Siapkan `initdb` dan `pg_ctl` dari PostgreSQL di `PATH` pada macOS atau Linux. Skrip memakai socket Unix privat. Gunakan jalur proyek pendek tanpa spasi. Jalur absolut `.local/socket` dibatasi hingga 78 karakter.
2. Hentikan server galeri sebelumnya. Jalankan dari root proyek setelah instalasi dependensi.

```sh
npm run sandbox:start
npm run build
npm run preview:sandbox
```

3. Buka [Daftar](http://localhost:4321/id/daftar) atau pilih durasi di [Pro](http://localhost:4321/id/pro). Gunakan `nama@example.test` dan setujui ketentuan uji. Pilih Google simulasi atau buka kotak masuk uji untuk kode enam digit. Kode berlaku lima menit, maksimal tiga percobaan. Kirim ulang tersedia setelah 60 detik. Gunakan [Masuk](http://localhost:4321/id/masuk) pada profil browser yang sama untuk membuka akun kembali. Alihkan metode dengan verifikasi baru di akun. Di checkout periksa nominal dan tanggal, beri persetujuan yang relevan, lalu pilih hasil uji.
4. Di **Kenali pola**, pilih pola pertama lalu **Gabungkan pilihan · Pro**. Tambahkan pola lain, pilih teknologi, tinjau arahan, beri nama dan simpan. Unduh brief teks ID atau EN. Bahasa panduan dan revisi contoh mengikuti ekspor, tulisan pengguna tetap asli. Simpan ID dan revisi untuk meminta izin penggunaan tertentu. Buka papan untuk mengatur urutan atau membuat tautan baca. Periksa isinya lewat jendela privat pada komputer yang sama. Tautan lokal tidak dapat dipakai klien melalui internet.
5. Coba cabut tautan, duplikat dan ekspor. **Simulasi periode** mengubah jam uji akun ini untuk memeriksa perpanjangan, kegagalan dan kedaluwarsa. Pembatalan mempertahankan periode lunas. Kegagalan perpanjangan memberi tenggang tujuh hari. Sesudah akses aktif berakhir, pemilik dapat membaca dan mengekspor selama 30 hari. Masa baca ini tidak menjadwalkan penghapusan data lokal.
6. Hentikan aplikasi dengan Ctrl+C, lalu gunakan `npm run sandbox:stop`. Data uji tetap tersimpan. Untuk pengembangan Pro gunakan `npm run dev:sandbox` setelah `sandbox:start`.

Batas lokal adalah 24 papan per pemilik, 30 item per papan dan lima tautan aktif per papan. Tautan berisi salinan saat dibuat, berlaku maksimal 14 hari selama hak akses masih aktif, dan dapat dicabut. Perubahan pada papan sumber tidak mengubah salinan yang sudah dibagikan. Ekspor pribadi berupa JSON yang memuat catatan. Simpan di lokasi aman.

## Konfigurasi dan operasi

Lihat [.env.example](../.env.example). Nilai berawalan `PUBLIC_` dapat terlihat oleh pengunjung. Gunakan nilai yang sama saat build dan saat server dijalankan.

| Nama | Fungsi |
|---|---|
| `PUBLIC_SITE_URL` | Origin galeri. Bawaan `http://localhost:4321` |
| `PUBLIC_PREVIEW_URL` | Origin demo dengan nama host yang berbeda. Bawaan `http://127.0.0.1:4322` |
| `PUBLIC_INDEXABLE` | Bawaan `0`. Hanya `1` dengan URL HTTPS nonlokal yang dapat membuka indeks halaman publik. Halaman akun dan tautan privat tetap tertutup. |
| `PUBLIC_AUTO_PLAY` | Bawaan `1`. Set `0` saat build untuk memerlukan aksi pada contoh otomatis. |
| `GUIDE_ORDERS` | Bawaan `on`. Set `off` saat menjalankan server untuk menutup pesanan baru sambil melayani pesanan dan pelanggan lama. |
| `GUIDE_SANDBOX` | Bawaan `0`. Mode `1` khusus akun rekaan di loopback. Gunakan skrip `:sandbox` untuk aktivasi sementara. |
| `HOST`, `PORT`, `PREVIEW_PORT` | Alamat dengar dan port hulu di belakang reverse proxy. Origin publik tetap berasal dari dua nilai URL. |
| `TEST_URL`, `TEST_BROWSER` | Alamat server yang diuji dan mesin Playwright. Bawaan `http://localhost:4321` dan `chromium` melalui Chrome. |

### Batas layanan dan pemulihan

- **Acuan dan brief.** Gunakan data rekaan. Layanan Pro hanya menerima sampel gerak terbatas. Berkas acuan tidak masuk ke papan. Judul, arahan, referensi bernomor dan rentang waktu pilihan dapat ikut terbagi. Tinjau semuanya sebelum ekspor. JSON pemilik juga berisi catatan privat. Ekspor teks khusus Pro memeriksa pemilik, masa aktif, versi papan dan revisi setiap pilihan.
- **Pembaruan skema.** Migrasi [004](../scripts/migrations/004-board-engines.sql) memperlebar kolom teknologi agar pilihan ScrollMagic dan AutoAnimate dapat disimpan. Jalankan `npm run sandbox:start` sebelum membuka build baru. Untuk pemulihan pertahankan kolom lebar. Papan berisi panduan teks memerlukan pembaca yang mengenali nilai `guide`. Cadangkan data lokal sebelum mengganti versi dan uji pemulihan di salinan terpisah.

- **Galeri.** Astro membuat HTML statis. CSS native dan TypeScript mengelola pilihan dan pencarian lokal. Indeks dimuat saat dibutuhkan. Enam objek melayang dibuat lewat [generator 3D orisinal](../scripts/art/controls.py). Browser memuat satu WebP transparan berukuran 35.298 byte. Latar berupa kisi SVG tanpa gambar laut. Panorama dalam contoh Pinned Section berasal dari [generator lembah](../scripts/art/valley.py). NumPy dan Pillow hanya diperlukan untuk menggambar ulang ilustrasi. Plus Jakarta Sans variabel Latin berasal dari `@fontsource-variable/plus-jakarta-sans@5.3.1` dengan [lisensi SIL OFL 1.1](../public/fonts/OFL.txt). Build memeriksa hash font dan lisensi. Navigasi, judul halaman dan kaki halaman memakai satu berkas font lokal yang sama. Keterangan kartu Galeri memakai font sistem. Referensi pemilik dan berkas kerja berada di luar rilis publik.
- **Variasi ketebalan.** [Judul menebal](http://localhost:4321/id/contoh/d03a) dan [lensa huruf](http://localhost:4321/id/contoh/d03b) menyertakan Plus Jakarta Sans Latin dalam WOFF2 beserta `OFL.txt` di ZIP. Ekstrak seluruh berkas agar perubahan bobot bisa dicoba langsung di perangkat tanpa koneksi.
- **Inventaris.** Jalankan `npm run content:inventory` setelah build untuk memperbarui CSV di `outputs/galeri-v6/`. Berkas ini tidak disertakan dalam keluaran web.
- **Video kartu.** Klip yang sudah direkam ada di [examples/clips](../examples/clips/). Setelah mengubah contoh, jalankan `npm run content:build`, `npm run content:clips`, `npm run test:clips`, `npm run test:series`, lalu `npm run build`. Perekaman memakai Chrome dan FFmpeg dengan libx264. Hanya revisi yang belum memiliki klip yang direkam. `RECORD_CLIPS=1 CLIP_WORKERS=2 npm run build` menggabungkan perekaman dan build. Jalankan pengujian video sesudahnya. Gunakan `npm run content:clips -- a01a` untuk merekam ulang satu contoh di kedua bahasa.
- **Ukuran demo.** `npm run content:check` dan build memeriksa seluruh implementasi, termasuk pustaka, plugin, skrip pemutar, HTML, CSS serta aset gambar. Hasil build di `.generated/sizes.json` memakai byte, gzip level 9 untuk teks. Batas JS 90 KiB dan total 250 KiB per pratinjau. [Pengujian kinerja](../tests/performance.mjs).
- **Demo.** Origin terpisah memakai CSP dan iframe `sandbox="allow-scripts"` tanpa akses origin induk. Satu sesi memakai satu MessageChannel, pemeriksaan sumber dan kunci acak sekali pakai. Tab Kode dan Penggunaan melepas frame. Keluar layar menjeda gerak. Menutup dialog melepas pemutar. Audio memerlukan tindakan langsung. Animasi otomatis mulai sekali setelah terlihat minimal 60% selama 200 ms. Kegagalan demo tidak menutup ZIP atau panduan.
- **Identitas.** Better Auth menyimpan hash OTP untuk alamat sintetis `@example.test`. Sesi lokal memakai cookie HttpOnly dan SameSite. Mutasi akun memeriksa host, origin, sesi dan header khusus. API membatasi ukuran, skema dan laju. PostgreSQL memeriksa pemilik dan versi papan dalam transaksi. Akses baca memakai token acak yang disimpan sebagai hash. Jangan merekam URL presentasi dalam log.
- **Tagihan.** Harga berasal dari server. Kunci permintaan, kunci transaksi per pemilik, siklus unik dan bukti pembayaran mencegah duplikasi. Callback uji menggunakan token privat dan identitas simulasi. Belum ada integrasi API, webhook atau rekonsiliasi dengan penyedia sungguhan.
- **Migrasi.** `sandbox:start` membuat klaster privat di `.local/postgres` dengan pengguna aplikasi terpisah dan menjalankan `npm run db:migrate`. [Migrator](../scripts/migrate.mjs) memeriksa perubahan skema autentikasi sebelum migrasi dan membungkus [migrasi aplikasi](../scripts/migrations/) dalam transaksi. Sebelum mengubah skema, hentikan penulisan, matikan klaster, cadangkan direktori `.local` secara privat dan uji pemulihan pada salinan terisolasi dengan versi mayor PostgreSQL yang sama. Jangan mengunggah cadangan atau mengganti data aktif tanpa persetujuan.
- **Rilis galeri.** Sesudah izin penerbitan dan lisensi tersedia, siapkan dua origin HTTPS terpisah. Bangun dalam direktori bersih dengan nilai publik tujuan dan `GUIDE_SANDBOX=0`. Jalankan `npm run preview` sebagai proses Node di belakang reverse proxy TLS yang menjaga Host, CSP dan header cache. Arahkan domain situs ke port utama dan domain demo ke `127.0.0.1:4322`. Sajikan keluaran aplikasi saja. Jangan bagikan root proyek, `.local`, `outputs`, `references` atau `test-results`. Periksa kedua origin, tautan langsung, paket dan halaman 404 sebelum membuka indeks. Simpan build beserta `.preview` dan dependensinya sebagai satu versi. Pulihkan keduanya bersamaan bila perlu.
- **Rilis Pro.** Mode uji tidak layak dibuka ke publik. Siapkan identitas dan pengiriman kode produksi, sesi Secure, verifikasi merchant, metode pembayaran berulang, validasi notifikasi sesuai kontrak penyedia, rekonsiliasi, pembatalan, kebijakan harga, pajak, privasi, penghapusan dan pemulihan data. Uji dengan penyedia di lingkungan uji resmi sebelum menerima pembayaran. Ketentuan distribusi kode dan ilustrasi asli serta lisensi pustaka pihak ketiga perlu ditinjau terpisah.

## Verifikasi

Untuk memeriksa navigasi saja, jalankan `node tests/navigation.mjs` saat pratinjau aktif. Gunakan `npm run test:e2e` untuk rangkaian Galeri dan navigasi.

Tangkapan layar, log dan hasil pengukuran tersimpan di direktori lokal yang dikecualikan dari Git.

Navigasi dan kontrol memakai [CSS bersama](../src/styles/base.css) serta [ikon SVG](../src/components/Icon.astro). Navigasi tetap di atas saat menggulir. Pemeriksaan [tombol](../tests/buttons.mjs) mencakup nama aksesibel, label, bentuk, ikon, dan ukuran sentuh. `npm run test:e2e` memeriksa posisi navigasi, fokus dan fragmen. `npm run test:visual -- --kinetic` merekam pembuka, contoh dan kategori. Gunakan `--confirm` bersama `--kinetic` untuk putaran konfirmasi. Opsi `--tide` mencakup halaman lain. Jalankan `npm run test:visual -- --catalog --icons` untuk kedua jenis kartu Galeri. Kontrol di dalam demo terisolasi mengikuti sumber masing-masing.

Sesudah `npm ci --ignore-scripts`, jalankan berurutan sebelum menyalakan server. Pengujian unit dan tipe membaca berkas hasil build. Jalankan ulang `npm run build` setiap kali sumber contoh, alias atau konfigurasinya berubah. `content:check` hanya memvalidasi sumber.

```sh
npm run content:check
npm run build
npm run lint
npm run check
npm test
```

| Perintah | Lingkungan dan cakupan |
|---|---|
| `npm run verify` | Ulangi pemeriksaan build, hash ZIP, manifest, pasangan bahasa, SEO, CSP dan pola kredensial umum |
| `npm run test:cards` | Dengan server lokal. Verifikasi kartu, video, dialog detail, sentuhan, fokus dan pagination dalam dua bahasa. |
| `npm run test:clips` | Tanpa server. Periksa format, ukuran dan perbedaan bingkai video dengan FFmpeg. |
| `npm run test:packages` | Chrome, tanpa server. Ekstraksi terpisah, instalasi offline dari cache npm dan pemeriksaan DOM serta axe. `INSTALL_ONLINE=1` mengizinkan pengambilan dependensi ZIP bila cache kosong. |
| `npm run test:landing` | Batas layar pertama, jejak kursor, gerak kategori, minim gerak serta semua tautan dan tombol beranda untuk tamu pada desktop dan ponsel dua bahasa. Rekaman per tindakan di `test-results/landing-actions.json`. |
| `npm run test:reference` dan `npm run test:info` | Beranda, dokumentasi, pengalihan alamat lama, katalog JSON, respons HTTP, pencarian dan keyboard FAQ, daftar isi kebijakan, pergantian bahasa, salin catatan lokal dan halaman galat. |
| `npm run test:discovery` | Mode publik, pencocokan dua bahasa, pembanding, pilihan ciri, gambar lokal, batas gratis, lisensi, contoh brief, keyboard, pembesaran dan axe. `TEST_BROWSER=webkit QUICK=1` atau `TEST_BROWSER=firefox QUICK=1` memeriksa dua ukuran utama. Tes akun menambahkan rekaman dan brief gabungan di sandbox. |
| `npm run test:recovery` | Hentikan server web terlebih dahulu dan biarkan klaster uji aktif. Menguji pesanan tertunda, penutupan pesanan baru dan batas laju katalog pada port 4321. |
| `npm run test:manual` | Bangun dengan `PUBLIC_AUTO_PLAY=0 npm run build`, nyalakan `npm run preview`, lalu jalankan tes dari terminal lain. Setelahnya hentikan server dan bangun ulang dengan konfigurasi normal. |
| `npm run test:player` | Ambang visibilitas, satu pemutaran, audio, fokus, minim gerak, penghemat data dan gangguan. |
| `npm run test:motion` | Pengaturan minim gerak saat demo sedang digunakan. Uji fokus, pilihan, hasil, pembersihan partikel dan pelepasan iframe pada contoh interaktif yang mendukung perubahan langsung. |
| `npm run test:identity` dan `npm run test:journeys` | Sesi, OTP, Google simulasi, pergantian bahasa, pemulihan transaksi dan akun di server sandbox. Pisahkan `test:pro` dari rangkaian ini setidaknya satu jendela laju 60 detik. |
| `npm run test:migrations` | Klaster uji aktif. Skema sementara kosong dan sintetis. Tentukan `GUIDE_V1_SNAPSHOT` ke arsip privat V1 untuk memeriksa pemulihan struktur. |
| `npm run test:public` | `npm run preview` tanpa sandbox. Pastikan API akun mati, berkas privat tidak terlayani, galeri dan kode tersedia. |
| `npm run test:e2e` | Server aktif. Navigasi, sentuhan, pencarian, keyboard, dua bahasa, salin, ZIP, keadaan gagal, pemulihan dan tanpa JS. Beberapa respons gagal sengaja disimulasikan. |
| `npm run test:facets` | Buka setiap pilihan filter, bandingkan jumlah dan ikon dengan indeks terbit, lalu telusuri semua halaman HTML tanpa JavaScript dalam kedua bahasa. |
| `npm run test:groups` | Bagian Galeri dari uji menyeluruh. Memeriksa filter gabungan, pemilihan kode, lima pengelompokan, halaman, bahasa dan navigasi kembali di desktop serta ponsel. |
| `npm run test:terms` | Server aktif. Cocokkan seluruh kartu dengan katalog sumber. Uji pencarian, format, kategori, detail, bahasa, fokus, tautan lama serta navigasi tanpa JavaScript. Hasil di `test-results/terms-<browser>/checks.json`. |
| `npm run test:responsive` | Server aktif. Lebar 320 sampai 1.920 px, pembesaran teks, benturan, ukuran kontrol, varian poster dan axe |
| `npm run test:frames` | Server aktif. Seluruh pasangan implementasi dan bahasa, pembatasan iframe, [hasil interaksi](../tests/outcomes.mjs), [pelajaran tiap skenario baru](../tests/lesson-outcomes.mjs), penggantian frame saat diputar ulang, kontrol tiap demo dan pembersihan. Hasil di `test-results/frames*.json` mencatat peristiwa kontrol beserta labelnya tanpa membaca nilai isian. Hasil satu subset memakai nama berkas terpisah. Gunakan `FRAME_WORKERS=1 npm run test:frames` untuk menjalankan pratinjau satu per satu pada mesin terbatas. |
| `npm run test:library` | Server aktif. [Uji Galeri](../tests/library.mjs) mencari setiap versi berdasarkan ID dan teknologi, berpindah antara Kode dan Penggunaan, lalu membandingkan semua berkas teks yang ditampilkan dengan ZIP dari tautan aktif. Gunakan `ONLY_EXAMPLES='^a01a$' npm run test:library` untuk sampel. WebKit memakai sesi baru setiap 16 versi karena membatasi operasi riwayat saat banyak halaman dibuka beruntun. |
| `npm run test:pro` dan `npm run test:account` | Server `preview:sandbox` serta klaster uji aktif. Data sintetis milik pengujian dibersihkan sendiri. |
| `npm run test:perf` | Jalankan sendiri terhadap build di Chrome. Ukur pemuatan awal Galeri, pergeseran tata letak dan 50 kueri per bahasa pada indeks asli. Uji pertumbuhan Galeri memakai data sintetis hingga 5.000 baris. Pada 50 pergantian, ukur saat judul dan baris aktif siap ditampilkan serta saat demo siap digunakan. |
| `npm run test:contrast` | Ukur warna latar di bawah judul, aksen, deskripsi dan kedua tombol beranda pada 22 ukuran dan kedua bahasa di Chrome. |
| `npm run test:visual` | Tangkapan lokal ke `.impeccable/review/` dari server aktif. Gunakan `npm run test:visual -- --catalog` untuk Galeri dan kontrol terkait di subfolder `catalog/`. Tambahkan `--icons` untuk menyimpan bukti terpisah di `icons-motion/initial/pages`, lalu `--confirm` untuk putaran akhir. |

Bila WebKit Playwright sudah tersedia, jalankan `TEST_BROWSER=webkit npm run test:e2e`. Untuk peramban yang disimpan di direktori lokal proyek ini, jalankan `PLAYWRIGHT_BROWSERS_PATH="$PWD/.local/browsers" TEST_BROWSER=webkit npm run test:e2e`. Untuk Firefox, gunakan `TEST_BROWSER=firefox` pada pengujian yang sama. Laporan di `test-results/` untuk `test:reference` dan `test:responsive` memakai nama dasar untuk Chrome dan akhiran `-webkit` atau `-firefox` untuk mesin lainnya. Dengan demikian, pengujian selanjutnya mempertahankan bukti dari mesin sebelumnya.

Angka laboratorium tidak mewakili data pengguna nyata. Pengujian otomatis juga tidak menggantikan uji tugas dengan manusia dan pembaca layar.

[Komponen situs](../src/components/) · [Sumber demo](../examples/) · [Pengujian](../tests/)
