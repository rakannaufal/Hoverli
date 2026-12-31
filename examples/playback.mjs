import { series } from './series/index.mjs'
import { interactions } from './interactions/index.mjs'
import { collection } from './v8/release.mjs'

// Every scenario is assigned explicitly. The trigger describes the lesson, not the player.
const groups = {
  interactive:
    'a01a a01b a02a a03a a04a a05a a06a a07a a09a a29a b01a b01b b02a b02b b05a b118a c01a c03a c05a c13a c17a c53a d01a d06a e01a e03a e05a e11a f01a f09a f46a f47a g01a g01b g02a g03a g06a h01a h02a h03a h04a h06a h07a i01a i02a i03a i04a i05a i07a j01a j01b j02a j03a j06a j08a j09a k01a k02a k03a k06a l01a l02a l03a l04a m01a m02a m02b m04a n01a n02a n03a n06a n08a o01a o02a p02a p04a p08a p09a q01a q02a q06a q08a q46a r04a r05a r06a r12a s01a s05a s06a t01a t24a t25a t28a t40a'.split(
      ' ',
    ),
  auto: 'b03a b04a b08a b09a b105a b153a b154a b196a b37a c02a d08a d11a d12a d13a e02a o03a o04a t29a t31a t39a'.split(
    ' ',
  ),
  static: 'd10a g05a n05a n07a'.split(' '),
}
export const modes = new Map(
  Object.entries(groups).flatMap(([mode, ids]) => ids.map((id) => [id, mode])),
)
if (modes.size !== Object.values(groups).flat().length) throw Error('Overlapping playback modes')

for (const lesson of [...series, ...collection, ...interactions]) {
  if (modes.has(lesson.id)) throw Error('Duplicate playback ID ' + lesson.id)
  modes.set(lesson.id, lesson.mode)
}

const cues = {
  b03a: [
    'Amati peralihan dari bukit ke danau. Ganti gambar untuk membaliknya.',
    'Watch the hills fade into a lake. Switch images to reverse it.',
  ],
  b04a: [
    'Amati lingkaran yang berubah menjadi kelopak. Ubah bentuk untuk kembali.',
    'Watch a circle turn into a petal. Change the shape to go back.',
  ],
  b08a: [
    'Amati bukaan lingkaran yang memperlihatkan danau. Ganti gambar untuk kembali.',
    'Watch a circular mask reveal the lake. Switch images to go back.',
  ],
  b09a: [
    'Perhatikan ketujuh warna muncul dari tengah ke tepi.',
    'Watch seven colors enter from the center out.',
  ],
  b37a: [
    'Amati sapuan diagonal. Ganti gambar untuk melihat arah sebaliknya.',
    'Watch the diagonal wipe. Switch images to reverse it.',
  ],
  b105a: ['Ikuti garis yang tergambar hingga ujung rute.', 'Follow the line as it draws the route.'],
  b153a: [
    'Perhatikan jalur warna mulai setelah sketsa selesai.',
    'Notice how the color track starts after the sketch ends.',
  ],
  b154a: ['Bandingkan dua jalur yang dimulai bersamaan.', 'Compare two tracks starting together.'],
  b196a: [
    'Ikuti titik dari awal hingga ujung kurva.',
    'Follow the dot from the start to the end of the curve.',
  ],
  c02a: [
    'Perhatikan ruang yang disediakan sebelum isi artikel muncul.',
    'Watch the space reserved for the article before it appears.',
  ],
  d08a: ['Amati jarak bertambah dari 0 hingga 128 km.', 'Watch the distance count up from 0 to 128 km.'],
  d11a: [
    'Perhatikan tiap huruf pada kata Panorama.',
    'Watch the letters in Panorama appear one at a time.',
  ],
  d12a: ['Perhatikan judul muncul kata demi kata.', 'Watch the headline appear one word at a time.'],
  d13a: ['Amati tiap baris naik dari balik batasnya.', 'Watch each line rise from behind its mask.'],
  e02a: [
    'Amati panorama terbuka. Gunakan tombol untuk menutupnya kembali.',
    'Watch the panorama open. Use the button to close it.',
  ],
  o03a: [
    'Bandingkan tampak isometrik dan tampak atas dengan Ubah proyeksi.',
    'Use Change projection to compare isometric and top views.',
  ],
  o04a: [
    'Periksa label tiap lapisan saat terpisah. Satukan untuk melihat hasilnya.',
    'Read each layer label as it separates. Reassemble the layers to see the result.',
  ],
  t29a: [
    'Ikuti penanda yang bergerak maju lalu kembali sekali.',
    'Follow the marker on one round trip.',
  ],
  t31a: [
    'Amati batang muncul dari kedua tepi ke tengah.',
    'Watch the bars appear from both edges toward the center.',
  ],
  t39a: [
    'Perhatikan jarum melewati utara. Tekan tombol sudut untuk membalik arah.',
    'Watch the needle cross north. Use the angle button to reverse it.',
  ],
}

export function playbackCue(id, t) {
  if (!cues[id]) throw Error('Missing playback cue ' + id)
  return t(...cues[id])
}

// Included verbatim in both the standalone example and the embedded demo.
export const playback = `
function setupPlayback(run, reversible = false) {
  const button = document.querySelector('#go')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const embedded = window !== window.parent
  let turn = 0
  async function play() {
    const id = ++turn
    dispatchEvent(new Event('example:start'))
    await run()
    if (turn === id) dispatchEvent(new Event('example:end'))
  }
  button.hidden = !reversible && (embedded || reduced.matches)
  button.addEventListener('click', play)
  if (embedded) {
    addEventListener('example:play', play, {once: true})
  } else if (location.hash !== '#poster' && !reduced.matches && !navigator.connection?.saveData) {
    addEventListener('load', () => {
      if (!turn) requestAnimationFrame(() => { if (!turn) play() })
    }, {once: true})
  }
}
`
export const autoChange = `
const stage=document.querySelector('.stage')
setupPlayback(async () => {
  stage.classList.toggle('active')
  await Promise.allSettled(stage.getAnimations({subtree:true}).map(effect=>effect.finished))
},true)`
