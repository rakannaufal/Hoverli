const stage = `
.stage {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-block-size: 175px;
  inline-size: 100%;
  block-size: 100%;
  place-items: center;
  padding: 16px;
  overflow: hidden;
  background: #ecf5ff;
  color: #102942;
  font: 500 14px/1.4 system-ui, sans-serif;
}
.stage *, .stage *::before, .stage *::after { box-sizing: border-box; }
.stage :is(button, input, summary) { font: inherit; }
.stage :focus-visible { outline: 2px solid #0865a9; outline-offset: 3px; }
`.trim()

const reduced = `
@media (prefers-reduced-motion: reduce) {
  .stage *, .stage *::before, .stage *::after {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
`.trim()

export function demos(lang) {
  const t = (id, en) => (lang === 'id' ? id : en)
  const entries = [
    {
      id: 'button-press',
      category: 'buttons',
      name: 'Button Press',
      terms: t('tombol tekan pencet turun dalam aktif', 'button push down tactile active'),
      use: t('Tombol tindakan utama di layar sentuh.', 'Primary action buttons on touch screens.'),
      why: t(
        'Tombol turun saat ditekan, sehingga tindakan terasa tanggap.',
        'The button sinks under pressure, giving immediate feedback.',
      ),
      avoid: t(
        'Hindari pergeseran yang mengganggu sasaran tekan.',
        'Avoid moving the target away from the pointer.',
      ),
      alternative: t(
        'Gunakan perubahan warna saat tombol ditekan.',
        'Change the color while the button is pressed.',
      ),
      hint: t(
        'Tahan tombol dengan jari, mouse, atau Spasi.',
        'Hold the button with a finger, mouse, or Space.',
      ),
      html: `<div class="stage"><button class="press" type="button"><span>${t('Tekan di sini', 'Press here')}</span></button></div>`,
      css: `
.stage { background: repeating-linear-gradient(0deg, #d8eafa 0 1px, #edf6ff 1px 10px); }
.press {
  position: relative;
  padding: 0;
  border: 0;
  border-radius: 100px;
  background: #102942;
  color: white;
  cursor: pointer;
}
.press span {
  display: grid;
  min-block-size: 46px;
  min-inline-size: 132px;
  place-items: center;
  margin-block-end: 6px;
  padding: 0 16px;
  border: 1px solid #102942;
  border-radius: inherit;
  background: #1163a7;
  transform: translateY(0);
  transition: transform .13s ease, background-color .13s ease;
}
.press:active span, .stage.preview .press span {
  background: #0a4f88;
  transform: translateY(5px);
}
`,
    },
    {
      id: 'button-toggle',
      category: 'buttons',
      name: 'Toggle Switch',
      terms: t('tombol sakelar geser hidup mati notifikasi', 'switch toggle on off notification'),
      use: t(
        'Pengaturan yang langsung berlaku, seperti notifikasi.',
        'Settings that apply immediately, such as notifications.',
      ),
      why: t(
        'Posisi dan warna sakelar menandai keadaan aktif.',
        'Position and color show whether the setting is on.',
      ),
      avoid: t(
        'Hindari sakelar untuk tindakan sekali jalan atau keputusan yang harus dikonfirmasi.',
        'Avoid switches for one-time actions or decisions that require confirmation.',
      ),
      alternative: t(
        'Pakai kotak centang bila perubahan disimpan bersama isian lain.',
        'Use a checkbox if the change is saved with other fields.',
      ),
      hint: t(
        'Ketuk sakelar atau tekan Spasi setelah fokus.',
        'Tap the switch or press Space when it has focus.',
      ),
      html: `<div class="stage"><label class="setting"><span>${t('Notifikasi', 'Notifications')}</span><input type="checkbox" role="switch" checked></label></div>`,
      css: `
.stage { background: #dbeefe; }
.setting {
  display: flex;
  inline-size: min(100%, 230px);
  min-block-size: 60px;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #94aac1;
  border-radius: 16px;
  background: #fff;
  font-weight: 700;
  cursor: pointer;
}
.setting input {
  appearance: none;
  position: relative;
  inline-size: 54px;
  block-size: 32px;
  flex: none;
  margin: 0;
  border: 1px solid #61758a;
  border-radius: 100px;
  background: #dce5ef;
  cursor: pointer;
  transition: background-color .2s ease;
}
.setting input::after {
  content: '';
  position: absolute;
  inset-block-start: 4px;
  inset-inline-start: 4px;
  inline-size: 22px;
  block-size: 22px;
  border: 1px solid #61758a;
  border-radius: 50%;
  background: #fff;
  transition: transform .2s ease;
}
.setting input:checked { background: #0761a6; }
.setting input:checked::after { transform: translateX(22px); }
`,
    },
    {
      id: 'focus-ring',
      category: 'buttons',
      name: 'Focus Ring',
      terms: t('fokus keyboard tab cincin garis tombol', 'focus ring keyboard tab button outline'),
      use: t(
        'Kontrol yang dijangkau dengan Tab, termasuk tautan dan tombol.',
        'Controls reached with Tab, including links and buttons.',
      ),
      why: t(
        'Garis luar membedakan kontrol yang menerima input keyboard.',
        'The outline identifies the control that receives keyboard input.',
      ),
      avoid: t(
        'Periksa agar outline tidak terpotong kontainer atau menyatu dengan latar.',
        'Check that the container does not clip the outline and the background does not hide it.',
      ),
      alternative: t(
        'Beri garis dalam tebal jika ruang di luar kontrol terbatas.',
        'Use a strong inset outline if there is no space outside the control.',
      ),
      hint: t(
        'Gunakan Tab untuk memindahkan fokus di antara dua tombol.',
        'Use Tab to move focus between the two buttons.',
      ),
      html: `<div class="stage"><div class="actions"><button type="button">${t('Simpan', 'Save')}</button><button type="button">${t('Batal', 'Cancel')}</button></div></div>`,
      css: `
.stage { background: #102942; }
.actions { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; }
.actions button {
  min-block-size: 44px;
  padding: 8px 17px;
  border: 1px solid #9fc9ef;
  border-radius: 100px;
  background: #e7f4ff;
  color: #102942;
  cursor: pointer;
}
.actions button + button { background: transparent; color: #e7f4ff; }
.actions button:focus-visible, .stage.preview button:first-child {
  outline: 3px solid #8ed1ff;
  outline-offset: 5px;
}
`,
    },
    {
      id: 'skeleton-loading',
      category: 'loading',
      name: 'Skeleton Loading',
      terms: t(
        'loading rangka placeholder konten daftar kilau',
        'skeleton loading placeholder list shimmer',
      ),
      use: t(
        'Daftar kartu yang tata letaknya sudah diketahui sebelum data tiba.',
        'Card lists with a known layout before data arrives.',
      ),
      why: t(
        'Ruang sudah disiapkan sehingga isi di sekitar tidak ikut bergeser.',
        'Placeholders reserve space so surrounding content stays in place.',
      ),
      avoid: t(
        'Hindari pola palsu ketika bentuk hasil belum dapat diperkirakan.',
        'Avoid placeholder structures when the result layout is unknown.',
      ),
      alternative: t(
        'Tampilkan status teks dengan tombol coba lagi jika data gagal dimuat.',
        'Show a text status and a retry action if loading fails.',
      ),
      hint: t(
        'Kilau bergerak tiga kali. Saat gerak dikurangi, rangka tetap terlihat.',
        'The shimmer runs three times. The skeleton stays visible with reduced motion.',
      ),
      html: `<div class="stage"><div class="skeleton" role="status"><div class="skeleton-shapes" aria-hidden="true"><i></i><div><i></i><i></i><i></i></div></div><span>${t('Memuat ringkasan', 'Loading summary')}</span></div></div>`,
      css: `
.stage { background: #f4eddf; }
.skeleton {
  inline-size: min(100%, 250px);
  padding: 14px;
  border: 1px solid #a4adba;
  border-radius: 12px;
  background: #fff;
}
.skeleton-shapes { display: grid; grid-template-columns: 48px 1fr; gap: 12px; }
.skeleton-shapes > div { display: grid; gap: 6px; }
.skeleton-shapes i {
  display: block;
  min-block-size: 8px;
  border-radius: 5px;
  background: linear-gradient(105deg, #d9e6f1 32%, #f5fbff 48%, #d9e6f1 64%) 100% 0 / 260% 100%;
  animation: sweep 1.5s ease-out 3;
}
.skeleton-shapes > i { block-size: 48px; }
.skeleton-shapes > div i:nth-child(2) { inline-size: 78%; }
.skeleton-shapes > div i:nth-child(3) { inline-size: 56%; }
.skeleton span { display: block; margin-block-start: 10px; font-size: 12px; }
@keyframes sweep { to { background-position: 0 0; } }
`,
    },
    {
      id: 'indeterminate-progress',
      category: 'loading',
      name: 'Indeterminate Progress',
      terms: t(
        'bar progres berjalan durasi tidak diketahui memuat',
        'indeterminate progress bar unknown duration loading',
      ),
      use: t(
        'Persiapan awal saat durasi belum dapat diperkirakan.',
        'Initial preparation when the duration cannot yet be estimated.',
      ),
      why: t(
        'Segmen bergerak menunjukkan pekerjaan berjalan tanpa menjanjikan persentase.',
        'The moving segment shows activity without claiming a percentage.',
      ),
      avoid: t(
        'Jika kemajuan bisa diukur, tampilkan nilai yang sebenarnya.',
        'When work can be measured, show actual progress.',
      ),
      alternative: t(
        'Gunakan status teks dengan langkah terakhir yang selesai.',
        'Show a text status naming the latest completed step.',
      ),
      hint: t(
        'Amati segmen yang bergerak. Ini simulasi tanpa permintaan jaringan.',
        'Watch the moving segment. This simulation makes no network request.',
      ),
      html: `<div class="stage"><div class="waiting"><p>${t('Menyiapkan pratinjau', 'Preparing preview')}</p><div class="track" role="progressbar" aria-label="${t('Menyiapkan pratinjau', 'Preparing preview')}"><i></i></div></div></div>`,
      css: `
.stage { background: #142841; color: #eef7ff; }
.waiting { inline-size: min(100%, 218px); }
.waiting p { margin: 0 0 12px; font-weight: 700; }
.track {
  block-size: 11px;
  padding: 2px;
  overflow: hidden;
  border-radius: 8px;
  background: #314c69;
}
.track i {
  display: block;
  block-size: 100%;
  inline-size: 36%;
  border-radius: 6px;
  background: #8ccfff;
  transform: translateX(90%);
  animation: journey 1.4s ease-in-out 3;
}
@keyframes journey { 0% { transform: translateX(-100%); } 100% { transform: translateX(278%); } }
`,
    },
    {
      id: 'staggered-loading-dots',
      category: 'loading',
      name: 'Staggered Loading Dots',
      terms: t(
        'loading tiga titik memantul bergiliran mengetik',
        'loading bouncing dots stagger typing indicator',
      ),
      use: t('Status singkat saat menunggu balasan.', 'Short waiting states while a reply is prepared.'),
      why: t(
        'Tiga jeda yang berbeda memberi irama dalam ruang kecil.',
        'Three offset timings create a readable rhythm in a small space.',
      ),
      avoid: t(
        'Hindari titik saja untuk tugas panjang atau tindakan yang berisiko gagal.',
        'Avoid dots alone for long tasks or operations that may fail.',
      ),
      alternative: t(
        'Tampilkan status teks dan langkah yang bisa diambil pengguna.',
        'Show a text status and the next available action.',
      ),
      hint: t(
        'Perhatikan jeda kecil di antara pantulan tiap titik.',
        'Notice the short delay between each bounce.',
      ),
      html: `<div class="stage"><div class="reply" role="status"><span>${t('Menunggu balasan', 'Waiting for reply')}</span><div class="dots" aria-hidden="true"><i></i><i></i><i></i></div></div></div>`,
      css: `
.stage { background: #deedf5; }
.reply {
  min-inline-size: 152px;
  padding: 11px 15px 13px;
  border: 1px solid #91b0c9;
  border-radius: 17px 17px 17px 4px;
  background: #fff;
}
.reply span { font-size: 12px; }
.dots { display: flex; align-items: center; gap: 7px; block-size: 28px; padding-block-start: 7px; }
.dots i { inline-size: 8px; block-size: 8px; border-radius: 50%; background: #075a9d; animation: bounce .9s ease 4; }
.dots i:nth-child(2) { animation-delay: .13s; }
.dots i:nth-child(3) { animation-delay: .26s; }
@keyframes bounce { 40% { transform: translateY(-7px); } }
`,
    },
    {
      id: 'sticky-section',
      category: 'layout',
      name: 'Sticky Section',
      terms: t('scroll gulir pinned section judul tetap lengket', 'scroll pinned section sticky header'),
      use: t(
        'Daftar berkelompok yang perlu mempertahankan konteks saat digulir.',
        'Grouped lists that need to retain context while scrolling.',
      ),
      why: t(
        'Judul kelompok menempel hingga kelompok berikutnya mencapainya.',
        'The group title stays in view until the next group reaches it.',
      ),
      avoid: t(
        'Hindari judul yang memakan banyak ruang pada layar pendek.',
        'Avoid headers that use too much of a short viewport.',
      ),
      alternative: t('Ulangi label kelompok pada tiap baris.', 'Repeat the group label on each row.'),
      hint: t(
        'Gulir daftar di dalam bingkai. Dengan keyboard, fokuskan bingkai lalu gunakan panah.',
        'Scroll inside the frame. With a keyboard, focus the frame and use the arrow keys.',
      ),
      html: `<div class="stage"><div class="scroll" tabindex="0" role="region" aria-label="${t('Daftar observasi', 'Observation list')}">
  <section><h2>${t('Bibir pantai', 'Shoreline')}</h2>
    <p>${t('Arus pasang', 'Incoming tide')}</p><p>${t('Jejak ombak', 'Wave traces')}</p><p>${t('Garis pasir', 'Sand line')}</p></section>
  <section><h2>${t('Laut lepas', 'Open water')}</h2>
    <p>${t('Arus balik', 'Outgoing tide')}</p><p>${t('Angin barat', 'West wind')}</p><p>${t('Pelampung', 'Buoy')}</p></section>
</div></div>`,
      css: `
.stage { background: linear-gradient(155deg, #eaf5ff 45%, #cce8ff 45%); }
.scroll {
  inline-size: min(100%, 258px);
  block-size: 140px;
  overflow: auto;
  border: 1px solid #7897b4;
  border-radius: 12px;
  background: #fff;
  scrollbar-color: #6085a6 #e4eff8;
}
.scroll h2 {
  position: sticky;
  inset-block-start: 0;
  margin: 0;
  padding: 8px 12px;
  background: #102942;
  color: white;
  font-size: 13px;
}
.scroll p { margin: 0; padding: 8px 12px; border-bottom: 1px solid #dbe5ef; }
`,
    },
    {
      id: 'scroll-snap',
      category: 'layout',
      name: 'Scroll Snap',
      terms: t(
        'carousel galeri kartu geser jepret horizontal gulir',
        'carousel slide card snap horizontal scroll',
      ),
      use: t(
        'Galeri horizontal yang menampilkan kartu utuh.',
        'Horizontal galleries that present one whole card at a time.',
      ),
      why: t(
        'Kartu berhenti di posisi yang konsisten setelah digeser.',
        'Cards settle at a consistent position after scrolling.',
      ),
      avoid: t(
        'Jangan paksa snap untuk konten panjang yang harus dibaca di tengah kartu.',
        'Avoid mandatory snapping when long cards need to be read at intermediate positions.',
      ),
      alternative: t(
        'Gunakan daftar vertikal untuk layar sempit atau konten tak seragam.',
        'Use a vertical list for narrow screens or uneven content.',
      ),
      hint: t(
        'Geser ke samping, atau fokuskan bingkai lalu tekan panah kanan.',
        'Swipe sideways, or focus the frame and press the right arrow.',
      ),
      html: `<div class="stage"><div class="rail" tabindex="0" role="region" aria-label="${t('Tiga lanskap', 'Three landscapes')}">
  <div class="tile"><span>01</span><strong>${t('Pesisir', 'Coast')}</strong></div>
  <div class="tile"><span>02</span><strong>${t('Tebing', 'Cliff')}</strong></div>
  <div class="tile"><span>03</span><strong>${t('Pulau', 'Island')}</strong></div>
</div></div>`,
      css: `
.stage { background: #f0f7fd; }
.rail {
  display: flex;
  inline-size: min(100%, 258px);
  overflow: auto hidden;
  gap: 10px;
  padding-block-end: 5px;
  scroll-snap-type: x mandatory;
  scrollbar-color: #6085a6 #daeaf6;
}
.tile {
  display: flex;
  flex: 0 0 72%;
  min-block-size: 106px;
  flex-direction: column;
  justify-content: space-between;
  scroll-snap-align: start;
  padding: 12px;
  border: 1px solid #56748f;
  border-radius: 12px;
  background: linear-gradient(150deg, #bce5ff 65%, #83bbdf 65%);
}
.tile:nth-child(2) { background: linear-gradient(150deg, #fcf2dd 65%, #d9c595 65%); }
.tile:nth-child(3) { background: linear-gradient(150deg, #d6efeb 65%, #96c9bf 65%); }
.tile strong { font-size: 20px; }
`,
    },
    {
      id: 'accordion',
      category: 'layout',
      name: 'Accordion',
      terms: t('panel faq lipat buka tutup daftar detail', 'accordion disclosure collapsible panel faq'),
      use: t(
        'Pertanyaan umum dengan jawaban yang dibaca satu per satu.',
        'Common questions whose answers are read one at a time.',
      ),
      why: t(
        'Judul bisa dipindai tanpa menampilkan semua isi sekaligus.',
        'Readers can scan headings before opening each answer.',
      ),
      avoid: t(
        'Jangan sembunyikan instruksi penting sebelum pengunjung bertindak.',
        'Keep critical instructions visible before visitors act.',
      ),
      alternative: t(
        'Tampilkan bagian singkat langsung dengan judul yang jelas.',
        'Show short sections directly under clear headings.',
      ),
      hint: t(
        'Buka baris dengan ketuk, Enter atau Spasi.',
        'Open a row by tapping it or pressing Enter or Space.',
      ),
      html: `<div class="stage"><div class="questions">
  <details open><summary>${t('Bisa dipakai luring?', 'Does it work offline?')}</summary><p>${t('Ya, setelah diunduh.', 'Yes, after download.')}</p></details>
  <details><summary>${t('Perlu akun?', 'Do I need an account?')}</summary><p>${t('Demo terbuka untuk semua.', 'Demos are open to everyone.')}</p></details>
</div></div>`,
      css: `
.stage { background: #dce8f4; }
.questions {
  inline-size: min(100%, 254px);
  max-block-size: 144px;
  overflow: auto;
  padding: 4px 8px;
  border: 1px solid #8099b1;
  border-radius: 12px;
  background: #fff;
}
.questions details + details { border-top: 1px solid #d4e0ea; }
.questions summary {
  min-block-size: 44px;
  padding: 12px 9px;
  color: #075486;
  font-weight: 700;
  cursor: pointer;
}
.questions summary:focus-visible { outline-offset: -3px; }
.questions p { margin: 0; padding: 0 9px 9px; }
`,
    },
    {
      id: 'text-reveal',
      category: 'text',
      name: 'Text Reveal',
      terms: t(
        'teks muncul naik potong topeng animasi judul',
        'text reveal sliding headline mask entrance',
      ),
      use: t(
        'Judul pembuka singkat yang muncul bersama bagian baru.',
        'A short headline entering with a new section.',
      ),
      why: t(
        'Batas potong membuat gerakan naik terasa rapi.',
        'A clipped boundary gives the upward entrance a clean edge.',
      ),
      avoid: t(
        'Hindari menyembunyikan judul terlalu lama atau mengulang gerak otomatis.',
        'Avoid keeping the headline hidden or replaying it automatically.',
      ),
      alternative: t(
        'Tampilkan judul langsung tanpa gerakan.',
        'Show the headline immediately with no motion.',
      ),
      hint: t(
        'Sorot area untuk mengulang. Saat gerak dikurangi, judul terlihat langsung.',
        'Hover over the area to replay. With reduced motion, the title appears immediately.',
      ),
      html: `<div class="stage"><div class="reveal"><span>${t('Garis cakrawala', 'The horizon line')}</span></div></div>`,
      css: `
.stage { background: #0e2d49; color: #fff; }
.reveal {
  display: grid;
  overflow: hidden;
  padding: 5px 2px;
  border-bottom: 2px solid #8ed1ff;
  font-size: clamp(21px, 6vw, 29px);
  font-weight: 800;
  letter-spacing: -.035em;
}
.reveal span { display: block; animation: rise .55s cubic-bezier(.2,.8,.3,1); }
.stage:hover .reveal span, .stage.preview .reveal span { animation-name: replay-rise; }
@keyframes rise { from { transform: translateY(104%); } }
@keyframes replay-rise { from { transform: translateY(104%); } }
`,
    },
    {
      id: 'text-ellipsis',
      category: 'text',
      name: 'Text Ellipsis',
      terms: t(
        'teks panjang terpotong titik titik buka judul',
        'ellipsis truncate overflow long filename',
      ),
      use: t(
        'Nama berkas yang terlalu panjang untuk satu baris.',
        'File names that exceed a single line.',
      ),
      why: t(
        'Elipsis menandai potongan dan detail menyediakan nama lengkap.',
        'An ellipsis signals truncation, and an expandable detail shows the full name.',
      ),
      avoid: t(
        'Hindari pemotongan pada nama yang membedakan pilihan penting.',
        'Avoid truncation when a name distinguishes meaningful choices.',
      ),
      alternative: t(
        'Biarkan judul membungkus ke beberapa baris.',
        'Let the title wrap onto two or more lines.',
      ),
      hint: t(
        'Buka baris untuk membaca nama berkas lengkap.',
        'Open the row to read the full file name.',
      ),
      html: `<div class="stage"><details class="file"><summary><span>${t('Catatan perjalanan pesisir pada awal musim hujan', 'Notes from an early rainy-season coastal trip')}</span></summary></details></div>`,
      css: `
.stage { background: #f5ede0; }
.file {
  min-inline-size: 0;
  inline-size: min(100%, 232px);
  padding: 2px 8px;
  border: 1px solid #9b9d98;
  border-radius: 12px;
  background: #fff;
}
.file summary {
  min-block-size: 44px;
  display: flex;
  align-items: center;
  gap: 8px;
  list-style: none;
  padding: 8px;
  cursor: pointer;
}
.file summary::-webkit-details-marker { display: none; }
.file summary::before { content: '+'; flex: none; color: #075486; font-weight: 800; }
.file[open] summary::before { content: '−'; }
.file summary span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.file[open] summary span { white-space: normal; }
.file summary:focus-visible { outline-offset: -3px; }
`,
    },
    {
      id: 'text-highlight',
      category: 'text',
      name: 'Text Highlight',
      terms: t(
        'teks sorot stabilo sapu garis bawah kata kunci',
        'text highlight marker underline emphasis sweep',
      ),
      use: t('Kata kunci dalam judul atau kutipan singkat.', 'Keywords in a short heading or quote.'),
      why: t(
        'Sorotan membimbing pandangan tanpa memindahkan teks.',
        'The highlight guides attention without moving the text.',
      ),
      avoid: t(
        'Jangan mengandalkan sorotan warna saja untuk status penting.',
        'Provide a text cue when highlighting a meaningful status.',
      ),
      alternative: t(
        'Gunakan cetak tebal untuk penekanan yang tetap.',
        'Use bold weight for steady emphasis.',
      ),
      hint: t(
        'Sorot area untuk mengulang sapuan warna.',
        'Hover over the area to replay the highlight.',
      ),
      html: `<div class="stage"><p class="line">${t('Ikuti ', 'Follow ')}<mark>${t('arusnya', 'the current')}</mark>.</p></div>`,
      css: `
.stage { background: #ecf6fe; }
.line { margin: 0; font-size: clamp(22px, 6vw, 30px); font-weight: 750; letter-spacing: -.04em; text-align: center; }
.line mark {
  padding: 0 2px 2px;
  background: linear-gradient(#8ccfff, #8ccfff) 0 83% / 100% 38% no-repeat;
  color: inherit;
  animation: mark-in .65s ease-out;
}
.stage:hover mark, .stage.preview mark { animation-name: mark-replay; }
@keyframes mark-in { from { background-size: 0 38%; } }
@keyframes mark-replay { from { background-size: 0 38%; } }
`,
    },
  ]
  return entries.map(({ css, ...entry }) => ({
    ...entry,
    css: [stage, css.trim(), reduced].join('\n\n'),
  }))
}
