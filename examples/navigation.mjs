import { guide, art, button, start, change } from './recipes.mjs'
const artLabel = (t) => t('Ilustrasi panorama danau', 'Lake panorama illustration')
const lake = (t) => `<img src="valley.webp" alt="${artLabel(t)}">`
const warm = `body{background:#f8f2e8;color:#203a37}h1,h2{font-family:Georgia,serif}`
export const layouts = [
  guide(
    'G02',
    'view',
    'explore',
    'Sampul berdampingan|Cover and excerpt',
    'Persempit layar, lalu buka cuplikan buku.|Narrow the view and open the book excerpt.',
    'Katalog buku menampilkan sinopsis dan sampul dalam satu pandangan.|A book catalog pairs cover and synopsis in one glance.',
    'Dua kolom sempit bisa menyulitkan pembacaan.|Narrow twin columns hurt readability.',
    'Susun sampul dan deskripsi dari atas ke bawah.|Stack the cover over the description.',
    (t) => ({
      assets: ['valley.webp'],
      html: `<main><article><small>01 / 04</small><h1>${t('Di tepian', 'On the shore')}</h1><details><summary>${t('Baca cuplikan', 'Read excerpt')}</summary>${t('Di tepi danau, seekor burung menunggu matahari terbit.', 'At the lake’s edge, a bird waits for the sun to rise.')}</details></article>${lake(t)}</main>`,
      css:
        warm +
        `main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));align-items:center;gap:1.2rem}h1{font-size:2.3rem;margin-block:.6em}img{aspect-ratio:4/5;width:100%;object-fit:cover;box-shadow:6px 6px 0 #b6a183}summary{min-height:44px;cursor:pointer;font-weight:650}`,
    }),
  ),
  guide(
    'G03',
    'press',
    'explore',
    'Dinding poster|Poster wall',
    'Ubah jumlah kolom dan perhatikan urutan vertikal.|Change the column count and follow the vertical order.',
    'Poster dengan rasio berbeda tetap terlihat utuh.|Different poster ratios stay visible without cropping.',
    'Urutan kolom kurang sesuai untuk daftar kronologis.|Column order can confuse a chronological list.',
    'Pakai kisi dengan rasio gambar yang seragam.|Use a grid with uniform aspect ratios.',
    (t) => ({
      assets: art,
      html: `<main class="stack"><div class="stage">${[1, 2, 3, 4, 5, 6].map((i) => `<div>0${i}</div>`).join('')}</div>${button(t, t('2 atau 3 kolom', '2 or 3 columns'))}</main>`,
      css: `.stage{columns:3;column-gap:.6rem}.active{columns:2}.stage div{break-inside:avoid;margin-bottom:.6rem;padding:.65rem;font:italic 2rem Georgia;background:linear-gradient(#172b45aa,transparent),url(ridge.webp) center/cover;color:white;height:105px}.stage div:nth-child(2n){height:138px;background-color:#7656a1;background-image:none}.stage div:nth-child(3n){height:80px;background-image:linear-gradient(#183453aa,transparent),url(valley.webp)}`,
      js: change,
    }),
  ),
  guide(
    'G05',
    'view',
    'explain',
    'Panorama dalam artikel|Panoramic article',
    'Bandingkan tepi teks dan gambar yang memenuhi layar.|Compare the text column to the full-width image.',
    'Artikel perjalanan memberi kesan luas sambil menjaga panjang baris.|Travel writing can convey scale and keep readable line lengths.',
    'Lebar 100vw sering mengabaikan bilah gulir.|A 100vw image may ignore the scrollbar.',
    'Taruh gambar di dalam kolom artikel.|Place imagery inside the reading column.',
    (t) => ({
      assets: ['valley.webp'],
      html: `<main><h1>${t('Rona pagi', 'Morning light')}</h1>${lake(t)}<p>${t('Garis batas air memanjang hingga kaki bukit. Jalur di sebelah timur baru terlihat setelah kabut menghilang.', 'The waterline stretches to the foothills. The eastern trail appears only once the mist lifts.')}</p></main>`,
      css:
        warm +
        `main{width:100%;display:grid;grid-template-columns:1fr min(100% - 2rem,24rem) 1fr}main>*{grid-column:2}img{grid-column:1/-1;width:100%;height:46svh;object-fit:cover;margin-bottom:1rem}`,
    }),
  ),
  guide(
    'G06',
    'press',
    'compare',
    'Bandingkan paket kelas|Compare course packages',
    'Pilih satu kelas untuk menyorot seluruh kolomnya.|Select a class to highlight its entire column.',
    'Baris sejajar memudahkan perbandingan manfaat tiap kelas.|Aligned rows make class benefits easy to compare.',
    'Tabel lebar sulit dipindai saat memuat belasan paket.|Tables become hard to scan with dozens of options.',
    'Bandingkan dua pilihan yang dipilih pengguna.|Compare two user-selected options.',
    (t) => ({
      html: `<main class="stack panel"><table><thead><tr><th>${t('Kelas', 'Class')}</th><th>${t('Dasar', 'Basic')}</th><th>Studio</th></tr></thead><tbody>${[
        [t('Sesi', 'Sessions'), '4', '8'],
        [t('Lokasi', 'Location'), 'Online', 'Online'],
        [t('Ulasan', 'Reviews'), '1', '3'],
      ]
        .map(([k, a, b]) => `<tr><th scope="row">${k}</th><td>${a}</td><td>${b}</td></tr>`)
        .join(
          '',
        )}</tbody></table><label class="row">${t('Sorot', 'Highlight')} <select><option>${t('Dasar', 'Basic')}</option><option>Studio</option></select></label></main>`,
      css: `table{border-collapse:collapse;text-align:left;width:100%;table-layout:fixed}td,th{padding:.7rem .15rem;border-bottom:1px solid #c1cdd8;overflow-wrap:anywhere}th:first-child{width:38%}`,
      js: `const choose=document.querySelector("select")
 function highlight(){for(const row of document.querySelector("table").rows){
   for(const cell of row.cells)cell.style.background=cell.cellIndex===choose.selectedIndex+1?"#cbece8":""}}
 choose.onchange=highlight;highlight()`,
    }),
  ),
]
const views = (t) => [t('Draf', 'Drafts'), t('Terbit', 'Published'), t('Arsip', 'Archive')]
const names = (t) => [
  t('Sketsa awal', 'First sketch'),
  t('Danau pagi', 'Morning lake'),
  t('Catatan lama', 'Old notes'),
]
const navCss = `nav{display:flex;flex-wrap:wrap;gap:.3rem}button{background:transparent;color:var(--ink);padding:.6rem .8rem}button[aria-current=page],button[aria-selected=true]{background:#104ea4;color:white}`
export const navigation = [
  guide(
    'H01',
    'press',
    'navigate',
    'Contoh dan kode|Example and code',
    'Gunakan panah kiri dan kanan saat tab mendapat fokus.|With a tab focused, use Left and Right.',
    'Tab menghemat ruang untuk dua cara membaca objek yang sama.|Tabs fit two views of the same object in one space.',
    'Hindari tab saat informasi harus dibandingkan bersamaan.|Avoid tabs when both views must be compared at once.',
    'Tampilkan dua bagian berjudul.|Use two titled sections.',
    (t) => ({
      html: `<main class="panel stack"><nav role="tablist" aria-label="${t('Materi', 'Material')}">${[t('Contoh', 'Example'), t('Kode', 'Code')].map((s, i) => `<button id="tab${i}" role="tab" aria-selected="${!i}" aria-controls="p${i}" tabindex="${-i}">${s}</button>`).join('')}</nav><section role="tabpanel" id="p0" aria-labelledby="tab0" tabindex="0"><i></i></section><section role="tabpanel" id="p1" aria-labelledby="tab1" tabindex="0" hidden><code>i { border-radius: 50% }</code></section></main>`,
      css:
        navCss +
        `section{display:grid;place-items:center;min-height:155px}i{width:104px;height:104px;background:coral;border-radius:50%}`,
      js: `const tabs=[...document.querySelectorAll('[role=tab]')]
 function select(index){tabs.forEach((tab,i)=>{tab.setAttribute("aria-selected",String(index===i));tab.tabIndex=i===index?0:-1;document.getElementById("p"+i).hidden=i!==index});tabs[index].focus()}
 tabs.forEach((tab,i)=>{tab.onclick=()=>select(i);tab.onkeydown=event=>{
 const next={ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1}[event.key]
 if(next!==undefined){event.preventDefault();select(next)}}})`,
    }),
  ),
  guide(
    'H02',
    'press',
    'navigate',
    'Jalur koleksi|Collection path',
    'Buka tingkat induk, lalu kembali ke buku perjalanan.|Open a parent level and return to the travel book.',
    'Jejak kategori menjelaskan lokasi artikel yang dibuka langsung.|A category trail orients visitors arriving on an article.',
    'Jangan gantikan tombol kembali riwayat dengan jejak kategori.|Do not replace browser history with a category trail.',
    'Tampilkan tautan kategori induk.|Link to the immediate parent.',
    (t) => ({
      html: `<main class="panel stack"><nav aria-label="${t('Jejak kategori', 'Breadcrumb')}"></nav><h1 tabindex="-1"></h1>${button(t, t('Buka isi', 'Open child'))}</main>`,
      css:
        warm +
        `nav{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem}nav button{color:#12385b;padding:.5rem .2rem;background:transparent;font-weight:650}`,
      js: `${start}const path=${JSON.stringify([t('Koleksi', 'Collection'), t('Buku', 'Books'), t('Perjalanan', 'Travel')])},nav=document.querySelector("nav"),title=document.querySelector("h1")
 function render(depth,focus=true){nav.replaceChildren()
 path.slice(0,depth).forEach((name,i)=>{const link=document.createElement("button");link.textContent=name;link.onclick=()=>render(i);nav.append(link," / ")})
 nav.append(path[depth]);title.textContent=path[depth];go.hidden=depth===path.length-1;go.onclick=()=>render(depth+1);if(focus)title.focus()}
 render(2,false)`,
    }),
  ),
  guide(
    'H03',
    'press',
    'navigate',
    'Navigasi sisi editor|Editor navigation rail',
    'Pilih area kerja berbeda pada bilah sisi.|Choose another workspace on the rail.',
    'Layar tablet dapat memakai sisi pendek untuk tujuan yang sering diakses.|Tablets can dedicate a narrow strip to frequent destinations.',
    'Terlalu banyak tujuan membuat rel lebih panjang dari layar.|Too many destinations make the rail taller than the screen.',
    'Gunakan menu ringkas dengan teks.|Use a compact text menu.',
    (t) => ({
      html: `<main class="panel"><nav>${views(t)
        .map((s, i) => `<button aria-current="${i ? 'false' : 'page'}">${s}</button>`)
        .join('')}</nav><output>${names(t)[0]}</output></main>`,
      css:
        navCss +
        `main{display:grid;grid-template-columns:min-content 1fr;gap:1rem}nav{flex-direction:column}output{margin:auto;font-size:1.5rem;overflow-wrap:anywhere}`,
      js: `const buttons=[...document.querySelectorAll("button")]
 buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(other=>other.setAttribute("aria-current",other===b?"page":"false"));document.querySelector("output").textContent=${JSON.stringify(names(t))}[i]})`,
    }),
  ),
  guide(
    'H04',
    'press',
    'navigate',
    'Menu perjalanan|Travel destinations',
    'Beralih antara peta, waktu dan tiket melalui menu bawah.|Switch between map, time and ticket using the bottom menu.',
    'Aplikasi perjalanan menempatkan tujuan utama dekat ibu jari.|A travel app can place primary destinations within thumb reach.',
    'Hindari label panjang yang terpotong pada ponsel kecil.|Avoid labels that truncate on small phones.',
    'Gunakan daftar tujuan satu kolom.|Use a single-column destination list.',
    (t) => ({
      assets: ['ridge.webp'],
      html: `<main><div><img src="ridge.webp" alt="${t('Bukit', 'Hills')}"><output>Rinjani</output></div><nav>${[t('Peta', 'Map'), t('Waktu', 'Time'), t('Tiket', 'Ticket')].map((s, i) => `<button aria-current="${i ? 'false' : 'page'}">${s}</button>`).join('')}</nav></main>`,
      css:
        navCss +
        `main{background:white;padding:.45rem;max-width:22rem;border-radius:16px}div{position:relative}img{width:100%;border-radius:12px}output{position:absolute;bottom:.7rem;left:.7rem;background:#133551;color:white;padding:.4rem .8rem;border-radius:.6rem}nav{padding-top:.5rem}button{flex:1;padding:.45rem}`,
      js: `const links=[...document.querySelectorAll("button")]
 links.forEach((item,i)=>item.onclick=()=>{for(const link of links)link.setAttribute("aria-current",link===item?"page":"false");document.querySelector("output").textContent=["Rinjani","07:30","A · 04"][i]})`,
    }),
  ),
  guide(
    'H06',
    'press',
    'navigate',
    'Perintah gambar|Drawing commands',
    'Cari perintah dan pilih ukuran kanvas.|Find a command and choose a canvas size.',
    'Daftar perintah mempersingkat akses ke tindakan yang diingat namanya.|A palette speeds up commands users remember by name.',
    'Pemula tetap memerlukan navigasi yang terlihat.|Beginners still need visible navigation.',
    'Sediakan menu tindakan biasa.|Provide a visible actions menu.',
    (t) => ({
      html: `<main class="stack"><output>960 × 640</output>${button(t, t('Cari perintah', 'Find command'))}<dialog aria-label="${t('Perintah gambar', 'Drawing commands')}"><section class="stack"><label>${t('Ukuran kanvas', 'Canvas size')}<input type="search"></label>${[t('Persegi', 'Square'), t('Tegak', 'Portrait'), t('Mendatar', 'Landscape')].map((s) => `<button>${s}</button>`).join('')}<span hidden>${t('Tidak ada perintah', 'No commands')}</span><div><button class="soft">${t('Tutup', 'Close')}</button></div></section></dialog></main>`,
      css: `main{max-width:20rem}output{font-size:2rem;text-align:center;padding:2rem 0;background:white;border:1px dashed #24496f}dialog{border:0;border-radius:14px;width:min(92%,24rem)}dialog::backdrop{background:#142b4e80}`,
      js: `${start}const dialog=document.querySelector("dialog"),input=document.querySelector("input"),options=[...document.querySelectorAll("section>button")]
 go.onclick=()=>{dialog.showModal();input.select()}
 dialog.querySelector(".soft").onclick=()=>dialog.close()
 options.forEach((button,i)=>button.onclick=()=>{document.querySelector("output").textContent=["640 × 640","640 × 960","960 × 640"][i];dialog.close()})
 input.oninput=()=>{options.forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(input.value.trim().toLowerCase()));document.querySelector("span").hidden=options.some(b=>!b.hidden)}
 input.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();options.find(b=>!b.hidden)?.click()}}`,
    }),
  ),
  guide(
    'H07',
    'press',
    'navigate',
    'Halaman arsip|Archive pages',
    'Maju dua halaman lalu kembali ke awal.|Advance two pages then return to the start.',
    'Nomor halaman membuat arsip panjang bisa dikunjungi ulang.|Page numbers provide stable landmarks in long archives.',
    'Perubahan urutan saat berpindah dapat menggandakan hasil.|Changing order between pages can repeat results.',
    'Gunakan tombol muat lagi untuk aliran terus berubah.|Use load more for a changing feed.',
    (t) => ({
      html: `<main class="panel stack"><h2>${t('Edisi', 'Issues')}</h2><ol aria-live="polite"></ol><nav>${[1, 2, 3].map((i) => `<button>${i}</button>`).join('')}</nav></main>`,
      css: navCss + `li{padding:.6rem;border-bottom:1px solid #c6ced8}button{width:44px}`,
      js: `const list=document.querySelector("ol"),pages=[...document.querySelectorAll("button")],months=${JSON.stringify(t(['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep'], ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep']))}
 function show(index){list.start=index*3+1;list.replaceChildren(...months.slice(index*3,index*3+3).map(name=>{const li=document.createElement("li");li.textContent=name;return li}))
 pages.forEach((b,i)=>b.setAttribute("aria-current",i===index?"page":"false"))}
 pages.forEach((b,i)=>b.onclick=()=>show(i));show(0)`,
    }),
  ),
]
