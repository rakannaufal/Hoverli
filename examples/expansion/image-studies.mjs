import { choice } from './choice.mjs'
import { esc, repeat, slider } from './kit.mjs'

// Local, pre-authored images show how the controls behave. No model or upload.
const frame = `
.landscape{position:relative;margin:0;overflow:hidden;border-radius:var(--radius);background:var(--second);height:clamp(126px,44vw,216px)}
.landscape img,.landscape svg{display:block;width:100%;height:100%;object-fit:cover}
.landscape img+img,.landscape svg{position:absolute;inset:0}
.landscape i,.landscape b{position:absolute}
.landscape b{bottom:9px;left:9px;padding:4px 10px;border-radius:7px;background:var(--second);color:var(--accent-hover);font-size:.875rem}
@media(max-height:380px){.subject{gap:.55rem;margin-block:.4rem}.landscape{height:min(48svh,170px)}}
`
function photo(src) {
  return '<img alt="" src="' + src + '.webp">'
}

export function imageStudy(r) {
  const { n, t, name } = r
  function panel(body, caption = '') {
    return (
      '<div class="landscape" role="img" aria-label="' + esc(caption || name) + '">' + body + '</div>'
    )
  }
  function preview(label, scene, style, change, summary, assets = ['ridge']) {
    return {
      ...slider(
        r,
        '<div class="legend">' + esc(name) + '</div>' + panel(scene, summary),
        frame + style,
        'function paint(p){main.style.setProperty("--p",p);' + change + '}',
        label,
        40,
        assets.map((file) => file + '.webp'),
      ),
      simulation: true,
      why: summary,
    }
  }
  function compare(label, names, pictures, descriptions, assets, css, why) {
    return choice(
      r,
      label,
      names,
      (_, i) => panel(pictures[i], descriptions[i]) + '<output>' + esc(descriptions[i]) + '</output>',
      {
        css:
          frame +
          '.landscape{height:clamp(96px,30vw,155px)}output{display:block;margin-top:.5rem;font-size:.88rem}' +
          css,
        assets: assets.map((file) => file + '.webp'),
        buttons: true,
        simulation: true,
        why,
      },
    )
  }
  const ridge = photo('ridge')
  const valley = photo('valley')
  if (n === 0) {
    const seeds = ['24', '67', '95']
    const field = (seed) => {
      let state = Number(seed)
      const random = () => {
        state = (state * 16807) % 2147483647
        return state / 2147483647
      }
      return (
        valley +
        repeat(
          48,
          () =>
            '<i style="left:' +
            (100 * random()).toFixed(1) +
            '%;top:' +
            (55 * random()).toFixed(1) +
            '%;width:' +
            (1 + 3 * random()).toFixed(1) +
            'px"></i>',
        )
      )
    }
    return compare(
      'Seed',
      seeds,
      seeds.map(field),
      seeds.map((seed) => 'Seed ' + seed + ' · 48 ' + t('bintang', 'stars')),
      ['valley'],
      '.landscape img{filter:brightness(.43)}.landscape i{aspect-ratio:1;background:#fff;border-radius:50%}',
      t(
        'Kembali ke angka yang sama untuk mengulang susunan bintang secara persis.',
        'Return to a seed to reproduce the same star positions.',
      ),
    )
  }
  if (n === 1) {
    const birds =
      '<svg viewBox="0 0 360 150" aria-hidden="true"><path stroke="#132033" stroke-linecap="round" fill="none" stroke-width="3" d="M220 38q11-3 17 8q3-11 15-12M273 25q7-3 12 5q3-8 10-8M258 55q8-1 12 7q3-8 11-9"/></svg>'
    return compare(
      t('Unsur yang dikecualikan', 'Exclude'),
      t(['Tanpa batas', 'Burung'], ['None', 'Birds']),
      [ridge + birds, ridge],
      t(['Langit dengan burung', 'Langit tanpa burung'], ['Sky with birds', 'Sky without birds']),
      ['ridge'],
      '',
      t(
        'Pengecualian menghilangkan burung dari contoh, sementara bentuk pegunungan tetap sama.',
        'The exclusion removes birds from the example and preserves the mountain skyline.',
      ),
    )
  }
  if (n === 2)
    return preview(
      t('Bobot acuan', 'Reference weight'),
      valley + ridge + '<i>' + ridge + '</i>',
      '.landscape>img+img{opacity:var(--p)}i{top:8px;left:8px;width:24%;height:36%;border-radius:8px;border:2px solid #fff;overflow:hidden}',
      '',
      t(
        'Gambar kecil menjadi acuan. Nilai lebih tinggi membuat hasil semakin mendekati gambar tersebut.',
        'The inset is the reference. A higher weight brings the preview closer to that image.',
      ),
      ['valley', 'ridge'],
    )
  if (n === 3)
    return preview(
      t('Ukuran area edit', 'Edit area size'),
      ridge + valley + '<i></i>',
      '.landscape{container-type:size}.landscape>img+img{clip-path:circle(calc(5cqw + 13cqw*var(--p)) at 50% 48%)}i{top:48%;left:50%;width:calc(10% + 26%*var(--p));aspect-ratio:1;transform:translate(-50%,-50%);border:2px dashed white;border-radius:50%}',
      '',
      t(
        'Hanya isi area lingkaran yang diganti. Seluruh bagian di luarnya mempertahankan gambar sumber.',
        'Only the masked area is replaced. The rest of the source image is preserved.',
      ),
      ['ridge', 'valley'],
    )
  if (n === 4)
    return preview(
      t('Perluas sisi', 'Extend edges'),
      ridge + '<i></i>',
      '.landscape{background:repeating-conic-gradient(var(--line) 0 25%,white 25% 50%) 0 0/20px 20px}.landscape img{clip-path:inset(0 calc(26%*(1 - var(--p))))}i{inset:0 26%;border-inline:2px dashed white}',
      '',
      t(
        'Garis putus-putus membatasi foto semula. Pegunungan di kedua sisi muncul saat kanvas diperluas.',
        'Dashed lines mark the original photo. Extending the canvas reveals the mountains to either side.',
      ),
    )
  if (n === 5) {
    const names = t(['Asli', 'Senja', 'Kabut'], ['Original', 'Sunset', 'Mist'])
    return compare(
      t('Hasil', 'Result'),
      names,
      names.map((_, i) => ridge + '<i>' + ridge + '</i><b>0' + (i + 1) + '</b>'),
      names.map((s, i) => t('Versi ', 'Variant ') + (i + 1) + ' · ' + s),
      ['ridge'],
      'i{inset:0 50% 0 0;overflow:hidden;border-right:2px solid white}.landscape i img{width:200%;max-width:none}[data-view="1"] .landscape>img{filter:sepia(.6) saturate(2)}[data-view="2"] .landscape>img{filter:saturate(.45) contrast(.65) brightness(1.25)}',
      t(
        'Foto asli tetap di kiri. Bandingkan suasana dari tiga variasi dengan bingkai yang sama.',
        'The left half stays original. Compare three treatments of the same composition.',
      ),
    )
  }
  if (n === 6)
    return preview(
      t('Batas perbandingan', 'Comparison split'),
      photo('ridge-small') + ridge + '<i></i>',
      '.landscape>img:first-child{image-rendering:pixelated}.landscape>img+img{clip-path:inset(0 0 0 calc(100%*var(--p)))}i{top:0;bottom:0;left:calc(100%*var(--p));border-left:2px solid white}',
      '',
      t(
        'Geser batas antara sumber kecil yang diperbesar dan ilustrasi beresolusi penuh. Detail berasal dari berkas lokal.',
        'Move the divider between an enlarged thumbnail and a high-resolution local illustration.',
      ),
      ['ridge-small', 'ridge'],
    )
  if (n === 7)
    return compare(
      t('Palet acuan', 'Reference palette'),
      t(['Dingin', 'Hangat', 'Film'], ['Cool', 'Warm', 'Film']),
      [0, 1, 2].map(() => valley + '<i>' + ridge + '</i>'),
      t(
        ['Biru dan ungu', 'Jingga dan emas', 'Hitam dan putih'],
        ['Blues and violets', 'Oranges and golds', 'Black and white'],
      ),
      ['valley', 'ridge'],
      'i{right:8px;bottom:8px;width:28%;height:42%;border-radius:8px;overflow:hidden;border:2px solid white}[data-view="0"] img{filter:hue-rotate(-39deg)}[data-view="1"] img{filter:sepia(.8) saturate(1.8)}[data-view="2"] img{filter:grayscale(1)}',
      t(
        'Acuan kecil dan lanskap berbagi gaya warna. Objek dan posisinya tetap berbeda.',
        'The small reference and the landscape use the same colour treatment but keep separate compositions.',
      ),
    )
  if (n === 8)
    return preview(
      t('Posisi cakrawala', 'Horizon position'),
      ridge + '<i></i>',
      '.landscape img{height:160%;transform:translateY(calc(-37.5%*var(--p)))}i{inset:33% 33%;border:1px solid white;box-shadow:0 0 0 1px #132033}i::before,i::after{content:"";position:absolute}i::before{inset:-110% -1px;border-inline:1px solid white}i::after{inset:-1px -110%;border-block:1px solid white}',
      '',
      t(
        'Gunakan kisi sepertiga untuk menyelaraskan cakrawala dengan garis acuan.',
        'Line up the horizon with a guide on the rule-of-thirds grid.',
      ),
    )
  return compare(
    t('Riwayat versi', 'Version history'),
    ['09:20', '09:32', '09:45'],
    [ridge, valley, photo('coast')],
    [
      'Seed 24 · 16:9 · 18 ' + t('langkah', 'steps'),
      'Seed 67 · 4:3 · 24 ' + t('langkah', 'steps'),
      'Seed 95 · 2:1 · 32 ' + t('langkah', 'steps'),
    ],
    ['ridge', 'valley', 'coast'],
    '.landscape{display:flex;justify-content:center;background:var(--canvas)}.landscape img{height:100%;width:auto;min-width:0;max-width:100%;aspect-ratio:16/9}[data-view="1"] img{aspect-ratio:4/3}[data-view="2"] img{aspect-ratio:2/1}',
    t(
      'Setiap waktu memulihkan gambar dan parameter versi tersebut. Berpindah versi tidak menimpa versi lain.',
      'Each timestamp recalls the image and settings for that version. Switching preserves earlier results.',
    ),
  )
}
