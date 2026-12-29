# Panduan galeri lokal

[Buka etalase gratis](https://hoverli.pages.dev/id) · [English](https://hoverli.pages.dev/en) · [Panduan operasional etalase](etalase.md)

Etalase publik memuat **12 demo HTML/CSS** dan ZIP latihan dalam dua bahasa. Fitur akun dan pembayaran belum dibuka. Panduan berikut menjelaskan katalog lengkap yang dijalankan secara lokal.

**Pernah lihat efeknya, tapi belum tahu namanya?** Ketik apa yang bergerak dan kapan. Hoverli adalah galeri independen tempat desainer dan developer menemukan nama pola UI/UX, mencoba gerakannya, mempelajari kode, dan menentukan kapan pola itu cocok dipakai.

Galeri tersedia dalam bahasa Indonesia dan Inggris. Jelajahi **3.039 pola** lewat [**5.444 demo**](galeri-gerak.md), **1.131 panduan teks**, dan [37 teknologi](../examples/engines.mjs). Pencarian, demo, kode, dan ZIP latihan bisa diakses tanpa akun.

Untuk mencoba tambahan terbaru, cari [Fine Scrubbing](http://localhost:4321/id/contoh/f32a) untuk menggeser waktu dengan presisi, [Fuzzy Search](http://localhost:4321/id/contoh/k17a) untuk mencari meski salah ketik, atau [Optimistic Update](http://localhost:4321/id/contoh/c07a) untuk melihat bagaimana hitungan dipulihkan saat penyimpanan gagal.

[Mulai di komputer sendiri](#menjalankan-galeri) · [Bantuan](#bantuan-dan-kebijakan) · [Hak pakai](#hak-pakai) · [Panduan pengembangan](pengembangan.md)

## Coba cari dari cirinya

| ![Artikel kincir air](../examples/posters/dff78627f232.webp)           | ![Tombol lihat proyek](../examples/posters/5c1e04681945.webp)         | ![Papan jadwal kereta](../examples/posters/8a09c19529dd.webp) |
| ------------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------- |
| `gambar diam teks jalan`                                            | `tombol ngikut kursor`                                             | `huruf acak jadi kata`                                     |
| **Pinned Section**                                                  | **Magnetic Button**                                                | **Text Scramble**                                          |
| Diagram tetap terlihat ketika pembaca menggulir langkah berikutnya. | Tombol bergeser mendekati penunjuk saat kursor berada di dekatnya. | Huruf berganti cepat sebelum nama tujuan terbaca.          |
| HTML / CSS atau GSAP                                                | JavaScript                                                         | GSAP                                                       |

Coba **Pinned Section** untuk artikel yang membahas satu diagram dalam beberapa langkah. Jika diagram lebih tinggi dari layar ponsel, letakkan di antara paragraf agar pembaca bisa melihat seluruh gambar.

Di ponsel, ketuk kaca pembesar untuk mencari pola. Dua kartu tampil berdampingan selama teks masih muat. Ikon monitor dan ponsel menunjukkan perangkat yang disarankan. Ketuk kartu, lalu buka **Penggunaan** untuk melihat alasan dan contoh penerapannya.

Setiap kartu membuka satu demo dengan tautan, kode dan ZIP sendiri. Ketik `A32` untuk membandingkan tiga cara memutar objek saat menggulir. Ketik `A03` untuk mencoba garis rute GSAP atau pemindaian diagram Lenis. Jika satu demo punya dua implementasi, pilih teknologi di detail.

Pilih ikon **Bandingkan** di dua atau tiga kartu, lalu buka **Bandingkan** di bawah layar. Pilihan tetap ada saat berganti halaman hasil atau filter. Putar pratinjau satu per satu untuk melihat perbedaan gerak, pemicu, komponen dan teknologi. Di ponsel, geser tabel ke samping.

Di [demo pembayaran Pro](http://localhost:4321/id/pembayaran?months=1), coba kode `HOVERLI20` untuk melihat potongan 20%. Paket satu bulan menjadi Rp15.200. Simulasi tidak menagih uang. [Panduan voucher](pembayaran.md#voucher-pro) menjelaskan hak setiap peran dan cara menguji kode sendiri.

Pilih **Lihat demo terbaru** di Beranda atau ketik `V8` di Galeri untuk menjelajahi 2.214 demo yang lolos kurasi dari seri tersebut. [Panduan kurasi](galeri-gerak.md) menjelaskan cara ID lama dialihkan ke demo aktif.

Coba juga `kilau tulisan saat loading` untuk **Text Shimmer**, `kartu berjajar melengkung` untuk **Card Arc Carousel**, atau `muat ulang bagian gagal` untuk **Partial Loading**. [Panduan galeri V8](galeri-v8.md) memuat contoh lain. Beberapa demo memakai data lokal untuk memperagakan alur. Simulasi ini tidak memproses pembayaran, mengakses perangkat, atau menjalankan model AI.

## Menjalankan galeri

Siapkan [Node.js 24](../.nvmrc), npm, dan Chrome. Dari folder proyek, jalankan dua perintah berikut.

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
4. Baca tab [Penggunaan](http://localhost:4321/id/contoh/a01a?tab=usage) untuk menilai batasan, alternatif, dan aksesibilitas. Salin nama, tautan, atau brief singkat untuk tim. Untuk menyimpan favorit, masuk dengan akun Gratis atau Pro. Saat kamu menekan ikon bookmark sebelum masuk, tab ini mengingat demo selama 15 menit dan menyimpannya setelah kamu berhasil masuk. Gunakan akun serta browser yang sama untuk membuka [Tersimpan di perangkat](http://localhost:4321/id/galeri#saved). Bookmark lama tanpa pemilik tetap berada di penyimpanan lokal dan tidak otomatis diberikan ke akun mana pun.

**Punya tangkapan layar?** Buka [Kenali pola](http://localhost:4321/id/galeri#identify). Tamu bisa mencoba contoh bawaan. Masuk untuk memilih berkas sendiri. Periksa satu area atau satu rekaman dengan menekan tombol bertanda biaya. Hanya hasil yang punya kandidat memakai kredit. Berkas tetap di perangkat. Konteks, pemutaran ulang dan melihat kembali hasil yang masih terbuka gratis.

**Memilih pola untuk proyek.** Buka Semua filter, pilih jenis proyek, intensitas gerak, gaya, ukuran demo, input dan tujuan. Pilihan sekelompok berlaku sebagai alternatif. Pilihan lintas kelompok harus dipenuhi oleh implementasi yang sama. Urutan Rekomendasi menampilkan maksimal tiga pola teruji. Tanpa filter proyek atau gaya, demo yang menunggu kurasi tetap dapat dicari. Label Corporate menunjukkan kecocokan visual. Periksa ketentuan hak pakai sebelum menerapkan aset.

[Dokumentasi](http://localhost:4321/id/docs) membahas cara membedakan efek yang mirip, menjalankan contoh, dan memilih teknologi. Cari `ScrollTrigger` atau `WebGPU` untuk langsung menuju contoh kode.

## Gratis dan Pro

Galeri, Kamus, demo, kode dan ZIP latihan tersedia gratis tanpa akun. Pro membantu menyusun hasil penelusuran menjadi brief untuk tim atau klien, dengan pemeriksaan beberapa area gambar dan rekaman singkat, papan proyek, serta tautan presentasi.

| Kebutuhan         | Gratis                                     | Pro, simulasi lokal                                                   |
| ----------------- | ------------------------------------------ | --------------------------------------------------------------------- |
| Belajar           | Semua demo, kode, ZIP latihan, dan panduan | Akses yang sama                                                       |
| Mengenali pola    | Deskripsi dan contoh bawaan. Setelah masuk, 20 kredit gambar dan 2 rekaman per bulan | 100 kredit gambar dan 20 rekaman per bulan, beberapa area per gambar |
| Menyusun brief    | Salin brief satu pola                      | Gabungkan hingga 30 pola per papan, ekspor dalam dua bahasa           |
| Menyimpan pilihan | Salin tautan                               | Papan proyek, catatan privat, dan tautan presentasi yang bisa dicabut |

Buka [contoh papan Jurnal perjalanan](http://localhost:4321/id/pro#sample) atau unduh contoh brief tanpa akun. Untuk mencoba paket [1 bulan, 6 bulan, dan 1 tahun](http://localhost:4321/id/pro#plans), ikuti [panduan simulasi](pengembangan.md#papan-dan-langganan-uji). Di mode ini Google, email, dan pembayaran memakai data rekaan. Tidak ada uang yang ditagihkan.

Harga paket dalam simulasi adalah Rp19.000 untuk 1 bulan, Rp102.000 untuk 6 bulan, dan Rp192.000 untuk 1 tahun. Pembelian Pro belum dibuka di Galeri publik. Di [simulasi pembayaran](http://localhost:4321/id/pembayaran?months=1), pilih metode, tinjau total, coba kondisi gagal atau berhasil, lalu unduh bukti demo. Simulasi tidak membuat pesanan nyata, menagih uang, atau mengaktifkan Pro.

Di Akun, buka Riwayat kredit untuk melaporkan debit ganda, hasil yang hilang atau saran keliru. Koreksi berlaku pada periode asal dan tidak mengubah tagihan. Di papan Pro, simpan pilihan, buka Susun brief proyek, lalu tambahkan konteks dan sunting teks sebelum mengunduh. Unduh sebelum berpindah papan.

Saat penjualan aktif, harga dan durasi dikonfirmasi lagi sebelum pembayaran. Perpanjangan DOKU dilakukan secara manual.

Konfigurasi lokal biasa menonaktifkan akun dan pesanan. [Integrasi Supabase PostgreSQL, Google, Resend, dan DOKU](aktivasi.md) memerlukan lingkungan tersendiri. **Layanan publik dan pembayaran nyata belum disetujui untuk diluncurkan.** Lihat [syarat persetujuan rilis](operasi.md).

Di [akun saya](http://localhost:4321/id/akun), kelola profil, papan, langganan dan pembayaran. Untuk pesanan lunas yang memenuhi syarat, ajukan pengembalian dana dan pantau keputusan. Persetujuan belum mencairkan dana. [Panduan dashboard](dashboard.md) menjelaskan simulasi pelanggan, enam tugas staf, persetujuan independen dan laporan.

## Bantuan dan kebijakan

- [FAQ](http://localhost:4321/id/faq) memuat 19 pertanyaan dalam empat topik. Ketik untuk menyaring, tekan Enter untuk membuka hasil pertama, atau Escape untuk membersihkan pencarian.
- [Langganan](http://localhost:4321/id/bantuan/langganan) menjelaskan status pesanan, perpanjangan, pembatalan, dan ekspor papan.
- [Kontak](http://localhost:4321/id/kontak) menyiapkan catatan untuk disalin atau diunduh di perangkat. Jika layanan tiket aktif, pilih **Kirim laporan** dan beri persetujuan untuk mengirim catatan ke tim bantuan. Simpan nomor tiket yang muncul.
- [Privasi](http://localhost:4321/id/privasi), [Ketentuan](http://localhost:4321/id/ketentuan), dan [Lisensi](http://localhost:4321/id/lisensi) menjelaskan pengelolaan data, cakupan layanan, dan hak penggunaan.

## Hak pakai

Bagikan nama pola, tautan, dan teks brief kepada tim atau klien untuk mendiskusikan arah desain. Buat implementasi sendiri untuk proyekmu. Kode dan ilustrasi asli Hoverli tersedia untuk latihan lokal. Penggunaan komersial dan distribusi ulang materi tersebut memerlukan izin tambahan, termasuk bagi pengguna Pro.

Periksa `LICENSE.txt` di setiap ZIP, [ketentuan pustaka](http://localhost:4321/guide/third-party-notices.txt), [lisensi font](../public/fonts/OFL.txt), dan [sumber logo teknologi](../public/technology-marks.txt). Setiap pustaka, font, dan merek mengikuti ketentuan pemiliknya.

## Verifikasi

Hoverli menggunakan Astro, TypeScript, dan CSS. Demo berjalan terpisah dari halaman utama. Untuk memeriksa proyek setelah instalasi, hentikan server pengembangan lalu jalankan perintah berikut.

```sh
npm run build
npm run lint
npm run check
npm test
npm run preview
```

Saat pratinjau berjalan, buka terminal kedua untuk menjalankan `npm run test:info`, `npm run test:reference`, atau `npm run test:responsive`. Lihat [pengujian Chrome, Firefox, dan WebKit](pengembangan.md#verifikasi).

## Batas layanan dan pemulihan

[Kredit dan rekomendasi proyek](kredit-proyek.md) menjelaskan bukti kurasi, batas penggunaan, hak akses, pengujian dan cara menghentikan sementara fitur.

Halaman lama `/id/api` dan `/en/api` dialihkan ke dokumentasi. [Katalog JSON](pengembangan.md#dokumentasi-dan-katalog-json) tetap tersedia. Untuk pengelolaan layanan, lihat [otomatisasi 12 layanan](otomatisasi.md), [konfigurasi](pengembangan.md#konfigurasi-dan-operasi), [server](server.md), [inventaris hak](inventaris-hak.md), serta [operasi dan pemulihan](operasi.md).
