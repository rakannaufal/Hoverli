# Operasi dan persetujuan rilis Hoverli

Panduan ini untuk pengelola infrastruktur, keuangan dan dukungan. Semua aktivasi di luar lingkungan lokal membutuhkan otorisasi pemilik layanan. Pisahkan akun, basis data, origin, kredensial dan log setiap lingkungan. Pertahankan status pesanan mati sampai syarat pembayaran terpenuhi.

## Urutan persiapan

1. Pilih cakupan pada [panduan server](server.md). Siapkan dua host HTTPS berbeda, satu untuk situs dan satu untuk iframe. Batasi akses staging ke penguji dan endpoint callback yang diwajibkan penyedia. Tolak data pelanggan, kunci live, pengindeksan, dan cache bersama atas API privat. Jaga endpoint uji penyedia terpisah.
2. Sediakan PostgreSQL khusus Hoverli dengan skema `public`. Batasi jaringan, gunakan TLS dengan verifikasi nama host dan CA, log tanpa pernyataan sensitif, cadangan terenkripsi dan pemulihan titik waktu. Jangan campur dengan basis data aplikasi lain. Pastikan `PUBLIC` tidak memiliki hak CREATE pada skema. Gunakan peran baru dengan hak awal minimal.
3. Ambil cadangan dan latih pemulihan di lingkungan terisolasi. Cocokkan profil, pesanan, kunci idempotensi, papan, permintaan penghapusan, reservasi refund, penugasan tiket dan persetujuan. Hentikan mutasi selama peralihan. Uji migrasi pada salinan lebih dahulu. Periksa kompatibilitas skema Better Auth sebelum menyentuh data operasional.
4. Untuk Supabase, tentukan `GUIDE_SUPABASE_PROJECT` yang sama di proses migrasi, pendaftaran bukti dan web. Untuk pekerjaan migrasi saja, berikan `DATABASE_MIGRATION_URL`, `GUIDE_APP_ROLE`, `GUIDE_PUBLIC_ROLE`, `GUIDE_RETENTION_ROLE`. Pemilik migrasi menguasai tabel Hoverli dan memerlukan CREATE di skema public. Hindari superuser, CREATEROLE, CREATEDB, REPLICATION dan BYPASSRLS. Jalankan `npm run db:migrate:production` hanya setelah persetujuan eksplisit untuk lingkungan tujuan. Migrasi Better Auth berjalan sebelum transaksi SQL aplikasi. Jika berhenti, periksa juga skema Better Auth. Jangan menimpa checksum lama.
5. Tinjau [pemberian hak](../scripts/roles.mjs) dan izin efektif termasuk kepemilikan, hak bawaan, hak kolom, fungsi dan keanggotaan. Tiga login runtime harus berbeda, NOINHERIT, tanpa hak DDL, keanggotaan, elevasi atau peran staf. API web tidak boleh menerima kredensial operator, retensi, laporan atau migrator. Catat revisi, pemeriksa, waktu dan hasil pengujian. Migrasi 011 mengharuskan persetujuan ulang rilis lama. [Migrasi 012](../scripts/migrations/012-refunds.sql) menambah reservasi refund dan menautkan kasus kehilangan ID sesi ke pembayaran yang memenuhi syarat. [Migrasi 013](../scripts/migrations/013-staff-dashboard.sql) memisahkan mandat, menambah penugasan tiket dan penolakan usulan. Jangan memberi peran runtime akses langsung ke fungsi internal `refund_operation`.
6. Uji [identitas](auth.md), [pembayaran](pembayaran.md), [retensi](retensi.md), [hak](inventaris-hak.md) dan [kapasitas](kapasitas.md). Simpan bukti pribadi serta bukti legal di penyimpanan privat dengan kontrol akses dan masa berlaku. Jangan menaruhnya dalam repositori atau direktori statis.

## Operasi minimum pengelola mandiri

- Buka cakupan `gallery` saja. Pertahankan portal staf dan pesanan mati. Pengelola menerima tiket melalui jalur privat dengan tugas `support`. Gunakan akun terpisah dengan MFA untuk pengelolaan infrastruktur. Hak `owner` pada dashboard hanya untuk melihat laporan bisnis.
- Setiap hari periksa alarm, cadangan terakhir, dan tiket yang belum ditugaskan. Ambil tiket, cek identitas sebelum menangani permintaan data, lalu balas melalui alamat dukungan yang telah diverifikasi bila pengirim menyertakan email. Jangan menyalin data pribadi ke log operasi. Tutup tiket setelah tanggapan atau keputusan tercatat. Bila tidak ada email balasan, simpan keputusan untuk tindak lanjut dengan nomor tiket.
- Setiap minggu cek ruang penyimpanan, tanggal kedaluwarsa mandat dan jadwal pemeriksa. Mulai perpanjangan setidaknya tujuh hari sebelum bukti habis. Peringatan otomatis 72 jam pada `/readyz` memicu alarm `review` di pemantau. Siapkan pemeriksa pengganti sebelum tenggat.
- Untuk galeri baru, siapkan dua pengelola akses berbeda saat bootstrap. Pengusul, pemeriksa dan penerima grant harus berbeda. Editor mengajukan artefak, pemeriksa rilis lain menyetujuinya. Akun tambahan milik orang yang sama tidak memenuhi pemeriksaan independen. Tanpa petugas yang sesuai, lanjutkan pratinjau tertutup.
- Saat ada laporan pelanggaran hak, simpan ID dan revisi secara privat. Tahan distribusi materi terkait, tinjau bukti dan ajukan artefak pengganti melalui jalur yang sama. Untuk kegagalan basis data, hentikan perubahan, pulihkan cadangan di tujuan kosong dan verifikasi ulang hak, TLS dan persetujuan. Jangan mengubah bukti atau mengaktifkan sandbox demi membuka layanan.

## Pemisahan akses

| Identitas | Boleh | Batas penting |
| --- | --- | --- |
| Pengunjung | Galeri, demo, kode, ZIP latihan dan pengiriman tiket saat aktif | Berbagi hanya dengan token yang sah. Tidak dapat membuka data akun |
| Pemilik akun | Sesi, pesanan, pengajuan refund dan permintaan privasi milik sendiri | Pemeriksaan sesi baru untuk tindakan sensitif. Kepemilikan objek diperiksa server |
| Pemilik dengan Pro | Mengelola papan dan berbagi sesuai periode lunas | Pro tidak menambah izin komersial materi atau memberikan peran staf |
| Layanan publik | Kuota, penerimaan dan deduplikasi tiket, cek persetujuan rilis | Tidak membaca pesan atau isi papan |
| Aplikasi | Mutasi bisnis dan sesi sesuai izin kolom | Tidak menyetujui kasus, settlement, perubahan skema atau tugas staf |
| Retensi | Membaca penanda waktu dan status, menghapus data dalam cakupan, menambah jejak | Jalankan di proses terpisah. Pratinjau sebelum `--apply` |
| Broker MFA | Menambah bukti verifikasi yang terikat satu transaksi | Tanpa akses ke akun, tiket, keputusan atau fungsi operasi |
| Operator | Menjalankan `public.operate` sesuai tugas aktif | Login per orang, MFA per tindakan, tanpa hak akses tabel langsung |

## Identitas dan tindakan staf

Untuk CLI, koneksi operator dan pemeriksa tanda tangan harus terpisah. Gunakan akun PostgreSQL pribadi dengan autentikasi tersendiri dan perangkat penandatangan yang dikuasai operator. Jangan menyimpan kunci privat bersama sandi basis data atau di server web.

1. Daftarkan kunci publik Ed25519 per petugas dalam `/etc/hoverli/staff-keys.json` pada host pemeriksa. Gunakan array objek dengan `principal` yang sama dengan login PostgreSQL, `publicKey` berupa SPKI DER dalam base64, dan `expires` berupa waktu UTC ISO 8601. File biasa milik root, tanpa izin tulis bagi grup maupun pengguna lain. Batasi juga direktori induknya. Hapus kunci yang dicabut dan cabut mandat petugas lewat alur akses.
2. Jalankan `npm run --silent operations` pada host operator dengan `GUIDE_OPERATOR_DATABASE_URL` dan `PUBLIC_SITE_URL`. Kirim operasi JSON satu baris melalui stdin. Periksa identitas, host, tindakan, target, keputusan dan sidik bukti pada tantangan yang dikembalikan.
3. Pada perangkat terpisah, berikan JSON tantangan ke `node scripts/staff-proof.mjs --message`. Periksa kembali pesan yang akan ditandatangani. Tanda tangani semua byte keluaran tanpa menambahkan baris baru dengan kunci Ed25519 petugas. Sertakan tanda tangan base64url tanpa padding dalam properti `signature` di sebelah objek `challenge`.
4. Kirim berkas JSON tersebut melalui stdin tertutup ke `node scripts/staff-proof.mjs` pada host pemeriksa dengan `GUIDE_MFA_DATABASE_URL` dan `PUBLIC_SITE_URL` yang sama persis dengan origin layanan. Hanya pemeriksa yang memegang koneksi `hoverli_mfa`. Teruskan respons `ready` ke stdin operator dalam 90 detik. PostgreSQL memeriksa bukti sekali pakai pada kombinasi sesi, transaksi dan operasi. Jika waktu habis, periksa status keputusan sebelum mengulang.

Pengujian memakai pasangan kunci sementara. Jalur ini menangani operasi CLI. Portal web tetap memerlukan layanan privat dan kebijakan sesi yang dijelaskan di [panduan dashboard](dashboard.md).

Admin basis data membuat login individu tanpa keanggotaan, LOGIN NOINHERIT, tanpa hak istimewa, lalu memberi USAGE skema dan EXECUTE pada `public.operate(text,text,text,text)`. Untuk bootstrap, dua pengelola terpisah menyetujui dua identitas awal `access` melalui prosedur IAM. Pemilik migrasi mencatat kedua nama itu dengan tugas `access` dan tanggal kedaluwarsa paling lama 30 hari di `operations_staff`. Arsipkan persetujuan bootstrap di luar basis data. Berikutnya gunakan alur grant. Jangan memakai login bersama atau menggunakan ulang nama staf lama.

Lihat [panduan dashboard](dashboard.md) untuk akses konsol dan pengujian lokal. Login staf terpisah dari sesi pelanggan. Operasi `session` mengembalikan identitas, tugas, mandat pemeriksa, awal penugasan dan waktu kedaluwarsa dari basis data. Setiap tindakan memerlukan pemeriksaan ulang. Kode simulasi hanya untuk komputer lokal.

| Tugas | Operasi | Batas keputusan |
| --- | --- | --- |
| `support` | `tickets`, `tickets-closed`, `support-report`, `claim`, `ticket`, `close`, `reopen`, `escalate` | Ambil tiket sebelum membaca isi atau menutupnya. Ringkasan seluruh tiket terbuka per topik tanpa isi atau alamat. Tanpa akses pembayaran dan papan |
| `finance` | `reviews`, `unsettled`, `review`, `settlement`, `refund-list`, `refund-propose`, `finance-report`, `finance-export`, `finance-work` | Usulkan pencocokan, penyelesaian kasus atau refund. Laporan dan CSV agregat. Tanpa persetujuan sendiri |
| `editor` | `release`, `catalog-checks` | Ajukan SHA-256 artefak dan cakupan rilis. Keputusan terpisah dari publikasi |
| `reviewer` dengan mandat rilis | `pending`, `approve`, `decline` | Hanya usulan rilis. Mandat kosong pada akun lama berarti rilis |
| `reviewer` dengan mandat keuangan | `reviews`, `unsettled`, `pending`, `approve`, `decline`, `refund-list`, `refund-approve`, `refund-reject`, `finance-report`, `finance-export`, `finance-work` | Periksa bukti independen. Gunakan alur khusus untuk [pengembalian dana](pembayaran.md#pengembalian-dana) |
| `access` | `access-summary`, `staff`, `grant`, `pending`, `approve`, `decline`, `revoke` | Tiga identitas berbeda untuk pengusul, pemeriksa dan penerima grant. Pencabutan langsung terhadap akun lain |
| `access` | `customers`, `customer`, `customer-signout`, `customer-suspend`, `customer-resume` | Akses masuk pelanggan. Tidak mencakup hak staf, perubahan paket atau data papan |
| `owner` | `business` | Cakupan 7, 30 atau 90 hari. Kanal ditentukan server untuk laporan web. Tanpa rincian per orang atau hak pengelolaan |
| `editor`, `access`, `finance` | `escalations`, `resolve-escalation` | Hanya nomor dan waktu tiket yang diteruskan ke tim sendiri |
| `auditor` | `audit` | Baca maksimal 100 baris sesudah ID numerik yang diberikan. Mulai dengan target kosong |

**Penyaringan.** Pada operasi `tickets`, gunakan keputusan `mine` atau `unassigned` untuk membatasi penugasan. Untuk `audit` terfilter, gunakan ID sasaran opsional sebagai target dan keputusan berbentuk `cursor|YYYY-MM-DD|YYYY-MM-DD|principal|action` dalam WIB. Kolom kosong tidak membatasi. Gunakan `access-changes` untuk perubahan hak dan keputusan terkait. Pada `finance-work`, targetnya `refund`, `review` atau `unsettled`. Keputusan memuat `channel|to|page`, waktu akhir dari laporan dan nomor halaman mulai nol.

**Penanganan tiket.** Lihat hingga 50 tiket terbuka terlama atau 50 tiket tertutup terbaru. Gunakan UUID tiket untuk `claim`. Petugas lain dapat mengambil alih setelah tugas pemegang lama berakhir, dicabut atau diberikan ulang. Baca isi dengan `ticket`, tanggapi lewat kanal terverifikasi, kemudian kirim `close` dengan alasan 5–120 karakter. Hindari data pribadi, kode, URL dan token. Penutupan hanya mencatat keputusan. Sistem tidak mengirim balasan. Gunakan `reopen` bila perlu tindak lanjut, lalu ambil kembali tiket sebelum membacanya.

**Perubahan hak.** Daftar `staff` memuat hingga 100 login setelah nama sasaran. Untuk `grant`, kirim nama login dan tugas. Pilih `reviewer` untuk rilis atau `reviewer-finance` untuk keuangan. Pilihan kedua tersimpan sebagai tugas `reviewer` dengan `review_scope='finance'`. Pengelola lain memeriksa usulan di `pending` dan memutuskan berdasarkan UUID. Siapkan sedikitnya tiga pengelola akses aktif untuk rotasi tugas mereka sendiri atau prosedur pemulihan independen yang diaudit.

Usulan berlaku 24 jam. Grant berlaku 30 hari. Setelah pencabutan atau penugasan ulang, usulan dari masa tugas sebelumnya tidak bisa disetujui. Jika tidak ada pemeriksa independen, tunda keputusan. Saat insiden, cabut juga akses IAM, putus koneksi aktif, tahan distribusi revisi terdampak dan periksa histori. Simpan audit eksternal hanya-tambah. Pemilik basis data tetap mempunyai kuasa administratif sehingga histori lokal saja tidak cukup.

**Akses masuk pelanggan.** Gunakan [Kelola pengguna](dashboard.md#kelola-pengguna) setelah migrasi 016 dan penerapan izin runtime. Akun aplikasi boleh membaca kolom `owner_id` dan `suspended_at` dari `customer_access`. Pengelola memakai fungsi `operate`. Jangan memberi peran runtime atau operator hak langsung pada `customer_operation` maupun akses tulis ke tabel pembatasan.

Saat meninjau bukti operasi, periksa UUID pelanggan, tindakan, versi data dan alasan. Daftar memakai keputusan berbentuk `kanal:filter:pencarian` dan kursor UUID setelah baris terakhir halaman sebelumnya. Detail memakai `kanal:all:`. Server memilih kanal serta mengubah alamat email pencarian menjadi `mail:` diikuti SHA-256 alamat dalam huruf kecil. Perlakukan hash dan bagian pencarian sebagai data pribadi. Jangan menyimpan pesan MFA utuh dalam log.

Untuk perubahan, keputusan berbentuk `versi:alasan` dengan alasan `request`, `security` atau `policy` untuk penghentian sesi dan penangguhan, serta `resolved` untuk pemulihan. Periksa bukti dari sistem kasus independen sebelum menandatangani. Kecocokan format hash saja tidak menjamin isi bukti benar. Hentikan percobaan ulang pada konflik versi dan muat ulang detail. Jika koneksi terputus, periksa audit sebelum mengulang. Penangguhan tidak menghentikan tagihan atau menonaktifkan tautan berbagi papan yang sudah diterbitkan.

### Protokol MFA

1. Jalankan `npm run --silent operations` dari terminal terlindungi dengan `GUIDE_OPERATOR_DATABASE_URL` milik operator. Kirim satu baris JSON di stdin berisi `action`, `target`, `decision` dan `evidence`. Dua kolom tengah boleh berupa string kosong bila tidak relevan. `evidence` ialah SHA-256 heksadesimal huruf kecil dari berkas keputusan, termasuk untuk aksi baca. Jangan pakai token atau informasi pelanggan.
2. CLI membuka transaksi READ COMMITTED dan mengembalikan `challenge` berisi principal, pid, xid, aksi dan parameter. Broker IAM terpisah harus mengautentikasi pengguna, menampilkan tujuan, memverifikasi faktor kedua dan mencocokkan principal serta isi transaksi. Gunakan kanal terautentikasi. Jangan pernah mengandalkan klaim sukses dari browser. Broker eksternal belum dihubungkan.
3. Hanya setelah MFA berhasil, broker memasukkan bukti lewat koneksi SQL **lain** dengan perintah berparameter di bawah. Berikan broker hanya USAGE dan INSERT pada tujuh kolom tersebut. Hindari pool yang menukar sesi saat transaksi. Pertahankan xid sebagai teks desimal hingga konversi oleh PostgreSQL.
4. Setelah broker melakukan commit, kirim baris `ready` pada stdin CLI yang masih aktif, dalam 90 detik. SQL memeriksa transaksi, login, PID, parameter lengkap, waktu, tugas dan hak. Pesan `ready` tanpa bukti yang cocok ditolak. Satu tindakan per transaksi. Saat terputus periksa audit sebelum mencoba lagi. Keluaran ticket dapat memuat data pribadi, jangan simpan di log umum.

```sql
INSERT INTO public.operations_mfa
  (principal,backend_pid,transaction_id,action,target,decision,evidence)
VALUES ($1,$2,$3::xid8,$4,$5,$6,$7);
```

Verifikasi di salinan sandbox sekali pakai dengan `npm run test:operations` dan `npm run test:operator-session`. Uji kedua memakai dua login PostgreSQL sungguhan dan mengganti broker dengan fixture lokal. Uji ini tidak menilai perangkat MFA atau penyedia IAM.

## Bukti dan persetujuan

Untuk uji hak aplikasi, gunakan `npm run test:runtime` hanya di salinan sandbox sekali pakai. Login dan transaksi tiruan berjalan dengan peran aplikasi terbatas. Dua koneksi uji berbagi satu penghitung PostgreSQL. Broker harus menyimpan rekaman permintaan, penolakan dan hasil di luar database. Transaksi yang dibatalkan tidak meninggalkan baris audit lokal.

1. Bangun dari sumber lengkap beserta klip dan poster. Gunakan `npm ci --ignore-scripts`, `npm run build`, `npm run check`, `npm run lint`, `npm test` dan `npm audit`. Jalankan regresi browser dan uji terisolasi sesuai [panduan pengembangan](pengembangan.md). Workflow [Verify Hoverli](../.github/workflows/verify.yml) dipicu manual, saat pull request atau push main. CI tidak menerima rahasia produksi. [Promosi VPS](otomatisasi.md#4-ci-dan-promosi-dengan-persetujuan) terpisah hanya pada pemicu manual main dengan opsi promote dan kandidat disetujui. Pastikan berkas baru turut masuk revisi. Salinan lokal dengan perubahan belum tercatat tidak menjamin checkout Git yang bersih.
2. Bekukan keluaran. Ambil `artifact` dari `npm run --silent release:hash`. Untuk galeri gratis jalankan `GUIDE_RELEASE=gallery node scripts/rights.mjs --out=test-results/hak-v2.json` memakai nama baru tiap kali. Untuk cakupan lain, samakan `GUIDE_RELEASE` dengan nilai saat build. Nilai kosong memilih inventaris pratinjau lokal dan menghasilkan hash berbeda. Gunakan SHA-256 isi berkas itu sebagai `inventory`. Jangan mengubah materi sesudah persetujuan. Setiap perubahan memerlukan pemeriksaan ulang.
3. Buat JSON privat UTF-8. Isi `site` dan `preview` dengan origin HTTPS tanpa garis miring akhir. `scope` harus sama dengan `GUIDE_RELEASE`. Tambahkan `artifact`, `inventory`, `expires` waktu UTC ISO 8601 berakhiran Z di masa depan maksimal 30 hari, objek `marks` dan objek `proof`. Setiap nilai pada kedua objek terakhir harus SHA-256 dari bukti sah. `marks` wajib menyertakan semua ID inventaris, termasuk yang mempunyai lisensi terdokumentasi. Kaitkan `ownership` dan `distribution` ke seluruh revisi dalam inventaris. Jangan menggunakan nilai contoh atau salinan bukti tanpa peninjauan.
4. Daftarkan bukti menggunakan prosedur di bawah. Editor mengirim `release` dengan target hash artefak, keputusan cakupan, dan evidence SHA-256 byte asli JSON tersebut. Pemeriksa lain dengan mandat rilis membuka bukti, mencocokkan sidik, memeriksa hak, lalu mengirim `approve` dengan UUID proposal dan hash catatan pemeriksaan. Tanda tangan digital dokumen dan isi bukti perlu diperiksa manusia. Hash hanya memeriksa kecocokan byte.
5. Masukkan jalur JSON sebagai `GUIDE_RELEASE_EVIDENCE` ke proses web. Jalankan `npm run release:check` dan hanya sesudahnya `npm start`. Pemeriksaan nonlokal diulang sebelum listener dibuka, termasuk [navigasi dan informasi pengelola](otomatisasi.md#pengelola-perorangan-dan-cakupan-rilis). Sediakan waktu startup untuk membaca inventaris dan kedua origin. Proses memeriksa ulang berkas bukti, tenggat dan persetujuan database setiap 60 detik. Peringatan dimulai 72 jam sebelum kedaluwarsa. Pantau dari luar server. Saat verifikasi gagal, halaman dan pemeriksaan kesiapan dapat mengembalikan 503. Webhook tetap mengikuti validasi penyedia. Pulihkan koneksi atau mulai ulang versi dengan persetujuan yang sah.

| Cakupan | Kunci wajib pada proof |
| --- | --- |
| Semua | ownership, distribution, contact, accessibility, browsers, load, restore, alerts, privacy, rollback |
| accounts dan kedua mode pembayaran | Tambahkan identity, mfa, retention, roles |
| Portal staf aktif | Tambahkan `staffPortal` saat `GUIDE_STAFF_PORTAL=on`. Cakupan `gallery` melarang aktivasi. Verifikasi IAM, MFA per transaksi dan pencabutan di lingkungan tujuan |
| DOKU | Tambahkan `dokuMerchant` pada dokumen dan `doku` pada proof. Ikuti [aktivasi](aktivasi.md) |
| manual-test | Tambahkan isolation dan testAccounts. Hanya jaringan tertutup, akun uji dan DOKU Sandbox |
| manual-live | Tambahkan checkout, settlement, refund, disputes dan tax. Bukti uji resmi dan persetujuan pemilik wajib tersedia sebelum uang sungguhan |

## Batas risiko dan penghentian

- Identitas berasal dari sesi dan bukti penyedia. Ancaman utama meliputi pengulangan kode, tautan bocor dan perubahan pemilik. Uji dua pemilik, sesi kedaluwarsa dan pencabutan. Redaksi cookie, query callback, alamat email, isi papan, tiket dan kredensial di semua lapisan.
- Server memegang harga, pemilik dan periode. Perlakukan callback sebagai pemberitahuan. Cocokkan token, sesi dan laporan resmi. Saat respons meragukan, tahan pesanan terkait dan rekonsiliasi. Persetujuan staf tidak membuat masa lunas. Kasus refund yang sudah memberi hak dan sengketa parsial membutuhkan kebijakan serta penyesuaian hak yang disetujui. Jangan tutup paksa. Debit otomatis tetap dinonaktifkan.
- Cegah penyalahgunaan sumber daya dengan kuota, validasi proksi, batas badan dan waktu. Uji lonjakan pesanan, keterlambatan provider, kegagalan database, kehilangan replika, serta antrean tiket. Alarm perlu sampai ke petugas, termasuk keterlambatan callback dan permintaan privasi yang melewati tenggat.
- Bila ada masalah, jeda pesanan baru, pertahankan callback, isolasi layanan bermasalah dan pulihkan kedua origin secara serentak. Kembalikan hanya versi yang izin serta skemanya masih cocok. Jangan memundurkan data pembayaran atau menghidupkan tautan yang telah dicabut. Latih restore di mesin terpisah dan catat RPO serta RTO aktual sebelum membuka akses.


## Mendaftarkan bukti sebelum persetujuan rilis

Sejak migrasi 017, editor dan pemeriksa tidak boleh mengisi tabel pemeriksaan. Pekerjaan tepercaya yang terpisah dari web mendaftarkan referensi dokumen. Pengelola wajib memeriksa sumber dan keaslian laporan. Memvalidasi hash tidak membuktikan bahwa pemegang hak telah memberi izin.

1. Sertakan `baseline` berupa SHA-256 artefak pembanding dari build sebelumnya dan `changes` berupa daftar hingga 300 perubahan di dokumen bukti. Gunakan larik kosong jika tidak ada perubahan demo. Setiap item memuat `locale` (id atau en), `id`, `engine`, `before` (12 digit heksadesimal kecil atau `new`) dan `after` (revisi 12 digit pada katalog hasil build). Untuk rilis awal, bekukan build acuan yang berbeda sebelum membuat kandidat. Hindari data pribadi.
2. Sediakan empat berkas JSON dalam direktori privat `GUIDE_REVIEW_REPORTS`. Gunakan `demo.json`, `ownership.json`, `accessibility.json` dan `archive.json`. Setiap laporan wajib memiliki `artifact` yang sama, `check` sesuai nama berkas tanpa ekstensi dan `passed` bernilai true. Isi `proof.demo`, `proof.ownership`, `proof.accessibility` dan `proof.archive` dengan SHA-256 byte asli berkas terkait. Simpan keluaran uji dan dokumen lisensi dalam arsip terlindungi.
3. Di pekerjaan tepercaya dengan artefak beku, gunakan `GUIDE_SANDBOX=0`, `GUIDE_RELEASE`, `PUBLIC_SITE_URL`, `PUBLIC_PREVIEW_URL`, opsi portal dan ID merchant yang sesuai build, `GUIDE_RELEASE_EVIDENCE`, `GUIDE_REVIEW_REPORTS` dan koneksi pemilik migrasi `DATABASE_MIGRATION_URL` melalui TLS. Jalankan `npm run release:record`. Jangan bawa kredensial aplikasi, operator atau broker ke pekerjaan ini. Jangan pernah memberikan koneksi migrasi ke proses web.
4. Pemeriksa membuka [Menunggu keputusan](http://localhost:4321/id/admin#pending), mencocokkan hash keempat berkas, meninjau semua perubahan di dokumen asli dan mengambil keputusan. Usulan berlaku 24 jam. Bukti berlaku sesuai dokumen, maksimal 30 hari. Sesudah persetujuan, pemeriksaan runtime dan proses penerbitan tetap wajib. Bukti ditolak atau kedaluwarsa memerlukan pengajuan baru.
