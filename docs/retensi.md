# Retensi dan penghapusan data proyek

[Skrip retensi](../scripts/retention.mjs) memproses satu kelompok per eksekusi. Tanpa argumen, skrip menjalankan transaksi baca saja. Opsi `--apply` menghapus data yang memenuhi syarat. Penjadwal dan pengiriman pemberitahuan belum diaktifkan oleh skrip.

## Waktu dan cakupan

| Data | Kapan diproses |
| --- | --- |
| Penghapusan yang diminta pemilik | Setelah batas 24 jam pada `privacy_requests.due_at`. Papan, item, dan salinan berbagi ikut terhapus. Permintaan tetap dapat diproses saat Pro aktif. Langganan dan bukti pembayaran tetap utuh. |
| Papan tanpa permintaan | 60 hari setelah akhir akses Pro terakhir, termasuk tenggang yang berlaku. Masa baca biasa 30 hari, lalu 30 hari tambahan sebelum penghapusan. Akses ekspor melalui Data proyek tetap ada selama papan tersimpan. |
| Salinan presentasi | Ketika dicabut atau kedaluwarsa. Penghapusan di server tidak menarik kembali salinan yang sudah diunduh penerima. |
| Jejak permintaan papan | 30 hari setelah dibuat. Kunci lama tidak boleh dipakai ulang. |
| Tantangan login dan OAuth | 10 menit setelah dibuat. Kode masuk tetap hanya berlaku 5 menit. |
| Sesi dan bukti verifikasi Better Auth | Saat mencapai `expiresAt`. |
| Penghitung laju | Saat mencapai `reset_at`. |
| Tiket dukungan | 30 hari sesudah ditutup. Tiket terbuka tetap tersedia untuk ditangani. |

Penghapusan berdasarkan umur ditunda selama ada permintaan penghapusan pribadi yang belum jatuh tempo, tagihan menunggu, percobaan ulang, atau pemeriksaan pembayaran terbuka. Akun tanpa riwayat lunas tidak dipilih berdasarkan umur. Hitungan mengikuti waktu PostgreSQL dalam UTC. Penyesuaian jam simulasi hanya berlaku pada tanggal akses. Rekonsiliasi pesanan yang terhenti secara berkala agar penundaan tidak menjadi permanen.

Skrip tidak menghapus identitas, persetujuan, langganan, siklus, bukti pembayaran, sengketa, catatan permintaan privasi atau audit. Jangan menghapus baris pengguna secara langsung karena relasi lama dapat ikut menghapus bukti finansial. Tetapkan dasar hukum, jangka simpan dan prosedur pemisahan identitas untuk data tersebut sebelum menerima pelanggan.

## Operasi

1. Uji [seluruh migrasi](../scripts/migrations/) termasuk 008 untuk retensi dan 015 untuk skema saat ini pada database terisolasi. Periksa [kebijakan publik](../src/lib/articles.ts), pemberitahuan pemilik, salinan cadangan terenkripsi dan prosedur pemulihan. Jangan mengaktifkan penghapusan berkala sebelum pemberitahuan serta kebijakan disetujui.
2. Gunakan peran retensi terpisah dan URL PostgreSQL khusus di `GUIDE_RETENTION_DATABASE_URL`. Simpan `GUIDE_RETENTION_AUDIT_KEY` berupa kunci acak 32 byte dalam base64url tanpa padding. Gunakan penyimpanan rahasia. Jangan memasukkan kunci dalam argumen perintah. Di luar loopback, sertifikat TLS server harus lolos verifikasi. Saat sandbox lokal aktif, skrip hanya memakai soket lokal dan kunci sandbox.
3. Jalankan `node scripts/retention.mjs`. Periksa jumlah pemilik `requested` dan `expired`, jumlah `boards`, pemilik yang sedang sibuk `busy` dan hitungan per tabel `cleanup`. Angka ini mewakili satu kelompok, maksimal 100 pemilik serta 100 baris per tabel pembersihan. Penghapusan turunan oleh PostgreSQL dapat mencakup baris tambahan. Saat pratinjau, tautan yang juga akan terhapus bersama papannya dapat terhitung lagi di `cleanup`.
4. Setelah persetujuan untuk lingkungan tujuan, jalankan `node scripts/retention.mjs --apply`. Setiap pemilik diproses dengan kunci transaksi yang sama seperti API akun. Kandidat diperiksa ulang sesudah kunci diperoleh. Pemilik sibuk dilewati. Kesalahan membatalkan transaksi. Periksa status keluar, jejak audit dan pratinjau ulang sebelum memproses kelompok berikutnya.
5. Usulan jadwal awal tiap 5 menit. Gunakan satu pelaksana pada satu waktu. Pantau keterlambatan permintaan, kegagalan, nilai `busy` berulang dan kelompok yang terus mencapai batas. Ukur kapasitas aktual sebelum memperbesar frekuensi atau ukuran kelompok.

Untuk uji lokal, jalankan `GUIDE_SANDBOX=1 node tests/retention.mjs` pada salinan terisolasi yang memiliki PostgreSQL sandbox. Pengujian membuat skema sementara dan membatalkan transaksi. Uji mencakup sesaat sebelum, tepat pada, dan sesudah batas, transaksi pemilik lain, sengketa, pesanan belum lunas, penghapusan pribadi, pengulangan, dan jejak audit tanpa ID pemilik mentah.

## Izin dan pemulihan

Peran retensi hanya memerlukan akses skema, pembacaan kolom ID dan waktu atau status yang diperiksa skrip, penghapusan pada tabel dalam cakupan, pembaruan `privacy_requests.completed_at` dan penambahan `operations_audit(action,subject,reference)`. Tidak perlu membaca isi tiket, catatan proyek, hash token berbagi, email atau kredensial. Larang peran pemilik tabel dan seluruh perubahan finansial. Hak DELETE langsung tetap sensitif. Batasi koneksi hingga proses terjadwal dan audit penggunaannya.

Audit papan menyimpan HMAC-SHA256 dari teks `retention:` diikuti ID pemilik serta jumlah papan yang dihapus. Ini pengenal samaran yang tetap harus dilindungi. Catatan pembersihan lain hanya memuat jumlah per tabel. Lindungi riwayat kunci dan salinan audit terpisah dari database aplikasi.

Cadangan memiliki kebijakan sendiri. Sebelum rilis, tetapkan periode rotasi, lokasi, enkripsi, pihak yang boleh memulihkan, dan bukti pemusnahan. Setelah restore, isolasi database, cocokkan penghapusan sesudah waktu cadangan menggunakan audit terpisah dan versi kunci yang berlaku, lalu terapkan kembali permintaan sah sebelum membuka akses. Jangan menghapus konten baru yang dibuat sesudah permintaan sebelumnya. Jalankan pratinjau, cocokkan jumlah, uji bahwa tautan lama tidak hidup kembali dan pastikan bukti pembayaran tetap ada. Skrip tidak memulihkan audit eksternal atau menjamin kepatuhan cadangan tanpa prosedur tersebut.
