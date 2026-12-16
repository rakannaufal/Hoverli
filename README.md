<p align="center">
  <img src="public/brand/hoverli-social.png" width="480" alt="Hoverli">
</p>

# Hoverli

**Pernah lihat efeknya, tapi belum tahu namanya?** Ketik apa yang bergerak dan kapan. Hoverli membantu desainer dan developer menemukan nama pola UI/UX, mencoba gerakannya, lalu melihat kode dan kapan pola itu cocok dipakai.

Galeri tersedia dalam bahasa Indonesia dan Inggris. Jelajahi **3.060 demo** dari **688 pola**, **1.312 panduan teks**, dan [37 teknologi](examples/engines.mjs). Pencarian, demo, kode, dan ZIP latihan bisa diakses tanpa akun.

[Mulai di komputer sendiri](#menjalankan-galeri) · [Bantuan](#bantuan-dan-kebijakan) · [Hak pakai](#hak-pakai) · [Panduan pengembangan](docs/pengembangan.md)

## Coba cari dari cirinya

| ![Artikel kincir air](examples/posters/ec784581259e.webp)           | ![Tombol lihat proyek](examples/posters/07133de697e9.webp)         | ![Papan jadwal kereta](examples/posters/7b3efb450071.webp) |
| ------------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------- |
| `gambar diam teks jalan`                                            | `tombol ngikut kursor`                                             | `huruf acak jadi kata`                                     |
| **Pinned Section**                                                  | **Magnetic Button**                                                | **Text Scramble**                                          |
| Diagram tetap terlihat ketika pembaca menggulir langkah berikutnya. | Tombol bergeser mendekati penunjuk saat kursor berada di dekatnya. | Huruf berganti cepat sebelum nama tujuan terbaca.          |
| HTML / CSS atau GSAP                                                | JavaScript                                                         | GSAP                                                       |

Coba **Pinned Section** untuk artikel yang membahas satu diagram dalam beberapa langkah. Jika diagram lebih tinggi dari layar ponsel, letakkan di antara paragraf agar pembaca bisa melihat seluruh gambar.

## Menjalankan galeri

Siapkan [Node.js 24](.nvmrc), npm, dan Chrome. Dari folder proyek, jalankan dua perintah berikut.

```sh
npm ci --ignore-scripts
npm run dev
```

Saat dijalankan, `npm run dev` menyiapkan katalog, poster, dan ZIP. Setelah server siap, buka [Beranda Indonesia](http://localhost:4321/id) atau [English home](http://localhost:4321/en). Semua tautan `localhost` di bawah memerlukan server ini.

Galeri berjalan di `localhost:4321` dan demo di `127.0.0.1:4322`. Biarkan kedua nama host berbeda agar demo tetap terisolasi. Galeri gratis bisa berjalan tanpa PostgreSQL, akun, kunci API, maupun berkas `.env`. Tekan Ctrl+C untuk menghentikan kedua server.

## Dari referensi ke kode

1. Buka [Galeri](http://localhost:4321/id/galeri#search), tekan `/`, lalu coba salah satu frasa di atas. **Galeri** menampilkan demo. **Kamus** pada halaman yang sama memuat istilah yang baru memiliki panduan teks.
2. Gunakan **Semua filter** untuk menggabungkan pemicu, komponen, topik, atau teknologi. Coba **Gulir** dan **GSAP**, atau **Tombol** dan **JavaScript**. Sorot kartu atau fokuskan dengan Tab untuk melihat cuplikan.
3. Pilih [Pinned Section](http://localhost:4321/id/contoh/a01a). Gulir di dalam demo, lalu bandingkan [kode CSS](http://localhost:4321/id/contoh/a01a?tab=code&impl=css) dengan [GSAP](http://localhost:4321/id/contoh/a01a?tab=code&impl=gsap). Salin satu berkas atau unduh ZIP lengkap.
4. Baca tab [Penggunaan](http://localhost:4321/id/contoh/a01a?tab=usage) untuk menilai batasan, alternatif, dan aksesibilitas. Salin nama, tautan, atau brief singkat untuk tim. Favorit tersimpan di browser pada perangkat yang sama.

**Punya tangkapan layar?** Buka [Kenali pola](http://localhost:4321/id/galeri#identify), pilih gambar, lalu tandai satu area. Gambar diproses di perangkat. Gunakan saran sebagai titik awal untuk membandingkan demo. Gambar diam saja tidak bisa memastikan animasi atau pustaka yang dipakai situs asal.

[Dokumentasi](http://localhost:4321/id/docs) membahas cara membedakan efek yang mirip, menjalankan contoh, dan memilih teknologi. Cari `ScrollTrigger` atau `WebGPU` untuk langsung menuju contoh kode.

## Gratis dan Pro

| Kebutuhan         | Gratis, tanpa akun                         | Pro, simulasi lokal                                                   |
| ----------------- | ------------------------------------------ | --------------------------------------------------------------------- |
| Belajar           | Semua demo, kode, ZIP latihan, dan panduan | Akses yang sama                                                       |
| Mengenali pola    | Deskripsi dan satu area gambar             | Beberapa area gambar dan rekaman hingga 15 detik                      |
| Menyusun brief    | Salin brief satu pola                      | Gabungkan hingga 30 pola per papan, ekspor dalam dua bahasa           |
| Menyimpan pilihan | Favorit di perangkat                       | Papan proyek, catatan privat, dan tautan presentasi yang bisa dicabut |

Buka [contoh papan Jurnal perjalanan](http://localhost:4321/id/pro#sample) atau unduh contoh brief tanpa akun. Paket [1 bulan, 6 bulan, dan 1 tahun](http://localhost:4321/id/pro#plans) tersedia untuk pengujian. **Akun, Google, kode email, dan pembayaran masih disimulasikan.** Gunakan data rekaan. Tidak ada uang yang ditagihkan.

## Bantuan dan kebijakan

- [FAQ](http://localhost:4321/id/faq) memuat 19 pertanyaan dalam empat topik. Ketik untuk menyaring, tekan Enter untuk membuka hasil pertama, atau Escape untuk membersihkan pencarian.
- [Langganan](http://localhost:4321/id/bantuan/langganan) menjelaskan status pesanan, perpanjangan, pembatalan, dan ekspor papan.
- [Kontak](http://localhost:4321/id/kontak) menyiapkan catatan untuk disalin atau diunduh. Formulir tidak mengirim email.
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

Saat pratinjau berjalan, buka terminal kedua untuk menjalankan `npm run test:info`, `npm run test:reference`, atau `npm run test:responsive`. Lihat [daftar pengujian](docs/pengembangan.md#verifikasi) dan [konfigurasi simulasi](docs/pengembangan.md#papan-dan-langganan-uji).

## Batas layanan dan pemulihan

Halaman lama `/id/api` dan `/en/api` dialihkan ke dokumentasi. [Katalog JSON](docs/pengembangan.md#dokumentasi-dan-katalog-json) tetap tersedia. Untuk pengelolaan server, lihat [konfigurasi](docs/pengembangan.md#konfigurasi-dan-operasi) dan [pencadangan serta pemulihan](docs/pengembangan.md#batas-layanan-dan-pemulihan).
