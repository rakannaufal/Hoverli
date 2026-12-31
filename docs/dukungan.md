# Dukungan sukarela Hoverli

Halaman [Dukung Hoverli](http://localhost:4321/id/dukung) dan [Support Hoverli](http://localhost:4321/en/support) dapat dibuka tanpa akun. Saat belum ada profil resmi, halaman menampilkan **Dukungan dana belum dibuka**. Pengunjung dapat berbagi galeri atau mengusulkan perbaikan. Tidak ada pop-up, harga, imbalan khusus, atau perubahan hak akses.

## Membuka donasi

1. Buat atau pilih profil milik pengelola di Trakteer, Saweria, atau Ko-fi. Periksa kepemilikan, nama penerima, biaya, ketentuan penggunaan, dan ketersediaan pencairan. Buka tautan publik dalam jendela privat untuk memastikan alamatnya benar.
2. Untuk situs utama, isi `GUIDE_DONATION_URL` di lingkungan build atau berkas lokal `.env`. Gunakan URL profil HTTPS langsung dengan satu nama pengguna pada `trakteer.id`, `saweria.co`, atau `ko-fi.com`. Nama dapat memakai huruf Latin, angka, garis bawah dan tanda hubung. Jangan gunakan URL pendek, parameter, fragmen, halaman masuk, kredensial, atau kunci API.
3. Pertahankan `GUIDE_PRO=0`, `GUIDE_RECOGNITION=off` dan `GUIDE_ORDERS=off`. Mulai ulang server pengembangan atau buat ulang situs dengan `npm run build`. URL tidak valid membuat donasi tetap tertutup. Untuk menutup kembali, kosongkan nilainya lalu buat ulang situs.
4. Jalankan `npm run preview`, lalu `npm run test:community` dari terminal kedua. Cek nama dan tujuan tombol pada kedua bahasa. Tinjau kebijakan sebelum menerbitkan perubahan. Pengujian otomatis tidak membuka situs pembayaran dan tidak mentransfer dana.

Etalase 12 demo memakai build terpisah. Untuk mengujinya, sediakan variabel yang sama melalui lingkungan proses dan jalankan `npm run pages:test`. Etalase tidak membaca `.env` utama secara otomatis. Memperbarui berkas lokal tidak memperbarui situs publik.

## Batas keamanan

- URL profil publik ditentukan pengelola saat pembuatan situs. Pemeriksaan alamat tidak membuktikan kepemilikan. Periksa ulang penerima setiap kali tujuan diubah.
- Tidak ada formulir pembayaran, penyimpanan nominal, data donatur, akses rekening, atau panggilan DOKU dalam alur donasi. Tautan adalah navigasi biasa ke penyedia dalam tab baru tanpa akses ke tab asal. Sebelum konfirmasi, pengunjung memeriksa penerima, biaya, nominal dan ketentuan penyedia.
- Pencarian teks, perbandingan hingga tiga demo, kode, ZIP latihan, dan brief singkat tetap gratis. Penyimpanan favorit memerlukan login saat layanan akun tersedia. Favorit disimpan per akun di browser.
- Dalam mode gratis, halaman Pro, pembayaran, status, dan bantuan langganan tidak dihasilkan. Permintaan ke fitur berbayar, Kenali Pola, kredit, papan dan tautan presentasi ditolak. Privasi akun tetap menyediakan ekspor serta penghapusan arsip pribadi bila ada. Tidak diperlukan migrasi atau penghapusan data. Jadwal retensi lama tetap berlaku.
- Mode ini menutup notifikasi pembayaran dan menghentikan pengecekan transaksi otomatis. Jangan menerapkannya pada lingkungan dengan tagihan, sengketa atau akses berbayar aktif tanpa menyelesaikan kewajiban dan menyiapkan jalur penanganan transaksi lama terlebih dahulu.

## Menguji fitur lama secara terpisah

Kode lama tetap tersedia. Untuk pengujian terisolasi, ubah `GUIDE_PRO` menjadi `1` pada proses build, server, dan pengujian yang sama, lalu buat ulang aplikasi dan worker. Untuk menguji Kenali Pola, setel `GUIDE_RECOGNITION=on` di lingkungan uji tersebut. Gunakan data sintetis tanpa kunci produksi. Persyaratan terpisah untuk identitas, persetujuan rilis, pengenalan pola dan penyedia pembayaran tetap berlaku. Kembalikan nilai ke `0` dan bangun ulang untuk menutup fitur. Jangan mempromosikan hasil build pengujian.
