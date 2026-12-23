# Inventaris hak per revisi

Setelah `npm run build` berhasil, buat inventaris dari direktori proyek. Contoh berikut untuk build galeri gratis. Gunakan nama baru untuk setiap revisi agar riwayat tetap utuh.

```sh
GUIDE_RELEASE=gallery node scripts/rights.mjs --out=test-results/hak-v1.json
shasum -a 256 test-results/hak-v1.json
```

Nilai SHA-256 yang dicetak kedua perintah harus sama. Salin inventaris ke arsip internal bersama identitas revisi Git dan hasil verifikasi build. Perbarui setelah perubahan aset, pemberitahuan lisensi, tata letak atau warna. Hindari mengirim dokumen izin privat ke repositori.

Untuk build publik, gunakan nilai `GUIDE_RELEASE` yang sama saat membangun situs dan membuat inventaris. Mode `gallery`, `accounts`, `manual-test`, dan `manual-live` menampilkan nama teknologi dan layanan sebagai teks. Berkas simbol sosial dan ikon G Google dikeluarkan dari hasil build. `npm run verify` memeriksa berkas, HTML, CSS, dan JavaScript hasil build. Kredit sumber tetap tersedia sebagai teks.

## Menelusuri aset

- `packages` mencantumkan bahasa, ID, versi detail, teknologi dan revisi implementasi. Gabungkan `path` dengan nama di `files` untuk mencari ZIP, poster, cuplikan, gambar kartu, sumber dan catatan render. `contents` mencatat SHA-256 anggota ZIP dari daftar sumber yang diperiksa terhadap isi ZIP oleh `npm run verify`.
- `sources` mencatat sidik berkas identitas Hoverli, font, ilustrasi, kredit serta komponen dan gaya yang memengaruhi tampilan logo. Untuk poster dan video, cari `examples/posters/<revisi>.webp`, `examples/posters/<revisi>-mobile.webp` dan `examples/clips/<revisi>.mp4`. Verifikasi build mencocokkan salinan publik dengan sumber ini.
- Untuk pratinjau lokal, `marks` mencatat identitas, SHA-256, dan status tinjauan tiap gambar. [Data pembanding](../scripts/mark-evidence.json) merangkum pemeriksaan lokal 16 Desember 2026. `sourceSHA256` merujuk ke salinan pembanding kala itu. `sha256` merujuk ke geometri saat ini, berupa objek jalur dan kotak tampilan, SVG Sal.js, elemen simbol sosial, atau PNG Google. `geometryComparison` mencatat hasil historis yang perlu diulang setelah perubahan. Dalam inventaris rilis publik, `marks` kosong karena gambar tersebut dikeluarkan dari build.
- `summary.outstanding` menghitung gambar yang membutuhkan bukti tambahan menurut catatan tersebut. Dahulukan Babylon.js, WebGL, LottieFiles, Facebook dan Pinterest. Untuk HTML5, WebGPU, JavaScript dan SVG.js, pertahankan atribusi dan periksa batas penggunaan merek meski lisensi karya tercatat.

## Persetujuan dan keberatan

Cocokkan setiap revisi dengan nama pemegang hak dan pembuat, sumber, tanggal dan masa izin, wilayah, perubahan yang diperbolehkan, atribusi, serta nomor bukti privat. Tinjau tampilan komersial, publikasi repositori, distribusi SVG dan pembagian ZIP secara terpisah. Tahan penerbitan untuk penggunaan yang bukti izinnya belum lengkap. Pencocokan digital tidak memberikan izin. Materi asli dalam paket tetap untuk latihan lokal, termasuk bagi pengguna Pro. Font dan pustaka mengikuti lisensinya masing-masing.

Jika ada keberatan, telusuri hash yang sama di semua bahasa dan revisi. Catat keputusan, hentikan penayangan terkait bila perlu, tangani salinan unduhan dan cache, lalu buat ulang dan periksa inventaris sebelum menerbitkan revisi pengganti.
