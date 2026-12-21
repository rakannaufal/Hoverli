# Galeri Hoverli per demo

Satu kartu membuka satu perilaku. Dua demo boleh memakai nama pola yang sama jika ada perbedaan yang bisa dicoba, misalnya arah putaran, titik pusat, urutan, pemicu atau cara memulihkan keadaan.

| Sumber | Kandidat | Digabung | Kartu aktif |
| --- | ---: | ---: | ---: |
| Koleksi sampai V7 | 5.160 | 2.135 | 3.025 |
| Koleksi V8 | 3.000 | 786 | 2.214 |
| Total | 8.160 | 2.921 | 5.239 |

Sebanyak 2.834 pola memiliki demo. Kamus berisi 1.300 panduan teks lain. Terjemahan serta implementasi kedua pada lima demo dihitung sekali. Total paket kode untuk dua bahasa mencapai 10.488.

## Cara memeriksa

| Pencarian | Hasil yang diharapkan |
| --- | --- |
| `A03` | Dua kartu. [Garis rute GSAP](http://localhost:4321/id/contoh/a03a) dan [pemindaian diagram Lenis](http://localhost:4321/id/contoh/a03b). Diagram batang, lollipop dan rentang memakai gerak pemindaian yang sama. |
| `A32` | Tiga kartu. [Roda](http://localhost:4321/id/contoh/a32a), [rotasi berlawanan](http://localhost:4321/id/contoh/a32b), serta [rotasi pada poros](http://localhost:4321/id/contoh/a32n). Bentuk kapal mewakili gerak yang sebelumnya juga memakai balon. |
| `A01` | Kincir air dan peta perjalanan dapat dibuka dan disimpan terpisah. Kincir air menyediakan CSS dan GSAP. Filter JavaScript menyisakan peta. |
| `C21` | Judul sebelum gambar, petak pusat, peningkatan kualitas dan demo lain memiliki kartu serta tautan masing-masing. |
| `a03f` | Buka [tautan lama tab kode](http://localhost:4321/id/contoh/a03f?tab=code). Tujuannya `a03b` dengan tab kode tetap terbuka. Pencarian ID lama dan favorit lokal juga memakai ID aktif. |

## Aturan kurasi

- [Sumber seri lama](../examples/series/lab.mjs) menandai operasi yang dipakai bersama. Satu operasi dengan gambar atau geometri berbeda cukup memiliki satu contoh.
- [Seleksi katalog](../examples/selection.mjs) mempertimbangkan operasi dan peran objek di tiap seri. Indikator yang digambar sebagai cincin atau garis tetap satu bila urutan tindakannya sama. Coba ulang dan pembatalan dipisahkan. Zoom ke penunjuk tetap terpisah dari zoom di tengah karena pengguna dapat mengubah pusatnya.
- Satu judul atau satu bingkai awal yang sama belum cukup untuk menyimpulkan duplikasi. Periksa juga aksi pengguna, perubahan keadaan, lintasan dan hasil. Untuk materi statis, bandingkan fungsi informasi dan keputusan desain yang diajarkan.
- Penambahan seri baru perlu peninjauan aturan. ID mandiri tetap terpisah kecuali ada pemetaan eksplisit. Pemeriksaan hash mendeteksi duplikasi persis, sedangkan kemiripan perseptual lintas pola masih perlu penilaian manusia.

## Penerbitan dan kompatibilitas

Hanya ID aktif yang masuk ke halaman, indeks pencarian, paket, pilihan editor dan sitemap. Katalog sumber serta media arsip tetap tersedia secara lokal. Setiap pengalihan harus menuju satu ID aktif dari pola yang sama. Bookmark lokal digabung ketika dibaca. Papan Pro dengan revisi lama tetap mengikuti pemeriksaan revisi sebelum dibagikan. Kurasi ini tidak menulis ulang data akun.

Gunakan Node.js 24 dan jalankan perintah berikut dari akar proyek.

1. `npm run build` memeriksa inventaris, membangun katalog dan memverifikasi keluaran.
2. `npm run check`, `npm run lint`, `npm test -- --maxWorkers=2` dan `npm run test:series` memeriksa tipe, pencarian, filter, keunikan dan cakupan teknologi.
3. `node tests/clip-files.mjs --active` mendekode media yang diterbitkan. Bandingkan urutan gambar penuh serta potongan yang tampil di kartu.
4. `npm run preview` menjalankan situs lokal. Jalankan `npm run test:scenarios` dan `npm run test:terms` di terminal lain untuk memeriksa kartu, bahasa, fokus, tautan, penanda dan paginasi.
5. `node scripts/series-inventory.mjs` menulis inventaris aktif, pengalihan, kategori dan teknologi di folder lokal `outputs/galeri-gerak/`.

Untuk memulihkan satu demo, ubah aturan pemilihannya, pastikan media sumber masih cocok, bangun kembali dan uji tujuan tautan. Jangan menyunting berkas hasil build secara manual.
