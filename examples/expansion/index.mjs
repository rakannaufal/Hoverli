import { projections } from './model.mjs'
import { loading } from './loading.mjs'
import { engines } from '../engines.mjs'

import { theme } from './themes.mjs'
import { surfaces } from './surfaces.mjs'
import { print } from './print.mjs'
import { buttons } from './buttons.mjs'
import { pages } from './pages.mjs'
import { gestures } from './motion.mjs'
import { cinema } from './cinema.mjs'
import { graphics } from './graphics.mjs'
import { flows } from './flows.mjs'
import { media } from './media.mjs'
import { forms } from './fields.mjs'
import { navigation } from './navigation.mjs'
import { tables } from './tables.mjs'
import { plots } from './plots.mjs'
import { accounts } from './accounts.mjs'
import { commerce } from './commerce.mjs'
import { trips } from './trips.mjs'
import { studio } from './studio.mjs'
import { team } from './team.mjs'
import { access } from './access.mjs'
import { automation } from './automation.mjs'
const renderers = [
  null,
  loading,
  theme,
  surfaces,
  print,
  pages,
  buttons,
  gestures,
  cinema,
  graphics,
  media,
  forms,
  navigation,
  tables,
  plots,
  accounts,
  commerce,
  trips,
  studio,
  team,
  access,
  automation,
  flows,
  pages,
]
const useNotes = [
  [
    'loading',
    'Ukuran konten yang stabil mengurangi lompatan saat data tiba.',
    'Stable dimensions keep content in place as data arrives.',
    'Jangan tampilkan waktu atau progres palsu.',
    'Never imply a precise time or percentage without real measurements.',
    'Tampilkan status singkat dan jalur untuk mencoba lagi.',
    'Use a short status and a way to retry.',
  ],
  [
    'type',
    'Bentuk dan jarak huruf mengatur urutan baca.',
    'Letter shapes and spacing establish reading order.',
    'Hindari efek huruf pada instruksi panjang.',
    'Keep display effects out of long instructions.',
    'Gunakan teks biasa dengan bobot yang berbeda.',
    'Use plain text with contrasting weights.',
  ],
  [
    'layout',
    'Hierarki membantu pembaca menemukan bagian yang dibutuhkan.',
    'A clear hierarchy makes the next section easier to find.',
    'Jangan mengunci tinggi blok yang berisi teks terjemahan.',
    'Avoid fixed heights around translated copy.',
    'Gunakan satu kolom sesuai urutan baca.',
    'Use a single column in reading order.',
  ],
  [
    'effects',
    'Perbedaan permukaan dan warna membantu mengenali karakter visual.',
    'Contrast in surface and color gives the composition its character.',
    'Jangan letakkan teks kecil di atas bidang yang ramai.',
    'Keep small text away from detailed backgrounds.',
    'Pisahkan ilustrasi dari teks dengan bidang polos.',
    'Separate the illustration from text with a solid surface.',
  ],
  [
    'motion',
    'Peralihan menunjukkan hubungan dua keadaan.',
    'The transition connects the initial and final states.',
    'Hindari gerak berulang yang menunda pekerjaan.',
    'Avoid repeated motion that delays a task.',
    'Perlihatkan keadaan akhir secara langsung.',
    'Show the final state immediately.',
  ],
  [
    'vector',
    'Siluet sederhana tetap terbaca di berbagai ukuran.',
    'Simple contours stay recognizable across sizes.',
    'Jangan mengandalkan simbol yang ambigu.',
    'Avoid relying on ambiguous symbols.',
    'Tambahkan label yang menjelaskan tindakan.',
    'Add a label that explains the action.',
  ],
  [
    'gesture',
    'Respons langsung memperjelas hubungan posisi dan hasil.',
    'Immediate feedback connects position to the outcome.',
    'Jangan mewajibkan penggunaan tetikus.',
    'Do not require a mouse.',
    'Sediakan pengatur yang juga bekerja dengan keyboard.',
    'Provide a keyboard-operable control.',
  ],
  [
    'input',
    'Hasil di dekat pilihan memudahkan pengecekan sebelum melanjutkan.',
    'An adjacent result makes the choice easy to check.',
    'Data contoh tidak boleh dianggap sebagai data akun.',
    'Never treat sample data as account data.',
    'Gunakan daftar pilihan berlabel dan ringkasan.',
    'Provide labeled choices and a summary.',
  ],
  [
    'scroll',
    'Jarak gulir memberi pembaca kendali atas urutan.',
    'Scroll distance gives readers control over sequencing.',
    'Hindari mengunci gulir seluruh halaman.',
    'Avoid locking page scroll.',
    'Sajikan urutan sebagai gambar dan keterangan.',
    'Present the sequence as captioned images.',
  ],
  [
    'button',
    'Perubahan pada kontrol mengonfirmasi tindakan pengguna.',
    'Feedback on the control confirms the action.',
    'Jaga agar sasaran sentuh tetap di tempat.',
    'Keep the touch target in place.',
    'Tampilkan teks status tanpa transisi.',
    'Show a status label without a transition.',
  ],
  [
    'data',
    'Skala dan posisi bersama memudahkan perbandingan.',
    'A shared scale and alignment support comparison.',
    'Jangan gunakan warna sebagai satu-satunya kunci.',
    'Never rely on color alone for the legend.',
    'Sediakan tabel angka berlabel.',
    'Provide a labeled table of values.',
  ],
  [
    'navigation',
    'Penanda posisi membantu pengunjung kembali ke tujuan.',
    'A location cue helps visitors retrace their steps.',
    'Hindari tingkat tersembunyi yang sulit dijangkau.',
    'Avoid hidden levels that are hard to reach.',
    'Sediakan daftar tautan yang ringkas.',
    'Provide a short list of destinations.',
  ],
  [
    'status',
    'Status yang jelas membantu menentukan langkah berikutnya.',
    'A clear status explains what to do next.',
    'Hindari pemberitahuan yang hilang terlalu cepat.',
    'Avoid notices that vanish too soon.',
    'Sediakan riwayat yang dapat dibuka kembali.',
    'Keep a history that can be reopened.',
  ],
]
// The frame belongs to the UI, not to the content of a photograph or a
// reference specimen. Keep the latter visible even in an isolated download.
function framedControls(chapter, html) {
  if (![1, 4, 5, 11, 12, 16, 18, 20, 23].includes(chapter)) return ''
  if (!/class="(?:surface|studio|proof|photos|row|blur|art)\b/.test(html) && chapter !== 1) return ''
  return `
.subject>.legend:first-child{color:var(--accent);font-weight:700;letter-spacing:-.018em}
.subject>:is(.proof,.surface,.studio,.photos){border-radius:var(--radius);outline:1px solid var(--line);outline-offset:-1px}
.subject>.surface:not(:has(img,.sample,header)){background:var(--paper) var(--texture) center/100% 100% no-repeat}
.subject .legend output{background:var(--second);border-radius:99px;padding-inline:.55rem;color:var(--accent-hover)}
.subject .surface :where(input:not([type=range]),select,button){border-radius:var(--field)}
@media(forced-colors:active){.subject>.surface{background-image:none}}
`
}
export const expansion = [],
  additions = []
for (const r of projections) {
  const render = renderers[r.chapter]
  if (!render) throw Error('Missing demo renderer for ' + r.key)
  const { id, pattern, name, context, clue, section, topic, component, group, key } = r
  const make = (t, colors) => render({ ...r, t, colors })
  const sample = make((a) => a)
  const { mode, trigger } = sample
  if (mode !== { I: 'interactive', S: 'static', A: 'auto' }[r.type])
    throw Error('Unexpected playback mode ' + key)
  const engine = sample.engine || (sample.js ? 'js' : 'css')
  const comparison =
    sample.simulation ||
    (r.chapter === 1 &&
      ((r.g === 0 && [3, 4, 5].includes(r.n)) || r.g === 1 || (r.g === 2 && r.n < 4) || r.g >= 6))
  const en = group[1] + ' · ' + name
  const tech = engines[engine]
  const notes = useNotes.find((row) => row[0] === topic)
  const kind =
    mode === 'auto'
      ? ['Animasi', 'Animation']
      : mode === 'static'
        ? ['Statis', 'Static']
        : ['Interaksi', 'Interaction']
  additions.push({
    id: pattern,
    name,
    category: section[0],
    category_en: section[1],
    group: group[0],
    group_en: group[1],
    kind: kind[0],
    kind_en: kind[1],
    alias_id: clue,
    description: clue,
    description_en: sample.descriptionEn || name + ' for ' + context[1].toLowerCase(),
    use_case: context[0],
    use_case_en: context[1],
    technique: tech,
    technique_en: tech,
  })
  expansion.push({
    id,
    pattern,
    key,
    chapter: r.chapter,
    topic,
    component,
    trigger,
    mode,
    goal:
      topic === 'data'
        ? 'compare'
        : topic === 'input'
          ? 'organize'
          : topic === 'navigation'
            ? 'navigate'
            : topic === 'loading'
              ? 'feedback'
              : mode === 'static'
                ? 'explore'
                : 'explain',
    render(t, colors) {
      const demo = make(t, colors)
      const title = t(clue, en)
      const task = demo.task
      const why = t(notes[1], notes[2])
      const caution = t(notes[3], notes[4])
      const alt = t(notes[5], notes[6])
      const notice = t('Simulasi lokal', 'Local simulation')
      return {
        ...demo,
        css: colors?.key === 'hoverli' ? demo.css + framedControls(r.chapter, demo.html) : demo.css,
        title,
        instruction: (comparison ? notice + '. ' : '') + task,
        why: demo.why || why,
        caution: demo.caution || caution,
        alt: demo.alt || alt,
        where: t(...context) + ' · ' + t(...group),
        ending: demo.result || t(clue + '.', name + ' · ' + context[1]),
        aliases:
          key +
          ' ' +
          (comparison ? 'simulasi simulation ' : '') +
          (r.chapter === 2 ? 'tema website web theme ' : '') +
          (r.chapter === 1 && /Skeleton/.test(name) ? 'skull loading skeleton loading ' : ''),
      }
    },
  })
}
