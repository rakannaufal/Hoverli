<p align="center">
  <img src="public/brand/hoverli-social.png" width="480" alt="Hoverli">
</p>

# Hoverli

**Pernah lihat efeknya, tapi belum tahu namanya?** Ketik apa yang bergerak dan kapan. Hoverli membantu desainer dan developer menemukan nama pola UI/UX, mencoba gerakannya, lalu melihat kode dan kapan pola itu cocok dipakai.

Galeri tersedia dalam bahasa Indonesia dan Inggris. Jelajahi **2.834 pola** lewat [**5.239 demo**](docs/galeri-gerak.md), **1.300 panduan teks**, dan [37 teknologi](examples/engines.mjs). Pencarian, demo, kode, dan ZIP latihan bisa diakses tanpa akun.

[Mulai di komputer sendiri](#menjalankan-galeri) · [Bantuan](#bantuan-dan-kebijakan) · [Hak pakai](#hak-pakai) · [Panduan pengembangan](docs/pengembangan.md)

## Coba cari dari cirinya

| ![Artikel kincir air](examples/posters/d81865a4765c.webp)           | ![Tombol lihat proyek](examples/posters/3639af42a1c0.webp)         | ![Papan jadwal kereta](examples/posters/72cf3535a705.webp) |
| ------------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------- |
| `gambar diam teks jalan`                                            | `tombol ngikut kursor`                                             | `huruf acak jadi kata`                                     |
| **Pinned Section**                                                  | **Magnetic Button**                                                | **Text Scramble**                                          |
| Diagram tetap terlihat ketika pembaca menggulir langkah berikutnya. | Tombol bergeser mendekati penunjuk saat kursor berada di dekatnya. | Huruf berganti cepat sebelum nama tujuan terbaca.          |
| HTML / CSS atau GSAP                                                | JavaScript                                                         | GSAP                                                       |

Coba **Pinned Section** untuk artikel yang membahas satu diagram dalam beberapa langkah. Jika diagram lebih tinggi dari layar ponsel, letakkan di antara paragraf agar pembaca bisa melihat seluruh gambar.

Setiap kartu membuka satu demo dengan tautan, kode dan ZIP sendiri. Ketik `A32` untuk membandingkan tiga cara memutar objek saat menggulir. Ketik `A03` untuk mencoba garis rute GSAP atau pemindaian diagram Lenis. Jika satu demo punya dua implementasi, pilih teknologi di detail.

Pilih ikon **Bandingkan** di dua atau tiga kartu, lalu buka **Bandingkan** di bawah layar. Pilihan tetap ada saat berganti halaman hasil atau filter. Putar pratinjau satu per satu untuk melihat perbedaan gerak, pemicu, komponen dan teknologi. Di ponsel, geser tabel ke samping.

Di [demo pembayaran Pro](http://localhost:4321/id/pembayaran?months=1), coba kode `HOVERLI20` untuk melihat potongan 20%. Paket satu bulan menjadi Rp15.200. Simulasi tidak menagih uang. [Panduan voucher](docs/pembayaran.md#voucher-pro) menjelaskan hak setiap peran dan cara menguji kode sendiri.

Pilih **Lihat demo terbaru** di Beranda atau ketik `V8` di Galeri untuk menjelajahi 2.214 demo yang lolos kurasi dari seri tersebut. [Panduan kurasi](docs/galeri-gerak.md) menjelaskan cara ID lama dialihkan ke demo aktif.

Coba juga `kilau tulisan saat loading` untuk **Text Shimmer**, `kartu berjajar melengkung` untuk **Card Arc Carousel**, atau `muat ulang bagian gagal` untuk **Partial Loading**. [Panduan galeri V8](docs/galeri-v8.md) memuat contoh lain. Beberapa demo memakai data lokal untuk memperagakan alur. Simulasi ini tidak memproses pembayaran, mengakses perangkat, atau menjalankan model AI.

## Menjalankan galeri

Siapkan [Node.js 24](.nvmrc), npm, dan Chrome. Dari folder proyek, jalankan dua perintah berikut.

```sh
npm ci --ignore-scripts
npm run dev
```

Saat dijalankan, `npm run dev` menyiapkan katalog, poster, dan ZIP. Setelah server siap, buka [Beranda Indonesia](http://localhost:4321/id) atau [English home](http://localhost:4321/en). Semua tautan `localhost` di bawah memerlukan server ini.

Galeri berjalan di `localhost:4321` dan demo di `127.0.0.1:4322`. Biarkan kedua nama host berbeda agar demo tetap terisolasi. Untuk penggunaan lokal, galeri gratis bisa berjalan tanpa PostgreSQL, akun, kunci API, maupun berkas `.env`. Tekan Ctrl+C untuk menghentikan kedua server.

## Dari referensi ke kode

1. Buka [Galeri](http://localhost:4321/id/galeri#search), tekan `/`, lalu coba salah satu frasa di atas. **Galeri** menampilkan demo. **Kamus** pada halaman yang sama memuat istilah yang baru memiliki panduan teks.
2. Gunakan **Semua filter** untuk menggabungkan pemicu, komponen, topik, atau teknologi. Coba **Gulir** dan **GSAP**, atau **Tombol** dan **JavaScript**. Sorot kartu atau fokuskan dengan Tab untuk melihat cuplikan.
3. Pilih [Pinned Section](http://localhost:4321/id/contoh/a01a). Gulir di dalam demo, lalu bandingkan [kode CSS](http://localhost:4321/id/contoh/a01a?tab=code&impl=css) dengan [GSAP](http://localhost:4321/id/contoh/a01a?tab=code&impl=gsap). Salin satu berkas atau unduh ZIP lengkap.
4. Baca tab [Penggunaan](http://localhost:4321/id/contoh/a01a?tab=usage) untuk menilai batasan, alternatif, dan aksesibilitas. Salin nama, tautan, atau brief singkat untuk tim. Favorit tersimpan di browser pada perangkat yang sama.

**Punya tangkapan layar?** Buka [Kenali pola](http://localhost:4321/id/galeri#identify), pilih gambar yang boleh kamu gunakan, lalu tandai satu area. Gambar diproses di perangkat. Pilih konteks seperti galeri foto atau susunan panel untuk mempersempit saran. Jika hasil kosong, coba ciri lain. Gambar diam saja tidak bisa memastikan animasi atau pustaka yang dipakai situs asal.

[Dokumentasi](http://localhost:4321/id/docs) membahas cara membedakan efek yang mirip, menjalankan contoh, dan memilih teknologi. Cari `ScrollTrigger` atau `WebGPU` untuk langsung menuju contoh kode.

## Gratis dan Pro

| Kebutuhan         | Gratis, tanpa akun                         | Pro, simulasi lokal                                                   |
| ----------------- | ------------------------------------------ | --------------------------------------------------------------------- |
| Belajar           | Semua demo, kode, ZIP latihan, dan panduan | Akses yang sama                                                       |
| Mengenali pola    | Deskripsi dan satu area gambar             | Beberapa area gambar dan rekaman hingga 15 detik                      |
| Menyusun brief    | Salin brief satu pola                      | Gabungkan hingga 30 pola per papan, ekspor dalam dua bahasa           |
| Menyimpan pilihan | Favorit di perangkat                       | Papan proyek, catatan privat, dan tautan presentasi yang bisa dicabut |

Buka [contoh papan Jurnal perjalanan](http://localhost:4321/id/pro#sample) atau unduh contoh brief tanpa akun. Untuk mencoba paket [1 bulan, 6 bulan, dan 1 tahun](http://localhost:4321/id/pro#plans), ikuti [panduan simulasi](docs/pengembangan.md#papan-dan-langganan-uji). Di mode ini Google, email, dan pembayaran memakai data rekaan. Tidak ada uang yang ditagihkan.

Paket 1 bulan Rp19.000, 6 bulan Rp102.000, dan 1 tahun Rp192.000. Selama pembayaran ditutup, tombol **Beli Pro** membuka [demo pembayaran](http://localhost:4321/id/pembayaran?months=1) tanpa login. Pilih metode, tinjau total, lalu simulasikan pembayaran. Kamu bisa mencoba kondisi gagal, mengulang, atau mengunduh bukti demo setelah simulasi berhasil. Tagihan nyata Rp0. Demo tidak membuat pesanan atau mengaktifkan Pro.

Saat penjualan aktif, harga dan durasi dikonfirmasi lagi sebelum pembayaran. Perpanjangan DOKU dilakukan secara manual.

Konfigurasi lokal biasa menonaktifkan akun dan pesanan. [Integrasi Supabase PostgreSQL, Google, Resend, dan DOKU](docs/aktivasi.md) memerlukan lingkungan tersendiri. **Layanan publik dan pembayaran nyata belum disetujui untuk diluncurkan.** Lihat [syarat persetujuan rilis](docs/operasi.md).

Di [akun saya](http://localhost:4321/id/akun), kelola profil, papan, langganan dan pembayaran. Untuk pesanan lunas yang memenuhi syarat, ajukan pengembalian dana dan pantau keputusan. Persetujuan belum mencairkan dana. [Panduan dashboard](docs/dashboard.md) menjelaskan simulasi pelanggan, enam tugas staf, persetujuan independen dan laporan.

## Bantuan dan kebijakan

- [FAQ](http://localhost:4321/id/faq) memuat 19 pertanyaan dalam empat topik. Ketik untuk menyaring, tekan Enter untuk membuka hasil pertama, atau Escape untuk membersihkan pencarian.
- [Langganan](http://localhost:4321/id/bantuan/langganan) menjelaskan status pesanan, perpanjangan, pembatalan, dan ekspor papan.
- [Kontak](http://localhost:4321/id/kontak) menyiapkan catatan untuk disalin atau diunduh di perangkat. Jika layanan tiket aktif, pilih **Kirim laporan** dan beri persetujuan untuk mengirim catatan ke tim bantuan. Simpan nomor tiket yang muncul.
- [Privasi](http://localhost:4321/id/privasi), [Ketentuan](http://localhost:4321/id/ketentuan), dan [Lisensi](http://localhost:4321/id/lisensi) menjelaskan cakupan versi lokal dan hak penggunaan.

## Hak pakai

Nama pola, tautan, dan teks brief boleh dibagikan kepada tim atau klien. Kode serta ilustrasi asli Hoverli tersedia untuk latihan lokal. Penggunaan komersial dan distribusi ulang materi tersebut memerlukan izin tambahan, termasuk bagi pengguna Pro.

Periksa `LICENSE.txt` di setiap ZIP, [ketentuan pustaka](http://localhost:4321/guide/third-party-notices.txt), [lisensi font](public/fonts/OFL.txt), dan [sumber logo teknologi](public/technology-marks.txt). Setiap pustaka, font, dan merek mengikuti ketentuan pemiliknya.

## Verifikasi

Hoverli menggunakan Astro, TypeScript, dan CSS. Demo berjalan terpisah dari halaman utama. Untuk memeriksa proyek setelah instalasi, hentikan server pengembangan lalu jalankan perintah berikut.

```sh
npm run build
npm run lint
npm run check
npm test
npm run preview
```

Saat pratinjau berjalan, buka terminal kedua untuk menjalankan `npm run test:info`, `npm run test:reference`, atau `npm run test:responsive`. Lihat [pengujian Chrome, Firefox, dan WebKit](docs/pengembangan.md#verifikasi).

## Batas layanan dan pemulihan

Halaman lama `/id/api` dan `/en/api` dialihkan ke dokumentasi. [Katalog JSON](docs/pengembangan.md#dokumentasi-dan-katalog-json) tetap tersedia. Untuk pengelolaan layanan, lihat [otomatisasi 12 layanan](docs/otomatisasi.md), [konfigurasi](docs/pengembangan.md#konfigurasi-dan-operasi), [server](docs/server.md), [inventaris hak](docs/inventaris-hak.md), serta [operasi dan pemulihan](docs/operasi.md).
