export const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const repeat = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('')
export const pick = (list, n) => {
  const entry = list.split('|')[n]
  if (!entry) throw Error('No entry ' + n + ' in ' + list)
  return entry
}
export const drawing = (body, w = 480, h = 256) =>
  `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`
export const base = `
main{overflow-wrap:anywhere}
.subject{display:grid;gap:1rem;min-width:0}
.subject>*{min-width:0}
.surface{border-radius:var(--radius);background:white;border:1px solid var(--line);padding:clamp(.85rem,4vw,1.4rem)}
.lead{font-size:clamp(1.08rem,4vw,1.35rem);line-height:1.3;letter-spacing:-.027em;font-weight:750}
.legend{display:flex;align-items:center;justify-content:space-between;gap:.6rem;flex-wrap:wrap;font-size:.875rem;font-weight:650;color:var(--muted)}
output{font-variant-numeric:tabular-nums;color:var(--accent-hover);font-weight:700}
.track{display:block;width:100%;margin:0}
.art{border-radius:var(--radius);overflow:hidden;isolation:isolate}
.art>svg,.art>canvas,.art>img{display:block;width:100%;height:auto}
.note{font-size:.875rem;line-height:1.5;color:var(--muted);margin:0}
#go{justify-self:center}
@media(max-width:340px){main{width:calc(100% - 1.5rem)}}
`
export function still(r, html, css = '', assets = []) {
  return {
    html: '<main class="subject">' + html + '</main>',
    css: base + css,
    assets,
    mode: 'static',
    trigger: 'view',
    task: r.t(
      'Perhatikan susunan dan detail pada contoh.',
      'Inspect the composition and details in the example.',
    ),
  }
}
export function toggle(r, html, css, action, reset, run = '', assets = []) {
  const { t } = r
  return {
    ...still(
      r,
      html + `<button type="button" id="go" aria-pressed="false">${esc(action)}</button>`,
      css,
      assets,
    ),
    mode: 'interactive',
    trigger: 'press',
    task: t(
      'Tekan “' + action + '” lalu bandingkan hasilnya.',
      'Choose “' + action + '” and compare the result.',
    ),
    js: `const main=document.querySelector('main')
 const button=document.querySelector('#go')
 button.addEventListener('click',()=>{
 const active=main.classList.toggle('active')
 button.setAttribute('aria-pressed',String(active))
 button.textContent=active?${JSON.stringify(reset)}:${JSON.stringify(action)}
 ${run}
 })`,
  }
}
export function slider(
  r,
  html,
  css,
  script,
  label,
  initial = 35,
  assets = [],
  max = 100,
  afterRange = '',
) {
  const { t } = r
  return {
    ...still(
      r,
      html +
        `<div><div class="legend"><label for="control">${esc(label)}</label><output id="value" for="control">${initial}${max === 100 ? '%' : ''}</output></div><input class="track" id="control" type="range" min="0" max="${max}" value="${initial}"></div>` +
        afterRange,
      css,
      assets,
    ),
    mode: 'interactive',
    trigger: 'input',
    task: t(
      'Geser “' + label + '” atau gunakan tombol panah.',
      'Adjust “' + label + '” with the slider or arrow keys.',
    ),
    js: `const control=document.querySelector('#control')
 const value=document.querySelector('#value')
 const main=document.querySelector('main')
 ${script}
 function change(){const v=control.valueAsNumber;${max === 100 ? "value.textContent=v+'%';" : ''}paint(v/${max})}
 control.addEventListener('input',change)
 change()`,
  }
}
export function automatic(r, html, css, script, assets = [], poster = 0.42) {
  const { t } = r
  return {
    ...still(
      r,
      html + '<button id="go" type="button">' + t('Ulangi', 'Replay') + '</button>',
      css + 'main #go[hidden]{display:none}',
      assets,
    ),
    mode: 'auto',
    trigger: 'view',
    task: t(
      'Amati urutannya, lalu pilih Ulangi untuk melihat sekali lagi.',
      'Watch the sequence. Choose Replay to see it again.',
    ),
    js: `${script}
 const motion=matchMedia('(prefers-reduced-motion:reduce)')
 let frame
 let finish
 function stop(){cancelAnimationFrame(frame);finish?.();finish=null}
 function play(){
   stop()
   return new Promise(resolve=>{
    finish=resolve
    const start=performance.now()
    function draw(time){
      const p=motion.matches?1:Math.min(1,Math.max(0,(time-start)/1920))
      paint(p)
      if(p<1)frame=requestAnimationFrame(draw)
      else stop()
    }
    draw(start)
   })
 }
 motion.addEventListener('change',()=>{if(motion.matches){stop();paint(1)}})
 addEventListener('pagehide',stop)
 paint(motion.matches?1:${poster === 0.42 ? '.42' : JSON.stringify(poster)})
 setupPlayback(play)`,
  }
}
export function canvas(
  r,
  body,
  {
    dark = true,
    label,
    init = '',
    drag = false,
    mode = r.type,
    assets = [],
    poster,
    switchLabels,
    intro = '',
    scrollLabel = '',
    afterRange = '',
    name = r.name,
    drawsText = body.includes('ctx.fillText('),
  } = {},
) {
  const { t } = r
  const region = scrollLabel ? ` tabindex="0" role="region" aria-label="${esc(scrollLabel)}"` : ''
  const html =
    intro +
    `<div class="art"${region}><canvas role="img" aria-label="${esc(name)}" width="960" height="512"></canvas></div>`
  const colors = r.colors
  // Keep the artwork transparent. CSS draws the engraved corners once,
  // behind the animation, including while the canvas is being cleared.
  const contour = colors?.key === 'hoverli'
  const ground = contour
    ? 'var(--canvas) var(--texture) center / 100% 100% no-repeat'
    : dark ? 'var(--stage)' : '#fff'
  const css = '.art{background:' + ground + ';outline:1px solid var(--line);outline-offset:-1px}'
  const type = r.chapter === 4 || r.chapter === 1
  const primary = contour
    ? type ? colors.accent : drawsText ? '#65b8fa' : '#167de8'
    : dark ? colors?.signal || '#dbe4ebbf' : colors?.accent || '#101214b3'
  const highlight = contour
    ? type ? colors.ink : '#9bcff9'
    : dark ? colors?.second || '#ffffff' : colors?.ink || '#101214'
  const track = contour ? '#c4dfef' : dark ? '#dbe4eb55' : colors?.line || '#dbe4eb'
  // Canvas pixels do not reflow when the local font arrives. Keep the latest
  // input while it loads and draw with the system fallback on a load error.
  const fontSetup = drawsText
    ? `const textFace='700 20px "Plus Jakarta Sans"'
 let canDraw=document.fonts.check(textFace)
 let pendingProgress=0
 function resumeDrawing(){canDraw=true;paint(pendingProgress)}
 if(!canDraw)document.fonts.load(textFace).then(resumeDrawing,resumeDrawing)`
    : ''
  const setup = `const canvas=document.querySelector('canvas')
 const ctx=canvas.getContext('2d')
 const tau=2*Math.PI
 const {cos,sin,abs,sqrt,pow,min,max,floor,round}=Math
 const blue='${primary}',light='${highlight}',dim='${track}'
 function dot(x,y,r,color=blue){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,max(0,r),0,tau);ctx.fill()}
 function line(x,y,a,b,w=2,color=blue){ctx.lineWidth=w;ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
 function box(x,y,w,h,color=blue){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function polygon(x,y,r,n,a,color){ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<n;i++){const v=a+i*tau/n;ctx.lineTo(x+r*cos(v),y+r*sin(v))}ctx.fill()}
 ${init}${fontSetup ? '\n ' + fontSetup : ''}
 function paint(p){${drawsText ? '\n if(!canDraw){pendingProgress=p;return}' : ''}
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,480,256)
 ctx.save();ctx.lineCap="round";ctx.lineJoin="round"
 const a=tau*p
 ${body}
 ctx.restore()
 }`
  if (mode === 'S') return { ...still(r, html, css, assets), engine: 'canvas', js: setup + ';paint(.5)' }
  if (mode === 'A') return { ...automatic(r, html, css, setup, assets, poster), engine: 'canvas' }
  if (switchLabels) {
    const [action, reset] = switchLabels
    const scene = toggle(r, html, css, action, reset, 'paint(Number(active))', assets)
    return { ...scene, engine: 'canvas', js: setup + ';paint(0)\n' + scene.js }
  }
  // Leave room for the title, value and full-size range input in short players.
  const rangeLayout =
    '@media(max-height:380px){.subject{gap:.5rem;margin-block:.375rem}.art{width:min(100%,max(224px,calc((100svh - 126px)*1.875)));justify-self:center}}'
  const scene = slider(
    r,
    html,
    css + rangeLayout,
    setup,
    label || t('Posisi', 'Position'),
    35,
    assets,
    100,
    afterRange,
  )
  if (drag) {
    scene.js += `
 canvas.addEventListener('pointermove',e=>{
 const b=canvas.getBoundingClientRect()
 control.value=String(Math.round(100*(e.clientX-b.left)/b.width))
 change()
 })`
    scene.trigger = 'hover'
    scene.task = t(
      'Gerakkan penunjuk di dalam bidang atau geser kontrol.',
      'Move over the scene or use the slider.',
    )
  }
  return { ...scene, engine: 'canvas' }
}
