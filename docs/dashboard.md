# Dashboard pelanggan dan ruang staf Hoverli

19 Desember 2026 · [Ruang staf dan Owner](rekomendasi-ruang-staf.md) · [Operasi](operasi.md) · [Pembayaran](pembayaran.md) · [Retensi](retensi.md)

**Status rilis tetap ditahan.** Layar dan transaksi lokal dapat dicoba dengan data rekaan. Layanan identitas staf sebenarnya, pengiriman email, pembayaran, pencairan dan pengujian beban produksi memerlukan lingkungan terpisah.

## Pintu masuk

| Pengguna | Bahasa Indonesia | English | Perilaku |
| --- | --- | --- | --- |
| Pengunjung | [Galeri](http://localhost:4321/id/galeri) | [Gallery](http://localhost:4321/en/gallery) | Pencarian, demo, kode, panduan dan ZIP tetap gratis |
| Akun baru | [Daftar](http://localhost:4321/id/daftar) | [Register](http://localhost:4321/en/register) | Persetujuan ketentuan, Google atau kode email |
| Pelanggan | [Masuk](http://localhost:4321/id/masuk) | [Sign in](http://localhost:4321/en/login) | Login terpisah dari daftar. Pilihan dari galeri dibawa melalui verifikasi |
| Gratis, Pro dan masa baca | [Akun saya](http://localhost:4321/id/akun) | [My account](http://localhost:4321/en/account) | Navigasi bagian akun, status dan aksi sesuai hak akses |
| Staf | [Masuk staf](http://localhost:4321/id/admin/masuk) | [Staff sign-in](http://localhost:4321/en/admin/login) | Perlu kode khusus dari broker staf. Tidak ada pemilih peran di web |
| Staf terverifikasi | [Ruang staf](http://localhost:4321/id/admin) | [Staff workspace](http://localhost:4321/en/admin) | Hanya tugas yang diberikan. Tanpa sesi, kembali ke login jika layanan aktif |

### Masuk dengan email dan sandi uji

Untuk melihat dasbor di komputer sendiri, gunakan Node 24, PostgreSQL lokal dan katalog yang sudah dibangun. Pada salinan baru, jalankan `npm ci --ignore-scripts` dan `npm run content:build` dahulu. Gunakan lingkungan tanpa berkas `.env` atau kredensial penyedia.

1. Hentikan pratinjau lain yang memakai port 4321 dan 4322. Jalankan `npm run preview:roles`. Tunggu pesan `Hoverli role preview ready`. Perintah ini menyiapkan basis data `guide_test`, broker staf, situs di `localhost:4321` dan demo di `127.0.0.1:4322`.
2. Klik **Masuk** di navbar atau buka [Masuk akun uji](http://localhost:4321/id/masuk) atau [Test account sign-in](http://localhost:4321/en/login). Isikan **Alamat email** dan **Kata sandi** dari berkas privat `.local/akun-uji.txt`. Halaman masuk staf juga membuka formulir ini. Galeri tetap terbuka tanpa akun.
3. Pilih **Keluar** di dasbor sebelum mencoba akun lain. Untuk memeriksa dua pelaku sekaligus, gunakan profil browser berbeda. Dua tab biasa berbagi sesi.
4. Tekan Ctrl+C untuk menutup pratinjau. Jika tidak ada proses lain yang memakai basis data lokal, jalankan `npm run sandbox:stop`. Mulai ulang pratinjau setelah 24 jam untuk membuat ulang identitas staf sementara. Sesi staf berlaku paling lama 15 menit. Sandi dibaca dari berkas privat saat server dimulai. Sandi enam digit dapat diatur di berkas tersebut khusus untuk simulasi lokal.

| Akun uji | Yang bisa dilihat |
| --- | --- |
| `free@example.test` | Buka contoh papan dari Ringkasan, lihat galeri gratis, lalu periksa Profil dan Langganan. Papan pribadi memerlukan Pro. |
| `pro@example.test` | Buka **Papan proyek**. Bandingkan Jurnal perjalanan dan Interaksi halaman produk, ubah urutan pola, lalu unduh brief. Hanya ekspor pribadi yang memuat catatan privat. |
| `expired@example.test` | Periksa tanggal akhir masa baca. Buka papan Interaksi halaman produk dan ekspor JSON. Lihat pengajuan di **Pengembalian dana**. Penyuntingan terkunci. |
| `support@example.test` | Baca tiket tagihan yang sudah ditugaskan, lihat antrean terbuka, tiket profil yang ditutup, serta ringkasan per topik. Ambil tiket sebelum membaca pesannya. |
| `finance@example.test` | Lihat laporan simulasi dan ganti kanal. Periksa pengajuan dari mantan Pro, kasus selisih pembayaran dan transaksi yang belum dicocokkan di **Rekonsiliasi**. |
| `review-finance@example.test` | Buka **Menunggu keputusan** untuk pengajuan refund Rp12.000 dan pencocokan transaksi. Pilih Batal sebelum menyimpan untuk mempertahankan latihan. |
| `editor@example.test` | Saring katalog menurut teknologi, bahasa dan kategori. Pilih **Ajukan revisi untuk ditinjau**, tentukan cakupan, isi dua contoh hash dan tinjau usulan. |
| `review-release@example.test` | Bandingkan bukti galeri yang lengkap dan pengajuan akun tanpa bukti valid. Persetujuan tidak menerbitkan situs. |
| `access@example.test` | Di **Kelola pengguna**, cari pelanggan dan periksa akses masuk. Di **Menunggu keputusan**, periksa calon editor yang diajukan B. Usulan sendiri untuk calon staf dukungan memerlukan pemeriksa lain. |
| `access-2@example.test` | Bisa mengelola pelanggan dan memeriksa usulan A untuk calon staf dukungan. Untuk latihan baru, pilih **Hak akses staf**, **Isi ID calon staf**, tentukan tugas, lalu minta A memeriksa usulan tersebut. |
| `auditor@example.test` | Pilih filter perubahan akses, buka Riwayat sasaran dan cocokkan bukti. |
| `owner@example.test` | Buka **Ringkasan bisnis** untuk membaca angka simulasi 7, 30 dan 90 hari. Coba pencarian dan buka demo di Galeri untuk mengisi statistik. |

Setiap menu membuka satu bagian. Di ponsel, pilih nama bagian pada menu di bawah identitas akun. Tombol Kembali dan Maju mengikuti riwayat menu. Klik label ID ringkas pada tabel staf untuk membuka nilai lengkap. Di laporan, pilihan kanal menyaring tabel dan tiga antrean kerja. CSV selalu berisi seluruh kanal.

**Cara mencoba tanpa mengubah data.** Tinjau usulan lalu pilih **Batal** atau tekan Escape pada formulir keputusan akses dan rilis. Tombol pengisian contoh di simulasi membuat nilai rekaan tanpa mengirim formulir. Gunakan bukti asli yang dapat diperiksa dalam operasi nyata. Persetujuan pengembalian dana hanya mencatat keputusan. Simulasi tidak mentransfer uang.

Data pelanggan dan keputusan latihan tersimpan di PostgreSQL lokal. Tabel menggambarkan kondisi awal. Usia langganan terus berjalan dan keputusan dapat mengurangi isi antrean. Dua pembeli tambahan khusus latihan tidak memiliki akun masuk interaktif. Identitas staf sementara dan usulan rilis serta akses disiapkan ulang saat server dimulai. Selesaikan latihan antarpemeriksa dalam satu sesi server. Jangan mencabut akses akun yang masih dipakai untuk latihan.

Di `npm run preview:roles`, **Masuk dengan Google** langsung membuka dialog simulasi. **Masuk dengan kode email** membuka formulir untuk alamat `@example.test`. Kode tersedia di kotak masuk uji di halaman berikutnya. Pilih **Masuk dengan kata sandi** untuk kembali ke akun peran. Kedua simulasi terpisah dari akun peran.

Jika halaman hanya menampilkan Google, pratinjau yang aktif adalah `npm run preview:google`. Hentikan dengan Ctrl+C, jalankan `npm run preview:roles` lalu muat ulang halaman. Google asli dan produksi tidak menerima sandi uji.

**Batas keamanan.** Hanya peluncur ini yang memasang rute uji. Jangan meneruskan port, memasang tunnel, atau menyertakan direktori `.local` dalam distribusi. Daftar sandi hanya dapat dibaca pemilik berkas. Peluncur membuat sandi acak saat berkas belum tersedia. Verifikasi memakai hash Better Auth di memori. Server menentukan akun dan mandat, menolak kolom peran dari browser, membatasi percobaan serta menggunakan sesi pelanggan dan staf terpisah. Identitas staf yang dicabut tidak memperoleh identitas baru dengan masuk kembali pada proses yang sama. Simulasi tidak menggantikan MFA, broker atau persetujuan rilis produksi.

Di terminal lain, `npm run test:roles` memeriksa keadaan awal dan akses akun. Gunakan `npm run test:workspace` sebelum mengubah data latihan untuk memeriksa menu, isi contoh, keyboard, ukuran layar, dan aksesibilitas. Beri jeda satu menit antar pengujian untuk batas masuk lokal. Jangan menjalankan `test:staff`, `staff:sandbox` atau `test:refunds` bersama pratinjau ini karena soket staf dipakai bersama.

### Percobaan lokal dengan kode sekali pakai

Gunakan salinan kerja untuk pengujian dan basis data lokal khusus data rekaan. Ikuti [prasyarat](pengembangan.md), termasuk versi Node proyek, PostgreSQL dan dua origin lokal. Jangan salin rahasia atau data produksi. Gunakan hasil build terbaru. Jika belum ada, jalankan `npm run build`.

1. Terminal pertama menjalankan `npm run sandbox:start` untuk menyiapkan basis data dan migrasi, kemudian `GUIDE_STAFF_PORTAL=sandbox GUIDE_SUPPORT=on npm run preview:sandbox`.
2. Terminal kedua menjalankan `npm run staff:sandbox`. Ketik tugas dari tabel di bawah. Gunakan kode di terminal lokal dalam lima menit. Satu kode hanya untuk satu login. Gunakan profil browser yang berbeda untuk pelaku berbeda. Setiap penerbitan menciptakan identitas uji baru.
3. Gunakan akun rekaan di domain `@example.test` untuk alur pelanggan. Selesaikan pesanan melalui simulasi di profil yang sama. Gunakan hash berkas bukti sintetis untuk percobaan keputusan. Jangan tempel isi berkas atau kode rahasia ke kolom bukti.
4. Keluar dari ruang staf dan akun secara terpisah. Ketik `exit` pada terminal staf. Hentikan pratinjau dengan Ctrl+C, lalu jalankan `npm run sandbox:stop`. Jejak keputusan dan data bisnis uji tetap berada di basis data lokal. Penutupan normal membersihkan login PostgreSQL sementara yang dibuat broker.

Jika portal mati atau broker tidak terhubung, periksa konfigurasi serta keberadaan proses. Jangan membuka soket ke internet atau memindahkan kredensial pengelola ke proses web. Jangan menjalankan broker interaktif bersamaan dengan `test:staff` pada salinan yang sama.

## Alur yang tersedia

### Pelanggan

- **Ringkasan, profil dan keamanan.** Status paket, pemberitahuan, nama tampilan 1–80 karakter, metode masuk, pengaitan Google dan keluar dari seluruh sesi pelanggan. Perubahan nama tidak menyentuh alamat email, paket atau hak staf.
- **Papan dan data proyek.** Buat dan kelola pilihan, catatan privat, brief, tautan dan pencabutan sesuai hak Pro. Setelah berakhir, ikuti masa baca dan ekspor. Ekspor data dan permintaan penghapusan proyek memiliki alur tersendiri. Permintaan penghapusan proyek tidak menghapus identitas maupun bukti tagihan.
- **Langganan dan pembayaran.** Pilih periode 1, 6 atau 12 bulan. Tinjau nominal dan syarat sebelum membeli. Buka pesanan yang ada jika pengalihan terputus. Perpanjangan otomatis hanya dalam simulasi. Menghentikan perpanjangan dan membatalkan pesanan belum lunas memiliki dampak berbeda dari pengembalian dana.
- **Refund.** Buka [Pembayaran](http://localhost:4321/id/akun#history), pilih pesanan lunas, tentukan nominal IDR penuh atau sebagian dan alasan, kemudian konfirmasi. Verifikasi ulang bila sesi mencapai 15 menit. Pantau hingga 50 kasus terbaru di [Pengembalian dana](http://localhost:4321/id/akun#refunds). Untuk keberatan, simpan nomor kasus dan gunakan kontak tagihan. Jangan kirim nomor kartu, OTP, kata sandi atau tautan privat.
- **Pemulihan.** Permintaan identik memakai kunci yang sama saat mencoba lagi. Jika hasil belum jelas, baca status pesanan atau pengajuan sebelum mengulang. Server mengunci pemilik dan pesanan, memeriksa status serta sisa nilai. Kasus pemeriksaan terbuka, pengajuan menunggu dan nominal berlebih menahan pengajuan baru.

### Enam tugas staf

| Kode terminal | Kegiatan yang dapat dicoba | Kendali |
| --- | --- | --- |
| `support` | Tinjau antrean terbuka atau ditutup, ambil tiket, baca, tutup dengan alasan, buka kembali. Ringkasan menampilkan jumlah terbuka, belum ditugaskan dan waktu tertua per topik | Isi dan alamat balasan baru terbuka bagi petugas yang mengambil tiket. Pengiriman balasan dan eskalasi formal masih melalui kanal operator |
| `finance` | Laporan dan CSV, pengajuan refund, kasus pembayaran dan antrean transaksi tanpa settlement | Periksa laporan penyedia sebelum mengusulkan. Tidak bisa menyetujui, menandai transaksi lunas atau mentransfer uang |
| `reviewer-finance` | Tugas pemeriksa dengan mandat keuangan. Periksa laporan, transaksi, bukti pengusul dan nominal. Setujui atau tolak pengembalian dana dengan alasan. Periksa usulan settlement dan penyelesaian kasus | Harus berbeda dari pengusul. Bukti keputusan refund harus berbeda. Tanpa mandat rilis |
| `editor` | Cari ID, nama dan revisi. Saring kategori, teknologi dan bahasa. Periksa asal aset, ajukan hash artefak, cakupan dan bukti | Kode dan draf tetap di sumber berversi. Editor tidak menerbitkan sendiri |
| `reviewer` | Tugas pemeriksa dengan mandat rilis. Periksa artefak dan bukti, lalu setujui atau tolak | Tidak memperoleh akses ke keuangan. Persetujuan tidak menjalankan deployment |
| `access` | Kelola akses masuk pelanggan. Lihat daftar staf, usulkan pemberian tugas, tinjau usulan pengelola lain dan cabut hak staf | Untuk pemberian hak staf, penerima, pengusul dan pemeriksa harus berbeda. Login staf disiapkan administrator basis data. Pemberian hak berlaku 30 hari |
| `auditor` | Telusuri log berdasarkan tanggal, aktor, tindakan atau ID dan cocokkan referensi bukti | Hanya baca. Tidak dapat mengubah log atau melihat isi papan |
| `owner` | Baca ringkasan pelanggan, bisnis, galeri, bantuan dan aktivitas tim | Angka agregat tanpa daftar akun atau tindakan operasional |

Terdapat dua mandat terpisah untuk satu tugas pemeriksa. Pengelola akses tidak menjadi administrator serba bisa. Pemilik usaha dapat diberi akses baca ke [laporan agregat](rekomendasi-ruang-staf.md). Tidak ada akun istimewa bawaan.

### Kelola pengguna

Masuk sebagai salah satu pengelola akses. Buka [Kelola pengguna](http://localhost:4321/id/admin#customers) atau [Manage users](http://localhost:4321/en/admin#customers).

1. Cari sebagian nama, alamat email lengkap atau ID pengguna. Filter berdasarkan Gratis, Pro aktif, Mantan Pro atau akses ditangguhkan. Satu halaman memuat paling banyak 20 pelanggan. Status Pro mengikuti kanal pembayaran aktif. Mantan Pro mencakup pengguna yang masa bacanya sudah berakhir.
2. Pilih **Lihat detail**. Cocokkan ID dengan laporan pengguna. Alamat asli disamarkan, alias lokal berakhiran `@example.test` ditampilkan utuh. Ada tanggal pendaftaran, hubungan Google, jumlah sesi aktif dan status akses. Sesi aktif menghitung sesi yang belum kedaluwarsa, bukan jumlah perangkat fisik.
3. Pilih **Akhiri semua sesi** bila masih ada sesi aktif, **Tangguhkan akses** untuk memblokir login, atau **Pulihkan akses** setelah peninjauan. Periksa dampak, alasan dan SHA-256 bukti sebelum mengonfirmasi. Dalam simulasi lokal, tombol **Isi contoh uji** mengisi nilai latihan. Escape membatalkan sebelum pengiriman. Jika status sudah berubah, batalkan dan muat ulang data.
4. Gunakan `demo-refund@example.test` untuk latihan tangguhkan dan pulihkan tanpa mengganggu sesi pengguna interaktif. Status ditangguhkan tersimpan saat server dimulai ulang. Pulihkan setelah latihan. Pengguna perlu masuk kembali. Papan, pesanan, data pembayaran dan hak staf tidak diubah.

**Perhatian untuk pelanggan berbayar.** Penangguhan hanya membatasi login. Tagihan, perpanjangan yang disepakati dan masa akses tetap berjalan. Sediakan jalur dukungan untuk pembatalan, keberatan atau pengembalian dana saat pelanggan tidak bisa masuk. Perubahan akses pelanggan dilakukan satu pengelola dengan bukti. Pemberian peran staf tetap membutuhkan pengelola lain.

**Risiko dan kendali.** Risiko utama ialah pengelola salah memilih pelanggan, pihak lain membuka data pelanggan, sesi diterbitkan bersamaan dengan penangguhan atau keputusan lama menimpa keputusan baru. Server memeriksa mandat aktif dan bukti MFA untuk operasi, membatasi kolom hasil, mengunci akun saat pencabutan dan memeriksa versi sebelum menulis. Pembuatan sesi di database menolak akun yang sedang ditangguhkan. Audit mencatat aktor, operasi, waktu, ID sasaran serta kode alasan dan referensi bukti untuk perubahan. Pencarian tidak menulis kata kunci ke log audit. Pengelola tidak bisa mengambil token, membaca catatan proyek, mengganti email, menghapus pelanggan, atau mengaktifkan Pro melalui menu ini.

**Penerapan.** Terapkan [migrasi 016](../scripts/migrations/016-customers.sql) dan [017](../scripts/migrations/017-workspaces.sql) beserta izin runtime sebelum memakai versi aplikasi ini. Perbarui broker produksi untuk mengenali operasi `customers`, `customer`, `customer-signout`, `customer-suspend` dan `customer-resume`. Uji dengan identitas dan bukti MFA terpisah. Bila perlu mundur, nonaktifkan portal staf, pertahankan tabel dan pemicu sesi agar pembatasan tetap berlaku. Jangan mengubah checksum migrasi. Periksa dampak pada akun dan pemulihan cadangan sebelum perubahan produksi.

**Uji lokal.** Saat `preview:roles` siap, jalankan `npm run test:customers`. Uji memakai akun sintetis terpisah yang dibersihkan sesudahnya. Riwayat audit tetap tersimpan. Uji SQL `npm run test:operations` memakai transaksi dengan rollback. [Rekomendasi ruang staf](rekomendasi-ruang-staf.md) membahas prioritas pengembangan berikutnya.

### Keputusan keuangan

1. Pengajuan `requested` langsung menahan nominal. Finance memeriksa kecocokan, memilih kasus dan menyerahkan hash bukti. Usulan `proposed` berlaku 24 jam. Usulan dari petugas yang tidak lagi bertugas atau kedaluwarsa kembali tersedia untuk diusulkan dengan bukti baru.
2. Pemeriksa keuangan mencocokkan rujukan, periode, nominal, ketentuan dan bukti. Penolakan `rejected` membebaskan reservasi. Persetujuan `approved` mempertahankan reservasi. Status ini belum menyatakan dana diterima. Hak Pro tidak diubah.
3. Untuk transaksi biasa, buka Rekonsiliasi dan daftar yang belum memiliki settlement. Hingga 50 pembayaran ditampilkan, mendahulukan yang belum diusulkan, lalu yang terlama. Cocokkan ID pembayaran, nominal, kanal dan bukti eksternal. Finance mengusulkan ID transaksi penyedia. Pemeriksa berbeda memutuskan. Kasus pembayaran yang memerlukan kecocokan hanya dapat dinyatakan selesai setelah bukti dan settlement cocok.
4. Laporan mencakup pesanan yang dibuka selama 30 hari terakhir, waktu akhir eksklusif. Pelanggan aktif dihitung pada saat laporan. Selisih terbuka mencakup semua periode. Tabel memakai WIB, CSV memakai UTC. Simulasi, uji dan live memiliki baris sendiri. Bedakan nilai bruto, refund disetujui dan pencairan. Sel kosong menyatakan data belum tersedia. Ekspor membaca ulang laporan dan dicatat sendiri.
5. Data keputusan ditahan untuk pemeriksaan. Pencairan penyedia, pembukuan bank, biaya, pajak, chargeback, penyesuaian hak dan pemberitahuan eksternal memerlukan kebijakan dan integrasi yang disahkan. Jangan memenuhi permintaan manual dengan mencatat transaksi fiktif.

### Batas antrean

Layar menampilkan hingga 24 pesanan lunas untuk kelayakan pengajuan, 50 pengajuan, 50 tiket atau 50 kasus per antrean, dan 100 usulan aktif. Daftar staf dan audit memiliki navigasi halaman. Ringkasan dukungan menghitung seluruh antrean terbuka. Sebelum volume tinggi, uji beban dengan distribusi nyata dan tambah penelusuran lintas halaman untuk antrean operasional yang dapat melampaui batas itu. Belum ada pelacakan SLA, balasan otomatis, CMS bebas, analitik kueri mentah atau konsol sengketa bank.

## Batas kepercayaan dan pemulihan

| Ancaman | Kontrol di aplikasi | Bukti yang masih diperlukan |
| --- | --- | --- |
| Akses lintas akun, peran palsu, sesi lama | Pemilik dari sesi, transaksi, daftar parameter terbatas. Staf memakai cookie terpisah, kaitan sesi, login PostgreSQL individu dan verifikasi tugas per operasi | Uji pencabutan IAM, MFA aktual dan rotasi kunci |
| Pemalsuan asal, replay dan kebocoran | POST asal sama, `X-Guide: 1`, JSON hingga 2 KiB untuk portal, cookie HttpOnly SameSite Strict, respons privat tanpa cache, pembatasan laju dan tanpa rahasia di URL | TLS, proxy tepercaya, pemantauan laju dan pemeriksaan log proxy |
| Persetujuan sendiri, pencairan ganda | Pemisahan tugas dan mandat, kunci transaksi, batas IDR, referensi unik, verifikasi keputusan independen | Latihan duplikasi dan sengketa pada kanal penyedia resmi |
| Salah publikasi atau penyingkapan data | Area privat noindex, muatan dinamis sesuai tugas, referensi bukti SHA-256, log tindakan sukses dan pemisahan sumber | Arsip audit eksternal tahan perubahan, kegagalan di luar transaksi SQL, peninjauan hak aset dan kebijakan retensi |

Rujukan kontrol mengikuti prinsip autentikasi, manajemen sesi, otorisasi, validasi masukan dan log OWASP ASVS. Belum ada penilaian kepatuhan independen.

### Kontrak broker

- Portal mati secara bawaan. `GUIDE_STAFF_PORTAL=sandbox` hanya untuk simulasi di loopback. Proses lokal memakai soket privat `.local/staff.sock` dan mensimulasikan verifikasi. Jangan menjalankannya di produksi.
- Mode terkelola memerlukan layanan akun produksi HTTPS, cakupan rilis selain galeri, `GUIDE_STAFF_PORTAL=on`, bukti `staffPortal` dan broker IAM tersendiri di `/run/hoverli/staff.sock`. Atur pemilik direktori dan izin soket khusus proses tepercaya. Web tidak memegang kredensial operator, migrator atau pemberi bukti MFA.
- Web mengirim POST JSON ke `/operate`. `login` menukar kode acak 32 byte base64url sekali pakai berlaku lima menit. Respons berisi `identity`, `token` acak 32 byte base64url dan `expiresAt` milidetik Unix maksimal 15 menit. `session` menerima token dan mengembalikan identitas serta kedaluwarsa yang sama. `logout` membatalkan token dan mengembalikan `ok`. Token mentah tidak dikirim ke JavaScript browser.
- Identitas mencakup `principal`, `duty`, `scope` yang boleh null, serta `since` dan `expires` berupa waktu ISO dengan zona. Sesi harus berakhir saat tugas berganti, diberikan ulang, dicabut atau kedaluwarsa. Jangan memperpanjang sesi dengan membaca data.
- Operasi lain mengirim `token`, `action`, `target`, `decision`, `evidence`. Hasil SQL dikembalikan sebagai `result`. Verifikasi MFA setiap operasi menggunakan [protokol transaksi](operasi.md#protokol-mfa). Broker harus memeriksa ulang identitas dan mandat dalam transaksi serta menolak perubahan sejak login. Bukti sensitif dimasukkan petugas. Operasi biasa memakai hash referensi permintaan. Jangan mencatat badan permintaan atau cookie.
- Kode galat 400 untuk masukan, 401 sesi, 403 izin, 409 konflik, 429 laju dan 503 layanan tidak tersedia. Batasi waktu, koneksi dan ukuran respons. Hentikan akses jika verifikasi gagal. Saat koneksi terputus, periksa hasil sebelum mencoba lagi.

### Migrasi dan penghentian

Cadangkan skema dan data. Uji pemulihan terisolasi dengan pesanan tertunda, reservasi dan riwayat. Terapkan migrasi berurutan melalui pemilik terpisah, termasuk [012](../scripts/migrations/012-refunds.sql) sampai [017](../scripts/migrations/017-workspaces.sql), kemudian periksa peran runtime dan jalankan tes. Jangan mengubah checksum migrasi terpasang. Mandat pemeriksa lama hanya mencakup rilis.

Jika terjadi insiden, matikan portal dan pesanan baru, cabut sesi dan hentikan mutasi yang terdampak. Pertahankan penerimaan callback sah dan bukti yang telah tercatat. Jangan kembali ke fungsi otorisasi lama yang menyatukan mandat. Gunakan versi aplikasi kompatibel dengan skema baru atau perbaikan maju, lalu cocokkan saldo dan jejak audit sebelum membuka akses.
