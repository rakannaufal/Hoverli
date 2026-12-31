import { patternKey } from './pattern-key.mjs'
import { choose, routes, type Detail, type Locale, type Reading, type Row } from './shared'

export const patternId = (item: Row | Reading) =>
  'copy' in item ? patternKey(item.id).toUpperCase() : item.id

// Observations distinguish similar patterns. Technique names describe possible implementations.
export function comparisons(lang: Locale): { question: string; options: Record<string, string> }[] {
  const t = choose(lang)
  return [
    {
      question: t('Saat digulir, bagian mana yang tetap terlihat?', 'What stays in view as you scroll?'),
      options: {
        A01: t(
          'Foto tertahan saat teks bergulir, lalu lepas di akhir bagian.',
          'The image stays still as text scrolls, then releases at the end.',
        ),
        A05: t(
          'Latar tetap bergerak, dengan kecepatan berbeda dari teks.',
          'The background keeps moving at a different speed from the text.',
        ),
        A02: t(
          'Judul halaman atau tabel menempel di tepi layar.',
          'A page or table heading sticks to the edge of the screen.',
        ),
      },
    },
    {
      question: t(
        'Bagaimana kotak yang berbeda ukuran tersusun?',
        'How do the different sizes fit together?',
      ),
      options: {
        G36: t(
          'Kartu merentang beberapa petak dengan tepi yang sejajar.',
          'Cards span cells and share aligned edges.',
        ),
        G03: t(
          'Tinggi foto berbeda. Foto berikutnya mengisi celah terdekat.',
          'Photos vary in height. The next photo fills the nearest gap.',
        ),
      },
    },
    {
      question: t(
        'Yang terlihat seperti kaca itu panelnya atau seluruh gaya desainnya?',
        'Is the glass effect on one surface or throughout the design?',
      ),
      options: {
        N01: t(
          'Panel tembus pandang, tepi terang dan lapisan bertumpuk membentuk satu gaya.',
          'Translucent panels, light edges and overlapping layers form a visual style.',
        ),
        N51: t(
          'Bagian latar tepat di balik panel terlihat buram.',
          'Only the background directly under the panel is blurred.',
        ),
      },
    },
    {
      question: t('Bagaimana warna dipadukan?', 'How are the colors combined?'),
      options: {
        N07: t(
          'Satu warna tampil dalam berbagai tingkat kecerahan.',
          'One color appears in several lighter and darker shades.',
        ),
        E09: t(
          'Bagian gelap dan terang pada gambar memakai dua warna berbeda.',
          'Two colors map to the light and dark areas of an image.',
        ),
        N08: t(
          'Beberapa warna berbaur bebas tanpa garis batas yang jelas.',
          'Several colors blend without distinct edges.',
        ),
      },
    },
    {
      question: t('Apa yang mengikuti kursor?', 'What follows the pointer?'),
      options: {
        C52: t(
          'Tombol mendekati kursor saat kursor berada di dekatnya.',
          'The button is drawn toward the pointer when it gets close.',
        ),
        P02: t(
          'Objek kecil terus mengikuti jejak penunjuk.',
          'A small object trails the pointer across the surface.',
        ),
        O02: t(
          'Kartu miring ke arah penunjuk tanpa berpindah tempat.',
          'A card tilts toward the pointer while staying in place.',
        ),
      },
    },
    {
      question: t('Apa yang terlihat sebelum konten siap?', 'What appears before the content is ready?'),
      options: {
        C02: t(
          'Bidang abu-abu mengikuti bentuk konten yang akan dimuat.',
          'Gray boxes trace the shape of the upcoming content.',
        ),
        C26: t(
          'Kilau melintas di atas bentuk sementara.',
          'A band of light sweeps across a placeholder.',
        ),
        C11: t(
          'Lingkaran berputar tanpa menunjukkan persentase.',
          'A ring spins without showing a percentage.',
        ),
      },
    },
    {
      question: t('Bagaimana tulisan bergerak?', 'How does the text move?'),
      options: {
        D23: t(
          'Teks berjalan mendatar dalam satu aliran berulang.',
          'Text travels horizontally in a continuous loop.',
        ),
        D13: t(
          'Setiap baris terungkap dari balik batasnya sendiri.',
          'Each line rises from behind its own mask.',
        ),
        D15: t(
          'Huruf muncul satu demi satu seperti saat diketik.',
          'Letters appear one at a time as if typed.',
        ),
      },
    },
    {
      question: t('Apa yang berubah saat ikon ditekan?', 'What changes when the icon is pressed?'),
      options: {
        B86: t(
          'Ikon berganti makna, misalnya dari menu ke tutup.',
          'The icon changes meaning, for example from menu to close.',
        ),
        B01: t(
          'Kontur SVG berubah bertahap. Ini salah satu cara membuat perubahan ikon.',
          'An SVG outline gradually changes shape. This can implement an icon transition.',
        ),
        C51: t('Lingkaran menyebar dari titik tekan.', 'A circle expands from the point of contact.'),
      },
    },
    {
      question: t('Apa yang bergeser pada foto?', 'What slides across the image?'),
      options: {
        E01: t(
          'Garis pemisah memperlihatkan dua versi dari posisi yang sama.',
          'A divider reveals two versions of the same view.',
        ),
        E11: t(
          'Seluruh foto berpindah ke foto berikutnya.',
          'The entire photo slides away to reveal the next one.',
        ),
      },
    },
    // Keep shadow comparisons available to descriptive searches and image matches.
    {
      question: t('Seperti apa tepi dan bayangannya?', 'What do the edges and shadows look like?'),
      options: {
        N03: t(
          'Dua bayangan lembut membuat tombol sewarna latar terlihat timbul.',
          'Two soft shadows lift a button out of a matching background.',
        ),
        N06: t(
          'Garis tebal dan bayangan tajam memberi kontras pada bidang warna cerah.',
          'Thick outlines and hard shadows contrast with bright fills.',
        ),
      },
    },
  ]
}

export function distinction(id: string, lang: Locale) {
  for (const group of comparisons(lang)) {
    const options: Record<string, string> = group.options
    if (options[id]) return options[id]
  }
  return ''
}

export function shortBrief(item: Detail | Reading, lang: Locale, base: string, engine = '') {
  const u = routes(lang)
  const demo = 'pattern' in item
  const observation = distinction(demo ? item.pattern : item.id, lang) || item.description
  const use = demo ? item.where : item.application
  const t = choose(lang)
  return [
    item.name,
    observation,
    t('Cocok untuk ', 'Useful for ') + use.charAt(0).toLowerCase() + use.slice(1),
    demo ? item.access : t('Teknik yang bisa dicoba · ', 'Possible technique · ') + item.technique,
    new URL(u.pattern(item.id, engine), base).href,
  ].join('\n')
}
