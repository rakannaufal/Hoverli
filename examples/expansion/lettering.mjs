import { esc, still } from './kit.mjs'

// Illustrate the cuts missing from the bundled Latin font with original outlines.
// Use the font itself when the substitution is available in its OpenType tables.
const specimen = `
.specimen{display:grid;place-items:center;min-height:214px;font-size:clamp(2.1rem,12vw,5rem);line-height:1.17;letter-spacing:-.045em;font-weight:750;overflow-wrap:normal}
.specimen b{color:var(--accent);font-weight:inherit}
.specimen svg{width:min(100%,3.8em);height:auto;display:block;fill:currentColor;overflow:visible}
svg .detail{fill:var(--accent)}
@media(max-height:380px){.subject{gap:.6rem;margin-block:.6rem}.specimen{min-height:172px}}
`
const outline = (label, body) =>
  '<svg role="img" aria-label="' + esc(label) + '" viewBox="0 0 240 116">' + body + '</svg>'

function anatomy({ t, n }) {
  const pair = (left, right) => '<div class="pair"><span>' + left + '</span><b>' + right + '</b></div>'
  const row = '.pair{display:flex;align-items:baseline;justify-content:center;gap:.42em}'
  switch (n) {
    case 0:
      return [
        pair('O', '0'),
        row +
          '.pair b{position:relative;font-variant-numeric:tabular-nums}.pair b::after{content:"";position:absolute;inset:21% 46%;background:currentColor;transform:rotate(34deg)}',
        t('Bandingkan huruf O dengan angka nol bergaris.', 'Compare the letter O and the slashed zero.'),
      ]
    case 1:
      return [
        '<div class="line">H<b>1984</b>H</div>',
        '.line{font-variant-numeric:lining-nums;line-height:.76;border-block:2px solid var(--line)}',
        t(
          'Angka dan huruf kapital sejajar pada dua garis.',
          'The numerals and capitals line up on both guides.',
        ),
      ]
    case 2:
      return [
        '<div class="numbers"><span>1111</span><b>8888</b></div>',
        '.numbers{display:grid;justify-items:start;gap:.25em;font-size:.78em;line-height:1.04;letter-spacing:0;font-variant-numeric:proportional-nums}.numbers>*{border-right:3px solid var(--accent);background:var(--canvas);padding:.07em .14em}',
        t(
          'Bandingkan lebar empat angka satu dan empat angka delapan.',
          'Compare the widths of four ones and four eights.',
        ),
      ]
    case 3:
      return [
        '<div lang="en"><span>1<sup>st</sup></span><span>2<sup>nd</sup></span><span>3<sup>rd</sup></span></div>',
        '.specimen div{display:flex;gap:.34em}.specimen span{display:flex;align-items:flex-start}.specimen sup{font-size:.45em;line-height:1;margin-top:.37em;letter-spacing:0;color:var(--accent)}',
        t(
          'Perhatikan posisi akhiran bilangan bertingkat dalam bahasa Inggris.',
          'Find the raised suffixes on the ordinal numbers.',
        ),
      ]
    case 4:
      return [
        '<div class="caps">A<span>TLAS</span></div>',
        '.caps{display:flex;align-items:baseline;letter-spacing:0}.caps span{font-size:.64em;letter-spacing:.03em;color:var(--accent)}',
        t(
          'Huruf kapital pertama lebih tinggi daripada empat kapital kecil. Skala diperagakan dengan CSS.',
          'Compare the full-size initial with the four smaller caps, scaled here with CSS.',
        ),
      ]
    case 5:
      return [
        '<div class="unicase"><b>a</b><span>R</span><b>e</b><span>N</span><b>a</b></div>',
        '.unicase{display:flex;align-items:baseline;line-height:.77;border-block:2px solid var(--line)}.unicase b{font-size:1.34em;line-height:.77}',
        t(
          'Bandingkan tinggi a dan e dengan R dan N pada garis yang sama.',
          'Compare the height of a and e with R and N on the same guides.',
        ),
      ]
    case 6:
      return [
        outline(
          t('Huruf A dengan ekor melengkung', 'An A with a sweeping tail'),
          '<path d="M68 93H79L121 13H130L154 92H169V97H120V92H133L114 33L85 93H102V97H68Z"/>' +
            '<path class="detail" d="M83 62C42 20 10 91 66 80C121 69 164 35 198 60C225 81 174 118 166 90C176 77 184 97 177 97C199 98 211 67 188 63C157 55 111 84 61 87C7 90 34 17 83 62Z"/>',
        ),
        '',
        t(
          'Ikuti garis lengkung pada huruf A yang digambar dengan SVG.',
          'Follow the curved crossbar of the hand-drawn SVG capital.',
        ),
      ]
    case 7:
      return [
        outline(
          t('Dua bentuk huruf a kecil', 'Two forms of lowercase a'),
          '<path fill-rule="evenodd" d="M40 42Q44 19 77 19Q110 19 110 51V96H94L92 87C70 109 34 97 34 75C34 51 62 50 92 49Q92 34 75 34Q59 34 57 46ZM92 62C76 62 52 62 52 75C52 91 92 85 92 65Z"/>' +
            '<path class="detail" fill-rule="evenodd" d="M192 21H210V96H192V87C165 112 131 92 131 59C131 24 166 7 192 30ZM192 59C192 27 149 27 149 59C149 91 192 91 192 59Z"/>',
        ),
        '',
        t(
          'Bandingkan dua bentuk huruf a kecil yang digambar dengan SVG.',
          'Compare the double-storey and single-storey a in the SVG drawing.',
        ),
      ]
    case 8:
      return [
        '<div class="variants"><span>24x36</span><b>24x36</b></div>',
        // In this font the contextual lookup matches proportional numerals only.
        '.variants{display:grid;line-height:1.27;font-size:.84em;letter-spacing:normal;font-variant-numeric:proportional-nums}.variants span{font-variant-ligatures:no-contextual}.variants b{font-variant-ligatures:contextual}',
        t(
          'Huruf x di antara dua angka berubah menjadi tanda kali melalui fitur calt pada font.',
          'In the second line, the font’s calt feature substitutes a multiplication sign for x.',
        ),
      ]
    case 9:
      return [
        outline(
          t('Huruf c dan t terhubung oleh lengkung atas', 'Lowercase c and t joined by an arch'),
          '<path d="M116 81C105 108 47 108 47 68C47 33 94 26 110 47C121 62 96 67 95 52C95 48 98 45 102 45C84 32 66 45 66 67C66 96 96 103 112 79Z"/>' +
            '<path class="detail" d="M103 44C72 3 150 -5 152 34V39H179V46H152V82Q152 102 178 83L181 87Q148 116 134 88V46H119V39H134C148 -3 82 14 110 46Z"/>',
        ),
        '',
        t(
          'Glif ct digambar sebagai satu sambungan SVG. Pada font yang mendukungnya, gunakan fitur dlig.',
          'The ct pair is drawn as an SVG ligature. Use dlig on fonts that provide it.',
        ),
      ]
  }
}

function forms({ t, n }) {
  const pair = (drawing) => outline(t('Huruf H dan O', 'The letters H and O'), drawing)
  switch (n) {
    case 0:
      return [
        pair(
          '<path d="M9 14H50V16H39V56H80V16H69V14H110V16H99V100H110V102H69V100H80V58H39V100H50V102H9V100H20V16H9Z"/><path class="detail" fill-rule="evenodd" d="M174 12C234 12 234 104 174 104S114 12 174 12ZM174 14C141 14 141 102 174 102S207 14 174 14Z"/>',
        ),
        '',
        t(
          'Bandingkan garis rambut dengan batang tebal pada gambar huruf.',
          'Compare hairline serifs with the heavy vertical stems.',
        ),
      ]
    case 1:
      return [
        pair(
          '<path d="M8 14H52V27H41V51H79V27H68V14H112V27H100V89H112V102H68V89H79V65H41V89H52V102H8V89H20V27H8Z"/><path class="detail" fill-rule="evenodd" d="M174 12C236 12 236 104 174 104S112 12 174 12ZM174 27C141 27 141 89 174 89S207 27 174 27Z"/>',
        ),
        '',
        t(
          'Amati kaki datar berbentuk balok pada huruf H.',
          'Look at the thick rectangular serifs on the H.',
        ),
      ]
    case 2:
      return [
        outline(
          'ae',
          '<path fill-rule="evenodd" d="M40 34L37 23C70 6 102 18 102 48V94L88 98L86 85Q45 113 31 83Q18 47 86 44Q86 16 40 34ZM86 56Q37 60 48 80Q60 94 86 73Z"/><path class="detail" fill-rule="evenodd" d="M207 52L140 64Q148 97 202 76L204 88Q131 119 123 64C113 10 196 -10 207 52ZM140 53L187 44C180 18 137 29 140 53Z"/>',
        ),
        '',
        t(
          'Perhatikan bukaan lebar dan palang e yang mengikuti sudut pena.',
          'Look for open apertures and an angled crossbar on the e.',
        ),
      ]
    case 3:
      return [
        outline(
          'Oo',
          '<circle cx="73" cy="57" r="39" stroke="currentColor" fill="none" stroke-width="13"/><circle cx="170" cy="69" r="27" fill="none" stroke="var(--accent)" stroke-width="13"/>',
        ),
        '',
        t(
          'Bentuk lingkaran dan ketebalan garis tetap sama pada kedua huruf.',
          'Compare the circular forms and even strokes of the two letters.',
        ),
      ]
    case 4:
      return [
        '<span lang="en" aria-label="Art">𝔄𝔯𝔱</span>',
        'span{font:1.28em/1.2 serif;color:var(--accent);letter-spacing:0}',
        t(
          'Amati patahan tajam pada huruf Fraktur. Bentuknya bergantung pada font lokal.',
          'Look for angular Fraktur strokes. The exact form depends on installed fonts.',
        ),
      ]
    case 5:
      return [
        '<span>OPEN</span>',
        'span{font-weight:800;letter-spacing:0;background:repeating-linear-gradient(90deg,var(--ink) 0 .32em,transparent .32em .385em,var(--ink) .385em .695em);background-clip:text;color:transparent}',
        t(
          'Cari celah yang membuat bagian dalam huruf tetap terhubung ke cetakan.',
          'Find the cuts that connect the enclosed counters to the stencil.',
        ),
      ]
    case 6:
      return [
        outline(
          'HI',
          '<path d="M26 12V103M96 12V103M26 57H96M149 23H222M186 23V93M149 93H222" stroke="currentColor" fill="none" stroke-width="25"/><path d="M26 16V99M96 16V99M26 57H96M154 23H217M186 23V93M154 93H217" stroke="var(--paper)" fill="none" stroke-width="3"/>',
        ),
        '',
        t(
          'Ikuti garis putih tipis di tengah tiap batang.',
          'Trace the fine white line inside each stroke.',
        ),
      ]
    case 7:
      return [
        pair(
          '<path d="M12 13H50V30H34V47H88V30H72V13H110V30H95V86H110V103H72V86H88V69H34V86H50V103H12V86H27V30H12Z"/><path class="detail" fill-rule="evenodd" d="M174 12C238 12 238 104 174 104S110 12 174 12ZM174 35C120 35 120 81 174 81S228 35 174 35Z"/>',
        ),
        '',
        t(
          'Bandingkan garis mendatar yang tebal dengan garis tegak yang tipis.',
          'Compare the heavy horizontal strokes with the thin verticals.',
        ),
      ]
    case 8:
      return [
        outline(
          'DE',
          '<path fill-rule="evenodd" d="M23 15C137 -4 158 111 49 101C28 99 31 80 34 56L37 25L23 22ZM53 22C60 52 37 110 83 91C114 78 108 22 53 22Z"/><path class="detail" d="M208 33C186 3 154 22 153 52L205 50L198 62L153 60C153 87 180 110 212 80C193 120 132 104 132 57C132 13 181 -3 211 16Z"/>',
        ),
        '',
        t(
          'Amati huruf besar membulat yang menyerupai goresan pena lebar.',
          'Look for rounded capitals with broad-pen curves.',
        ),
      ]
    case 9:
      return [
        outline(
          'H',
          '<path d="M60 9H90V45H150V9H180V107H150V71H90V107H60Z"/><path class="detail" d="M60 9L75 24V58H165V24L180 9H150L165 24V58H75V24L90 9ZM60 9L75 24V92L60 107ZM150 71L165 58V92L150 107Z"/><path fill="var(--line)" d="M60 9H90L75 24ZM150 9H180L165 24ZM90 45H150L165 58H75ZM150 107H180L165 92ZM60 107H90L75 92Z"/>',
        ),
        '',
        t(
          'Amati bidang terang dan gelap pada sisi pahatan huruf.',
          'Compare the highlight and shadow planes of the carved letter.',
        ),
      ]
  }
}

function effect({ t, n }) {
  switch (n) {
    case 0:
      return [
        '<span>Echo</span>',
        'span{text-shadow:0 .12em var(--accent),0 .24em var(--line);transform:translateY(-.12em)}',
        t(
          'Amati tiga cetakan kata yang bergeser ke bawah.',
          'Look at the three impressions stacked vertically.',
        ),
      ]
    case 1:
      return [
        '<span>Deep</span>',
        'span{color:var(--accent);text-shadow:' +
          Array.from({ length: 10 }, (_, i) => i + 1 + 'px ' + (i + 1) + 'px var(--ink)').join(',') +
          '}',
        t('Bayangan rapat memberi ketebalan pada huruf.', 'Closely spaced shadows add depth.'),
      ]
    case 2:
      return [
        '<span>Grid</span>',
        'span{transform:rotate(-30deg) skewX(30deg) scaleY(.866);text-shadow:-.045em .045em var(--accent),-.09em .09em var(--line)}',
        t(
          'Ikuti arah garis dasar pada bidang isometrik.',
          'Follow the baseline along the isometric plane.',
        ),
      ]
    case 3:
      return [
        '<div><span>Lake</span><span aria-hidden="true">Lake</span></div>',
        '.specimen>div{display:grid;font-size:.88em;line-height:1.04}span+span{transform:scaleY(-1);color:var(--accent);mask-image:linear-gradient(transparent 20%,black 95%)}',
        t('Perhatikan pantulan terbalik yang memudar.', 'Notice how the mirrored letters fade.'),
      ]
    case 4:
      return [
        '<span>Tide</span>',
        'span{background:linear-gradient(var(--accent) 50%,var(--ink) 50%);color:transparent;background-clip:text}',
        t(
          'Temukan batas dua warna di tengah huruf.',
          'Look for the color change halfway down the letters.',
        ),
      ]
    case 5:
      return [
        '<div><span>Split</span><span aria-hidden="true">Split</span></div>',
        '.specimen>div{display:grid}span{grid-area:1/1}span:first-child{clip-path:polygon(0 0,100% 0,100% 30%,0 70%);transform:translate(-.04em,-.025em)}span+span{color:var(--accent);clip-path:polygon(0 70%,100% 30%,100% 100%,0 100%);transform:translate(.04em,.025em)}',
        t(
          'Perhatikan dua potongan kata yang bergeser berlawanan.',
          'The two slices shift in opposite directions.',
        ),
      ]
    case 6:
      return [
        outline(
          'OO',
          '<g fill="none" stroke-width="16"><circle cx="88" cy="58" r="44" stroke="currentColor"/><circle cx="150" cy="58" r="44" stroke="var(--paper)" stroke-width="25"/><circle cx="150" cy="58" r="44" stroke="var(--accent)"/><path d="M132 58A44 44 0 0 1 96 101" stroke="var(--paper)" stroke-width="25"/><path d="M132 58A44 44 0 0 1 96 101" stroke="currentColor"/></g>',
        ),
        '',
        t(
          'Perhatikan huruf O yang bergantian melintas di depan dan belakang.',
          'Follow the two O shapes as they cross over and under each other.',
        ),
      ]
    case 7:
      return [
        '<span>Peak</span>',
        'span{background:linear-gradient(#15152355,#15152366),url(ridge.webp) center/cover;background-clip:text;color:transparent}',
        t('Gambar hanya tampak di dalam huruf.', 'The photograph is visible only inside the letters.'),
      ]
    case 8:
      return [
        '<span>Dots</span>',
        'span{background:radial-gradient(var(--ink) 55%,transparent 58%) 0 0/.067em .067em;background-clip:text;color:transparent}',
        t('Titik tinta membentuk bidang gelap huruf.', 'Ink dots build the dark letterforms.'),
      ]
    case 9:
      return [
        outline(
          t('Huruf H pada ruang putih di antara empat bidang', 'White H between four shapes'),
          '<path style="fill:var(--contour-blue)" d="M10 9H71V107H10Q0 107 0 97V19Q0 9 10 9ZM169 9H230Q240 9 240 19V97Q240 107 230 107H169Z"/><path class="detail" d="M94 9H146V48H94ZM94 68H146V107H94Z"/>',
        ),
        '',
        t(
          'Temukan huruf H putih pada celah di antara bidang warna.',
          'Find the white H in the gaps between the colored shapes.',
        ),
      ]
  }
}

export function lettering(r, caption) {
  const [html, css, task] = r.g === 0 ? anatomy(r) : r.g === 1 ? forms(r) : effect(r)
  const assets = r.g === 5 && r.n === 7 ? ['ridge.webp'] : []
  return {
    ...still(r, caption + '<div class="surface specimen">' + html + '</div>', specimen + css, assets),
    task,
  }
}
