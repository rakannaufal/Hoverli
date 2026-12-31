export function info({ lang, page, url, articles, plans, proEnabled, email, escape: e }) {
  const t = (id, en) => (lang === 'id' ? id : en)
  const gallery = (label = t('Jelajahi galeri', 'Browse the gallery')) =>
    `<a class="button" href="${e(url('gallery'))}">${e(label)}</a>`
  const secondary = (key, label) => `<a class="button alt" href="${e(url(key))}">${e(label)}</a>`
  const mail = `<a class="lite-info-email" href="mailto:${e(email)}">${e(email)}</a>`
  const header = (title, intro) =>
    `<header class="lite-info-head"><h1>${e(title)}</h1><p>${e(intro)}</p></header>`
  const paragraphs = (body) =>
    body
      .split('\n')
      .map((line) => `<p>${e(line)}</p>`)
      .join('')
  const section = (heading, body) =>
    `<section class="lite-info-section"><h2>${e(heading)}</h2>${body}</section>`
  const panel = (heading, items, ordered = false) => {
    const tag = ordered ? 'ol' : 'ul'
    return section(
      heading,
      `<${tag} class="lite-info-list">${items
        .map(([name, body]) => `<li><strong>${e(name)}</strong><p>${e(body)}</p></li>`)
        .join('')}</${tag}>`,
    )
  }
  const actions = (content) => `<div class="lite-info-actions">${content}</div>`
  const policies = ['privacy', 'terms', 'license']
  let content

  if (page === 'about') {
    content =
      header(
        t('Tentang Hoverli', 'About Hoverli'),
        t(
          'Hoverli membantu desainer dan developer mengenali nama pola UI dan animasi web dari gerak yang mereka ingat.',
          'Hoverli helps designers and developers put names to UI patterns and web animations they remember.',
        ),
      ) +
      section(
        t('Dari gerakan ke nama pola', 'From a motion to its name'),
        paragraphs(
          t(
            'Pernah melihat diagram yang tetap diam saat teks bergulir? Itu salah satu contoh Pinned Section. Dengan nama yang tepat, kamu bisa membandingkan pilihan, menjelaskan ide ke tim, dan tahu apa yang perlu dipelajari.',
            'Seen a diagram hold its place while text scrolls past? That can be a Pinned Section. Knowing the name makes it easier to compare options, explain the idea to your team, and find out what to learn next.',
          ),
        ),
      ) +
      section(
        t('Dua belas demo untuk dicoba', 'Twelve demos to try'),
        paragraphs(
          t(
            'Galeri gratis ini berisi 12 demo ringkas dengan nama pola, cara mencoba, panduan penggunaan dan kode. Belajar langsung di browser atau unduh ZIP untuk latihan lokal.',
            'This free gallery contains 12 small demos with pattern names, instructions, usage notes and code. Learn in your browser or download a ZIP for local practice.',
          ),
        ),
      ) +
      actions(gallery() + secondary('docs', t('Baca panduan', 'Read the guide')))
  } else if (page === 'docs') {
    content =
      header(
        t('Panduan galeri', 'Gallery guide'),
        t(
          'Cocokkan gerakan yang kamu ingat dengan salah satu dari 12 mini demo. Seluruh langkah bisa dilakukan tanpa akun.',
          'Match a motion you remember to one of 12 mini demos. The entire workflow is available without an account.',
        ),
      ) +
      panel(
        t('Cara memakai galeri', 'How to use the gallery'),
        [
          [
            t('Cari dari nama atau ciri', 'Search by name or behavior'),
            t(
              'Masukkan nama seperti Pinned Section, atau kata yang menggambarkan gerak. Saring menurut kategori untuk mempersempit pilihan.',
              'Enter a name such as Pinned Section or a word describing the motion. Filter by category to narrow the results.',
            ),
          ],
          [
            t('Buka dan coba demo', 'Open and try the demo'),
            t(
              'Pilih kartu untuk membuka demo. Ikuti petunjuknya, misalnya gulir, klik, atau fokuskan kontrol dengan Tab.',
              'Choose a card to open its demo. Follow the instructions, such as scrolling, clicking, or focusing the control with Tab.',
            ),
          ],
          [
            t('Baca panduan penggunaan', 'Read the usage notes'),
            t(
              'Perhatikan kapan pola cocok dipakai dan batasannya. Gunakan nama dan tautan demo saat membahas ide dengan tim.',
              'Check when the pattern fits and what to watch for. Use its name and link when discussing ideas with your team.',
            ),
          ],
          [
            t('Pelajari kode', 'Study the code'),
            t(
              'Buka panel Kode dan salin bagian yang sedang dipelajari, atau unduh ZIP latihan. Ekstrak ke folder baru dan ikuti petunjuk di dalamnya. Baca LICENSE.txt sebelum memakai materi di luar latihan lokal.',
              'Open the Code panel and copy the source you are studying, or download the practice ZIP. Extract it into a new folder and follow the instructions inside. Read LICENSE.txt before using the material outside local practice.',
            ),
          ],
        ],
        true,
      ) +
      actions(gallery() + secondary('license', t('Periksa hak pakai', 'Review usage rights')))
  } else if (page === 'pro') {
    const price = new Intl.NumberFormat(lang === 'id' ? 'id-ID' : 'en-ID', {
      maximumFractionDigits: 0,
    })
    content =
      header(
        t('Hoverli Pro', 'Hoverli Pro'),
        t(
          'Rencana Pro berfokus pada penyusunan hasil penelusuran pola menjadi brief proyek untuk tim atau klien.',
          'Pro is planned around turning pattern research into project briefs for your team or clients.',
        ),
      ) +
      `<div class="lite-info-note">${e(
        t(
          'Pembelian belum dibuka. Harga berikut bersifat indikatif. Galeri, kode dan ZIP latihan tersedia gratis tanpa akun.',
          'Purchases are closed. These prices are indicative. The Gallery, code and practice ZIPs are free without an account.',
        ),
      )}</div>` +
      section(
        t('Rencana harga', 'Indicative pricing'),
        `<dl class="lite-info-prices">${plans
          .map(({ months, amount }) => {
            const term =
              months === 12
                ? t('1 tahun', '1 year')
                : t(`${months} bulan`, months === 1 ? '1 month' : `${months} months`)
            return `<div><dt>${e(term)}</dt><dd>${e(t('Rp', 'IDR ') + price.format(amount))}</dd></div>`
          })
          .join('')}</dl>`,
      ) +
      section(t('Pertanyaan tentang Pro', 'Questions about Pro'), `<p>${mail}</p>`) +
      actions(gallery() + secondary('refund', t('Kebijakan pengembalian dana', 'Refund policy')))
  } else if (page === 'faq') {
    const questions = [
      [
        t('Apakah saya perlu membuat akun?', 'Do I need an account?'),
        t(
          'Galeri, demo, kode, dan ZIP latihan bisa digunakan gratis tanpa membuat akun.',
          'The Gallery, demos, code and practice ZIPs are free without an account.',
        ),
      ],
      [
        t(
          'Bagaimana mencari pola jika belum tahu namanya?',
          'How do I find a pattern without knowing its name?',
        ),
        t(
          'Ketik kata yang menggambarkan gerak atau pilih kategori, lalu buka demo yang paling mendekati referensimu.',
          'Type a word describing the motion or select a category, then open the demo that best matches your reference.',
        ),
      ],
      [
        t('Apa yang boleh saya bagikan kepada tim?', 'What can I share with my team?'),
        t(
          'Bagikan nama pola dan tautan demo untuk menjelaskan pilihanmu. Kode dan ilustrasi asli Hoverli tersedia untuk latihan lokal.',
          'Share a pattern name and demo link to explain your choice. Hoverli’s original code and artwork are available for local practice.',
        ),
      ],
      !proEnabled
        ? [
            t('Haruskah saya berdonasi?', 'Do I have to donate?'),
            t(
              'Tidak. Donasi bersifat sukarela. Semua demo dan ZIP latihan tetap gratis.',
              'No. Donations are optional. All demos and practice ZIPs are free.',
            ),
          ]
        : [
            t('Kapan saya bisa membeli Pro?', 'When can I buy Pro?'),
            t(
              'Pembelian Pro belum dibuka. Halaman Pro hanya menampilkan rencana dan harga indikatif.',
              'Pro purchases are closed. The Pro page shows the plan and indicative pricing.',
            ),
          ],
    ]
    content =
      header(
        t('Pertanyaan umum', 'Frequently asked questions'),
        !proEnabled
          ? t(
              'Cara mencari demo, hak pakai contoh, dan dukungan sukarela.',
              'Finding demos, usage rights and voluntary support.',
            )
          : t(
              'Cara menggunakan galeri, hak pakai contoh, dan status pembelian Pro.',
              'Using the gallery, rights for examples, and Pro purchase availability.',
            ),
      ) +
      `<div class="lite-info-faq">${questions
        .map(
          ([question, answer]) =>
            `<details><summary>${e(question)}</summary><p>${e(answer)}</p></details>`,
        )
        .join('')}</div>` +
      actions(
        secondary('docs', t('Baca panduan', 'Read the guide')) +
          secondary('license', t('Baca lisensi', 'Read the license')),
      )
  } else if (page === 'contact') {
    content =
      header(
        t('Kontak Hoverli', 'Contact Hoverli'),
        t(
          'Kirim pertanyaan tentang galeri, koreksi contoh, permintaan privasi, atau laporan hak cipta dan merek melalui email.',
          'Email questions about the gallery, example corrections, privacy requests, or copyright and trademark concerns.',
        ),
      ) +
      section(
        t('Alamat bantuan dan privasi', 'Support and privacy email'),
        `<p>${mail}</p>` +
          paragraphs(
            t(
              'Sertakan tautan demo dan penjelasan singkat jika relevan. Hindari kata sandi, kode masuk, data pembayaran, dan materi klien yang bersifat rahasia.',
              'Include the demo link and a brief explanation if relevant. Leave out passwords, sign-in codes, payment details and confidential client material.',
            ),
          ),
      ) +
      actions(secondary('faq', t('Lihat FAQ', 'Browse FAQ')))
  } else if (page === 'refund') {
    content =
      header(
        t('Pengembalian dana', 'Refunds'),
        t(
          'Galeri gratis Hoverli tidak menerima pembayaran. Pembelian dan perpanjangan Pro belum dibuka di situs ini.',
          'The free Hoverli gallery does not accept payments. Pro purchases and renewals are closed on this site.',
        ),
      ) +
      section(
        t('Pertanyaan tentang tagihan', 'Billing questions'),
        paragraphs(
          t(
            'Jika menemukan tagihan yang mengatasnamakan Hoverli, hubungi pengelola dan sebutkan tanggal serta referensi transaksi jika ada. Hindari nomor kartu, sandi, dan kode verifikasi.',
            'If you find a charge claiming to be from Hoverli, contact the operator with the date and any transaction reference. Leave out card numbers, passwords and verification codes.',
          ),
        ) + `<p>${mail}</p>`,
      ) +
      actions(secondary('pro', t('Lihat status Pro', 'See Pro availability')))
  } else if (policies.includes(page)) {
    const { title, description, answers } = articles(lang, page, true)
    const scope = !proEnabled
      ? t(
          'Etalase ini memuat 12 demo gratis tanpa akun. Untuk pertanyaan atau koreksi, hubungi pengelola melalui email.',
          'This gallery offers 12 free demos without an account. Email the maintainer with any questions or corrections.',
        )
      : t(
          'Etalase ini menyediakan 12 demo gratis. Akun, papan proyek, analisis gambar atau rekaman, statistik aplikasi, tiket bantuan, dan simulasi pembayaran yang disebut di bawah tidak tersedia di etalase ini. Hubungi pengelola melalui email.',
          'This storefront provides 12 free demos. Accounts, project boards, image or recording analysis, application statistics, support tickets and checkout previews mentioned below are unavailable here. Contact the operator by email.',
        )
    const paths = new Map([
      ['contact', url('contact')],
      ['privacy', url('privacy')],
      ['license', url('license')],
      ['help', url('pro')],
    ])
    const articleLink = (href, label) => {
      if (!href || !label) return ''
      if (href === 'https://gsap.com/community/standard-license/')
        return `<a class="lite-info-link" href="${e(href)}">${e(label)}</a>`
      for (const key of paths.keys()) {
        if (!href.startsWith(articlesPath(lang, key))) continue
        return `<a class="lite-info-link" href="${e(paths.get(key))}">${e(label)}</a>`
      }
      return ''
    }
    content =
      header(title, description) +
      `<p class="lite-info-policy-meta">gallery-v1 · <time datetime="2026-12-22">${t('22 Desember 2026', '22 December 2026')}</time> · Hoverli (Indonesia) · ${mail}</p>` +
      `<aside class="lite-info-note"><p>${e(scope)}</p></aside>` +
      `<div class="lite-info-policy"><nav aria-label="${t('Di halaman ini', 'On this page')}"><ul>${answers
        .map(([id, heading]) => `<li><a href="#${e(id)}">${e(heading)}</a></li>`)
        .join('')}</ul></nav><div>${answers
        .map(
          ([id, heading, body, href, label]) =>
            `<section class="lite-info-section" id="${e(id)}"><h2>${e(heading)}</h2>${paragraphs(body)}${articleLink(href, label)}</section>`,
        )
        .join('')}</div></div>`
  } else {
    throw new Error('Unknown information page: ' + page)
  }
  return `<div class="wrap lite-info lite-info-${e(page)}">${content}</div>`
}

function articlesPath(lang, key) {
  const paths = {
    id: {
      contact: 'kontak',
      privacy: 'privasi',
      license: 'lisensi',
      help: 'bantuan/langganan',
    },
    en: {
      contact: 'contact',
      privacy: 'privacy',
      license: 'license',
      help: 'help/subscription',
    },
  }
  return `/${lang}/${paths[lang][key]}`
}
