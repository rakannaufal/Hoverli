# Hoverli · Layanan yang perlu disiapkan untuk produksi

18 Desember 2026 · Panduan pengadaan dan penerimaan teknis · **Publikasi massal dan transaksi nyata masih ditahan**

**Rancangan tahap awal** memakai satu VPS, domain, Cloudflare DNS Free, Supabase PostgreSQL Free, Google, Resend Free dan DOKU. Baca [panduan aktivasi dan batas biaya](aktivasi.md) lebih dahulu. Bagian AWS di bawah hanya menjadi opsi peningkatan kapasitas setelah ada pengukuran dan persetujuan anggaran.

Angka ukuran berasal dari build lokal. Ukuran server, jadwal kerja dan target pemulihan merupakan usulan untuk diuji. Konfigurasi akun penyedia, kontrak, kepemilikan domain, biaya aktual dan kapasitas produksi belum diverifikasi.

## 1. Daftar layanan untuk skenario kapasitas lanjutan

Satu akun organisasi dapat mencakup beberapa produk. Pisahkan akses produksi dari pengujian. Gunakan email milik usaha, autentikasi multifaktor (MFA), penanggung jawab utama dan cadangan, prosedur pemulihan serta peringatan tagihan. Hindari akun bersama dan kunci permanen untuk deployment.

| Kapan | Akun atau layanan yang dipilih | Yang harus tersedia | Bukti siap |
|---|---|---|---|
| Pertama | Registrar domain yang sudah dipakai atau [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/) | Satu domain yang dikuasai usaha, perpanjangan otomatis, kontak pemulihan independen, kunci transfer | Bisa mengubah DNS dan menerima pemberitahuan masa berlaku |
| Galeri | [Cloudflare DNS](https://developers.cloudflare.com/dns/) | Zona DNS, dua host per lingkungan, validasi sertifikat, MX dan TXT email, DNSSEC setelah delegasi benar | Host situs dan demo terpisah. Mode DNS only untuk CloudFront |
| Galeri | [AWS](https://aws.amazon.com/) | Pisahkan akun staging dan produksi, IAM, anggaran, jaringan VPC, subnet lintas zona, firewall, akses keluar HTTPS dan akses operator privat | Sumber daya uji tidak bisa menjangkau data atau rahasia produksi |
| Galeri | [Amazon CloudFront](https://aws.amazon.com/cloudfront/), [AWS WAF](https://aws.amazon.com/waf/), AWS Certificate Manager | Dua distribusi HTTPS, aturan cache, firewall, kuota trafik dan sertifikat | Aset publik dilayani cepat, data privat selalu melewati cache, akses langsung ke origin ditolak |
| Galeri | [EC2](https://aws.amazon.com/ec2/), Auto Scaling dan Application Load Balancer (ALB) | Linux, Nginx, Node.js 24, proses diawasi systemd, disk terenkripsi, health check dan deployment bertahap | Situs dan demo tetap berfungsi saat satu mesin dihentikan |
| Galeri | [Supabase PostgreSQL](https://supabase.com/pricing) | TLS, peran terpisah, RLS, backup terenkripsi di luar penyedia | Migrasi, pemisahan peran, pemulihan dan kapasitas dibuktikan pada paket pilihan |
| Galeri | [S3](https://aws.amazon.com/s3/), KMS, Secrets Manager | Arsip rilis privat berversi, bukti izin dan audit terpisah, enkripsi serta rotasi rahasia | Akses publik ditutup. Pemulihan artefak dan kunci diuji |
| Galeri | [GitHub](https://github.com/) dan Actions | Repositori lengkap, tinjauan perubahan, pemeriksaan otomatis, artefak terikat revisi, persetujuan deploy | Build bisa diulang dari checkout bersih tanpa berkas lokal pribadi |
| Galeri | [Google Workspace](https://workspace.google.com/) atau penyedia kotak surat bisnis yang sudah ada | Kotak masuk dukungan, tagihan, privasi dan keamanan. Bisa memakai alias dengan akses yang sesuai | Tiket dikirim, diambil petugas, dibalas dan diterima pelanggan |
| Galeri | [CloudWatch](https://aws.amazon.com/cloudwatch/), CloudTrail, SNS dan [Better Stack](https://betterstack.com/uptime) atau pemantau eksternal setara | Metrik, audit infrastruktur, probe dari luar AWS, alarm dan petugas siaga | Simulasi gangguan menghasilkan alarm yang diterima dan ditangani |
| Galeri | Penyedia identitas staf, misalnya Google Workspace dengan kunci keamanan, serta layanan perantara IAM khusus Hoverli | Identitas per orang, MFA terikat tindakan, login PostgreSQL individual, penyimpanan audit terpisah | Dua petugas berbeda berhasil mengajukan dan menyetujui rilis. Layanan perantara masih perlu dibangun atau dihubungkan |
| Galeri | Timer systemd pada pelaksana privat atau EventBridge Scheduler dengan pelaksana job | Pemeriksaan masa izin, retensi data, laporan dan alarm kegagalan | Satu eksekusi aktif, percobaan ulang terkendali, catatan waktu terakhir berhasil |
| Akun | [Google Cloud Console](https://console.cloud.google.com/) | Proyek OAuth, layar persetujuan, identitas aplikasi, domain dan redirect URI tiap lingkungan | Masuk, daftar, penolakan persetujuan, pengaitan, pencabutan dan pemulihan diuji |
| Akun | [Resend](https://resend.com/) | Subdomain pengirim terverifikasi, API key khusus kirim, SPF, DKIM, DMARC, batas dan alarm pengiriman | OTP sampai sebelum kedaluwarsa, kegagalan dan pengiriman ulang tertangani |
| Pro | [DOKU Checkout](https://www.doku.com/) dan rekening pencairan | Aktivasi merchant, konfigurasi sandbox dan live terpisah, webhook Non-SNAP, laporan dan refund | Buktikan setiap pembayaran, biaya dan pencairan hingga rekening |


**Urutan pengadaan.** Amankan domain dan akun organisasi dahulu. Mulai pemeriksaan hak aset dan kelayakan merchant secara paralel karena keduanya dapat menghambat peluncuran. Bangun staging, buktikan galeri, lanjutkan akun, kemudian pembayaran uji. Beli kapasitas produksi berdasarkan pengukuran. Tidak perlu membeli paket tahunan untuk semua layanan di awal.

## 2. Mengapa susunan ini cocok untuk Hoverli

Kode saat ini memakai [Astro 7.5.1, adapter Node 11.2.0, Better Auth 1.7.30 dan pg 8.23.1](../package.json), TypeScript strict, CSS dan Node 24 sesuai [.nvmrc](../.nvmrc). Halaman katalog dibangun lebih dahulu. Node menangani permintaan dinamis, pemeriksaan rilis dan penerapan batas akses. PostgreSQL menyimpan data yang harus konsisten. Pencarian memakai indeks berversi di peramban. Pustaka demo berjalan sesuai kebutuhan dalam iframe terisolasi.

| Hasil build lokal | Berkas | Ukuran logis |
|---|---:|---:|
| Situs utama, `dist/client/` | 104.087 | 2.388.690.105 byte |
| Demo, `.preview/` | 43.304 | 684.330.980 byte |
| Total dua direktori | 147.391 | 3.073.021.085 byte atau sekitar 2,86 GiB |

Katalog memuat 5.160 demo, 20 kategori dan 10.330 paket. Tiga versi dua direktori memerlukan sekitar 8,59 GiB sebelum memperhitungkan dependensi, sumber privat, bukti, log, ruang kerja dan salinan pada mesin lain. Ukuran ini tidak menunjukkan jumlah data yang diunduh satu pengunjung.

### Keputusan Cloudflare

- [Pages](https://developers.cloudflare.com/pages/platform/limits/) dan [Workers Static Assets](https://developers.cloudflare.com/workers/platform/limits/#static-assets) mencantumkan 20.000 berkas untuk paket gratis dan hingga 100.000 pada paket berbayar biasa per situs atau versi Worker. Direktori utama saja melebihi batas tersebut sebanyak **4.087 berkas**. Memindahkan demo ke host kedua saja belum menyelesaikannya.
- [Ketentuan CDN Cloudflare](https://www.cloudflare.com/service-specific-terms-application-services/) mengatur layanan berbayar khusus untuk distribusi video dan berkas besar bagi pelanggan non-Enterprise. Hoverli menyajikan MP4 dan ZIP. Jangan mengasumsikan seluruh trafik tersebut dapat melalui proxy CDN standar.
- Beta memakai DNS Cloudflare dan Nginx langsung di VPS. Pada opsi AWS, **CloudFront dan AWS WAF** menangani trafik web. Saat DNS only, WAF, cache dan proteksi HTTP Cloudflare tidak bekerja di jalur ini. Hindari menumpuk dua CDN karena menyulitkan verifikasi IP, cache, dan pemulihan.
- Bila ingin memusatkan layanan di Cloudflare, evaluasi [R2](https://developers.cloudflare.com/r2/) dengan bucket privat dan Worker untuk aset yang diizinkan, layanan media yang sesuai ketentuan, CDN dan WAF Cloudflare di depan Node. Verifikasi izin distribusi, paket dan biaya per jenis aset. Pertahankan URL, validasi byte, Range, CSP, MIME dan rollback. Konfigurasi jalur ini memerlukan pekerjaan baru. Jika dipilih, gunakan [Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/) dengan HTTPS wajib dan verifikasi asal trafik.

Tidak perlu membeli Redis, Algolia, Elasticsearch, Kubernetes, server GPU, layanan AI, Firebase Auth atau Supabase Auth untuk fitur sekarang. Pertimbangkan pencarian server jika ukuran indeks dan waktu pencarian pada ponsel melewati anggaran. Pertimbangkan antrean terkelola jika pekerjaan asinkron membutuhkan pengulangan terjamin atau volume melonjak. Turnstile bersifat opsional jika penyalahgunaan formulir masih tinggi dan memerlukan verifikasi server serta penyesuaian CSP dan privasi.

## 3. Topologi dan batas akses untuk opsi AWS

```text
Pengunjung
  DNS Cloudflare (hanya resolusi nama)
  HTTPS ke CloudFront + AWS WAF
    Distribusi situs   ── ALB ── Nginx lokal ── Node 24 ── PostgreSQL privat
    Distribusi demo    ── ALB ── Nginx khusus demo, tanpa cookie dan akses database

Jalur privat
  GitHub Actions ── artefak privat berversi ── persetujuan ── deployment
  Operator ── IAM dan MFA per tindakan ── koneksi PostgreSQL individual
  Job retensi dan laporan ── peran database terbatas
```

Host seperti `www.example.com` dan `demo.example.com` hanya ilustrasi. Gunakan domain milik usaha. Siapkan pasangan lain untuk staging. Satu domain terdaftar cukup bila konfigurasi cookie dan isolasi host lolos uji.

1. **Nama dan TLS.** Gunakan `PUBLIC_SITE_URL` dan `PUBLIC_PREVIEW_URL` yang berbeda host, tanpa jalur dan konsisten antara build dan runtime. Siapkan sertifikat CloudFront di `us-east-1` serta sertifikat ALB di region origin. Pertahankan HTTPS sampai ALB. Pilih region aplikasi dan DB yang sama, prioritaskan uji latensi Jakarta dan tinjau ketersediaan layanan, lokasi data serta biaya.
2. **Origin terkunci.** Batasi ALB ke sumber CloudFront yang sah dan verifikasi header rahasia acak khusus origin. Tolak permintaan lain. Batasi mesin ke grup keamanan ALB. Pisahkan rute dan akar berkas situs dari demo. Sediakan akses keluar yang diperlukan dari subnet privat untuk Google, Resend, DOKU, pembaruan dan layanan AWS. Hitung biaya NAT atau endpoint privat.
3. **Alamat pengunjung.** [Server](server.md) hanya memercayai satu IP peer. Jalankan Node dengan `HOST=127.0.0.1`, `PORT=8080` dan `GUIDE_TRUSTED_PROXY_IP=127.0.0.1` bila Nginx berada pada mesin yang sama. Gunakan kebijakan permintaan origin untuk `CloudFront-Viewer-Address`. Ambil IP tanpa port setelah memvalidasi rantai proksi dan format IPv4 maupun IPv6. Tolak nilai ambigu. Hapus header penerusan masukan, tetapkan `Host` kanonis, `X-Forwarded-Proto=https` dan tepat satu IP di `X-Forwarded-For`. Uji kuota lintas replika dan asal berbeda.
4. **Cache.** Awali dengan cache dinamis mati dan TTL minimum nol. Cache lama hanya untuk aset statis dengan nama atau hash konten yang sesuai aturan server. Validasi ulang HTML, kartu, MP4 dan ZIP. Hormati ETag, Range, 206, 304 dan 416. Lewati cache bersama untuk semua `/api/*`, `/share/*`, halaman privat, probe, `Set-Cookie` dan `no-store`. Jangan menyimpan respons galat privat di CDN. Teruskan metode, cookie, query OAuth, `Origin`, `X-Guide` dan `x-callback-token` sesuai rute. Uji bahwa WAF tidak menyisipkan tantangan pada webhook.
5. **Demo.** Sajikan hanya jalur dan MIME yang diizinkan dari `.preview/`. Ikuti [kontrak demo](../scripts/start.mjs), termasuk `sandbox allow-scripts`, `frame-ancestors` yang sesuai situs, CORS font terbatas, tanpa sesi atau API. Satu klip aktif saat hover atau fokus, satu iframe saat demo dibuka. Hormati preferensi hemat data dan minim gerak.
6. **Proses.** Pertahankan batas isi maksimal 384 KiB dan batas khusus endpoint. Probe internal `/healthz` dan `/readyz` perlu host dan header yang benar. Atur rute pemeriksaan ALB khusus di Nginx. Uji waktu start untuk pengecekan hash dan persetujuan sebelum menentukan kapan mesin mulai menerima trafik. Kedua probe belum menyatakan DB, email atau pembayaran berfungsi.

Rujukan AWS terkait [akses ALB](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/restrict-access-to-load-balancer.html), [header pengunjung](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/adding-cloudfront-headers.html), [sertifikat](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/cnames-and-https-requirements.html) dan [kebijakan cache](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-cache-policies.html).

## 4. PostgreSQL dan kapasitas lanjutan

**Galeri gratis juga memerlukan PostgreSQL.** [Pemeriksaan rilis](../scripts/release.mjs) mewajibkan kuota bersama, dukungan dan persetujuan penerbitan di setiap lingkungan terkelola. Pemilik akun, sesi, papan, pesanan, langganan, permintaan refund, tiket, mandat dan jejak keputusan juga menggunakan PostgreSQL. Simpan media di sistem berkas atau penyimpanan objek dengan kontrol distribusi.

| Komponen | Usulan uji setelah beta bila kapasitas awal kurang | Sinyal untuk menambah kapasitas |
|---|---|---|
| Aplikasi dan host demo | Dua mesin di dua zona, masing-masing 2 vCPU, RAM 4 GiB, SSD terenkripsi 30–50 GiB. Proses dan hak akses demo dipisah dari web | Latensi atau tingkat galat melampaui target saat satu replika keluar, CPU atau memori sulit pulih |
| PostgreSQL | Satu instalasi terkelola per lingkungan. Mulai pengujian produksi pada 2 vCPU, RAM 8 GiB, SSD 50–100 GiB, redundansi sesuai paket dan penyimpanan terpantau | Koneksi mengantre, waktu tunggu kunci, I/O tinggi, pertumbuhan transaksi. Periksa kueri dan indeks sebelum naik kelas |
| Staging hemat | Satu mesin dan database uji terisolasi untuk pekerjaan harian. Samakan topologi dengan produksi saat menguji beban dan kegagalan | Jalankan uji dua zona dan failover sebelum menyimpulkan layanan tahan gangguan |
| Build dan arsip | Runner terpisah, ukur waktu, RAM, disk dan jumlah berkas. Simpan kandidat dan minimal satu versi sebelumnya yang masih berizin | Tambah ruang berdasarkan build lengkap, frekuensi rilis dan kebutuhan rollback |

Ini titik awal pengujian. Belum ada angka pengguna bersamaan yang terbukti. Pilih jenis instance setelah membandingkan latensi, biaya, batas kuota dan ketersediaan wilayah. Multi-AZ membantu saat gangguan infrastruktur. Tetap sediakan cadangan untuk memulihkan kesalahan aplikasi atau penghapusan data.

### Identitas database dan rahasia

Gunakan koneksi TLS dengan verifikasi CA dan nama host. Pasang CA Supabase tepercaya pada proses yang memerlukan akses. [Parser koneksi](../src/server/local.mjs) menerima parameter URL `sslmode=verify-full`. Jangan menonaktifkan pemeriksaan sertifikat. Pisahkan rahasia berdasarkan proses menggunakan IAM dan Secrets Manager. Gunakan [.env.example](../.env.example) sebagai inventaris nama variabel.

| Proses | Konfigurasi khusus | Hak minimum |
|---|---|---|
| Persiapan skema | `DATABASE_MIGRATION_URL`, `GUIDE_APP_ROLE`, `GUIDE_PUBLIC_ROLE`, `GUIDE_RETENTION_ROLE` | Pemilik objek Hoverli, akses migrasi terbatas waktu. Login administratif penyedia hanya untuk penyediaan awal |
| Web publik | `GUIDE_PUBLIC_DATABASE_URL`, `GUIDE_QUOTA_KEY` | Kuota, penerimaan tiket, pemeriksaan rilis. Buat kunci acak 32 byte base64url tanpa padding |
| Web akun | `DATABASE_URL`, `BETTER_AUTH_SECRET` | Host dan database sama dengan koneksi publik, login berbeda. Rahasia acak independen ≥32 byte, base64url tanpa padding |
| Petugas | `GUIDE_OPERATOR_DATABASE_URL` pada terminal terlindungi | Login individual sesuai mandat, MFA terikat transaksi dan keputusan |
| Broker IAM | Kredensial khusus pemberi bukti MFA, disimpan di luar web | Koneksi kedua, hanya hak penyisipan kolom bukti yang ditentukan dalam [protokol](operasi.md#protokol-mfa) |
| Retensi | `GUIDE_RETENTION_DATABASE_URL`, `GUIDE_RETENTION_AUDIT_KEY` | Pembersihan terbatas per kelompok dan kunci audit independen |
| Laporan pembayaran | Login hoverli_report pada proses terpisah | Hanya baca kolom yang diperlukan. Rekonsiliasi DOKU melalui laporan merchant dan mutasi bank |

- Terapkan [15 migrasi](../scripts/migrations/) pada salinan terisolasi dahulu. Periksa pula skema Better Auth yang diproses sebelum transaksi migrasi SQL. Jangan mengubah checksum migrasi lama. Migrasi produksi hanya setelah cadangan diuji dan pemilik menyetujui.
- Tiga login aplikasi, publik dan retensi harus berbeda, `NOINHERIT`, tanpa keanggotaan grup, kepemilikan tabel, DDL, hak tinggi atau mandat staf. Cabut CREATE skema dari PUBLIC. Pastikan [pemeriksaan peran](../scripts/roles.mjs) lulus di penyedia pilihan. Akun master RDS tidak boleh dipakai aplikasi.
- Mulai dengan koneksi langsung. Uji bahwa `session_user`, PID, ID transaksi dan kunci transaksi tetap sesuai. Pooler yang menyatukan semua login dapat merusak pemisahan peran dan pemeriksaan MFA.
- Satu proses Node mempunyai batas [6 koneksi publik](../src/server/public-services.ts) dan [8 koneksi akun](../src/server/local.mjs). Dengan dua proses penuh, anggarkan sampai 28 koneksi web. Empat proses saat pergantian versi bisa memerlukan 56. Tambahkan ruang untuk startup, staf, broker, pekerjaan terjadwal, pemantauan dan akses darurat. Sesuaikan batas Auto Scaling dengan kapasitas koneksi database.
- Uji rotasi tiap rahasia, dampaknya pada sesi dan pemulihan tautan, serta pencabutan akses mantan staf. Jangan memasukkan URL operator, migrator, retensi, laporan atau kunci laporan ke proses web. Rahasia tidak boleh masuk `PUBLIC_*`, Git, artefak statis, argumen perintah, log atau rekaman sesi.

## 5. Identitas, email, bantuan dan staf

### Pelanggan

1. Buat klien web [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect) per lingkungan. Atur nama aplikasi, domain, kontak, privasi dan ketentuan yang berlaku. Daftarkan `https://www.example.com/api/auth/callback/google` dengan host sebenarnya. Cakupan `openid email`. Sediakan `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`.
2. Verifikasi [domain pengiriman Resend](https://resend.com/docs/dashboard/domains/introduction), misalnya `mail.example.com`. Pasang catatan DNS dari penyedia, hindari dua SPF di nama yang sama, periksa keselarasan DMARC. Pantau bounce, keluhan, kuota dan keterlambatan. Siapkan `RESEND_API_KEY` serta `GUIDE_EMAIL_FROM` berisi alamat tanpa nama tampilan.
3. Tetapkan `GUIDE_AUTH=production` dan `GUIDE_TERMS_VERSION` setelah dokumen Indonesia dan Inggris disahkan. Mode ini memerlukan Google dan Resend. Better Auth sudah menjadi bagian aplikasi. Tidak ada langganan ke penyedia autentikasi pelanggan tambahan yang wajib dibeli.
4. Uji pendaftaran dan login terpisah, callback ditolak, OTP lama setelah kirim ulang, kedaluwarsa, tautan akun Google, sesi lintas perangkat, keluar semua perangkat dan akses akun lain. [Kontrak OTP](auth.md) menggunakan 6 digit, masa berlaku 5 menit, 3 percobaan dan jeda kirim ulang 60 detik.
5. Tetapkan pemilik antrean bantuan dan jalur eskalasi. Kotak masuk `support@`, `billing@`, `privacy@` dan `security@` dapat berupa alias atau grup dengan pembatasan penerima. Pengiriman OTP tidak menyediakan alur balasan tiket Hoverli. Uji kiriman dua arah dan larang pengiriman OTP, nomor kartu atau rahasia melalui tiket.

### Staf dan persetujuan

**Pekerjaan khusus sebelum rilis pertama.** Portal lokal memiliki simulasi. Produksi memerlukan broker IAM yang membuktikan identitas dan MFA untuk setiap tindakan melalui koneksi database terpisah. SSO karyawan, AWS IAM dan Cloudflare Access hanya menangani sebagian kebutuhan. Rilis galeri tetap memerlukan jalur operator privat untuk editor dan pemeriksa walaupun portal web staf mati.

- Sediakan mekanisme awal penetapan petugas dengan administrator DB, bukti persetujuan, akses pemulihan terkontrol dan audit. Pisahkan pengusul dari pemeriksa. Untuk pemberian akses rutin, penerima, pengusul dan pemeriksa harus tiga orang berbeda. Rencanakan petugas cadangan sebelum mulai beroperasi.
- Petugas dukungan menangani tiket. Finance mengusulkan tindakan. Reviewer memiliki mandat rilis atau keuangan yang terpisah. Editor menyiapkan rilis. Pengelola akses mengatur mandat. Auditor hanya membaca. Lihat [matriks dashboard](dashboard.md).
- Saat portal diaktifkan, jalankan broker dengan identitas OS tersendiri melalui `/run/hoverli/staff.sock`. Jangan gunakan `staff:sandbox` di produksi. Kode sekali pakai berlaku 5 menit, sesi maksimal 15 menit. Buktikan perubahan tugas dan pencabutan berlaku di seluruh replika. Catat kegagalan di luar transaksi yang bisa dibatalkan.
- Uji MFA lambat secara khusus. [Portal](../src/pages/api/staff.ts) memberi broker hingga 95 detik sementara [Node](../scripts/serve.mjs) menetapkan batas socket tanpa aktivitas 30 detik. Selaraskan jalur timeout browser, CDN, ALB, proksi dan server sebelum membuka portal. Sesudah koneksi terputus, baca audit sebelum mengulang tindakan.

## 6. Pembayaran Indonesia dan pendapatan Pro

Gunakan [DOKU Checkout Non-SNAP](aktivasi.md#4-doku-checkout-non-snap). Harga IDR ditentukan server, durasi 1, 6 atau 12 bulan. Perpanjangan manual. Pendaftaran merchant, kebijakan refund, pengembalian dana dan pajak perlu dituntaskan sebelum live.

### Yang perlu disiapkan pemilik usaha

- Siapkan identitas penanggung jawab, data usaha dan pajak yang berlaku, rekening pencairan yang sesuai, deskripsi layanan digital, domain, harga, kebijakan privasi, pembatalan, refund dan kontak aktif. Konfirmasi persyaratan final kepada penyedia sesuai bentuk usaha.
- Mintakan konfirmasi kanal IDR yang benar-benar aktif untuk merchant dan produk checkout ini, misalnya QRIS, virtual account, dompet digital dan kartu. Konfirmasi batas nominal, waktu kedaluwarsa, settlement, biaya tetap/persentase, pajak biaya, refund penuh/parsial, tenggat sengketa dan metode yang mendukung mandat. Tampilkan hanya kanal yang lulus uji.
- Tentukan PIC keuangan, pemeriksa independen, jadwal rekonsiliasi, nomor kasus, SLA pelanggan, dokumen pajak, bukti pencairan dan dampak refund terhadap akses Pro. Ringkasan pesanan belum berfungsi sebagai faktur pajak.

## 7. Operasional, biaya dan pemulihan

| Frekuensi usulan | Pemeriksaan | Respons bila gagal |
|---|---|---|
| Tiap menit | Probe situs Indonesia dan Inggris, iframe, status origin dan salah satu aset. Pantau 5xx terpisah dari 429 | Petugas mengakui alarm, hentikan penambahan trafik, keluarkan replika bermasalah jika kapasitas cukup |
| Tiap 5 menit | Koneksi dan kunci DB, latensi, kuota, kesehatan job, OTP gagal, keterlambatan callback, backlog tiket dan permintaan privasi | Tinjau kegagalan penyedia serta antrean. Hentikan pesanan baru bila status transaksi tidak dapat dipercaya |
| Harian | Rekonsiliasi pembayaran dan bank, cadangan, biaya, kapasitas disk, izin rilis dan akses yang akan habis | Buka kasus untuk setiap selisih. Peringatan izin sejak 7 hari sebelum kedaluwarsa |
| Setiap rilis | Uji dua bahasa, ponsel, desktop, lintas browser, aksesibilitas, cache dingin dan hangat, isolasi akun dan kesamaan revisi | Tahan kenaikan trafik atau pulihkan kedua origin ke versi kompatibel terakhir |
| Bulanan dan sebelum perubahan besar | Latihan restore terisolasi, rotasi dan pencabutan akses, latihan insiden, tinjauan tagihan dan jadwal retensi | Catat selisih dengan target, penanggung jawab dan tenggat perbaikan |

**Batas pengujian.** Uji staging dari lokasi pengguna dengan data sintetis dan batas biaya. Gunakan profil jelajah, pencarian, hover, unduh, masuk, simpan papan serta checkout uji. Bebani komponen internal dengan pengganti penyedia. Batasi uji layanan pihak ketiga pada skenario dan kuota yang diizinkan. Ukur permintaan per detik, cache HIT/MISS/BYPASS, galat, CPU, RAM, transfer, waktu antre koneksi dan pemulihan saat satu replika keluar. Usulan [ambang per origin](kapasitas.md) untuk respons statis dalam lima menit ialah p95 di bawah 1 detik, p99 di bawah 2 detik dan galat di bawah 1%. Pantau juga LCP, INP dan CLS pengunjung nyata. Kebocoran data dan hak akses ganda langsung menghentikan uji.

**Cadangan.** Mulai dengan [ekspor terenkripsi dan uji pemulihan di mesin terpisah](aktivasi.md#5-rilis-dan-pemulihan). Target berikut berlaku untuk kapasitas lanjutan dengan pemulihan ke titik waktu (PITR) setelah biaya disetujui. Usulan retensi awal 14 hari, tinjau sesuai kewajiban data. Simpan salinan terpisah dengan akses pemulihan yang diuji. Target awal kehilangan data maksimum (RPO) 5 menit dan waktu pemulihan (RTO) 60 menit untuk skenario kegagalan database dalam satu wilayah. Ukur pada volume yang representatif. Tentukan target terpisah untuk kehilangan wilayah. Rekonsiliasi tiap transaksi pembayaran dengan penyedia, termasuk transaksi sesudah titik pemulihan.

**Retensi.** Mulai dari `node scripts/retention.mjs` dalam mode baca. [Pembersihan](retensi.md) memproses maksimal 100 pemilik dan 100 baris per tabel per kelompok, dengan potensi tambahan baris turunan. Satu pelaksana tiap 5 menit merupakan usulan awal. Opsi `--apply` memerlukan persetujuan, kebijakan dan pemberitahuan. Permintaan penghapusan proyek memiliki masa tunggu 24 jam, akses baca biasa 30 hari setelah Pro berakhir, penghapusan berdasarkan umur setelah 60 hari dengan pengecualian, tiket 30 hari setelah ditutup. Identitas dan bukti keuangan memerlukan kebijakan tersendiri. Terapkan kembali penghapusan dan pencabutan saat memulihkan cadangan.

**Keamanan dan privasi.** Gunakan metrik agregat dan ID permintaan. Hindari log berisi URL bertoken, IP mentah, query callback, email, cookie, isi papan atau tiket, OTP dan kredensial di CDN, ALB, aplikasi, DB maupun pelaporan galat. Verifikasi konfigurasi log bawaan tiap produk sebelum mengaktifkannya. Sentry opsional setelah redaksi dan pengujian data. Dokumentasikan pemroses data, lokasi dan perpindahan data, masa simpan, penghapusan, prosedur insiden, serta penanggung jawab. Tinjau kewajiban perlindungan data, perpajakan dan pendaftaran layanan digital yang berlaku untuk badan usaha bersama pihak kompeten.

**Pemulihan insiden.** Tutup pesanan baru dengan `GUIDE_ORDERS=off`. Pertahankan kunci dan penerimaan callback yang sah untuk pesanan lama. Matikan portal jika akses staf terdampak. Isolasi mutasi saat pemulihan. Pulihkan database ke lingkungan baru, periksa pemilik, sesi, papan, tautan yang dicabut, permintaan penghapusan, pesanan, kunci idempotensi, refund dan audit. Jangan menimpa transaksi baru. Pertahankan galeri gratis ketika layanan Pro terganggu.

### Cara menghitung anggaran

| Pos | Masukan untuk kalkulator atau penawaran |
|---|---|
| Biaya tetap | Domain per tahun dibagi 12, kotak surat dan staf, dua mesin, penyimpanan disk, ALB, NAT, database terkelola sesuai paket, staging, pemantauan dan dukungan |
| Trafik dan media | GB per wilayah pengguna, permintaan CDN, WAF, transfer origin, invalidasi, pengunduhan ZIP, durasi pemutaran dan rasio cache |
| Operasional | Penyimpanan versi dan backup, operasi baca/tulis, log dan retensi, akses rahasia, menit CI, email OTP dan pengiriman ulang |
| Pembayaran | Jumlah transaksi sukses per kanal dikali biaya tetap, persentase nominal, pajak biaya, biaya pencairan, refund dan sengketa sesuai kontrak |
| Tenaga dan kepatuhan | Integrasi broker, dukungan pelanggan, keuangan, peninjau rilis, respons insiden, pemeriksaan keamanan dan lisensi |

Contoh hitung trafik dalam satuan desimal, 100.000 kunjungan × 5 MB per kunjungan menghasilkan 500 GB yang dikirim ke pengunjung. Jika ada tambahan 10.000 unduhan berukuran rata-rata 2 MB di luar angka itu, total menjadi 520 GB. Cache mengurangi permintaan ke origin, sedangkan biaya transfer ke pengguna mengikuti kontrak CDN. Ganti angka contoh dengan pengukuran aktual.

Gunakan [AWS Pricing Calculator](https://calculator.aws/), penawaran merchant dan tagihan staging. Pasang alarm anggaran bertingkat, misalnya 50%, 80% dan 100%, termasuk prediksi akhir bulan. Alarm tidak otomatis menghentikan biaya. Tentukan batas autoscaling dan kuota pengiriman. Jangan mematikan endpoint penyelesaian pesanan ketika anggaran tercapai.

## 8. Urutan peluncuran dan bukti yang wajib tersedia

Semua lingkungan terkelola memerlukan `GUIDE_RELEASE`, `GUIDE_SANDBOX=0`, `GUIDE_SUPPORT=on`, koneksi publik dan kunci kuota, dua origin HTTPS serta `GUIDE_RELEASE_EVIDENCE` yang menunjuk berkas privat. Biarkan `PUBLIC_INDEXABLE=0` di staging. Tentukan `PUBLIC_AUTO_PLAY` saat build. Tetapkan `GUIDE_ORDERS=off` hingga otorisasi tahap terkait.

| Tahap | Yang boleh dibuka | Bukti sebelum dibuka |
|---|---|---|
| `gallery` | Galeri, kode, ZIP sah dan bantuan. Tanpa kredensial akun dan pembayaran. `GUIDE_STAFF_PORTAL=off` | Hak karya dan distribusi, merek, kontak, aksesibilitas, browser, beban, pemulihan, alarm, privasi, rollback dan persetujuan dua orang |
| `accounts` | Pendaftaran, masuk, profil dan fungsi akun gratis. Tanpa DOKU | Semua bukti dasar ditambah identitas, MFA, retensi dan peran. Uji akses lintas akun dan pemulihan |
| `manual-test` | Hanya staging tertutup dengan identitas penguji dan `DOKU_MODE=test` | Bukti dasar dan akun, isolasi, akun uji, callback resmi serta pengujian seluruh kondisi pembayaran |
| `manual-live` | Penjualan per periode dengan `DOKU_MODE=live` hanya setelah izin | Bukti dasar dan akun, checkout, settlement, refund, sengketa, pajak, otorisasi pemilik dan kesiapan rekonsiliasi |
| Portal staf opsional | `GUIDE_STAFF_PORTAL=on` hanya di luar `gallery` | Bukti tambahan `staffPortal`, broker produksi, verifikasi MFA per transaksi, audit dan pencabutan lintas replika |

### Daftar pemeriksaan rilis

- [ ] Pastikan semua sumber dan aset yang diperlukan tersedia dari revisi bersih. [Workflow saat ini](../.github/workflows/verify.yml) dipicu manual, saat pull request dan push main. Terapkan pemeriksaan wajib pada pull request serta tahap deploy berizin dengan kredensial sementara sebelum otomatisasi produksi.
- [ ] Jalankan `npm ci --ignore-scripts`, `npm run check`, `npm run lint`, `npm test`, `npm audit` dan `npm run build`. Build mencakup verifikasi distribusi. Periksa rahasia dan kode statis. Jalankan [uji browser dan integrasi](pengembangan.md) pada lingkungan terisolasi. Tahan rilis untuk isu keamanan kritis atau tinggi yang dapat dieksploitasi, kesalahan otorisasi atau hilangnya integritas data.
- [ ] Uji restore dan migrasi pada salinan. Siapkan peran, mandat dan broker. Pastikan operator dan pemeriksa bisa bekerja walaupun dashboard staf belum aktif.
- [ ] Bekukan artefak situs dan demo bersama seluruh masukan pemeriksaan. [Server](server.md) juga membutuhkan `.generated/`, `public/`, sumber tertentu, skrip, migrasi, lockfile dan dependensi. Menyalin `dist/` saja menggagalkan startup. Jangan pernah menerbitkan akar repositori, rahasia atau bukti.
- [ ] Jalankan `npm run release:hash` dan `node scripts/rights.mjs --out=test-results/hak-vX.json` dengan nama keluaran baru. Periksa [inventaris hak](inventaris-hak.md) per revisi, termasuk penggunaan logo, atribusi, tampilan komersial dan distribusi ZIP.
- [ ] Buat berkas bukti privat sesuai [protokol persetujuan](operasi.md#bukti-dan-persetujuan). Ikat kedua origin, cakupan, hash artefak, inventaris, semua merek dan bukti tahap dengan masa maksimum 30 hari. Editor mengajukan, pemeriksa independen memutuskan. Jadwalkan pemeriksaan ulang sebelum masa berlaku habis.
- [ ] Setelah persetujuan, jalankan `npm run release:check` lalu `npm start`. Jalankan origin demo terpisah dari revisi yang sama. Periksa jalur gratis, autentikasi dan pembayaran sesuai cakupan sebelum menaikkan trafik. Latih rollback berpasangan dengan skema yang kompatibel.
- [ ] Setelah transaksi nyata terbatas yang diizinkan pemilik, cocokkan dana masuk hingga rekening dan bukti pengembalian sebelum memperluas penjualan. Hentikan perluasan jika terdapat selisih.

## 9. Keputusan saat ini

**Dapat dilanjutkan sekarang** dengan pengadaan terkontrol dan staging terisolasi. Belum ada dasar untuk membuka trafik massal atau menagih pelanggan.

- Audit 17 Desember mencatat 21 dari 25 merek masih kekurangan bukti. Tinjau kembali [inventaris hak](inventaris-hak.md) untuk revisi terakhir sebelum publikasi.
- Verifikasi dashboard 18 Desember mencatat hasil lokal dan penolakan pemeriksaan rilis tanpa bukti. Belum tersedia bukti penyedia nyata, kapasitas produksi, pemulihan lintas mesin, MFA perangkat atau pencairan bank.
- Prioritas teknis pertama ialah uji kecil PostgreSQL terkelola dengan login terbatas dan MFA operator, dilanjutkan dua origin HTTPS dengan cache dan kuota yang benar. Selesaikan izin aset dan jalur kontak secara paralel. Setelah itu uji Google, Resend dan DOKU secara bertahap.
