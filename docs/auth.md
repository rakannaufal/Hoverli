# Akun Hoverli

[Acuan alur](../ALUR-PRO-V2.md) · [Konfigurasi server](../src/server/local.mjs) · [Verifikasi](../src/server/identity.ts) · [Penyedia](../src/server/auth-providers.ts) · [Migrasi 005](../scripts/migrations/005-identity.sql)

Implementasi tersedia untuk pengujian terisolasi. Aktivasi layanan nyata masih memerlukan persetujuan pengelola, domain dan kebijakan yang disahkan, akun penyedia, serta verifikasi pengiriman dan callback di lingkungan resmi. Gunakan basis data dan rahasia terpisah untuk tiap lingkungan.

## Mode dan konfigurasi

| Mode | Syarat | Perilaku |
| --- | --- | --- |
| Galeri | Bawaan, konfigurasi tidak lengkap, atau dua mode bertentangan | Status akun `disabled`. Galeri tetap dapat dibuka tanpa sesi. |
| Simulasi | `GUIDE_SANDBOX=1`, tanpa `GUIDE_AUTH`, origin HTTP localhost atau 127.0.0.1 dengan port | Alias rekaan `@example.test` terikat cookie browser. Kode tampak di kotak masuk uji. Kunci uji lama tetap berlaku untuk akun lama. Tidak menghubungi penyedia. |
| Google lokal | `npm run preview:google` dengan klien web khusus pengujian, satu alamat diizinkan dan Supabase uji | Menghubungi Google dan menyimpan akun uji di database. Hanya di `http://localhost:4321`. OTP, portal staf, pesanan, webhook dan permintaan refund dinonaktifkan. |
| Google dan Resend lokal | `npm run preview:providers`, pengaturan Google lokal dan kunci Resend khusus kirim | Pengirim uji `onboarding@resend.dev`. Hanya akun pemilik Resend yang sudah diizinkan dapat menerima kode. Pesanan, webhook, pengajuan refund dan portal staf tetap ditutup. |
| Penyedia eksternal | `GUIDE_AUTH=production`, `GUIDE_SANDBOX=0` dan semua pengaturan berikut | Pengiriman email nyata melalui Resend dan Google OIDC. Kunci uji, alamat `.test`, kotak masuk sintetis dan jam simulasi dinonaktifkan. Pembayaran memerlukan [konfigurasi terpisah](pembayaran.md). |

| Pengaturan server | Syarat |
| --- | --- |
| `PUBLIC_SITE_URL` | Origin HTTPS tanpa jalur. Host demo terpisah. Daftarkan `/api/auth/callback/google` persis pada origin ini di klien web Google. |
| `DATABASE_URL` | PostgreSQL aplikasi dengan pengguna, sandi, host, nama basis data. Gunakan TLS terverifikasi di luar loopback. Parameter yang diizinkan hanya `sslmode=verify-full`. |
| `BETTER_AUTH_SECRET` | Rahasia acak 32 byte atau lebih dalam base64url tanpa padding, panjang 43–128 karakter. Rotasi membatalkan cookie aktif serta proses autentikasi yang belum selesai. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Kredensial klien web Google untuk origin yang sama. Cakupan hanya `openid email`. |
| `RESEND_API_KEY`, `GUIDE_EMAIL_FROM` | Kunci khusus pengiriman dan alamat pengirim pada domain terverifikasi. Gunakan alamat tanpa nama tampilan. |
| `GUIDE_TERMS_VERSION` | Versi ketentuan yang berlaku saat pendaftaran. Pastikan isi kebijakan kedua bahasa disetujui sebelum versi diaktifkan. |

Simpan rahasia di pengelola rahasia server. Jangan menaruhnya di `PUBLIC_*`, kode, log, rekaman browser atau pelaporan galat. Pastikan HTTPS dan host yang diterima aplikasi sesuai origin terdaftar. Batasi akses ke server di belakang proksi tepercaya. Redaksi query string callback, isi permintaan, cookie dan header otorisasi di proksi, APM dan log. Gunakan kuota pengiriman dan alarm biaya di akun penyedia.

## Uji Google dengan Supabase khusus pengujian

1. Siapkan [database uji](aktivasi.md#2-supabase-postgresql). Gunakan enam login terpisah, Data API nonaktif, Enforce SSL aktif dan TLS terverifikasi hingga PostgreSQL. Jangan pakai kredensial produksi atau menyambungkan pratinjau ke data pelanggan.
2. Di Google Auth Platform proyek `hoverli`, gunakan audiens External dalam status Testing. Daftarkan penguji yang disetujui. Buat klien **Web application** terpisah dengan satu URI pengalihan persis `http://localhost:4321/api/auth/callback/google`. Alur melalui server memakai `openid email`, tanpa kunci API tambahan. Hindari memakai klien localhost di situs publik.
3. Di direktori privat `.local/providers/` (mode `0700`), simpan unduhan klien sebagai `google.json` dan satu baris `GUIDE_LOCAL_GOOGLE_EMAIL=<alamat-penguji>` dalam `google-local.env`. Siapkan `web.env` berisi `DATABASE_URL` milik `hoverli_app`, `GUIDE_PUBLIC_DATABASE_URL` milik `hoverli_public` di proyek dan host yang sama, `BETTER_AUTH_SECRET` dan `GUIDE_TERMS_VERSION`. Ketiga berkas harus milik pengguna yang menjalankan aplikasi dengan izin `0600`. Simpan CA resmi sesuai proyek sebagai `supabase-ca.crt`. Jangan menyalin isi berkas ke chat, log, direktori publik atau Git.
4. Gunakan Node 24, build lokal dengan origin bawaan lalu jalankan `npm run preview:google`. [Peluncur](../scripts/google-local.mjs) memeriksa proyek klien, callback, pemisahan peran, pembatasan Data API di tingkat SQL, RLS dan izin membuat tantangan OAuth. Setelah pemeriksaan, kredensial peran publik tidak diteruskan ke server pratinjau. Konfigurasi tidak lengkap menghentikan peluncur. Kredensial migrasi, email dan pembayaran tidak diteruskan ke aplikasi.
5. Buka [Daftar](http://localhost:4321/id/daftar) untuk akun baru atau [Masuk](http://localhost:4321/id/masuk) untuk akun terdaftar. Uji pembatalan, alamat berbeda, persetujuan ketentuan, masuk kembali dan keluar dari semua perangkat. Gunakan `localhost` secara konsisten. Cookie OAuth selalu Secure dan HttpOnly. Bila browser menolaknya, gunakan staging HTTPS.
6. Hentikan proses dengan Ctrl+C. Untuk mengakhiri percobaan, cabut akses penguji dan nonaktifkan klien uji di Google. Pertahankan isolasi data uji. Siapkan klien baru, origin HTTPS, domain pengirim terverifikasi dan rahasia terpisah untuk peluncuran publik.

### Pengiriman email khusus penguji

Gunakan akun Resend yang alamatnya sama dengan satu-satunya penguji. Simpan kunci khusus kirim dalam `.local/providers/resend.env` berizin `0600` dengan nama `RESEND_API_KEY`. Peluncur hanya memuat berkas ini pada `npm run preview:providers`. Jika izin domain khusus belum tersedia, jangan membuat kunci lintas domain tanpa persetujuan. Gunakan `npm run preview:google` untuk menguji Google secara mandiri.

Mode `providers-local` menolak alamat lain sebelum pembuatan tantangan, saat verifikasi kode dan sebelum pengiriman. Pemeriksaan yang sama berlaku pada callback Google dan sesi. Status akun mengirim penanda `localPreview` tanpa membocorkan alamat yang diizinkan. Data uji tetap tersimpan pada proyek Supabase pengujian. Jangan menggunakan pengirim bawaan Resend di situs publik. Setelah verifikasi DNS, buat kunci baru yang hanya boleh mengirim dari domain Hoverli dan cabut kunci uji.

## Ancaman dan kontrol

- **Pengambilalihan akun.** Pemilik diidentifikasi melalui ID internal. Akun hanya dibuat setelah verifikasi dan penerimaan versi ketentuan yang berlaku. Masuk tidak membuat akun. Setiap email dan subjek Google hanya boleh terkait dengan satu pemilik. ID penerbit Google bersifat tetap. Perubahan alamat atau benturan identitas memerlukan pemulihan, tanpa penggabungan otomatis.
- **Pemalsuan callback.** Better Auth membangun URL PKCE S256, menukar kode dan memverifikasi tanda tangan RS256, penerbit, penerima, usia token, masa berlaku dan nonce. Server menolak email yang belum diverifikasi. Cookie acak sementara mengikat satu state dengan pengalihan. Server mengonsumsi state sebelum pertukaran kode. Token Google tidak disimpan. Tujuan kembali dibangun dari parameter internal terbatas.
- **Kebocoran dan pengulangan OTP.** Enam digit acak, disimpan sebagai HMAC yang terikat tantangan. Kode berlaku lima menit, tiga percobaan, kirim ulang setelah 60 detik, proses maksimum sepuluh menit per tantangan. Kode lama dibatalkan saat kirim ulang. Server membatasi alamat dan sumber permintaan. Status permintaan kode tidak mengungkap apakah akun terdaftar. Respons produksi tidak memiliki properti `code`.
- **Perubahan metode.** Tautkan dan Lepas meminta kode baru untuk alamat pemilik dan sesi yang sama. Tautkan meminta bukti Google tambahan dengan email yang cocok. Server menolak sesi berbeda, sesi yang dicabut dan callback berulang. Setelah perubahan, sesi lama diganti. Email tetap tersedia untuk pemulihan.
- **Pencurian sesi dan CSRF.** Better Auth menerbitkan cookie sesi host-only, HttpOnly, Secure pada HTTPS, SameSite=Lax. Mutasi biasa memeriksa origin dan header khusus. Callback Google memiliki validasi state sendiri. Keluar dari semua perangkat mencabut sesi milik pemilik di server. Cookie navigasi hanya mengatur tampilan.
- **Kehabisan koneksi.** Satu transaksi memakai satu koneksi. Pembuatan pengguna dan profil terjadi bersama dalam transaksi yang dikunci per alamat. Better Auth membuka sesi setelah commit. Panggilan email dan Google berada di luar transaksi. Jika penerbitan sesi gagal, ulangi Masuk dengan bukti baru. Jika pengiriman gagal, tantangan itu dibatalkan agar permintaan baru dapat dilakukan.

## Migrasi dan pemulihan

1. Cadangkan data dan uji pemulihan terisolasi. Hentikan sementara mutasi akun. Jalankan migrasi Better Auth dan SQL berurutan melalui [skrip migrasi](../scripts/migrate.mjs) dengan peran migrasi. Jangan gunakan data simulasi sebagai pelanggan.
2. Migrasi 005 menambah tabel profil dan tantangan OAuth serta memperluas tantangan email. Tantangan lama tanpa hash kode harus diminta ulang. Verifikasi kendala unik, akses peran aplikasi dan pembersihan data kedaluwarsa. Jaga audit pengelola tanpa data login.
3. Jika terjadi masalah, nonaktifkan mode penyedia dan pertahankan galeri. Jangan menyalakan simulasi pada host publik. Simpan profil yang sudah berhasil dibuat. Pulihkan snapshot ke basis data terisolasi dan cocokkan perubahan setelah snapshot sebelum beralih. Cabut sesi dan ganti rahasia bila ada indikasi kebocoran.

## Matriks pemeriksaan

| Perintah dari akar proyek | Bukti yang dicari |
| --- | --- |
| `npm test -- tests/auth.test.ts` | Konfigurasi tertutup, TLS, PKCE dan JWT yang ditandatangani secara lokal. Penolakan tanda tangan, nonce, penerbit, penerima, verifikasi email dan waktu yang salah. Respons gagal Resend memakai transport tiruan. |
| `npm run test:runtime` | Jalankan pada PostgreSQL sandbox sementara. [Uji khusus Google lokal](../tests/google-local-integration.test.ts) memakai token bertanda tangan lokal. Memeriksa alamat yang ditolak sebelum pembuatan akun, pembatasan metode, callback sekali pakai, sesi dan pencabutan. |
| `GUIDE_AUTH_FIXTURE=1 npm test -- tests/auth-integration.test.ts` | Hanya pada salinan terisolasi dengan PostgreSQL uji hasil migrasi di `.local/socket`. Transport tiruan, dua cookie sesi untuk satu pemilik, persetujuan, anti-replay, pergantian sesi saat menautkan, dan pencabutan semua sesi. |
| `GUIDE_SANDBOX=1 node tests/auth-concurrency.mjs` | Server simulasi terisolasi, jendela laju terpisah. Tiga gelombang Google dan satu email, masing-masing delapan pendaftar. Periksa respons, latensi maksimum, sampel tunggu kunci, koneksi menganggur dalam transaksi, profil dan sesi. |
| `npm run test:identity` dan `npm run test:journeys` | Simulasi lokal, batas percobaan, kedaluwarsa, pemulihan akun lama, konflik tab dan tujuan setelah verifikasi. |
| `node tests/auth-ui.mjs` | Pratinjau loopback, API tiruan, tata letak ID 320 px dan EN 1.440 px, interaksi, axe dan tangkapan di `test-results/auth-ui/`. |
| Uji integrasi resmi setelah izin | Domain dan klien Google terdaftar, akun uji resmi, email diterima, pembatalan di penyedia, penolakan replay, pencabutan akses di perangkat lain, penyaringan log, pemulihan dan beban puncak yang disepakati. |

Hasil lokal hanya mewakili lingkungan yang diuji. Tes delapan permintaan bukan ukuran kapasitas produksi. Perlu uji lanjutan untuk latensi nyata, antrean pool tiap proses, kegagalan satu replika dan batas kuota penyedia.
