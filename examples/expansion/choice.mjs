import { esc, still } from './kit.mjs'

// Author states as markup at build time. No input values are inserted as HTML.
export const choiceBase = `
.surface{display:grid;gap:.9rem;min-width:0;outline:1px solid var(--line);outline-offset:-1px}
.surface .choice{letter-spacing:-.012em;color:var(--accent-hover)}
.choice :is(select,input):hover{border-color:var(--accent)}
@media(prefers-reduced-motion:no-preference){.choices button:enabled:active{scale:.97}.choices button:enabled{transition:scale .16s var(--ease-out),box-shadow .18s var(--ease-out)}}
.surface>*{min-width:0}
.choice{display:grid;gap:.4rem;font-size:.92rem;font-weight:650}
.choice select,.choice input{display:block;width:100%;padding:.48rem .75rem;border:1px solid var(--field-line);border-radius:var(--field);background:var(--paper);font-size:1rem}
.choice select{padding-right:1.5rem;text-overflow:ellipsis}
.choices{display:flex;flex-wrap:wrap;gap:.375rem}
.choices button{flex:1 1 3.4rem;min-width:44px;min-height:44px;font-size:.94rem;padding:.48rem .7rem;border-radius:999px;transition-property:box-shadow}
.choices button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:white;font-weight:750;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.24em}
.sample{display:grid;align-content:center;gap:.6rem;min-height:6.4rem;border-radius:var(--field);background:var(--canvas) var(--texture) center / 100% 100% no-repeat;box-shadow:inset 0 0 0 1px var(--line);padding:.8rem;overflow-wrap:anywhere}
.sample>*{min-width:0}
.sample output{font-size:.94rem;line-height:1.4;letter-spacing:-.015em;font-variant-numeric:tabular-nums}
.sample b, .sample strong{font-weight:750}
.sample .scale{display:flex;flex-wrap:wrap;align-items:stretch;gap:.3rem}
.scale span{flex:1 1 2rem;display:grid;place-items:center;min-height:2.1rem;border-radius:.7rem;padding:.3rem;background:var(--paper);font-size:.88rem;font-weight:650;overflow-wrap:anywhere}
.scale .mark{background:var(--accent);color:var(--paper);font-weight:800}
.pieces{display:flex;gap:.25rem;align-items:end;height:3.7rem}
.pieces i{min-width:0;flex:1;border-radius:.6rem .6rem .25rem .25rem;background:var(--contour-sky)}
.pieces .mark{background:var(--accent)}
@media(max-width:28rem){.subject,.surface{gap:.65rem}.surface{padding:.9rem}.sample{min-height:5rem;padding:.625rem}.choices button{padding:.4rem;font-size:.89rem}}
`
export function scale(items, active) {
  return (
    '<div class="scale" aria-hidden="true">' +
    items
      .map(
        (text, i) =>
          '<span' +
          ((Array.isArray(active) ? active.includes(i) : i === active) ? ' class="mark"' : '') +
          '>' +
          esc(text) +
          '</span>',
      )
      .join('') +
    '</div>'
  )
}
export function bars(data, isActive) {
  return (
    '<div class="pieces" aria-hidden="true">' +
    data
      .map((v, i) => '<i style="height:' + v + '%"' + (isActive(i) ? ' class="mark"' : '') + '></i>')
      .join('') +
    '</div>'
  )
}
export function sample(body, status) {
  return '<div class="sample">' + body + '<output>' + esc(status) + '</output></div>'
}
export function choice(
  r,
  label,
  items,
  view,
  {
    css = '',
    buttons = false,
    simulation = false,
    assets = [],
    task,
    setup = '',
    change = '',
    why,
  } = {},
) {
  const { t } = r
  const group = buttons
    ? '<div role="group" aria-label="' +
      esc(label) +
      '" class="choices">' +
      items
        .map((v, i) => '<button type="button" aria-pressed="' + !i + '">' + esc(v) + '</button>')
        .join('') +
      '</div>'
    : '<label class="choice">' +
      esc(label) +
      '<select>' +
      items.map((v) => '<option>' + esc(v) + '</option>').join('') +
      '</select></label>'
  const content = items
    .map((v, i) => '<div data-view="' + i + '"' + (i ? ' hidden' : '') + '>' + view(v, i) + '</div>')
    .join('')
  const html =
    '<div class="legend">' +
    esc(r.name) +
    '</div><section class="surface"><div class="views" aria-live="polite" aria-atomic="true">' +
    content +
    '</div>' +
    group +
    '</section>'
  const script = `const views=Array.from(document.querySelectorAll('[data-view]'))
${buttons ? "const buttons=Array.from(document.querySelectorAll('button'))" : "const field=document.querySelector('select')"}
${setup}
function show(index){
  views.forEach((el,i)=>{el.hidden=i!==index})
  ${buttons ? "buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))" : ''}
  ${change}
}
${buttons ? "buttons.forEach((button,i)=>button.addEventListener('click',()=>show(i)))" : "field.addEventListener('change',()=>show(field.selectedIndex))"}
show(0)`
  return {
    ...still(r, html, choiceBase + css, assets),
    js: script,
    trigger: buttons ? 'press' : 'input',
    mode: 'interactive',
    simulation,
    ...(why ? { why } : {}),
    task:
      task ||
      t(
        'Pilih “' + items[1] + '” lalu bandingkan dengan “' + items[0] + '”.',
        'Choose “' + items[1] + '” and compare it with “' + items[0] + '”.',
      ),
  }
}
