// Each group shares a state model. Decorative alternatives stay in one downloadable example.
const shapes = {
  measure: [
    [
      'orbit',
      'Busur',
      'Arc',
      '<circle cx="60" cy="36" r="24" pathLength="1" stroke-dasharray=".21 .79"/>',
      '.orbit circle{animation:orbit .85s linear infinite;transform-origin:60px 36px}@keyframes orbit{to{transform:rotate(1turn)}}',
    ],
    // LD41
    [
      'dots',
      'Tiga titik',
      'Three dots',
      '<g><circle cx="34" cy="36" r="5"/><circle cx="60" cy="36" r="5"/><circle cx="86" cy="36" r="5"/></g>',
      '.dots circle{transform-box:fill-box;transform-origin:center;animation:breathe .65s alternate infinite}.dots circle:nth-child(2){animation-delay:.16s}.dots circle:last-child{animation-delay:.32s}@keyframes breathe{to{scale:.5}}',
    ],
    // LD44
    [
      'tiles',
      'Mosaik',
      'Mosaic',
      '<g>' +
        Array.from(
          { length: 6 },
          (_, i) =>
            '<rect x="' +
            (30 + 21 * (i % 3)) +
            '" y="' +
            (16 + 21 * Math.floor(i / 3)) +
            '" width="13" height="13" rx="2" style="animation-delay:' +
            i * 0.18 +
            's"/>',
        ).join('') +
        '</g>',
      '.tiles rect{animation:tile .45s backwards}@keyframes tile{from{translate:0 -9px;opacity:0}}',
    ],
    // LD46
    [
      'levels',
      'Gelombang',
      'Equalizer',
      '<path d="M36 27v18"/><path d="M48 19v34"/><path d="M60 13v46"/><path d="M72 21v30"/><path d="M84 26v20"/>',
      '.levels path{transform-origin:center;animation:pulse .44s alternate infinite}.levels path:nth-child(2n){animation-delay:-.24s}.levels path:nth-child(3){animation-duration:.31s}@keyframes pulse{to{scale:1 .2}}',
    ],
    // LD47
    [
      'sand',
      'Jam pasir',
      'Hourglass',
      '<g><path d="M41 12H79Q78 28 61 36Q78 44 79 60H41Q42 44 59 36Q42 28 41 12Z"/><circle cx="60" cy="27" r="2"/></g>',
      '.sand g{animation:invert 1.2s infinite;transform-origin:60px 36px}.sand circle{animation:drop 1.2s infinite}@keyframes drop{50%,100%{translate:0 25px}}@keyframes invert{55%{rotate:0deg}100%{rotate:180deg}}',
    ],
    // LD49
    [
      'scan',
      'Pindai',
      'Scan',
      '<rect x="41" y="9" width="38" height="54" rx="3"/><path d="M34 18h52"/>',
      '.scan path{animation:scan .75s ease-in-out alternate infinite}@keyframes scan{to{translate:0 36px}}',
    ],
  ],
  spin: [
    [
      'arc',
      'Busur',
      'Arc',
      '<circle cx="60" cy="36" r="25" pathLength="100" stroke-dasharray="60 40"/>',
      '.arc circle{animation:grow 1.05s linear infinite;transform-origin:center}@keyframes grow{0%{stroke-dasharray:8 92;rotate:0deg}50%{stroke-dasharray:68 32}100%{stroke-dasharray:8 92;rotate:360deg}}',
    ],
    // LD42
    [
      'satellite',
      'Satelit',
      'Satellite',
      '<ellipse cx="60" cy="36" rx="46" ry="14" opacity=".35"/><circle cx="60" cy="36" r="20" fill="#c7e4ff"/><circle class="orbiter" cx="106" cy="36" r="4" fill="currentColor"/>',
      '.orbiter{animation:ellipse 1.15s linear infinite}@keyframes ellipse{0%,100%{translate:0 0}25%{translate:-46px 14px}50%{translate:-92px 0}64%,86%{opacity:1}68%,82%{opacity:0}75%{translate:-46px -14px}}',
    ],
    // LD45
    [
      'infinity',
      'Tak terhingga',
      'Infinity',
      '<path pathLength="100" d="M60 36C0 -40 0 112 60 36S120 112 60 36" stroke-dasharray="24 76"/>',
      '.infinity path{animation:travel 1.3s linear infinite}@keyframes travel{to{stroke-dashoffset:-100}}',
    ],
    // LD48
    [
      'merge',
      'Gelembung',
      'Bubbles',
      '<defs><filter id="join" x="-80%" y="-70%" width="260%" height="240%"><feGaussianBlur stdDeviation="3"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -7"/></filter></defs><g filter="url(#join)" fill="currentColor"><circle cx="32" cy="36" r="12"/><circle cx="88" cy="36" r="10"/></g>',
      '.merge circle{animation:meet .8s ease-in-out infinite alternate}.merge circle:last-child{animation-direction:alternate-reverse}@keyframes meet{to{translate:56px 0}}.merge circle:last-child{cx:32px}',
    ],
  ],
  rail: [
    [
      'rail',
      'Kejar',
      'Chase',
      '<path d="M2 36H118" opacity=".18"/><path d="M-40 36h36"/><path d="M-24 36h16"/>',
      '.rail path:not(:first-child){animation:chase 1.35s ease-in-out infinite}.rail path:last-child{animation-delay:.24s}@keyframes chase{50%{scale:1.35 1}to{translate:165px 0}}',
    ],
    // LD43
    [
      'fold',
      'Lipat',
      'Fold',
      '<path d="M8 36h104" opacity=".25"/><rect x="20" y="26" width="40" height="20" rx="3" fill="currentColor"/>',
      '.fold rect{transform-origin:60px 36px;animation:fold .77s alternate infinite}@keyframes fold{to{transform:rotateY(180deg)}}',
    ],
    // LD50
    [
      'stitch',
      'Jahit',
      'Stitch',
      '<path d="M8 36q9-32 18 0t18 0t18 0t18 0t18 0t18 0" stroke-dasharray="4 7" opacity=".3"/><path d="M8 36q9-32 18 0t18 0t18 0t18 0t18 0t18 0" pathLength="100" stroke-dasharray="10 110"/>',
      '.stitch path:last-child{animation:sew 1.5s linear infinite}@keyframes sew{from{stroke-dashoffset:10}to{stroke-dashoffset:-110}}',
    ],
  ],
}
export function indicator(t, group) {
  const choices = shapes[group]
  const measured = group === 'measure'
  const finished = t('Simulasi selesai', 'Simulation complete')
  const start = t('Menunggu data…', 'Waiting for data…')
  const state = measured ? '8 / 8 MiB' : finished
  const svg = (content, attrs) =>
    '<svg viewBox="0 0 120 72" aria-hidden="true" ' + attrs + '>' + content + '</svg>'
  const gauge = measured
    ? svg(
        '<circle cx="60" cy="36" r="24" opacity=".15"/><circle id="value" cx="60" cy="36" r="24" transform="rotate(-90 60 36)" pathLength="8" stroke-dasharray="8 8"/>',
        'id="meter"',
      )
    : ''
  const comparison = measured
    ? '<span>' + t('Awal', 'Start') + '</span><span>' + t('Akhir', 'End') + '</span>'
    : ''
  return {
    html: `<main class="panel stack"><div class="stage complete">${choices.map(([key, , , art], i) => svg(art, 'class="' + key + '" ' + (i ? 'hidden' : ''))).join('')}${gauge}${comparison}</div><p role="status">${state}</p><label for="look">${t('Gaya indikator', 'Indicator style')}</label><select id="look">${choices.map(([key, id, en]) => '<option value="' + key + '">' + t(id, en) + '</option>').join('')}</select><button id="go">${t('Ulangi simulasi', 'Run again')}</button></main>`,
    css: `main{max-width:20rem;text-align:center}svg{width:100%;height:122px;margin:auto;fill:none;stroke:currentColor;stroke-width:5;stroke-linecap:round;color:var(--ink);overflow:hidden}select{background:var(--paper);color:var(--ink)}p{font-weight:700;font-variant-numeric:tabular-nums}.stage{min-height:122px;display:grid;align-items:center}.stage span{display:none}.stage.complete:has(#meter){grid-template-columns:1fr 1fr}.complete span{display:block;font-size:.875rem;color:var(--muted)}.complete svg{height:${measured ? '94' : '122'}px}.stage:not(.running) svg *{animation:none!important}${group === 'rail' ? '.stage:not(.running) .rail path:nth-child(2){translate:105px 0}.stage:not(.running) .rail path:nth-child(3){translate:42px 0}' : ''}${choices.map(([, , , , css]) => css).join('\n')}`,
    js: `const select=document.querySelector("select")
   const stage=document.querySelector(".stage")
   const statusLine=document.querySelector("[role=status]")
   const reduced=matchMedia("(prefers-reduced-motion: reduce)")
   let cancelWait
   const wait=ms=>new Promise(resolve=>{
     const timer=setTimeout(resolve,ms)
     cancelWait=()=>{clearTimeout(timer);resolve()}
   })
   let sequence=0
   function show(variant){
     stage.querySelectorAll("svg").forEach(el=>el.toggleAttribute("hidden",!el.classList.contains(variant)))
   }
   function finish(){
     stage.classList.remove("running")
     stage.classList.add("complete")
     stage.setAttribute("aria-busy","false")
     show(select.value)
     ${measured ? 'document.querySelector("#value").setAttribute("stroke-dasharray","8 8");document.querySelector("#meter").removeAttribute("hidden");' : ''}
     statusLine.textContent="${state}"
   }
   setupPlayback(async()=>{
     const id=++sequence
     cancelWait?.()
     stage.classList.remove("complete")
     stage.setAttribute("aria-busy","true")
     show(select.value)
     statusLine.textContent="${start}"
     if(reduced.matches){finish();return}
     stage.classList.add("running")
     await wait(${measured ? 1500 : 2250})
     if(id!==sequence)return
     stage.classList.remove("running")
     ${
       measured
         ? `show("none")
       document.querySelector("#meter").removeAttribute("hidden")
       for(const received of [1,3,5,7,8]){
          if(id!==sequence)return
          document.querySelector("#value").setAttribute("stroke-dasharray",received+" 8")
          statusLine.textContent=received+" / 8 MiB"
          await wait(175)
       }`
         : ''
     }
     if(id===sequence)finish()
   })
   select.onchange=()=>document.querySelector("#go").click()
   reduced.onchange=()=>{sequence++;cancelWait?.();finish()}`,
  }
}
