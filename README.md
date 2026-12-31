# Hoverli

[Beranda](https://hoverli.vercel.app/) · [Galeri](https://hoverli.vercel.app/id/galeri) · [English](https://hoverli.vercel.app/en)

Cabang mandiri `codex/hoverli-vercel` berisi sumber etalase statis Hoverli. Tersedia 12 demo HTML/CSS dalam bahasa Indonesia dan Inggris, kode, dan ZIP latihan. Akun, database, pembayaran, dan katalog lengkap tidak disertakan.

## Menjalankan

Gunakan Node.js 24 dan npm. Pengujian interaksi memakai Chrome.

```sh
npm ci --ignore-scripts
npm run check
npm test
npm run preview
```

Buka [pratinjau lokal](http://127.0.0.1:4345/id). Profil publik mengikuti kebijakan galeri gratis. Jangan menambahkan berkas lingkungan pribadi. Halaman dukungan tetap tersedia tanpa pengaturan donasi.

## Menerbitkan

Vercel mengambil cabang ini dari akar repositori. Setelan di `vercel.json` menjalankan build statis dan hanya menyajikan `build/hoverli-pages`. Alamat utama mengarah ke `/id`. Kebijakan keamanan mengizinkan demo dari situs ini dengan pembatasan iframe.

Setelah deployment, jalankan `npm run verify-live` dari hasil build revisi yang sama. Periksa pengalihan, halaman 404, header, halaman, aset dan arsip. Jika ada masalah, promosikan deployment etalase terakhir yang telah teruji dari dasbor Vercel.
