import { esc, still, pick } from './kit.mjs'
import { flows } from './flows.mjs'

// Each record contains a sample subject followed by alternative states.
// Text separated by a slash is localized at build time.
export function decision(r, records) {
  if (r.type === 'A') return flows(r)
  const { g, n, name, t, group, type } = r
  const local = (text) => (text.includes('/') ? text.split('/')[t(0, 1)] : text)
  const [subject, ...choices] = pick(records[g], n).split('~').map(local)
  if (choices.some((v) => !v) || choices.length < 2) throw Error(r.key)
  const heading = '<div class="legend">' + esc(name) + '</div>'
  const lead =
    '<header><div class="note">' +
    esc(t(...group)) +
    '</div><strong class="lead">' +
    esc(subject) +
    '</strong></header>'
  const css = `.surface{display:grid;gap:1.1rem}.surface header{display:grid;gap:.32rem;padding-inline-start:.85rem;border-inline-start:3px solid var(--contour-blue)}
  .surface .note{color:var(--accent);font-weight:650}
  .surface .lead{letter-spacing:-.04em;font-size:clamp(1.15rem,4vw,1.45rem)}
  .surface aside span{font-variant-numeric:tabular-nums;color:var(--accent);background:var(--second);padding:.18rem .55rem;border-radius:1rem;font-size:.9rem;font-weight:750}.surface aside{border-block-start:1px solid var(--line);padding-top:.6rem;display:flex;justify-content:space-between;gap:.5rem;align-items:center}`
  if (type === 'S')
    return still(
      r,
      heading +
        '<section class="surface">' +
        lead +
        choices
          .map((v, i) => '<aside><span>0' + (i + 1) + '</span><strong>' + esc(v) + '</strong></aside>')
          .join('') +
        '</section>',
      css,
    )
  const labels = choices.map((v) => v.split('=')[0])
  const results = choices
    .map((v) => v.slice(v.indexOf('=') + 1))
    .map((v) => (v === '✓' ? t('✓ Ya', '✓ Yes') : v === '×' ? t('× Tidak', '× No') : v))
  const measurements = results.map((value) =>
    /^(Rp)?([\d.]+)(%|×| km| m| h| min| pts| GB| d)?$/.exec(value),
  )
  const common = measurements.every(
    (m) => m && m[1] === measurements[0][1] && m[3] === measurements[0][3],
  )
  const values = common ? measurements.map((m) => Number(m[1] ? m[2].replaceAll('.', '') : m[2])) : []
  const maximum = Math.max(...values)
  const sizes =
    Number.isFinite(maximum) && maximum > 0 && Math.min(...values) < maximum
      ? values.map((x) => Math.round((100 * x) / maximum))
      : []
  const buttons = labels
    .map(
      (text, i) => '<button type="button" aria-pressed="' + (i === 0) + '">' + esc(text) + '</button>',
    )
    .join('')
  const choicesUI =
    '<div class="choices" role="group" aria-label="' + esc(subject) + '">' + buttons + '</div>'
  const feedback =
    '<output aria-live="polite"><span>' +
    esc(labels[0]) +
    '</span><b>' +
    esc(results[0]) +
    '</b></output>'
  const meter = sizes.length ? '<div class="compare" aria-hidden="true"><i></i></div>' : ''
  const sample =
    heading + '<section class="surface">' + lead + choicesUI + feedback + meter + '</section>'
  const skin = `.choices{display:flex;gap:.45rem;flex-wrap:wrap}
  .choices button{flex:1 1 auto;font-size:.9rem;padding:.48rem .8rem;border-radius:999px;background:white;border-color:var(--field-line);color:var(--accent);transition-property:box-shadow}
  .choices button:hover{background:var(--second);border-color:var(--accent)}
  @media(prefers-reduced-motion:no-preference){
   .choices button{transition:scale .16s var(--ease-out),border-color .16s var(--ease-out)}
   .choices button:active{scale:.97}
  }
  .choices button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:white;font-weight:700;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.27em}
  .surface output{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.38rem 1rem;background:var(--canvas) var(--texture) center/100% 100% no-repeat;box-shadow:inset 0 0 0 1px var(--line);border-radius:var(--field);padding:.82rem 1rem}
  output span{font-size:.92rem;font-weight:600}
  output b{font-size:1.125rem;font-weight:750;letter-spacing:-.025em;font-variant-numeric:tabular-nums}
  .surface output [data-kind="yes"]{color:var(--success)}
  .surface output [data-kind="no"]{color:var(--red)}
  ${sizes.length ? '.compare{height:.55rem;border-radius:1rem;background:var(--canvas);overflow:hidden;margin-top:-.6rem}.compare i{display:block;height:100%;background:var(--accent);border-radius:inherit}@media(prefers-reduced-motion:no-preference){.compare i{transition:width .22s ease-out}}' : ''}
  @media(max-width:30rem){.surface{gap:.7rem}.choices button{padding:.4rem .65rem}}
  `
  const script = `const results=${JSON.stringify(results)}
const buttons=document.querySelectorAll('button')
const label=document.querySelector('output span')
const result=document.querySelector('output b')
${sizes.length ? 'const widths=' + JSON.stringify(sizes) : ''}
function choose(i){
  buttons.forEach((button,index)=>button.setAttribute("aria-pressed",String(i===index)))
  label.textContent=buttons[i].textContent
  result.textContent=results[i]
  result.dataset.kind=results[i].startsWith('✓')?'yes':results[i].startsWith('×')?'no':''
  ${sizes.length ? 'document.querySelector(".compare i").style.width=widths[i]+"%"' : ''}
}
buttons.forEach((button,i)=>button.addEventListener('click',()=>choose(i)))
choose(0)`
  return {
    ...still(r, sample, css + skin),
    mode: 'interactive',
    trigger: 'press',
    js: script,
    simulation: true,
    task: t(
      'Pilih “' + labels[1] + '” lalu bandingkan hasilnya dengan “' + labels[0] + '”.',
      'Choose “' + labels[1] + '” and compare it with “' + labels[0] + '”.',
    ),
  }
}
