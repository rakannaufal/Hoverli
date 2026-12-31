import { draw, path, dot, range, demo } from './ui.js'
export function N10() {
  let depth = 6
  function paint(x) {
    draw(
      dot(175, 62, 43, 'white') +
        [
          'M0 38Q60 125 121 65T260 74T360 42V156H0Z',
          'M0 90Q80 62 184 112T360 61V156H0Z',
          'M0 136Q92 102 195 132T360 95V156H0Z',
          'M0 0H360V156H0Z M20 78A160 68 0 1 0 340 78A160 68 0 1 0 20 78',
        ]
          .map(
            (d, i) =>
              `<g fill-rule="evenodd"><g opacity=".22" transform="translate(${((x - 50) * depth * (i + 1)) / 95} ${3 + i})">${path(d, 'none', 0, '#095f92')}</g>${path(d, '#b6cfdf', 1, ['#a9d7fc', '#e2f0fb', 'white', 'white'][i])}</g>`,
          )
          .join('') +
        dot(24 + 3 * x, 15, 7),
    )
  }
  const r = demo(range('Cahaya|Light', 100, 20, paint))
  range(
    'Jarak|Depth',
    14,
    6,
    (v) => {
      depth = v
      paint(+r.value)
    },
    2,
  )
  paint(20)
}
