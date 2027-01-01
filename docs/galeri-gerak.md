# Galeri Hoverli per demo

Satu kartu membuka satu perilaku. Dua demo boleh memakai nama pola yang sama jika ada perbedaan yang bisa dicoba, misalnya arah putaran, titik pusat, urutan, pemicu atau cara memulihkan keadaan.

| Sumber | Kandidat | Digabung | Kartu aktif |
| --- | ---: | ---: | ---: |
| Koleksi sampai V7 | 5.160 | 2.135 | 3.025 |
| Koleksi V8 | 3.000 | 786 | 2.214 |
| [Interaksi awal](../examples/interactions/index.mjs) | 25 | 0 | 25 |
| [Studi interaktif, termasuk Dark Mode](../examples/studies/catalog.txt) | 141 | 0 | 141 |
| [Onboarding, pengenalan fitur, formulir, dan kerja tim](../examples/studies/journeys.txt) | 40 | 0 | 40 |
| [Koleksi fitur web](../examples/studies/features/index.txt) | 120 | 0 | 120 |
| Total | 8.486 | 2.921 | 5.565 |

Sebanyak 3.160 pola memiliki demo. Kamus berisi 1.010 panduan teks lain. Terjemahan serta implementasi kedua pada lima demo dihitung sekali. Total paket kode untuk dua bahasa mencapai 11.140.

Di [Galeri](http://localhost:4321/id/galeri), buka **Fitur**, centang **Koleksi fitur web**, lalu pilih **Tampilkan 120 hasil**. Sebanyak 120 istilah Kamus kini punya demo sendiri. Misalnya, pilih sebagian izin di [Tri-State Checkbox](http://localhost:4321/id/contoh/j20a), ganti merek di [Dependent Filters](http://localhost:4321/id/contoh/k36a), atau pulihkan draf di [Draft Restored Notice](http://localhost:4321/id/contoh/c89a). Tekan tombol ulang di kanan atas untuk mencoba lagi.

Setiap demo baru bisa dicari dengan frasa Indonesia dan Inggris. Coba “centang sebagian”, “lanjutkan draf lama”, “cek ongkir”, atau “checkout without account”. Pencarian tetap mengikuti filter yang aktif.

| Kelompok utama | Demo | Kelompok utama | Demo |
| --- | ---: | --- | ---: |
| Navigasi | 9 | Aksesibilitas dan bacaan | 10 |
| Formulir | 4 | Pencarian | 9 |
| Status dan pemulihan | 6 | Login dan keamanan | 6 |
| Privasi dan izin | 5 | Gambar dan video | 10 |
| Onboarding | 7 | Tabel dan grafik | 10 |
| Pesan dan kolaborasi | 10 | Produk dan ulasan | 8 |
| Keranjang dan pembayaran | 10 | Langganan dan layanan | 8 |
| Jadwal dan lokasi | 8 | **Total** | **120** |

Setiap demo dihitung sekali menurut kelompok utamanya. Satu contoh bisa cocok dengan beberapa filter galeri. Akun, izin, lokasi, pesan, pesanan, dan pembayaran memakai simulasi lokal. [Paste from Clipboard](http://localhost:4321/id/contoh/j84a) juga menerima gambar PNG atau JPEG hingga 1 MB untuk diproses di perangkat.

Seri 40 demo melengkapi 35 panduan teks dan menambahkan lima pola baru. Cari “onboarding”, “pengenalan fitur”, atau “formulir”. Di [Interactive Walkthrough](http://localhost:4321/id/contoh/m13a), pilih dua gerakan lalu batalkan satu untuk melihat petunjuk ikut mundur. Di [Conversational Form](http://localhost:4321/id/contoh/j971a), ubah acara setelah menjawab pertanyaan terakhir. Tanggal yang bentrok akan diminta ulang dan jumlah peserta tetap tersimpan. Undangan, pesanan, pengiriman, serta perpindahan perangkat memakai data simulasi yang dihapus saat demo diulang atau ditutup.

Dari 140 studi interaktif, 116 melengkapi istilah Kamus dan 24 memperkenalkan [istilah baru](../examples/studies/terms.mjs). Sebanyak 138 memakai JavaScript dan dua memakai GSAP. Coba [Index Rail](http://localhost:4321/id/contoh/h71a) dengan mengetuk atau menyapu indeks kontak. Di [Auto-Fit Grid](http://localhost:4321/id/contoh/g41a), tukar `auto-fit` dengan `auto-fill` untuk melihat ruang kolom kosong pada kisi yang sama. Kedua pilihan dihitung sebagai satu demo.

Sebanyak 18 dari 25 demo interaksi melengkapi istilah yang sebelumnya hanya berisi teks. Tujuh lainnya memperkenalkan istilah baru. Misalnya, [Cascading Select](http://localhost:4321/id/contoh/j57a) memakai ID J57 yang sudah ada. [QR Code Generator](http://localhost:4321/id/contoh/l960a) mengubah teks singkat menjadi label lokal dan tidak memproses login atau pembayaran.

## Rekomendasi perangkat

Ikon monitor menunjukkan web desktop, ikon ponsel menunjukkan layar sentuh ponsel, dan dua ikon menunjukkan pola yang cocok untuk keduanya. Buka tab **Penggunaan** untuk melihat alasan, contoh penerapan, dan alternatif. Bandingkan [diagram tertahan](http://localhost:4321/id/contoh/a01a?tab=usage), [navigasi bawah](http://localhost:4321/id/contoh/h04a?tab=usage), dan [ikon putar dan jeda](http://localhost:4321/id/contoh/b01a?tab=usage).

[Aturan perangkat](../src/lib/demo-devices.ts) mengutamakan pola dan skenario khusus sebelum pemicu dan topik umum. Misalnya, simulasi cubit tetap mengarah ke ponsel meskipun pratinjaunya memakai kursor. Rekomendasi desain terpisah dari bukti pengujian kontrol per teknologi. Saat menambah pola, periksa kesesuaian kartu dan detail dalam kedua bahasa dengan [uji perangkat](../tests/demo-devices.test.ts).

## Kontur Tipis

Semua teknologi memakai [tema demo Hoverli](../examples/hoverli.mjs). Garis biru tipis berada di dua sudut bidang polos. Bagian tengah tetap lapang untuk teks dan kontrol. Gunakan `--radius` untuk bingkai, `--field` untuk isian, dan `--button-radius` untuk tombol. Warna biru tua menandai aksi, sedangkan garis tepi dan kepala tabel memakai biru muda.

Pada bidang ilustrasi, letakkan kontur di belakang garis atau penanda. Biarkan piksel kosong pada kanvas transparan. Untuk tampilan dekat tombol, gunakan [ukuran potongan yang sama](../examples/engines.mjs) untuk poster dan klip. Pada formulir, bedakan hasil, nilai terpilih dan fokus dengan bentuk serta warna. Jaga agar teks tetap terbaca selama perpindahan dan saat gerak dikurangi.

Foto, video, contoh bahan dan ilustrasi yang menjelaskan suatu efek tetap memakai latar aslinya. Bandingkan [peta](http://localhost:4321/id/contoh/a01b), [tabel](http://localhost:4321/id/contoh/a02a) dan [jalur](http://localhost:4321/id/contoh/a03a) dengan [Kincir air](http://localhost:4321/id/contoh/a01a). Hindari menimpa gambar dengan pola atau menambahkan gerak pada contoh statis. Saat merekam kontrol, ambil bingkai dari transisi aslinya dan tahan hasil akhirnya agar terbaca.

Setelah tema berubah, jalankan `npm run content:check`, rekam ulang media yang berubah memakai `npm run content:media`, lalu jalankan `node tests/clip-files.mjs --planned` sebelum membangun katalog. Jalankan `npm run test:demo-theme` untuk mencocokkan pratinjau, kode, ZIP, poster dan rekaman yang terpasang. Gunakan `npm run test:demo-design` untuk memeriksa tabel, kontrol dan tata letak. Ulangi pengukuran serta [pemeriksaan kecocokan proyek](kredit-proyek.md) jika revisi berganti.

Periksa pula [poster Suara](http://localhost:4321/id/contoh/a49a), [kemasan Nusa](http://localhost:4321/id/contoh/a37a), [Pesisir](http://localhost:4321/id/contoh/a22a), [roda](http://localhost:4321/id/contoh/a32a), [rute](http://localhost:4321/id/contoh/a34a) dan [ketinggian](http://localhost:4321/id/contoh/a44a). Bandingkan ukuran ponsel, kartu dan rekaman sebelum menerima perubahan.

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
