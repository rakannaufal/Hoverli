# Pembayaran Pro

Integrasi ini hanya menawarkan **sekali bayar** untuk 1, 6 atau 12 bulan. Perpanjangan manual dengan harga biasa dapat dilakukan pada tujuh hari terakhir. Server mengirim harga katalog dikurangi diskon yang disetujui. Biaya tambahan dan pajak yang ditambahkan Hoverli ke tagihan pelanggan saat ini Rp0. Konfirmasikan nominal, perlakuan pajak, syarat, dukungan dan kebijakan pengembalian sebelum penjualan. Bukti unduhan merupakan ringkasan pesanan, bukan faktur pajak.

[Tarif DOKU](https://www.doku.com/pricing) dibebankan sesuai kanal dan kontrak merchant. Biaya ini memengaruhi pencairan. Jangan menambahkan biaya QRIS kepada pembeli. Periksa [ketentuan MDR dan biaya pemrosesan QRIS](https://docs.doku.com/changelog/october-2026/qris-mdr-and-processing-fee-updates) sesuai tanggal persetujuan merchant. Cocokkan potongan aktual, PPN atas jasa penyedia dan pengembalian dana dengan laporan pencairan. Angka penjualan voucher belum dikurangi biaya tersebut.

## Voucher Pro

1. **Keuangan** membuka Voucher dan mengajukan kode unik 4–24 karakter, persentase 1–90% atau potongan rupiah, durasi 1/6/12 bulan atau semua, kuota 1–100.000 dan periode WIB hingga 366 hari. Gunakan huruf atau angka di awal. Tanda hubung boleh di bagian lain. Harga setiap paket yang dipilih harus tetap minimal Rp10.000. Potongan persentase dibulatkan ke bawah sampai rupiah penuh.
2. **Pemeriksa keuangan** yang berbeda memeriksa usulan, lalu menyetujui atau menolak. Pengusul harus masih memiliki kewenangan saat persetujuan. Kode terjadwal mulai berlaku saat waktunya tiba. Keuangan bisa menjeda dan mengaktifkan kembali. Jika syarat berubah, jeda kode lama dan ajukan kode baru untuk menjaga riwayat.
3. **Pelanggan** memasukkan satu kode pada pembelian sekali bayar ketika Pro tidak aktif, memilih Terapkan dan memeriksa total. Harga dihitung ulang saat pesanan dibuat. Satu akun hanya bisa menggunakan kode sekali untuk seluruh pilihan durasi. Kode tidak berlaku untuk perpanjangan dini atau tagihan otomatis.
4. **Dukungan** mencari kode persis dan melihat syarat serta status tanpa angka penjualan atau identitas staf. **Pemilik dan auditor** dapat membaca laporan. Keuangan dan pemeriksa keuangan juga melihat jumlah tertunda, lunas, total potongan dan penjualan setelah diskon sebelum refund. Auditor memeriksa riwayat tindakan. Editor, pemeriksa rilis dan pengelola akses tidak mendapat menu voucher.

### Perlindungan harga dan kuota

Risiko utama mencakup perubahan nominal dari peramban, pemakaian kuota terakhir secara bersamaan, persetujuan sendiri dan refund di atas nilai bayar. Pemeriksaan kode memerlukan sesi pembeli. Permintaan harga dan pembuatan pesanan bervoucher masing-masing dibatasi 15 per akun per menit. Penawaran ditandatangani server. Kode terpisah per penyedia dan lingkungan. Otorisasi staf serta MFA diperiksa kembali untuk tindakan pengelolaan.

Memeriksa harga belum memesan kuota. Transaksi pesanan mengunci voucher, memeriksa ulang status dan sisa kuota, lalu menyimpan harga final. Pesanan tertunda menahan kuota sampai statusnya jelas. Pembatalan atau kegagalan sebelum lunas melepas kuota. Jeda tidak mengubah pesanan yang telah dibuat. Refund dibatasi nilai yang sudah dibayar setelah diskon dan tidak mengembalikan hak pakai kode.

### Uji dan penerapan

Demo publik menerima `HOVERLI20` tanpa membuat pesanan. Di [ruang uji peran](http://localhost:4333/id/masuk), contoh tersebut dibuat sekali untuk 100 pemakaian selama 90 hari. Kode yang dijeda tidak diaktifkan kembali saat server dimulai. Gunakan akun uji keuangan, pemeriksa keuangan dan gratis secara bergantian untuk mencoba kode buatan sendiri. Kode contoh tidak dibuat di produksi.

Sebelum rilis, siapkan cadangan yang dapat dipulihkan. Uji [migrasi 019](../scripts/migrations/019-vouchers.sql) dan hak peran pada staging melalui prosedur migrasi resmi proyek. Uji pembayaran, notifikasi, pembatalan dan refund di sandbox penyedia. Setelah disetujui, jalankan migrasi yang juga menerapkan hak runtime sebelum memperbarui aplikasi dan pekerja rekonsiliasi. Jika promosi bermasalah, jeda kode, tangani pesanan tertunda dan pertahankan tabel serta harga historis. Jangan hapus transaksi atau memulihkan aplikasi lama yang belum mendukung harga diskon selama pesanan tersebut masih diproses.

## Demo desain tanpa akun

Saat akun dinonaktifkan atau penjualan produksi ditutup, buka [pembayaran](http://localhost:4321/id/pembayaran?months=1) atau [checkout](http://localhost:4321/en/checkout?months=1). Tanpa parameter durasi, demo dimulai pada 1 bulan. Ubah durasi untuk memperbarui nominal dan tautan bahasa. QRIS, Mandiri Virtual Account dan dompet digital hanya contoh antarmuka. Gambar QR tidak berisi instruksi pembayaran, nomor tujuan rekaan, saldo awal demo Rp250.000.

Pilih **Tinjau pembayaran** lalu simulasikan berhasil, gagal atau batal. Hanya hasil berhasil yang menyediakan unduhan teks bertanda DEMO. Muat ulang untuk menghapus hasil. Durasi tetap mengikuti URL. Akun dengan pesanan tertunda atau yang sedang ditinjau tetap mengikuti alur akun.

Risiko utama adalah pengunjung mengira simulasi menagih uang atau menggunakan hasilnya untuk meminta hak Pro. Antarmuka menandai demo dan tagihan Rp0. Referensi acak berawalan `DEMO-` hanya ada di peramban dan berkas unduhan. Simulasi tidak mengumpulkan data rekening, mengirim permintaan penagihan atau menyimpan status akses. Parameter sukses di URL dan berkas unduhan tidak bisa membuktikan pembayaran. Uji dengan `npm run test:payment-ui` pada server lokal. Alur penyedia memakai respons rekaan dan pengujian demo menolak semua permintaan tulis.

## DOKU untuk penerapan baru

Tarif versi 4 untuk pesanan baru adalah Rp19.000 per bulan, Rp102.000 untuk 6 bulan atau Rp192.000 untuk satu tahun. Hanya nilai dari penawaran server yang berlaku. Pesanan lama dan mandat yang telah disetujui tetap memakai nominal versi awal. Jika paket manual lama sudah tidak ada di katalog, tunggu masa aktif berakhir sebelum beralih ke harga baru. Penawaran versi lama yang belum dibayar dan belum menjadi pesanan harus diminta ulang. Tambahkan [migrasi 018](../scripts/migrations/018-pro-prices.sql) sebelum menerbitkan aplikasi yang memakai versi 4.

Checkout DOKU dibatasi ke Mandiri Virtual Account. Pilihan lain di halaman demo hanya untuk simulasi. Tenggat checkout mengikuti waktu yang lebih awal antara 30 menit sejak pesanan dibuka dan tenggat dari respons penyedia yang valid. Setelah tenggat, tautan tidak ditampilkan, termasuk ketika server memakai cache pada menit pertama. Pesanan tetap menunggu status akhir dari DOKU. Jangan membuat pesanan pengganti selama status belum pasti. Halaman status menampilkan WIB. Batas lokal 24 jam hanya untuk simulator. Ketika pembayaran ditutup, pengunjung tetap dapat meninjau harga tanpa mengirim data transaksi.

Gunakan [panduan aktivasi DOKU](aktivasi.md#4-doku-checkout-non-snap). Notifikasi ditangani pada /api/webhooks/doku dan diperiksa melalui [adapter Non-SNAP](../src/server/doku.ts). Laporan keuangan memisahkan doku-test dan doku-live dari lingkungan lama. DOKU dan Xendit tidak boleh aktif bersamaan. Alur pengajuan refund dan persetujuan staf berlaku untuk kedua gateway.

### Jika konfirmasi DOKU terlambat

1. Buka status pesanan yang sama. Server mengizinkan satu permintaan pembukaan checkout per pesanan. URL kembali dan tangkapan layar tidak memberi akses. Selama halaman aktif, pemeriksaan otomatis dibatasi lima kali. Gunakan pemeriksaan manual saat perlu.
2. Jika respons pembukaan sesi hilang, pemeriksaan setelah 30 detik dapat mencatat kasus `unknown-session`. Saat status pesanan dalam pemeriksaan, tombol bayar disembunyikan. Setelah 60 detik sejak permintaan awal, server dapat memeriksa invoice melalui Check Status, termasuk ketika pesanan DOKU masih dalam pemeriksaan. Jangan membuat tagihan pengganti.
3. Bila masa bayar lokal terlewati dan jawaban penyedia belum pasti, pesanan tetap ditahan. Pembayaran terverifikasi yang terjadi tepat waktu tetap bisa dipulihkan. Nominal salah, waktu pembayaran di luar jendela atau konflik referensi tidak menambah akses. Notifikasi yang sama tidak menggandakan masa aktif.
4. Keuangan memeriksa bukti penyedia dan pencairan melalui [alur persetujuan](operasi.md). Pemulihan akses tidak menutup kasus keuangan. Keputusan independen `no-charge` atau `refunded` untuk sesi yang hilang memungkinkan pesanan tanpa konfirmasi ditutup setelah tenggat. Tidak ada dana yang dikirim oleh keputusan itu.

### Pemulihan tanpa tab pelanggan

[Pekerjaan berkala](../deploy/hoverli-reconcile.service) menjalankan `dist/server/reconcile.mjs` dari `npm run build:worker`. Ikuti [panduan aktivasi](otomatisasi.md#2-pemasangan-di-mesin-yang-sudah-disetujui). Pengaturan merchant, origin HTTPS dan lingkungan harus sama dengan layanan tagihan. Proses tidak membuka endpoint publik.

- Hanya pesanan pending yang sudah pernah diminta ke DOKU. Pemeriksaan pertama setelah minimal satu menit. Jeda berikutnya 2, 4, 8, 16, lalu 30 menit. Maksimum sepuluh percobaan. Kegagalan jaringan juga memakai satu percobaan.
- Satu proses mengambil hingga 20 pekerjaan dalam jendela 40 detik, satu per satu. PostgreSQL mencadangkan jadwal sebelum permintaan jaringan tanpa memegang transaksi selama panggilan. Hasil memakai validasi dan pencatatan pembayaran yang sama dengan webhook. Tidak ada POST pembayaran, pembatalan atau pengembalian otomatis.
- Setelah percobaan kesepuluh, siklus berikutnya mengangkat kasus yang belum memiliki catatan keuangan. Tinjau `failed`, `escalated` dan antrean pemeriksaan. Konfirmasi manual atau notifikasi sah tetap dapat diterima saat penjualan ditutup.

### Pencocokan laporan keuangan

Gunakan `npm run --silent statement -- /path/to/statement.json` pada mesin privat. Sediakan hanya `GUIDE_REPORT_DATABASE_URL` dengan login `hoverli_report` melalui TLS. File harus milik pengguna yang menjalankan perintah, mode 0600, di luar Git. Tidak ada pengiriman file ke penyedia. Keluaran hanya berupa agregat. Perintah tidak mengubah status, mengirim dana, atau memberi akses.

Gunakan [contoh pengujian](../tests/statement.test.ts) sebagai format internal untuk menormalisasi laporan resmi dan mutasi bank. Simpan sumber asli serta bukti verifikasinya secara terpisah. Format ini perlu dipetakan ke kolom merchant sebelum digunakan pada laporan sungguhan.

| Kolom | Isi |
|---|---|
| `provider`, `currency` | Tepat satu dari `doku-test` dan `doku-live`, dalam IDR |
| `from`, `to` | Waktu ISO 8601 dengan zona. Awal termasuk, akhir tidak termasuk. Maksimum 31 hari |
| `opening`, `closing` | Saldo awal dan akhir dalam rupiah bulat |
| `events` | Tiap baris berisi referensi unik `ref`, tanggal kejadian `at`, UUID pesanan `order`, ID pembayaran internal `payment`, rupiah positif `amount` dan `kind` |
| `kind` | `payment`, `fee`, `tax`, `chargeback`, `refund`, `refund_failed` atau `payout`. Kedua jenis refund membutuhkan UUID `refund` yang telah disetujui. Pencairan membutuhkan referensi bank `bank` |
| `bank` | Baris mutasi independen berisi `ref`, `at`, dan `amount`. Beberapa baris pencairan dapat memiliki satu referensi bank |

Nilai bersih adalah pembayaran dikurangi biaya, pajak, refund berhasil dan chargeback. Selisih adalah saldo awal ditambah nilai bersih, dikurangi pencairan dan saldo akhir. Cocokkan juga tiap transfer dengan bank. Status keluar 1 berarti input atau konfigurasi ditolak, 2 berarti ada selisih yang harus diperiksa. Status 0 hanya membuktikan kecocokan data yang diberikan. Periksa transaksi lintas periode, referensi berulang antarberkas, mutasi terlambat dan kelengkapan biaya secara independen. Dua petugas tetap diperlukan untuk keputusan sensitif.

## Arsip integrasi Xendit dan batas lingkungan lama

| Lingkungan | Perilaku |
| --- | --- |
| Publik tanpa layanan akun | Galeri dan contoh papan tetap dapat dibuka. Tidak ada pesanan. |
| `GUIDE_SANDBOX=1` dengan origin lokal | Akun, tagihan dan mandat sintetis. Tidak menghubungi Xendit. |
| Staging HTTPS dengan identitas terkonfigurasi dan `XENDIT_MODE=test` | Xendit Test Mode. Gunakan akun, data, callback, origin dan database uji tersendiri. Semua hasil Pro di lingkungan ini untuk pengujian. |
| `XENDIT_MODE=live` | Transaksi sungguhan. Jangan aktifkan tanpa izin pemilik, hasil pengujian resmi, persetujuan kebijakan dan kesiapan operasional. |

Mulai dengan `GUIDE_ORDERS=off`. Migrasikan salinan cadangan dan periksa migrasi 006–013 serta izin efektif sebelum mengaktifkan layanan. Pada staging, isi `XENDIT_BUSINESS_ID`, `XENDIT_SECRET_KEY` khusus Test Mode dan `XENDIT_CALLBACK_TOKEN` di penyimpanan rahasia server. Gunakan kunci khusus laporan dengan izin Transaction Read melalui `XENDIT_REPORT_KEY` hanya di lingkungan pemeriksa. Jangan gunakan variabel `PUBLIC_*` untuk rahasia. Pisahkan kunci, basis data dan origin staging dari produksi. Jangan mengubah mode di basis data yang sudah menerima pesanan.

Daftarkan HTTPS `/api/webhooks/xendit` untuk `payment_session.completed` dan `payment_session.expired`. Konfigurasi reverse proxy harus mempertahankan origin situs dan `x-callback-token`. Jangan catat header, URL checkout, isi webhook atau tautan berbagi. Setelah konfigurasi staging dan izin uji tersedia, gunakan `GUIDE_ORDERS=on` untuk menerima pesanan baru. Jeda penjualan dengan `off` tanpa menghapus kunci agar pemeriksaan pesanan lama, callback dan pembatalan tetap berjalan.

## Verifikasi dan pemulihan

Proses laporan terpisah memakai `GUIDE_SANDBOX=0`, `GUIDE_REPORT_DATABASE_URL` dengan TLS terverifikasi, `XENDIT_MODE`, `XENDIT_BUSINESS_ID` dan `XENDIT_REPORT_KEY`. Jangan masukkan kunci pembayaran, kredensial autentikasi, URL migrasi atau URL aplikasi. Berikan login khusus laporan hanya USAGE skema, SELECT kolom `order_id, payment_id, settlement_id, subscription_id, status` pada cycles serta `id, amount, provider` pada subscriptions. Pastikan login itu tidak bisa melakukan mutasi atau membaca catatan pengguna. Laporan ini belum membuktikan transfer bank atau refund.

1. Jalankan `npm test -- tests/xendit.test.ts`. Untuk UI gunakan `node tests/payment-preview.mjs` terhadap server lokal. Di salinan kerja sementara dengan PostgreSQL sandbox yang sudah dimigrasikan, jalankan `GUIDE_PAYMENT_FIXTURE=1 npm test -- tests/payment-integration.test.ts`. Ketiga uji ini memakai data sintetis dengan jaringan penyedia diganti. Jalankan `npm run test:pro` di sandbox lokal untuk menguji pemilik, duplikasi, tenggang dan konflik. Tes ini tidak membuktikan dana masuk.
2. Di staging resmi, uji setiap periode. Cocokkan nominal, IDR, bahasa, masa pesanan, dan persetujuan versi syarat. Lakukan pembayaran dengan data uji Xendit. Ulangi callback, putuskan koneksi setelah submit, buka dua tab, kirim token salah, batalkan pesanan, lalu coba URL kembali yang mengaku sukses. Hanya sesi PAY yang terkonfirmasi COMPLETED dengan ID pembayaran, merchant, metadata pesanan, periode, nominal dan mata uang yang cocok dapat menambah satu periode.
3. Bila callback hilang, buka kembali pesanan yang sama. Tombol pemeriksaan meminta server membaca ulang sesi melalui `POST /api/billing/refresh`. Tombol pembatalan memakai `POST /api/billing/void` dan menunggu status CANCELED dari Xendit. Kegagalan jaringan tidak membuktikan pembatalan. Jika respons pembuatan sesi hilang, jangan ulangi pembuatan. Setelah 30 detik, pemeriksaan status tanpa ID sesi membuka kasus. Telusuri referensi pesanan di dashboard dan minta pengiriman ulang webhook yang sesuai. Jangan memberi akses dari URL atau tangkapan layar.
4. Dengan variabel server dan kunci laporan yang sudah dimuat, jalankan `node scripts/check-xendit.mjs <UUID-pesanan>`. Pemeriksa hanya membaca. Hasil positif memerlukan persis satu transaksi PAYMENT masuk, SUCCESS dan SETTLED, dengan merchant, ID pembayaran, referensi pesanan, mata uang dan nominal bruto yang sama. Bila pemetaan `product_id` atau `reference_id` berbeda untuk kanal yang dipakai, hasil tetap belum terverifikasi. Periksa laporan resmi sebelum mencatat keputusan staf. Periksa terpisah jumlah bersih, biaya, refund, sengketa dan pencairan bank.
5. Jika perlu kembali ke versi sebelumnya, hentikan pesanan baru, pertahankan penerima callback dan selesaikan rekonsiliasi. Pulihkan salinan ke database terisolasi untuk pengujian. Jangan menimpa bukti pembayaran, permintaan atau jejak staf yang masuk sesudah pencadangan.

### Kasus pembayaran yang tertahan

Jika callback sah tiba setelah kasus `unknown-session` dibuat, pembaruan status lunas menautkan ID pembayaran ke kasus terbuka dengan pesanan dan langganan yang sama. Syaratnya ada ID sesi dan catatan `payment_session.completed`. Migrasi 012 juga memeriksa kasus lama yang memenuhi syarat tersebut. Status lunas dapat tampil bersamaan dengan pemeriksaan terbuka. Penautan saja belum menutup kasus.

1. Finance mencocokkan laporan penyedia, lalu mengajukan `settlement` dengan UUID pesanan dan ID transaksi `txn_…`. Pemeriksa bermandat keuangan memverifikasi bukti terpisah dan memutuskan usulan. `settled_at` mencatat waktu persetujuan staf. Waktu settlement penyedia dan waktu kredit bank harus diperiksa terpisah.
2. Finance mengajukan `review` dengan UUID kasus dan keputusan `reconciled`. Pemeriksa lain menggunakan `approve` atau `decline`. Persetujuan `reconciled` memerlukan pesanan lunas dengan ID pembayaran yang sama dan settlement tercatat. Pencocokan manual tetap memerlukan bukti asli. Hasil pemeriksa Xendit belum terikat otomatis ke usulan.
3. Gunakan `no-charge` atau `refunded` hanya jika ada bukti penyedia atas transaksi bermasalah. Sistem menolak kedua keputusan tersebut bila kasus menunjuk pembayaran yang sudah memberi hak atau ID pembayaran kasus belum diketahui pada pesanan lunas. Jangan mengubah status lunas secara manual.

## Pengembalian dana

**Persetujuan belum mencairkan dana.** Alur ini berhenti pada keputusan internal. Pembatalan pesanan tertunda melalui `billing/void` dan penghentian perpanjangan di simulasi tidak mengajukan refund. Keputusan kasus pembayaran `refunded` di atas juga tidak mengeksekusi refund.

Pelanggan terverifikasi dapat membuka riwayat tanpa Pro aktif. `GET /api/me/refunds` memuat hingga 24 pembayaran lunas dan 50 pengajuan terbaru milik akun pada lingkungan aktif. Untuk mengajukan, gunakan sesi berusia kurang dari 15 menit. `POST /api/me/refunds` menerima UUID `orderId`, UUID `requestKey`, `amount` berupa rupiah bulat positif dan `reason` berupa `duplicate`, `mistake`, `service` atau `other`. Bila respons terputus, periksa riwayat sebelum mengulang permintaan yang sama dengan kunci yang sama.

| Status | Tindakan | Dampak |
| --- | --- | --- |
| `requested` | Pelanggan memilih pesanan lunas dan nominal penuh atau sebagian | Jumlah langsung dicadangkan. Satu pengajuan terbuka per pesanan |
| `proposed` | Finance memeriksa periode, syarat saat pembelian, pembayaran dan bukti. Kirim `refund-propose` dengan UUID kasus serta nominal persis | Usulan berlaku 24 jam. Jumlah tidak dapat diubah saat pemeriksaan |
| `approved` | Pemeriksa keuangan lain mengirim `refund-approve` dengan UUID usulan dan nominal yang sama | Reservasi tetap berlaku. Tidak ada transfer atau perubahan hak Pro |
| `rejected` | Pemeriksa mengirim `refund-reject` dengan UUID usulan dan alasan `policy`, `duplicate` atau `evidence` | Reservasi dilepas. Pelanggan dapat melihat alasan |

Antrean staf `refund-list` memuat hingga 50 pengajuan, mendahulukan kasus terbuka tertua. Jika usulan kedaluwarsa atau mandat pengusul tidak lagi sah, staf melihatnya kembali sebagai `requested`. Finance perlu mengusulkan ulang. Status pelanggan tetap dalam peninjauan. Sidik SHA-256 bukti pemeriksa harus berbeda dari bukti pengusul. Periksa isi dokumen asli secara independen sesuai [protokol staf](operasi.md#protokol-mfa).

Kunci baris pesanan dan pemeriksaan ulang ID pembayaran membatasi total seluruh reservasi sampai nilai yang dibayar. Kasus pembayaran terbuka pada pesanan atau seluruh langganan menahan pengajuan dan keputusan. Jangan meminta rincian rekening, kartu atau OTP melalui tiket. Jalankan `npm run test:refunds` hanya pada server lokal dengan PostgreSQL sandbox yang telah dimigrasikan. Lihat [panduan dashboard](dashboard.md) untuk persiapan dan bukti pengujian.

## Laporan keuangan dan syarat aktivasi

Finance dan pemeriksa keuangan dapat menjalankan `finance-report` atau `finance-export`. Ekspor meminta laporan baru dan mencatat tindakan tersendiri di audit. CSV memisahkan doku-test, doku-live, `local`, `xendit-test` dan `xendit-live` sesuai isi basis data yang sedang digunakan. Nilai nol pada lingkungan lain tidak membuktikan ketiadaan transaksi di basis data terpisah.

- Rentang UTC meliputi 30 hari terakhir berdasarkan waktu pesanan dibuka, termasuk `from` dan sebelum `to`. Status diambil saat laporan dibuat. `pending` mencakup percobaan ulang. `unresolved` menghitung kasus pembayaran terbuka **semua periode**.
- `paid` dan `gross` menghitung pesanan lunas dengan ID pembayaran serta nilai brutonya dalam IDR. `settled` menghitung pesanan lunas dengan ID settlement tercatat. `approved` menjumlahkan rupiah refund yang disetujui atas pesanan dalam rentang tersebut.
- `first_payments` menghitung pesanan lunas pertama per akun dan lingkungan menurut waktu pembukaan pesanan. `renewals` mencakup setiap pesanan lunas berikutnya, termasuk pembelian ulang setelah jeda atau pergantian paket. Penentuan urutan melihat seluruh riwayat, termasuk sebelum awal rentang. Kedua hitungan dijumlahkan menghasilkan `paid`.
- `active_customers` menghitung akun Pro aktif satu kali per lingkungan saat laporan dibuat, termasuk pelanggan yang memesan sebelum rentang 30 hari. `active_manual` dan `active_automatic` membagi jumlah itu menurut jenis paket. Paket otomatis hanya ada di simulasi. Penghitungan mengikuti jam simulasi, termasuk tenggang tujuh hari untuk paket otomatis yang belum dibatalkan. Pembatalan terjadwal mempertahankan hak sampai akhir masa lunas. Akses baca setelah kedaluwarsa tidak dihitung.
- Hitungan pelanggan dan pesanan tidak mengukur pendapatan bulanan. Pembayaran enam atau dua belas bulan masuk bruto sebesar nilai transaksi.
- Dana yang sudah dikembalikan, biaya, pajak, sengketa, pencairan bank dan nilai bersih belum tersedia. Sel CSV kosong berarti data belum tersedia. Jangan menghitung pendapatan bersih dengan mengurangi bruto memakai nominal persetujuan.

Sebelum transaksi nyata, sahkan kebijakan refund, ketentuan pajak dan dampak terhadap hak pelanggan per periode. Buktikan pengembalian ke metode asal, pencegahan transaksi ganda setelah timeout, verifikasi hasil penyedia, penanganan sengketa dan pencocokan dua arah dengan mutasi bank. Alur otomatis tersebut belum tersedia. Lindungi periode berikut yang sudah dibayar, ekspor data dan privasi saat merancang penyesuaian hak. Penuhi juga [syarat rilis](operasi.md#bukti-dan-persetujuan) dan dapatkan izin pemilik sebelum mengaktifkan penjualan.

## Ancaman dan batas mandat

Harga, identitas, masa layanan dan hak akses ditentukan server. Tanda tangan penawaran mengikat akun, paket, versi, mode dan urutan periode. Kunci unik dan transaksi per pemilik membatasi pesanan dan hak ganda. Koneksi keluar hanya menuju API Xendit dengan timeout, ukuran respons terbatas dan tanpa pengalihan. Tujuan checkout hanya host resmi sesuai mode. Tautan berbagi dihasilkan ulang dengan HMAC per pemilik dan ID tautan, dengan verifikasi hash, masa berlaku dan pencabutan. Tabel permintaan menyimpan sidik isi dan ID hasil, tanpa token mentah atau catatan proyek. Rotasi rahasia internal membutuhkan pencabutan dan penerbitan ulang untuk pemulihan tautan yang responsnya hilang.

Mandat berulang tidak dibuat di Xendit. Tidak ada sakelar untuk mengaktifkannya. Sebelum menambahkan debit, buktikan dukungan merchant untuk tiap interval, persetujuan terpisah, kecocokan pelanggan dan ID mandat, pembaruan metode, pemberitahuan, penghentian terverifikasi, penolakan debit, percobaan ulang, pembatalan berdekatan dengan jatuh tempo dan rekonsiliasi tanpa mengurangi masa yang telah dibayar. Pertahankan larangan di API dan database sampai seluruh alur teruji.

Rujukan Xendit untuk [membuat sesi](https://docs.xendit.co/apidocs/create-session), [membaca status](https://docs.xendit.co/apidocs/get-session), [membatalkan sesi](https://docs.xendit.co/apidocs/cancel-session), [webhook](https://docs.xendit.co/apidocs/webhook-notification-sent-defined-webhook-url-updates-payment-session), [verifikasi pengirim](https://docs.xendit.co/docs/handling-webhooks) dan [laporan transaksi](https://docs.xendit.co/apidocs/list-transactions).
