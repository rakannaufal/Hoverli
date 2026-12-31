import { series } from './series/index.mjs'
import { interactions } from './interactions/index.mjs'
import { collection } from './v8/release.mjs'

// Classify the subject of the lesson, not incidental playback or navigation controls.
export const components = [
  [
    'button',
    'Tombol',
    'Button',
    ['c01a', 'c53a', 'b01a', 'n03a', 'n06a', 'p08a', 'q01a', 'r05a', 's06a'],
  ],
  ['switch', 'Sakelar', 'Switch', ['b118a']],
  ['card', 'Kartu', 'Card', ['f46a', 'g03a', 'm02b', 'o01a', 'o02a', 'q08a']],
  ['field', 'Kolom isian', 'Input field', ['j01a', 'j01b', 'j02a', 'j06a', 'j09a', 'q02a']],
  ['selector', 'Kontrol pilihan', 'Selection control', ['c17a', 'j03a', 'j08a', 'l04a', 'r06a', 'r12a']],
  ['slider', 'Penggeser', 'Slider', ['e01a', 't24a']],
  ['search', 'Pencarian dan filter', 'Search and filters', ['h06a', 'k01a', 'k02a', 'k03a', 'k06a']],
  ['navigation', 'Menu dan tab', 'Menus and tabs', ['a07a', 'h01a', 'h02a', 'h03a', 'h04a', 'h07a']],
  [
    'dialog',
    'Dialog dan popover',
    'Dialogs and popovers',
    ['i02a', 'i03a', 'i04a', 'i05a', 'i07a', 'r04a'],
  ],
  ['panel', 'Panel', 'Panel', ['b02b', 'f09a', 'g01a', 'g01b', 'i01a', 'm01a', 'm04a', 'n01a']],
  ['list', 'Daftar', 'List', ['f01a', 'm02a', 'n02a', 'n05a', 'q06a', 's01a']],
  ['table', 'Tabel', 'Table', ['a02a', 'g06a', 'l01a', 'l03a']],
  ['chart', 'Grafik dan diagram', 'Charts and diagrams', ['a04a', 'l02a', 'o03a', 'o04a']],
  ['progress', 'Indikator progres', 'Progress indicator', ['a09a', 'c02a', 'c03a', 'c13a']],
  ['message', 'Pesan dan notifikasi', 'Messages and notifications', ['c05a', 's05a']],
  [
    'section',
    'Bagian halaman',
    'Page section',
    ['a01a', 'a01b', 'a05a', 'a06a', 'a29a', 'g02a', 'g05a', 't01a'],
  ],
  [
    'text',
    'Teks dan angka',
    'Text and numbers',
    ['d01a', 'd06a', 'd08a', 'd10a', 'd11a', 'd12a', 'd13a', 'n07a'],
  ],
  [
    'image',
    'Gambar dan galeri',
    'Images and galleries',
    ['b02a', 'b03a', 'b08a', 'b37a', 'e02a', 'e03a', 'e05a', 'e11a', 'n08a'],
  ],
  ['cursor', 'Kursor', 'Cursor', ['p02a', 'p04a', 'p09a']],
  [
    'path',
    'Bentuk dan jalur',
    'Shapes and paths',
    ['a03a', 'b01b', 'b04a', 'b105a', 'b196a', 'f47a', 'q46a', 't39a'],
  ],
  ['grid', 'Kisi dan susunan', 'Grids and groups', ['b05a', 'b09a', 't31a']],
  ['timeline', 'Garis waktu', 'Timeline', ['b153a', 'b154a', 't25a', 't28a', 't29a', 't40a']],
]

for (const lesson of [...series, ...collection, ...interactions]) {
  const group = components.find(([key]) => key === lesson.component)
  if (!group) throw Error('Missing component for ' + lesson.id)
  group[3].push(lesson.id)
}
