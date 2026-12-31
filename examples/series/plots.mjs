// Small diagrams use meaningful spatial encodings and a deterministic local dataset.
const data = [41, 74, 59, 95, 37, 67, 49, 87, 53]
const xy = (i, r) => [
  180 + r * Math.cos((i * 2 * Math.PI) / 9),
  90 + r * Math.sin((i * 2 * Math.PI) / 9),
]
const line = (x, y, a, b, w = 3) =>
  '<path d="M' +
  x +
  ' ' +
  y +
  'L' +
  a +
  ' ' +
  b +
  '" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="' +
  w +
  '"/>'
const rect = (x, y, w, h) =>
  '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"/>'
const circle = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>'
export const plots = [
  [
    'Diagram batang|Bar chart',
    'Jumlah pengunjung harian|Daily visitor counts',
    (v, i) => rect(30 + 34 * i, 154 - v * 1.32, 24, v * 1.32),
  ],
  [
    'Diagram tangkai|Lollipop chart',
    'Perbandingan skor|Score comparisons',
    (v, _i, x) => line(x, 151, x, 150 - v * 1.2) + circle(x, 150 - v * 1.2, 9),
  ],
  [
    'Diagram pencar|Scatter plot',
    'Korelasi dua pengukuran|Correlations between readings',
    (v, _i, x) =>
      circle(x, 157 - v * 1.3, 7) + circle(x + 9, 137 - v * 0.58, 4) + circle(x - 10, 36 + v, 3),
  ],
  [
    'Diagram gelembung|Bubble chart',
    'Perbandingan volume|Volume comparisons',
    (v, _i, x) => circle(x, 147 - v * 1.14, Math.sqrt(v) * 2.4),
  ],
  [
    'Diagram rentang|Range chart',
    'Suhu minimum dan maksimum|Temperature ranges',
    (v, _i, x) =>
      line(x, 132 - v * 0.35, x, 122 - v) +
      line(x - 7, 132 - v * 0.35, x + 7, 132 - v * 0.35) +
      line(x - 7, 122 - v, x + 7, 122 - v),
  ],
  [
    'Diagram Gantt|Gantt chart',
    'Jadwal produksi|Production schedules',
    (v, i) => rect(30 + 21 * i, 21 + i * 16, 1.4 * v, 11),
  ],
  [
    'Diagram divergen|Diverging bar chart',
    'Untung dan rugi|Gains and losses',
    (v, i, x) => rect(x - 12, i % 2 ? 89 : 89 - v * 0.69, 24, v * 0.69),
  ],
  [
    'Diagram radial|Radial chart',
    'Aktivitas per waktu|Activity by time',
    (v, i) => line(...xy(i, 26), ...xy(i, 26 + v * 0.54), 12),
  ],
  [
    'Peta panas|Heatmap',
    'Kepadatan per jam|Hourly density',
    (v, _i, x) =>
      data
        .slice(0, 5)
        .map(
          (y, j) =>
            '<g opacity="' +
            (0.19 + ((y * v) % 101) * 0.008) +
            '">' +
            rect(x - 14, 23 + j * 28, 28, 24) +
            '</g>',
        )
        .join(''),
  ],
  [
    'Piktogram|Pictogram',
    'Sebaran populasi|Population distribution',
    (v, _i, x) =>
      Array.from({ length: Math.round(v / 14) }, (_, j) => circle(x, 153 - j * 21, 8)).join(''),
  ],
]
export function bars(draw, attrs = () => '', outer = '') {
  return (
    '<svg viewBox="0 0 360 180" aria-hidden="true" ' +
    outer +
    '>' +
    data
      .map((v, i) => {
        const color = ['sky', 'aqua', 'butter', 'coral'][i % 4]
        return (
          '<g class="mark" fill="currentColor" color="var(--' +
          color +
          ')" ' +
          attrs(i, v) +
          '>' +
          draw(v, i, 42 + 34 * i) +
          '</g>'
        )
      })
      .join('') +
    '</svg>'
  )
}
