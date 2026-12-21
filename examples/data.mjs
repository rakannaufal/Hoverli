import { guide, button, start, stepNames } from './recipes.mjs'
const list = `.results{list-style:none;padding:0;margin:0}.results li{border-top:1px solid var(--line);padding-block:.75rem}input[type=checkbox]{width:20px;margin:0}`
const names = ['Pinned Section', 'Parallax Scrolling', 'SVG Path Morph', 'Card Flip']
const patterns = `<ul class="results">${names.map((n) => `<li>${n}</li>`).join('')}</ul><output>4 / 4</output>`
const items = `const items=[...document.querySelectorAll("li")]
 function count(){document.querySelector("output").textContent=items.filter(li=>!li.hidden).length+" / "+items.length}`
export const discovery = [
  guide(
    'K01',
    'input',
    'explore',
    'Saring jenis pola|Narrow pattern results',
    'Gabungkan filter gulir dan CSS untuk menyisakan satu pola.|Combine scroll and CSS filters to leave one pattern.',
    'Koleksi besar bisa dipersempit dari beberapa sisi sekaligus.|Several dimensions narrow a large library at once.',
    'Hindari kategori yang tak punya hasil dan tanpa penjelasan.|Explain categories that have no results.',
    'Mulai dari satu filter kategori.|Start with one category filter.',
    (t) => ({
      html: `<main class="panel stack"><div class="row"><label class="row"><input type="checkbox">${t('Gulir', 'Scroll')}</label><label class="row"><input type="checkbox">CSS</label></div>${patterns}</main>`,
      css: list,
      js: `${items}
 const [scrollFilter,cssFilter]=document.querySelectorAll("input")
 const tags=[["scroll","css"],["scroll","js"],["press","js"],["press","css"]]
 document.onchange=()=>{items.forEach((item,i)=>item.hidden=(scrollFilter.checked&&!tags[i].includes("scroll"))||(cssFilter.checked&&!tags[i].includes("css")));count()}`,
    }),
  ),
  guide(
    'K02',
    'input',
    'explore',
    'Cari saat mengetik|Filter as you type',
    'Ketik “pa” dan lihat nama yang masih cocok.|Type “pa” and watch the remaining matches.',
    'Pencarian lokal menampilkan kecocokan tanpa menunggu jaringan.|Local search gives matches without a round trip.',
    'Jangan kirim permintaan berat pada setiap tombol.|Avoid expensive requests on each keystroke.',
    'Jalankan pencarian setelah pengguna menekan Enter.|Search after Enter.',
    (t) => ({
      html: `<main class="panel stack"><label>${t('Nama pola', 'Pattern name')}<input type="search" placeholder="Card Flip"></label>${patterns}</main>`,
      css: list,
      js: `${items}
 document.querySelector("input").oninput=e=>{const q=e.target.value.trim().toLowerCase();items.forEach(li=>li.hidden=!li.textContent.toLowerCase().includes(q));count()}`,
    }),
  ),
  guide(
    'K03',
    'press',
    'recover',
    'Hapus batas harga|Remove price limits',
    'Hapus satu batas harga untuk memulihkan hasil.|Remove one price limit to recover results.',
    'Filter aktif menjelaskan mengapa produk hilang dari hasil.|Active filters explain missing products.',
    'Jangan hilangkan kueri ketika satu filter dilepas.|Keep the query when clearing one filter.',
    'Tulis ringkasan filter dan satu tindakan atur ulang.|List filters with one reset action.',
    (t) => ({
      html: `<main class="panel stack"><div class="row"><button class="soft">≥ Rp50.000 ×</button><button class="soft">≤ Rp90.000 ×</button></div><ul class="results">${[35, 65, 75, 120].map((v) => `<li data-price="${v}">Rp${v}.000</li>`).join('')}</ul><output></output>${button(t, t('Pulihkan batas', 'Restore limits'))}</main>`,
      css: list,
      js: `${items}
 ${start}const [low,high]=document.querySelectorAll(".soft")
 function update(){for(const row of items)row.hidden=(!low.hidden&&row.dataset.price<50)||(!high.hidden&&row.dataset.price>90);count()}
 for(const b of [low,high])b.onclick=()=>{b.hidden=true;update();(document.querySelector(".soft:not([hidden])")||go).focus()}
 go.onclick=()=>{low.hidden=high.hidden=false;update()}
 update()`,
    }),
  ),
  guide(
    'K06',
    'press',
    'organize',
    'Urutan judul|Title order',
    'Pilih A–Z atau Z–A dan bandingkan posisi pola.|Choose A–Z or Z–A and compare pattern positions.',
    'Urutan alfabetis membantu pencarian berdasarkan nama di indeks.|An alphabetical index supports lookup by name.',
    'Hindari menyusun ulang saat seseorang sedang membaca hasil.|Avoid reordering while someone reads.',
    'Pertahankan urutan terbit dan tawarkan pencarian.|Keep publication order and offer search.',
    (t) => ({
      html: `<main class="panel stack"><label>${t('Urutan', 'Sort')} <select><option value="0">${t('Terbit', 'Published')}</option><option value="1">A–Z</option><option value="-1">Z–A</option></select></label>${patterns}</main>`,
      css: list,
      js: `const list=document.querySelector("ul"),original=[...list.children]
 document.querySelector("select").onchange=e=>{const sorted=original.slice().sort((a,b)=>Number(e.target.value)*a.textContent.localeCompare(b.textContent,document.documentElement.lang));list.replaceChildren(...sorted)}`,
    }),
  ),
]
const places = (t) => [t('Pantai', 'Beach'), t('Hutan', 'Forest'), t('Danau', 'Lake')]
const table = `table{border-collapse:collapse}`
export const data = [
  guide(
    'L01',
    'press',
    'organize',
    'Urutan keberangkatan|Departure order',
    'Tekan judul waktu untuk membalik urutan jadwal.|Press the time heading to reverse the schedule.',
    'Urutan waktu membantu penumpang mencari keberangkatan terdekat.|Time order helps travelers find the next departure.',
    'Jangan urutkan jam tanpa tanggal untuk jadwal lintas hari.|Include the date for overnight schedules.',
    'Kelompokkan berdasarkan waktu pagi dan sore.|Group morning and afternoon departures.',
    (t) => ({
      html: `<main class="panel"><table><thead><tr><th scope="col">${t('Tujuan', 'Stop')}</th><th scope="col" aria-sort="ascending"><button>${t('Waktu', 'Time')} <span>↑</span></button></th></tr></thead><tbody>${places(
        t,
      )
        .map((n, i) => `<tr><td>${n}</td><td>${['07:15', '10:30', '14:05'][i]}</td></tr>`)
        .join('')}</tbody></table></main>`,
      css: table,
      js: `const body=document.querySelector("tbody"),head=document.querySelector("[aria-sort]")
 head.querySelector("button").onclick=()=>{const asc=head.getAttribute("aria-sort")==="descending"
 const rows=[...body.rows].sort((a,b)=>a.cells[1].textContent.localeCompare(b.cells[1].textContent)*(asc?1:-1))
 body.replaceChildren(...rows);head.setAttribute("aria-sort",asc?"ascending":"descending");head.querySelector("span").textContent=asc?"↑":"↓"}`,
    }),
  ),
  guide(
    'L02',
    'press',
    'compare',
    'Durasi rute|Travel times',
    'Bandingkan waktu tempuh dengan dua moda.|Compare journey times across two modes.',
    'Pangkal nol membuat perbedaan durasi antar rute mudah dibaca.|A zero baseline makes route durations comparable.',
    'Jangan ubah skala tanpa memperbarui sumbu.|Keep the axis in sync with the scale.',
    'Tampilkan angka di dalam tabel sederhana.|Print values in a plain table.',
    (t) => ({
      html: `<main class="panel stack"><label>${t('Moda', 'Mode')} <select><option>${t('Sepeda', 'Bike')}</option><option>${t('Jalan kaki', 'Walk')}</option></select></label>${places(
        t,
      )
        .map((n) => `<div>${n} <span></span><i></i></div>`)
        .join('')}<small>0 – 60 ${t('menit', 'minutes')}</small></main>`,
      css: `span{float:right}i{display:block;border-radius:0 6px 6px 0;background:var(--ink);height:20px;margin-top:.4rem;transition:width .35s}`,
      js: `const mode=document.querySelector("select")
 function plot(){const values=[[8,16,12],[24,56,40]][mode.selectedIndex]
 document.querySelectorAll("i").forEach((bar,i)=>{bar.style.width=values[i]*100/60+"%";bar.previousElementSibling.textContent=values[i]+" ${t('mnt', 'min')}"})}
 mode.onchange=plot;plot()`,
    }),
  ),
  guide(
    'L03',
    'press',
    'explore',
    'Rincian pesanan|Order details',
    'Tekan nomor pesanan untuk melihat isinya.|Select an order number to reveal its contents.',
    'Tabel pesanan tetap ringkas tanpa menyembunyikan hubungan dengan detail.|A compact order table keeps each detail next to its parent.',
    'Jangan membuat semua baris memerlukan pembukaan untuk membaca status.|Keep important statuses outside the expanded area.',
    'Buka halaman detail per pesanan.|Open a separate order page.',
    (t) => ({
      html: `<main class="panel"><table><thead><tr><th scope="col">${t('Pesanan', 'Order')}</th><th scope="col">Total</th></tr></thead><tbody>${[t('Poster', 'Poster'), t('Kartu pos', 'Postcard')].map((s, i) => `<tr><td><button class="soft" aria-expanded="false" aria-controls="r${i}">#0${i + 1} <span>+</span></button></td><td>Rp${i ? '15' : '32'}.000</td></tr><tr id="r${i}" hidden><td colspan="2">${s} × 1</td></tr>`).join('')}</tbody></table></main>`,
      css: table,
      js: `for(const b of document.querySelectorAll("button"))b.onclick=()=>{const row=document.getElementById(b.getAttribute("aria-controls"));row.hidden=!row.hidden;b.setAttribute("aria-expanded",String(!row.hidden));b.querySelector("span").textContent=row.hidden?"+":"−"}`,
    }),
  ),
  guide(
    'L04',
    'input',
    'organize',
    'Seleksi satu album|Album selection',
    'Centang satu foto, lalu centang semua.|Check one photo, then select all.',
    'Kotak centang campuran menunjukkan sebagian item terpilih sebelum ekspor.|A mixed state signals partial selection before export.',
    'Jelaskan bila pilihan mencakup beberapa halaman.|Explain if selection spans pages.',
    'Tawarkan tindakan per foto.|Offer per-photo actions.',
    (t) => ({
      html: `<main class="panel"><label class="row"><input id="all" type="checkbox">${t('Semua foto', 'All photos')}</label><ul class="results">${places(
        t,
      )
        .map((n) => `<li><label class="row"><input type="checkbox">${n}.webp</label></li>`)
        .join('')}</ul><output>0 / 3</output></main>`,
      css: list + `.results li{padding:0}output{display:block;margin-top:1rem}`,
      js: `const all=document.querySelector("#all"),photos=[...document.querySelectorAll("li input")]
 all.onchange=()=>photos.forEach(p=>p.checked=all.checked)
 document.onchange=()=>{const count=photos.filter(p=>p.checked).length;all.checked=count===photos.length;all.indeterminate=count>0&&!all.checked;document.querySelector("output").textContent=count+" / "+photos.length}`,
    }),
  ),
]
export const flows = [
  guide(
    'M01',
    'press',
    'explore',
    'Koleksi pertama|First collection',
    'Buat koleksi pertama lalu kosongkan kembali.|Create the first collection, then empty it.',
    'Layar kosong pertama kali memberikan langkah yang bisa langsung dilakukan.|A first-use empty state provides an immediate next step.',
    'Bedakan koleksi kosong dari kegagalan memuat data.|Distinguish no data from a load failure.',
    'Sediakan contoh koleksi yang bisa dibuka.|Offer a sample collection.',
    (t) => ({
      html: `<main class="panel stack"><div aria-live="polite"><h2>${t('Belum ada koleksi', 'No collections yet')}</h2><p>${t('Simpan contoh ke dalam satu kelompok.', 'Group related examples together.')}</p></div><article hidden>${t('Koleksi pertama', 'First collection')} · 0</article>${button(t, t('Buat koleksi', 'New collection'))}</main>`,
      css: `main{max-width:23rem}article{font-size:1.3rem;background:white;border:1px solid var(--line);border-radius:var(--radius);padding:1rem}`,
      js: `${start}const empty=document.querySelector("div"),item=document.querySelector("article")
 go.onclick=()=>{empty.hidden=!empty.hidden;item.hidden=!empty.hidden;go.textContent=item.hidden?"${t('Buat koleksi', 'New collection')}":"${t('Kosongkan', 'Empty collection')}"}`,
    }),
  ),
  guide(
    'M04',
    'press',
    'prevent',
    'Periksa tiket|Review tickets',
    'Ubah rute, periksa ringkasan, lalu selesaikan simulasi.|Change the route, review it, then finish the simulation.',
    'Ringkasan memberi kesempatan memperbaiki tanggal atau tujuan sebelum konfirmasi.|A summary lets travelers correct a date or destination before committing.',
    'Jangan menghapus masukan saat kembali mengedit.|Preserve answers when returning to edit.',
    'Tampilkan ringkasan di samping formulir.|Place a summary alongside the form.',
    (t) => ({
      html: `<main class="panel stack"><label>${t('Rute', 'Route')} <select>${stepNames(t)
        .map((s) => `<option>${s}</option>`)
        .join(
          '',
        )}</select></label><output></output><div class="row">${button(t, t('Periksa', 'Review'))}<button id="edit" hidden class="soft">${t('Ubah', 'Edit')}</button></div></main>`,
      css: `main{max-width:24rem}output{font-size:1.4rem}`,
      js: `${start}const field=document.querySelector("select"),edit=document.querySelector("#edit"),out=document.querySelector("output")
 let step=0
 function render(n){step=n;field.parentElement.hidden=n!==0;edit.hidden=n!==1
 go.textContent=${JSON.stringify([t('Periksa', 'Review'), t('Konfirmasi', 'Confirm'), t('Mulai ulang', 'Restart')])}[n]
 out.textContent=n===1?field.value+" · 1 ${t('tiket', 'ticket')}":n===2?"${t('Simulasi selesai.', 'Simulation complete.')}":""}
 go.onclick=()=>render((step+1)%3);edit.onclick=()=>{render(0);field.focus()}`,
    }),
  ),
]
