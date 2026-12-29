import assert from 'node:assert/strict'
import { drafts } from './series/index.mjs'
import { topics } from '../topics.mjs'
import { engines } from '../engines.mjs'
import { patternKey } from '../../src/lib/pattern-key.mjs'

// Selection is explicit. An added draft must never silently become a public card.
// Keep references to the scenario and its technical name together so a change of
// generator order fails closed instead of swapping an approved lesson.
// Each entry includes everyday search cues in both languages. The optional
// last field upgrades an existing text-only pattern, preserving its address.
const selection = [
  [
    'a601a',
    '3D Card Zoom',
    'kartu foto mendekat saat digulir foto mendekat saat scroll',
    'stacked photos zoom on scroll',
  ],
  ['e602a', 'Card Arc Carousel', 'kartu berjajar melengkung', 'cards in an arc'],
  [
    'a603a',
    'Fixed 3D Model',
    'objek tiga dimensi berputar saat digulir',
    'fixed object rotates on scroll',
  ],
  [
    'e604a',
    'Focus-frame Slider',
    'foto buram tajam di tengah',
    'photo sharp in the middle blurry edges',
  ],
  ['d605a', 'Gradient Flow', 'warna mengalir di tulisan', 'colors move across text'],
  ['d606a', 'Letter Flip', 'huruf membalik satu per satu', 'letters flip one by one'],
  ['d607a', 'Strike & Replace', 'kata dicoret lalu diganti', 'cross out and replace a word'],
  ['d608a', 'Split Halves', 'huruf terbelah menyatu', 'split letters come together'],
  ['c609a', 'Text Shimmer', 'kilau tulisan saat loading', 'shiny loading text'],
  ['h610a', '3D Flip Menu', 'menu berbalik ke submenu', 'menu flips open'],
  ['h611a', 'Expanding Tabs', 'Label Tab Expand tab memanjang saat dipilih', 'tab grows when selected'],
  ['h612a', 'Worm Pagination', 'indikator halaman melar', 'stretching page dots'],
  ['o613a', 'Starfield Warp', 'bintang melesat ke arah kamera', 'stars flying past the camera'],
  ['e614a', 'Halftone Wave', 'gelombang titik raster', 'wave of dots'],
  ['o615a', 'Fluted Glass', 'kaca bergaris membiaskan gambar', 'striped glass distortion'],
  ['o616a', 'Code Rain', 'hujan kode huruf jatuh huruf berjatuhan', 'falling letters and numbers'],
  ['n617a', 'Sunset Stripes', 'matahari terbenam bergaris', 'striped sunset'],
  ['l618a', 'Dashboard Rise', 'batang grafik tumbuh bertahap', 'chart bars grow one by one'],
  ['g619a', 'Grid Beams', 'garis menyala menghubungkan fitur', 'glowing lines between cards'],
  ['g620a', 'Bento Build', 'kotak bento tersusun bertahap', 'tiles appear in order'],
  ['o621a', 'Shooting Stars', 'bintang jatuh di belakang judul', 'shooting stars behind text'],
  [
    'g622a',
    'Scrolling Card Columns',
    'kolom kartu berjalan berlawanan kolom foto berlawanan arah',
    'photo columns scroll opposite ways',
  ],
  ['e623a', 'Slice Offset', 'foto terpotong bergeser per baris', 'image slices slide sideways'],
  [
    'e624a',
    'Instant Film Effect',
    'Polaroid Develop foto instan muncul perlahan',
    'instant photo develops slowly',
  ],
  ['d625a', 'Neon Glitch Frame', 'bingkai neon mengikuti huruf', 'neon frame around text'],
  ['d626a', 'Terminal Flicker', 'Phosphor Persistence jejak huruf terminal', 'fading terminal letters'],
  ['c628a', 'Partial Loading', 'Loading Fallback muat ulang bagian gagal', 'retry failed section'],
  ['c629a', 'Split Reveal', 'dua panel terbuka saat siap', 'two panels slide open'],
  ['h632a', 'List to Detail', 'kembali ke pilihan setelah disusun ulang', 'back to selected row'],
  [
    'e636a',
    'Scrubbing Preview',
    'pratinjau video tanpa pindah posisi',
    'preview video without seeking',
    'E06',
  ],
  [
    'h639a',
    'Bidirectional Navigation',
    'Bidirectional Layout arah baca kanan ke kiri',
    'right to left navigation RTL',
  ],
  ['o840a', 'Light Field', 'sorot mercusuar berputar', 'rotating lighthouse beam'],
  ['e857a', 'Organic Mask', 'bukaan gambar seperti urat daun', 'photo through leaf veins'],
  ['f710a', 'Continuous Control', 'kenop mengubah panjang klip', 'dial changes clip length'],
  ['t764a', 'Waveform Display', 'kompresi bentuk gelombang suara', 'compress sound waves', 'E96'],
  ['l706a', 'Map Zoom', 'peta mendekat ke stasiun', 'map zooms to stations'],
]

// The selected generative studies get their own task, rationale and fallback.
const notes = {
  o840a: [
    'Sorot mercusuar di atas kisi|Lighthouse beam across a grid',
    'Geser waktu. Ikuti ujung garis saat berkas cahaya melewatinya.|Scrub the timeline. Watch the line tips move as the beam passes.',
    'Latar pembuka bertema laut|Nautical opening screens',
    'Arah dan jarak ujung garis berubah mengikuti sudut sinar sehingga kisi yang diam tampak terkena cahaya.|The beam angle changes the displacement of each line tip, lighting up a stationary grid.',
    'Pola yang rapat mengganggu keterbacaan teks kecil.|Dense patterns make small type hard to read.',
    'Gunakan gambar diam dengan area kosong untuk judul.|Use a still image with clear space for the title.',
  ],
  e857a: [
    'Foto terbuka mengikuti urat daun|Leaf veins reveal a photograph',
    'Geser waktu untuk melihat bagian foto yang terbuka lebih dulu.|Scrub to see which parts of the photo appear first.',
    'Pergantian foto dalam esai alam|Transitions in nature photo essays',
    'Jarak dari tengah dan garis berulang menentukan urutan piksel yang terlihat.|Distance from the centre and a repeating ridge pattern determine the order in which pixels appear.',
    'Jangan sembunyikan teks penting di dalam foto yang belum terbuka.|Keep essential text outside the masked image.',
    'Tampilkan foto utuh tanpa peralihan.|Show the full photo without a transition.',
  ],
  f710a: [
    'Ubah durasi klip dengan kenop|Adjust clip length with a dial',
    'Pilih klip lalu geser panjangnya. Pindahkan ke awal dan urungkan perpindahan.|Select a clip and adjust its length. Move it to the start, then undo the move.',
    'Penyunting klip pendek|Short clip editors',
    'Sudut jarum dan lebar klip menunjukkan nilai yang sama. Urutan dapat diubah tanpa menghapus durasi.|The needle angle and clip width show the same value. Reordering preserves the duration.',
    'Perbedaan kecil sulit dibaca dari sudut jarum saja.|A small difference is hard to judge from an angle alone.',
    'Sediakan kolom angka untuk durasi yang presisi.|Offer numeric entry for precise durations.',
  ],
  t764a: [
    'Kompresi amplitudo pada sinyal simulasi|Compress a simulated waveform',
    'Ubah kompresi lalu simpan titik pembanding. Geser lagi dan pilih Urungkan. Demo ini tanpa suara.|Adjust compression and save a reference point. Move the slider again and choose Undo. This demo is silent.',
    'Pratinjau perubahan amplitudo di editor audio|Previewing amplitude changes in audio editors',
    'Kurva nonlinier memperbesar sampel kecil lebih banyak daripada puncak. Selisih ketinggian menyusut.|A nonlinear curve boosts small samples more than peaks, narrowing the gap between them.',
    'Gambar simulasi ini tidak mengukur kenyaringan rekaman.|This simulation does not measure recording loudness.',
    'Tampilkan amplitudo sebelum dan sesudah sebagai angka.|Display numerical amplitudes before and after.',
  ],
  l706a: [
    'Ikuti stasiun di sepanjang rute|Follow stations along a route',
    'Geser lokasi dari A ke H. Perhatikan titik yang tetap di tengah peta.|Move from site A to H. Watch which marker stays in the centre of the map.',
    'Peta pengamatan dengan beberapa stasiun|Observation maps with multiple stations',
    'Peta bergeser dan membesar di sekitar stasiun terpilih. Ukuran titik menunjukkan besarnya perubahan.|The map pans and zooms around the selected station. Marker size shows the magnitude of change.',
    'Titik di tepi dapat hilang saat skala peta membesar.|Outer markers can leave the viewport at higher zoom levels.',
    'Sediakan daftar stasiun dan nilainya dalam urutan rute.|List the sites and their values in route order.',
  ],
}
// Keep the artwork in the same position in the poster, clip and live preview.
// On narrow screens the controls wrap below the artwork in DOM order.
// Swapping ink and fill through the same midpoint erases the label mid-transition.
// The card is a crop of the lesson. Keep the contours inside its visible bounds.
// Existing light charts and type studies already paint this same surface.
function publishedSurface({ html }) {
  if (html.includes('class="scene light"') && /<h1 aria-label|id="(?:bars|inline|chunks)"|class="strip"|<svg[^>]*role="img"/.test(html)) return ''
  return `
  .scene,.scene.light{
    background:var(--canvas) var(--texture) center/100% 100% no-repeat;
    color:var(--ink);outline:1px solid var(--line);outline-offset:-1px;
    border-radius:var(--radius)
  }
  .scene output{color:var(--accent);font-variant-numeric:tabular-nums}
  .scene :is(figure,img,canvas){border-radius:var(--field)}
  .scene :focus-visible{outline-color:var(--accent)}
  @media(forced-colors:active){.scene,.scene.light{background-image:none}}
  `
}

const layout = `
main{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;align-content:start;gap:.75rem}
main>.scene{flex:0 0 100%}
main>label,.controls label{flex:1 1 10rem;min-width:0}
main>button,.tools button,.controls button{padding-inline:.875rem;font-size:.9rem}
:where(.tools button,.scene button){transition-property:border-color,box-shadow}
@media(min-width:36rem){
  main{min-height:25rem}
  main>.scene{min-height:19rem}
}
@media(max-width:35.99rem){
  main{width:calc(100% - 1.5rem);margin-block:.5rem;gap:.5rem}
  main>.scene{min-height:clamp(10rem,48vw,14rem)}
  main>button,.tools button,.controls button{padding-inline:.65rem;font-size:.875rem}
  .tools,.controls{gap:.4rem}
  main label{font-size:.875rem;gap:0}
}
`
const adjustments = {
  l618a: '.charts{padding-block:.5rem}.charts svg{max-height:9.75rem}',
  e624a: 'figure{margin:.8rem 0;width:min(62%,13rem)}',
  f710a:
    '@media(max-width:35.99rem){.scene{padding:.5rem;gap:.5rem}#gauge{width:4rem;height:4rem}.scene .strip button{min-height:3rem}.scene output{padding:0}}',
  e96a: '.scene canvas{height:clamp(7rem,32vw,14rem)}.scene{gap:.5rem}.scene output{text-align:center;font-size:.875rem}.tools{width:auto}.tools button{padding-inline:.55rem}',
}
const byId = new Map(drafts.map((draft) => [draft.id, draft]))
export const curated = selection.map(([sourceId, name, aliases, descriptionEn, existing]) => {
  const draft = byId.get(sourceId)
  assert.equal(draft?.draftTerm?.name, name, 'Changed V8 candidate ' + sourceId)
  const { draftTerm, render, ...metadata } = draft
  const pattern = existing ?? draft.pattern
  const id = pattern.toLowerCase() + 'a'
  const example = {
    ...metadata,
    id,
    pattern,
    sourceId,
    ...(id === 'f710a' ? { topic: 'gesture', component: 'slider', trigger: 'input' } : {}),
    render(t) {
      const data = render(t)
      data.css += publishedSurface(data) + layout + (adjustments[id] || '')
      data.aliases = [existing && name, aliases, descriptionEn, 'V8'].filter(Boolean).join(' ')
      if (notes[sourceId]) {
        const [title, instruction, where, why, caution, alt] = notes[sourceId].map((line) =>
          t(...line.split('|')),
        )
        Object.assign(data, {
          title,
          instruction,
          where,
          why,
          caution,
          alt,
          stages: [title, instruction, why],
        })
      }
      return data
    },
  }
  return example
})

// Keep the hand-edited editions (including two migrated glossary IDs) in
// their original positions. The other scenarios get a parent, not a new card.
const selected = new Set(curated.map((example) => example.sourceId))
// Keep the demonstration and controls together on short screens. Preserve
// natural scrolling at larger text sizes instead of clipping the scene.
const compactLayouts = {
  R4: `
    .board{padding-block:.5rem;gap:.5rem}
    .board article{min-height:0}
    .board:has(#query) nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:96%}
    @media(max-width:35.99rem){
      .board{padding-block:.25rem;gap:.3rem}
      .board article output{padding:.25rem}
      .board article img{height:6rem}
      .board nav:has(button[style*="left"]){height:11.5rem}
      .board article .selection{min-height:1.75rem;padding:.1rem}
      .board:has(#query) nav{margin:0;padding:.25rem;gap:.25rem}
      .board:has(#query) button{padding-inline:.25rem;margin:0}
      .board:has(#query) article{display:flex;align-items:center}
    }`,
  R6: `
    @media(max-width:35.99rem){
      .scene{min-height:0;padding:.5rem;gap:.35rem}
      .spread .tile img,.spread .tile svg{max-height:6rem}
      .spread .tile b{margin:.3rem 0}
      main>.tools{gap:.25rem}
      main>.tools button{padding-inline:.35rem;font-size:.83rem}
      .tools button span{display:none}
      .tile:has(img:nth-child(2)) img{max-height:4.5rem}
      main:has(input) .tile img, main:has(input) .tile svg{max-height:4.5rem}
      main:has(input) .tools{gap:.25rem}
    }`,
  X4: `
    .scene canvas{max-height:15rem;object-fit:contain}
    @media(max-width:35.99rem){
      main>.scene{min-height:0;padding:.25rem;gap:.2rem}
      .scene canvas{max-height:8rem;width:auto}
      .tools button{padding-inline:.5rem}
    }`,
}
function variationLayout({ id, section, series }) {
  if (id === 'l634a' || id === 'l635a')
    return '@media(max-width:35.99rem){main>.scene{min-height:0}.scene svg{max-height:8rem}.scene output{padding:.25rem}.tools button{padding-inline:.45rem}}'
  if (id === 'f713a')
    return '@media(max-width:35.99rem){main>.scene{min-height:0;gap:.4rem;padding-block:.5rem}#gauge{width:4rem;height:4rem}#gauge:after{transform-origin:50% 28px}.scene .strip button{min-height:3.25rem}.controls button{padding-inline:.5rem}}'
  if (section === 'X1.03')
    return '@media(max-width:35.99rem){main>.scene{min-height:0;gap:.5rem;padding-block:.5rem}.controls button{padding-inline:.5rem}}'
  if (['R3.03', 'R3.04'].includes(section))
    return '@media(max-width:35.99rem){main>.scene{gap:.35rem;padding:.5rem}.parts span{padding:.25rem}.scene ol li{margin:.2rem 0;padding:.25rem}}'
  return compactLayouts[series] || ''
}
export const variations = drafts
  .filter((draft) => !selected.has(draft.id))
  .map((draft) => {
    const { draftTerm, render, ...metadata } = draft
    const pattern = patternKey(draft.id).toUpperCase()
    assert.notEqual(pattern, draft.pattern, 'Unassigned scenario ' + draft.id)
    return {
      ...metadata,
      pattern,
      sourceId: draft.id,
      render(t) {
        const data = render(t)
        if (draft.id === 'a845a') {
          data.title = t('Tiga jendela · Fokus per bab', 'Three windows · Chapter focus')
          data.why = t(
            'Setiap langkah memperlebar bagian foto aktif. Dua foto lain tetap terlihat di jendela sempit untuk perbandingan.',
            'Each step widens the active photo. Two narrow windows keep the other photos visible for comparison.',
          )
          data.stages = [data.title, data.instruction, data.why]
        }
        data.css += publishedSurface(data) + layout + variationLayout(draft)
        data.aliases = draftTerm.name + ' V8'
        return data
      },
    }
  })
export const collection = [...curated, ...variations]
assert.equal(new Set(collection.map((lesson) => lesson.sourceId)).size, drafts.length)

export function releaseTerms(original, categories) {
  const terms = new Map(original.map((term) => [term.id, term]))
  for (const example of curated) {
    const { pattern, sourceId, topic } = example
    const draft = byId.get(sourceId)
    const id = example.render((value) => value)
    const en = example.render((_, value) => value)
    const existing = terms.get(pattern)
    assert.equal(!!existing, pattern !== draft.pattern, 'Unexpected term collision ' + pattern)
    const category = categories.find((entry) => entry.code === pattern[0])
    const [, group, groupEn] = topics.find(([key]) => key === topic)
    const technique = engines[id.engine]
    terms.set(pattern, {
      ...draft.draftTerm,
      id: pattern,
      category: category.name,
      category_en: category.en,
      group,
      group_en: groupEn,
      kind: 'Interaksi',
      kind_en: 'Interaction',
      alias_id: id.title,
      description: id.why,
      description_en: en.why,
      use_case: id.where,
      use_case_en: en.where,
      ...existing,
      tool: technique,
      tool_en: technique,
      technique,
      technique_en: technique,
    })
  }
  return [...terms.values()]
}
