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

export function paletteFor(item, name, title) {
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

export function colorStyles(id, p, css, html) {
  // A light-on-dark hover reverses both colors. Transition only the outline,
  // otherwise the text disappears at the midpoint of the crossfade.
  const action = /<button\b[^>]*\sid=["']go["'][^>]*>[^<]*<\/button>/.test(html)
    ? 'transition-property:border-color,box-shadow;'
    : ''
  const studio = css.includes('--navy:')
    ? 'main{--aqua:var(--signal);--coral:var(--second);--butter:var(--line);--sky:var(--line)}'
    : ''
  return `
  :root{
    --canvas:${p.canvas};--ink:${p.ink};--line:${p.line};--accent:${p.accent};
    --accent-hover:var(--ink);--stage:${p.stage};--signal:${p.signal};--second:${p.second};
    --muted:#384154;--field-line:var(--accent);--button-line:var(--accent);
    --red:#a31034;--success:#00613c;
  }
  ::selection{background:var(--accent);color:white}
  :where(progress,meter){accent-color:var(--accent)}
  :where(.panel,.surface) > :where(.lead,legend){color:var(--accent)}
  :where(main) > button:where(#go:not([class],:has(*))){${action}border-color:var(--accent);color:var(--accent);background-color:white}
  @media (hover:hover){:where(main) > button:where(#go:not([class],:has(*))):enabled:hover{background-color:var(--accent);color:white}}
  ${studio}
  ${details[id] || ''}`
}
