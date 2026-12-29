import { plates, diagram } from './illustrations.mjs'
import { lab, pair } from './lab.mjs'
import { scroll } from './scrollTimeline.mjs'

const actions = [
  [
    'a33b',
    'Garis kontur|Outline drawing',
    'Garis luar tergambar lebih dahulu, kemudian bidang terisi.|The outlines are traced before their interiors fill in.',
    'from{stroke-dasharray:1;stroke-dashoffset:1;fill-opacity:0;stroke:white}72%{stroke-dasharray:1;stroke-dashoffset:0;fill-opacity:0;stroke:white}to{stroke-dasharray:1;stroke-dashoffset:0;fill-opacity:1;stroke:var(--navy)}',
    0.53,
  ],
  [
    'a32b',
    'Rotasi berlawanan|Counter-rotation',
    'Bagian bersebelahan berputar berlawanan arah pada sumbu masing-masing.|Adjacent parts rotate in opposite directions around their own axes.',
    'from{transform:rotate(var(--spin)) scale(.68)}to{transform:rotate(0deg) scale(1)}',
  ],
  [
    'a36b',
    'Sapuan bergantian|Alternating wipe',
    'Bidang terbuka bergantian dari kiri dan kanan.|Parts are uncovered alternately from left and right.',
    'from{clip-path:inset(0 var(--right) 0 var(--left))}to{clip-path:inset(0 0 0 0)}',
  ],
  [
    'a39b',
    'Lipatan horizontal|Horizontal fold',
    'Setiap bagian terbuka dari tepi yang menjadi engselnya.|Each part unfolds from a hinged edge.',
    'from{transform:perspective(360px) rotateX(89deg)}to{transform:perspective(360px) rotateX(0deg)}',
    0.42,
    'transform-origin:50% var(--right)',
  ],
  [
    'a41b',
    'Peregangan|Stretch',
    'Setiap lapisan memanjang sambil menyempit lalu kembali ke proporsi semula.|Layers stretch and narrow before returning to their original proportions.',
    'from{transform:scale(1.3,.18)}55%{transform:scale(.62,1.42)}to{transform:scale(1)}',
  ],
  [
    'a47b',
    'Kedalaman lapisan|Layer depth',
    'Bagian terdepan bergerak vertikal lebih cepat daripada bagian di belakangnya.|Foreground parts travel vertically faster than the layers behind.',
    'from{transform:translateY(var(--distance))}to{transform:translateY(0)}',
    0.39,
  ],
  [
    'a46b',
    'Paralaks terbalik|Inverse parallax',
    'Dua pasang lapisan berpindah secara diagonal dengan arah berlawanan.|Two pairs move diagonally in opposite directions.',
    'from{transform:translate(var(--shift),var(--lift))}to{transform:translate(0,0)}',
    0.47,
  ],
  [
    'a60b',
    'Urutan masuk|Staggered entrance',
    'Bagian berikutnya mulai naik sebelum bagian sebelumnya selesai.|The next piece rises just before the previous one settles.',
    'from{transform:translateY(65px);opacity:.12}to{transform:translateY(0);opacity:1}',
    0.59,
    'animation-range:var(--start) var(--end);--timing:ease-out',
  ],
  [
    'a31b',
    'Pembesaran detail|Detail zoom',
    'Bidang membesar bersama menuju detail terakhir.|The assembled image zooms toward its final detail.',
    'from{transform:scale(.65)}to{transform:scale(1.95)}',
    0.74,
    'transform-box:view-box;transform-origin:50% 45%',
  ],
  [
    'a35b',
    'Separasi warna|Color separation',
    'Warna hasil cetak muncul satu per satu dari sketsa monokrom.|Print colors emerge one by one from a monochrome proof.',
    'from{fill:var(--line);stroke:var(--paper)}to{fill:var(--paint);stroke:var(--navy)}',
    0.49,
    'animation-range:var(--start) var(--end)',
  ],
  [
    'a40b',
    'Peralihan fokus|Focus pull',
    'Ketajaman berpindah dari bidang dasar menuju detail atas.|Focus travels from the base to upper details.',
    'from{filter:blur(5px);opacity:.54}45%,60%{filter:blur(0);opacity:1}to{filter:blur(2px);opacity:.74}',
    0.64,
    'animation-range:var(--start) var(--end)',
  ],
  [
    'a61b',
    'Sorotan berurutan|Sequential highlight',
    'Satu bagian menonjol bergantian sementara yang lain meredup.|One piece at a time stands out while the others dim.',
    'from,to{opacity:.32;transform:scale(.94)}50%{opacity:1;transform:scale(1.18)}',
    0.51,
    'animation-range:var(--start) var(--end)',
  ],
]
function variables(i) {
  const odd = i % 2
  return (
    'style="--start:' +
    i * 19 +
    '%;--end:' +
    (i * 19 + 43) +
    '%;--spin:' +
    (odd ? -140 : 140) +
    'deg;--shift:' +
    (odd ? -148 : 148) +
    'px;--lift:' +
    (odd ? 72 : -72) +
    'px;--distance:' +
    (i + 1) * 36 +
    'px;--right:' +
    (odd ? 0 : 100) +
    '%;--left:' +
    (odd ? 100 : 0) +
    '%;--paint:var(--' +
    ['sky', 'aqua', 'coral', 'butter'][i] +
    ')"'
  )
}
export const assembly = lab(
  actions,
  plates,
  (id, [title, why, frames, sample, extra = ''], [name, where, ...paths]) =>
    scroll(
      id,
      pair(title, name),
      where,
      why,
      diagram(paths, variables, sample),
      '.stage .item{transform-box:fill-box;transform-origin:center;' + extra + '}',
      frames,
      'image',
      true,
    ),
)
assembly.push(
  scroll(
    'a09b',
    'Indikator putaran|Lap progress',
    'Rekap olahraga|Activity summaries',
    'Panjang busur menunjukkan bagian lintasan yang telah ditempuh.|Arc length indicates the completed portion of the course.',
    '<svg viewBox="0 0 360 172" data-scroll-sample=".71"><g stroke-width="17" fill="none"><rect x="41" y="25" width="278" height="122" rx="61" stroke="#34546d"/><rect class="item" x="41" y="25" width="278" height="122" rx="61" stroke="var(--aqua)" pathLength="1" stroke-linecap="round"/></g><path d="M160 60L208 86L160 112Z" fill="var(--butter)"/></svg>',
    '.item{stroke-dasharray:1}',
    'from{stroke-dashoffset:1}to{stroke-dashoffset:0}',
    'progress',
    true,
  ),
  scroll(
    'a43b',
    'Desain dan cetak|Design and print',
    'Pemeriksaan separasi tinta|Ink separation review',
    'Geser batas horizontal untuk membandingkan bentang warna dengan arsiran cetak.|Move the horizontal boundary to compare flat colors and print hatching.',
    '<svg viewBox="0 0 360 172" data-scroll-sample=".48"><defs><pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle r="2" cx="3" cy="3" fill="var(--accent)"/></pattern><path id="shape" d="M50 149L165 19L195 60L234 22L314 149Z"/></defs><use href="#shape" fill="var(--coral)"/><g class="item"><rect width="360" height="172" rx="18" fill="var(--second)"/><use href="#shape" fill="url(#dots)"/></g></svg>',
    '.item{clip-path:inset(0 0 48%)}',
    'from{clip-path:inset(0 0 100%)}to{clip-path:inset(0 0 0%)}',
    'image',
    true,
  ),
)
