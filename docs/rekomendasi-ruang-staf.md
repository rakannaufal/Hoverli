# Ruang staf Hoverli

Satu ruang kerja di [Indonesia](http://localhost:4321/id/admin) dan [English](http://localhost:4321/en/admin) menampilkan halaman awal sesuai tugas. Akun pelanggan tetap terpisah. Lihat [panduan login, peran dan simulasi](dashboard.md).

## Alur yang tersedia

| Tugas | Halaman awal | Cara kerja |
| --- | --- | --- |
| Dukungan | Tiket bantuan | Lihat tiket terbuka dari yang paling lama menunggu. Pilih Belum diambil, Tiket saya atau Tiket ditutup. Ambil tiket sebelum membaca pesan. Kirim hanya nomor tiket ke Keuangan, Editor atau Pengelola akses. Tim tujuan menandai tindak lanjut selesai sebelum petugas menutup tiket. |
| Keuangan | Laporan pembayaran | Pilih kanal. Buka jumlah refund baru, selisih atau transaksi belum cocok. Periksa satu kasus dan kembali ke laporan dengan kanal dan periode yang sama. CSV mencakup semua kanal dalam kolom terpisah. |
| Pemeriksa keuangan | Menunggu keputusan | Refund, pencocokan dan penyelesaian kasus diurutkan menurut waktu pengajuan. Periksa kanal, nilai, bukti, pengusul dan batas 24 jam. Untuk refund, periksa sisa setelah reservasi. Buka menu Pengembalian dana untuk rincian pesanan dan ketentuan. Gunakan bukti independen. Pilih alasan saat menolak. Persetujuan belum memastikan pencairan. |
| Editor | Katalog dan rilis | Bandingkan poster Indonesia dan Inggris untuk teknologi yang sama. Periksa ID revisi sebelum dan sesudah jika tercatat pada bukti. Filter bahasa membandingkan ketersediaan judul dan implementasi dua katalog. Filter izin menandai revisi tanpa bukti rilis yang valid di lima usulan terakhir editor pada masa tugas ini. Filter revisi dikembalikan memakai usulan yang ditolak dan memiliki daftar perubahan. |
| Pemeriksa rilis | Menunggu keputusan | Periksa hash versi sebelumnya dan versi yang diajukan, sampel tiga revisi dan empat referensi pemeriksaan. Baca laporan lengkap dari arsip bukti. Server menolak persetujuan bila artefak, cakupan, hash dokumen atau masa berlaku tidak cocok. Penerbitan tetap terpisah. |
| Pengelola akses A dan B | Kelola pengguna | Dua identitas dengan tugas sama. Tautan ringkasan membuka usulan yang harus ditinjau dan daftar hak staf dengan penanda sisa tujuh hari. Pemberian akses memerlukan pengelola lain. Mencabut hak staf tidak mengubah login pelanggan. |
| Auditor | Log aktivitas | Saring berdasarkan tanggal WIB inklusif, identitas staf, tindakan atau ID. Filter perubahan akses menyertakan keputusan usulan hak staf. Pilih Riwayat sasaran untuk menelusuri ID yang terkait secara kronologis. Buka referensi SHA-256 untuk mencocokkan bukti. |
| Pemilik | Ringkasan bisnis | Baca laporan 7, 30 atau 90 hari. Server memilih kanal pembayaran sesuai konfigurasi. Akun ini tidak dapat membuka identitas pelanggan, tiket, operasi keuangan, daftar staf atau log individu. |

## Membaca angka

- **Waktu.** Hari dihitung mulai pukul 00.00 WIB, termasuk hari ini sampai waktu laporan. Bruto dibandingkan dengan rentang sebelumnya yang sama panjang. Grafik enam bulan mengikuti bulan kalender. Laporan Keuangan memakai 30 kali 24 jam. Angka antrean menggunakan waktu pengajuan refund, pembukaan kasus atau konfirmasi pembayaran. Nilai pada tabel pesanan menggunakan waktu pembukaan pesanan. Data antrean dapat berubah setelah laporan dibuka.
- **Pembayaran.** Bruto menjumlahkan siklus lunas dengan ID pembayaran dan waktu konfirmasi. MRR menjumlahkan harga dibagi durasi bulan hanya untuk perpanjangan otomatis aktif yang belum dibatalkan. Kanal manual dapat menghasilkan MRR nol walau bruto positif. Biaya, pengembalian yang benar-benar dibayar dan status eksternal tetap perlu bukti penyedia.
- **Pelanggan.** Akun terverifikasi dikelompokkan menurut sumber identitas. Pro aktif mencakup tenggang perpanjangan otomatis yang memenuhi syarat. Tanpa Pro mencakup mantan pelanggan. Perubahan dihitung terhadap masa berbayar pada awal rentang. Konversi menghitung pendaftar baru yang punya pembayaran terkonfirmasi dalam periode itu. Churn menghitung pelanggan yang berada dalam masa berbayar saat awal periode dan tidak aktif saat ini, dibagi jumlah pelanggan yang berada dalam masa berbayar saat awal periode. Rekonstruksi awal tidak menyertakan tenggang historis atau akun yang sudah dihapus. Pembagi nol ditandai belum tersedia.
- **Operasi.** Jumlah tindakan sukses dihitung per jenis dari log. Data tiket mengikuti status terkini dan retensi. Waktu penutupan dihitung dari penerimaan sampai penutupan terakhir. Koneksi basis data dan sesi hanya teramati saat laporan dibuka. Pembayaran terakhir tidak membuktikan uptime gateway. Uptime email dan gateway memerlukan pemantauan terpisah.
- **Galeri.** Statistik opsional menghitung pembukaan detail demo dan hasil pencarian setelah jeda satu detik. Tidak mengukur pengguna unik. Tidak menyimpan teks pencarian, alamat email, IP atau ID perangkat di tabel hitungan. Pembatasan laju terpisah memakai HMAC alamat jaringan dan jendela satu menit. Sinyal DNT dan GPC menghentikan pencatatan. Data publik dapat dipengaruhi bot dan pemblokir. Jangan gunakan angka galeri untuk tagihan atau keputusan individual.

## Aktivasi dan batas

1. Jalankan migrasi sampai [017](../scripts/migrations/017-workspaces.sql) dan pemberian ulang hak runtime, setelah persetujuan lingkungan tujuan dan cadangan terverifikasi. Migrasi menambah tabel, tampilan privat dan tugas owner. Login basis data staf tetap berbeda per orang. Tugas owner tidak memberi hak kepemilikan basis data. Jangan gunakan kredensial migrator untuk masuk sebagai pemilik.
2. Aktifkan broker terverifikasi di lingkungan tujuan. Dukung tindakan tambahan `business`, `finance-work`, `access-summary`, `catalog-checks`, `escalate`, `escalations` dan `resolve-escalation`. Pertahankan sesi, masa tugas, verifikasi MFA per operasi dan pemeriksaan mandat. Tugas owner harus diusulkan dan diperiksa dua pengelola. Panduan [operasi](operasi.md) menjelaskan bukti rilis.
3. Untuk statistik, tetapkan `PUBLIC_USAGE_METRICS=1` saat build dan runtime setelah peninjauan privasi. Default mati. Simulasi `preview:roles` mengaktifkannya di localhost. Nonaktifkan saat runtime untuk menghentikan pencatatan, bangun ulang tanpa opsi tersebut untuk menghentikan pengiriman.
4. Jika terjadi masalah, hentikan akses staf dan pencatatan statistik. Pertahankan data, audit dan pengaman bukti rilis. Pulihkan aplikasi kompatibel atau lakukan perbaikan dengan migrasi baru. Jangan mengubah berkas migrasi yang sudah tercatat. Uji pemulihan terpisah sebelum mengalihkan trafik.

## Risiko dan pengujian

Aset sensitif meliputi pesan, status pelanggan, nilai transaksi, keputusan staf dan bukti. Pintu masuk berupa situs publik, sesi staf, broker dan pekerjaan rilis. Pengunjung hanya boleh menambah hitungan yang dikenali. Tim penerima eskalasi hanya mendapat nomor dan waktu, tanpa pesan atau email. Pengusul tidak memutuskan usulannya. Tindakan bersamaan memeriksa ulang status dan mandat di PostgreSQL. Jika koneksi terputus saat menyimpan, periksa antrean sebelum mengirim ulang.

Jalankan `npm run test:migrations`, `npm run test:operations`, `npm run test:supabase` pada basis data lokal, lalu `npm run test:roles`, `npm run test:workspace` dan `npm run test:staff-workflows` secara bergantian saat simulasi siap. Uji terakhir menambah hitungan galeri sintetis. Uji beban, evaluasi kebijakan retensi, bukti hak komersial dan latihan pemulihan perlu dilakukan di lingkungan tujuan.
