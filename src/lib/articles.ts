import { choose, routes, type Locale } from './shared'
import { siteName } from './brand.mjs'

export type Topic = 'faq' | 'privacy' | 'terms' | 'license' | 'help'
type Answer = [string, string, string, string?, string?]
export function articles(lang: Locale, topic: Topic) {
  const t = choose(lang),
    u = routes(lang)
  const titles = {
    faq: t('Pertanyaan umum', 'Frequently asked questions'),
    privacy: t('Kebijakan privasi', 'Privacy policy'),
    terms: t('Syarat penggunaan', 'Terms of use'),
    license: t('Lisensi contoh', 'Example license'),
    help: t('Bantuan langganan', 'Subscription help'),
  }
  const intro = {
    faq: t(
      'Mulai dari menemukan nama efek hingga mengelola langganan Pro.',
      'From finding the name of an effect to managing a Pro subscription.',
    ),
    privacy: t(
      'Pelajari apa yang tetap di perangkat dan apa yang tersimpan ketika Anda memakai papan uji lokal.',
      'Learn what stays on your device and what the local test service stores when you use boards.',
    ),
    terms: t(
      'Aturan untuk menggunakan galeri gratis, akun uji, dan simulasi Pro di lingkungan lokal.',
      'Rules for the free gallery, test accounts, and the Pro simulation in this local environment.',
    ),
    license: t(
      'Periksa hak penggunaan kode, ilustrasi, dan pustaka sebelum membawa contoh ke proyek lain.',
      'Check the terms for code, artwork, and libraries before taking an example into another project.',
    ),
    help: t(
      'Periksa status pesanan, perpanjang akses, atau hentikan tagihan berikutnya dari akun Anda.',
      'Check an order, extend access, or stop your next renewal from your account.',
    ),
  }
  const manage = t('Kelola langganan', 'Manage subscription'),
    account = u.account + '#subscription'
  const contact = u.contact + '?topic=billing',
    ask = t('Siapkan pertanyaan tagihan', 'Prepare a billing question')
  const questions: Record<Topic, Answer[]> = {
    faq: [
      [
        'search',
        t('Bagaimana mencari efek tanpa tahu namanya?', 'How do I find an effect without its name?'),
        t(
          'Coba “gambar diam teks jalan”. Pilih Pinned Section, lalu gulir di dalam contoh. Anda juga bisa menggabungkan filter seperti Gulir dan GSAP atau Tombol dan JavaScript. Pencarian menerima bahasa Indonesia dan Inggris.',
          'Try “fixed image scrolling text”. Choose Pinned Section and scroll inside the example. You can also combine filters like Scroll and GSAP or Button and JavaScript. Search accepts English and Indonesian.',
        ),
        u.gallery + '#search',
        t('Cari pola', 'Search patterns'),
      ],
      [
        'patterns',
        t('Bagaimana cara menemukan arti sebuah pola?', 'Where can I find a pattern definition?'),
        t(
          'Cari nama atau cirinya di Galeri. Buka tab Penggunaan untuk melihat arti, teknik dan contoh penerapan. Untuk istilah yang belum punya demo, pilih Kamus dan buka kartunya.',
          'Search the gallery by name or behavior. Open Usage for a definition, technique and use case. For terms without demos, select Glossary and open a card.',
        ),
        u.gallery,
        t('Buka galeri', 'Open gallery'),
      ],
      [
        'free',
        t('Apa yang gratis?', 'What is free?'),
        t(
          'Pencarian, pembanding, pemeriksaan satu area gambar, brief satu pola, demo, kode, ZIP latihan, panduan dan favorit lokal gratis tanpa akun. Pro menambahkan beberapa area, rekaman pendek, brief gabungan, papan dan presentasi.',
          'Search, comparisons, one image area, single-pattern briefs, demos, source, practice ZIPs, guides and local bookmarks are free without an account. Pro adds multiple areas, recording review, combined briefs, boards and presentations.',
        ),
        u.pro + '#compare',
        t('Bandingkan fitur', 'Compare features'),
      ],
      [
        'identify',
        t('Bisakah Hoverli mengenali referensi saya?', 'Can Hoverli identify a reference?'),
        t(
          'Di Galeri, buka Kenali pola. Pilih ciri atau periksa satu area gambar. Rekaman Pro memperkirakan interval gerak. Hasilnya berupa saran berdasarkan warna, susunan dan perubahan posisi. Bandingkan dengan demo atau ketik ciri lain untuk mengoreksi. Gambar dan video tidak membuktikan pustaka yang digunakan situs asal.',
          'Open Identify patterns in the gallery. Choose a clue or inspect an image area. Pro estimates movement intervals in recordings. Suggestions use color, layout and motion. Compare demos or type another clue to correct them. Images and videos cannot prove which library the original site used.',
        ),
        u.gallery + '#identify',
        t('Kenali pola', 'Identify patterns'),
      ],
      [
        'motion',
        t('Mengapa contoh tidak bergerak?', 'Why is an example still?'),
        t(
          'Periksa petunjuk di bawah contoh. Sebagian memerlukan aksi, sebagian berupa tata letak statis. Animasi pengamatan diputar satu kali saat terlihat. Minim gerak menampilkan langkah. Hemat data menunggu Muat demo. Jika pemuatan gagal, periksa koneksi lalu coba lagi.',
          'Check the instruction below the example. Some studies need input, while others demonstrate static layouts. Motion studies play once when visible. Reduced motion shows the steps. Data saver waits for Load demo. If loading fails, check your connection and retry.',
        ),
        u.detail('b105a'),
        t('Lihat animasi garis', 'See a line animation'),
      ],
      [
        'touch',
        t('Bagaimana mencoba efek gulir di ponsel?', 'How can I try a scroll effect on my phone?'),
        t(
          'Usap di dalam contoh. Gunakan Tampilan luas untuk ruang tambahan. Untuk kembali menggulir halaman, usap di luar contoh atau gunakan tautan Lewati contoh dengan keyboard. Kembali ke hasil membuka daftar semula.',
          'Swipe inside the example. Expand it for more room. To scroll the page, swipe outside the example or use the keyboard-accessible Skip example link. Back to results restores the list.',
        ),
        u.detail('a01a'),
        'Pinned Section',
      ],
      [
        'gsap',
        t('Bagaimana menjalankan kode GSAP?', 'How do I run a GSAP example?'),
        t(
          'Pilih GSAP di atas contoh, buka Kode, lalu unduh ZIP. Ikuti README.md di folder hasil ekstraksi. Jalankan npm ci --ignore-scripts sebelum membuka index.html. Versi HTML/CSS dapat langsung dibuka.',
          'Select GSAP above the preview, choose Code, and download the ZIP. Follow README.md in the extracted folder. Run npm ci --ignore-scripts before opening index.html. Plain HTML/CSS examples open directly.',
        ),
        u.detail('a01a', 'code', 'gsap'),
        t('Buka kode GSAP', 'Open GSAP code'),
      ],
      [
        'client',
        t('Bolehkah kode dipakai untuk proyek klien?', 'Can I use the code in a client project?'),
        t(
          'Izin yang tersedia mencakup latihan lokal. Hak komersial belum ditetapkan. Periksa LICENSE.txt pada versi yang diunduh dan ketentuan pustaka terkait.',
          'Current permission covers local practice. Commercial rights are pending. Check LICENSE.txt in your download and the terms of each library.',
        ),
        u.license,
        t('Periksa lisensi', 'Check the license'),
      ],
      [
        'saved',
        t('Di mana pilihan saya disimpan?', 'Where are my selections stored?'),
        t(
          'Favorit tersimpan di browser ini sampai dihapus. Papan Pro tersimpan dalam akun uji. Tautan hanya baca memuat pilihan dan alasan yang disetujui. Catatan privat hanya masuk ekspor pemilik.',
          'Bookmarks remain in this browser until removed. Pro boards belong to your test account. Read-only links show selected examples and their reasons. Only the owner’s export includes private notes.',
        ),
        u.privacy,
        t('Baca kebijakan privasi', 'Read the privacy policy'),
      ],
      [
        'access',
        t('Bisakah memakai Google dan email yang sama?', 'Can I use Google and the same email?'),
        t(
          'Masuk lewat kode lalu pilih Tautkan Google di Metode masuk. Konfirmasi dengan kode baru. Kedua cara memakai akun yang sama. Di sini Google dan kotak masuk merupakan simulasi yang terikat pada browser ini.',
          'Sign in by code, then select Link Google under Sign-in methods. Confirm with a fresh code. Both methods use the same account. Google and the inbox here are simulations tied to this browser.',
        ),
        u.account + '#methods',
        t('Metode masuk', 'Sign-in methods'),
      ],
      [
        'renewal',
        t('Apakah saya akan ditagih lagi?', 'Will I be charged again?'),
        t(
          'Manual berhenti pada akhir masa lunas. Otomatis mengikuti jumlah dan interval yang disetujui sampai Anda membatalkannya. Semua pembayaran di versi ini adalah simulasi.',
          'Manual access ends after the paid period. Automatic renewal follows the agreed amount and interval until cancelled. All payments in this version are simulated.',
        ),
        u.help + '#renewal',
        t('Cara memperpanjang', 'Renewal options'),
      ],
      [
        'pending',
        t(
          'Saldo berkurang tetapi Pro belum aktif. Apa langkahnya?',
          'My balance changed but Pro is inactive. What should I do?',
        ),
        t(
          'Periksa pesanan yang sama sebelum mencoba lagi. Simulasi ini tidak dapat memotong saldo. Bila ada potongan nyata, periksa nama transaksi dan hubungi penyedia pembayaran lewat kanal resminya. Jangan berikan kode atau nomor kartu.',
          'Check the same order before retrying. This simulation cannot charge you. For a real debit, check the merchant name and contact the payment provider through an official channel. Keep codes and card numbers private.',
        ),
        account,
        manage,
      ],
      [
        'cancel',
        t('Bagaimana berhenti dan mengambil catatan?', 'How do I cancel and keep my notes?'),
        t(
          'Buka Langganan untuk menghentikan perpanjangan otomatis. Unduh ekspor pribadi dari setiap papan. Setelah akses Pro berakhir, waktu baca dan ekspor tersedia selama 30 hari.',
          'Open Subscription to stop automatic renewal. Download the private export from each board. Read and export access continues for 30 days after Pro ends.',
        ),
        u.help + '#cancel',
        t('Panduan berhenti', 'Cancellation guide'),
      ],
    ],
    help: [
      [
        'payments',
        t('Memilih periode dan metode', 'Choosing a period and method'),
        t(
          'Pilih 1 bulan, 6 bulan, atau 1 tahun. Seluruh periode dibayar di muka dalam simulasi. Metode sekali bayar hanya manual, debit berkala hanya otomatis, metode fleksibel memberi dua pilihan. Pastikan tanggal dan total benar sebelum menyetujui.',
          'Choose 1 month, 6 months, or 1 year. The simulation charges each term upfront. One-time payments are manual, recurring debit is automatic, and the flexible method lets you choose. Review dates and totals before confirming.',
        ),
        u.pro,
        t('Lihat tiga periode', 'See all three periods'),
      ],
      [
        'status',
        t('Memeriksa pesanan', 'Checking an order'),
        t(
          'Buka riwayat di Langganan dan pilih nomor pesanan. Periksa status pesanan yang sama jika koneksi terputus. Pesanan awal menunggu hingga 24 jam. Hanya pembayaran lunas membuka akses baru. Simpan bukti lokal dari halaman status.',
          'Open Subscription history and select the order reference. Check the same order after a connection failure. An initial order can wait for up to 24 hours. Only confirmed payments add access. Save the local receipt on the status page.',
        ),
        account,
        manage,
      ],
      [
        'renewal',
        t('Perpanjangan manual', 'Manual renewal'),
        t(
          'Perpanjang pada tujuh hari terakhir. Pembayaran sebelum akhir menambah satu periode dari batas lama. Sesudah berakhir, periode baru dimulai saat lunas. Tidak ada debit otomatis atau tenggang pembayaran manual.',
          'Renew in the last seven days. Paying early adds a term to the existing end date. After expiry a new term begins when payment is confirmed. Manual payments have no automatic debit or billing grace period.',
        ),
      ],
      [
        'automatic',
        t('Debit otomatis dan gagal bayar', 'Automatic debit and failed payments'),
        t(
          'Tanggal mengikuti kalender Jakarta. Jika tanggal awal tidak ada pada bulan berikutnya, batas jatuh pada hari terakhir bulan tersebut. Saat perpanjangan otomatis gagal sementara, pelanggan yang sebelumnya lunas punya maksimal tujuh hari untuk memulihkan pembayaran lewat pesanan yang sama.',
          'Dates follow the Jakarta calendar. If a month lacks the original day, that period ends on its last day. After a temporary automatic renewal failure, previously paid subscribers have up to seven days to recover through the same order.',
        ),
      ],
      [
        'cancel',
        t('Menghentikan perpanjangan', 'Stopping renewal'),
        t(
          'Di Langganan, pilih Hentikan perpanjangan lalu konfirmasi. Masa lunas tetap berlaku. Jika akses sedang dalam masa tenggang, pembatalan mengakhiri tenggang. Untuk ganti periode atau cara perpanjangan, tunggu masa aktif selesai lalu pilih paket baru.',
          'Under Subscription, choose Stop renewal and confirm. The paid period remains available. Cancelling during grace ends that grace period. To change term or renewal type, wait for access to end, then select a new plan.',
        ),
        account,
        manage,
      ],
      [
        'export',
        t('Menyelamatkan catatan', 'Keeping your notes'),
        t(
          'Unduh brief teks tanpa catatan privat selama Pro aktif. Bahasa halaman menentukan bahasa panduan. Teks yang Anda tulis tetap seperti aslinya. Ekspor JSON pemilik memuat catatan privat dan tetap tersedia untuk dibaca serta diunduh selama 30 hari setelah Pro berakhir. Tautan lama tidak aktif kembali.',
          'Download a text brief without private notes while Pro is active. Guidance follows the page language. Your own text stays as written. The owner’s JSON export includes private notes and remains readable and downloadable for 30 days after Pro ends. Old links stay closed.',
        ),
        u.account,
        t('Buka papan', 'Open boards'),
      ],
      [
        'refunds',
        t('Pengembalian dana dan selisih tagihan', 'Refunds and discrepancies'),
        t(
          'Tidak ada uang berpindah pada simulasi. Untuk mencatat ketidaksesuaian, siapkan referensi pesanan, waktu, dan status yang terlihat. Jangan sertakan nomor kartu, kode masuk, atau tautan privat. Kebijakan pengembalian dana komersial belum ditetapkan.',
          'No money moves in this simulation. For a discrepancy, note the order reference, time, and displayed status. Omit card numbers, login codes, and private links. Commercial refund terms have yet to be set.',
        ),
        contact,
        ask,
      ],
    ],
    privacy: [
      [
        'scope',
        t('Pengelola dan cakupan', 'Operator and scope'),
        t(
          `${siteName} dijalankan oleh pengelola instalasi lokal ini. Gunakan data rekaan saja. Dokumen ini menjelaskan perilaku versi uji per 16 Desember 2026. Identitas pengelola layanan publik dan kanal resminya belum ditetapkan.`,
          `This installation of ${siteName} is run by its local operator. Use fictional data only. This notice describes the test version as of 16 December 2026. The public operator and official contact channel have not been designated.`,
        ),
      ],
      [
        'browser',
        t('Pencarian dan favorit', 'Search and bookmarks'),
        t(
          'Pencarian diproses di browser. Riwayat tab menyimpan pencarian, filter, dan posisi agar Anda dapat kembali. Favorit ada di penyimpanan lokal sampai Anda menghapus pilihan atau data situs. Browser meminta berkas contoh dari alamat lokal terpisah.',
          'Search runs in the browser. Tab history stores the query, filters, and position for return navigation. Bookmarks stay in local storage until you remove them or clear site data. Example files load from a separate local origin.',
        ),
      ],
      [
        'references',
        t('Gambar dan rekaman acuan', 'Reference images and recordings'),
        t(
          'Gunakan materi yang berhak Anda proses. Samarkan data pribadi sebelum memilih berkas. Browser membaca gambar dan video secara lokal. Berkas, nama berkas, audio dan piksel tidak dikirim atau disimpan di akun. Rekaman Pro mengirim durasi dan jenis gerak tiap seperempat detik ke layanan uji lokal untuk menyusun interval. Layanan tidak menyimpan sampel tersebut. Hapus berkas atau tutup pembanding untuk melepas pratinjau. Pilihan yang dikonfirmasi, termasuk keterangan waktu, dapat masuk ke papan saat Anda memilih Simpan proyek.',
          'Use only material you are authorized to process. Redact personal details first. Your browser reads the image or video locally. Files, filenames, audio and pixels are never sent or saved to your account. Pro sends duration and motion categories every quarter second to the local test service to group intervals. The service does not retain these samples. Clear the file or close the finder to release the preview. Confirmed choices, including timestamps, may enter a board when you select Save project.',
        ),
        u.license,
        t('Periksa hak pakai', 'Review rights'),
      ],
      [
        'identity',
        t('Akun, kode dan cookie', 'Accounts, codes, and cookies'),
        t(
          'Cookie perangkat uji berlaku sampai satu tahun dan mengaitkan alamat rekaan dengan profil browser. Hapus cookie ini dan akses kotak masuk uji bisa hilang. Sesi berlaku satu hari. Cookie tambahan mengubah tautan Masuk di navigasi. Kode berlaku lima menit. Permintaan kode lama dibersihkan pada permintaan baru setelah 30 menit.',
          'A test device cookie lasts up to one year and binds a fictional address to this browser profile. Clearing it can remove access to the test inbox. Sessions last one day. A separate cookie updates the sign-in link. Codes expire after five minutes. A new request clears challenges older than 30 minutes.',
        ),
      ],
      [
        'sharing',
        t('Papan dan berbagi', 'Boards and sharing'),
        t(
          'Judul, contoh, revisi, alasan, dan catatan disimpan di database lokal. Hanya pemilik dapat membuka catatan privat lewat aplikasi. Siapa pun dengan tautan dapat membaca salinan pilihan yang dibagikan hingga 14 hari. Cabut lebih awal melalui papan. Salinan yang telah diunduh tetap dimiliki penerima.',
          'Titles, examples, revisions, reasons, and notes are stored in the local database. Only the owner can open private notes in the app. Anyone with the link can view the shared selection for up to 14 days. Revoke it earlier from the board. Recipients retain any copies they downloaded.',
        ),
      ],
      [
        'retention',
        t('Tagihan dan penyimpanan', 'Billing and retention'),
        t(
          'Pesanan, persetujuan, status, dan waktu pembayaran simulasi disimpan untuk menghitung akses serta mencegah tagihan ganda. Papan dan riwayat tetap tersimpan sampai dihapus dari instalasi lokal. Jendela ekspor 30 hari mengatur akses, bukan jadwal penghapusan. Pengelola instalasi mengendalikan database dan cadangan.',
          'Simulated orders, consent, payment status, and dates determine access and prevent duplicate orders. Boards and history remain until removed from the local installation. The 30-day export period governs access. The operator controls the database, deletion schedule, and backups.',
        ),
      ],
      [
        'rights',
        t('Akses, koreksi, dan penghapusan', 'Access, correction, and deletion'),
        t(
          'Ekspor, perbaiki, atau hapus papan melalui akun. Untuk permintaan lain siapkan catatan bagi pengelola lokal. Formulir kontak membuat berkas di perangkat. Google, email, dan pembayaran disimulasikan secara lokal. Tidak ada data yang dikirim ke penyedia tersebut.',
          'Use your account to export, correct, or delete a board. For other requests prepare a note for the local operator. The contact form creates a local file. Google, email, and payments are simulated locally. No data is sent to these providers.',
        ),
        u.contact + '?topic=privacy',
        t('Siapkan permintaan privasi', 'Prepare a privacy request'),
      ],
    ],
    terms: [
      [
        'scope',
        t('Ruang lingkup', 'Scope'),
        t(
          `Versi uji ${siteName} ini dikelola oleh operator instalasi lokal. Ketentuan uji berlaku sejak 14 Desember 2026. Galeri, unduhan, dan favorit lokal gratis. Gunakan akun dan papan hanya untuk latihan dengan data rekaan.`,
          `This test version of ${siteName} is managed by the local installation operator. Test terms apply from 14 December 2026. The gallery, downloads, and local bookmarks are free. Use only fictional data for account and board exercises.`,
        ),
      ],
      [
        'account',
        t('Menjaga akun', 'Keeping an account safe'),
        t(
          'Jaga kode masuk, kunci lama, dan tautan presentasi. Keluar setelah menggunakan perangkat bersama. Jangan menyimpan data pribadi atau informasi rahasia klien. Periksa alasan yang dipilih sebelum berbagi.',
          'Protect sign-in codes, legacy keys, and presentation links. Sign out on shared devices. Keep personal or confidential client information out of boards. Review selected reasons before sharing.',
        ),
        u.privacy,
        t('Kebijakan privasi', 'Privacy policy'),
      ],
      [
        'pro',
        t('Akses Pro', 'Pro access'),
        t(
          'Paket Pro memberi fitur yang sama selama 1, 6, atau 12 bulan. Simulasi mencatat total di muka. Manual berakhir tanpa pemotongan lanjutan. Otomatis memerlukan persetujuan terpisah dan dapat dihentikan dari akun. Pembatalan mempertahankan waktu lunas.',
          'All Pro plans include the same features for 1, 6, or 12 months. The simulation records the full price upfront. Manual access ends without another debit. Automatic renewal requires separate consent and can be stopped in the account. Paid time remains available.',
        ),
        u.help,
        t('Bantuan langganan', 'Subscription help'),
      ],
      [
        'examples',
        t('Penggunaan contoh', 'Using examples'),
        t(
          'Pro memberi alat untuk mengenali pola dan menyusun brief. Gunakan referensi yang berhak Anda proses. Periksa hasil dan izin setiap aset sebelum menerapkan desain sendiri. Pembelian Pro tidak memperluas izin atas contoh, logo, kode, atau ilustrasi.',
          'Pro provides tools to identify patterns and prepare briefs. Use references you have permission to process. Review the results and asset rights before implementing your design. A Pro subscription does not expand rights to examples, logos, code or artwork.',
        ),
        u.license,
        t('Lisensi', 'License'),
      ],
      [
        'support',
        t('Perubahan dan pengaduan', 'Changes and complaints'),
        t(
          'Simulasi tidak menerima uang atau mengeluarkan dana. Sampaikan masalah ke pengelola lokal dengan catatan kontak. Identitas penyedia publik, pemberitahuan perubahan, yurisdiksi, penyelesaian sengketa, dan ketentuan komersial masih memerlukan penetapan serta peninjauan hukum.',
          'The simulation accepts and pays out no money. Prepare a contact note for the local operator to report problems. Public provider identity, change notices, jurisdiction, dispute resolution, and commercial terms require confirmation and legal review.',
        ),
        u.contact,
        t('Siapkan catatan', 'Prepare a note'),
      ],
    ],
    license: [
      [
        'brief',
        t('Nama pola dan brief proyek', 'Pattern names and project briefs'),
        t(
          'Gunakan nama pola, tautan dan teks brief dari fitur salin atau ekspor untuk menjelaskan keputusan desain kepada tim dan klien. Buat penerapan sendiri untuk proyek Anda. Izin berbagi brief tidak mencakup kode contoh, poster, logo, berkas acuan atau aset pihak lain.',
          'Use pattern names, links and brief text from the copy or export tools to explain design decisions to teammates and clients. Create your own implementation for your project. Permission to share briefs excludes sample code, posters, logos, references and third-party assets.',
        ),
      ],
      [
        'original',
        t('Kode dan ilustrasi asli', 'Original code and artwork'),
        t(
          `Contoh ${siteName} boleh diunduh, dijalankan, dan dipelajari secara lokal. Izin distribusi ulang, publikasi paket, penjualan, atau penggunaan komersial belum diberikan. Hal yang sama berlaku untuk akun Gratis dan Pro.`,
          `Download, run, and study ${siteName} examples locally. Redistribution, publishing packages, resale, and commercial use have not been granted. The same terms apply to Free and Pro accounts.`,
        ),
      ],
      [
        'files',
        t('Versi yang diunduh', 'Your downloaded version'),
        t(
          'Pilih teknologi lalu buka tab Kode. Simpan README.md, LICENSE.txt, dan berkas versi dependensi bersama sumbernya. Sebagian arsip masih memakai nama lama Hoverli, UI/UX Guide. Periksa lagi izin setiap kali berganti revisi atau pustaka.',
          'Choose a technology and open Code. Keep README.md, LICENSE.txt and dependency version files with the source. Some archives use Hoverli’s former name, UI/UX Guide. Check the terms again when changing a revision or library.',
        ),
        u.detail('a01a', 'code'),
        t('Periksa satu contoh', 'Inspect an example'),
      ],
      [
        'libraries',
        t('Pustaka, font, dan hak pihak ketiga', 'Libraries, fonts and third-party rights'),
        t(
          'Setiap pustaka dan font tetap mengikuti lisensinya sendiri. Misalnya, Motion dan Anime.js memakai MIT, Babylon.js memakai Apache 2.0, dan Plus Jakarta Sans memakai SIL OFL 1.1. Batas latihan Hoverli hanya berlaku pada materi asli Hoverli. Pertahankan pemberitahuan hak cipta sesuai ketentuan masing-masing.',
          'Each library and font retains its own terms. For example, Motion and Anime.js use MIT, Babylon.js uses Apache 2.0, and Plus Jakarta Sans uses SIL OFL 1.1. Hoverli’s practice restriction applies only to Hoverli’s original material. Preserve copyright notices as each license requires.',
        ),
        '/guide/third-party-notices.txt',
        t('Baca atribusi dan ketentuan pustaka', 'Read notices and license terms'),
      ],
      [
        'gsap',
        'GSAP',
        t(
          'GSAP dan pluginnya mengikuti lisensi standar GSAP. Periksa ketentuan terbaru sebelum menyertakannya dalam produk, terutama alat visual untuk membuat animasi tanpa kode.',
          'GSAP and its plugins follow the GSAP standard license. Review its current terms before including them in a product, especially a visual no-code animation tool.',
        ),
        'https://gsap.com/community/standard-license/',
        t('Lisensi standar GSAP', 'GSAP standard license'),
      ],
      [
        'logos',
        t('Logo teknologi', 'Technology logos'),
        t(
          'Nama dan logo membantu mengenali teknologi dan layanan. Merek tetap milik pemegang hak masing-masing. Penyebutan di Hoverli tidak menandakan kemitraan, dukungan resmi, atau izin untuk memakai ulang logo. Sebagian teknologi memakai ikon fungsi.',
          'Names and logos identify technologies and services. Trademarks belong to their respective owners. Inclusion on Hoverli implies no partnership, endorsement or permission to reuse a logo. Some technologies use functional icons.',
        ),
        '/technology-marks.txt',
        t('Sumber dan lisensi logo', 'Logo sources and licenses'),
      ],
      [
        'permissions',
        t('Meminta izin tambahan', 'Requesting additional rights'),
        t(
          'Catat ID contoh, teknologi, revisi, dan rencana pemakaian. Tunggu izin tertulis pemilik hak sebelum menerbitkan atau memasukkan materi ke proyek klien.',
          'Include the example ID, technology, revision, and intended use. Wait for written permission from the rights holder before publishing or using material in a client project.',
        ),
        u.contact + '?topic=license',
        t('Siapkan catatan izin', 'Prepare a permission request'),
      ],
      [
        'report',
        t('Melaporkan masalah hak cipta atau merek', 'Report a copyright or trademark concern'),
        t(
          'Sertakan tautan materi di Hoverli, karya atau merek asal, dasar hak Anda, serta perubahan yang diminta. Hindari data pribadi. Formulir lokal hanya menyiapkan catatan. Pengelola belum menerima laporan sampai Anda mengirimnya melalui kanal resmi.',
          'Identify the Hoverli URL, original work or mark, your rights and the requested correction. Leave out personal data. The local form only prepares a note. The operator does not receive it until you send it through an official channel.',
        ),
        u.contact + '?topic=license',
        t('Siapkan laporan', 'Prepare a report'),
      ],
    ],
  }
  return { title: titles[topic], description: intro[topic], answers: questions[topic] }
}
