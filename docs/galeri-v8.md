# Hoverli V8 · Dari ciri visual ke nama efek

> Arsip V8 sebelum kurasi gerakan. Untuk katalog aktif, baca [aturan dan hasil terbaru](galeri-gerak.md).

## Galeri utama

[Hasil dan batas pengujian V8](../outputs/galeri-v8/HASIL-V8.md) · [Bandingkan 36 demo dengan pola terdekat](../outputs/galeri-v8/pembeda.md) · [Cek tampilan dan interaksi](../outputs/galeri-v8/PEMERIKSAAN-UI.md)

Buka [koleksi V8](http://localhost:4321/id/galeri#v8) atau [V8 in English](http://localhost:4321/en/gallery#v8). Bisa juga ketik `V8` pada pencarian Galeri. Filter tetap berlaku. Kosongkan pencarian untuk kembali ke seluruh koleksi. Tautan `#v8` hanya mewakili koleksi tanpa filter pribadi.

Di [Galeri](http://localhost:4321/id/galeri) dan [Gallery](http://localhost:4321/en/gallery), setiap demo yang dipertahankan memiliki kartu, alamat, poster, cuplikan, kode dan ZIP sendiri.

Susunan halaman berubah setelah penggabungan. Untuk alamat lama yang melewati jumlah halaman baru, Hoverli membuka halaman yang memuat pola pertama dari halaman lama. Nomor yang masih tersedia mengikuti susunan baru. Saat membagikan contoh tertentu, gunakan tautan detailnya.

| Coba ketik | Pola | Yang bisa dicoba |
|---|---|---|
| `kartu foto mendekat` | [3D Card Zoom](http://localhost:4321/id/contoh/a601a) | Gulir di dalam foto, lalu balik arah dengan penggeser. |
| `kartu berjajar melengkung` | [Card Arc Carousel](http://localhost:4321/id/contoh/e602a) | Tekan panah kanan dan kiri untuk melihat lintasan kartu. |
| `kilau tulisan saat loading` | [Text Shimmer](http://localhost:4321/id/contoh/c609a) | Simulasikan koneksi lambat. Kilau berhenti ketika foto siap. |
| `menu berbalik` | [3D Flip Menu](http://localhost:4321/id/contoh/h610a) | Buka koleksi. Escape pertama kembali ke menu, Escape berikutnya menutup detail. |
| `muat ulang bagian gagal` | [Partial Loading](http://localhost:4321/id/contoh/c628a) | Foto dan album muncul saat catatan masih dimuat. Ulangi catatan. Progres naik dari 2/3 ke 3/3 tanpa memuat dua bagian lain lagi. |
| `scrubbing preview` | [Scrub Preview](http://localhost:4321/id/contoh/e06a) | Simpan posisi, geser, lalu tekan Escape untuk kembali ke posisi tersimpan. |
| `waveform display` | [Audio Waveform](http://localhost:4321/id/contoh/e96a) | Geser kompresi sinyal simulasi dan bandingkan puncak tanpa audio. |

Deskripsi pendek juga bekerja lintas bahasa. Coba `photo columns scroll opposite ways` atau `kolom foto berlawanan arah` untuk menemukan [Scrolling Card Columns](http://localhost:4321/id/contoh/g622a). Untuk pratinjau tanpa memindahkan posisi pemutaran, ketik `preview video without seeking`. Bila satu ciri bisa menggambarkan dua efek, keduanya tetap tampil. Misalnya, `huruf berjatuhan` menampilkan Letter Drop dan Code Rain.

### Saat dua cuplikan tampak serupa

| Pertanyaan | Coba dan bandingkan |
|---|---|
| Kapan hasil bisa dibaca? | [Streaming Text](http://localhost:4321/id/contoh/m402a) menambahkan kata. [Streaming Markdown](http://localhost:4321/id/contoh/m403a) menunggu satu blok lengkap untuk membentuk judul atau butir daftar. Pada [Streaming Code](http://localhost:4321/id/contoh/m404a), amati kapan tiga balok berubah menjadi satu baris dan kapan jaraknya berubah. |
| Bagaimana memperlihatkan informasi yang belum pasti? | [Streaming Citations](http://localhost:4321/id/contoh/m405a) menambahkan nomor acuan sesudah pernyataan. [Transcript Stabilization](http://localhost:4321/id/contoh/m409a) mengoreksi kata terakhir sambil mempertahankan bagian kalimat yang sudah jelas. |
| Apa yang sudah siap digunakan? | Pada [Streaming Audio Playback](http://localhost:4321/id/contoh/m406a), posisi putar mengikuti potongan data yang tersedia. Simulasi ini tanpa suara. [Progressive Image Generation](http://localhost:4321/id/contoh/m407a) memperhalus satu ilustrasi lokal. [Tool Execution Timeline](http://localhost:4321/id/contoh/m408a) menunjukkan hasil dari setiap langkah pengolahan foto. |
| Dua data pada satu hari atau dua hari pada satu grafik? | [Linked Crosshairs](http://localhost:4321/id/contoh/l470a) menyelaraskan dua grafik. Pada [Data Point Pinning](http://localhost:4321/id/contoh/l471a), tekan **Home** pada penggeser, pilih **Sematkan** lalu tekan **End** pada penggeser. Nilai berubah dari 82 ke 61. Selisihnya −21. |
| Bagaimana cara membaca kartu? | Pada [Boarding Pass Card](http://localhost:4321/id/contoh/g356a), baca rute di atas garis dan gerbang di bawahnya. [Error Code Directory](http://localhost:4321/id/contoh/d414a) memasangkan setiap kode dengan langkah pemulihannya. |
| Apakah motif bisa diulang? | [Toile de Jouy](http://localhost:4321/id/contoh/n406a) mengulang ilustrasi satu tinta dengan selang setengah gambar. [Penrose Tiling](http://localhost:4321/id/contoh/n410a) menyusun dua macam belah ketupat yang membentuk bintang tanpa pengulangan berkala. |
| Apa bedanya tiga teknik pencahayaan? | Bentuk dan arah cahaya dibuat sama. [Flat Shading](http://localhost:4321/id/contoh/o358a) memberi satu tingkat terang pada tiap segitiga. [Gouraud Shading](http://localhost:4321/id/contoh/o356a) membaurkan warna dari titik sudut. [Phong Shading](http://localhost:4321/id/contoh/o357a) menghitung pencahayaan tiap piksel. Bandingkan pantulan kecil di kiri atas. |

### Memastikan jarak kamera sesuai foto

Seret penggeser [3D Card Zoom](http://localhost:4321/id/contoh/a601a) dari kiri ke kanan. Bandingkan dengan [delapan bingkai video](../outputs/galeri-v8/zoom.png). Punggung bukit, lembah dan pesisir berada di sekitar 0%, 50% dan 100%. Coba putar arah di tengah atau tekan **Home** dan **End** saat fokus ada di bingkai. Pembesaran cetakan dibatasi di dalam kamera agar tinggi guliran tetap. Pada mode minim gerak, pilihan foto berubah tanpa pergerakan mendekat.

### Mencari tempat dengan batas berbeda

Delapan [contoh pencarian lokasi](../outputs/galeri-v8/pencarian-lokasi.png) memakai data simulasi. Tidak ada permintaan lokasi perangkat. Coba penggeser, ketuk bidang contoh atau pakai keyboard. Penanda berisi menunjukkan hasil terpilih. Pada [layar ponsel](../outputs/galeri-v8/lokasi-ponsel.png), baca nilai penggeser dan jumlah hasil di luar peta.

| Jika yang diketahui | Coba |
|---|---|
| Jarak dari satu titik | Pada [Radius Search](http://localhost:4321/id/contoh/k337a), G berada di luar radius 1.700 m. Tambah satu langkah menjadi 1.720 m untuk memasukkannya. |
| Batas kawasan | [Polygon Search](http://localhost:4321/id/contoh/k338a) mengubah bentuk wilayah. [Neighborhood Selector](http://localhost:4321/id/contoh/k343a) berpindah antara tiga wilayah tetap dengan panah kiri dan kanan. |
| Jalur perjalanan | [Search Along Route](http://localhost:4321/id/contoh/k339a) menghitung jarak ke ruas terdekat. [Travel Time Filter](http://localhost:4321/id/contoh/k340a) mengikuti durasi perjalanan dari pusat. Dalam 15 menit, C, E dan F terjangkau. |
| Jam kunjungan | Di [Open Now Filter](http://localhost:4321/id/contoh/k341a), lihat titik C pada pukul 12.50, 13.00 dan 17.00. C tutup sementara, lalu buka kembali. |
| Titik awal | [Nearby Recommendations](http://localhost:4321/id/contoh/k342a) mengurutkan tiga tujuan setiap kali posisi berubah. [Manual Location Override](http://localhost:4321/id/contoh/k344a) memindahkan titik jemput sambil memperlihatkan titik asal. Gunakan **Home** untuk kembali ke posisi otomatis. |

### Membedakan cara memuat dan mengirim data

Empat puluh satu contoh yang semula sama-sama memperlihatkan tiga bilah kini menampilkan tujuan dan hasil tiap tindakan. Lihat [poster desktop](../outputs/galeri-v8/pemuatan-lain.png) dan [ponsel](../outputs/galeri-v8/pemuatan-ponsel.png). Keduanya juga memuat empat pembanding lama untuk penekanan tautan, penanda kata, Solarpunk dan Lunarpunk. Perbaikan ini tidak menambah jumlah kartu.

| Yang ingin diketahui | Coba di Galeri |
|---|---|
| Kapan berhenti mencoba? | Geser [Lazy Loading with a Retry Budget](http://localhost:4321/id/contoh/e303a) sampai batas tiga percobaan. Bandingkan dengan [Lazy Loading with AbortController](http://localhost:4321/id/contoh/e304a) yang melepaskan gambar saat dibatalkan. |
| Kapan permintaan mulai dibuat? | Pada [Intent-Based Prefetching](http://localhost:4321/id/contoh/c342a), fokuskan tombol dengan Tab. Perhatikan status permintaan sebelum menekan Enter. Di [Consent-Based Embeds](http://localhost:4321/id/contoh/e313a), gambar hanya dipasang setelah persetujuan. |
| Apa yang sudah dapat dipakai? | Di [Out-of-Order Streaming](http://localhost:4321/id/contoh/c338a), gerakkan waktu ke 40%. Gambar kedua siap lebih dahulu. Pada [Route-Based Code Splitting](http://localhost:4321/id/contoh/c341a), bandingkan daftar modul sebelum dan sesudah membuka galeri. |
| Dari mana isi cadangan berasal? | Di [Network First](http://localhost:4321/id/contoh/c348a), tunggu jaringan gagal. Lihat saat salinan lokal mulai dibaca. Bandingkan dengan [Cache First](http://localhost:4321/id/contoh/c347a) yang bisa melewati jaringan. |
| Apakah berkas yang diterima sesuai? | Pada [Checksum Verification Step](http://localhost:4321/id/contoh/m304a), ganti salinan lalu kembalikan. Contoh membandingkan nilai SHA-256 lengkap yang dihitung sebelumnya untuk dua gambar bawaan ZIP. Layar menyingkat kedua nilai. |

Waktu, status jaringan, antrean dan kegagalan di sini adalah simulasi lokal. Contoh tidak mengunggah berkas pengunjung, tidak menghubungi layanan luar dan tidak memasang service worker. Kode memperagakan kapan antarmuka berubah. Server aplikasi tetap bertanggung jawab atas izin, validasi dan penanganan data sebenarnya.

### Membandingkan pilihan navigasi

Tujuh demo lama kini memakai tujuan perjalanan yang dapat dipilih. Mulai dari [Drill-In Menu](http://localhost:4321/id/contoh/h310a) dan [Accordion Navigation](http://localhost:4321/id/contoh/h311a). Perhatikan apakah judul kelompok lain tetap terlihat. Di [Category Landing Menu](http://localhost:4321/id/contoh/h312a), tekan nama hari untuk melihat dua foto atau tekan panah untuk membuka daftar. [Split Navigation](http://localhost:4321/id/contoh/h313a) menempatkan dua tujuan di sisi judul.

Pada [Scrollable Navigation Rail](http://localhost:4321/id/contoh/h314a), fokuskan ikon pertama lalu tekan **End**. Kolom ikon bergulir, foto tetap sampai menekan **Enter**. Bandingkan dengan [Expandable Navigation Rail](http://localhost:4321/id/contoh/h315a) untuk membuka label ikon dan [Navigation Drawer Pinning](http://localhost:4321/id/contoh/h316a) untuk menjaga menu tetap terbuka saat berpindah tempat.

### Mencari dari video referensi

Bandingkan [cuplikan per efek](../outputs/galeri-v8/audit-reel.html), [penilaian sembilan Reel](../outputs/galeri-v8/audit-reel.md) dan [rincian 150 pencarian](../outputs/galeri-v8/audit-reel.csv). Buka HTML dari folder proyek agar poster serta klip lokal dapat diputar. Hasil pencarian dan tingkat kemiripan dinilai terpisah. Beberapa nama dapat menuju skenario yang sama.

Ketik salah satu dari [150 nama dan ciri](../examples/v8/reference-labels.mjs). Nama di kartu mengikuti istilah Hoverli. Label **hasil terkait** menandai padanan yang bisa berbeda dari rekaman sumber. Misalnya, `Pinned Heading` mengarah ke Sticky Header. `3D Extrude` menawarkan panduan Extruded Text lewat **Lihat di Kamus**.

Untuk `Column Split`, hasil pertama adalah operasi tabel dengan nama tersebut. Untuk efek pemuatan, pilih Split Reveal atau ketik `dua kolom terbuka saat siap`. Pemisahan ini mempertahankan hasil yang tepat untuk kedua konteks. Petunjuk ini juga tetap mengikuti filter dan status tersimpan.

### Hasil kurasi

Versi awal memilih 36 sorotan. Penyaringan berdasarkan nama dan fungsi ikut menyisihkan 849 kandidat yang namanya cocok, 1.906 kandidat dengan tugas serupa dan 209 variasi. Ketiga kelompok ini diperiksa kembali bersama 36 sorotan. Kesamaan nama menentukan kartu induk. Perbedaan tugas, perubahan keadaan atau hasil visual menentukan pilihan skenario di dalamnya.

| Cakupan | Jumlah |
|---|---:|
| Skenario lama yang dipertahankan | 5.160 |
| Skenario V8 termasuk 36 sorotan | 3.000 |
| Kartu dengan tambahan V8 | 104 |
| Kartu yang sudah memiliki demo | 58 |
| Panduan yang kini memiliki demo | 12 |
| Pola baru | 34 |
| Total skenario | 8.160 |
| Kartu pola, termasuk 329 dengan beberapa pilihan | 2.834 |
| Panduan yang masih berupa teks | 1.300 |

Mencari `V8` menampilkan tiga halaman berisi 40, 40 dan 24 kartu. Pilihan di dalam kartu mencakup semua skenario yang terkait, termasuk yang lama. Contohnya, cari `A52` untuk membuka satu kartu, lalu pilih salah satu dari 107 skenario. Ketik ID seperti `p684a` untuk langsung menemukan pilihan tertentu. Setiap pilihan memiliki kode, rekaman, poster, dan tautan dua bahasa sendiri.

[Peta pengelompokan](../src/lib/pattern-key.mjs) mempertahankan alamat lama. [Pemeriksaan sumber](../scripts/manifest.mjs) menolak implementasi identik sekalipun judul, label aksesibilitas, spasi atau warna heksadesimal enam digit berubah. [Uji perilaku](../tests/series-v8.mjs) membandingkan urutan keadaan pada seri tambahan. [Uji klip](../tests/clip-files.mjs) membandingkan urutan bingkai hasil dekode. Jika dua kandidat identik, pertahankan satu sumber lalu ubah tugas dan hasil yang terlihat pada kandidat kedua sebelum membangun ulang medianya. Hindari menghitung bahasa, teknologi alternatif atau palet sebagai skenario baru.

Setelah build, `npm run content:inventory` menghasilkan [satu baris per pola](../outputs/galeri-v8/pola-2834.csv), [rincian per kategori](../outputs/galeri-v8/kategori.csv), [3.000 skenario V8](../outputs/galeri-v8/demo-3000.csv), [36 sorotan](../outputs/galeri-v8/demo-pilihan.csv), dan [seluruh skenario](../outputs/galeri-v8/galeri-8160.csv). Gunakan kolom ID skenario untuk membuka variasi tertentu lewat pencarian Galeri.

Pada [rincian per teknologi](../outputs/galeri-v8/teknologi.csv), pilih kolom **Kode** untuk melihat contoh dengan teknologi tersebut. Kolom **Pola** mengikuti jumlah kartu setelah difilter. Satu skenario dapat memakai dua teknologi. Karena itu, jumlah kolom **Skenario** di tabel ini mencapai 8.165 implementasi per bahasa. Di galeri tetap ada 8.160 skenario.

Jalankan `npm run review:curation` untuk membuat [laporan keputusan](../outputs/galeri-v8/seleksi.md) dan [CSV per kandidat](../outputs/galeri-v8/seleksi.csv). [Petunjuk pencarian](../examples/v8/aliases.mjs) membantu pengguna menemukan contoh terdekat dengan kata yang mereka kenal. Kedekatan fungsi merupakan keputusan editorial. Pemeriksaan otomatis memastikan ID, nama dan rujukannya konsisten.

### Memeriksa kemiripan struktur

Pada kurasi awal, [tabel 27 kelompok](../outputs/galeri-v8/struktur-serupa.csv) mencatat 190 contoh lama yang memakai struktur sama saat teks, nama dan warna heksadesimal diabaikan. Kolom isi awal dan tautan kedua bahasa membantu membandingkan tujuan masing-masing. Misalnya, format tanggal dan format daftar memakai panel yang sama dengan aturan penulisan berbeda. Tabel historis itu hanya mencakup 5.160 skenario lama dan 36 sorotan.

Pembandingan memakai implementasi utama tiap kartu. Saat isi contoh dipertahankan dan hanya judul serta warna diabaikan, tidak ada pasangan identik. Kesamaan struktur tetap berguna sebagai daftar tinjauan editorial. Hasil ini tidak menjamin setiap gerakan tampak berbeda bagi semua orang.

## Arsip studi sebelum kurasi

Bagian berikut mendokumentasikan eksplorasi sebelum pemilihan. Angka, ID sementara, dan hasil uji di bagian ini berlaku untuk arsip lokal. Alamat `127.0.0.1:4358` hanya tersedia saat server studi berjalan. Draf dan paket studi tetap di luar galeri utama.

[Galeri studi lokal](http://127.0.0.1:4358/) memuat **8.160 skenario**. Pilih **Baru** untuk melihat 3.000 kandidat, **Prototipe** untuk menyaring 40 contoh percontohan, atau **Semua** untuk menyertakan 5.160 demo lama dengan palet baru. Pilih satu dari 14 kelompok lalu ketik nama efek, ciri, ID atau kode subkelompok seperti `X4.02`. Ganti bahasa di halaman yang sama.

**Unduhan** · [14 paket latihan](../outputs/galeri-v8/paket/README.md) · [3.000 baris CSV](../outputs/galeri-v8/kandidat-3000.csv) · [Ringkasan pembanding](../outputs/galeri-v8/tinjauan.md)

**Contoh per subkelompok** · [79 tampilan desktop](../test-results/color-study/series/900.png) · [79 tampilan ponsel](../test-results/color-study/series/320.png) · [Jejak interaksi](../test-results/color-study/series/series.json)

## Seri lanjutan yang bisa dicoba

Ada **116 nama pola** pada 3.000 kandidat. Sebanyak 2.960 skenario lanjutan memadukan objek atau bentuk dengan operasi yang bisa dicoba. Contohnya, pada satu bentuk diagram pengguna dapat mengubah batas seleksi atau mengikuti peringkat data. Perbedaan istilah, warna, atau hasil uji teknis saja tidak membuktikan kebaruan interaksi.

| Coba di galeri lokal | Langkah dan hasil yang dicari |
|---|---|
| [Scroll Path Animation](http://127.0.0.1:4358/#id/a703a) | Geser posisi maju lalu mundur. Foto mengikuti busur dan keterangan berpindah saat foto aktif berubah. |
| [Text Highlight](http://127.0.0.1:4358/#id/d761a) | Perlambat sorotan. Warna tinta di bagian huruf yang dilintasi penanda berubah bersama batas isian. |
| [Task Queue](http://127.0.0.1:4358/#id/c783a) | Majukan dua langkah untuk mencoba tahap yang gagal. Perhatikan urutan, jumlah galat dan hasil yang dipertahankan. |
| [Command Palette](http://127.0.0.1:4358/#id/h910a) | Ketik `bf` pada versi Indonesia untuk menemukan Buka foto walau kedua hurufnya terpisah. |
| [Flow Field](http://127.0.0.1:4358/#id/o643a) | Ikuti jaring yang menghubungkan tetangga saat medan berputar. |
| [Dashboard Reveal](http://127.0.0.1:4358/#id/p686a) | Pilih lokasi kedua dan bandingkan dua grafik jarak simulasi pada satu bidang. |
| [Aperture Transition](http://127.0.0.1:4358/#id/e641a) | Hentikan penggeser di antara dua keadaan untuk melihat batas bukaan pada foto. |
| [Chromatic Aberration](http://127.0.0.1:4358/#id/n641a) | Periksa tepi huruf, lalu geser sampai lapisannya menyatu. |
| [Progressive Image Loading](http://127.0.0.1:4358/#id/b735a) | Lanjutkan simulasi hingga gambar kembali tajam dan keterangannya tampil. |
| [Long Press](http://127.0.0.1:4358/#id/f641a) | Lepas sebelum satu detik untuk membatalkan. Tahan sampai selesai lalu urungkan. |
| [Nested Dialog](http://127.0.0.1:4358/#id/g708a) | Pilih berkas, buka konfirmasi kedua, batalkan lalu kembali. Periksa fokus di daftar. |
| [Dynamic Axis](http://127.0.0.1:4358/#id/l641a) | Ubah sampel D dan lihat perpindahan nilai di sekitar garis nol. |
| [Timeline Scrubbing](http://127.0.0.1:4358/#id/t642a) | Tandai bingkai, geser ke posisi lain lalu tukar kedua posisi. |
| [Drag Alternative](http://127.0.0.1:4358/#id/m664a) | Pilih posisi tujuan melalui keyboard dan pindahkan klip tanpa menyeretnya. |

Seri ini menggunakan HTML, CSS dan JavaScript bawaan, Canvas, SVG serta Web Animations API sesuai contoh. Simulasi antrean bekerja lokal. Visualisasi audio memakai sinyal sintetis tanpa mikrofon atau audio otomatis. Satu halaman demo aktif pada satu waktu. Tidak ada pustaka animasi baru pada aplikasi utama.

**Hasil uji lokal** · Chromium 159 menyelesaikan 5.920 pemeriksaan seri lanjutan dan 80 pemeriksaan prototipe. Sebanyak 158 tangkapan layar mewakili 79 subkelompok pada dua lebar. Tidak ditemukan jejak keadaan yang identik antarseri dalam sampel yang diukur. Sebanyak **849 kandidat** memiliki nama atau alias yang cocok dengan entri kamus sehingga perlu diperiksa sebelum dibuatkan istilah baru. Perbandingan dengan V7 memakai nama dan kode, belum mencakup rekaman semua interaksi lama.

**Urutan reproduksi** · Jalankan `npm run content:colors` dan `npm run preview:colors`. Dari terminal kedua jalankan `npm run test:colors`, `npm run test:series-v8`, `npm run review:series` lalu `npm run bundle:series`. Pemeriksa membandingkan versi HTML, CSS dan JS seri yang diuji dengan hasil build. Paket per kelompok berisi folder terpisah per bahasa, subkelompok dan ID. Seluruh keluaran tetap di direktori lokal yang diabaikan Git.

**Tinjauan visual** · [40 prototipe desktop](../test-results/color-study/prototypes/900.png) · [40 prototipe ponsel](../test-results/color-study/prototypes/320.png) · [Sebelum](../outputs/galeri-v8/sebelum.png) · [Sesudah](../outputs/galeri-v8/sesudah.png) · [Palet per ID](../outputs/galeri-v8/warna.csv) · [Bukti uji](../outputs/galeri-v8/verifikasi.md)

**Bahan perencanaan** · [150 nama asli](../outputs/galeri-v8/referensi.md) · [Pemetaan ke Hoverli](../outputs/galeri-v8/pemetaan.md) · [79 subkelompok](../outputs/galeri-v8/target-3000.md) · [Kriteria 40 prototipe](../outputs/galeri-v8/prototipe-40.md)

Berkas kerja lokal tersedia dalam [CSV referensi](../outputs/galeri-v8/reel-150.csv), [CSV kuota](../outputs/galeri-v8/target-3000.csv) dan [CSV prototipe](../outputs/galeri-v8/prototipe-40.csv). Draf ini tidak mengganti poster, video atau ZIP pada galeri reguler. Belum ada penambahan ke hitungan demo publik.

## Tahap pertama yang dapat dicoba

**Tanpa server** · [Unduh 40 prototipe dalam dua bahasa](../outputs/galeri-v8/prototipe-40.zip). Ekstrak arsip, pilih folder `id` atau `en` dan buka `index.html` di folder contoh. Daftar semua tautan ada di `README.md`. Jalankan `npm run bundle:prototypes` setelah membangun studi untuk memperbarui salinan lokal.

Ketik nomor seperti `P15`, nama atau ciri di studi lokal. Setiap contoh punya petunjuk, konteks penggunaan, cara kerja, risiko, alternatif dan ZIP mandiri dalam bahasa yang dipilih. Tiga belas contoh otomatis berhenti setelah satu putaran. Dua puluh tujuh lainnya menunggu input. Satu iframe menampilkan satu demo. Tombol **Ulangi** memuat ulang adegan. Pada mode minim gerak, demonstrasi otomatis menampilkan keadaan akhir.

| Kelompok | Coba | Hasil yang dicari |
|---|---|---|
| P01–04 · Kedalaman dan foto | [3D Card Zoom](http://127.0.0.1:4358/#id/a601a) | Balik arah penggeser. Foto sebelumnya kembali ke depan. |
| P05–12 · Huruf dan menu | [3D Flip Menu](http://127.0.0.1:4358/#id/h610a) | Buka koleksi lalu tekan Escape. Fokus kembali ke pemicu. |
| P13–17 · Bidang grafis | [Fluted Glass](http://127.0.0.1:4358/#id/o615a) | Lebar rusuk membelokkan gambar, judul tetap tajam. |
| P18–22 · Komposisi | [Dashboard Rise](http://127.0.0.1:4358/#id/l618a) | Seri yang gagal dipulihkan tanpa memuat ulang grafik sebelahnya. |
| P23–26 · Gambar dan teks | [Instant Film Effect](http://127.0.0.1:4358/#id/e624a) | Kecerahan, kontras dan saturasi pulih pada waktu berbeda. |
| P27–29 · Pemuatan | [Partial Loading](http://127.0.0.1:4358/#id/c628a) | Setelah mencoba lagi, jumlah permintaan simulasi menjadi 1, 2, 1. |
| P30–33 · Kontrol dan panel | [Priority Navigation](http://127.0.0.1:4358/#id/h631a) | Fokus tetap pada tindakan yang pindah ke menu tambahan. |
| P34–37 · Grafik dan media | [Scrubbing Preview](http://127.0.0.1:4358/#id/e636a) | Geser di antara 24 bingkai lokal. Escape mengembalikan posisi tersimpan. |
| P38–40 · Aksesibilitas | [Live Region](http://127.0.0.1:4358/#id/m640a) | Satu ringkasan untuk tiga pekerjaan. Pilih kesalahan untuk memindahkan fokus. |

**Pencarian utama.** [Daftar bersama](../examples/v8/aliases.mjs) memuat 38 label dan 36 frasa Indonesia untuk 36 skenario lama. Contoh kueri `huruf acak jadi kata` membuka jalan ke `d14a` dan `titik memantul` ke `c330a`. Pengurutan relevansi memprioritaskan padanan terkurasi saat seluruh frasa cocok. Filter tersimpan dan teknologi tetap berlaku. Perubahan ini masuk kode aplikasi, tanpa mengimpor daftar 8.160 skenario ke halaman publik.

**Keputusan implementasi.** [Sumber prototipe](../examples/v8/index.mjs) menghasilkan 32 paket JavaScript, 5 Canvas 2D dan 3 Web Animations API per bahasa. Semua berjalan tanpa dependensi tambahan di ZIP. Objek P03 memakai CSS 3D. P15 mengambil sampel kolom di Canvas. P27 mengukur posisi elemen yang sama di dua keadaan. P32 memulihkan fokus dalam daftar lokal. P36 memakai linimasa bingkai ilustrasi, pengujian pemutar video asli masih terpisah. Skenario data, latensi dan kegagalan menggunakan simulasi lokal.

**Pencegahan duplikasi.** Nomor P dan ID latihan bersifat sementara. Enam judul sudah terdaftar persis di kamus. Gunakan ID istilah berikut bila lolos tinjauan. Jangan menghitungnya sebagai enam nama baru.

| Prototipe | Istilah lama | Pembeda yang harus dipertahankan |
|---|---|---|
| P27 | B02 · Shared Element Transition | Simbol pemuatan menjadi logo. Kunjungan dari memori melewati transisi. |
| P30 | F34 · Hold to Confirm | Pembatalan saat tombol dilepas, fokus berpindah atau halaman disembunyikan. Panduan lama masih berupa teks. |
| P33 | G365 · Dockable Panels | Lepas, hapus tetangga dan tambatkan ke celah pertama yang kosong. |
| P35 | P398 · Semantic Zoom | Pilihan wilayah tetap di pusat saat rincian menggantikan agregat. |
| P37 | E354 · Ripple Edit | Perubahan awal klip dan takarir dapat dibatalkan serentak. |
| P40 | Q26 · Live Region | Pengumuman gabungan dan fokus langsung pada kegagalan. Panduan lama masih berupa teks. |

Judul yang berbeda tetap perlu pemeriksaan kesamaan perilaku. Untuk menilai kelompok kedua, ambil 160 kandidat dari seri lanjutan setelah meninjau 40 prototipe. Ganti setiap kandidat yang gugur atau berakhir sebagai variasi.

## 1. Temuan dari sembilan Reel

Sumber berupa kompilasi publik [@crownzdesigns](https://www.instagram.com/crownzdesigns/). Nama berbahasa Inggris ditranskripsikan dari daftar di layar. Rincian waktu, urutan dan tautan tersedia pada lembar referensi. Tafsir gerak, kata kunci Indonesia, teknologi dan penilaian kebaruan adalah usulan Hoverli. Judul Reel tidak membuktikan pustaka yang dipakai untuk membuat tiap efek.

| Sumber | Label | Padanan dekat | Bandingkan | Kandidat | Target bersih | Arah komposisi |
|---|---:|---:|---:|---:|---:|---|
| [R1 · Scroll Effects](https://www.instagram.com/reel/Df9Vl3SBicj/) | 10 | 2 | 4 | 4 | 340 | Satu bab, satu objek, perlihatkan batas mulai dan lepas. |
| [R2 · Text Animations](https://www.instagram.com/reel/Df3BsGshhwq/) | 20 | 9 | 7 | 4 | 320 | Teks besar, dasar terang atau grafit, kursor lime atau tinta kuning. |
| [R3 · Loading Animations](https://www.instagram.com/reel/Df1oZNBBOUw/) | 20 | 8 | 11 | 1 | 240 | Indikator kecil di tengah. Bedakan progres nyata dan durasi tak diketahui. |
| [R4 · Menu Animations](https://www.instagram.com/reel/DhJbmrlBH9u/) | 20 | 7 | 10 | 3 | 300 | Menu kompak. Perubahan bentuk menandai tindakan, fokus dan tujuan. |
| [R5 · Animated Backgrounds](https://www.instagram.com/reel/DhG217GB97r/) | 20 | 3 | 12 | 5 | 300 | Gerak mengisi bidang, sisakan tempat baca. Bedakan raster, optik dan partikel. |
| [R6 · Animated Hero Sections](https://www.instagram.com/reel/DhESFFfhT0P/) | 20 | 0 | 15 | 5 | 270 | Pembuka mini dengan judul dan satu tindakan yang bisa langsung dipakai. |
| [R7 · Image Reveal Effects](https://www.instagram.com/reel/DhBtN9OBDGX/) | 20 | 4 | 14 | 2 | 300 | Bandingkan bukaan pada lanskap yang sama dengan warna alami. |
| [R8 · Glitch Text Effects](https://www.instagram.com/reel/Dg0jC-5T1YV/) | 10 | 2 | 6 | 2 | 90 | Satu kata stabil dengan lapisan cyan dan magenta. Hindari kedipan berulang. |
| [R9 · Framer Loading Screens](https://www.instagram.com/reel/Dgn9TOshE2g/) | 10 | 3 | 7 | 0 | 140 | Hubungkan tampilan awal dengan kesiapan konten dan perpindahan fokus. |
| **Total** | **150** | **38** | **86** | **26** | **2.300** | Kuota bersih termasuk prototipe yang diterima. |

Angka di kolom kandidat menunjukkan prioritas investigasi. Jumlah kandidat tidak menentukan kuota secara otomatis. Misalnya, R9 memberi sedikit bukti mekanisme baru dari nama saja. Nilai tambah yang lebih kuat ada pada kondisi cache, aset gagal dan penyerahan fokus ke halaman.

- **38 label** mengarah ke **36 contoh lama** di pencarian studi. Coba [Character Scramble](http://127.0.0.1:4358/#id/d14a) dan *Scramble Decode*. Keduanya mengarah ke Text Scramble. *RGB Split Text* dan *RGB Glitch* mengarah ke [Glitch Text](http://127.0.0.1:4358/#id/d31a).
- **86 label** perlu dibandingkan berdampingan. Misalnya, Tracking Expand membuka jarak huruf sedangkan d25a merapatkan jarak. Membalik waktu saja cukup menjadi opsi pada contoh yang sama.
- **26 label** mempunyai dugaan pembeda yang bisa diuji. Pada *Fluted Glass*, periksa pergeseran sampel melalui rusuk kaca. Bila hasilnya hanya latar kabur, arahkan ke studi kaca yang ada.
- Keseluruhan rujukan memakai 124 istilah pembanding. Dari 150 baris, 30 mengarah ke panduan yang masih berupa teks. Memperagakan istilah tersebut dapat menambah satu demo tanpa membuat istilah baru. Status ini dapat bertumpang tindih dengan kolom keputusan.

## 2. Cara membawa gaya video ke Hoverli

Pertahankan kesan satu jendela per adegan. Bingkai luar, judul tebal, daftar nomor dan montase akhir pada Reel membantu penonton mengikuti video vertikal. Pada Hoverli, nama pola dan tombol sudah berada di kartu atau panel. Ambil hanya prinsip tampilan di area demonstrasi. Hindari menggandakan bilah jendela atau mengecilkan video vertikal di dalam kartu mendatar.

1. **Temukan dari ciri.** Contoh kueri adalah “huruf acak jadi kata”, “titik memantul”, “menu melingkar” dan “kartu saling menumpuk”. Urutkan hasil berdasarkan nama tepat, alias terkurasi, ciri, lalu konteks. Nama teknis sama dalam dua bahasa. Skenario, instruksi, batas penggunaan dan alternatif tersedia dalam bahasa pembaca.
2. **Kenali sebelum membuka.** Poster harus memuat peristiwa yang membedakan efek, misalnya kepala dan ekor indikator berada di titik berbeda. Buat komposisi aman pada poster 900 × 480 dan potongan kartu. Hindari poster kosong pada 0% dan cuplikan layar yang tidak menunjukkan perilaku.
3. **Lihat gerak sesingkat mungkin.** Awal 10–15% memberi orientasi, bagian tengah menunjukkan perubahan, akhir memberi waktu baca. Hanya satu klip senyap diputar saat disorot atau menerima fokus. Saat hemat data atau minim gerak, gunakan poster bermakna. Sentuh membuka detail tanpa menunggu hover.
4. **Coba sendiri.** Efek tanpa input berjalan satu siklus. Untuk gulir, ketuk, ketik dan seret, tampilkan petunjuk yang menyebut tindakan serta hasilnya. Sediakan tombol atau penggeser sebagai alternatif gestur. Hentikan pekerjaan saat berpindah tab atau saat demo tidak terlihat.
5. **Terapkan.** Pertahankan tab Contoh, Kode dan Penggunaan. Isi prasyarat, pustaka sebenarnya, versi, kode, ZIP, penggunaan tepat, kapan dihindari, serta alternatif sederhana. Akses dasar tetap gratis. Pro dapat menyimpan perbandingan atau papan proyek melalui fitur yang telah tersedia.

**Batas hak pakai.** Buat komposisi, kode dan materi sendiri. Gunakan lanskap atau bentuk yang izinnya tercatat di proyek. Tidak ada video, tangkapan layar, audio, kode, logo kreator atau aset yang diambil dari Reel untuk didistribusikan. Catat atribusi dan syarat pustaka secara terpisah. Framer pada judul R9 tidak otomatis berarti Motion. Nama *Polaroid Develop* dapat menjadi istilah pencarian internal, judul umum yang disarankan adalah *Instant film effect*. Ketentuan latihan lokal dalam ZIP tetap berlaku.

## 3. Perluasan di luar sembilan tema

| Kelompok | Target | Pertanyaan yang harus dijawab |
|---|---:|---|
| X1 · Tombol dan kontrol | 160 | Kapan tindakan dianggap selesai, bisa dibatalkan atau dikembalikan? |
| X2 · Transisi tata letak | 150 | Apakah posisi, objek dan fokus kembali setelah urutan berubah? |
| X3 · Grafik dan peta | 140 | Apa yang terjadi pada data pilihan ketika domain atau skala berganti? |
| X4 · Media dan gestur | 130 | Apakah posisi pratinjau berbeda dari posisi yang disimpan? |
| X5 · Gerak adaptif dan aksesibilitas | 120 | Bagaimana tugas berlanjut saat cara input, preferensi gerak atau arah baca berubah? |
| **Total tambahan terkait** | **700** | **2.300 + 700 = 3.000** |

Keluarga R dan X adalah pembagian editorial. Gunakan kategori, topik, komponen dan teknologi yang sudah ada sebagai filter publik. Setiap kandidat punya satu pemilik kuota. Contoh *loading* pada tombol masuk R3 bila yang dipelajari adalah status tunggu, X1 bila keputusan utama adalah cara membatalkan tindakan, dan R9 bila perubahan utama terjadi pada pemindahan kontrol ke halaman.

## 4. Syarat perbedaan

Gunakan 5.160 skenario, 2.788 pola dengan demo dan 1.312 panduan teks sebagai basis pembanding. Bandingkan juga dengan kandidat lain dalam gelombang yang sama. Satu istilah bisa mempunyai dua demo jika keputusan pengguna dan hasilnya memang berbeda.

| Pemeriksaan | Bukti wajib | Keputusan |
|---|---|---|
| Nama | Normalisasi tanda baca, spasi, alias ID/EN, istilah teknis dan sinonim. Cari lintas kategori. | Nama baru dengan perilaku lama menjadi alias. |
| Perilaku | Tulis objek, pemicu, posisi awal, perubahan, batas, hasil, cara membalik dan kondisi gagal. | Bila hasil dan keputusan sama, gabungkan sebagai opsi. |
| Visual | Rekam bingkai awal, 25%, 50%, 75%, akhir, serta saat arah dibalik. Bandingkan siluet tanpa warna dan jejak gerak. | Jika perbedaan hilang saat teks, aset dan warna diseragamkan, tolak sebagai hitungan baru. |
| Pembelajaran | Tunjukkan satu tugas berbeda, satu contoh penggunaan dan satu kontraindikasi. | Parameter, ukuran layar, bahasa dan implementasi kedua tetap satu skenario. |
| Kode dan bukti | Catat tiga tetangga terdekat, penjelasan perbedaan, langkah uji, bukti visual, sumber dan hak. | Editor mengusulkan, pemeriksa lain memutuskan lulus, gabung, revisi atau gugur. |

Contoh keputusan yang tegas:

- Satu spinner dengan warna dan durasi berbeda adalah satu demo. Transisi dari proses tanpa ukuran ke progres terukur dapat berdiri sendiri hanya bila belum sama dengan c04a.
- *Worm Pagination* harus memiliki pemanjangan dan pemendekan ujung yang mandiri saat tujuan berubah cepat. Jika seluruh bidang bergeser bersamaan, gunakan c66a.
- *Dock Magnify* hanya layak menjadi skenario kedua jika perbesaran benar-benar mengikuti jarak pointer atau fokus, lengkap dengan perubahan posisi tetangga. Ubah ilustrasi otomatis h342a bila tujuannya tetap sama.
- Versi aksesibel selalu wajib. Hanya tugas yang secara khusus mengajarkan perubahan cara interaksi layak masuk X5. Jangan menghitung setiap versi minim gerak dua kali.

## 5. Target studi sebelum kurasi

Tabel ini mencatat rencana awal. Keputusan untuk menyatukan pola serupa menggantikan target jumlah demo baru. Gunakan [hasil kurasi](#hasil-kurasi) untuk angka galeri utama.

| Tahap | Lolos bersih | Kumulatif baru | Kriteria keluar |
|---|---:|---:|---|
| Persiapan | 0 | 0 | Kunci inventaris awal. Siapkan pengukuran pencarian, perbandingan lama dan mekanisme rollback. |
| Percontohan | 40 | 40 | Uji 26 kandidat Reel dan 14 perluasan. Ganti setiap yang gugur sebelum menutup tahap. |
| Validasi pencarian | 160 | 200 | Periksa ID/EN, penyaringan lintas kategori, kata yang salah eja dan temuan tanpa nama teknis. |
| Produksi pertama | 400 | 600 | Prioritaskan teks, indikator, menu dan gulir. Tinjau setiap 40 skenario sebagai satu halaman. |
| Produksi kedua | 800 | 1.400 | Perluas latar, hero dan foto. Uji perangkat lambat serta fallback tanpa GPU. |
| Alur lanjutan | 800 | 2.200 | Uji transisi, kontrol, data dan media. Periksa kejadian berulang dan pembatalan di tengah. |
| Penutupan | 800 | 3.000 | Tutup kesenjangan kuota, periksa ulang duplikasi seluruh katalog, hak, ukuran, aset dan pemulihan. |

Kuota per keluarga dan tahap adalah dua cara membaca target yang sama. Pada tingkat penolakan simulasi 20%, siapkan sekitar 3.750 calon. Angka ini bukan prediksi. Nilai lagi kapasitas setelah 40 prototipe menggunakan jam kerja aktual dan tingkat diterima. Bila ruang eksplorasi suatu keluarga habis, pindahkan kuota ke temuan yang lebih kuat dan catat alasannya.

**Uji penemuan yang diusulkan.** Pilih dua cuplikan dari setiap tema tanpa menampilkan namanya. Minta desainer dan developer mencari melalui uraian sehari-hari dalam bahasa masing-masing. Catat kueri pertama, waktu sampai contoh tepat dan apakah mereka bisa menjelaskan kapan memakai efeknya. Target awal minimal 15 dari 18 tugas menemukan contoh tepat dalam lima hasil teratas per bahasa. Hasil belum diukur.

**Uji penerbitan.** Satu skenario selesai ketika judul, alias, kode, catatan penggunaan, alternatif minim gerak, hak, dua bahasa, fokus, layar 320/390/900 px, pembesaran 200%, sentuhan, keyboard dan A–B–A lolos. Uji Safari, Firefox, Chromium dan ponsel fisik pada sampel per mesin. Uji poster, cuplikan, detail, hash dan ZIP setiap implementasi. Simulasi harus diberi label. Batasi data ke contoh sintetis dan jangan memanggil layanan akun atau pembayaran.

## 6. Perubahan warna 5.160 demo

![Dua belas hasil render lokal pada edisi warna](../outputs/galeri-v8/sesudah.png)

Versi studi mengubah palet saat kode demo dibuat. Ada 3.729 skenario interaktif, 977 otomatis dan 454 statis. Lima skenario memiliki implementasi kedua sehingga terbentuk 5.165 paket per bahasa. Terdapat 10.330 ZIP dalam dua bahasa. Kode baru menghitung revisi dari isi paket. Pratinjau menggunakan kode dan aset paket tersebut, dengan lokasi runtime, font dan pemicu pemutaran khusus pratinjau lokal.

| Palet | ID | Penggunaan utama | Aksi | Sinyal pada latar gelap |
|---|---:|---|---|---|
| Indigo | 1.001 | Transisi dan struktur panel | #4934AE | #B8ACFF |
| Ink | 947 | Optik, kedalaman, grafik | #005786 | #50EBFE |
| Lagoon | 618 | Air, aliran dan gulir | #00625F | #49F4CD |
| Tangerine | 560 | Kartu, lipatan dan media | #9E330D | #FFA16D |
| Meadow | 434 | Peta, alam dan konfirmasi | #00633D | #65F3A3 |
| Cobalt | 393 | Fokus, navigasi, formulir | #154BB8 | #7ADFFF |
| Orchid | 376 | Orbit, cincin dan putaran | #7625AF | #E9AAFF |
| Honey | 372 | Cahaya, cetak dan penanda | #894013 | #FFDB5E |
| Berry | 186 | Huruf, denyut dan reaksi | #A30950 | #FF91BA |
| Poppy | 158 | Pantulan, tekanan dan koreksi | #A42435 | #FF917D |
| Citrus | 109 | Waktu tunggu dan progres | #415C09 | #C2FD52 |
| Terminal | 6 | Kode dan huruf acak | #005E52 | #B5FF56 |

[Aturan warna](../examples/colors.mjs) menerapkan pilihan khusus, lalu petunjuk dalam nama pola dan judul Inggris, kemudian kategori sebagai cadangan. Keduanya memakai palet yang sama pada versi Indonesia dan Inggris. Label antarmuka mempertahankan Plus Jakarta Sans dan ukuran kontrol. Gunakan aksen gelap untuk tindakan pada kanvas terang dan sinyal terang untuk subjek di bidang gelap. Merah galat dan hijau sukses selalu disertai teks atau bentuk. Warna suatu foto, bahan 3D, contoh palet atau efek optik tidak digeser dengan filter global. Pada pelajaran tersebut perubahan bisa terbatas pada bingkai, latar dan kontrol. Pemeriksaan visual manusia masih diperlukan per keluarga.

**Coba lokal** dengan Node 24 dan dependensi dari lockfile. Jalankan dari root proyek.

1. `npm run content:colors` membuat edisi draf terpisah dengan 8.160 skenario dan 16.330 paket dua bahasa. Perintah ini tidak dibutuhkan saat hanya membuka hasil yang sudah ada.
2. `npm run preview:colors` menyajikan [studi warna](http://127.0.0.1:4358/) di loopback. Pilih bahasa, cari ID, tekan nama contoh, coba, buka penuh atau unduh ZIP. Bila server berhenti, buka [indeks lokal](../outputs/galeri-v8/index.html) dan pilih **Buka penuh**. Pertahankan seluruh struktur folder.
3. Jalankan `npm run test:colors`. Pemeriksaan mencakup indeks, kontrol studi, kontras teks statis dan [80 uji prototipe](../tests/prototypes.mjs) beserta pembukaan ZIP hasil ekstraksi. Perbandingan `npm run test:color-sheets` juga memerlukan keluaran V7 di `.preview` dan `.generated`.
4. Untuk iterasi cepat jalankan `node scripts/color-study.mjs --sample` lalu `node scripts/preview-colors.mjs --sample`. Gunakan `node tests/color-study.mjs --sample`, `node tests/prototypes.mjs --sample` dan `node tests/series-v8.mjs --sample` di terminal terpisah. Sampel port 4359 memuat 40 prototipe, 79 contoh seri dan 31 pembanding.

**Batas keamanan.** Server lokal hanya membaca berkas studi yang diizinkan, menolak metode tulis, memakai kebijakan konten dan menjalankan demo dalam iframe terisolasi. Jangan membuka port ke publik. Tidak ada basis data pelanggan, kredensial, fungsi akun atau transaksi di server ini. Data studi tidak untuk disalin ke direktori publik.

## 7. Catatan migrasi dari arsip studi

1. **Pencarian.** Hasil pemeriksaan V7 adalah 157.736 byte gzip untuk Indonesia dan 159.705 untuk Inggris. Batas 160 KiB atau 163.840 byte menyisakan 6.104 dan 4.135 byte. Ukur indeks draf 200 contoh terlebih dahulu. Pisahkan indeks inti dari rincian, prioritaskan alias ringkas, ambil hanya potongan yang diperlukan dan ukur semua permintaan pertama sesuai pemeriksa proyek. Jangan memuat daftar lengkap milik alat studi di halaman publik.
2. **Kapasitas.** Sudah tersedia 6.000 ZIP draf untuk 3.000 kandidat. Penerbitan semuanya membutuhkan setidaknya 12.000 poster dua ukuran. Bila 5.160 lama diganti sekaligus, target gabungan minimal 16.330 ZIP, 32.660 poster dan 16.330 klip. Tanpa filter, 40 kartu per halaman menghasilkan 204 halaman. Periksa ruang bebas, waktu render dan biaya transfer dari sampel nyata sebelum membangun seluruh versi. Gunakan lingkungan build terpisah agar versi aktif tetap tersedia.
3. **Media dan revisi.** Setelah pemeriksaan, aktifkan edisi warna yang sama pada pembuat konten utama di build terpisah. Buat ulang poster, thumbnail, klip, indeks dan ZIP. Cocokkan revisi serta bukti asal aset. Pertahankan batas klip 160 KiB dan JavaScript demo di bawah 90 KiB gzip. Satu kegagalan menahan revisi terkait.
4. **Migrasi bertahap.** Mulai dengan 40 demo lama mewakili 12 palet. Periksa enam bingkai dan keadaan interaktif, pilih revisi secara stabil per ID dan publikasikan manifes beserta semua media yang cocok. Pertahankan URL publik, pilihan bahasa, papan dan tautan lama. Rilis berikutnya hanya sesudah pengujian regresi. Jika gagal, pulihkan seluruh manifes sebelumnya dan asetnya sebagai satu versi.

**Keputusan setelah studi** · Semua kandidat dipetakan ke kartu dan diuji sebagai skenario terpisah. Artefak studi di atas tetap terpisah dari paket situs.
