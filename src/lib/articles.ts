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
      'Temukan jawaban tentang Galeri, cara mencoba demo, kode, dan Hoverli Pro.',
      'Find answers about the Gallery, running demos, using code, and Hoverli Pro.',
    ),
    privacy: t(
      'Apa yang tersimpan di browser, apa yang masuk ke papan proyek, dan siapa yang bisa membacanya?',
      'Which data stays in your browser, what goes on a project board, and who can see it?',
    ),
    terms: t(
      'Panduan menggunakan Galeri, membuat brief, dan mencoba fitur Pro dengan aman di versi lokal.',
      'How to use the Gallery, prepare briefs, and try Pro safely in this local version.',
    ),
    license: t(
      'Bagikan nama dan tautan pola dengan tim. Periksa izin kode dan aset sebelum memakainya di proyek.',
      'Share pattern names and links with your team. Check the rights for code and assets before using them in a project.',
    ),
    help: t(
      'Pilih periode, periksa pesanan, atau hentikan perpanjangan. Di versi ini semua pembayaran hanya simulasi.',
      'Choose a term, check an order, or stop renewal. All payments in this version are simulated.',
    ),
  }
  const manage = t('Kelola langganan', 'Manage subscription'),
    account = u.account + '#subscription'
  const contact = u.contact + '?topic=billing',
    ask = t('Siapkan pertanyaan tagihan', 'Prepare a billing question')
  const groups: { heading: string; icon: 'search' | 'code' | 'bookmark' | 'user'; items: Answer[] }[] = [
    {
      heading: t('Menemukan pola', 'Finding a pattern'),
      icon: 'search',
      items: [
        [
          'search',
          t(
            'Bagaimana mencari efek tanpa tahu namanya?',
            'How do I find an effect without knowing its name?',
          ),
          t(
            'Di Galeri, ketik apa yang bergerak dan kapan. Misalnya, “gambar diam teks jalan” menemukan Pinned Section. Buka contohnya, lalu gulir di dalam demo untuk mencocokkan gerakannya. Kamu bisa mencari dalam bahasa Indonesia atau Inggris.',
            'In the Gallery, describe what moves and when. Try “image stays still while the text scrolls” to find Pinned Section. Open the example and scroll inside the demo to check the motion. You can search in English or Indonesian.',
          ),
          u.gallery + '#search',
          t('Cari di Galeri', 'Search the Gallery'),
        ],
        [
          'identify',
          t('Bisa mencari pola dari tangkapan layar?', 'Can I identify a pattern from a screenshot?'),
          t(
            'Buka Kenali pola di Galeri. Pilih Gambar, lalu tandai satu area yang ingin diperiksa. Coba panel transparan di atas foto, misalnya. Saran berasal dari warna, tepi, dan susunan bidang. Gambar diam tidak bisa memastikan animasi atau pustaka yang dipakai situs asal.',
            'Open Identify patterns in the Gallery. Choose Image and mark one area, such as a translucent panel over a photo. Suggestions come from color, edges, and layout. A still image cannot confirm the original animation or library.',
          ),
          u.gallery + '#identify',
          t('Kenali pola', 'Identify patterns'),
        ],
        [
          'patterns',
          t('Apa bedanya Galeri dan Kamus?', 'How do the Gallery and Glossary differ?'),
          t(
            'Galeri berisi contoh yang bisa kamu coba beserta kode dan cara pakainya. Kamus memuat istilah yang baru punya panduan teks. Keduanya ada di halaman yang sama. Kata pencarian tetap ada saat kamu berpindah.',
            'The Gallery contains working examples, source code, and usage notes. The Glossary covers terms that currently have a written guide only. Both views share one page and keep your search when you switch.',
          ),
          u.term('G36'),
          t('Baca panduan Bento Grid', 'Read the Bento Grid guide'),
        ],
        [
          'filters',
          t(
            'Bagaimana menyaring hasil berdasarkan teknologi?',
            'How can I filter results by technology?',
          ),
          t(
            'Di Galeri, buka Semua filter. Untuk animasi saat halaman digulir, pilih “Gulir” di Pemicu dan “GSAP” di Teknologi. Untuk mencari efek tombol tanpa pustaka, coba “Tombol” di Komponen dan “JavaScript” di Teknologi. Hapus satu filter jika belum ada hasil.',
            'Open All filters in the Gallery. For scroll animations, choose Scroll under Trigger and GSAP under Technology. For buttons without a library, choose Button under Component and JavaScript under Technology. Remove a filter if nothing matches.',
          ),
          u.docs + '#find',
          t('Lihat kombinasi filter', 'See filter combinations'),
        ],
        [
          'compare',
          t(
            'Apa beda Pinned Section, Parallax Scrolling, dan Sticky Header?',
            'How do Pinned Section, Parallax Scrolling, and Sticky Header differ?',
          ),
          t(
            'Perhatikan bagian yang diam saat kamu menggulir. Pinned Section menahan elemen sampai bagian tertentu berakhir. Dalam Parallax Scrolling, latar tetap bergerak dengan kecepatan berbeda dari teks. Sticky Header menjaga judul atau navigasi di tepi layar.',
            'Watch what stays put as you scroll. A Pinned Section holds an element until the section ends. In Parallax Scrolling the background moves at a different speed from the text. A Sticky Header keeps a heading or navigation at the edge of the screen.',
          ),
          u.docs + '#start',
          t('Bandingkan ketiga pola', 'Compare all three patterns'),
        ],
      ],
    },
    {
      heading: t('Demo dan kode', 'Demos and code'),
      icon: 'code',
      items: [
        [
          'motion',
          t('Mengapa demo tidak bergerak?', 'Why isn’t the demo moving?'),
          t(
            'Baca petunjuk di bawah contoh. Sebagian demo menunggu klik, geser, atau gulir. Contoh tata letak bisa statis. Saat hemat data aktif, pilih Muat demo. Jika perangkat membatasi animasi, pilih Lihat tanpa gerak untuk membaca tahapannya. Bila demo gagal dimuat, cek koneksi lalu coba lagi.',
            'Check the instruction below the example. Some demos wait for a click, drag, or scroll. Layout examples may be static. With data saver on, choose Load demo. With reduced motion on, choose View without motion to read the steps. If loading fails, check your connection and retry.',
          ),
          u.docs + '#preview',
          t('Pelajari cara mencoba demo', 'Learn how to try a demo'),
        ],
        [
          'touch',
          t('Bagaimana mencoba efek gulir di ponsel?', 'How do I try a scroll effect on my phone?'),
          t(
            'Buka Pinned Section, lalu usap di dalam demo. Perhatikan diagram kincir saat teks di sampingnya berganti. Usap di luar demo untuk kembali menggulir halaman. Dengan keyboard, gunakan tautan Lewati contoh.',
            'Open Pinned Section and swipe inside the demo. Watch the water wheel as the steps change. Swipe outside the demo to scroll the page again. Keyboard users can follow the Skip example link.',
          ),
          u.detail('a01a'),
          t('Coba Pinned Section', 'Try Pinned Section'),
        ],
        [
          'usage',
          t(
            'Di mana saya bisa melihat kapan suatu pola cocok dipakai?',
            'How do I know when to use a pattern?',
          ),
          t(
            'Buka tab Penggunaan pada contoh. Baca tujuan, batasan, dan alternatifnya. Misalnya, diagram yang tetap terlihat membantu saat pembaca mengikuti beberapa langkah. Jika tinggi diagram melebihi layar, letakkan gambar di antara langkah agar seluruh isi tetap terbaca.',
            'Open the Usage tab on an example. Check its purpose, limits, and alternatives. A pinned diagram can help readers follow several steps. If it is taller than the screen, placing it between steps keeps the whole diagram readable.',
          ),
          u.detail('a01a', 'usage'),
          t('Lihat contoh penggunaan', 'See usage notes'),
        ],
        [
          'zip',
          t(
            'Apa bedanya Salin berkas dan Unduh contoh?',
            'What is the difference between Copy file and Download example?',
          ),
          t(
            'Salin berkas mengambil isi berkas yang sedang terbuka di tab Kode. Jika ingin menjalankan demo lengkap, unduh ZIP untuk teknologi yang dipilih. Ekstrak seluruh folder agar jalur gambar, CSS, dan skrip tetap benar. Ikuti README.md di dalamnya.',
            'Copy file copies only the file you are reading in Code. To run the full demo, download the ZIP for the selected technology. Extract the entire folder to keep paths to images, CSS, and scripts intact. Follow the included README.md.',
          ),
          u.docs + '#run',
          t('Cara menjalankan ZIP', 'Run a downloaded example'),
        ],
        [
          'gsap',
          t('Bagaimana menjalankan contoh GSAP?', 'How do I run a GSAP example?'),
          t(
            'Untuk Pinned Section, pilih GSAP, buka Kode, dan unduh ZIP. Setelah mengekstraknya, jalankan npm ci --ignore-scripts di folder yang berisi package.json. Buka index.html setelah instalasi selesai. Versi HTML / CSS bisa langsung dibuka tanpa npm.',
            'For Pinned Section, select GSAP, open Code, and download the ZIP. Extract it and run npm ci --ignore-scripts in the folder containing package.json. Open index.html after installation. The HTML / CSS edition opens directly without npm.',
          ),
          u.detail('a01a', 'code', 'gsap'),
          t('Buka kode GSAP', 'Open GSAP code'),
        ],
        [
          'client',
          t('Bolehkah kode dipakai untuk proyek klien?', 'Can I use the code in a client project?'),
          t(
            'Izin untuk kode dan ilustrasi asli Hoverli saat ini terbatas pada latihan lokal, termasuk bagi pengguna Pro. Kamu bisa membagikan nama pola, tautan, dan teks brief, lalu membuat implementasi sendiri. Periksa LICENSE.txt dan lisensi pustaka sebelum memakai materi dari ZIP.',
            'Permission for original Hoverli code and artwork currently covers local practice only, including for Pro users. You can share pattern names, links, and brief text, then create your own implementation. Review LICENSE.txt and library terms before using anything from the ZIP.',
          ),
          u.license,
          t('Periksa hak pakai', 'Review usage rights'),
        ],
      ],
    },
    {
      heading: t('Menyimpan dan berbagi', 'Saving and sharing'),
      icon: 'bookmark',
      items: [
        [
          'saved',
          t('Di mana contoh yang saya simpan?', 'Where are my saved examples?'),
          t(
            'Buka Galeri di browser dan perangkat yang sama, lalu pilih filter Tersimpan di perangkat. Favorit akan hilang jika kamu menghapus data situs. Untuk menyimpan tautan di tempat lain, buka detail contoh lalu pilih Salin tautan.',
            'Open the Gallery in the same browser on the same device. Choose the Saved on this device filter. Clearing site data removes these bookmarks. To keep a separate reference, open the example and choose Copy link.',
          ),
          u.gallery,
          t('Buka Galeri', 'Open the Gallery'),
        ],
        [
          'brief',
          t(
            'Bagaimana menjelaskan satu efek ke developer?',
            'How can I describe an effect to a developer?',
          ),
          t(
            'Di tab Penggunaan, pilih Salin brief singkat. Tempelkan nama, ciri, konteks, dan tautan contoh ke catatan proyek. Tambahkan bagian layar yang kamu maksud serta tindakan pemicunya. Untuk menyebut istilahnya saja, pilih Salin nama.',
            'Choose Copy short brief in Usage. Paste the pattern name, behavior, context, and example link into your project notes. Add the screen area and action that should trigger it. For the term alone, choose Copy name.',
          ),
          u.detail('c52a', 'usage'),
          t('Lihat brief Magnetic Button', 'See the Magnetic Button brief'),
        ],
        [
          'sharing',
          t(
            'Apa yang bisa dilihat orang lewat tautan presentasi?',
            'What can people see through a presentation link?',
          ),
          t(
            'Dalam simulasi Pro, tautan hanya baca menampilkan pilihan dan alasan yang kamu bagikan. Catatan privat tetap di papan pemilik dan ekspor JSON miliknya. Periksa isi presentasi sebelum berbagi dan cabut tautan jika sudah tidak diperlukan.',
            'In the Pro simulation, a read-only link shows your shared choices and reasons. Private notes stay on the owner’s board and in their JSON export. Check the presentation before sharing it and revoke the link when you no longer need it.',
          ),
          u.privacy + '#sharing',
          t('Privasi papan proyek', 'Project board privacy'),
        ],
      ],
    },
    {
      heading: t('Akun dan langganan', 'Accounts and subscriptions'),
      icon: 'user',
      items: [
        [
          'free',
          t('Apa yang gratis tanpa akun?', 'What can I do for free without an account?'),
          t(
            'Kamu bisa mencari dan membandingkan pola, memeriksa satu area gambar, mencoba demo, membaca kode, mengunduh ZIP latihan, menyalin brief satu pola, dan menyimpan favorit di perangkat. Simulasi Pro menambahkan pemeriksaan beberapa area, rekaman pendek, papan proyek, dan presentasi.',
            'Search and compare patterns, inspect one image area, try demos, read code, download practice ZIPs, copy a single-pattern brief, and save local bookmarks for free. The Pro simulation adds multiple areas, short recordings, project boards, and presentations.',
          ),
          u.pro + '#compare',
          t('Bandingkan Gratis dan Pro', 'Compare Free and Pro'),
        ],
        [
          'access',
          t(
            'Bisakah saya memakai Google dan kode email untuk akun yang sama?',
            'Can I use Google and email codes for the same account?',
          ),
          t(
            'Jika layanan akun uji aktif, masuk dengan kode email. Di Metode masuk, pilih Tautkan Google dan konfirmasi dengan kode baru. Google dan kotak masuk di versi ini adalah simulasi yang terikat pada browser. Gunakan data rekaan.',
            'When test accounts are enabled, sign in with an email code. In Sign-in methods, select Link Google and confirm with a new code. Google and the inbox here are browser-bound simulations. Use fictional details.',
          ),
          u.account + '#methods',
          t('Metode masuk', 'Sign-in methods'),
        ],
        [
          'renewal',
          t('Apakah Pro diperpanjang otomatis?', 'Does Pro renew automatically?'),
          t(
            'Tergantung metode yang dipilih. Perpanjangan manual berakhir pada tanggal yang tercantum. Perpanjangan otomatis memerlukan persetujuan terpisah dan bisa dihentikan dari akun. Simulasi ini tidak menagih uang.',
            'It depends on the method. Manual access ends on the date shown. Automatic renewal requires separate consent and can be stopped from your account. This simulation does not charge real money.',
          ),
          u.help + '#renewal',
          t('Pilihan perpanjangan', 'Renewal options'),
        ],
        [
          'pending',
          t(
            'Pesanan masih menunggu. Perlukah saya mencoba lagi?',
            'My order is pending. Should I try again?',
          ),
          t(
            'Periksa status nomor pesanan yang sama sebelum membuat pesanan baru. Simulasi tidak bisa memotong saldo. Jika ada transaksi nyata, periksa nama penjual dan hubungi penyedia pembayaran lewat kanal resminya. Jangan bagikan kode masuk atau nomor kartu.',
            'Check the same order reference before placing another order. The simulation cannot debit your account. For a real transaction, check the merchant name and contact the payment provider through its official channel. Keep sign-in codes and card numbers private.',
          ),
          u.help + '#status',
          t('Periksa status pesanan', 'Check order status'),
        ],
        [
          'cancel',
          t(
            'Bagaimana berhenti berlangganan dan menyimpan catatan?',
            'How do I cancel and keep my notes?',
          ),
          t(
            'Buka Langganan dan hentikan perpanjangan otomatis. Unduh ekspor pribadi dari setiap papan. Setelah akses Pro berakhir, kamu punya 30 hari untuk membaca dan mengekspor papan.',
            'Open Subscription and stop automatic renewal. Download a private export from each board. After Pro ends, you have 30 days to read and export your boards.',
          ),
          u.help + '#cancel',
          t('Cara berhenti berlangganan', 'Cancellation instructions'),
        ],
      ],
    },
  ]
  const questions: Record<Exclude<Topic, 'faq'>, Answer[]> = {
    help: [
      [
        'payments',
        t('Pilih masa aktif Pro', 'Choose your Pro term'),
        t(
          'Pilih 1 bulan, 6 bulan, atau 1 tahun. Fiturnya sama untuk ketiga periode. Periksa total untuk seluruh periode di muka, tanggal berakhir, dan cara perpanjangan sebelum menyetujui.\nMetode sekali bayar hanya mendukung perpanjangan manual. Debit berkala memakai perpanjangan otomatis. Metode fleksibel memberi kedua pilihan. Jika pemesanan uji belum tersedia, kamu tetap bisa membuka Galeri, kode, dan contoh brief tanpa akun.',
          'Choose 1 month, 6 months, or 1 year. All three terms include the same features. Check the full upfront amount, end date, and renewal method before confirming.\nA one-time payment uses manual renewal. Recurring debit renews automatically. The flexible method offers both. If test orders are unavailable, you can still use the Gallery, code, and sample brief without an account.',
        ),
        u.pro + '#plans',
        t('Lihat tiga periode', 'See all three periods'),
      ],
      [
        'status',
        t('Pesanan belum aktif', 'My order is still pending'),
        t(
          'Buka Akun, masuk ke Langganan, lalu pilih nomor pesanan di Riwayat pembayaran. Jika koneksi terputus, periksa kembali pesanan itu sebelum mencoba lagi.\nPesanan awal bisa menunggu hingga 24 jam. Akses baru dimulai setelah pembayaran tercatat lunas. Simpan bukti lokal dari halaman status untuk mencocokkan nomor pesanan dan tanggal.',
          'In Account, open Subscription and choose the order reference in Payment history. If you lose your connection, check the same order before trying again.\nAn initial order can stay pending for up to 24 hours. Access starts when payment is confirmed. Save the local receipt from the status page to check the order reference and date.',
        ),
        account,
        manage,
      ],
      [
        'renewal',
        t('Perpanjangan manual', 'Manual renewal'),
        t(
          'Kamu bisa memperpanjang dalam tujuh hari terakhir masa aktif. Jika lunas sebelum masa aktif berakhir, periode baru dihitung dari tanggal akhir yang lama. Jika sudah berakhir, periode baru dimulai saat pembayaran dikonfirmasi. Tanpa pembayaran baru, akses berakhir sesuai jadwal tanpa debit otomatis atau masa tenggang.',
          'You can renew during the final seven days of access. If payment is confirmed before expiry, the new term starts on the existing end date. If access has ended, it starts when payment is confirmed. Without another payment, access ends as scheduled with no automatic debit or grace period.',
        ),
      ],
      [
        'automatic',
        t('Perpanjangan otomatis dan gagal bayar', 'Automatic renewal and failed payments'),
        t(
          'Perpanjangan otomatis memerlukan persetujuan terpisah. Tanggal mengikuti waktu Jakarta. Jika tanggal awal tidak ada pada bulan berikutnya, periode berakhir pada hari terakhir bulan tersebut.\nJika debit otomatis gagal sementara setelah periode lunas, buka kembali pesanan yang sama. Kamu punya waktu hingga tujuh hari untuk memulihkan pembayaran. Gunakan batas waktu di halaman status sebagai acuan.',
          'Automatic renewal requires separate consent. Dates use Jakarta time. If the original day is missing in a later month, the term ends on the last day of that month.\nIf an automatic debit temporarily fails after a paid term, reopen the same order. You have up to seven days to recover the payment. Check the status page for the deadline.',
        ),
      ],
      [
        'cancel',
        t('Hentikan perpanjangan atau ganti paket', 'Stop renewal or change your plan'),
        t(
          'Buka Langganan, pilih Hentikan perpanjangan, lalu konfirmasi. Kamu tetap bisa memakai Pro sampai periode yang sudah lunas berakhir. Jika sedang dalam masa tenggang, konfirmasi akan langsung mengakhiri masa tenggang.\nUntuk mengganti durasi atau cara perpanjangan, tunggu hingga akses berakhir, lalu pilih paket baru.',
          'Open Subscription, choose Stop renewal, and confirm. You keep Pro until the end of your paid term. If you are in a grace period, confirming ends that grace period immediately.\nTo change the term or renewal method, wait until your access ends, then choose a new plan.',
        ),
        account,
        manage,
      ],
      [
        'export',
        t('Simpan brief dan catatan privat', 'Keep your briefs and private notes'),
        t(
          'Untuk tim atau klien, unduh brief teks saat Pro aktif. Brief tidak menyertakan catatan privat. Bahasa panduan mengikuti bahasa halaman. Teks yang kamu tulis tetap dalam bahasa aslinya.\nUntuk arsip pribadi, unduh JSON dari tiap papan. Berkas ini memuat catatan privat. Kamu masih bisa membaca dan mengekspor papan selama 30 hari setelah Pro berakhir. Tautan presentasi lama tidak aktif kembali.',
          'For teammates or clients, download the text brief while Pro is active. Private notes are excluded. Guidance follows the page language, and your writing stays in its original language.\nFor your own records, download the JSON export of each board. This file includes private notes. You can read and export boards for 30 days after Pro ends. Previous presentation links stay inactive.',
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
        t('Pencarian dan favorit di perangkat', 'Search and bookmarks on your device'),
        t(
          'Galeri dan FAQ memproses pencarian di browser. Riwayat tab Galeri menyimpan pencarian, filter, dan posisi agar kamu bisa kembali ke hasil yang sama. Browser memuat berkas demo dari alamat lokal terpisah.\nFavorit disimpan di browser pada perangkat ini. Untuk menghapus satu pilihan, buka contoh yang tersimpan dan batalkan penyimpanan. Menghapus data situs menghapus seluruh favorit lokal dan bisa menghilangkan akses ke kotak masuk uji.',
          'The Gallery and FAQ process searches in your browser. Gallery tab history stores your query, filters, and position so you can return to the results. The browser loads demo files from a separate local origin.\nBookmarks stay in this browser on this device. Open a saved example to remove its bookmark. Clearing site data removes all local bookmarks and may also remove access to your test inbox.',
        ),
      ],
      [
        'references',
        t('Gambar dan rekaman acuan', 'Reference images and recordings'),
        t(
          'Gunakan materi yang boleh kamu proses. Samarkan data pribadi sebelum memilih berkas. Browser membaca gambar dan video di perangkat. Berkas, nama berkas, audio, dan piksel tidak dikirim ke layanan uji atau disimpan di akun.\nUntuk menyusun interval rekaman Pro, browser mengirim durasi dan jenis gerak setiap seperempat detik ke layanan uji lokal. Layanan tidak menyimpan sampel ini. Hapus berkas atau tutup pembanding untuk melepas pratinjau. Jika kamu memilih Simpan proyek, pilihan yang dikonfirmasi beserta penanda waktunya dapat masuk ke papan.',
          'Use material you have permission to process. Hide personal details before choosing a file. Your browser reads images and videos on this device. Files, filenames, audio, and pixels are not sent to the test service or saved in an account.\nTo group Pro recording intervals, the browser sends duration and motion categories at quarter-second intervals to the local test service. The service does not retain these samples. Clear the file or close the finder to release the preview. Save project can add confirmed choices and their timestamps to a board.',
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
          'Buka akun untuk mengekspor, memperbaiki, atau menghapus papan. Untuk permintaan lain, buat catatan melalui Kontak. Catatan disalin atau diunduh di perangkatmu. Berikan kepada pengelola lokal agar permintaan bisa ditindaklanjuti.\nGoogle, email, dan pembayaran di sini merupakan simulasi lokal. Data tidak dikirim ke penyedia tersebut.',
          'Use your account to export, correct, or delete a board. For other requests, prepare a note in Contact. Copy or download it on your device and give it to the local operator for follow-up.\nGoogle, email, and payments are simulated locally. No data is sent to those providers.',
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
          'Paket Pro memberi fitur yang sama selama 1, 6, atau 12 bulan. Simulasi mencatat total di muka. Paket manual berakhir tanpa tagihan lanjutan. Perpanjangan otomatis memerlukan persetujuan terpisah dan dapat dihentikan dari akun. Akses tetap tersedia sampai masa aktif yang sudah dibayar berakhir.',
          'All Pro plans include the same features for 1, 6, or 12 months. The simulation records the full price upfront. Manual access ends without another debit. Automatic renewal requires separate consent and can be stopped in the account. Paid time remains available.',
        ),
        u.help,
        t('Bantuan langganan', 'Subscription help'),
      ],
      [
        'examples',
        t('Membuat brief untuk proyek', 'Creating a project brief'),
        t(
          'Gunakan gambar dan rekaman yang boleh kamu proses. Samarkan informasi pribadi dan pastikan materi klien boleh digunakan untuk analisis. Saran nama pola perlu kamu cocokkan kembali dengan referensi.\nKamu dapat menjelaskan arah desain lewat nama pola, tautan, dan teks brief. Periksa izin tiap aset sebelum menerapkannya. Akses Pro tidak memperluas izin atas kode, logo, atau ilustrasi.',
          'Use images and recordings you are authorized to process. Hide personal details and check whether you may analyze client material. Verify suggested pattern names against the reference.\nYou can describe your design using pattern names, links, and brief text. Check each asset’s terms before using it. Pro does not expand rights to code, logos, or artwork.',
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
        t('Yang boleh dibagikan kepada klien', 'What you can share with clients'),
        t(
          'Gunakan nama pola, tautan, dan teks brief dari fitur salin atau ekspor untuk menjelaskan keputusan desain kepada tim dan klien. Misalnya, bagikan tautan Pinned Section dan jelaskan diagram mana yang perlu tetap terlihat saat pembaca menggulir.\nBuat implementasi sendiri untuk proyekmu. Izin berbagi brief tidak mencakup kode contoh, poster, logo, berkas acuan, atau aset pihak lain.',
          'Use pattern names, links, and brief text from the copy or export tools to explain your design to teammates and clients. For example, share the Pinned Section link and explain which diagram should stay visible as the reader scrolls.\nCreate your own implementation for your project. Permission to share briefs excludes sample code, posters, logos, reference files, and third-party assets.',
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
        t('Periksa ZIP sebelum memakai materi', 'Check the ZIP before using its contents'),
        t(
          'Pilih teknologi di detail contoh, lalu unduh ZIP dari tab Kode. Baca LICENSE.txt untuk memeriksa izin pada revisi tersebut. README.md menjelaskan cara menjalankannya. Simpan kedua berkas itu dan daftar versi dependensi bersama kode sumber.\nSebagian arsip memakai nama lama Hoverli, UI/UX Guide. Periksa ulang ketentuan setiap kali beralih revisi atau pustaka.',
          'Choose a technology in the example and download its ZIP from Code. Read LICENSE.txt for the rights that apply to that revision. README.md explains how to run it. Keep these files and the dependency versions with the source.\nSome archives use Hoverli’s former name, UI/UX Guide. Check the terms again whenever you switch revisions or libraries.',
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
          'Sertakan tautan materi di Hoverli, karya atau merek asal, bukti kepemilikan hak, serta perubahan yang diminta. Hindari data pribadi. Formulir lokal hanya menyiapkan catatan. Berikan catatan kepada pengelola lokal agar laporan bisa ditinjau.',
          'Include the Hoverli URL, original work or mark, evidence of your rights and the requested correction. Leave out personal data. The local form only prepares a note. Give the note to the local operator for review.',
        ),
        u.contact + '?topic=license',
        t('Siapkan laporan', 'Prepare a report'),
      ],
    ],
  }
  return {
    title: titles[topic],
    description: intro[topic],
    groups,
    answers: topic === 'faq' ? [] : questions[topic],
  }
}
