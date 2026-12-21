# Kapasitas layanan

[Uji beban statis](../tests/capacity.mjs) · [Pengaturan server](server.md) · [Temuan 10](../outputs/audit-sistem-2026-12-17/AUDIT.md#10-kapasitas-layanan-dan-cache-produksi-belum-terbukti)

## Pengukuran lokal

Gunakan Node sesuai `.nvmrc`, hasil build yang sama dengan [server](../scripts/serve.mjs) dan server lokal yang sudah aktif. Contoh untuk port alternatif berikut memakai origin lengkap tanpa jalur, kredensial atau query.

```sh
TEST_URL=http://localhost:4481 node tests/capacity.mjs
```

`TEST_URL` menerima HTTP atau HTTPS loopback dengan bawaan `http://localhost:4321`. Skrip tidak menyalakan server dan tidak mengirim permintaan ke API, akun, basis data, penyedia atau origin demo.

- Empat tahap menjalankan 1, 4, 12 dan 24 permintaan serentak. Masing-masing menargetkan 408 permintaan, sehingga satu putaran lengkap mencakup 1.632 permintaan. Setiap pekerja memulai permintaan baru segera setelah permintaan sebelumnya selesai.
- Dua belas kasus berulang 34 kali per tahap. Kasusnya halaman ID dan EN, galeri, robots.txt, CSS, JS, indeks, detail JSON, kartu, klip MP4 rentang byte 0–31, ZIP dan HEAD untuk poster. Respons normal harus 200. Klip harus 206 dengan isi dan rentang yang sesuai.
- Batas tiga detik per permintaan dan 120 detik untuk seluruh putaran. Jika satu tahap menghasilkan galat, tahap selanjutnya dibatalkan. Pengalihan, status tak sesuai, isi tak sesuai, Set-Cookie, cache privat, gangguan jaringan dan timeout dihitung sebagai galat. Eksekusi gagal bila ada galat atau target jumlah tidak tercapai.
- JSON keluaran mencatat permintaan aktual, galat per jenis, lama pengujian, jumlah permintaan selesai per detik termasuk galat serta p95 dan p99 keseluruhan dan per tahap. Latensi dihitung dari awal permintaan hingga seluruh isi diterima atau terjadi kegagalan, termasuk dekompresi bila ada. Persentil memakai peringkat terdekat ke atas. Permintaan yang belum dimulai tidak masuk sampel.

Hasil satu mesin mencakup kerja pembangkit beban dan server. Skrip ini tidak mengukur rasio cache CDN, biaya, kinerja lintas wilayah atau pengalaman pengguna nyata.

## Usulan uji staging

1. Setelah izin, siapkan staging terisolasi dengan dua origin HTTPS dan sedikitnya dua replika layanan utama. Bekukan pasangan revisi situs dan demo. Simpan manifes beserta hasil pemeriksaan indeks, ZIP, CSP iframe dan kebijakan cache. Pakai data sintetis. Tetapkan batas biaya dan durasi sebelum memulai.
2. Pakai pembangkit beban khusus staging yang disetujui. Pertahankan batas loopback pada skrip lokal. Catat kondisi tanpa beban. Ulangi profil statis dari wilayah yang disepakati, tambahkan permintaan demo, runtime dan font dari origin kedua. Ukur kedua origin secara terpisah. Uji kuota API secara terpisah agar hasil beban statis tidak bercampur dengan pembatasan laju.
3. Naikkan konkurensi melalui 1, 4, 12 dan 24 per pembangkit. Ulangi saat cache dingin dan hangat menggunakan ruang cache staging khusus. Pada beban stabil, keluarkan satu replika dari penyeimbang beban, hentikan dengan SIGTERM dan ukur jeda sampai layanan pulih. Kembalikan replika setelah lolos pemeriksaan kesiapan.
4. Simpan revisi, waktu, wilayah, konkurensi, p95, p99, jumlah dan jenis galat, permintaan per detik, CPU, memori, antrean koneksi, transfer keluar, rasio HIT terhadap HIT + MISS, proporsi BYPASS serta biaya aktual. Periksa bahwa sesi, penagihan dan tautan privat selalu melewati cache bersama. Catat lama pemulihan serta apakah permintaan aktif selesai.
5. Sepakati ambang dengan pengelola. Usulan awal untuk respons statis ialah p95 di bawah 1.000 ms, p99 di bawah 2.000 ms dan galat di bawah 1% dalam jendela lima menit per origin. Hentikan kenaikan jika ambang atau batas biaya terlampaui. Hentikan segera bila terjadi paparan data, perbedaan revisi atau hilangnya integritas. Hasil uji lokal tidak menetapkan ambang produksi.

## Alarm dan pemulihan

1. Pantau latensi dan galat kedua origin, status probe, timeout, rasio cache dan selisih revisi. Pisahkan alarm kuota 429 dari 5xx. Uji pengiriman alarm sintetis, catat waktu diterima, pengakuan petugas dan waktu pulih. Gunakan hanya metrik agregat serta ID revisi dan permintaan. Jangan kirim URL bertoken, query, cookie, IP mentah, isi permintaan atau rahasia.
2. Saat alarm aktif, hentikan penambahan trafik. Bandingkan kedua origin dan replika. Keluarkan replika bermasalah bila kapasitas yang tersisa mencukupi. Jika muncul data privat dalam cache, nonaktifkan cache pada jalur terkait, batasi akses, singkirkan salinan terdampak dan ikuti prosedur insiden. Jangan menunggu jendela lima menit.
3. Jika rilis menjadi penyebab, kembalikan **pasangan artefak** terakhir yang lolos verifikasi dan kompatibel dengan skema aktif. Pertahankan aset revisi lama selama klien masih merujuknya. Validasi ulang HTML dan penunjuk versi. Jangan menimpa berkas immutable atau menghapus data untuk membatalkan migrasi.
4. Uji `/healthz` dan `/readyz` pada server utama, lalu periksa halaman dua bahasa, indeks, kartu, klip, ZIP, iframe, CSP, kode serta kecocokan revisi demo. Pulihkan trafik bertahap setelah semua pemeriksaan lolos. Pantau setidaknya satu jendela alarm. Catat hasil, biaya dan tindakan lanjutan. Kegagalan Pro harus tetap menyisakan akses ke galeri publik.
