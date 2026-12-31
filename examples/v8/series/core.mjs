import { lesson, range } from '../lesson.mjs'

// Each row couples a subject algorithm with a different operation on that subject.
// Counts exclude the original pilots. Keep published IDs and prototype IDs untouched.
export const families = {
  R1: 'Gulir dan kedalaman|Scroll and depth',
  R2: 'Tipografi bergerak|Kinetic typography',
  R3: 'Indikator pemuatan|Loading indicators',
  R4: 'Menu dan navigasi|Menus and navigation',
  R5: 'Latar bergerak|Animated backgrounds',
  R6: 'Pembuka halaman|Page intros',
  R7: 'Penyingkapan gambar|Image reveals',
  R8: 'Distorsi sinyal|Signal distortion',
  R9: 'Pembuka saat memuat|Loading screens',
  X1: 'Tombol dan kontrol|Buttons and controls',
  X2: 'Tata letak dan panel|Layouts and panels',
  X3: 'Grafik dan peta|Charts and maps',
  X4: 'Media dan gestur|Media and gestures',
  X5: 'Aksesibilitas|Accessibility',
}
export const local = (t, s) => t(...s.split('|'))
export const both = (fn) => [0, 1].map((i) => fn((s) => s.split('|')[i], i)).join('|')
export function series({
  key,
  meta,
  groups,
  actions,
  subjects,
  instruction,
  risk,
  alternative,
  render,
}) {
  let code = 40
  return groups.flatMap(([count, name, where, forms = subjects], g) => {
    const section = key + '.0' + (g + 1)
    if (!families[key] || count > forms.length * actions.length) throw Error('Missing cases ' + section)
    return Array.from({ length: count }, (_, i) => {
      const a = i % actions.length,
        b = Math.floor(i / actions.length)
      const f = forms[b],
        act = actions[a]
      const label = Array.isArray(f) ? f[0] : f
      const [task, reason] = act
      const title = both((l) => l(label) + ' · ' + l(task))
      const cue = typeof instruction === 'function' ? instruction(g, a, b) : instruction
      const lessonData = lesson(
        ++code,
        name,
        typeof meta === 'function' ? meta(g, a, b) : meta,
        [
          title,
          both((l) => l(cue) + ' ' + l(reason)),
          where,
          both((l) => l(label) + ' · ' + l(reason)),
          typeof risk === 'function' ? risk(g, a, b) : risk,
          typeof alternative === 'function' ? alternative(g, a, b) : alternative,
        ],
        (t) =>
          render({
            t,
            l: (s) => local(t, s),
            a,
            b,
            g,
            f,
            act,
            name,
            label: local(t, label),
            task: local(t, task),
          }),
      )
      const { pilot: _pilot, ...data } = lessonData
      return { ...data, section, series: key, operation: a, subject: b }
    })
  })
}

// Animation studies play once. The same paint function accepts exact positions
// for keyboard exploration, reversals, stills and reduced motion.
export function timeline(t, part) {
  return {
    ...part,
    controls: range(t('Posisi animasi', 'Animation position'), 42),
    still: 0.42,
    duration: 3200,
    js:
      part.js +
      `
const scrub=one('#level')
function paint(p){scrub.value=Math.round(100*p);draw(p)}
scrub.oninput=()=>{stop();paint(scrub.valueAsNumber/100)}
`,
  }
}
export const art = `
const canvas=one('canvas'),ctx=canvas.getContext('2d')
const token=name=>getComputedStyle(scene).getPropertyValue('--'+name).trim()
const primary=token('accent'),secondary=token('contour-blue'),paper=token('canvas')
const {sin,cos,abs,sqrt,hypot,atan2,PI,exp,floor,min,max,pow}=Math,TAU=2*PI
const hash=i=>{const v=sin(113.71*i+4.3)*9417.5;return v-floor(v)}
function line(x,y,u,v){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()}
function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,max(.01,r),0,TAU);ctx.fill()}
`
export const canvas = (label, js, extra = {}) => ({
  engine: 'canvas',
  body: `<canvas width="720" height="400" role="img" aria-label="${label}"></canvas>`,
  js: art + js,
  ...extra,
})
export const objectStyle = `.scene{min-height:clamp(13rem,52vw,18rem)}.scene button{font-size:.9rem;padding:.55rem .8rem}button[aria-pressed=true]{text-decoration:underline;text-underline-offset:.22em}.tools{width:100%}.tools button{padding:.45rem .85rem}output{font-size:.875rem;text-align:center;min-height:1.45rem;overflow-wrap:anywhere}.scene img{object-fit:cover}.scene [hidden]{display:none}`
