import { engines } from '../engines.mjs'

const stage = `
main{display:grid;gap:1rem;justify-items:center;width:min(calc(100% - 2rem),34rem)}
.scene{container-type:inline-size;position:relative;isolation:isolate;width:100%;min-height:clamp(14rem,51vw,19rem);border-radius:var(--radius);background:var(--stage);color:white;display:grid;place-items:center;overflow:clip;overflow-wrap:anywhere}
.scene.light{background:white;color:var(--ink);border:1px solid var(--line)}
.scene.light:has(h1[aria-label],#bars,#inline,#chunks,.strip,svg[role=img]){
 background:var(--canvas) var(--texture) center / 100% 100% no-repeat
}
.scene:not(.light){outline:1px solid var(--line);outline-offset:-1px}
.scene.light output{color:var(--accent)}
.scene>*{min-width:0;max-width:100%}
.scene button{background:white;border-color:var(--accent);color:var(--accent)}
.scene button[aria-pressed=true],.scene button[aria-selected=true],.scene button:enabled:hover{color:white;background:var(--accent)}
.scene :focus-visible{outline-color:var(--accent);outline-offset:1px;box-shadow:0 0 0 5px white}
.scene canvas{width:100%;height:auto;display:block}
.hero{font-size:clamp(1.6rem,10cqi,3.6rem);font-weight:800;line-height:1.1;letter-spacing:-.04em;text-align:center;text-wrap:balance;margin:0}
.tools{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.55rem}
.tools button{font-size:.9rem;padding-inline:1rem}
.tools button[aria-pressed=true]{color:white;background:var(--accent)}
label{display:grid;gap:.25rem;width:100%;font-size:.95rem}
input[type=range]{width:100%}
output{font-weight:700}
@media(max-width:380px){button{padding-inline:.75rem;font-size:.875rem}}
`
const runtime = `
const one=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const scene=one('.scene')
const clamp=x=>Math.max(0,Math.min(1,x))
`
export const range = (label, value = 50) =>
  `<label>${label}<input id="level" type="range" value="${value}" min="0" max="100"></label>`
export const action = (label, id = 'action') => `<button type="button" id="${id}">${label}</button>`
export const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
export const picture = (name, alt = '') => `<img src="${name}.webp" alt="${alt}">`
export const photos = ['ridge', 'valley', 'coast']
export const paths = photos.map((p) => p + '.webp')

function animation(duration, still) {
  return `
let frame,done
function stop(){
 cancelAnimationFrame(frame)
 done?.()
 done=null
}
function play(){
 stop()
 if(reduce.matches){paint(1);return Promise.resolve()}
 return new Promise(resolve=>{
 done=resolve
 const start=performance.now()
 function step(now){
 const t=clamp((now-start)/${duration})
 paint(t)
 if(t<1)frame=requestAnimationFrame(step)
 else stop()
 }
 frame=requestAnimationFrame(step)
 })
}
reduce.addEventListener('change',()=>{stop();paint(1)})
addEventListener('pagehide',stop)
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();paint(1)}})
paint(reduce.matches?1:${still})
setupPlayback(play)
`
}
// The draft term stays out of the published dictionary until editorial review.
export function lesson(code, name, meta, copy, make) {
  const [letter, topic, component, trigger, goal = 'explore'] = meta.split(' ')
  const id = letter + (600 + code) + 'a'
  const pilot = 'P' + String(code).padStart(2, '0')
  const [title, task, where, why, risk, alt] = copy.map((line) => line.split('|'))
  if (
    copy.length !== 6 ||
    copy.some((line) => line.split('|').length !== 2 || line.split('|').some((s) => !s.trim()))
  )
    throw Error('Incomplete translation ' + pilot)
  const mode = trigger === 'view' ? 'auto' : 'interactive'
  return {
    id,
    pilot,
    pattern: id.slice(0, -1).toUpperCase(),
    mode,
    topic,
    component,
    trigger,
    goal,
    draftTerm: {
      name,
      alias_id: title[0],
      description: why[0],
      description_en: why[1],
      use_case: where[0],
      use_case_en: where[1],
      category: topic,
      category_en: topic,
      group: component,
      group_en: component,
      kind: mode,
      kind_en: mode,
      technique: 'JavaScript',
      technique_en: 'JavaScript',
    },
    render(t) {
      const part = make(t)
      const {
        body,
        controls = '',
        css = '',
        js,
        engine = 'js',
        light = false,
        assets = [],
        duration = 2300,
        still = 0.48,
      } = part
      if (!engines[engine] || !js || !body) throw Error(pilot)
      return {
        title: t(...title),
        instruction: t(...task),
        where: t(...where),
        why: t(...why),
        caution: t(...risk),
        alt: t(...alt),
        stages: [t(...title), t(...task), t(...why)],
        engine,
        assets,
        html: `<main><div class="scene${light ? ' light' : ''}">${body}</div>${controls}${mode === 'auto' ? action(t('Putar ulang', 'Replay'), 'go') : ''}</main>`,
        css: stage + css,
        js: runtime + js + '\n' + (mode === 'auto' ? animation(duration, still) : ''),
      }
    },
  }
}
