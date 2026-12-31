# Server Node

[Server utama](../scripts/serve.mjs) · [Pratinjau lokal](../scripts/start.mjs) · [Operasi dan persetujuan rilis](operasi.md)

## Dua origin untuk satu rilis

1. Bangun artefak dengan `npm run build`. Tetapkan `PUBLIC_SITE_URL` dan `PUBLIC_PREVIEW_URL` sebelum build. Pertahankan **kedua origin persis sama** saat menjalankan artefak. Keduanya wajib HTTPS di luar loopback dan memakai nama host berbeda.
2. Untuk pratinjau lokal, gunakan `npm run preview`. Contoh pasangan alternatif ialah `PUBLIC_SITE_URL=http://localhost:4481` dan `PUBLIC_PREVIEW_URL=http://127.0.0.1:4482`. Terapkan di terminal build, pratinjau dan pengujian. Setel `TEST_URL` ke alamat situs yang sama saat menguji. Perintah pratinjau hanya melayani loopback.
3. Untuk layanan terkelola, bekukan keluaran build dan seluruh masukan [pemeriksaan rilis](../scripts/release.mjs) dan [inventaris hak](../scripts/rights.mjs). Simpan struktur direktori yang sama di area privat, termasuk `dist/`, `.preview/`, `.generated/`, `public/`, `examples/art/`, sumber komponen dan gaya yang diperiksa, skrip, migrasi, lockfile serta dependensi runtime. Menyalin `dist/` saja akan menggagalkan pemeriksaan awal. Jangan mengekspos akar repositori, berkas bukti, rahasia atau folder internal.
4. Setelah persetujuan, gunakan `npm start` untuk server utama dengan variabel dari pengelola konfigurasi. Jalankan layanan demo dengan `npm run start:demo` melalui proksi HTTPS secara terpisah dari `.preview/` revisi yang sama. Terapkan daftar jalur, tipe berkas, izin font, CSP, `frame-ancestors` dan `sandbox allow-scripts` seperti pada [peladen demo](../scripts/frames.mjs). Saat pemulihan, kembalikan kedua origin ke versi terakhir yang masih disetujui dan kompatibel dengan skema aktif.

## Pemeriksaan sebelum server terkelola menerima trafik

Semua cakupan memakai `GUIDE_SANDBOX=0`, `GUIDE_SUPPORT=on`, `GUIDE_PUBLIC_DATABASE_URL` dengan TLS dan `GUIDE_QUOTA_KEY` tersendiri. Untuk Supabase, `GUIDE_SUPABASE_PROJECT` wajib cocok dengan ID proyek pada koneksi. Jangan sertakan variabel pengujian peran, penguji lokal, atau pengecualian verifikasi TLS. Koneksi publik menangani kuota bersama, penerimaan tiket dan pemeriksaan persetujuan. Untuk rilis dengan akun, peran aplikasi dan peran publik memakai basis data yang sama dengan pengguna berbeda. Rahasia migrator, operator, retensi dan laporan transaksi harus tetap di luar proses web.

| `GUIDE_RELEASE` | Layanan |
| --- | --- |
| `gallery` | Galeri dan bantuan. Kosongkan konfigurasi akun dan pembayaran. Tetapkan `GUIDE_ORDERS=off`. |
| `accounts` | Aktifkan [identitas](auth.md) dengan `GUIDE_AUTH=production`, tanpa pembayaran. Tetapkan `GUIDE_ORDERS=off`. |
| `manual-test` | Identitas aktif, akun uji khusus dan [DOKU Sandbox](aktivasi.md) dengan `DOKU_MODE=test`. |
| `manual-live` | Pembayaran satu kali dengan `DOKU_MODE=live`. Memerlukan persetujuan transaksi nyata dan bukti rekonsiliasi. |

Untuk dua cakupan pembayaran, mulai dengan `GUIDE_ORDERS=off`. Aktifkan pesanan hanya setelah izin dan verifikasi lingkungan tujuan. Pertahankan konfigurasi penyedia saat menjeda pesanan baru agar callback dan penyelesaian pesanan lama tetap berfungsi.

1. Jalankan `npm run release:hash` dan buat [inventaris hak](inventaris-hak.md) dari revisi yang sama. Gunakan `GUIDE_RELEASE=gallery` untuk galeri gratis pada tahap build, inventaris, pendaftaran bukti dan server. Cakupan lain juga wajib konsisten. Cocokkan dengan bukti persetujuan per aset dan hasil pengujian.
2. Sediakan `GUIDE_RELEASE_EVIDENCE` berisi jalur berkas JSON privat yang mengikat kedua origin, cakupan, hash artefak, hash inventaris, masa berlaku hingga 30 hari, bukti tiap persyaratan dan seluruh merek. Editor dan peninjau berbeda perlu menyetujui revisi dan isi berkas yang sama melalui [operasi](operasi.md).
3. Jalankan `npm run release:check`. Untuk origin di luar loopback, `npm start` mengulang pemeriksaan sebelum membuka listener. Jika gagal, tahan rilis dan cocokkan konfigurasi, izin basis data, bukti serta masa berlaku. Ulangi pemeriksaan sesudah perubahan. Kelulusan pemeriksaan teknis tidak memvalidasi isi dokumen izin secara hukum.

## Batas kepercayaan

`HOST` berupa alamat IP bind atau `localhost` dan `PORT` berupa angka 1–65535. Bawaan bind di `localhost` dengan port eksplisit origin atau 4321. Port internal seperti 8080 dapat berbeda dari port publik 443. Nama host serta port dalam header HTTP `Host` harus persis cocok dengan `new URL(PUBLIC_SITE_URL).host`. Satu host saja. Origin loopback hanya boleh bind di loopback. Simulasi tidak boleh aktif pada domain publik.

- Untuk TLS langsung, isi `SERVER_CERT_PATH` serta `SERVER_KEY_PATH`. Lindungi kunci dari pengguna lain. Tanpa proksi tepercaya, header penerusan dari klien dibuang agar tidak dapat mengubah alamat untuk kuota.
- Untuk terminasi TLS pada proksi, tetapkan `GUIDE_TRUSTED_PROXY_IP` ke **satu IP** peer TCP. Batasi akses jaringan ke peer ini saja. Pakai jaringan internal terisolasi atau TLS juga ke origin. Node menolak koneksi dari peer lain. Proksi wajib menghapus setiap header penerusan masukan dan **menimpa** `Host` dengan host kanonis, `X-Forwarded-Proto` dengan `https` serta `X-Forwarded-For` dengan tepat satu alamat klien terverifikasi. Jangan menambahkan alamat ke rantai dari klien. Jika disertakan, `X-Forwarded-Host` harus sama dengan host publik. Aplikasi merekonstruksi tiga header ini sebelum diteruskan ke Astro.
- Tolak nama host lain dan HTTP publik di titik masuk, sebelum meneruskan ke Node. Terapkan pembatasan laju dan jumlah koneksi di sana. Proksi yang salah menetapkan IP memungkinkan pemalsuan identitas kuota atau menyatukan semua pengunjung dalam satu jatah. Uji satu IP pada dua replika dan IP kedua di staging. Uji `429`, `Retry-After`, serta ketersediaan akun saat kuota katalog habis.

## Operasi dan pemantauan

`GET` dan `HEAD` ke `/healthz` serta `/readyz` memerlukan host dan header yang sama dengan lalu lintas pengunjung. Keduanya mengirim `no-store`. Pemeriksaan pertama menunjukkan proses hidup. Pemeriksaan kedua menunjukkan handler dimuat dan listener menerima permintaan. Ketika berhenti, permintaan kesiapan yang masih mencapai handler mendapat 503. Koneksi baru dapat langsung ditolak setelah listener ditutup. Pantau PostgreSQL, demo, OTP dan pembayaran secara terpisah agar gangguan Pro tidak menghentikan galeri.

Batas per proses meliputi 1.024 koneksi serentak, 1.000 permintaan per socket, 16 KiB header, 8.192 karakter target, dan 384 KiB isi deklaratif. Astro membatasi isi yang dibaca sebagai aliran. Endpoint memiliki batas masing-masing. Terapkan batas isi yang sama atau lebih kecil di proksi, termasuk untuk transfer bertahap. Batas waktu header 10 detik, penerimaan permintaan 15 detik, socket tanpa aktivitas 30 detik dan keep-alive 5 detik. Saat `SIGTERM` atau `SIGINT`, proses berhenti menerima koneksi dan menunggu permintaan aktif paling lama sepuluh detik. Timeout memaksa penutupan dengan kode keluar 1.

Log penyelesaian mencatat kelas rute, status dan ID permintaan yang valid bila tersedia untuk 5xx, 429 dan kesalahan autentikasi. Pesan konsol galat bawaan adapter yang bisa memuat URL diganti kategori runtime dan tingkat keparahan. Redaksi juga wajib di CDN, proksi, pengumpul log dan APM. Jangan rekam alamat IP mentah, URL, query callback, token berbagi, cookie, isi permintaan atau kredensial. Uji penerimaan alarm dengan data sintetis. Belum ada bukti penerimaan oleh operator atau pemulihan lintas mesin dari tes server ini.

## Cache dan rentang

CSP halaman berasal dari Astro. Server menambahkan kebijakan cadangan yang ketat, `nosniff`, `no-referrer`, pembatasan kemampuan browser dan penolakan framing. HTTPS mengaktifkan HSTS setahun untuk host utama. Pastikan sertifikat bisa diperbarui sebelum aktivasi.

Kompresi hanya untuk GET statis yang aman. Astro menangani ETag, If-None-Match dan rentang byte. Cache publik setahun dengan `immutable` hanya berlaku untuk respons berkas statis 200, 206 atau 304 dengan sidik nama aset `/_astro/` atau hash konten JSON indeks, versi, pilihan, entri dan kamus. HTML, kartu, ZIP dan klip tetap divalidasi ulang. Revisi sumber saja belum menjamin semua byte media ikut berganti. Lewati cache bersama untuk `/share/`, semua respons dengan Set-Cookie, API akun, pembayaran dan tiket. Jangan membiarkan cache CDN melewati kuota katalog JSON. Pertahankan Vary, Range, penanda validasi dan kebijakan cache origin.

## Verifikasi

- `npm run test:serve` tanpa `TEST_URL` memeriksa konfigurasi, proksi, alamat klien yang diterima Astro, penolakan Host ganda, kesiapan saat berhenti, redaksi dan pola cache tanpa membuka port.
- `TEST_URL=http://localhost:4481 npm run test:serve` juga memeriksa server lokal yang sudah berjalan dari hasil build yang sama, termasuk kompresi, 206, 304, 412, 416, cache privat dan probe.
- `TEST_URL=http://localhost:4481 npm run test:capacity` memeriksa [beban statis lokal](kapasitas.md). Pisahkan dari pengujian peramban dan basis data agar pengukuran tidak saling mengganggu.
- Sebelum rilis, uji TLS, proksi nyata, kedua origin, kuota lintas replika, penghentian di tengah transfer, cache CDN dingin dan hangat, serta pemulihan satu replika di staging terisolasi. Catat p95, p99, tingkat galat, rasio cache dan biaya. Tes lokal tidak mengukur kapasitas produksi.
