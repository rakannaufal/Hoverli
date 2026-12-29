// Read only design values. Site selectors and display fonts stay outside the demo documents.
import { readFileSync } from 'node:fs'

const files = ['foundation', 'tokens'].map((name) =>
  readFileSync(new URL('../src/styles/' + name + '.css', import.meta.url), 'utf8'),
)
const tokens = new Map(
  files.flatMap((css) =>
    Array.from(css.matchAll(/--([\w-]+):\s*(#[a-f\d]{6});/gi), ([, key, hex]) => [key, hex]),
  ),
)
function value(key) {
  if (!tokens.has(key)) throw Error('Missing Hoverli color: ' + key)
  return tokens.get(key)
}

export const hoverli = Object.freeze({
  key: 'hoverli',
  canvas: '#f2f8fc',
  ink: value('stage'),
  line: '#b6cfdf',
  accent: value('accent'),
  stage: value('stage'),
  // Light marks on the dark illustration stage, never body text.
  signal: '#7adfff',
  second: '#e2f0fb',
})

// The two opposite corners of the approved 600 × 320 study. Keep the middle
// empty and the art in CSS so the demo's own SVG selectors stay untouched.
const curves = Array.from(
  { length: 8 },
  (_, i) =>
    `M-38 ${139 + i * 12}C63 ${145 + i * 12} ${35 + i * 9} ${291 + i * 7} ${138 + i * 7} ${289 + i * 11}S275 ${299 + i * 12} 306 377`,
).join('')
const drawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 320" preserveAspectRatio="none" fill="none" stroke="#c7dfef" stroke-width="1.25"><path d="${curves}"/><path transform="rotate(180 300 160)" d="${curves}"/></svg>`
export const contour = 'data:image/svg+xml,' + encodeURIComponent(drawing)

const roles = [
  'accent-hover',
  'muted',
  'field-line',
  'button-line',
  'red',
  'success',
  'selected',
  'hover',
  'field-bg',
  'button-text',
]
export const demoTheme = `
  :root {
    ${Object.entries(hoverli)
      .filter(([key]) => key !== 'key')
      .map(([key, hex]) => '--' + key + ':' + hex + ';')
      .join('\n')}
    ${roles.map((key) => '--' + key + ':' + value(key) + ';').join('\n')}
    --paper:#ffffff;
    --texture:url("${contour}");
    --contour-blue:#167de8;
    --contour-sky:#a9d7fc;
    --contour-edge:#6c8ca4;
    --radius:clamp(1.25rem, 4vw, 2rem);
    --field: 1rem;
  }
  @media screen {
    body {
      background-image:var(--texture);
      background-size:100% 100svh;
      background-repeat:no-repeat;
      background-attachment:fixed;
    }
  }
  :where(.panel,.surface,.stage,.scene,.art) {border-radius:var(--radius)}
  :where(.panel,.surface,.scene.light) {border-color:var(--line)}
  :where(.panel,.surface,.stage,.scene) :where(h1,h2,h3,.lead) {letter-spacing:-.035em}
  :where(input,textarea,select):not([type=range],[type=checkbox],[type=radio],[type=color]):focus-visible{
    outline-offset:2px;outline-color:var(--accent)
  }
  :where(table) {background:var(--paper);border-radius:var(--field)}
  :where(table) :where(th){background:var(--second);color:var(--accent)}
  :where(table) :where(td,th){border-color:var(--line)}
  :where(table) :where(th:first-child){border-start-start-radius:var(--field)}
  :where(table) :where(th:last-child){border-start-end-radius:var(--field)}
  :where(.tools,.controls) button:where([aria-pressed=true],[aria-selected=true]){
    text-decoration:underline;text-underline-offset:.2em
  }
  @media (prefers-reduced-motion:no-preference){
    :where(main)>button:where(#go:not([class],:has(*))){
      transition:background-color .18s var(--ease-out),border-color .18s var(--ease-out),scale .18s var(--ease-out)
    }
    :where(main)>button:where(#go:not([class],:has(*))):enabled:active{scale:.97}
  }
  @media (forced-colors:active){body{background-image:none}}
`
