import { study } from './study.mjs'

export const stateInput = [
  // LD33
  study({
    id: 'j92a',
    component: 'field',
    topic: 'loading',
    trigger: 'input',
    goal: 'prevent',
    where: 'Pendaftaran contoh|Sample registration',
    title: 'Hasil pemeriksaan nama terbaru|Username Validation Race',
    task: 'Coba nama dara, lalu putus, kemudian nama lain.|Try dara, then offline, then another name.',
    benefit:
      'Memisahkan nama terpakai dan layanan gagal mencegah pesan yang keliru.|Separating a taken name from a service failure avoids misleading feedback.',
    risk: 'Validasi klien saja tidak menjamin nama masih tersedia.|Client validation cannot guarantee uniqueness.',
    alternative: 'Periksa ulang di server saat mendaftar.|Recheck at registration time on the server.',
    result:
      'Nama terpakai ditandai berbeda dari galat koneksi. Respons lama diabaikan.|Taken names and outages show distinct states. Superseded responses are ignored.',
    aliases: 'async username validation debounce error loading',
    make: (t) => ({
      html: `<main class="panel stack"><label for="name">${t('Nama pengguna simulasi', 'Sample username')}</label><input id="name" maxlength="30" autocomplete="off" aria-describedby="hint"><p id="hint">${t('Coba dara atau putus.', 'Try dara or offline.')}</p><strong role="status">${t('Belum diperiksa', 'Unchecked')}</strong></main>`,
      css: `main{max-width:22rem}p{font-size:.9rem}strong{min-height:3rem}#name[aria-invalid=true]{border-color:var(--ink);border-width:2px}`,
      js: `const one = selector => document.querySelector(selector);
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const field=one("input")
let timer,version=0
field.oninput=()=>{
 clearTimeout(timer)
 const id=++version,name=field.value.trim().toLowerCase()
 field.removeAttribute("aria-invalid")
 statusLine.textContent=name?"${t('Menunggu ketikan…', 'Waiting for input…')}":"${t('Belum diperiksa', 'Unchecked')}"
 if(!name)return
 timer=setTimeout(async()=>{
  statusLine.textContent="${t('Memeriksa…', 'Checking…')}"
  await wait(name==="dara"?950:340)
  if(id!==version)return
  if(["putus","offline"].includes(name)){
    statusLine.textContent="${t('Koneksi gagal. Ketersediaan belum diketahui.', 'Connection failed. Availability unknown.')}"
    return
  }
  const taken=name==="dara"
  field.setAttribute("aria-invalid",String(taken))
  statusLine.textContent=taken?"${t('Sudah dipakai.', 'Already taken.')}":"${t('Tersedia dalam simulasi.', 'Available in simulation.')}"
 },220)
}`,
    }),
  }),
  // LD34
  study({
    id: 'j102a',
    component: 'field',
    topic: 'loading',
    trigger: 'input',
    goal: 'feedback',
    where: 'Penyunting draf|Draft editor',
    title: 'Ketikan digabung saat draf disimpan|Draft Save Coalescing',
    task: 'Ketik beberapa huruf lagi ketika penyimpanan berlangsung.|Continue typing while saving is in progress.',
    benefit:
      'Mengirim versi terbaru setelah tugas aktif selesai mengurangi pekerjaan berulang.|Sending the latest edit after the active save reduces redundant work.',
    risk: 'Jangan menampilkan sukses selama revisi baru belum dikonfirmasi.|Withhold success until the latest revision is confirmed.',
    alternative: 'Tampilkan status perubahan belum tersimpan.|Show an unsaved changes state.',
    result:
      'Hanya satu simpan berjalan. Draf terakhir muncul setelah seluruh antrean selesai.|Only one save runs at a time. The last draft appears after pending writes finish.',
    aliases: 'coalescing autosave draft saving debounce input',
    make: (t) => ({
      html: `<main class="panel stack"><label for="draft">${t('Catatan simulasi', 'Sample note')}</label><textarea id="draft" maxlength="160" rows="3"></textarea><p role="status">${t('Belum ada perubahan', 'No changes')}</p><small>${t('Versi lokal', 'Local version')}</small><blockquote></blockquote></main>`,
      css: `main{max-width:23rem}blockquote{margin:0;background:var(--wash);padding:.6rem;min-height:3.2rem;white-space:pre-wrap;overflow-wrap:anywhere}p{margin:0}`,
      js: `const one = selector => document.querySelector(selector);
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const field=one("textarea")
let revision=0,ack=0,working=false
field.oninput=async()=>{
 revision++
 if(working)return
 working=true
 statusLine.textContent="${t('Menyimpan…', 'Saving…')}"
 while(ack<revision){
   const current=revision,draft=field.value
   await wait(780)
   ack=current
   one("blockquote").textContent=draft
 }
 working=false
 statusLine.textContent="${t('Tersimpan di demo · Revisi', 'Saved in demo · Revision')} "+ack
}`,
    }),
  }),
  // LD35
  study({
    id: 'k10a',
    component: 'list',
    topic: 'loading',
    trigger: 'press',
    goal: 'recover',
    where: 'Hasil pencarian|Search results',
    title: 'Halaman berikut gagal, hasil lama tetap|Append Page Recovery',
    task: 'Muat hasil tambahan lalu coba lagi setelah galat simulasi.|Load more results, then retry after the simulated error.',
    benefit:
      'Penanda halaman yang sama menjaga urutan dan mencegah pengulangan.|Keeping the same page cursor preserves order and prevents duplicates.',
    risk: 'Memajukan penanda sebelum sukses dapat melewatkan hasil.|Advancing the cursor before success can skip records.',
    alternative:
      'Pertahankan kontrol muat pada akhir daftar.|Keep a load action at the end of the list.',
    result:
      'Dua hasil awal tetap terlihat. Setelah coba lagi, hasil tiga dan empat ditambahkan.|Two initial results remain visible. Retrying appends results three and four.',
    aliases: 'load more pagination failed append loading',
    make: (t) => ({
      html: `<main class="panel stack"><ol><li>${t('Hutan', 'Forest')}</li><li>${t('Danau', 'Lake')}</li></ol><p role="status">${t('Dua hasil simulasi', 'Two sample results')}</p><button id="go">${t('Muat lagi', 'Load more')}</button></main>`,
      css: `ol{margin:0;padding-left:1.6rem}li{padding:.56rem;border-bottom:1px solid var(--line)}li:nth-child(n+3){animation:appear .26s ease-out}@keyframes appear{from{opacity:.2;translate:0 6px}}`,
      js: `const one = selector => document.querySelector(selector);
const go = document.getElementById("go");
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const pages=[["${t('Bukit', 'Hill')}","${t('Padang', 'Meadow')}"],["${t('Rawa', 'Wetland')}","${t('Sungai', 'River')}"]]
let cursor=0,failOnce=true
go.onclick=async()=>{
 if(go.getAttribute("aria-disabled")==="true")return
 go.setAttribute("aria-disabled","true")
 statusLine.textContent="${t('Memuat…', 'Loading…')}"
 await wait(460)
 if(failOnce){
  failOnce=false
  statusLine.textContent="${t('Gagal memuat halaman berikut.', 'Next page failed.')}"
  go.textContent="${t('Coba lagi', 'Retry')}"
 }else{
  for(const title of pages[cursor]){
    const item=document.createElement("li")
    item.textContent=title
    one("ol").append(item)
  }
  cursor++
  statusLine.textContent="${t('Dua hasil ditambahkan.', 'Two results added.')}"
  go.textContent=cursor===pages.length?"${t('Semua hasil tampil', 'All results shown')}":"${t('Muat lagi', 'Load more')}"
 }
 if(cursor<pages.length)go.removeAttribute("aria-disabled")
}`,
    }),
  }),
  // LD36
  study({
    id: 'k79a',
    component: 'search',
    topic: 'loading',
    trigger: 'input',
    goal: 'explore',
    where: 'Pencarian lintas sumber|Multi-source search',
    title: 'Hasil datang per sumber|Federated Result Arrival',
    task: 'Ketik a. Amati kelompok bawah saat kelompok atas masih dimuat.|Type a and track the lower group while the upper group is loading.',
    benefit:
      'Tempat tetap untuk setiap sumber mengurangi pergeseran pilihan.|Reserving each source’s place prevents options from jumping.',
    risk: 'Jangan memindahkan fokus saat sumber lain menjawab.|Never move focus when another source responds.',
    alternative: 'Tampilkan hasil dalam kelompok mandiri.|Display sources in independent groups.',
    result:
      'Hasil kedua hadir lebih dulu dan tidak berpindah saat hasil pertama menyusul.|The second group arrives first and stays in place when the first resolves.',
    aliases: 'federated search loading async groups',
    make: (t) => ({
      html: `<main class="panel stack"><label for="term">${t('Cari di dua sumber', 'Search two sources')}</label><input type="search" id="term" placeholder="a"><section><b>${t('Orang', 'People')}</b><p>Ayu, Ardi</p></section><section><b>${t('Kota', 'Cities')}</b><p>Bandung, Malang</p></section><small role="status">${t('Simulasi lokal', 'Local simulation')}</small></main>`,
      css: `section{padding:.6rem;background:var(--wash);border-radius:.6rem}section p{min-height:2.9rem;margin:0;font-size:.95rem}`,
      js: `const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const statusLine = document.querySelector("[role=status]");
const wait = milliseconds => new Promise(resolve => setTimeout(resolve,milliseconds));
const sources=[["Ayu","Ardi"],["Bandung","Malang"]]
const field=one("input")
let turn=0
field.oninput=async()=>{
 const id=++turn
 const query=field.value.trim().toLowerCase()
 statusLine.textContent="${t('Memuat dua sumber…', 'Searching two sources…')}"
 await Promise.all(all("section p").map(async(p,i)=>{
  p.textContent="${t('Mencari…', 'Searching…')}"
  await wait(i?250:1200)
  if(id!==turn)return
  p.textContent=sources[i].filter(value=>value.toLowerCase().includes(query)).join(", ")||"${t('Tanpa hasil', 'No matches')}"
 }))
 if(id===turn)statusLine.textContent="${t('Dua sumber siap', 'Both sources ready')}"
}`,
    }),
  }),
]
