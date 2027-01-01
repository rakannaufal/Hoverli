# Etalase gratis Hoverli

[Versi Indonesia](https://hoverli.pages.dev/id) · [English](https://hoverli.pages.dev/en) · [Galeri](https://hoverli.pages.dev/id/galeri) · [Pro](https://hoverli.pages.dev/id/pro) · [Ketentuan](https://hoverli.pages.dev/id/ketentuan)

Proyek Cloudflare Pages `hoverli` memakai Direct Upload pada cabang produksi `main`. URL publik untuk peninjauan adalah `https://hoverli.pages.dev/id`. Penerimaan alamat oleh penyedia pembayaran merupakan keputusan mereka. Publikasi ini tidak mengubah merchant, persetujuan produk berbayar, atau aplikasi utama.

## Cakupan persetujuan

Pada 22 Desember 2026 pemilik mengizinkan publikasi etalase terbatas di Pages dengan logo dan ilustrasi Hoverli, 12 latihan HTML/CSS baru, ZIP lokal serta alamat dukungan publik. Versi kebijakan adalah `gallery-v1`. Header dan metadata meminta mesin pencari untuk tidak mengindeks etalase. Siapa pun dengan alamat situs tetap dapat membukanya.

Tiap bahasa memiliki 11 halaman utama dan 12 halaman detail. Ada pula 404 dwibahasa. Panel Pro menyebut rencana harga dan status penjualan. Pengunjung menghubungi pengelola dengan aplikasi email mereka. Tidak ada formulir yang mengirim ke server Hoverli, pelacakan aplikasi, API, penyimpanan akun, koneksi database, token pembayaran atau proses OTP. Cloudflare tetap menerima permintaan HTTP untuk menyajikan berkas.

## Menjalankan dan memeriksa

Gunakan Node 24, dependensi lockfile utama dan Chrome. Jalankan dari root proyek. Siapkan profil publik terotorisasi dalam lingkungan proses atau berkas lokal yang diabaikan Git di `outputs/hoverli/aktivasi-merchant/profil.env`. Untuk rilis ini gunakan nilai berikut.

```dotenv
PUBLIC_OPERATOR_NAME=Hoverli
PUBLIC_OPERATOR_COUNTRY=Indonesia
PUBLIC_SUPPORT_EMAIL=usehoverli@gmail.com
PUBLIC_POLICY_DATE=2026-12-22
GUIDE_TERMS_VERSION=gallery-v1
GUIDE_RELEASE=gallery
```

```sh
npm run pages:check
npm run pages:test
npm run pages:preview
```

[Pratinjau lokal](http://127.0.0.1:4345/id) membaca ZIP hasil uji. Tekan Ctrl+C untuk menutup. Perintah `npm run pages:build` hanya membangun paket tanpa mengeksekusi pengujian browser. Pratinjau memuat ulang arsip ketika proses dimulai kembali.

## Integritas dan isolasi

- Build di [lite](../lite) memakai Astro statis, token visual, hero, ikon, kebijakan dan harga dari sumber utama. Hanya aset yang dipilih di [build.mjs](../lite/build.mjs) boleh disalin. Hak font disertakan lewat `fonts/OFL.txt`.
- Pratinjau kartu berasal dari markup tepercaya yang sama dengan demo. Detail berjalan pada satu iframe sandbox tanpa izin skrip. Kode, bingkai dan ZIP berasal dari [practice.mjs](../lite/practice.mjs). Jangan menambahkan masukan pengguna atau dependensi eksekusi ke jalur ini.
- Uji membandingkan sumber, arsip, tautan dan perilaku interaksi. Periksa `test-results/hoverli-pages/report.json` dan gambar hasil uji sebelum rilis. Jangan mengunggah hasil uji, berkas profil, konfigurasi lokal, folder build induk, kode server, atau katalog penuh.
- Persetujuan atas etalase tidak mengubah persyaratan pemeriksaan independen pada [rilis aplikasi lengkap](operasi.md).

## Pembaruan dan pemulihan

1. Konfirmasikan cakupan materi dan persetujuan pemilik untuk versi baru. Simpan ZIP yang sudah terbit beserta SHA-256 secara privat sebelum menggantinya.
2. Jalankan pemeriksaan dan pengujian di atas. Periksa `cd build && shasum -a 256 -c hoverli-pages.sha256` dari root proyek.
3. Di Cloudflare Pages, pilih proyek `hoverli`, lalu unggah **hanya** `build/hoverli-pages.zip` lewat Direct Upload. Untuk CLI gunakan direktori `build/hoverli-pages` saja. Deployment tidak dipicu otomatis oleh GitHub.
4. Dari root jalankan `npm run pages:verify-live`. Verifikasi mengirim GET ke alamat publik tetap dan membandingkan isi, status serta header dengan paket lokal. Bukti ada di `test-results/hoverli-pages/live.json`. Coba alur Beranda, Galeri, buka contoh, Kode dan ZIP melalui HTTPS.
5. Jika rilis rusak, pilih deployment produksi sebelumnya di Pages dan gunakan Rollback. Jika belum ada versi sebelumnya, unggah ulang arsip terakhir yang disetujui dan diketahui baik. Jika terjadi paparan informasi sensitif, hentikan akses ke versi terdampak termasuk alamat deployment unik dan lakukan penanganan insiden. Mengalihkan alamat utama saja tidak mencabut salinan lain.
