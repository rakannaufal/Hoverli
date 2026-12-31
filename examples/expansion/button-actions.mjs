import { esc, repeat, still } from './kit.mjs'

const frame = `
.surface{display:grid;justify-items:center;justify-self:center;width:min(100%,350px);align-content:center;gap:1rem;min-height:182px}
.surface>*{min-width:0;max-width:100%}
output{display:block;text-align:center;font-size:1.32rem;line-height:1.3;letter-spacing:-.03em}
.keys,.queue,.levels{display:flex;align-items:center;justify-content:center;gap:.5rem}
kbd,.queue i,.queue span{display:grid;place-items:center;padding:.5rem .8rem;border-radius:10px;border:1px solid var(--line);font:inherit;font-weight:650;background:var(--canvas)}
.queue i,.queue span{width:50px;height:50px}
.queue i:first-child,.queue .playing{background:var(--accent);color:white;border-color:var(--accent)}
.queue i+span{border-style:dashed}
.levels{height:58px;gap:6px}
.levels i{width:7px;background:var(--accent);height:9px;border-radius:8px}
.active .levels i{height:var(--level)}
.track{position:relative;width:90%;height:10px;border-radius:6px;background:var(--line)}
.track:before,.track i,.track b{position:absolute;left:0;top:0;content:"";height:100%;border-radius:inherit}
.track:before{width:var(--elapsed,15%);background:var(--accent)}
.track i{width:3px;background:var(--stage);top:-5px;height:20px}
.track b{width:16%;background:var(--paper);border:2px dashed var(--accent);height:18px;top:-4px}
button[aria-pressed=true]{color:white;background:var(--accent)}
button[data-hold]{touch-action:none;user-select:none;-webkit-touch-callout:none}
@media(prefers-reduced-motion:no-preference){.track:before,.levels i{transition:width .22s var(--ease-out),height .15s var(--ease-out)}}
@media(max-height:380px){.subject{margin-block:.5rem;gap:.6rem}.surface{min-height:145px;gap:.65rem}}
`

function demo(r, head, content, initial, caption, code, task, props = '') {
  const result = '<output aria-live="polite">' + esc(initial) + '</output>'
  const html =
    head +
    '<section class="surface">' +
    content +
    result +
    '</section><button type="button" id="go" ' +
    props +
    '>' +
    esc(caption) +
    '</button>'
  const js = `const main=document.querySelector("main")
    const button=document.querySelector("#go")
    const result=document.querySelector("output")
    ${code}`
  return { ...still(r, html, frame), mode: 'interactive', trigger: 'press', simulation: true, task, js }
}

function hold(r, head) {
  const { id, t } = r
  const counting = id === 'p368a'
  const voice = id === 'p370a'
  const ready = voice ? t('Mikrofon nonaktif', 'Microphone off') : '1×'
  const active = voice ? t('Mikrofon aktif', 'Microphone on') : '2×'
  const content = counting
    ? '<span class="note">' + t('Jumlah salinan', 'Copies') + '</span>'
    : '<div aria-hidden="true" class="levels">' +
      repeat(11, (i) => '<i style="--level:' + (16 + ((i * 67) % 41)) + 'px"></i>') +
      '</div>'
  const js = `
   let held=false, pointer=null
   ${
     counting
       ? `let count=1, timer
   function add(){result.textContent="× "+(++count)}`
       : ''
   }
   function press(){
     if(held)return
     held=true
     main.classList.add("active")
     button.setAttribute("aria-pressed","true")
     ${counting ? 'add();timer=setInterval(add,200)' : 'result.textContent=' + JSON.stringify(active)}
   }
   function release(){
     if(!held)return
     held=false
     pointer=null
     main.classList.remove("active")
     button.setAttribute("aria-pressed","false")
     ${counting ? 'clearInterval(timer)' : 'result.textContent=' + JSON.stringify(ready)}
   }
   button.addEventListener("pointerdown",event=>{
     if(!event.isPrimary||event.button!==0||held)return
     pointer=event.pointerId
     button.setPointerCapture(pointer)
     press()
   })
   for(const event of ["pointerup","pointercancel","lostpointercapture"]){
     button.addEventListener(event,e=>{if(e.pointerId===pointer)release()})
   }
   button.addEventListener("keydown",event=>{
     if(event.key!==" "&&event.key!=="Enter")return
     event.preventDefault()
     if(!event.repeat)press()
   })
   button.addEventListener("keyup",event=>{
     if(event.key===" "||event.key==="Enter"){event.preventDefault();release()}
   })
   button.addEventListener("click",event=>{
     if(event.detail===0){${counting ? 'add()' : 'if(held)release();else press()'}}
   })
   button.addEventListener("blur",release)
   for(const event of ["blur","pagehide"])window.addEventListener(event,release)
   document.addEventListener("visibilitychange",()=>{if(document.hidden)release()})`
  return demo(
    r,
    head,
    content,
    counting ? '× 1' : ready,
    counting
      ? t('Tambah', 'Add')
      : voice
        ? t('Tahan untuk bicara', 'Hold to talk')
        : t('Tahan untuk 2×', 'Hold for 2×'),
    js,
    counting
      ? t(
          'Tekan sekali untuk menambah satu salinan atau tahan untuk mengulang.',
          'Press once to add one copy, or hold to keep adding.',
        )
      : voice
        ? t(
            'Tahan tombol atau bilah spasi, lalu lepaskan. Tidak ada akses ke mikrofon.',
            'Hold the button or Space, then release. No microphone access is requested.',
          )
        : t(
            'Tahan tombol atau spasi untuk mempercepat. Lepaskan untuk kembali ke 1×.',
            'Hold the button or Space to speed up. Release to return to 1×.',
          ),
    'aria-pressed="false" data-hold',
  )
}

function action(r, head) {
  const { t, n } = r
  if (n === 1 || n === 3) return hold(r, head)
  if (n === 2) {
    const open = t('Panel terbuka', 'Panel open'),
      closed = t('Panel tertutup', 'Panel closed')
    return demo(
      r,
      head,
      '<div id="target" hidden><div class="keys"><kbd>CSS</kbd><kbd>SVG</kbd></div></div>',
      closed,
      t('Panel alat', 'Tool panel'),
      `const target=document.querySelector("#target")
       function toggle(){
         target.hidden=!target.hidden
         button.setAttribute("aria-expanded",String(!target.hidden))
         result.textContent=target.hidden?${JSON.stringify(closed)}:${JSON.stringify(open)}
       }
       if("commandForElement" in button)
         target.addEventListener("command",e=>{if(e.command==="--toggle-panel")toggle()})
       else button.addEventListener("click",toggle)`,
      t(
        'Buka lalu tutup panel yang dituju oleh atribut commandfor.',
        'Open and close the panel addressed by commandfor.',
      ),
      'commandfor="target" command="--toggle-panel" aria-controls="target" aria-expanded="false"',
    )
  }
  if (n === 4) {
    const state = t(['Terkirim', 'Dibatalkan', 'Waktu habis'], ['Sent', 'Undone', 'Time expired'])
    return demo(
      r,
      head,
      '<div class="track" aria-hidden="true"></div>',
      state[0],
      t('Urungkan', 'Undo'),
      `const bar=document.querySelector(".track")
       const labels=${JSON.stringify(state)}
       const undo=button.textContent
       let deadline,interval,pending
       function finish(status){
         clearInterval(interval);pending=false
         result.textContent=labels[status]
         bar.style.setProperty("--elapsed","0%")
         button.textContent=${JSON.stringify(t('Kirim ulang', 'Send again'))}
       }
       function tick(){
         const left=deadline-performance.now()
         if(left<=0){finish(2);return}
         bar.style.setProperty("--elapsed",left/100+"%")
       }
       function start(){
         pending=true;result.textContent=labels[0];button.textContent=undo
         deadline=performance.now()+10000
         tick();interval=setInterval(tick,200)
       }
       button.addEventListener("click",()=>{if(!pending)start();else finish(performance.now()<deadline?1:2)})
       window.addEventListener("pagehide",()=>clearInterval(interval))
       start()`,
      t(
        'Urungkan dalam sepuluh detik. Kirim ulang untuk mencoba lagi.',
        'Undo within ten seconds. Send again to restart the countdown.',
      ),
    )
  }
  const save = n === 5
  const ready = save ? t('Ada perubahan', 'Unsaved changes') : t('Konfirmasi pilihan', 'Confirm choice')
  const done = save ? t('Tersimpan', 'Saved') : t('Pilihan dikonfirmasi', 'Confirmed')
  const shortcut = save ? '<kbd>Ctrl / ⌘</kbd> + <kbd>S</kbd>' : '<kbd>Enter</kbd>'
  return demo(
    r,
    head,
    '<div class="keys">' + shortcut + '</div>',
    ready,
    save ? t('Simpan', 'Save') : t('Konfirmasi', 'Confirm'),
    `const initial=button.textContent
     let applied=false
     button.addEventListener("click",()=>{
       applied=!applied
       result.textContent=applied?${JSON.stringify(done)}:${JSON.stringify(ready)}
       button.textContent=applied?${JSON.stringify(t('Ulangi', 'Reset'))}:initial
     })
     document.addEventListener("keydown",event=>{
       if(${save ? '(event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="s"' : 'event.key==="Enter"'}) {
         event.preventDefault()
         if(!event.repeat)button.click()
       }
     })`,
    save
      ? t(
          'Saat fokus di dalam demo, gunakan Ctrl+S atau ⌘S untuk menyimpan perubahan contoh.',
          'With focus in the demo, press Ctrl+S or ⌘S to save the sample.',
        )
      : t('Gunakan Enter untuk menjalankan aksi utama.', 'Press Enter to run the primary action.'),
    save ? 'aria-keyshortcuts="Control+s Meta+s"' : 'aria-keyshortcuts="Enter"',
  )
}

export function buttonAction(r, head) {
  const { g, n, t } = r
  if (g === 7) return action(r, head)
  if (n === 2) return hold(r, head)
  if (n === 7)
    return demo(
      r,
      head,
      '<div class="queue" aria-hidden="true"><span>1</span><span>2</span><span>3</span><span>4</span></div>',
      t('Siap', 'Ready'),
      t('Ketuk tempo', 'Tap tempo'),
      `const beats=[...main.querySelectorAll(".queue span")]
     const taps=[]
     button.addEventListener("click",()=>{
       const now=performance.now()
       const delta=now-taps.at(-1)
       if(delta>2500)taps.length=0
       if(delta<100)return
       taps.push(now)
       if(taps.length>5)taps.shift()
       const active=Number(button.dataset.beat||0)%4
       beats.forEach((el,i)=>el.classList.toggle("playing",i===active))
       button.dataset.beat=String(active+1)
       result.textContent=taps.length<2?${JSON.stringify(t('Ketuk lagi', 'Tap again'))}:Math.round(60000*(taps.length-1)/(now-taps[0]))+" BPM"
     })`,
      t(
        'Ketuk setidaknya dua kali. Tempo dihitung dari empat jeda terakhir.',
        'Tap at least twice. The tempo uses the four latest intervals.',
      ),
    )
  if (n === 1) {
    const labels = t(
      ['Tanpa pengulangan', 'Ulangi semua', 'Ulangi satu'],
      ['Repeat off', 'Repeat all', 'Repeat one'],
    )
    return demo(
      r,
      head,
      '<div class="queue" aria-hidden="true"><span class="playing">A</span><span>B</span><span>C</span></div>',
      labels[0],
      t('Ganti mode', 'Cycle mode'),
      `const modes=${JSON.stringify(labels)}
      let index=0
      button.addEventListener("click",()=>{
        index=(index+1)%modes.length
        result.textContent=modes[index]
        main.querySelectorAll(".queue span").forEach((el,i)=>{
          el.textContent=index===2?"A":String.fromCharCode(65+i)
          el.classList.toggle("playing",index===1||i===0)
        })
      })`,
      t(
        'Beralih antara tanpa pengulangan, semua lagu, dan satu lagu.',
        'Cycle between repeat off, all tracks and one track.',
      ),
    )
  }
  if (n === 3 || n === 5) {
    const jump = n === 3
    return demo(
      r,
      head,
      '<div class="track" aria-hidden="true">' +
        (jump ? '<i style="left:71%"></i>' : '<b style="left:44%"></b>') +
        '</div>',
      jump ? '00:18' : '00:20',
      jump ? t('Ke penanda', 'Jump to marker') : t('Lewati jeda', 'Skip silence'),
      `const bar=main.querySelector(".track")
       const initial=button.textContent
       const start=result.textContent
       bar.style.setProperty("--elapsed","${jump ? 15 : 44}%")
       button.addEventListener("click",()=>{
         const changed=main.classList.toggle("active")
         bar.style.setProperty("--elapsed",changed?"${jump ? 71 : 60}%":"${jump ? 15 : 44}%")
         result.textContent=changed?"${jump ? '01:25' : '00:27'}":start
         button.textContent=changed?${JSON.stringify(t('Kembali', 'Back'))}:initial
       })`,
      jump
        ? t('Lompat ke penanda pada detik ke-85.', 'Jump to the marker at 85 seconds.')
        : t(
            'Lewati tujuh detik tanpa suara di tengah rekaman.',
            'Skip a seven-second silence in the recording.',
          ),
    )
  }
  const list = n === 4 ? ['AB', 'ACB'] : n === 6 ? ['ABC', 'A'] : ['ABC', 'BCA']
  const labels =
    n === 4
      ? t(['A, lalu B', 'C setelah A'], ['A, then B', 'C after A'])
      : n === 6
        ? t(['Putar semua', 'Berhenti setelah A'], ['Play all', 'Stop after A'])
        : t(['Urutan awal', 'Urutan acak'], ['Original order', 'Shuffled'])
  return demo(
    r,
    head,
    '<div class="queue" aria-hidden="true"></div>',
    labels[0],
    n === 4
      ? t('Sisipkan C', 'Insert C')
      : n === 6
        ? t('Berhenti setelah A', 'Stop after A')
        : t('Acak', 'Shuffle'),
    `const queue=main.querySelector(".queue")
     const lists=${JSON.stringify(list)}
     const captions=${JSON.stringify(labels)}
     const initial=button.textContent
     let active=false
     function paint(){
       const tracks=lists[Number(active)]
       queue.replaceChildren(...Array.from(tracks,name=>{
         const item=document.createElement("i")
         item.textContent=name
         return item
       }))
       result.textContent=captions[Number(active)]+": "+tracks.split("").join(" · ")
       button.textContent=active?${JSON.stringify(t('Kembali', 'Restore'))}:initial
     }
     button.addEventListener("click",()=>{
       active=!active
       ${n === 0 ? 'if(active){const alternatives=["BCA","CAB","ACB","BAC","CBA"];lists[1]=alternatives[Math.floor(Math.random()*alternatives.length)]}' : ''}
       paint()
     })
     paint()`,
    t(
      'Ubah urutan putar lalu pulihkan antrean awal.',
      'Change the play queue, then restore its original order.',
    ),
  )
}
