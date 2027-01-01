# Panduan galeri lokal

[Buka etalase gratis](https://hoverli.pages.dev/id) · [English](https://hoverli.pages.dev/en) · [Panduan operasional etalase](etalase.md)

Etalase Cloudflare Pages memuat **12 demo HTML/CSS** dan ZIP latihan dalam dua bahasa. [Galeri Vercel](https://hoverli.vercel.app/id/galeri) memakai sumber katalog lengkap dari aplikasi lokal. Fitur akun dan pembayaran belum dibuka.

## Rilis galeri statis di Vercel

- Proyek `hoverli` membangun cabang produksi `codex/hoverli-vercel` memakai Node 24. Cabang lainnya memakai pratinjau terlindungi. Domain utama `hoverli.vercel.app` memuat situs dan media. Dokumen interaktif berjalan di `hoverli-demos.vercel.app` dengan pembatasan iframe. Pertahankan kedua alias di lingkungan Production.
- Jalankan `npm ci --ignore-scripts`, `npm run build`, `npm run check`, `npm run lint`, `npm test`, `npm audit` dan `node --test tests/vercel-gallery.mjs` sebelum promosi. Cocokkan persetujuan distribusi dan pemeriksa independen dengan revisi katalog serta isi ZIP. Simpan bukti secara privat. Pemeriksaan revisi di `scripts/vercel-gallery.mjs` mendeteksi perubahan katalog. Pemeriksaan ini tidak mengesahkan hak atau menggantikan pemeriksa.
- Hanya hasil statis terverifikasi dan berkas demo dari manifes yang dikirim ke pengunjung. Jangan unggah berkas lingkungan, rahasia atau data pengujian. Alamat profil donasi publik dapat diganti melalui `GUIDE_DONATION_URL` atau dikosongkan untuk menutup donasi. Layanan akun, admin, Pro dan pembayaran tetap nonaktif. Penerapan layanan Node memerlukan [prosedur rilis dan bukti tersendiri](operasi.md).
- Setelah Vercel berstatus Ready, jalankan `node tests/vercel-live.mjs` dari direktori dengan hasil build lokal untuk membandingkan kedua bahasa, rute, kebijakan isolasi, contoh, ZIP, poster dan klip. Uji pencarian dan panel demo di ponsel serta desktop. Jika gagal, pulihkan penerbitan terakhir yang sehat dari Deployments dengan Instant Rollback. Etalase sebelumnya ada pada commit `9a13fa4`. Periksa kedua domain setelah pemulihan.

**Pernah lihat efeknya, tapi belum tahu namanya?** Ketik apa yang bergerak dan kapan. Hoverli adalah galeri independen tempat desainer dan developer menemukan nama pola UI/UX, mencoba gerakannya, mempelajari kode, dan menentukan kapan pola itu cocok dipakai.

Galeri lokal tersedia dalam bahasa Indonesia dan Inggris. Jelajahi **3.160 pola** lewat [**5.565 demo**](galeri-gerak.md), **1.010 panduan teks**, dan [37 teknologi](../examples/engines.mjs). Pencarian, demo, kode, dan ZIP latihan bisa diakses tanpa akun.

Pilih **Fitur**, lalu **Koleksi fitur web** untuk membuka 120 contoh dari Kamus. Koleksi ini memakai ID istilah yang sama. Data akun, pembayaran, pengiriman, lokasi dan pesan hanya simulasi. Tidak ada permintaan ke penyedia layanan. Demo gambar yang menerima berkas memprosesnya di perangkat. Untuk menyimpan contoh faktur sebagai teks, buka paket latihan lokal.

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

Buka halaman [Dukung Hoverli](http://localhost:4321/id/dukung) untuk menyalin tautan galeri atau mengusulkan koreksi tanpa akun.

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
2. Buka **Fitur** untuk memilih Onboarding, Formulir, atau Tema dan aksesibilitas. Cari `mode gelap` untuk langsung mencoba [Dark Mode](http://localhost:4321/id/contoh/q51a). Di **Animasi**, pilih efek seperti Parallax, teknologi seperti GSAP, atau keduanya. Ikon **Semua filter** juga memuat proyek, pemicu, komponen, topik, dan kategori. Sorot kartu atau fokuskan dengan Tab untuk melihat cuplikan.
3. Pilih [Pinned Section](http://localhost:4321/id/contoh/a01a). Gulir di dalam demo, lalu bandingkan [kode CSS](http://localhost:4321/id/contoh/a01a?tab=code&impl=css) dengan [GSAP](http://localhost:4321/id/contoh/a01a?tab=code&impl=gsap). Salin satu berkas atau unduh ZIP lengkap.
4. Baca tab [Penggunaan](http://localhost:4321/id/contoh/a01a?tab=usage) untuk menilai batasan, alternatif, dan aksesibilitas. Salin nama, tautan, atau brief singkat untuk tim. Untuk menyimpan favorit, masuk dengan akun gratis. Saat kamu menekan ikon bookmark sebelum masuk, tab ini mengingat demo selama 15 menit dan menyimpannya setelah kamu berhasil masuk. Gunakan akun serta browser yang sama untuk membuka [Tersimpan di perangkat](http://localhost:4321/id/galeri#saved). Bookmark lama tanpa pemilik tetap berada di penyimpanan lokal dan tidak otomatis diberikan ke akun mana pun.

**Kenali Pola sedang dinonaktifkan.** Gunakan kata kunci dan filter untuk menemukan demo.

**Memilih pola untuk proyek.** Buka Semua filter, pilih jenis proyek, intensitas gerak, gaya, ukuran demo, input dan tujuan. Pilihan sekelompok berlaku sebagai alternatif. Pilihan lintas kelompok harus dipenuhi oleh implementasi yang sama. Urutan Rekomendasi menampilkan maksimal tiga pola teruji. Tanpa filter proyek atau gaya, demo yang menunggu kurasi tetap dapat dicari. Label Corporate menunjukkan kecocokan visual. Periksa ketentuan hak pakai sebelum menerapkan aset.

[Dokumentasi](http://localhost:4321/id/docs) membahas cara membedakan efek yang mirip, menjalankan contoh, dan memilih teknologi. Cari `ScrollTrigger` atau `WebGPU` untuk langsung menuju contoh kode.

## Galeri gratis dan dukungan sukarela

Pencarian, perbandingan, demo, kode, ZIP latihan dan brief singkat tetap gratis. Layanan akun terpisah dari donasi. Bila layanan tersedia, [Akun saya](http://localhost:4321/id/akun) memuat profil, favorit, keamanan, privasi dan bantuan.

[Pengaturan dukungan](dukungan.md) menjelaskan cara memasang tautan resmi. Sampai saat itu, halaman tidak menampilkan tombol pembayaran. Papan proyek, kredit, voucher, dan pembayaran Pro dinonaktifkan. [Rencana Pro](../BISNIS.md#arsip-rencana-pro) disimpan sebagai arsip.

## Bantuan dan kebijakan

- [FAQ](http://localhost:4321/id/faq) memuat 14 pertanyaan dalam empat topik. Ketik untuk menyaring, tekan Enter untuk membuka hasil pertama, atau Escape untuk membersihkan pencarian.
- [Dukung Hoverli](http://localhost:4321/id/dukung) memuat status donasi serta tautan berbagi dan koreksi.
- [Kontak](http://localhost:4321/id/kontak) menyiapkan draf bantuan, saran, atau koreksi untuk [usehoverli@gmail.com](mailto:usehoverli@gmail.com). Periksa draf dan kirim lewat aplikasi email. Catatan juga bisa disalin atau diunduh. Jika layanan tiket aktif, pilih **Kirim laporan** dan beri persetujuan untuk membuat tiket.
- [Privasi](http://localhost:4321/id/privasi), [Ketentuan](http://localhost:4321/id/ketentuan), dan [Lisensi](http://localhost:4321/id/lisensi) menjelaskan pengelolaan data, cakupan layanan, dan hak penggunaan.

## Hak pakai

Bagikan nama pola, tautan, dan teks brief kepada tim atau klien untuk mendiskusikan arah desain. Buat implementasi sendiri untuk proyekmu. Kode dan ilustrasi asli Hoverli tersedia untuk latihan lokal. Penggunaan komersial dan distribusi ulang materi tersebut memerlukan izin tambahan.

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

Saat pratinjau berjalan, buka terminal kedua untuk menjalankan `npm run test:community`, `npm run test:info`, `npm run test:reference`, atau `npm run test:responsive`. Lihat [pengujian Chrome, Firefox, dan WebKit](pengembangan.md#verifikasi).

## Batas layanan dan pemulihan

[Kredit dan rekomendasi proyek](kredit-proyek.md) menjelaskan bukti kurasi, batas penggunaan, hak akses, pengujian dan cara menghentikan sementara fitur.

Halaman lama `/id/api` dan `/en/api` dialihkan ke dokumentasi. [Katalog JSON](pengembangan.md#dokumentasi-dan-katalog-json) tetap tersedia. Untuk pengelolaan layanan, lihat [otomatisasi 12 layanan](otomatisasi.md), [konfigurasi](pengembangan.md#konfigurasi-dan-operasi), [server](server.md), [inventaris hak](inventaris-hak.md), serta [operasi dan pemulihan](operasi.md).
