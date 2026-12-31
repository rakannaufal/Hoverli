import { still, repeat, drawing, pick } from './kit.mjs'

// Each entry sets its own ink, paper, accent, illustration and type treatment.
const styles = [
  '16182a.fff1ce.e43231.wave.bold|1c1a21.eec893.d73122.eye.serif|71332a.fff1c9.ef6843.flower.serif|231310.edd5b1.a73217.sun.wood|761712.ffeec3.a36118.star.wood|191e62.ffceb8.c32b23.print.bold|19191c.e6dfcb.923421.photo.bold',
  '173634.d9d7ad.a0472e.leaves.serif|123956.fce5bd.ef8c53.arch.bold|4a3021.fff4da.b17a36.arch.serif|f5e4b6.311819.e3b25a.curl.serif|5e283f.ffe5ec.b77769.curl.script|391927.e9cd9b.7d273e.flower.wood|fff2d7.201729.ba8044.arch.black|342213.f8f3df.b1a17b.pillar.serif|302719.f9e9c3.b79847.frame.bold',
  '221b17.e8e1cc.de3829.photo.bold|282626.f4ddb8.8e5a32.cube.bold|100f0b.fae2b2.da4025.speed.bold|191914.f6edd8.d63922.square.bold|313749.e8f9fa.326885.eye.serif|163a53.f5eac4.39939e.dots.serif|36150a.f5d094.cc5225.field.bold|ffefba.11142d.e24720.paint.bold|27223c.d9d2eb.4d369e.angle.bold|1d2329.fee7ae.ef553e.orbit.bold',
  'ffffff.321943.ffa128.wave.bold|dbecff.061627.8ba7f9.star.italic|f5f6ff.1a2039.b9c4db.metal.italic|d9ff38.1e1421.fc35a5.wave.italic|ffffff.1a1b1e.bdeafb.metal.bold|fbea4f.311859.ffa5e1.orbit.bold|103244.81f9fa.2c7285.shell.bold|17263b.f7e4d7.d15c48.person.bold|4e2915.eac68e.98442b.cup.serif',
  '153e30.e1f5be.3b915e.garden.serif|efffc2.0d2436.9adfc8.moonlit.serif|fce7b5.302419.ce964c.gear.wood|eddfbf.252920.d3593e.gear.bold|1f2e3d.fce5c3.d94b1d.orbit.bold|ffe9b7.2b2127.ffa252.tape.mono|d3f6bc.0a3328.66b177.cells.bold|b9e2ff.0c132b.74c1ef.dots.mono|ffedbe.37183b.ef9235.diamond.bold|182333.e0eff7.f05e21.orbit.italic',
  '342b23.e7d8be.b98060.paper.serif|183b5c.dff1fc.2978bf.fold.bold|063454.fadcea.b62d65.spiral.script|fce2ca.571c2c.fab97a.stitch.serif|f6eab9.2a3d2e.dca044.leaves.script|5f1b34.f7e8cb.ba4d4b.stitch.mono|2d2144.f5ddce.786aa8.square.bold|fcdf83.10294a.46bdc8.glass.serif|153951.e3ece0.2889a4.tile.serif|26291d.fbeed4.596448.hatch.wood',
  '142336.ffffff.1561ba.draw.script|ffffff.183932.daeada.hatch.script|293855.fffcf3.5aa4ca.paint.serif|fbf1de.283449.ee6446.field.bold|2a2924.e9e7df.807561.paint.script|2e2525.f7efe6.883b36.spiral.serif|233526.fffff2.256d4a.dots.serif|faf3de.1e2932.9fbdc2.hatch.bold|342011.ecc885.964d21.hatch.serif',
  '453118.f7efd1.8f503b.flower.serif|eddfbd.231d16.99724a.pillar.serif|43362c.f8f2e1.b0a28e.arch.serif|263a44.fde4ff.c174e8.leaves.script|fbf7ba.293c26.b66741.cells.wood|203351.e2e1ff.9086e2.eye.serif|faff66.452256.65baff.eye.mono|072668.ffdb0e.fe6237.star.bold|6b1236.ffe5ec.d74979.ribbon.script|392940.efe9df.728566.leaves.serif',
  '332c24.e4dac5.806545.cup.serif|fff5cc.1c2b38.eabe53.crack.serif|152744.f6e8cf.c14229.sea.serif|eef9ff.1e446c.7aacdb.print.bold|fbf4de.0e2948.8cc6d6.stitch.mono|372e23.f3ecdf.c4b494.pillar.serif|0a3061.e3effc.5682a2.leaves.serif|372318.ecc28d.9a5332.kawung.serif|ffdfa8.402026.e67152.diamond.wood',
  '19072d.e1fc41.9238ec.angle.bold|112d46.d1edff.3a82c0.window.mono|140d33.c9c6e9.32318d.window.mono|ffe82f.00001a.36ccba.tile.mono|dff4fc.121723.7bd6ee.ascii.mono|00ff93.071014.eb54cd.ascii.mono|1c152d.ffed6c.e32130.star.bold|161616.fdfaf6.555555.speed.black|162f33.f8f8e8.50775c.cells.serif',
]
// These points define the original SVGs. Recalculating them with native
// trigonometry changes the final decimal on x64 and invalidates recorded media.
const spiralAnchors = new Map([
  [19, [-7.537438750633634, -13.681579514148776]],
  [102, [-51.48637345565625, 30.482045914709445]],
  [108, [-50.02408477439858, -39.47296961322668]],
  [110, [-29.415540029326202, -63.42701182730362]],
])
const art = (shape, seed) => {
  const path = (d) => '<path d="' + d + '" />'
  const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`
  const rotate = (count, s) =>
    repeat(count, (i) => `<g transform="rotate(${(i * 360) / count})">${s}</g>`)
  const tile = (count, step, body) =>
    repeat(
      count * count,
      (i) =>
        `<g transform="translate(${((i % count) - (count - 1) / 2) * step},${(Math.floor(i / count) - (count - 1) / 2) * step})">${body(i)}</g>`,
    )
  const oval = '<ellipse cx="0" cy="-38" rx="23" ry="46"/>'
  const bars = (count, f) => repeat(count, (i) => `<path d="${f(i)}"/>`)
  switch (shape) {
    case 'wave':
      return bars(
        11,
        (i) =>
          'M-130 ' +
          (i * 10 - 95) +
          ' Q-48 ' +
          (60 + i * 7) +
          ' 0 ' +
          (i * 9 - 32) +
          ' T120 ' +
          (i * 8 + 2),
      )
    case 'eye':
      return (
        path('M-108 0Q0 -132 108 0Q0 132 -108 0Z') +
        ring(0, 0, 42) +
        '<circle r="19" fill="currentColor"/>' +
        rotate(16, path('M0 -79V-99'))
      )
    case 'flower':
    case 'shell':
      return rotate(shape === 'shell' ? 21 : 8 + (seed % 5), oval) + ring(0, 0, 20)
    case 'arch':
      return bars(6, (i) => `M${-80 + i * 10} 90V-14Q0 ${-166 + i * 20} ${80 - i * 10} -14V90Z`)
    case 'curl':
    case 'leaves':
      return rotate(
        6 + (seed % 4),
        path('M0 0Q-65 -84 0 -92Q44 -62 0 -35Q-32 -62 0 -72Q18 -60 0 -53M0 0V-45'),
      )
    case 'pillar':
      return (
        path('M-108 82H108M-92 69H92M-95 -52H95L0 -96Z') +
        bars(6, (i) => 'M' + (i * 30 - 81) + ' -40v96h12v-96Z')
      )
    case 'frame':
    case 'square':
    case 'cube':
      return repeat(
        7,
        (i) =>
          `<rect width="${170 - i * 19}" height="${170 - i * 19}" x="${i * 9.5 - 85}" y="${i * 9.5 - 85}" transform="rotate(${shape === 'cube' ? i * 7 : shape === 'square' ? i * 23 : 0})"/>`,
      )
    case 'sun':
    case 'star':
    case 'speed':
      return rotate(shape === 'speed' ? 46 : 20, path('M-6 -44L0 -110L6 -44Z')) + ring(0, 0, 31)
    case 'dots':
    case 'cells':
      return tile(12, 17, (i) => {
        const phase = i * 0.38 + seed
        const radius = phase === 77.4 ? 3.506568260645309 : 1 + Math.abs(Math.cos(phase)) * 6
        return ring(0, 0, radius)
      })
    case 'field':
    case 'paper':
    case 'angle':
      return repeat(
        5,
        (i) =>
          `<rect x="-80" y="${i * 36 - 95}" width="160" height="32" fill="${i % 2 ? 'currentColor' : 'var(--tone)'}" transform="rotate(${i * ((seed % 9) + 2)})"/>`,
      )
    case 'paint':
      return repeat(
        13,
        (i) =>
          `<circle r="${19 + i * 3}" cx="${Math.sin(i * 3) * 62}" cy="${Math.cos(i + seed) * 54}" stroke="none" fill="currentColor" opacity=".23"/>`,
      )
    case 'orbit':
    case 'metal':
      return rotate(shape === 'orbit' ? 3 : 14, '<ellipse rx="101" ry="32"/>') + ring(0, 0, 15)
    case 'person':
      return (
        ring(-23, -72, 19) +
        path('M-36 -45Q-94 -25 -88 21L-50 8L-63 86H-37L-6 30L48 78L74 55L29 5L97 -28L84 -64L8 -33Z')
      )
    case 'cup':
      return path(
        'M-75 -28H64L48 58Q-8 95 -57 58ZM60 -12Q117 -40 91 11L54 30M-96 87H90M-33 -49Q-56 -64 -25 -88M0 -42Q-25 -69 14 -97',
      )
    case 'garden':
      return (
        '<circle cx="42" cy="-37" r="33" fill="var(--tone)" opacity=".24"/>' +
        ring(42, -37, 33) +
        path('M-103 73Q-42 17 0 60T101 42M-104 83Q-57 57 -5 76T102 58') +
        '<g fill="var(--paper-color)">' +
        path('M-77 53V-11H-41V18H2V62H-31L-42 53ZM20 72V-3H64V66Z') +
        path('M-67 -33H-34L-41 -11H-77ZM29 -24H73L64 -3H20Z') +
        '</g>' +
        path(
          'M-71 -22H-38M-50 -33L-58 -11M24 -14H69M43 -24L35 -3M58 -24L50 -3M-67 4H-51M-67 18H-51M-67 32H-51M-31 31H-8M-31 45H-8M33 14V54M51 14V54',
        ) +
        path(
          'M-32 7Q-56 -33 -11 -66Q8 -19 -32 7ZM-32 18L-16 -47M-26 -17Q-16 -46 12 -36Q11 -14 -26 -17ZM84 60Q61 18 98 6Q111 30 84 60ZM85 65L92 25',
        )
      )
    case 'moonlit':
      return (
        '<g stroke="none" fill="currentColor">' +
        path('M57 -66A34 34 0 1 0 74 -18A32 32 0 0 1 57 -66Z') +
        repeat(18, (i) => ring(Math.sin(i * 12) * 92, -30 + Math.cos(i * 5) * 34, 1 + (i % 3))) +
        '</g>' +
        path('M-106 71Q-75 24 -15 64T107 34M-98 84Q-25 56 21 86T107 60') +
        repeat(
          3,
          (
            i,
          ) => `<g transform="translate(${[-72, -9, 63][i]} ${[33, -5, 43][i]}) scale(${[0.73, 1, 0.62][i]})">
          <circle r="50" stroke="none" fill="currentColor" opacity=".08"/>
          <path d="M-36 1Q-8 -56 36 1Q0 19 -36 1Z" fill="var(--tone)" fill-opacity=".28"/>
          <path d="M-7 10Q-20 32 -5 60M5 10Q-7 38 10 65M-30 0H30M-12 55Q-51 50 -45 22Q-13 24 -12 55Z"/>
          <ellipse rx="26" ry="5" fill="currentColor" stroke="none"/>
        </g>`,
        )
      )
    case 'gear':
      return (
        rotate(seed % 2 ? 16 : 12, path('M-9 -73V-95H9V-73')) +
        ring(0, 0, 73) +
        ring(0, 0, 55) +
        ring(0, 0, 22) +
        rotate(6, path('M0 -22V-55'))
      )
    case 'tape':
      return (
        '<rect x="-108" y="-64" width="216" height="128" rx="10"/>' +
        ring(48, -9, 29) +
        ring(-48, -9, 29) +
        path('M-72 63L-57 36H57L72 63')
      )
    case 'diamond':
      return tile(5, 40, () => path('M0 -19L16 0L0 19L-16 0ZM0 -9L7 0L0 9L-7 0Z'))
    case 'fold':
      return path('M-97 -13L-27 -1L-60 -95L6 -36L105 -86L41 20L68 87L-18 43ZM-27 -1L41 20L-18 43L6 -36')
    case 'spiral':
    case 'draw':
      return path(
        'M' +
          Array.from({ length: 166 }, (_, i) =>
            (
              spiralAnchors.get(i) ?? [
                i * 0.6 * Math.cos(i * 0.21),
                i * 0.6 * Math.sin(i * 0.21) + Math.sin(i * 0.55) * 6,
              ]
            ).join(' '),
          ).join('L'),
      )
    case 'stitch':
      return (
        '<g stroke-dasharray="3 3">' + tile(6, 30, () => path('M-13 -13L13 13M-13 13L13 -13')) + '</g>'
      )
    case 'kawung':
      return tile(3, 64, () => rotate(4, '<ellipse cy="-17" rx="12" ry="16"/>' + ring(0, -20, 3)))
    case 'glass':
      return (
        '<g stroke="var(--paper-color)" stroke-width="5">' +
        repeat(
          16,
          (i) =>
            `<path fill="${i % 2 ? 'var(--ink-color)' : 'var(--tone)'}" transform="rotate(${22.5 * i})" d="M0 0L-20 -94H20Z"/>`,
        ) +
        '</g>' +
        ring(0, 0, 94)
      )
    case 'tile':
      return tile(
        7,
        28,
        (i) =>
          `<rect width="23" height="23" x="-12" y="-12" fill="${i % 3 ? 'var(--tone)' : 'var(--ink-color)'}"/>`,
      )
    case 'sea':
      return (
        bars(12, (i) => `M-115 ${i * 9 - 32}Q-32 ${-120 + i * 14} 5 ${i * 7}T115 ${i * 9 - 18}`) +
        ring(49, -56, 34)
      )
    case 'crack':
      return (
        ring(0, 0, 95) +
        path('M-16 -94L-31 -43L-8 -17L-41 13L11 24L31 90M11 24L57 -9L94 -8M-8 -17L10 -39L6 -74')
      )
    case 'ribbon':
      return (
        path('M0 0Q-131 -139 -101 -21Q-75 19 0 0Q131 -139 101 -21Q75 19 0 0L32 90M0 0L-44 88') +
        ring(0, 0, 14)
      )
    case 'window':
      return (
        '<rect x="-100" y="-78" width="200" height="142"/><rect x="-58" y="-46" width="168" height="135" fill="var(--paper-color)"/>' +
        path('M-58 -20H110M-34 10H75M-34 28H21') +
        ring(96, -33, 4)
      )
    case 'ascii':
      return repeat(
        10,
        (i) =>
          `<text x="-95" y="${i * 18 - 76}" stroke="none" fill="currentColor" font-family="monospace" font-size="18">${repeat(17, (j) => ' .+*#@'[Math.round(2.5 + 2.5 * Math.cos(i * 0.7 + j * 0.8 + seed))])}</text>`,
      )
    case 'print':
    case 'hatch':
      return bars(37, (i) => `M${i * 5 - 90} -85q${Math.sin(i / 9) * 55} 60 0 106t0 66`)
    case 'photo':
      return '<image href="valley.webp" x="-96" y="-90" height="165" width="180" preserveAspectRatio="xMidYMid slice" transform="rotate(-9)"/><image href="ridge.webp" x="-62" y="-56" height="150" width="160" preserveAspectRatio="xMidYMid slice" transform="rotate(12)"/>'
    default:
      throw Error(shape)
  }
}
export function theme(r) {
  const { g, n, name, t } = r
  const [ink, paper, tone, shape, type] = pick(styles[g], n).split('.')
  const font = {
    bold: '800 36px var(--display)',
    italic: 'italic 800 38px var(--display)',
    black: 'bold 39px fantasy',
    serif: 'bold 38px serif',
    script: 'italic 38px cursive',
    wood: '900 36px serif',
    mono: 'bold 30px monospace',
  }[type]
  const word = t(
    ['Cetak', 'Ruang', 'Seni', 'Arsip', 'Bumi', 'Kriya', 'Garis', 'Jurnal', 'Rupa', 'Studio'],
    ['Print', 'Spaces', 'Art', 'Archive', 'Earth', 'Craft', 'Lines', 'Journal', 'Form', 'Studio'],
  )[g]
  const illustration = art(shape, g * 10 + n)
  const angle = g === 0 || g === 2 || name === 'Anti-Design' ? -8 + n * 2 : 0
  const inner = `<g fill="none" stroke="currentColor" stroke-width="${g === 6 ? 1.6 : 3}" transform="translate(352 132) rotate(${angle})">${illustration}</g>`
  const header = `<g fill="var(--ink-color)" style="font:600 14px var(--display)"><text x="24" y="33">${word}</text><text x="453" text-anchor="end" y="33">01 / 03</text></g><path stroke="var(--ink-color)" opacity=".65" d="M24 48H456"/>`
  const words = name.split(' ')
  const lines = []
  for (const word of words) {
    if (lines.length && lines.at(-1).length + word.length < 11) lines[lines.length - 1] += ' ' + word
    else lines.push(word)
  }
  const title = lines
    .map(
      (l, i) =>
        `<text x="23" y="${116 + i * 41 - (lines.length - 2) * 18}" ${l.length > 9 ? 'textLength="195" lengthAdjust="spacingAndGlyphs"' : ''}>${l}</text>`,
    )
    .join('')
  return still(
    r,
    `<div class="art" role="img" aria-label="${name}">${drawing('<rect width="480" height="256" fill="var(--paper-color)"/>' + header + inner + `<g fill="var(--ink-color)" transform="rotate(${angle} 120 128)" style="font:${font}">${title}</g><path d="M24 223H88" stroke="currentColor" stroke-width="6"/>`)}</div>`,
    `.art{border:1px solid var(--line);background:white}.art svg{--paper-color:#${paper};--tone:#${tone};--ink-color:#${ink};color:var(--tone)}`,
    shape === 'photo' ? ['valley.webp', 'ridge.webp'] : [],
  )
}
