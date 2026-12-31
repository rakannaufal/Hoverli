import { series, objectStyle } from './core.mjs'
import { action, range, repeat } from '../lesson.mjs'

const operations = [
  [
    'Pindah ke awal|Promote',
    'Pindahkan pilihan ke posisi pertama.|Bring the selection to the first position.',
    'items.splice(pos,1);items.unshift(key)',
  ],
  [
    'Gandakan|Duplicate',
    'Tambahkan salinan tepat setelah pilihan.|Insert a copy directly after the selection.',
    'if(items.length<8){widths[++serial]=widths[key];items.splice(pos+1,0,serial)}',
  ],
  [
    'Arsipkan|Archive',
    'Hapus pilihan dan teruskan seleksi ke tetangga.|Remove the item and pass selection to a neighbour.',
    'if(items.length>1)items.splice(pos,1)',
  ],
  [
    'Tukar tetangga|Swap adjacent',
    'Tukar posisi dengan tetangga berikutnya.|Exchange places with the next neighbour.',
    'const j=(pos+1)%items.length;items[pos]=items[j];items[j]=key',
  ],
  [
    'Balik urutan|Reverse range',
    'Balik urutan pilihan atau rentang hingga klip tunggal.|Reverse the selected block or the range ending at a single clip.',
    'items.splice(0,pos+1,...items.slice(0,pos+1).reverse())',
  ],
  [
    'Pisahkan|Split',
    'Bagi satu bidang menjadi dua bagian yang lebih pendek.|Divide one span into two shorter spans.',
    'if(items.length<8&&widths[key]>=.2){widths[key]/=2;widths[++serial]=widths[key];items.splice(pos+1,0,serial)}',
  ],
  [
    'Kunci posisi|Lock position',
    'Balik item lain sambil menjaga posisi pilihan.|Reverse other items around a fixed selection.',
    'items.splice(pos,1);items.reverse();items.splice(pos,0,key)',
  ],
]
const uiGroups = [
  [
    35,
    'Long Press',
    'Penyuntingan urutan klip|Clip sequencing',
    [
      'Cincin waktu|Time ring',
      'Bilah waktu|Time bar',
      'Hitung mundur|Countdown',
      'Isian tombol|Button fill',
      'Jejak titik|Dot trail',
    ],
  ],
  [
    34,
    'Deferred Action',
    'Perubahan daftar tertunda|Pending list edits',
    [
      'Konfirmasi terpisah|Explicit confirmation',
      'Jeda pembatalan|Grace period',
      'Pratinjau langsung|Live preview',
      'Konfirmasi dua kali|Double confirmation',
      'Konfirmasi lewat pilihan|Selection confirmation',
    ],
  ],
  [
    28,
    'Continuous Control',
    'Penyuntingan ukuran klip|Clip sizing',
    [
      'Kenop|Rotary knob',
      'Meter mendatar|Horizontal meter',
      'Tanda ukur|Tick scale',
      'Jendela ukur|Gauge window',
    ],
  ],
  [
    30,
    'Multi-select',
    'Pengelolaan klip kelompok|Batch clip operations',
    [
      'Pilih rentang|Range select',
      'Pilihan terpisah|Disjoint selection',
      'Dari awal|Select to start',
      'Sampai akhir|Select to end',
      'Pilih selang-seling|Alternate items',
    ],
  ],
  [
    31,
    'Adaptive Toolbar',
    'Bilah alat penyunting|Editing toolbars',
    [
      'Menu tambahan|Overflow menu',
      'Rel vertikal|Vertical rail',
      'Bungkus baris|Wrap actions',
      'Label ringkas|Compact labels',
      'Pindah ke bawah|Bottom actions',
    ],
  ],
]
const accessGroups = [
  [
    23,
    'Reduced Motion',
    'Antrean dengan transisi|Animated queue edits',
    [
      'Urutan berkedip lembut|Fade transition',
      'Geser bidang|Slide transition',
      'Perubahan skala|Scale transition',
      'Balik bidang|Flip transition',
    ],
  ],
  [
    26,
    'Drag Alternative',
    'Penyusunan tanpa seret|Reordering without dragging',
    [
      'Daftar tujuan|Destination list',
      'Nomor posisi|Position stepper',
      'Tukar tempat|Swap positions',
      'Sebelum tujuan|Insert before',
    ],
  ],
  [
    22,
    'Playback Control',
    'Peninjauan urutan|Sequence reviews',
    [
      'Ikuti fokus|Pause on focus',
      'Henti manual|Manual stop',
      'Satu putaran|Play once',
      'Langkah tunggal|Single step',
    ],
  ],
  [
    23,
    'Bidirectional Layout',
    'Penyunting multibahasa|Multilingual editors',
    [
      'Arah alat|Toolbar direction',
      'Arah daftar|List direction',
      'Urutan baca|Reading order',
      'Perataan label|Label alignment',
    ],
  ],
  [
    23,
    'Live Status',
    'Umpan balik penyuntingan|Edit feedback',
    [
      'Urutan akhir|Final order',
      'Jumlah item|Item count',
      'Riwayat tindakan|Action log',
      'Letak pilihan|Selection position',
    ],
  ],
]

const commonCSS =
  objectStyle +
  `.scene{padding:1rem .6rem;align-content:center;gap:1.15rem}.strip{width:96%;display:flex;flex-wrap:wrap;gap:5px;justify-content:center}.scene .strip button{position:relative;padding:.35rem;flex:var(--weight) 1 46px;min-height:62px;border-radius:10px;font-weight:800;transition:flex-grow .16s;background:var(--signal);color:var(--ink);border:2px solid transparent}.scene .strip button[aria-pressed=true]{color:var(--ink);background:var(--second);border-color:var(--ink);text-decoration:underline}.scene .strip.still button{transition:none}.strip button::after{display:block;content:attr(data-time);font-size:.7rem;font-weight:600;direction:ltr}.controls{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.5rem;width:100%}.controls button{padding:.45rem .82rem}.scene output{overflow-wrap:anywhere;padding:.2rem}.controls input{max-width:100%}#gauge{position:relative;min-width:9rem;min-height:2.75rem;display:grid;place-items:center}#gauge b{font-size:.85rem;z-index:1;padding:.18rem .45rem;border-radius:8px;background:var(--stage);color:white}.controls label{width:100%}.controls select{max-width:100%}`
function control({ g, b, t, task }, access) {
  const apply = action(task),
    undo = action(t('Urungkan', 'Undo'), 'undo')
  const gauge = '<div id="gauge"><b></b></div>'
  const run = `one('#action').onclick=commit`
  if (!access) {
    if (g === 0)
      return [
        apply + undo,
        gauge,
        `const hold=one('#action')
 let ticket,holding=false
 function show(p){one('main').style.setProperty('--fill',p*100+'%');one('#gauge b').textContent=${b === 2 ? "(1-p).toFixed(1)+' s'" : "Math.round(p*100)+'%'"}}
 function abort(){holding=false;cancelAnimationFrame(ticket);show(0)}
 function start(){if(holding)return;holding=true;hold.focus()
 const start=performance.now()
 function tick(now){if(!holding)return
 const p=clamp((now-start)/1000);if(!reduce.matches||p===1)show(p)
 if(p===1){holding=false;commit()}else ticket=requestAnimationFrame(tick)}
 ticket=requestAnimationFrame(tick)}
 hold.onpointerdown=e=>{if(!e.isPrimary||e.button)return;hold.setPointerCapture(e.pointerId);start()}
 hold.onkeydown=e=>{if(e.key==='Escape')abort();if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)start()}}
 hold.onblur=hold.onkeyup=hold.onpointercancel=hold.onlostpointercapture=hold.onpointerup=()=>{if(holding)abort()}
 addEventListener('blur',abort);document.addEventListener('visibilitychange',abort);show(0)`,
        [
          '#gauge{min-width:5rem;height:5rem;border-radius:50%;background:conic-gradient(var(--signal) var(--fill),transparent var(--fill))}',
          '#gauge{background:linear-gradient(90deg,var(--signal) var(--fill),transparent var(--fill));border:1px solid white;border-radius:10px}',
          '#gauge b{font-size:2rem}',
          'main:has(#gauge) #action{color:var(--ink);background:linear-gradient(90deg,var(--second) var(--fill),white var(--fill))}',
          '#gauge::before{content:"";position:absolute;width:100%;height:10px;bottom:-5px;background:radial-gradient(circle,var(--signal) 4px,transparent 5px) 0/14px 10px;clip-path:inset(0 calc(100% - var(--fill)) 0 0)}',
        ][b],
      ]
    if (g === 1)
      return [
        apply +
          `<button id="accept" hidden>${t('Terapkan', 'Apply')}</button><button id="reject" hidden>${t('Batal', 'Cancel')}</button>` +
          undo,
        '',
        `const accept=one('#accept'),reject=one('#reject'),start=one('#action')
 let pending=false,delay
 function finish(ok){clearTimeout(delay);pending=false;accept.hidden=reject.hidden=true;start.disabled=false;strip.inert=false;one('#undo').disabled=false
 ${b === 2 ? 'if(!ok)restore();else draw()' : 'if(ok)commit();else draw()'}
 one('#undo').disabled=!past.length;start.focus()}
 start.onclick=()=>{if(pending){finish(true);return}
 pending=true;${b === 2 ? 'commit()' : ''}
 start.disabled=${b !== 3};one('#undo').disabled=true;reject.hidden=false;accept.hidden=${b === 3 || b === 4}
 strip.inert=${b !== 4}
 output.textContent='${b === 4 ? t('Tekan pilihan lagi', 'Press the selected item again') : b === 3 ? t('Tekan lagi untuk menerapkan', 'Press again to apply') : b === 1 ? t('Otomatis dalam 4 detik', 'Auto-apply in 4 seconds') : t('Menunggu konfirmasi', 'Awaiting confirmation')}'
 ${b === 1 ? 'delay=setTimeout(()=>finish(true),4000)' : ''}
 ${b === 3 ? 'start.focus()' : b === 4 ? 'strip.querySelector("[aria-pressed=true]").focus()' : 'accept.focus()'}}
 accept.onclick=()=>finish(true);reject.onclick=()=>finish(false)
 ${b === 4 ? `strip.addEventListener('click',e=>{if(pending){e.stopImmediatePropagation();if(+e.target.dataset.key===selected)finish(true)}},true)` : ''}
 document.onkeydown=e=>{if(e.key==='Escape'&&pending)finish(false)}
 addEventListener('pagehide',()=>clearTimeout(delay))`,
        '',
      ]
    if (g === 2)
      return [
        range(t('Panjang klip', 'Clip length'), 50) + apply + undo,
        gauge,
        `const level=one('#level')
 level.oninput=()=>{widths[selected]=level.valueAsNumber/10+.1;draw()}
 ${run}`,
        [
          '#gauge{width:6rem;height:6rem;min-width:0;border:2px solid var(--signal);border-radius:50%}#gauge:after{position:absolute;content:"";background:var(--second);width:5px;height:1rem;top:2px;transform-origin:50% 44px;transform:rotate(var(--angle))}',
          '#gauge{border-bottom:6px solid var(--signal);width:var(--value)}',
          '#gauge{background:repeating-linear-gradient(90deg,var(--signal) 0 2px,transparent 2px 12px);width:90%}#gauge:after{position:absolute;left:var(--value);content:"";width:3px;height:100%;background:var(--second)}',
          '#gauge{width:90%;overflow:hidden}#gauge:before{content:"";position:absolute;left:var(--value);width:26%;height:100%;border:3px solid var(--second);transform:translateX(-50%);border-radius:9px}',
        ][b],
      ]
    if (g === 3)
      return [
        apply + undo + action(t('Pilih semua', 'Select all'), 'all'),
        '',
        `one('#all').onclick=()=>{chosen=new Set(items);draw()};${run}`,
        '',
      ]
    return [
      range(t('Lebar alat', 'Toolbar width'), 80) +
        `<div id="bar" class="tools">${apply}${undo}${action(t('Ke awal', 'First'), 'first')}</div>`,
      '',
      `one('#first').onclick=()=>{selected=items[0];draw()}
 const bar=one('#bar'),level=one('#level')
 level.oninput=()=>{bar.style.width=(55+.45*level.valueAsNumber)+'%';bar.classList.toggle('narrow',+level.value<55)
 ${b === 3 ? `one('#action').textContent=+level.value<55?'${t('Ubah', 'Edit')}':'${task}'` : ''}}
 ${b === 0 ? `const more=document.createElement('button');more.textContent='${t('Lainnya', 'More')}';bar.append(more);more.onclick=()=>{bar.classList.toggle('expanded');more.setAttribute('aria-expanded',String(bar.classList.contains('expanded')))}` : ''}
 level.oninput();${run}`,
      [
        '#bar:not(.narrow) button:last-child,#bar.narrow:not(.expanded) #first{display:none}',
        '.narrow{flex-direction:column}',
        '.narrow button{flex:1 0 100%}',
        '.narrow{gap:2px}',
        '.narrow{flex-direction:column-reverse}',
      ][b],
    ]
  }
  if (g === 0)
    return [
      apply + undo + action(t('Minim gerak', 'Reduce motion'), 'quiet'),
      '',
      `const quiet=one('#quiet')
 function sync(){strip.classList.toggle('still',silent||reduce.matches);quiet.disabled=reduce.matches;quiet.setAttribute('aria-pressed',String(reduce.matches||silent));if(silent||reduce.matches)strip.getAnimations({subtree:true}).forEach(a=>a.cancel())}
 quiet.onclick=()=>{silent=!silent;sync()};reduce.onchange=sync;sync()
 one('#action').onclick=()=>{commit();if(!silent&&!reduce.matches){strip.getAnimations({subtree:true}).forEach(a=>a.cancel());strip.animate(${['[{opacity:.24},{opacity:1}]', '[{transform:"translateX(25%)"},{transform:"none"}]', '[{transform:"scale(.6)"},{transform:"none"}]', '[{transform:"perspective(450px) rotateX(-70deg)"},{transform:"none"}]'][b]},560)}}`,
      '',
    ]
  if (g === 1)
    return [
      `<label>${t('Posisi tujuan', 'Destination position')}${b === 1 ? '<input type="number" min="1" max="4" value="1" id="target">' : '<select id="target">' + repeat(4, (i) => '<option>' + (i + 1) + '</option>') + '</select>'}</label>${action(t('Pindahkan', 'Move'), 'move')}${apply}${undo}`,
      '',
      `one('#move').onclick=()=>{const dest=one('#target');if(!dest.value||!dest.reportValidity())return
 const i=items.indexOf(selected),j=+dest.value-1;if(j>=items.length)return;save()
 ${b === 2 ? 'items[i]=items[j];items[j]=selected' : 'items.splice(i,1);items.splice(' + (b === 3 ? 'Math.max(0,j-(j>i?1:0))' : 'j') + ',0,selected)'}
 draw()};${run}`,
      '',
    ]
  if (g === 2)
    return [
      action(t('Putar', 'Play'), 'play') + apply + undo,
      '',
      `let timer
 const play=one('#play')
 function halt(){clearInterval(timer);timer=null;play.textContent='${t('Putar', 'Play')}'}
 function advance(){const pos=items.indexOf(selected);selected=items[(pos+1)%items.length];draw();${b === 2 ? 'if(selected===items.at(-1))halt()' : ''}}
 play.onclick=()=>{if(timer)return halt();if(reduce.matches||${b === 3}){advance();return}
 play.textContent='${t('Jeda', 'Pause')}';timer=setInterval(advance,900)}
 ${b === 0 ? "strip.addEventListener('focusin',halt)" : ''}
 document.addEventListener('visibilitychange',halt);reduce.onchange=halt;addEventListener('pagehide',halt)
 one('#action').onclick=()=>{halt();commit()}`,
      '',
    ]
  if (g === 3)
    return [
      action(t('Balik arah', 'Switch direction'), 'dir') + apply + undo,
      '',
      `const change=one('#dir'),region=one('${['.controls', '.strip', 'main', 'output'][b]}')
 change.onclick=()=>{region.dir=region.dir==='rtl'?'ltr':'rtl';change.setAttribute('aria-pressed',String(region.dir==='rtl'));output.textContent=(region.dir==='rtl'?'RTL':'LTR')+' · '+items.map(name).join(' / ')}
 ${run}`,
      b === 3 ? 'output{width:92%;text-align:start}' : '',
    ]
  return [apply + undo, '', run, '']
}
function build(access) {
  return series({
    key: access ? 'X5' : 'X1',
    meta: access ? 'm status list press organize' : 'f button button press organize',
    groups: access ? accessGroups : uiGroups,
    actions: operations,
    instruction: (g) =>
      !access && g === 0
        ? 'Pilih klip lalu tahan tombol satu detik.|Select a clip and hold the action for one second.'
        : !access && g === 3
          ? 'Pilih beberapa klip lalu terapkan tindakan.|Select clips and apply the action.'
          : access && g === 1
            ? 'Pilih tujuan, pindahkan klip lalu coba tindakan.|Pick a target, move the clip and try the edit.'
            : 'Pilih klip lalu coba tindakan dan urungkan.|Choose a clip, apply the action and undo.',
    risk: 'Jangan hilangkan fokus atau riwayat saat urutan berubah.|Preserve focus and history through list changes.',
    alternative:
      'Sediakan daftar bernomor dengan kontrol per item.|Use a numbered list with per-item controls.',
    render: (opts) => {
      const { g, a, b, task, act } = opts,
        [controls, body, js, style] = control(opts, access),
        multi = !access && g === 3
      return {
        light: true,
        body: `${body}<div class="strip"></div><output></output>`,
        controls: `<div class="controls">${controls}</div>`,
        css:
          commonCSS +
          (body.includes('id="gauge"') ? '.scene.light #gauge b{background:var(--paper);color:var(--accent-hover);border:1px solid var(--contour-edge);border-radius:99px;font-variant-numeric:tabular-nums}' : '') +
          style +
          `
          .scene.light .strip button{background:var(--canvas);border:1px solid var(--contour-edge);border-radius:1.15rem}
          .scene.light .strip button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:white}
          .scene.light #gauge{--signal:var(--contour-blue);--second:var(--accent);border-color:var(--line)}
        `,
        js: `const strip=one('.strip'),output=one('output'),past=[],name=k=>k<26?String.fromCharCode(65+k):'#'+(k+1)
 let items=[0,1,2,3],selected=2,serial=3,widths=[2,4,3,2],silent=false,chosen=new Set([2])
 function draw(){
 strip.replaceChildren(...items.map((key,i)=>{
 const el=document.createElement('button');el.textContent=name(key);el.dataset.key=key
 el.style.setProperty('--weight',widths[key]);el.dataset.time=Number(widths[key].toFixed(2))+'s';el.setAttribute('aria-pressed',String(${multi ? 'chosen.has(key)' : 'selected===key'}))
 el.onclick=()=>{${
   multi
     ? [
         'const start=items.indexOf(selected);chosen=new Set(items.slice(Math.min(start,i),Math.max(start,i)+1))',
         'if(chosen.has(key)&&chosen.size>1)chosen.delete(key);else chosen.add(key)',
         'chosen=new Set(items.slice(0,i+1))',
         'chosen=new Set(items.slice(i))',
         'chosen=new Set(items.filter((_,j)=>i%2===j%2))',
       ][b]
     : ''
 }
 selected=key;draw();strip.children[i].focus({preventScroll:true})};return el}))
 one('#undo').disabled=!past.length
 const order=items.map(name).join(' · ')
 output.textContent=${access && g === 4 ? ['order', 'items.length+" / 8 · "+order', 'past.length+" × "+' + JSON.stringify(task) + '+" · "+order', 'name(selected)+" · "+(items.indexOf(selected)+1)+" / "+items.length'][b] : 'order'}
 ${
   access && g === 1
     ? `const dest=one('#target'),last=+dest.value||1
 if(dest.tagName==='SELECT')dest.replaceChildren(...items.map((_,i)=>new Option(String(i+1),String(i+1))))
 else dest.max=items.length
 dest.value=Math.min(last,items.length)`
     : ''
 }
 ${
   !access && g === 2
     ? `const gauge=one('#gauge'),n=Math.max(0,Math.round(widths[selected]*10-1))
 one('#level').value=n;gauge.style.setProperty('--value',n+'%');gauge.style.setProperty('--angle',n*2.7-135+'deg')
 one('#gauge b').textContent=Number(widths[selected].toFixed(2))+' s'`
     : ''
 }
 }
 function save(){past.push([items.slice(),selected,widths.slice(),serial,[...chosen]]);if(past.length>32)past.shift()}
 function commit(){save()
 for(const key of ${multi ? '[...chosen]' : '[selected]'}){const pos=items.indexOf(key);if(pos<0)continue
 ${multi && a === 4 ? 'if(key===[...chosen][0]){const keys=items.filter(i=>chosen.has(i)).reverse();if(keys.length>1)items=items.map(i=>chosen.has(i)?keys.shift():i);else{' + act[2] + '}}' : act[2]}
 if(!items.includes(selected))selected=items[Math.min(pos,items.length-1)]}
 chosen=new Set([selected]);draw()}
 function restore(){if(!past.length)return
 const previous=past.pop();[items,selected,widths,serial]=previous;chosen=new Set(previous[4]);draw();if(!past.length)one('#action').focus()}
 one('#undo').onclick=restore;draw()
 ${js}`,
      }
    },
  })
}
export const tools = build(false)
export const accessible = build(true)
