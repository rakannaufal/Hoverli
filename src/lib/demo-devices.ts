import type { PickText, Row } from './shared'

// Recommend a design context, independent of engine support and QA evidence.
// Use only fields shared by the localized detail and the compact search index.
export type DeviceSource = Pick<Row, 'id' | 'name' | 'topic' | 'trigger'>
const devices = {
  web: ['monitor'],
  mobile: ['phone'],
  both: ['monitor', 'phone'],
} as const

// Only the current locale is embedded in the page. A search or a switch
// between demos can reuse it without fetching a device profile per card.
export function deviceGuides(t: PickText) {
  function advice(platform: keyof typeof devices, id: string, en: string) {
    return { platform, reason: t(id, en) }
  }
  return {
    pin: advice(
      'web',
      'Di layar lebar, ilustrasi bisa tetap terlihat di samping teks yang bergulir. Di ponsel, letakkan ilustrasi di antara langkah agar teks tetap terbaca.',
      'A wide screen keeps the illustration beside the scrolling text. On phones, place it between steps to leave room for reading.',
    ),
    panels: advice(
      'web',
      'Layar lebar memberi ruang untuk melihat dua bagian sekaligus. Di ponsel, buka satu bagian per layar dan simpan posisi saat kembali.',
      'A wide screen keeps two sections in view together. On phones, show one section at a time and preserve the return position.',
    ),
    precision: advice(
      'web',
      'Kursor memudahkan pemilihan titik kecil tanpa menutupi detail. Untuk layar sentuh, perbesar pegangan dan sediakan kontrol langkah demi langkah.',
      'A pointer can target small details without covering them. On touchscreens, enlarge handles and offer step controls.',
    ),
    editor: advice(
      'web',
      'Layar lebar memberi ruang untuk membandingkan perubahan dengan sumbernya. Di ponsel, pertahankan pilihan saat pengguna berganti antara pratinjau dan kontrol.',
      'A wide screen lets people compare edits with the original. On phones, preserve the selection when switching between controls and preview.',
    ),
    rail: advice(
      'mobile',
      'Jari bisa menyusuri banyak pilihan dalam satu gerakan. Perlihatkan nilai yang aktif di luar area sentuh dan sediakan ketukan untuk memilih satu langkah.',
      'A finger can travel through many choices in one gesture. Show the current value away from the fingertip and offer taps for single steps.',
    ),
    hover: advice(
      'web',
      'Kursor bisa menyorot elemen sebelum pengguna mengekliknya. Tampilkan petunjuk yang sama saat fokus dan sediakan ketukan di ponsel.',
      'A pointer can reveal a cue before a click. Show the same cue on focus and offer a tap action on phones.',
    ),
    pointer: advice(
      'web',
      'Efek mengikuti posisi kursor, bahkan saat tombol tetikus dilepas. Di ponsel, tampilkan umpan balik di titik sentuh selama jari menempel.',
      'The effect tracks the pointer even with no mouse button held. On phones, give feedback at the touch point while the finger is down.',
    ),
    space: advice(
      'web',
      'Layar lebar memudahkan pengguna melihat objek dan batas ruang saat mencoba simulasi ini dengan kursor. Uji pelacakan asli pada perangkat yang mendukungnya.',
      'A wide screen keeps objects and spatial boundaries visible in this pointer simulation. Test actual tracking on hardware that supports it.',
    ),
    keys: advice(
      'web',
      'Keyboard fisik memudahkan perpindahan dan perintah berulang. Di ponsel, tampilkan tindakan yang sama lewat tombol atau menu.',
      'A physical keyboard makes repeated commands and navigation quicker. On phones, expose the same actions as buttons or menu items.',
    ),
    data: advice(
      'web',
      'Layar lebar memudahkan perbandingan beberapa nilai tanpa kehilangan label. Di ponsel, dahulukan ringkasan dan buka rincian saat diketuk.',
      'A wide screen keeps labels visible while comparing values. On phones, lead with a summary and reveal details on tap.',
    ),
    bottom: advice(
      'mobile',
      'Kontrol di tepi bawah mudah dijangkau ibu jari. Sisakan ruang untuk gestur sistem dan keyboard layar.',
      'Controls near the bottom are within thumb reach. Leave room for system gestures and the on-screen keyboard.',
    ),
    compact: advice(
      'mobile',
      'Ruang layar ponsel terbatas. Tampilkan isi utama lebih dulu dan beri jalan singkat untuk membuka pilihan lain.',
      'Phone screens have limited room. Keep the main content visible and put secondary options within easy reach.',
    ),
    viewport: advice(
      'mobile',
      'Area yang terlihat bisa berubah saat ponsel diputar atau keyboard muncul. Jaga agar kontrol penting tetap terlihat dan bisa diketuk.',
      'Rotating a phone or opening the keyboard changes the visible area. Keep essential controls visible and tappable.',
    ),
    gesture: advice(
      'mobile',
      'Gerakan jari langsung pada objek membuat arah tindakan mudah dipahami. Sediakan tombol alternatif dan hindari benturan dengan gestur sistem.',
      'Moving a finger directly over an object makes the direction clear. Offer a button alternative and avoid conflicts with system gestures.',
    ),
    fingers: advice(
      'mobile',
      'Pada layar sentuh, beberapa jari dapat mengatur objek langsung di tempatnya. Demo ini menyimulasikan gestur. Sediakan juga cara dengan satu ketukan.',
      'A touchscreen lets multiple fingers manipulate an object in place. This demo simulates the gesture. Also offer a single-tap alternative.',
    ),
    hold: advice(
      'mobile',
      'Menahan jari membedakan tindakan lanjutan dari ketukan biasa. Tunjukkan progres dan izinkan pengguna melepas jari untuk membatalkan.',
      'Holding a finger down distinguishes a secondary action from a tap. Show progress and let users lift their finger to cancel.',
    ),
    touch: advice(
      'mobile',
      'Jari menutupi sebagian layar saat memilih. Beri jarak antartarget dan pastikan pilihan tetap terlihat di dekat titik sentuh.',
      'A finger covers part of the screen during selection. Space targets apart and keep the selection visible near the touch point.',
    ),
    sensor: advice(
      'mobile',
      'Ponsel bisa digerakkan sambil melihat hasilnya. Demo ini menyimulasikan gerak perangkat. Sediakan kontrol manual jika sensor tidak tersedia.',
      'A phone can move while the result stays in view. This demo simulates device motion. Offer manual controls when sensors are unavailable.',
    ),
    scroll: advice(
      'both',
      'Pembaca mengatur laju dengan roda tetikus, trackpad, atau usapan jari. Di layar pendek, pastikan tiap tahap bisa dilewati dengan gulir biasa.',
      'Readers set the pace with a wheel, trackpad or swipe. On short screens, keep each step reachable through normal scrolling.',
    ),
    swipe: advice(
      'both',
      'Deretan konten bisa dijelajahi dengan usapan di ponsel atau tombol panah di desktop. Sisakan petunjuk bahwa masih ada isi berikutnya.',
      'A sequence can be browsed by swiping on phones or using arrow buttons on desktop. Leave a cue that more content follows.',
    ),
    context: advice(
      'both',
      'Menu bisa muncul di dekat pilihan lewat klik kanan atau tekan lama. Sediakan tombol menu yang terlihat agar tindakan juga mudah ditemukan tanpa gestur.',
      'A right-click or long press can open actions beside a selection. Include a visible menu button so the actions are discoverable without gestures.',
    ),
    adjustment: advice(
      'both',
      'Perubahan bisa diikuti sambil menggeser kontrol dengan kursor atau jari. Di ponsel, letakkan hasil di atas kontrol agar tidak tertutup.',
      'Users can follow the change while moving a control with a pointer or finger. On phones, keep the result above the control so it stays visible.',
    ),
    feedback: advice(
      'both',
      'Perubahan status terlihat tanpa perlu mengarahkan kursor. Letakkan umpan balik di dekat tindakan agar mudah ditemukan di layar kecil maupun besar.',
      'Status changes are visible without hovering. Keep feedback near the action so it is easy to spot at any screen size.',
    ),
    type: advice(
      'both',
      'Efek mengikuti bentuk teks. Uji pemenggalan baris pada layar sempit agar kata penting tetap utuh dan terbaca.',
      'The effect follows the text. Check line breaks on narrow screens so important words stay intact and legible.',
    ),
    layout: advice(
      'both',
      'Urutan isi bisa dipertahankan saat beberapa kolom berubah menjadi satu. Di ponsel, tempatkan tindakan utama dekat isi yang terkait.',
      'Content can keep its reading order as columns stack. On phones, keep the main action close to the content it affects.',
    ),
    theme: advice(
      'both',
      'Di aplikasi baca atau dasbor, sediakan pilihan Terang, Gelap, dan Sistem. Ikuti perubahan tema perangkat hanya saat Sistem dipilih.',
      'Offer Light, Dark and System in readers and dashboards. Follow device theme changes only when System is selected.',
    ),
    input: advice(
      'both',
      'Pengguna bisa mengisi atau memilih dengan keyboard maupun sentuhan. Di ponsel, jaga agar kolom aktif dan pesannya tetap terlihat saat mengetik.',
      'Entries and choices work with a keyboard or touch. On phones, keep the active field and its message visible while typing.',
    ),
    chart: advice(
      'both',
      'Nilai utama bisa dibaca di kedua ukuran layar. Ringkas label di ponsel dan tampilkan detail lewat ketukan atau fokus.',
      'The key value can be read on either screen size. Shorten labels on phones and expose details on tap or focus.',
    ),
    visual: advice(
      'both',
      'Efek terlihat tanpa perlu mengarahkan kursor. Pertahankan titik fokus saat gambar menyempit dan sediakan versi diam untuk pengguna yang membatasi gerak.',
      'The effect is visible without hovering. Preserve the focal point in narrow frames and offer a still version for reduced motion.',
    ),
    style: advice(
      'both',
      'Warna, bentuk, dan tipografi bisa dipakai di berbagai ukuran layar. Di ponsel, sederhanakan detail kecil dan periksa kontras teks di atas latar.',
      'Color, shape and typography carry across screen sizes. Simplify small details on phones and check text contrast against the background.',
    ),
    action: advice(
      'both',
      'Tindakan yang sama bisa dipicu dengan klik atau ketukan. Buat target cukup lebar untuk jari dan tampilkan fokus saat memakai keyboard.',
      'A click or tap can trigger the same action. Make targets finger-sized and show focus during keyboard use.',
    ),
  }
}

type Guides = ReturnType<typeof deviceGuides>
function guide({ id, name, trigger, topic }: DeviceSource, guides: Guides) {
  if (id === 'q51a') return guides.theme
  if (/^(h10|h79|i27|q05|j84)a$/.test(id)) return guides.keys
  if (/^(l22|l23|l25|l28|l30|l34|a14|f60)a$/.test(id)) return guides.data
  if (/^(l35|m07|s28)a$/.test(id)) return guides.panels
  if (/^(j109|s30|e90)a$/.test(id)) return guides.editor
  if (/^(h52|r56|s49|k46)a$/.test(id)) return guides.compact
  if (/^(m27|j971|j101)a$/.test(id)) return guides.compact
  if (/^(m15|m16|m63|m973)a$/.test(id)) return guides.editor
  if (/^(m19|m53|m59|m61|i38|j56)a$/.test(id)) return guides.panels
  if (id === 'j76a') return guides.keys
  if (/^(f32|h71|j45)a$/.test(id)) return guides.rail
  if (id === 'k48a') return guides.compact
  if (id === 'p67a') return guides.bottom
  if (id === 'l20a') return guides.layout
  if (/^(a90|f45|f48|f50|f69|f70|f970|p20)a$/.test(id)) return guides.precision
  if (/^(d96|f72|h69|j78|j81|j970|k19|k20|s58)a$/.test(id)) return guides.keys
  if (/^(l26|l66|l99|l107|l970|l971|m970|m971)a$/.test(id)) return guides.data
  if (id === 'g970a') return guides.panels
  if (/^(b970|b971|e67|e91|e970|e974|o22|o70|o78|o92|o95|o970|s27|s29|t42)a$/.test(id))
    return guides.editor
  // Some touch and motion patterns use a mouse-controlled simulation.
  if (/^o30\da$/.test(id)) return guides.sensor
  if (/^o(38[3-9]|39[0-2])a$/.test(id)) return guides.space
  if (
    /^(Two-Finger Tap|Three-Finger Swipe|Pinch to Close|Pinch to Group|Spread to Expand|Twist to Reset)$/.test(
      name,
    )
  )
    return guides.fingers
  if (/^g37[4-9]a$|^g38[013]a$/.test(id) || name === 'Virtual Keyboard') return guides.viewport
  if (/Bottom (Sheet|Navigation|Action Bar)|Sheet Snap/.test(name)) return guides.bottom
  if (/Long Press|Hold to Confirm/.test(name)) return guides.hold
  if (/Swipe|Pull to Refresh|Double Tap and Drag|Drag Through Menu/.test(name)) return guides.gesture
  if (
    /^(Tap to Move|One-Handed Mode|Left-Handed Layout|Touch Exploration|Accidental Touch Guard|Tap Target Expansion|Spatial Navigation|Cursor Ripple)$/.test(
      name,
    )
  )
    return guides.touch
  if (/^(p50a|b86a|d82a)$/.test(id)) return guides.compact
  if (name === 'Pinned Section') return guides.pin
  if (name === 'Context Menu') return guides.context
  if (/^(Cursor (?!Picker)|Pointer-Driven)/.test(name)) return guides.pointer
  if (/Command Palette|Shortcut|Keyboard Mode|Keyboard Layout/.test(name)) return guides.keys
  if (
    /^(Comparison Table|Sortable Table|Transpose Table|Brush and Link|Brushing and Linking|Multi-Column Sort|Repeated Table Header|Retention Cohort Table|Browser Support Table)|^Column |^Dashboard /.test(
      name,
    )
  )
    return guides.data
  if (
    /Master–Detail|Sidebar|Split View|Multi-Pane|Inspector Panel|Dockable Panels|Tear-Off Panels|Resizable Panel|Side-by-Side|Split Editor|Mega Menu|Synchronized Scrolling|Window Controls Overlay|Desktop Metaphor/.test(
      name,
    )
  )
    return guides.panels
  if (
    /^f3(1[89]|2[0-7])a$|^b39[0-47]a$|^k(33[7-9]|34[0-4])a$|^p(39[89]|40[0-4])a$/.test(id) ||
    /Timeline Scrubber|Ripple Edit|Audio Waveform|Crosshair Cursor|^Pointer|Large Pointer|Image Magnifier|Keyframe Diamond|Pressure Eraser|Drag to Reorder|Drag Constraint|Inertial Throw|Chorded Mouse|Vertex Snapping|Face Selection|Angle Measurement|Distance Measurement|Surface Area Measurement/.test(
      name,
    )
  )
    return guides.precision
  if (trigger === 'hover') return guides.hover
  if (trigger === 'focus') return guides.keys
  if (/Image Carousel|Scroll Snap/.test(name)) return guides.swipe
  if (trigger === 'scroll' || topic === 'scroll') return guides.scroll
  if (topic === 'loading' || topic === 'status') return guides.feedback
  if (topic === 'data') return guides.chart
  if (topic === 'input') return guides.input
  if (trigger === 'drag' || trigger === 'input') return guides.adjustment
  if (topic === 'type') return guides.type
  if (topic === 'layout') return guides.layout
  if (id.startsWith('n') && trigger === 'view') return guides.style
  return trigger === 'view' ? guides.visual : guides.action
}

export function deviceFit(item: DeviceSource, t: PickText, guides: Guides) {
  const { platform, reason } = guide(item, guides)
  const label = {
    web: t('Web desktop', 'Desktop web'),
    mobile: t('Ponsel', 'Mobile'),
    both: t('Web desktop dan ponsel', 'Desktop web and mobile'),
  }[platform]
  const title = t('Cocok untuk ', 'Best on ') + label.toLowerCase()
  return { platform, icons: devices[platform], label, reason, title }
}
