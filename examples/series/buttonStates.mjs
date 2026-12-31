import { study } from './study.mjs'

export const buttonStates = [
  // BT31
  study({
    id: 'c29b',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'prevent',
    where: 'Kotak keluar simulasi|Simulated outbox',
    title: 'Batas pembatalan di tepi tombol|Undoable Send Fuse',
    task: 'Kirim pesan simulasi, lalu batalkan sebelum garis habis.|Queue a simulated message and undo it before the outline runs out.',
    benefit:
      'Tombol yang sama memudahkan koreksi tanpa mencari aksi lain.|Reusing the same button keeps the undo action within reach.',
    risk: 'Animasi bisa tertunda ketika tab tidak aktif.|Background tabs can throttle animations.',
    alternative:
      'Konfirmasikan pengiriman penting secara eksplisit.|Ask for explicit confirmation on consequential sends.',
    result:
      'Membatalkan menghentikan antrean lokal. Setelah lima detik, pesan masuk daftar terkirim simulasi.|Undo stops the local queue. After five seconds, the message joins the simulated sent list.',
    aliases: 'undo send fuse timer deadline batalkan pesan',
    make: (t) => ({
      html: `<main class="panel stack"><p class="muted">${t('Kotak keluar simulasi', 'Simulated outbox')}</p><blockquote>${t('Sampai jumpa di stasiun besok pagi.', 'See you at the station tomorrow morning.')}</blockquote><button id="go"><svg aria-hidden="true"><rect x="4" y="4" rx="22" pathLength="1"/></svg><span>${t('Kirim pesan uji', 'Send test message')}</span></button><p role="status">${t('Belum dikirim', 'Not sent')}</p></main>`,
      css: `main.panel{border:0;background:none;max-width:26rem;padding:1rem}blockquote{font:700 clamp(1.35rem,4vw,1.8rem)/1.28 var(--display);margin:0 0 .65rem;text-align:center;text-wrap:balance;letter-spacing:-.03em}#go{position:relative;min-height:58px;border-radius:3rem;background:var(--accent);color:white;font-size:1.1rem}#go:enabled:hover{background:var(--accent-hover)}#go svg{stroke:var(--contour-sky)}svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:3px}rect{width:calc(100% - 8px);height:calc(100% - 8px);stroke-dasharray:1;stroke-dashoffset:1}p{margin:0;text-align:center}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const label=one("span"),edge=one("rect")
let deadline=0,timer,trace,sent=0
function settle(undo){
 clearTimeout(timer)
 trace?.cancel()
 deadline=0
 label.textContent="${t('Kirim pesan uji', 'Send test message')}"
 if(!undo)sent++
 statusLine.textContent=(undo?"${t('Dibatalkan · ', 'Cancelled · ')}":"")+"${t('Terkirim (simulasi) ', 'Sent (simulation) ')}"+sent
}
function update(){
 const left=deadline-performance.now()
 if(left<=0){settle(false);return}
 label.textContent="${t('Batalkan', 'Undo')} · "+Math.ceil(left/1000)+" ${t('dtk', 's')}"
 timer=setTimeout(update,Math.min(250,left))
}
go.onclick=()=>{
 if(deadline){settle(performance.now()<deadline);return}
 deadline=performance.now()+5000
 statusLine.textContent="${t('Dalam antrean selama 5 detik', 'Queued for 5 seconds')}"
 if(!reduce.matches)trace=edge.animate({strokeDashoffset:[0,1]},{duration:5000})
 update()
}
reduce.onchange=()=>trace?.cancel()
window.onpagehide=()=>{clearTimeout(timer);trace?.cancel()}`,
    }),
  }),
  // BT32
  study({
    id: 'j30b',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'feedback',
    where: 'Editor bentuk|Shape editor',
    title: 'Kunci satu alat sekaligus|Exclusive Tool Latch',
    task: 'Pilih alat dengan klik atau tombol panah di dalam kelompok.|Choose a tool by clicking or pressing an arrow key within the group.',
    benefit:
      'Kedalaman memperjelas alat mana yang masih bekerja.|Depth communicates which tool remains active.',
    risk: 'Alat aktif sulit dikenali jika hanya berbeda bayangan.|A shadow alone can make the active tool hard to identify.',
    alternative: 'Gunakan radio biasa disertai nama alat.|Use plain radio buttons with tool names.',
    result:
      'Satu alat turun sementara yang lama terangkat dan bentuk di kanvas berganti.|One tool seats as the old one lifts and the canvas updates.',
    aliases: 'radio tool button press segmented exclusive tombol alat',
    make: (t) => ({
      html: `<main class="panel stack"><fieldset class="row"><legend>${t('Alat bentuk', 'Shape tool')}</legend><label><input type="radio" name="shape" value="0" checked><span>${t('Kotak', 'Box')}</span></label><label><input type="radio" name="shape" value="1"><span>${t('Bulat', 'Circle')}</span></label><label><input type="radio" name="shape" value="2"><span>${t('Segitiga', 'Triangle')}</span></label></fieldset><svg aria-hidden="true" viewBox="0 0 290 136"><rect x="95" y="18" width="100" height="100"/><circle cx="145" cy="68" r="52"/><path d="M145 12L205 118H85Z"/></svg></main>`,
      css: `fieldset{border:0;margin:0;padding:0;min-width:0}legend{margin-bottom:1rem}label{position:relative}input{position:absolute;inset:0;margin:0;width:100%;height:100%;opacity:0;cursor:pointer;z-index:1}span{display:grid;align-items:center;min-height:44px;padding:.5rem .76rem;background:var(--canvas);border-radius:.5rem;box-shadow:0 4px var(--line);transition:translate .14s,box-shadow .14s}input:focus-visible+span{outline:3px solid var(--ink);outline-offset:4px}input:checked+span{translate:0 4px;background:var(--ink);color:white;box-shadow:0 0 var(--line);text-decoration:underline;text-underline-offset:.2em}svg{fill:var(--ink);background:var(--canvas);margin-top:.65rem;border-radius:.45rem}svg>*{display:none}.active{display:block;animation:place .18s ease-out}@keyframes place{from{translate:0 -4px}}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const shapes=all("svg > *")
function select(){
 const choice=Number(one("input:checked").value)
 shapes.forEach((shape,i)=>shape.classList.toggle("active",i===choice))
}
all("input").forEach(input=>input.onchange=select)
select()`,
    }),
  }),
  // BT33
  study({
    id: 'j31a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'recover',
    where: 'Kirim undangan uji|Test invitations',
    title: 'Aksi terpisah setelah sebagian berhasil|Split Submit Outcome',
    task: 'Kirim tiga undangan simulasi. Tinjau hasil lalu ulangi hanya yang gagal.|Send three simulated invitations. Inspect the receipts, then retry only the failure.',
    benefit:
      'Status per penerima mencegah pengiriman ulang yang tidak perlu.|Per-recipient status prevents unnecessary retries.',
    risk: 'Mengulangi seluruh kelompok bisa mengirim undangan ganda.|Retrying the whole group can duplicate invitations.',
    alternative: 'Tampilkan status dan aksi ulang di tiap baris.|Show status and retry on each row.',
    result:
      'Bukti undangan pertama tetap ada setelah upaya ulang melengkapi tiga hasil.|Original receipts remain intact when the retry completes all three results.',
    aliases: 'batch partial success retry invitations undangan gagal sebagian',
    make: (t) => ({
      html: `<main class="panel stack"><h1>${t('Undangan simulasi', 'Mock invitations')}</h1><p>Ari · Dita · Rio</p><div class="row"><button id="go">${t('Kirim tiga undangan', 'Send three invites')}</button><button id="view" class="soft" hidden aria-expanded="false" aria-controls="receipts">${t('Lihat hasil', 'See receipts')}</button></div><p role="status"></p><ol id="receipts" hidden></ol></main>`,
      css: `h1{font-size:1.45rem}p{margin:0}ol{margin:0;padding-left:1.25rem;font-variant-numeric:tabular-nums}li{padding:.4rem 0}#view:not([hidden]),li{animation:split .28s ease-out}@keyframes split{from{translate:.6rem 0}}button[aria-disabled=true]{cursor:wait;background:var(--ink);color:white}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const view=one("#view"),receipts=one("#receipts")
const people=["Ari","Dita","Rio"],sent=new Map()
let busy=false
function show(open){
 view.setAttribute("aria-expanded",open)
 receipts.hidden=!open
 view.textContent=open?"${t('Tutup hasil', 'Hide receipts')}":"${t('Lihat hasil', 'See receipts')}"
}
view.onclick=()=>show(receipts.hidden)
go.onclick=async()=>{
 if(busy)return
 if(sent.size===people.length){
  sent.clear();show(false);view.hidden=true;receipts.replaceChildren()
  go.textContent="${t('Kirim tiga undangan', 'Send three invites')}"
  statusLine.textContent="${t('Siap mengulang simulasi', 'Ready to run again')}"
  return
 }
 busy=true
 go.setAttribute("aria-disabled",true)
 statusLine.textContent="${t('Memproses…', 'Processing…')}"
 const retry=sent.size>0
 await wait(550)
 for(const name of people){
  if(sent.has(name)||(!retry&&name==="Dita"))continue
  const number=sent.size+1
  sent.set(name,number)
  const row=document.createElement("li")
  row.textContent=name+" · INV-00"+number
  receipts.append(row)
 }
 view.hidden=false
 statusLine.textContent=retry?"${t('Tiga berhasil, tanpa duplikat.', 'All three succeeded, no duplicates.')}":"${t('Dua berhasil. Undangan Dita gagal.', 'Two succeeded. Dita’s invite failed.')}"
 go.textContent=retry?"${t('Atur ulang', 'Reset')}":"${t('Ulangi untuk Dita', 'Retry Dita')}"
 if(retry)show(true)
 go.removeAttribute("aria-disabled")
 busy=false
}`,
    }),
  }),
  // BT34
  study({
    id: 'c72b',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'prevent',
    where: 'Verifikasi simulasi|Verification simulation',
    title: 'Hitung mundur kirim ulang|Countdown Label Unlock',
    task: 'Mulai simulasi dan tunggu tombol kirim ulang tersedia.|Start the simulation and wait for resend to become available.',
    benefit:
      'Lebar tetap menjaga tombol di tempat saat label berganti.|A fixed width keeps the target in place as its label changes.',
    risk: 'Penguncian di browser saja tidak dapat membatasi permintaan nyata.|Browser-only lockouts cannot limit actual requests.',
    alternative:
      'Terapkan batas di server dan tampilkan waktu tunggu yang tersisa.|Enforce the limit on the server and show the remaining wait.',
    result:
      'Label menghitung mundur empat detik sebelum tombol kembali aktif tanpa berpindah.|The label counts down four seconds before reactivation without shifting.',
    aliases: 'resend cooldown OTP countdown timer kirim ulang',
    make: (t) => ({
      html: `<main class="panel stack"><h1>${t('Verifikasi simulasi', 'Simulated verification')}</h1><button id="go">${t('Kirim kode uji', 'Send test code')}</button><p role="status">${t('Tidak ada email yang dikirim.', 'No email is sent.')}</p></main>`,
      css: `main{text-align:center}h1{font-size:1.35rem}button{width:min(100%,15rem);justify-self:center;min-height:3.5rem;font-variant-numeric:tabular-nums;border-radius:2rem}button[aria-disabled=true]{background:var(--canvas);color:var(--ink);cursor:wait}p{font-size:.93rem}`,
      js: `const reduce = matchMedia("(prefers-reduced-motion:reduce)");
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
let deadline=0,timer,previous
function tick(){
 clearTimeout(timer)
 const n=Math.max(0,Math.ceil((deadline-performance.now())/1000))
 if(previous!==n){
  go.textContent=n?"${t('Tunggu', 'Wait')} "+n+" "+(n===1?"${t('detik', 'second')}":"${t('detik', 'seconds')}"):"${t('Kirim ulang', 'Resend code')}"
  previous=n
  if(!reduce.matches)go.animate({scale:[.97,1]},{duration:160})
 }
 if(n)timer=setTimeout(tick,Math.max(10,deadline-performance.now()-(n-1)*1000))
 else{
  go.removeAttribute("aria-disabled")
  statusLine.textContent="${t('Boleh mencoba lagi.', 'Ready to try again.')}"
 }
}
go.onclick=()=>{
 if(performance.now()<deadline)return
 deadline=performance.now()+4000
 go.setAttribute("aria-disabled","true")
 statusLine.textContent="${t('Simulasi berjalan. Tunggu empat detik.', 'Simulation running. Wait four seconds.')}"
 tick()
}
document.onvisibilitychange=()=>{if(!document.hidden&&deadline)tick()}
window.onpagehide=()=>clearTimeout(timer)`,
    }),
  }),
  // BT35
  study({
    id: 'h36a',
    component: 'button',
    topic: 'button',
    trigger: 'press',
    goal: 'navigate',
    where: 'Pemilih tampilan|View chooser',
    title: 'Takik penunjuk panel|Menu Anchor Notch',
    task: 'Buka pilihan tampilan, pindahkan posisi tombol, lalu pilih salah satu tampilan.|Open the view picker, move the button, then select a view.',
    benefit:
      'Takik mempertahankan hubungan panel dengan pemicunya saat ruang sempit.|The notch keeps the panel linked to its trigger in a tight space.',
    risk: 'Panel dapat menutupi pemicu ketika keputusan posisi memakai ukuran lama.|Stale measurements can make a panel cover its trigger.',
    alternative:
      'Gunakan daftar pilihan asli pada ruang terbatas.|Use a native select in constrained spaces.',
    result:
      'Takik berbalik mengikuti sisi panel. Escape menutup panel dan mengembalikan fokus.|The notch flips with the panel. Escape closes it and restores focus.',
    aliases: 'popover arrow anchor notch menu view chooser takik',
    make: (t) => ({
      html: `<main class="stack"><div class="stage"><div class="anchor"><button id="go" aria-controls="views" aria-expanded="false">${t('Daftar', 'List')}</button><div id="views" hidden><button>${t('Daftar', 'List')}</button><button>${t('Kisi', 'Grid')}</button></div></div></div><label for="position">${t('Posisi tombol', 'Button position')}</label><input type="range" id="position" value="15"></main>`,
      css: `.stage{position:relative;min-height:21rem;border-radius:1rem;background:var(--line)}.anchor{position:absolute;top:20%;left:50%;translate:-50% -50%}#go{position:relative;min-width:7.2rem}#go[aria-expanded=true]:after{content:"";position:absolute;left:calc(50% - 10px);bottom:-9px;width:20px;height:10px;background:var(--ink);clip-path:polygon(0 0,100% 0,50% 100%)}.above #go[aria-expanded=true]:after{top:-9px;bottom:auto;rotate:180deg}#views{position:absolute;width:10rem;background:#fff;border-radius:.9rem;left:50%;translate:-50% 0;top:calc(100% + 16px);padding:.45rem;box-shadow:0 .6rem 1rem #10121424;animation:open .2s ease-out}#views button{width:100%;background:#fff;color:var(--ink);text-align:left}#views button:hover,#views button[aria-pressed=true]{background:var(--canvas)}.above #views{top:auto;bottom:calc(100% + 16px)}input{width:100%;margin:0}@keyframes open{from{scale:.96}}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const go = document.getElementById("go");
const stage = document.querySelector(".stage");
const field=one("input"),anchor=one(".anchor"),panel=one("#views"),options=all("#views button")
function position(){
 const center=38+(stage.clientHeight-76)*field.valueAsNumber/100
 anchor.style.top=center+"px"
 anchor.classList.toggle("above",center>stage.clientHeight/2)
}
function display(open){
 panel.hidden=!open
 go.setAttribute("aria-expanded",open)
 if(!open)go.focus()
}
function select(item){
 go.textContent=item.textContent
 options.forEach(option=>option.setAttribute("aria-pressed",item===option))
}
go.onclick=()=>display(panel.hidden)
options.forEach(button=>button.onclick=()=>{select(button);display(false)})
document.onkeydown=e=>{if(!panel.hidden&&e.key==="Escape")display(false)}
field.oninput=position
new ResizeObserver(position).observe(stage)
position()
select(options[0])`,
    }),
  }),
]
