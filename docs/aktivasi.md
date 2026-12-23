# Aktivasi Hoverli untuk peluncuran hemat

18 Desember 2026 · Target pertama berupa beta terbatas. Buka galeri lebih dahulu, akun setelah login dan pemulihan teruji, Pro setelah rekonsiliasi dan persetujuan pemilik.

Baca [panduan otomatisasi](otomatisasi.md) dan [syarat persetujuan rilis](operasi.md) sebelum memasang layanan.

## Layanan dan pengeluaran

| Komponen | Pilihan awal | Batas dan keputusan |
|---|---|---|
| Domain dan hosting | Satu domain, dua subdomain, satu VPS Linux. Titik awal uji 2 vCPU, 4 GiB RAM, SSD 40 GiB, transfer termasuk paket | Dua biaya tetap yang diprioritaskan. Ukur beban VPS dan kuota bandwidth sebelum membuka akses massal. Satu mesin menjadi titik kegagalan tunggal |
| DNS | [Cloudflare Free](https://www.cloudflare.com/plans/free/), DNS only untuk situs dan demo | Tidak meneruskan MP4 atau ZIP melalui CDN standar. WAF HTTP Cloudflare tidak aktif pada jalur ini. Pilih hosting dengan mitigasi DDoS dan firewall |
| TLS dan proksi | [Let's Encrypt](https://letsencrypt.org/), Certbot, Nginx Open Source, systemd | Satu sertifikat SAN untuk dua nama, uji pembaruan dan muat ulang. Akses admin melalui kunci SSH dan MFA |
| Database | [Supabase Free](https://supabase.com/pricing), PostgreSQL melalui server | Halaman harga mencantumkan 500 MB database, 5 GB egress, hingga 2 proyek aktif, jeda setelah 1 minggu tidak aktif. Periksa kuota organisasi, disk WAL dan koneksi aktual. Hindari permintaan palsu untuk mencegah jeda |
| Media | Disk VPS dengan salinan rilis di luar VPS | Seluruh klip, font, ZIP dan poster tetap di hosting. Tidak memakai kuota Storage Supabase. Batasi ke artefak yang diizinkan |
| Autentikasi | Better Auth, Google OAuth web, [Resend Free](https://resend.com/pricing) | Resend menampilkan 100 email per hari dan 3.000 per bulan. Pantau sejak 70% kuota, uji saat kuota habis. Batasi akses beta bila pengiriman tidak terjamin |
| Bantuan | Kotak surat yang telah dimiliki atau termasuk paket hosting. [Cloudflare Email Routing](https://developers.cloudflare.com/email-routing/) bila sesuai kebutuhan | Penerusan masuk perlu dilengkapi cara membalas dari alamat usaha. Jangan meneruskan data sensitif ke akun bersama tanpa kontrol akses |
| Pembayaran | [DOKU Checkout](https://www.doku.com/pricing) | Halaman umum mencantumkan tanpa biaya setup dan bulanan. Transaksi sukses dikenakan biaya sesuai kanal, pajak dan perjanjian merchant. Tidak ada transaksi asli selama pengujian lokal |
| Cadangan | PostgreSQL client dan age di mesin cadangan tepercaya yang sudah tersedia | Gunakan penyimpanan terpisah dan uji pemulihan berkala. [Supabase menyarankan ekspor pada Free](https://supabase.com/docs/guides/platform/backups). Jangan mengasumsikan PITR tersedia |
| Pemantauan | Uptime Kuma pada mesin kedua yang sudah ada atau pemantau eksternal dengan kuota gratis, journald dan alarm penyedia | Uji notifikasi sampai diterima petugas. Gangguan VPS tidak terdeteksi jika pemantau hanya berjalan pada VPS yang sama |
| CI | [GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) dengan runner standar | Verifikasi berjalan manual, saat pull request dan push main. Cek visibilitas repo dan batas menit. Gunakan anggaran yang menghentikan penggunaan tambahan jika tersedia. Jalankan lokal bila kuota terbatas |

Batas di atas berdasarkan halaman resmi saat penyusunan. Verifikasi kontrak akun sebelum aktivasi. Belum ada bukti biaya aktual. Pengeluaran tambahan perlu keputusan pemilik jika kebutuhan backup, pengiriman, keamanan atau ketersediaan melampaui layanan gratis.

## Urutan konfigurasi

### 1. Hosting, TLS dan isolasi

- Siapkan `www.example.com` dan `demo.example.com` sebagai ilustrasi dua host. Buat A dan AAAA hanya jika IPv6 berfungsi. Buat pasangan terpisah untuk staging, lindungi akses penguji sambil menyediakan callback penyedia. Jangan memakai data atau kunci produksi di staging.
- Patch Linux, batasi akses masuk ke 80 dan 443, SSH dari jaringan pengelola. Tutup akses publik ke Node, port database dan soket staf. Gunakan SSH berbasis kunci, larang root jarak jauh dan kata sandi setelah akses cadangan diuji. Aktifkan sinkronisasi waktu.
- Bangun dengan Node 24, `npm ci --ignore-scripts` dan `npm run build`. Tetapkan kedua URL sebelum build. Pertahankan struktur paket privat sesuai [server](server.md), tanpa file kredensial. Pasang rilis sebagai direktori baca saja di `/srv/hoverli/current`. Buat dua akun OS tanpa shell, `hoverli-serve` dan `hoverli-frames`. Batasi proses demo ke skrip demo, dependensi dan `.preview/`. Pisahkan akses ke bukti serta rahasia. Pastikan Node tersedia di `/usr/bin/node`.
- [Unit systemd](../deploy/hoverli@.service) menjalankan `hoverli@serve.service` dan `hoverli@frames.service`. Berkas `/etc/hoverli/serve.env` dan `/etc/hoverli/frames.env` dimuat oleh systemd, pemilik root, mode 0600. Simpan hanya di host privat, lindungi disk dan pisahkan salinan pemulihan. Demo hanya menerima `PUBLIC_SITE_URL` dan `PUBLIC_PREVIEW_URL`. Keduanya HTTPS tanpa path dan identik dengan build. Server utama menggunakan `HOST=127.0.0.1`, `PORT=8080`, `GUIDE_TRUSTED_PROXY_IP=127.0.0.1`. Demo mendengarkan loopback 8082.
- Dapatkan sertifikat Let's Encrypt bernama `hoverli` untuk kedua host sebelum mengaktifkan blok TLS. Gunakan challenge DNS atau server HTTP awal. [Templat Nginx VPS](../deploy/vps.nginx.conf) memerlukan modul `http_auth_request` dan dukungan `ssl_reject_handshake`. Isi hanya variabel host memakai perintah di bawah pada mesin target. Periksa konflik default server, jalankan `nginx -t` sebelum memuat konfigurasi dan `certbot renew --dry-run` setelah pemasangan. Jangan memakai templat ini di belakang CDN tanpa mengubah batas kepercayaan IP.

```sh
export SITE_HOST=www.example.com DEMO_HOST=demo.example.com
envsubst '$SITE_HOST $DEMO_HOST' < deploy/vps.nginx.conf > hoverli.conf
```

Uji `/healthz`, `/readyz`, iframe, klip 206, akses dua bahasa, 404, callback dan cookie. Proksi membatasi laju login serta API. Demo hanya menerima GET dan HEAD tanpa cookie. Uji penolakan permintaan langsung ke port internal. Pantau 429 terpisah dari 5xx. Jangan menyimpan IP mentah, query, isi webhook atau token dalam log.

### 2. Supabase PostgreSQL

1. Gunakan proyek baru khusus Hoverli per lingkungan. Nonaktifkan Data API dan aktifkan [Enforce SSL](https://supabase.com/docs/guides/platform/ssl-enforcement) di Database Settings sebelum menyiapkan kredensial. Perubahan SSL memutus semua koneksi pooler sementara. Jadwalkan bila sudah ada klien. Batasi jaringan bila IP server sudah tetap. Jangan memasukkan kunci `service_role`, anon, token CLI atau password administrator ke web. Semua operasi memakai koneksi server. Sesi pelanggan tetap dikelola Better Auth.
2. Periksa [bootstrap SQL](../deploy/supabase-bootstrap.sql) lalu terapkan sekali sebagai administrator pada proyek kosong yang disetujui. Skrip membuat enam role tanpa password dan menolak tabel pengguna yang sudah ada. Atur password acak yang berbeda melalui perintah interaktif psql `\password` per login, simpan di pengelola rahasia. Gunakan pemilik migrasi hanya untuk migrasi dan backup terisolasi.
3. Gunakan [direct connection atau Supavisor session mode](https://supabase.com/docs/guides/database/connecting-to-postgres) pada port 5432 sesuai dashboard proyek. Direct umumnya membutuhkan IPv6. Mode session memakai nama login `role.projectref`. Hindari mode transaksi 6543. Gunakan percent-encoding untuk sandi dan `sslmode=verify-full`. Pasang CA proyek tepercaya melalui `NODE_EXTRA_CA_CERTS` saat Node diluncurkan bila diperlukan. Verifikasi kedua sisi pooler. Setelah klien memeriksa sertifikat, jalankan `SELECT ssl, version FROM pg_catalog.pg_stat_ssl WHERE pid=pg_backend_pid()` pada koneksi yang sedang diuji. Server PostgreSQL harus melaporkan `ssl=true`. Hentikan bila hasil kosong atau salah. Ulangi untuk setiap peran, tanpa mencatat URI maupun sandi.
4. Tetapkan `GUIDE_SUPABASE_PROJECT` sesuai ID proyek yang disetujui di dashboard untuk proses migrasi, pendaftaran bukti dan server web. Bedakan nilai pengujian dan produksi. Simpan nilai ini terpisah dari URL agar salah salin koneksi terdeteksi. Untuk PostgreSQL mandiri, biarkan variabel ini kosong. Bentuk URL langsung ialah `postgresql://hoverli_app:<password>@db.<projectref>.supabase.co:5432/postgres?sslmode=verify-full`. Ganti pengguna sesuai proses. Gunakan host dan proyek sama untuk koneksi aplikasi dan publik. Gunakan `hoverli_owner` sebagai `DATABASE_MIGRATION_URL`, dengan `GUIDE_APP_ROLE=hoverli_app`, `GUIDE_PUBLIC_ROLE=hoverli_public`, `GUIDE_RETENTION_ROLE=hoverli_retention`. Kredensial migrasi harus keluar dari proses web.
5. Jalankan `npm run db:migrate:production` hanya setelah izin, backup dan pemulihan terbukti pada lingkungan tujuan. Ini mengubah skema termasuk Better Auth lalu migrasi 001–019. Sebelum commit, nama dan SHA-256 seluruh migrasi harus sesuai berkas lokal. Pemeriksaan itu diulang saat mencatat bukti rilis. [Proteksi](../scripts/supabase.mjs) mengaktifkan RLS, membatasi grant tabel/fungsi dan memeriksa peran API. RLS di sini membatasi peran database. Pemeriksaan pemilik per pelanggan tetap dilakukan server. Uji akses silang dan login asli dengan role efektif di Supabase sebelum rilis.

| Proses | Identitas |
|---|---|
| Situs, kuota dan tiket | `GUIDE_PUBLIC_DATABASE_URL` memakai `hoverli_public` |
| Akun, papan dan pembayaran | `DATABASE_URL` memakai `hoverli_app` |
| Penjadwal privat | `GUIDE_RETENTION_DATABASE_URL` memakai `hoverli_retention` |
| Broker MFA eksternal | `hoverli_mfa` hanya untuk menulis bukti pada transaksi staf |
| Rekonsiliasi baca | `hoverli_report` dengan hak kolom terbatas. Pemeriksa otomatis lama khusus Xendit |
| Petugas | Login PostgreSQL individual, hak menjalankan operasi dan mandat terbatas sesuai [operasi](operasi.md) |

### 3. Google dan email

Daftarkan OAuth Client ID jenis Web Application di [Google Cloud](https://console.cloud.google.com/). Callback harus persis `https://www.example.com/api/auth/callback/google` dengan host yang dipilih. Verifikasi domain, layar persetujuan dan akun uji. Siapkan `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BETTER_AUTH_SECRET`, `GUIDE_TERMS_VERSION`, `GUIDE_AUTH=production`, `RESEND_API_KEY` dan `GUIDE_EMAIL_FROM`. Gunakan kunci pengiriman Resend terbatas, SPF, DKIM dan DMARC. Kunci kuota dan sesi berbeda, masing-masing minimal 32 byte acak base64url tanpa padding.

Periksa [alur akun](auth.md). Google menggunakan state sekali pakai, PKCE, nonce, token bertanda tangan dan email terverifikasi. Login tidak mendaftarkan orang secara diam-diam. Uji pula penolakan persetujuan, email bentrok, keluar semua perangkat, OTP gagal dan kuota habis.

### 4. DOKU Checkout Non-SNAP

- Mulai dengan `GUIDE_RELEASE=manual-test`, `GUIDE_SANDBOX=0`, `DOKU_MODE=test`, `DOKU_CLIENT_ID`, `DOKU_SECRET_KEY`, `DOKU_CANCELLATION=off` dan `GUIDE_ORDERS=off`. Kredensial Xendit dikosongkan. Kredensial test dan live tidak dapat dibedakan dari bentuk string saja. Verifikasi akun bisnis dan lingkungan di dashboard.
- Gunakan [backend Checkout](https://developers.doku.com/accept-payments/doku-checkout/integration-guide/backend-integration) dan daftarkan URL notifikasi HTTPS `https://www.example.com/api/webhooks/doku` tanpa query. DOKU harus mengirim notifikasi Non-SNAP dan [tanda tangan respons](https://developers.doku.com/get-started-with-doku-api/signature-component/non-snap/signature-componen-from-response-header). Jangan mengubah byte permintaan. Pastikan IP asli, waktu, header dan payload lolos proxy.
- Di [Virtual Account Sandbox](https://sandbox.doku.com/bo/settings/payment-virtual-account), pilih entri **Bank Mandiri · Non-SNAP**, lalu **Configure**. Isi **Payment Notification URL** dengan host staging yang dikelola Hoverli. Simpan, muat ulang dan pastikan nilai tersimpan. Biarkan **Prefix Merchant** dan **Inquiry URL** sesuai konfigurasi merchant. Jika tombol simpan nonaktif meski URL valid, konfirmasikan prasyarat kanal dengan DOKU. Jangan mengarahkan Inquiry URL ke penerima pembayaran.
- Lakukan [konfigurasi per kanal](https://developers.doku.com/get-started-with-doku-api/notification/setup-notification-url). [Override](https://developers.doku.com/get-started-with-doku-api/notification/override-notification-url) memerlukan URL dasar dengan path identik. Respons API yang mengulang parameter tersebut belum membuktikan pengiriman. Gunakan domain yang tetap dikuasai selama pengiriman ulang. Bedakan URL kembali pelanggan dari endpoint server.
- Uji satu invoice per kanal. Cocokkan [riwayat pengiriman](https://sandbox.doku.com/bo/developer/http-notification), kode respons 2xx, invoice, nominal IDR, waktu, satu catatan pembayaran dan satu periode Pro. Pertahankan `Content-Type: application/json`, `Client-Id`, `Request-Id`, `Request-Timestamp`, `Signature` serta byte JSON asli di proksi. Ulangi notifikasi yang sama bila tersedia. Jangan menyimpan rahasia atau payload di laporan. [Contoh Non-SNAP](https://developers.doku.com/get-started-with-doku-api/notification/http-notification-sample-non-snap) untuk VA Mandiri tidak mencantumkan mata uang. Nilai selain IDR tetap ditolak jika disertakan.
- Pengguna memilih 1, 6 atau 12 bulan. Harga IDR ditentukan server. Nomor invoice `HV` + UUID pesanan dalam basis 36 dikirim ke DOKU. Tautan checkout sandbox yang terverifikasi memakai `staging.doku.com`. Mode produksi hanya menerima `pay.doku.com`. Token checkout disimpan sementara pada pesanan dan dihapus saat status terminal diterima. Jangan merekam URL pembayaran.
- Webhook bertanda tangan yang cocok dapat mengaktifkan Pro. URL kembali tidak memberikan hak. Saat webhook hilang, gunakan pemeriksaan ulang pesanan dan [Check Status](https://developers.doku.com/get-started-with-doku-api/check-status-api/non-snap). Selama menit pertama setelah permintaan awal, link tersimpan digunakan. Untuk hasil tertunda, ulangi pemeriksaan setidaknya 60 detik setelah pembayaran. `FAILED` satu kanal tetap bisa dicoba kembali saat checkout terbuka. Jangan membuat ulang tagihan yang responsnya hilang.
- Checkout hanya meminta `VIRTUAL_ACCOUNT_BANK_MANDIRI`. Daftar metode pada respons harus memuat tepat kanal tersebut. Respons dengan daftar kosong atau metode tambahan tidak boleh membuka tautan pembayaran. Jika ada pesanan kanal lain dari versi lama, rekonsiliasikan semuanya sebelum memakai pembatasan ini.
- Status nonfinal dapat tiba tanpa tanggal pembayaran. Untuk `SUCCESS`, periksa `channel.id` Mandiri, tanggal transaksi, dan `original_request_id` pada Check Status serta notifikasi resmi. Bila salah satunya hilang, akses tetap tertutup. Verifikasi notifikasi resmi di Sandbox sebelum membuka penjualan.
- Aktifkan [pembatalan](https://developers.doku.com/accept-payments/doku-checkout/order-and-notification-handling/cancel-order-api) hanya jika diizinkan merchant dan kanal yang dilayani sudah diuji. Tombol disembunyikan secara bawaan. Pembatalan menunggu konfirmasi status penyedia.
- `REFUNDED` terverifikasi membuka pemeriksaan keuangan. Persetujuan refund internal belum mengirim uang. Cocokkan laporan DOKU dan mutasi bank. Untuk usulan settlement masukkan referensi laporan unik yang sudah diverifikasi dengan awalan internal `txn_` sesuai format aplikasi. Simpan bukti asli terpisah. Uji refund penuh, parsial, biaya, sengketa dan perubahan hak sebelum live. Perpanjangan masih manual.
- Kode lama Xendit dipertahankan untuk kompatibilitas. Jangan mengganti gateway dalam database berisi pesanan aktif. Kanal dan hak dipisah. Jika ada transaksi lama, pertahankan lingkungan serta callback lama sampai rekonsiliasi dan migrasi pelanggan disetujui.

### 5. Rilis dan pemulihan

Jangan membuka penjualan dengan mengubah sakelar saja. Ikuti [protokol persetujuan](operasi.md#bukti-dan-persetujuan), termasuk `GUIDE_SUPPORT=on`, `GUIDE_RELEASE_EVIDENCE` dan persetujuan editor serta reviewer berbeda. Untuk DOKU, tambahkan `dokuMerchant` yang cocok dengan Client ID dan `proof.doku` berupa SHA-256 bukti verifikasi merchant. Gunakan `manual-live` dan `DOKU_MODE=live` hanya dengan izin pemilik. Jeda pesanan menggunakan `GUIDE_ORDERS=off` sambil tetap menerima callback autentik.

[Backup](../deploy/backup.sh) ditujukan untuk mesin terpisah dengan `pg_dump`, `psql`, `age` dan file service libpq berisi koneksi khusus, sertifikat CA serta passfile mode 0600. Siapkan `PGSERVICE`, `PGSERVICEFILE`, `PGPASSFILE`, `PGSSLROOTCERT`, `AGE_RECIPIENT` dan `BACKUP_DIR`. Simpan private key dekripsi secara terpisah. Backup mencakup skema public. Arsipkan konfigurasi peran, bukti dan artefak secara terpisah. Latih restore tanpa menimpa data operasi. Backup harian dapat kehilangan hampir 24 jam data. Tentukan frekuensi sesuai kebutuhan dan kuota egress. Tunda transaksi nyata jika kebutuhan pemulihan belum terpenuhi.

[Timer retensi](../deploy/hoverli-retention.timer) dan [unit pekerjaan](../deploy/hoverli-retention.service) menggunakan akun OS terpisah dan mode baca. Opsi penghapusan memerlukan persetujuan sesuai [retensi](retensi.md). Pantau kegagalan dan backlog. Broker MFA produksi dan pengiriman pemberitahuan perlu dihubungkan di lingkungan tujuan.

#### Latihan pemulihan PostgreSQL standar

Gunakan hanya arsip tepercaya dengan hash yang diperiksa sebelum dan sesudah uji. Sediakan klaster sementara tanpa TCP, socket privat, pengguna lokal `postgres` dan database kosong. Jangan gunakan URL database aktif sebagai sasaran. Siapkan peran yang dirujuk arsip, termasuk peran platform tanpa login, lalu [bootstrap](../deploy/supabase-bootstrap.sql) untuk enam peran aplikasi. Kredensial sumber tidak diperlukan di target.

PostgreSQL standar dapat menolak pengaturan kolom `pg_attver` milik Supabase. Bila galat itu muncul, pertahankan berkas terenkripsi asli. Pada klaster percobaan baru, pisahkan keluaran `pg_restore --schema=public --file=-` menjadi tiga bagian berikut. Jalankan setiap bagian dengan `psql -Xq --single-transaction -v ON_ERROR_STOP=1 -f -` pada socket percobaan. Hentikan dan buang klaster percobaan bila satu bagian gagal.

1. Pada `--section=pre-data`, sisihkan hanya baris penuh yang cocok dengan ekspresi reguler berikut. Hitung baris yang disisihkan. Tinjau setiap perbedaan lain secara manual.

   ```regex
   ^ALTER TABLE ONLY public\.[a-zA-Z0-9_"]+ ALTER COLUMN [a-zA-Z0-9_"]+ SET \(pg_attver=[0-9]+\);$
   ```

2. Pada `--section=data`, gunakan `--table=guide_migrations --table=price_catalog` untuk latihan terbatas tanpa data pelanggan. Jangan menyaring isi baris atau mencetaknya di log.
3. Jalankan `--section=post-data` utuh. Cocokkan hash seluruh migrasi dengan kode, periksa harga, jumlah tabel, RLS, pencabutan akses API dan hak peran melalui [pemeriksaan Supabase](../scripts/supabase.mjs). Pastikan tabel pengguna kosong pada latihan terbatas.

Latihan terbatas tidak membuktikan pemulihan pelanggan atau transaksi. Uji pemulihan penuh pada target terisolasi yang kompatibel dengan sumber, dengan perlindungan data setara produksi, sebelum mengaktifkan akun publik atau pembayaran.

### 6. Opsi kapasitas lanjutan

`npm run infra:render` hanya menghasilkan JSON lokal untuk evaluasi AWS. AWS tidak diperlukan pada tahap VPS. Gunakan [generator](../deploy/aws.mjs) dan [proksi khusus ALB](../deploy/hoverli.nginx.conf) hanya setelah biaya disetujui. Templat regional memerlukan VPC, dua subnet publik dan privat lintas zona, konektivitas keluar, prefix list CloudFront, AMI siap pakai, profil IAM terbatas dan sertifikat origin. Templat edge memerlukan us-east-1, sertifikat viewer, DNS origin dan dua alias. Gunakan nilai OriginToken sama antarstack, acak dan dirahasiakan. Batasi akses baca ke konfigurasi AWS yang memuat rahasia. Siapkan pemuatan konfigurasi privat saat boot dan verifikasi kesehatan sebelum mengalihkan DNS. Lakukan validasi AWS, uji biaya, cache dan failover di staging sebelum penggunaan.
