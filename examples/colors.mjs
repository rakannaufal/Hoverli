import { hoverli, demoTheme } from './hoverli.mjs'

// Preserve the original color study when regenerating the archived V8 comparison.
// Light canvas, ink, divider, action, dark stage, signal and counterpoint.
// Signals belong on the dark stage. Body text never uses them on white.
const sets = {
  lagoon: 'e0f7f3 0c3037 bce5e1 00625f 062e38 49f4cd ffd281',
  cobalt: 'e4eeff 131e44 c4d8fc 154bb8 101e48 7adfff ffd368',
  indigo: 'ebeaff 211940 d3ceff 4934ae 201842 b8acff 72fbe1',
  orchid: 'f4e9ff 321947 e7cef9 7625af 2d1645 e9aaff a2f7ff',
  berry: 'ffe8f0 41152c fac9d8 a30950 330f2a ff91ba ffe071',
  tangerine: 'ffeddb 3e1a18 ffd5b7 9e330d 361716 ffa16d ffe476',
  poppy: 'ffe9e4 401a24 faccc6 a42435 37152a ff917d 65f5ef',
  meadow: 'dff7e9 11332b b9e6cd 00633d 072c26 65f3a3 fadc70',
  citrus: 'f2f7d8 212e17 d8e9a9 415c09 182411 c2fd52 89eee4',
  ink: 'e5f5ff 102340 bddff5 005786 0b162b 50ebfe ff8bdb',
  honey: 'fff4d5 382318 ffe39e 894013 352017 ffdb5e ffa494',
  terminal: 'def7ee 112d2d b7e8da 005e52 0c1920 b5ff56 77e7ff',
}
export const palettes = Object.fromEntries(
  Object.entries(sets).map(([key, hex]) => {
    const [canvas, ink, line, accent, stage, signal, second] = hex.split(' ').map((c) => '#' + c)
    return [key, { key, canvas, ink, line, accent, stage, signal, second }]
  }),
)

const subjects = {
  A: 'lagoon',
  B: 'indigo',
  C: 'cobalt',
  D: 'orchid',
  E: 'tangerine',
  F: 'poppy',
  G: 'indigo',
  H: 'cobalt',
  I: 'indigo',
  J: 'cobalt',
  K: 'lagoon',
  L: 'ink',
  M: 'meadow',
  N: 'honey',
  O: 'ink',
  P: 'berry',
  Q: 'cobalt',
  R: 'tangerine',
  S: 'lagoon',
  T: 'citrus',
}
const cues = [
  [/\b(error|invalid|failure|reject|denied|expired|delete|destructive|offline|shake)\b/i, 'poppy'],
  [/\b(success|complete|confirmation|valid|verified|receipt|checkmark|charging)\b/i, 'meadow'],
  [/\b(warning|pending|deadline|retry|timeout|countdown|highlight|highlighter|marker)\b/i, 'honey'],
  [/\b(terminal|typewriter|scramble|decode|console|syntax|code editor)\b/i, 'terminal'],
  [/\b(glitch|rgb|chromatic|hologram|neon|refraction|lens|glass)\b/i, 'ink'],
  [/\b(loading|spinner|progress|percent|tracking|battery|scanner|speed)\b/i, 'citrus'],
  [/\b(skeleton|placeholder|shimmer|tab|menu|breadcrumb|navigation|sidebar|focus)\b/i, 'cobalt'],
  [/\b(ball|bounce|bouncing|elastic|fire|burst|flame|sunset|clay|pottery|travel|ticket)\b/i, 'poppy'],
  [/\b(wave|liquid|water|ocean|river|sea|flow|stream|ripple|drip|swipe|panorama)\b/i, 'lagoon'],
  [/\b(sun|sunrise|solar|light|glow|flash|lamp|gold|star|spark|grain|print)\b/i, 'honey'],
  [
    /\b(leaves|leaf|tree|forest|garden|mountain|terrain|map|hiking|trail|path|growth|route)\b/i,
    'meadow',
  ],
  [/\b(ring|orbit|sphere|spin|rotation|rotate|spiral|vortex|plasma|circular|radial|polar)\b/i, 'orchid'],
  [/\b(heart|like|reaction|favorite|love|letter|word|type|flower|petal|fluid|pulse)\b/i, 'berry'],
  [/\b(fold|box|cube|stack|flip|card|tile|panel|unfold|book|slide|blinds|wipe)\b/i, 'tangerine'],
  [/\b(zoom|depth|camera|sky|starfield|particle|perspective|grid|dashboard|chart)\b/i, 'ink'],
]
const artDirection = {
  a01a: 'lagoon',
  a05a: 'meadow',
  a10a: 'honey',
  b01a: 'cobalt',
  b118a: 'meadow',
  c11a: 'citrus',
  c26a: 'cobalt',
  c305a: 'cobalt',
  c330a: 'poppy',
  c325a: 'orchid',
  d13a: 'cobalt',
  d14a: 'terminal',
  d15a: 'terminal',
  d31a: 'ink',
  d39a: 'honey',
  h41a: 'indigo',
  h342a: 'orchid',
  m403a: 'indigo',
  m404a: 'terminal',
  m405a: 'cobalt',
  m406a: 'lagoon',
  m407a: 'poppy',
  m408a: 'ink',
  m409a: 'berry',
  n406a: 'ink',
  n415a: 'ink',
  n416a: 'cobalt',
  o318a: 'ink',
  o365a: 'berry',
}

export function paletteFor(item, name, title, edition = 'published') {
  if (edition !== 'v8') return hoverli
  const cue = cues.find(([test]) => test.test(name)) || cues.find(([test]) => test.test(title))
  const key = artDirection[item.id] || cue?.[1] || subjects[item.pattern[0]]
  if (!palettes[key]) throw Error('Unassigned color family: ' + item.id)
  return palettes[key]
}

const details = {
  a01a: 'header a{background:var(--signal);color:var(--stage);border-color:transparent} figure .wheel{color:var(--accent)} footer strong{color:var(--signal)}',
  a05a: 'section{background:var(--stage)} section::before{background:#072c2699} section div{background:var(--stage)} h1{color:#fff9da}',
  a10a: 'article:first-child{background:#fff1b4} article:nth-child(2){background:#ffc8ad} article:last-child{background:#b6ebde} h2 span{color:white;background:var(--ink)}',
  b01a: 'button svg{background:var(--accent)} progress{accent-color:var(--accent)}',
  c11a: '.stage{background:var(--stage);border-radius:var(--field)} .stage svg{color:var(--signal)} .stage span{color:white}',
  c65a: '[role=tab][aria-selected=true]{color:var(--accent)} .stage i{background:var(--accent)}',
  d13a: 'h1{color:var(--accent)}',
  d14a: '.board{color:var(--signal);border-color:var(--second)}',
  d15a: 'span:after{background:var(--signal)}',
  d20a: 'h1 span:nth-child(odd){color:var(--accent)}',
  d31a: 'h1.offset{text-shadow:-.065em .035em #00cbe4,.065em -.035em #fa338e}',
  d39a: 'blockquote svg{stroke:#ffda49}',
  h41a: '#go{background:var(--stage);color:white} #tools button:nth-child(4n+1){background:#6540b8} #tools button:nth-child(4n+2){background:#ae2949} #tools button:nth-child(4n+3){background:#006953} #tools button:nth-child(4n){background:#1855b3}',
}

// Frame the moving parent, not its individual image layers. Masking each
// layer separately would expose seams while two photographs crossfade.
const photoFrame = `
main :is(.stage,figure),main>:is(canvas,section:has(img,canvas),img,button:has(img)),main nav a:has(img){
  border-radius:var(--radius);box-shadow:inset 0 0 0 1px var(--line)
}
main :is(figure,.stage):has(img),main>section:has(img,canvas){overflow:clip}
main :is(figcaption,label,output){font-weight:700;letter-spacing:-.018em}
main :is(figcaption,output){color:var(--accent-hover);background:var(--second);border-radius:var(--field);padding-inline:.5em}
main :is(button,select){border-radius:var(--button-radius)}
main input[type=range]{accent-color:var(--accent)}
`
const drawingFrame = `
main>:is(svg,canvas),main>h1>svg{
  background:var(--canvas) var(--texture) center/100% 100% no-repeat;
  border-radius:var(--radius);box-shadow:inset 0 0 0 1px var(--line)
}
main :is(output,label){font-weight:700;color:var(--accent-hover)}
`

function scenes(ids, style) {
  return Object.fromEntries(ids.split(' ').map((id) => [id, style]))
}

// Keep selection legible on both transparent tabs and solid action buttons.
const selected = 'background:var(--second);color:var(--accent-hover);border-color:var(--accent);text-decoration:underline;text-underline-offset:.2em'
const pressed = `button[aria-pressed=true]{${selected}}`
const current = `button[aria-current=page],button[aria-selected=true]{${selected}}`
const cardFace = 'b:first-child{background:var(--contour-sky);color:var(--ink);border-radius:var(--field);box-shadow:inset 0 0 0 1px var(--contour-edge)}'
const surface = 'background:var(--second);color:var(--ink);border:1px solid var(--line);border-radius:var(--field)'
const primary = 'background:var(--accent);color:white;border-color:var(--accent)'

// Preserve intentional differences between layers, including in low-motion mode.
const overrides = {
  c17a: '@media screen and (min-width:44rem) and (min-height:25rem){body{background-size:660px 352px;background-position:center}}',
  b05a: cardFace,
  g104a: cardFace + pressed,
  g29a: `.stage div{background:var(--contour-blue)}aside{${surface}}`,
  d23a: `div{${surface}}`,
  h01a: current + 'i{background:var(--contour-blue)}',
  h03a: current,
  h04a: current + 'output{background:var(--paper);color:var(--accent-hover);border-radius:var(--button-radius)}',
  h07a: current,
  h40a: `#more[aria-expanded=true]{${selected}}`,
  ...scenes('h44a c56a', `button[aria-current]{${selected}}`),
  g100a: `#go[aria-expanded=true]{${selected}}`,
  g118a: `div button{${primary}}`,
  c01a: `button.done{${selected}}`,
  c43a: `button.running{${selected}}`,
  ...scenes('c51a c53a c59a g30a g110a m77a', pressed),
  c45a: `li:last-child:not(.done){${primary}}`,
  c05a: `main>div{${surface};max-width:calc(100% - 2rem)}div button{${primary}}`,
  i04a: `span{${surface}}`,
  j03a: `input:checked+span{${selected}}`,
  j30b: `input:checked+span{${selected}}svg{fill:var(--accent)}`,
  j31a: `button[aria-disabled=true]{${selected}}`,
  m66a: `button.cancel{${selected}}`,
  p66a: `button[aria-busy=true]{${selected}}`,
  q01a: `button:nth-child(2){${primary}}`,
  t57a: `li:first-child button{${primary}}`,
  ...scenes('t59a b90a', `button{${primary}}`),
  ...scenes('f46a f47a', `.tile{${primary}}`),
  ...scenes('t24a t25a t28a t29a t40a', '.line i{background:var(--contour-blue)}'),
  ...scenes('t31a g29b q46a l02a', 'i{background:var(--contour-blue)}'),
  ...scenes('b153a b154a', 'i{background:var(--accent)}i:last-child{background:repeating-linear-gradient(45deg,var(--accent) 0 3px,var(--contour-sky) 3px 6px)}'),
  b77a: '.m0 i{background:var(--paper)}',
  b82a: '.m0 i{box-shadow:inset 0 0 0 1px #095f9233}',
  l128a: '.bar i{background:var(--accent)}.bar b{background:var(--contour-sky)}',
  p54a: 'button svg{background:var(--accent)}',
  e05a: 'button{background:var(--accent);color:white}',

  ...Object.fromEntries(
    'b02a b03a b08a b37a g05a i07a r04a r06a b49a b47a b51a b52a b56a b60a e31a a43a f33a c28a e64a e109a g23b b57a'
      .split(' ').map((id) => [id, photoFrame]),
  ),
  ...Object.fromEntries(
    'i03a d05a e53a e55a e49a e09a e38b b103a'.split(' ').map((id) => [id, drawingFrame]),
  ),
  o02a: 'main i[role=img]{border-radius:var(--radius);outline:1px solid var(--line);box-shadow:0 8px 20px #095f921a}',
  c11a: '.stage{background:var(--canvas) var(--texture) center/100% 100% no-repeat;border-radius:var(--radius)}.stage svg{color:var(--accent)}.stage span{color:var(--ink)}',
  d14a: '.board{color:var(--accent);border-color:var(--line)}',
  d15a: 'span:after{background:var(--accent)}',
  n01a: 'body{background:url(ridge.webp) center / cover var(--canvas)}',
  a05a: 'section{background:var(--stage)} section::before{background:#13203399} section div{background:var(--stage)} h1{color:white}',
  a10a: 'article:first-child{background:#d7ebfb}article:nth-child(2){background:#e8f4fc}article:last-child{background:white}h2 span{color:var(--accent);border:0;font-size:1em}',
  d39a: 'blockquote svg{stroke:var(--signal)}',
  h41a: '#go{background:var(--accent);color:white} #tools button:nth-child(odd){background:var(--accent)} #tools button:nth-child(even){background:var(--accent-hover)}',
}

export function colorStyles(id, p, css, html) {
  // A light-on-dark hover reverses both colors. Transition only the outline,
  // otherwise the text disappears at the midpoint of the crossfade.
  const action =
    p !== hoverli && /<button\b[^>]*\sid=["']go["'][^>]*>[^<]*<\/button>/.test(html)
      ? 'transition-property:border-color,box-shadow;'
      : ''
  const studio = !css.includes('--navy:')
    ? ''
    : p === hoverli
      ? 'main{--aqua:var(--contour-blue);--coral:var(--contour-sky);--butter:#6bb9f5;--sky:#c5e2fa}'
      : 'main{--aqua:var(--signal);--coral:var(--second);--butter:var(--line);--sky:var(--line)}'
  const theme =
    p === hoverli
      ? demoTheme
      : `
  :root{
    --canvas:${p.canvas};--ink:${p.ink};--line:${p.line};--accent:${p.accent};
    --accent-hover:var(--ink);--stage:${p.stage};--signal:${p.signal};--second:${p.second};
    --muted:#384154;--field-line:var(--accent);--button-line:var(--accent);
    --red:#a31034;--success:#00613c;
  }`
  return `
  ${theme}
  ::selection{background:var(--accent);color:white}
  :where(progress,meter){accent-color:var(--accent)}
  :where(.panel,.surface) > :where(.lead,legend){color:var(--accent)}
  :where(main) > button:where(#go:not([class],:has(*))){${action}border-color:var(--accent);color:${p === hoverli ? 'white' : 'var(--accent)'};background-color:${p === hoverli ? 'var(--accent)' : 'white'}}
  @media (hover:hover){:where(main) > button:where(#go:not([class],:has(*))):enabled:hover{background-color:${p === hoverli ? 'var(--accent-hover)' : 'var(--accent)'};color:white}}
  ${studio}
  ${(p === hoverli && overrides[id]) || details[id] || ''}`
}
