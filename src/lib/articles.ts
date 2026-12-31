import { proEnabled } from '../lib/features.mjs'
import { choose, routes, type Locale } from './shared'
import { siteName } from './brand.mjs'

export type Topic = 'faq' | 'privacy' | 'terms' | 'license' | 'help'
type Answer = [string, string, string, string?, string?]
export function articles(lang: Locale, topic: Topic, galleryOnly = false) {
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
      'Panduan menggunakan Galeri, membuat brief, dan menjaga keamanan akun.',
      'How to use the Gallery, prepare briefs, and keep your account safe.',
    ),
    license: t(
      'Bagikan nama dan tautan pola dengan tim. Periksa izin kode dan aset sebelum memakainya di proyek.',
      'Share pattern names and links with your team. Check the rights for code and assets before using them in a project.',
    ),
    help: t(
      'Pilih periode, periksa status pembayaran, dan simpan catatan sebelum Pro berakhir.',
      'Choose a term, check payment status, and save your notes before Pro ends.',
    ),
  }
  const manage = t('Kelola langganan', 'Manage subscription'),
    account = u.account + '#subscription'
  const groups: {
    heading: string
    icon: 'search' | 'code' | 'bookmark' | 'user'
    items: Answer[]
  }[] = [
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
            'Apa bedanya Salin berkas dan Unduh ZIP latihan?',
            'What is the difference between Copy file and Download practice ZIP?',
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
            'Izin untuk kode dan ilustrasi asli Hoverli saat ini terbatas pada latihan lokal. Kamu bisa membagikan nama pola, tautan, dan teks brief, lalu membuat implementasi sendiri. Periksa LICENSE.txt dan lisensi pustaka sebelum memakai materi dari ZIP.',
            'Permission for original Hoverli code and artwork currently covers local practice only. You can share pattern names, links, and brief text, then create your own implementation. Review LICENSE.txt and library terms before using anything from the ZIP.',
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
            'Masuk dengan akun yang sama di browser tempat kamu menyimpan contoh. Buka Galeri dan pilih filter Tersimpan di perangkat. Favorit akan hilang jika kamu menghapus data situs. Untuk menyimpan tautan di tempat lain, buka detail contoh lalu pilih Salin tautan.',
            'Sign in to the same account in the browser you used to save the example. Open the Gallery and choose the Saved on this device filter. Clearing site data removes these bookmarks. To keep a separate reference, open the example and choose Copy link.',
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
            'Tautan hanya baca menampilkan pilihan dan alasan yang kamu bagikan. Catatan privat tetap di papan pemilik dan ekspor JSON miliknya. Periksa isi presentasi sebelum berbagi dan cabut tautan jika sudah tidak diperlukan.',
            'A read-only link shows your shared choices and reasons. Private notes stay on the owner’s board and in their JSON export. Check the presentation before sharing it and revoke the link when you no longer need it.',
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
            'Cari, saring dan bandingkan pola, coba contoh bawaan, baca kode, unduh ZIP latihan dan salin brief satu pola. Untuk berkas sendiri dan favorit, masuk dahulu. Bila layanan akun aktif, Gratis mendapat 20 kredit gambar dan 2 rekaman per bulan. Pro mendapat 100 dan 20, pemeriksaan beberapa area, papan dan ekspor brief.',
            'Search, filter and compare patterns, try built-in samples, read code, download practice ZIPs and copy one brief. Sign in for your own files and bookmarks. When accounts are enabled, Free includes 20 image and 2 recording credits per month. Pro includes 100 and 20, multiple areas, boards and brief exports.',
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
          galleryOnly
            ? t(
                'Layanan akun belum dibuka. Galeri dan ZIP latihan dapat digunakan tanpa akun.',
                'Accounts are closed. The Gallery and practice ZIPs are available without an account.',
              )
            : t(
                'Masuk dengan kode email. Di Metode masuk, pilih Tautkan Google, masukkan kode baru, lalu pilih akun Google dengan email yang sama. Gunakan alamat itu saat masuk di perangkat lain.',
                'Sign in with an email code. Under Sign-in methods, select Link Google, enter a fresh code, then choose the Google account with the same email. Use that address on your other devices.',
              ),
          u.account + '#methods',
          t('Metode masuk', 'Sign-in methods'),
        ],
        [
          'renewal',
          t('Apakah Pro diperpanjang otomatis?', 'Does Pro renew automatically?'),
          t(
            'Tidak. Setiap pembayaran melalui DOKU berlaku untuk satu periode. Untuk melanjutkan Pro, buka Langganan di akunmu dan pilih periode berikutnya.',
            'No. Each DOKU payment covers one term. To keep using Pro, open Subscription in your account and choose your next term.',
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
            'Jangan bayar lagi. Buka Riwayat pembayaran dan periksa pesanan yang sama. Jika saldo sudah terpotong dan status belum berubah, hubungi dukungan dengan nomor pesanan. Jangan kirim kode masuk atau nomor kartu.',
            'Do not pay again. Open Payment history and check the same order. If you were charged and the status has not changed, contact support with your order reference. Keep sign-in codes and card numbers private.',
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
            'Paket berakhir pada tanggal yang tercantum di Langganan. Setelah Pro berakhir, kamu punya 30 hari untuk membaca dan mengekspor papan. Unduh JSON jika ingin menyimpan catatan privat.',
            'Your plan ends on the date shown under Subscription. You have 30 days after Pro ends to read and export your boards. Download the JSON file to keep your private notes.',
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
          'Pilih 1 bulan, 6 bulan, atau 1 tahun. Fiturnya sama untuk ketiga periode. Periksa total dan tanggal berakhir sebelum menyetujui.\nMasukkan data pembayaran hanya di halaman resmi DOKU. Jika halaman menampilkan pratinjau pembayaran, kamu bisa mencoba alurnya tanpa membayar atau mengaktifkan Pro.',
          'Choose 1 month, 6 months, or 1 year. All three terms include the same features. Check the total and end date before confirming.\nEnter payment details only on the official DOKU checkout page. If you see a checkout preview, you can try the steps without paying or activating Pro.',
        ),
        u.pro + '#plans',
        t('Lihat tiga periode', 'See all three periods'),
      ],
      [
        'status',
        t('Pesanan belum aktif', 'My order is still pending'),
        t(
          'Buka Akun, pilih Langganan, lalu buka pesanan di Riwayat pembayaran. Ikuti tenggat yang tertera di DOKU, maksimal 30 menit.\nSudah membayar tetapi status masih menunggu? Periksa lagi pesanan yang sama. Konfirmasi bisa tiba setelah tenggat. Jangan bayar dua kali. Akses dimulai setelah pembayaran terkonfirmasi.',
          'In Account, open Subscription and select your order in Payment history. Follow the deadline shown on DOKU, up to 30 minutes.\nAlready paid but still waiting? Check the same order again. Confirmation can arrive after the deadline. Do not pay twice. Access starts once payment is confirmed.',
        ),
        account,
        manage,
      ],
      [
        'voucher',
        t('Memakai voucher Pro', 'Using a Pro voucher'),
        t(
          'Masukkan kode saat membeli paket baru, lalu pilih Terapkan. Periksa diskon dan total sebelum menyetujui pembayaran. Satu kode berlaku sekali per akun untuk satu periode. Voucher tidak bisa digabung atau dipakai untuk perpanjangan.\nKuota ditahan saat pesanan dibuat. Pesanan gagal atau batal melepas kuota. Pembayaran yang dikembalikan tetap dihitung sebagai pemakaian. Demo tanpa akun hanya memakai kode contoh HOVERLI20.',
          'Enter your code on a new purchase and choose Apply. Check the discount and total before accepting payment. Each code is valid once per account for one term. Vouchers cannot be combined or used for renewals.\nCreating an order reserves a spot. Failed or cancelled orders release it. Refunded payments still count as uses. The guest demo only accepts the HOVERLI20 sample code.',
        ),
      ],
      [
        'renewal',
        t('Perpanjangan manual', 'Manual renewal'),
        t(
          'Untuk paket tanpa voucher, kamu bisa memperpanjang dalam tujuh hari terakhir masa aktif. Jika memakai voucher, beli paket berikutnya setelah masa aktif berakhir. Jika lunas sebelum masa aktif berakhir, periode baru dihitung dari tanggal akhir yang lama. Jika sudah berakhir, periode baru dimulai saat pembayaran dikonfirmasi. Tanpa pembayaran baru, akses berakhir sesuai jadwal tanpa debit otomatis atau masa tenggang.',
          'For plans without a voucher, you can renew during the final seven days of access. If you used a voucher, buy your next plan after the current term ends. If payment is confirmed before expiry, the new term starts on the existing end date. If access has ended, it starts when payment is confirmed. Without another payment, access ends as scheduled with no automatic debit or grace period.',
        ),
      ],
      [
        'automatic',
        t('Apakah ada debit otomatis?', 'Will I be charged automatically?'),
        t(
          'Tidak. DOKU menagih satu kali untuk periode pilihanmu. Jika ada dua potongan untuk satu pesanan, catat nomor pesanan dan waktu transaksi, lalu hubungi dukungan.',
          'No. DOKU charges once for the term you choose. If you see two charges for one order, contact support with the order reference and transaction times.',
        ),
      ],
      [
        'cancel',
        t('Hentikan perpanjangan atau ganti paket', 'Stop renewal or change your plan'),
        t(
          'Paket sekali bayar berakhir sesuai jadwal. Kamu tidak perlu membatalkannya. Untuk mengganti durasi, pilih periode baru setelah akses berakhir.',
          'Your one-time plan expires on its scheduled end date. No cancellation is needed. Choose a different term after your access ends.',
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
          'Di Akun saya, buka Pembayaran. Pilih pesanan lunas yang bisa diajukan, isi jumlah dan alasan, lalu tinjau sebelum mengirim. Jika sesi sudah lebih dari 15 menit, masuk lagi. Simpan nomor kasus di Pengembalian dana.\nStatus disetujui berarti permintaanmu diterima. Periksa mutasi rekening atau dompet untuk memastikan dana sudah masuk. Untuk selisih, hubungi dukungan dengan nomor pesanan dan nomor kasus. Jangan sertakan nomor kartu atau kode masuk.',
          'Open Payments in My account. Choose an eligible paid order, enter the amount and reason, then review before submitting. Sign in again if your session is more than 15 minutes old. Keep the case number shown under Refunds.\nApproved means your request was accepted. Check your bank or wallet statement to confirm the funds arrived. For discrepancies, contact support with your order and case references. Never include card numbers or sign-in codes.',
        ),
        u.account + '#history',
        t('Buka riwayat pembayaran', 'Open payment history'),
      ],
    ],
    privacy: [
      [
        'scope',
        t('Pengelola dan cakupan', 'Operator and scope'),
        t(
          `${siteName} dikelola secara mandiri oleh perorangan. Kamu bisa memakai Galeri tanpa akun. Untuk menanyakan penggunaan data atau meminta perbaikan, gunakan halaman Kontak. Jangan sertakan kata sandi, kode masuk, atau data pembayaran.`,
          `${siteName} is independently run by an individual. You can use the Gallery without an account. Use the Contact page to ask about your data or request a correction. Leave out passwords, sign-in codes and payment details.`,
        ),
        u.contact + '?topic=privacy',
        t('Hubungi pengelola', 'Contact the operator'),
      ],
      [
        'browser',
        t('Pencarian dan favorit di perangkat', 'Search and bookmarks on your device'),
        t(
          'Galeri dan FAQ memproses pencarian di browser. Riwayat tab Galeri menyimpan pencarian, filter, dan posisi agar kamu bisa kembali ke hasil yang sama. Browser memuat berkas demo dari alamat terpisah.\nJika statistik aktif, Hoverli menghitung pembukaan demo dan pencarian dengan atau tanpa hasil per hari. Statistik tidak menyimpan kata pencarian atau identitas pengunjung. Sinyal Do Not Track dan Global Privacy Control dihormati.\nSetelah kamu masuk, favorit disimpan terpisah per akun di browser ini. Saat kamu memilih Simpan sebelum masuk, tab ini mengingat pilihanmu selama 15 menit agar demo otomatis tersimpan setelah kamu masuk. Favorit tidak disinkronkan ke perangkat lain. Untuk menghapus satu pilihan, buka contoh yang tersimpan dan batalkan penyimpanan. Menghapus data situs menghapus seluruh favorit lokal.',
          'The Gallery and FAQ process searches in your browser. Gallery tab history stores your query, filters, and position so you can return to the results. The browser loads demo files from a separate origin.\nWhen enabled, daily statistics count demo opens and searches with or without results. No search terms or visitor identities are saved in these counts. We respect Do Not Track and Global Privacy Control.\nAfter sign-in, bookmarks are stored separately for each account in this browser. If you select Save before signing in, this tab remembers your choice for 15 minutes and saves it automatically after sign-in. Bookmarks do not sync across devices. Open a saved example to remove its bookmark. Clearing site data removes all local bookmarks.',
        ),
      ],
      [
        'references',
        t('Gambar dan rekaman acuan', 'Reference images and recordings'),
        galleryOnly
          ? t(
              'Coba contoh bawaan di perangkatmu. Pemeriksaan berkas pribadi memerlukan layanan akun aktif.',
              'Try the built-in examples locally. Checking personal files requires active account services.',
            )
          : t(
              'Samarkan data pribadi. Berkas, nama berkas, audio dan piksel tetap di perangkat. Saat kamu meminta saran, browser mengirim kategori visual atau durasi dan jenis gerak tiap ¼ detik serta dua ID acak. Server mencocokkannya dengan aturan tanpa AI dan tidak menyimpan kategori atau sampel mentah.\nUntuk menghitung kredit dan mencegah debit ganda, bukti pemeriksaan memuat akun, paket, periode, ID acak, jenis, waktu, kode pemeriksaan dan koreksi. Bukti dijadwalkan dihapus setelah 90 hari. Akun menampilkan 30 transaksi terakhir. Pilihan dan penanda waktu masuk ke papan hanya jika kamu menyimpannya.',
              'Hide personal details. Files, filenames, audio and pixels stay on your device. Requesting suggestions sends a visual category or duration and motion types every ¼ second plus two random IDs. Matching uses rules without AI. The server does not retain raw categories or samples.\nFor credit accounting and duplicate prevention, receipts contain the account, plan, period, random IDs, type, time, verification codes and reversals. Receipts are scheduled for deletion after 90 days. Account shows the last 30 entries. Selections and timestamps enter a board only if you save them.',
            ),
        u.license,
        t('Periksa hak pakai', 'Review rights'),
      ],
      [
        'identity',
        t('Akun, kode dan cookie', 'Accounts, codes, and cookies'),
        galleryOnly
          ? t(
              'Layanan akun belum dibuka di Galeri publik. Pencarian, demo, kode dan ZIP tersedia tanpa pendaftaran.',
              'Accounts are closed in the public Gallery. Search, demos, code and ZIP downloads are available without registration.',
            )
          : t(
              'Saat layanan akun terhubung, server menyimpan email terverifikasi dan waktu serta versi persetujuan. Resend mengirim kode ke alamatmu. Jika kamu memilih Google, Google memverifikasi identitas dan membagikan email serta ID akun yang dipakai untuk masuk.\nKode berlaku lima menit. Cookie sementara menghubungkan proses verifikasi selama maksimal sepuluh menit. Cookie sesi berlaku satu hari dan cookie terpisah memperbarui navigasi. Pilih Keluar dari semua perangkat di akun untuk mencabut sesi aktif. Hanya simulasi lokal yang mengikat alamat rekaan ke cookie perangkat hingga satu tahun.',
              'When accounts are connected, the server stores your verified email, consent date and terms version. Resend delivers codes to your email. If you choose Google, Google verifies your identity and shares the email and account ID used to sign in.\nCodes expire in five minutes. A temporary cookie connects the verification steps for up to ten minutes. The session cookie lasts one day and a separate cookie updates navigation. Choose Sign out on all devices to revoke active sessions. Only the local simulation ties a fictional address to a device cookie for up to one year.',
            ),
      ],
      [
        'sharing',
        t('Papan dan berbagi', 'Boards and sharing'),
        galleryOnly
          ? t(
              'Contoh papan Pro dapat dilihat tanpa masuk. Kamu dapat membagikan tautan pola dan teks brief singkat tanpa menyimpan papan di server.',
              'You can view the sample Pro board without signing in. You can share pattern links and short brief text without saving a board to the server.',
            )
          : t(
              'Server menyimpan judul, contoh, revisi, alasan, dan catatan papan. Catatan privat tidak ikut dibagikan. Siapa pun dengan tautan dapat membaca salinan pilihan hingga 14 hari selama Pro aktif. Cabut lebih awal melalui papan. Salinan yang telah diunduh tetap dimiliki penerima.',
              'The server stores titles, examples, revisions, reasons, and board notes. Private notes stay out of shared views. Anyone with the link can view your shared selection for up to 14 days while Pro is active. Revoke it earlier from the board. Recipients retain any copies they downloaded.',
            ),
      ],
      [
        'retention',
        t('Tagihan dan penyimpanan', 'Billing and retention'),
        galleryOnly
          ? t(
              'Simulasi pembayaran berjalan tanpa tagihan atau pesanan nyata. Gunakan kode voucher demo yang ditampilkan di halaman dan hindari memasukkan informasi kartu atau rekening.',
              'The checkout demo runs without real charges or orders. Use the sample voucher code shown on the page and leave out card or bank information.',
            )
          : t(
              'Server menyimpan nama profil yang kamu masukkan. Untuk mengelola akses dan mencegah tagihan ganda, server mencatat pesanan, persetujuan, status dan waktu pembayaran. Tim keuangan dan pemeriksa dapat meninjau jumlah, alasan, referensi dan keputusan pengembalian dana. Jika aktif, DOKU menerima referensi, periode dan nilai pesanan serta memproses pembayaran di halamannya.\nSetelah Pro berakhir, kamu punya 30 hari untuk membaca dan mengekspor papan. Papan yang tidak diperpanjang dijadwalkan untuk dihapus setelah 30 hari tambahan. Jadwal ini tidak mencakup akun, riwayat pembayaran, kasus pengembalian dana atau cadangan.',
              'The server stores the profile name you enter. It records orders, consent, payment status and dates to determine access and prevent duplicate charges. Finance staff and reviewers can inspect refund amounts, reasons, references and decisions. When enabled, DOKU receives the order reference, term and amount and processes payments on its own page.\nAfter Pro ends, you have 30 days to read and export boards. Without renewal, boards are scheduled for deletion after a further 30 days. Accounts, payment records, refund cases and backups follow separate retention rules.',
            ),
      ],
      [
        'tickets',
        t('Pesan ke pengelola', 'Messages to the operator'),
        t(
          'Menyalin atau mengunduh catatan tidak mengirim pesan. Jika tiket tersedia, pengelola menerima catatan, referensi contoh, dan email opsional hanya setelah kamu menyetujui pengiriman dan memilih Kirim ke tim bantuan. Isi tiket dan email dijadwalkan untuk dihapus 30 hari setelah tiket ditutup. Jangan masukkan kode masuk, nomor kartu, atau tautan privat.',
          'Copying or downloading a note sends nothing. If tickets are enabled, the operator receives your note, example details, and optional email only after you consent and select Submit to support. Ticket contents and email are scheduled for deletion 30 days after closure. Leave out sign-in codes, card numbers, and private links.',
        ),
      ],
      [
        'rights',
        t('Akses, koreksi, dan penghapusan', 'Access, correction, and deletion'),
        galleryOnly
          ? t(
              'Siapkan permintaan akses, koreksi atau penghapusan data melalui halaman Kontak. Jelaskan data yang dimaksud dan sertakan tautan terkait jika ada. Hindari kode masuk, informasi pembayaran dan bahan rahasia.',
              'Use the Contact page to prepare a request to access, correct or delete data. Describe the data and include any relevant link. Leave out sign-in codes, payment information and confidential material.',
            )
          : t(
              'Di Akun, buka Data proyek untuk mengunduh semua papan yang masih tersimpan atau meminta penghapusan. Permintaan langsung mencabut tautan dan menghentikan perubahan. Kamu bisa membatalkannya sebelum batas 24 jam. Langganan tetap berjalan.\nGunakan Kontak untuk permintaan terkait akun atau data lainnya. Jika tiket belum tersedia, salin catatan dan sampaikan kepada pengelola.',
              'In Account, open Project data to download all retained boards or request deletion. A request immediately revokes links and stops edits. You can cancel before the 24-hour deadline. Your subscription continues.\nUse Contact for account requests or other data. If tickets are unavailable, copy the note and give it to the operator.',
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
          `${siteName} dikelola secara mandiri oleh perorangan. Galeri dan unduhan latihan tersedia gratis tanpa akun. Menyimpan favorit memerlukan akun gratis. Jika pembelian Pro belum dibuka, pratinjau pembayaran tidak menagih uang atau mengaktifkan langganan.`,
          `${siteName} is independently run by an individual. The Gallery and practice downloads are free without an account. Saving bookmarks requires a free account. When Pro sales are closed, checkout previews do not collect payment or activate a subscription.`,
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
        galleryOnly
          ? t(
              'Pembelian Pro belum dibuka. Kamu dapat melihat contoh brief dan simulasi pembayaran tanpa membuat pesanan nyata atau mengirim data pembayaran.',
              'Pro purchases are closed. You can view a sample brief and try checkout without creating a real order or submitting payment details.',
            )
          : t(
              'Semua paket Pro memberi fitur yang sama selama 1, 6, atau 12 bulan. Pembayaran melalui DOKU berlaku satu periode tanpa debit otomatis. Periksa durasi, potongan dan total sebelum menyetujui.\nGratis mendapat 20 kredit gambar dan 2 rekaman setiap tanggal 1 pukul 00.00 WIB. Pro mendapat 100 dan 20 setiap bulan sejak aktivasi. Satu kredit dipakai per area atau rekaman yang menghasilkan saran. Kuota tidak diakumulasi, dipertukarkan atau ditagih saat habis. Setelah Pro berakhir, sisa Gratis bulan berjalan berlaku kembali.',
              'All Pro plans include the same features for 1, 6 or 12 months. DOKU payments cover one term without automatic renewal. Check the term, discount and total before confirming.\nFree includes 20 image and 2 recording credits on the first of each month at midnight in Jakarta. Pro includes 100 and 20 monthly from activation. One credit per area or recording with suggestions. No rollover, conversion or overage charges. When Pro ends, the remaining Free balance for the current month resumes.',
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
          'Gunakan Kontak untuk menyampaikan pengaduan, pertanyaan tentang ketentuan, atau laporan hak cipta dan merek. Sertakan tautan yang relevan dan penjelasan singkat. Ketentuan penggunaan tiap revisi contoh tercantum dalam berkas lisensinya.',
          'Use Contact to submit complaints, questions about these terms, or copyright and trademark reports. Include the relevant link and a brief explanation. Each example revision includes its usage terms in the license file.',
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
          'Gunakan nama pola, tautan, dan teks brief singkat untuk menjelaskan keputusan desain kepada tim dan klien. Misalnya, bagikan tautan Pinned Section dan jelaskan diagram mana yang perlu tetap terlihat saat pembaca menggulir.\nBuat implementasi sendiri untuk proyekmu. Izin berbagi brief tidak mencakup kode contoh, poster, logo, berkas acuan, atau aset pihak lain.',
          'Use pattern names, links, and short briefs to explain your design to teammates and clients. For example, share the Pinned Section link and explain which diagram should stay visible as the reader scrolls.\nCreate your own implementation for your project. Permission to share briefs excludes sample code, posters, logos, reference files, and third-party assets.',
        ),
      ],
      [
        'original',
        t('Kode dan ilustrasi asli', 'Original code and artwork'),
        t(
          `Kode dan ilustrasi asli dalam contoh ${siteName} boleh diunduh, dijalankan, dan dipelajari secara lokal. Distribusi ulang, publikasi paket, penjualan, atau penggunaan komersial materi tersebut memerlukan izin tambahan. Batas ini berlaku untuk semua pengguna.`,
          `You can download, run and study the original code and artwork in ${siteName} examples locally. Redistributing, publishing, reselling or using that material commercially requires additional permission. These terms apply to everyone.`,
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
          'Rilis publik mengenali teknologi dan layanan dengan nama. Kredit gambar mencatat sumber logo yang dipakai pada pratinjau lokal. Merek tetap milik pemegang hak masing-masing. Penyebutan di Hoverli tidak menandakan kemitraan, dukungan resmi, atau izin memakai ulang logo.',
          'Public releases identify technologies and services by name. Image credits document the sources of logos used in local previews. Trademarks belong to their respective owners. Inclusion on Hoverli implies no partnership, endorsement or permission to reuse a logo.',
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
          'Sertakan tautan materi di Hoverli, karya atau merek asal, bukti kepemilikan hak, serta perubahan yang diminta. Hindari data pribadi. Jika tiket belum tersedia, salin laporan dan sampaikan kepada pengelola.',
          'Include the Hoverli URL, original work or mark, evidence of your rights and the requested correction. Leave out personal data. If tickets are unavailable, copy the report and give it to the operator.',
        ),
        u.contact + '?topic=license',
        t('Siapkan laporan', 'Prepare a report'),
      ],
    ],
  }
  if (!proEnabled) {
    intro.faq = t(
      'Cari jawaban tentang galeri, cara memakai demo, dan dukungan sukarela.',
      'Find answers about the gallery, using demos, and supporting Hoverli.',
    )
    intro.privacy = t(
      'Pelajari cara Hoverli menyimpan pencarian, favorit, dan data akun.',
      'Learn how Hoverli handles searches, bookmarks and account data.',
    )
    const hidden = new Set(['identify', 'sharing', 'renewal', 'pending', 'cancel', 'free'])
    for (const group of groups) {
      group.items = group.items.filter(([id]) => !hidden.has(id))
      if (group.icon === 'user') {
        group.heading = t('Akun dan dukungan', 'Accounts and support')
        group.items.unshift([
          'free',
          t('Apakah perlu berdonasi untuk memakai Hoverli?', 'Do I need to donate to use Hoverli?'),
          t(
            'Tidak. Kamu bebas mencari pola, membandingkan demo, menyalin brief singkat, dan mengunduh ZIP latihan. Masuk hanya diperlukan untuk menyimpan favorit di browser ini. Donasi bersifat sukarela dan tidak mengubah izin penggunaan.',
            'No. Search for patterns, compare demos, copy short briefs and download practice ZIPs for free. Sign in to bookmark demos in this browser. Donations are voluntary and do not change usage rights.',
          ),
          u.donate,
          t('Cara mendukung Hoverli', 'How to support Hoverli'),
        ])
      }
    }
    questions.terms = questions.terms
      .filter(([id]) => id !== 'pro')
      .map((row): Answer => {
        switch (row[0]) {
          case 'scope':
            return [
              row[0],
              row[1],
              t(
                'Hoverli dikelola secara mandiri. Galeri dan unduhan latihan tersedia gratis tanpa akun. Menyimpan favorit memerlukan akun gratis.',
                'Hoverli is independently run. The gallery and practice downloads are free without an account. Saving bookmarks requires a free account.',
              ),
            ]
          case 'account':
            return [
              row[0],
              row[1],
              t(
                'Jaga kerahasiaan kode masuk. Keluar setelah memakai perangkat bersama. Jangan sertakan data pribadi atau informasi rahasia klien saat melaporkan masalah.',
                'Protect sign-in codes and sign out on shared devices. Keep personal and confidential client information out of reports.',
              ),
              u.privacy,
              t('Kebijakan privasi', 'Privacy policy'),
            ]
          case 'examples':
            return [
              row[0],
              t('Berbagi referensi', 'Sharing references'),
              t(
                'Bagikan nama pola, tautan, dan brief singkat. Periksa izin tiap aset sebelum menggunakannya dalam proyek. Dukungan sukarela tidak memberikan lisensi tambahan.',
                'Share pattern names, links, and short briefs. Check the rights for each asset before using it. Voluntary contributions do not grant additional licenses.',
              ),
              u.license,
              t('Lisensi', 'License'),
            ]
          default:
            return row
        }
      })
    questions.privacy = questions.privacy
      .filter(([id]) => !['references', 'sharing'].includes(id))
      .map((row): Answer => {
        if (row[0] === 'retention')
          return [
            row[0],
            t('Data yang tersimpan', 'Stored information'),
            t(
              'Jika kamu membuat profil, server menyimpan nama yang kamu masukkan. Tautan proyek lama tidak dapat diakses. Arsip proyek dijadwalkan untuk dihapus 60 hari setelah akses berakhir, bukti pemeriksaan setelah 90 hari. Jadwal ini tidak mencakup akun, riwayat pembayaran, pengembalian dana, atau cadangan. Untuk pertanyaan tentang data tersebut, gunakan Kontak.',
              'If you create a profile, the server stores the name you enter. Previous project links are inaccessible. Project archives are scheduled for deletion 60 days after access ends and verification receipts after 90 days. This schedule excludes accounts, payment and refund records, and backups. Use Contact to ask about this data.',
            ),
          ]
        if (row[0] === 'rights')
          return [
            row[0],
            row[1],
            t(
              'Gunakan Kontak untuk meminta akses, koreksi atau penghapusan data. Jika ada arsip proyek lama, kamu bisa mengunduh atau meminta penghapusannya di menu Privasi akun. Permintaan dapat dibatalkan dalam 24 jam.',
              'Use Contact to request access, corrections or deletion. If you have a project archive, you can download it or request deletion in your account privacy settings. You can cancel within 24 hours.',
            ),
            u.contact + '?topic=privacy',
            t('Hubungi pengelola', 'Contact the operator'),
          ]
        return row
      })
  }
  return {
    title: titles[topic],
    description: intro[topic],
    groups,
    answers: topic === 'faq' ? [] : questions[topic],
  }
}
