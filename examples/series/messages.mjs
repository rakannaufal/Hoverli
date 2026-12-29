import { study } from './study.mjs'

export const messages = [
  // LD37
  study({
    id: 'a77a',
    component: 'list',
    topic: 'loading',
    trigger: 'scroll',
    goal: 'navigate',
    where: 'Riwayat chat|Chat history',
    title: 'Pesan lama masuk tanpa menggeser bacaan|Older Message Prepend',
    task: 'Gulir ke atas untuk memuat pesan yang lebih lama.|Scroll to the top to load earlier messages.',
    benefit:
      'Mengimbangi perubahan tinggi menjaga pesan yang sedang dibaca.|Compensating for the height change preserves the current message.',
    risk: 'Melompat ke awal riwayat memaksa pengguna mencari tempat semula.|Jumping to the beginning loses the current place.',
    alternative: 'Sediakan tombol muat pesan lama.|Offer a load earlier button.',
    result:
      'Tiga pesan lama masuk di atas. Baris yang sedang dibaca tetap berada di tempat semula.|Three older messages appear above. The current row stays in place.',
    aliases: 'chat history prepend scroll loading older messages',
    make: (t) => ({
      html: `<main><button id="go">${t('Muat pesan lama', 'Load earlier messages')}</button><p role="status">${t('Riwayat simulasi', 'Simulated history')}</p><ol start="4"></ol></main>`,
      css: `body{display:block;overflow-anchor:none}main{max-width:26rem}ol{display:flex;align-items:start;flex-direction:column;gap:1rem;padding:0;list-style:none}
 li{background:white;border:1px solid var(--line);max-width:95%;padding:.8rem 1.4rem;border-radius:2rem 2rem 2rem .55rem;font-weight:650;font-size:clamp(1.05rem,4vw,1.4rem)}
 li.reply{align-self:end;background:var(--accent);color:white;border-color:transparent;border-radius:2rem 2rem .55rem 2rem}
 p{margin-top:1rem;min-height:1.5rem}
 @media(prefers-reduced-motion:no-preference){@keyframes appear{from{opacity:0;transform:translateY(-.4rem)}}ol[start="1"] li:nth-child(-n+3){animation:appear .28s var(--ease-out)}}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const list=one("ol")
const notes=["${t('Ada waktu?', 'Free now?')}","${t('Sebentar.', 'One moment.')}","${t('Boleh.', 'Sure.')}","${t('Contoh sudah siap.', 'The sample is ready.')}","${t('Versi mana?', 'Which version?')}","B2","${t('Sudah dicek?', 'Checked yet?')}","${t('Sudah.', 'Yes.')}","${t('Kita lanjut.', 'Let’s proceed.')}","${t('Besok pagi?', 'Tomorrow morning?')}","${t('Setuju.', 'Agreed.')}"]
function row(text){
 const item=document.createElement("li")
 item.textContent=text
 if(notes.indexOf(text)%2===0)item.className='reply'
 return item
}
list.append(...notes.slice(3).map(row))
let loaded=false
async function earlier(){
 if(loaded)return
 loaded=true
 go.setAttribute("aria-disabled","true")
 statusLine.textContent="${t('Memuat…', 'Loading…')}"
 await wait(730)
 const anchor=list.firstChild,y=anchor.getBoundingClientRect().top
 list.start=1
 list.prepend(...notes.slice(0,3).map(row))
 statusLine.textContent="${t('Tiga pesan lama tersedia.', 'Three earlier messages added.')}"
 scrollBy(0,anchor.getBoundingClientRect().top-y)
 go.removeAttribute("aria-disabled")
 go.textContent="${t('Lihat pesan pertama', 'View first message')}"
 go.onclick=()=>list.firstChild.scrollIntoView({block:"center"})
}
go.onclick=earlier
window.addEventListener("load",()=>scrollTo(0,document.documentElement.scrollHeight))
window.addEventListener("scroll",()=>{if(scrollY<35)earlier()},{passive:true})`,
    }),
  }),
  // LD38
  study({
    id: 'p66a',
    component: 'list',
    topic: 'loading',
    trigger: 'drag',
    goal: 'feedback',
    where: 'Daftar pesan|Message list',
    title: 'Tarikan elastis untuk memuat ulang|Elastic Refresh Release',
    task: 'Tarik gagang ke bawah melewati batas atau tekan untuk menyegarkan.|Pull the handle down past the marker or press to refresh.',
    benefit:
      'Indikator yang berubah saat melewati batas memperjelas kapan pekerjaan dimulai.|Threshold feedback shows when a release will trigger work.',
    risk: 'Tarikan singkat tidak boleh membuat permintaan.|A short pull should not trigger a request.',
    alternative: 'Sediakan tombol penyegaran biasa.|Keep a regular refresh button.',
    result:
      'Tarikan di bawah batas kembali tanpa memuat. Tarikan cukup jauh menambah satu pesan.|Short pulls spring back. A full pull adds one message.',
    aliases: 'pull to refresh elastic motion mobile loading',
    make: (t) => ({
      html: `<main class="panel stack"><div class="stage"><button id="go">${t('Tarik atau tekan', 'Pull or press')}</button></div><p role="status">${t('Dua pesan simulasi', 'Two sample messages')}</p><ol><li>${t('Sketsa siap', 'Sketch ready')}</li><li>${t('Foto diterima', 'Photo received')}</li></ol></main>`,
      css: `body{align-items:start}main{max-width:22rem;margin-top:max(1rem,50svh - 11rem)}.stage{height:8.5rem;position:relative;text-align:center}.stage:after{content:"";position:absolute;top:5.2rem;left:0;width:100%;border-bottom:2px dashed var(--ink)}button{position:relative;z-index:1;touch-action:none;user-select:none}button[aria-busy=true]{background:var(--ink);cursor:progress;color:white}ol{margin:0}li{padding:.35rem}`,
      engine: 'motion',
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
let origin,delta=0,drag=false,motion
function settle(){
 motion?.stop()
 if(reduce.matches)go.style.transform="translateY(0)"
 else motion=Motion.animate(go,{transform:"translateY(0px)"},{type:"spring",damping:17,stiffness:255})
}
async function refresh(){
 if(go.hasAttribute("aria-busy")||origin!=null)return
 go.setAttribute("aria-busy","true")
 go.setAttribute("aria-disabled","true")
 statusLine.textContent="${t('Memuat…', 'Loading…')}"
 await wait(650)
 const item=document.createElement("li")
 item.textContent="${t('Pesan simulasi', 'Sample message')} "+(one("ol").children.length+1)
 one("ol").prepend(item)
 statusLine.textContent="${t('Satu pesan baru.', 'One new message.')}"
 go.removeAttribute("aria-busy")
 go.removeAttribute("aria-disabled")
}
go.onpointerdown=e=>{
 if(go.hasAttribute("aria-busy")||!e.isPrimary||e.button!==0)return
 go.setPointerCapture(e.pointerId);origin=e.clientY;delta=0;drag=false
}
go.onpointermove=e=>{
 if(origin==null||!e.isPrimary)return
 delta=Math.max(0,Math.min(92,(e.clientY-origin)*.72))
 drag=drag||Math.abs(e.clientY-origin)>4
 if(!drag)return
 motion?.stop()
 go.style.transform="translateY("+delta+"px)"
 statusLine.textContent=delta>=60?"${t('Lepas untuk memuat', 'Release to refresh')}":"${t('Tarik lagi', 'Keep pulling')}"
}
go.onpointerup=e=>{
 if(origin==null||!e.isPrimary)return
 origin=null
 settle()
 if(drag&&delta>=60)refresh()
 else if(drag)statusLine.textContent="${t('Dibatalkan', 'Cancelled')}"
}
go.onpointercancel=e=>{if(origin==null||!e.isPrimary)return;origin=null;settle();statusLine.textContent="${t('Dibatalkan', 'Cancelled')}"}
go.onclick=e=>{if(!e.detail||!drag)refresh()}
reduce.onchange=()=>{if(reduce.matches&&origin==null)settle()}`,
    }),
  }),
  // LD39
  study({
    id: 'r59a',
    component: 'message',
    topic: 'loading',
    trigger: 'press',
    goal: 'prevent',
    where: 'Demo pesanan|Order demo',
    title: 'Cek bukti pesanan yang belum pasti|Pending Receipt Check',
    task: 'Mulai simulasi lalu periksa pesanan yang sama.|Start the simulation and check the same order.',
    benefit:
      'Memeriksa tanda terima menghindari pengiriman ulang ketika hasil belum pasti.|Looking up an existing receipt avoids submitting again when the outcome is unclear.',
    risk: 'Batas waktu bukan bukti pembayaran gagal.|A timeout alone cannot establish payment failure.',
    alternative:
      'Tampilkan status tertunda dan satu nomor rujukan.|Show a pending state and a single reference number.',
    result:
      'Semua pemeriksaan memakai nomor simulasi yang sama. Tidak ada pembayaran nyata.|Every check uses the same simulation reference. No payment is made.',
    aliases: 'order pending receipt check loading avoid duplicate',
    make: (t) => ({
      html: `<main class="panel stack"><strong>${t('Pesanan demo · Tanpa transaksi', 'Demo order · No transaction')}</strong><code>DEMO-042</code><p role="status">${t('Belum dimulai.', 'Not started.')}</p><button id="go">${t('Mulai simulasi', 'Start simulation')}</button></main>`,
      css: `main{max-width:23rem}code{font-family:var(--display);padding:.85rem;background:var(--canvas);border-radius:.6rem;font-weight:700}p{min-height:3rem}`,
      js: `const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const receipt={id:"DEMO-042",state:"idle"}
let readyAt=0
go.onclick=async()=>{
 if(go.disabled)return
 if(receipt.state==="confirmed"){
   receipt.state="idle"
   statusLine.textContent="${t('Siap simulasi ulang.', 'Ready to simulate again.')}"
   go.textContent="${t('Mulai simulasi', 'Start simulation')}"
   return
 }
 if(receipt.state==="idle"){
   receipt.state="pending"
   readyAt=Date.now()+1800
   statusLine.textContent="${t('Belum terkonfirmasi. Cek bukti yang sama.', 'Unconfirmed. Check the existing receipt.')}"
   go.textContent="${t('Cek bukti', 'Check receipt')}"
   return
 }
 go.disabled=true
 statusLine.textContent="${t('Memeriksa', 'Checking')} "+receipt.id
 await wait(480)
 if(Date.now()>=readyAt){
   receipt.state="confirmed"
   statusLine.textContent=receipt.id+" · ${t('Terkonfirmasi di simulasi.', 'Confirmed in simulation.')}"
   go.textContent="${t('Atur ulang', 'Reset')}"
 }else statusLine.textContent=receipt.id+" · ${t('Masih diproses.', 'Still pending.')}"
 go.disabled=false
}`,
    }),
  }),
  // LD40
  study({
    id: 's12a',
    component: 'message',
    topic: 'loading',
    trigger: 'press',
    goal: 'recover',
    where: 'Simulasi obrolan|Chat simulation',
    title: 'Coba lagi di gelembung yang sama|Failed Bubble Retry',
    task: 'Kirim balasan contoh, tunggu kegagalan, lalu ulangi.|Send the sample reply, wait for failure and retry.',
    benefit:
      'Identitas pesan yang tetap menjaga posisi dalam percakapan.|A stable message identity preserves its position in the conversation.',
    risk: 'Jangan membuat salinan baru setiap kali mencoba.|Do not append a new copy for each retry.',
    alternative: 'Tampilkan status di dalam gelembung asli.|Keep status on the original bubble.',
    result:
      'Satu balasan beralih dari gagal menjadi terkirim di simulasi.|One reply changes from failed to sent in the simulation.',
    aliases: 'chat bubble retry message pending loading',
    make: (t) => ({
      html: `<main class="stack"><p>${t('Rapat jadi?', 'Still meeting?')}</p><article><b>${t('Ya, pukul dua.', 'Yes, at two.')}</b><small role="status">${t('Draf simulasi', 'Sample draft')}</small><button id="go">${t('Kirim contoh', 'Simulate send')}</button></article></main>`,
      css: `main{max-width:24rem}p,article{width:fit-content;padding:1rem;border-radius:1rem;background:white}article{max-width:80%;min-width:min(14rem,100%);justify-self:end;background:var(--line);border-bottom-right-radius:0}small{display:block;margin:.5rem 0;min-height:2rem}button{width:100%}`,
      js: `const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const message={id:"draft-7",attempts:0}
go.onclick=async()=>{
 if(go.disabled)return
 go.disabled=true
 statusLine.textContent="${t('Menunggu…', 'Waiting…')}"
 const attempt=++message.attempts
 await wait(740)
 if(attempt===1){
  statusLine.textContent="${t('Gagal · Pesan belum dikirim.', 'Failed · Message unsent.')}"
  go.textContent="${t('Coba lagi', 'Retry')}"
  go.disabled=false
 }else{
  statusLine.textContent="${t('Diterima di demo.', 'Received in demo.')}"
  go.textContent="${t('Terkirim', 'Sent')}"
 }
}`,
    }),
  }),
]
