import { guide, button, start } from './recipes.mjs'
const modal = `dialog{padding:1.5rem;background:white;border:1px solid var(--line);border-radius:16px;color:var(--ink);max-width:calc(100% - 1rem)}dialog::backdrop{background:#10121480}main{max-width:24rem}`
const prompt = (t, text) => `<button class="soft">${text || t('Tutup', 'Close')}</button>`
const open = `const dialog=document.querySelector("dialog")
 for(const button of dialog.querySelectorAll("button"))button.onclick=()=>dialog.close(button.value)
 const trigger=document.querySelector("#go")
 trigger.onclick=()=>{
  // WebKit does not always focus buttons on pointer clicks. Give the dialog a return target.
  trigger.focus({preventScroll:true})
  dialog.showModal()
 }`
const layout = `main{width:min(100% - 2rem,25rem)}output{display:block}label{line-height:1.6}`
const check = `input:is([type=radio],[type=checkbox]){width:20px;margin:0}fieldset{min-width:0;border:1px solid var(--line);border-radius:16px;background:white}`
export const overlays = [
  guide(
    'I01',
    'press',
    'explain',
    'Isi bab kelas|Course chapters',
    'Buka bab kedua, lalu kembali ke bab pertama.|Open chapter two, then return to the first.',
    'Bab kursus dapat ditelusuri dari judulnya dahulu.|Course headings let students scan the syllabus first.',
    'Jangan sembunyikan tenggat penting di dalam panel tertutup.|Keep important deadlines visible outside collapsed panels.',
    'Biarkan seluruh isi terbuka dengan subjudul.|Show all content with subheadings.',
    (t) => ({
      html: `<main class="panel">${[
        [
          t('Garis', 'Lines'),
          t('Gambar tiga kurva dari titik awal yang sama.', 'Draw three curves from the same origin.'),
        ],
        [
          t('Ruang', 'Space'),
          t(
            'Ubah jarak antar garis tanpa mengubah lebarnya.',
            'Adjust line spacing without changing the stroke.',
          ),
        ],
        [t('Warna', 'Color'), t('Tambahkan satu warna penanda.', 'Add one accent color.')],
      ]
        .map(
          ([title, text], i) =>
            `<details name="chapter" ${i ? '' : 'open'}><summary>0${i + 1} · ${title}</summary><p>${text}</p></details>`,
        )
        .join('')}</main>`,
      css: `summary{cursor:pointer;min-height:48px;padding-block:.75rem;font-weight:bold}details+details{border-top:1px solid var(--line)}p{padding-bottom:1rem;color:var(--ink)}`,
    }),
  ),
  guide(
    'I02',
    'press',
    'prevent',
    'Konfirmasi tema|Confirm theme',
    'Pratinjau perubahan, lalu batalkan atau terapkan.|Preview a change and cancel or apply it.',
    'Dialog mengikat satu keputusan penting ke objek yang sedang diubah.|A dialog ties one important decision to its target.',
    'Jangan meminta konfirmasi setiap perubahan kecil yang mudah dibalik.|Avoid confirming every easily reversible edit.',
    'Tampilkan opsi urungkan setelah perubahan.|Offer undo after the change.',
    (t) => ({
      html: `<main class="panel stack"><h2>${t('Ruang baca', 'Reading room')}</h2>${button(t, t('Ganti warna', 'Switch colors'))}<dialog aria-labelledby="heading"><h2 id="heading">${t('Terapkan warna baru?', 'Apply new colors?')}</h2><div class="row"><button class="soft" value="cancel">${t('Batal', 'Cancel')}</button><button value="yes">${t('Terapkan', 'Apply')}</button></div></dialog></main>`,
      css: modal + `body.alt{background:var(--ink)}.alt main{background:var(--canvas)}`,
      js: `${open}
 dialog.onclose=()=>{if(dialog.returnValue==="yes")document.body.classList.toggle("alt");dialog.returnValue=""}`,
    }),
  ),
  guide(
    'I03',
    'press',
    'explore',
    'Pilihan tinta|Ink picker',
    'Buka palet, pilih satu tinta, lalu lihat hasilnya.|Open the palette and select an ink.',
    'Pemilihan warna membutuhkan akses ke hasil tanpa menghalangi seluruh area.|A popover keeps the result visible while choosing a color.',
    'Kontrol yang harus selalu dicapai perlu tetap di luar popover.|Keep persistent controls outside a popover.',
    'Tampilkan warna sebagai pilihan radio.|Show colors as radio choices.',
    (t) => ({
      html: `<main class="panel stack"><h1><svg viewBox="0 0 320 100" role="img" aria-label="${t('Rimba', 'Canopy')}"><text x="160" y="76" text-anchor="middle" fill="#101214">${t('Rimba', 'Canopy')}</text></svg></h1><button popovertarget="palette">${t('Pilih tinta', 'Choose ink')}</button><div id="palette" popover><div class="row">${[t('Biru', 'Blue'), t('Hijau', 'Green'), t('Merah', 'Red')].map((n, i) => `<button><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="8" fill="${['#183f91', '#13644f', '#992035'][i]}"/></svg>${n}</button>`).join('')}</div></div></main>`,
      css:
        layout +
        `h1{margin:0}text{font:700 80px var(--display)}#palette{background:white;max-width:90%;border:1px solid var(--line);padding:1rem;border-radius:var(--radius)}#palette button{display:flex;gap:.5rem;align-items:center}`,
      js: `const palette=document.querySelector("#palette")
 for(const b of palette.querySelectorAll("button"))b.onclick=()=>{document.querySelector("text").setAttribute("fill",b.querySelector("circle").getAttribute("fill"));palette.hidePopover()}`,
    }),
  ),
  guide(
    'I04',
    'focus',
    'explain',
    'Keterangan tombol|Button hint',
    'Fokuskan ikon untuk membaca keterangan. Tutup dengan Escape.|Focus the icon for a hint. Dismiss with Escape.',
    'Keterangan singkat memperjelas ikon pada bilah alat.|A short hint explains a toolbar icon.',
    'Jangan menaruh perintah atau tautan di dalam tooltip.|Keep actions and links out of tooltips.',
    'Beri label teks yang selalu terlihat.|Use an always-visible text label.',
    (t) => ({
      html: `<main><div><button id="go" aria-label="${t('Lihat ukuran', 'View size')}" aria-describedby="hint">↔</button><span id="hint" role="tooltip" hidden>${t('Lihat ukuran', 'View size')}</span></div><output></output></main>`,
      css: `main{display:grid;place-items:center;gap:1rem}div{position:relative}button{font-size:1.6rem;background:white;color:var(--ink)}span{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;bottom:100%;background:var(--ink);color:white;border-radius:8px;padding:.5rem}`,
      js: `${start}const group=go.parentElement,hint=document.querySelector("span")
 go.onfocus=group.onpointerenter=()=>hint.hidden=false
 group.onpointerleave=()=>{if(document.activeElement!==go)hint.hidden=true}
 go.onblur=()=>hint.hidden=true
 document.onkeydown=e=>{if(e.key==="Escape")hint.hidden=true}
 go.onclick=()=>{hint.hidden=true;document.querySelector("output").textContent="1280 × 720 px"}`,
    }),
  ),
  guide(
    'I05',
    'press',
    'organize',
    'Urutkan nilai|Sort values',
    'Buka lembar bawah dan pilih urutan nilai.|Open the bottom sheet and choose the order.',
    'Lembar bawah membuat pilihan pendek mudah dijangkau pada ponsel.|A short bottom sheet is easy to reach on mobile.',
    'Hindari lapisan bertingkat dengan area gulir bersaing.|Avoid stacked sheets with competing scroll areas.',
    'Gunakan menu pilih bawaan perangkat.|Use a native select control.',
    (t) => ({
      html: `<main class="panel stack"><output>48 · 15 · 32</output>${button(t, t('Urutkan', 'Sort'))}<dialog aria-labelledby="title"><h2 id="title">${t('Urutan', 'Sort order')}</h2><div class="stack"><button value="1">${t('Terkecil dulu', 'Smallest first')}</button><button value="-1">${t('Terbesar dulu', 'Largest first')}</button><button class="soft" value="">${t('Batal', 'Cancel')}</button></div></dialog></main>`,
      css:
        modal +
        `dialog{width:min(100%,32rem);margin:auto auto 0;border-radius:20px 20px 0 0;padding-bottom:max(1rem,env(safe-area-inset-bottom))}output{font-size:2rem}`,
      js: `${open}
 dialog.onclose=()=>{if(dialog.returnValue)document.querySelector("output").textContent=[48,15,32].sort((a,b)=>(a-b)*Number(dialog.returnValue)).join(" · ");dialog.returnValue=""}`,
    }),
  ),
  guide(
    'I07',
    'press',
    'explore',
    'Lihat foto penuh|Full photo view',
    'Pilih gambar untuk melihat lanskap tanpa potongan.|Choose the image to see the full landscape.',
    'Gambar kecil memberi konteks sebelum orang memeriksa detail.|A thumbnail gives context before inspection.',
    'Jangan menyembunyikan keterangan hanya saat gambar dibuka.|Keep captions available with enlarged imagery.',
    'Tautkan gambar dengan resolusi lebih tinggi.|Link to a larger image.',
    (t) => {
      const label = t('Gunung di sisi danau', 'Mountain by the lake')
      return {
        assets: ['ridge.webp'],
        html: `<main><button id="go" aria-label="${t('Perbesar', 'Enlarge')}"><img src="ridge.webp" alt="${label}"></button><p>${label}</p><dialog aria-label="${label}"><img src="ridge.webp" alt="${label}"><div class="row">${label} ${prompt(t)}</div></dialog></main>`,
        css:
          modal +
          `main{display:grid;justify-items:center;gap:.6rem}#go{padding:0;overflow:hidden}#go img{width:160px;height:160px;object-fit:cover}dialog{background:white;color:var(--ink);padding:1rem}dialog img{max-height:66svh;object-fit:contain}dialog .row{padding-top:.5rem;justify-content:space-between}`,
        js: open,
      }
    },
  ),
]
export const forms = [
  guide(
    'J02',
    'input',
    'navigate',
    'Stasiun tujuan|Destination station',
    'Ketik Ban atau Yog lalu pilih saran stasiun.|Type Ban or Yog and choose a station.',
    'Saran stasiun mengurangi kesalahan ejaan saat mencari rute.|Station suggestions reduce route spelling errors.',
    'Datalist masih mengizinkan teks lain, jadi validasi pilihan saat dibutuhkan.|A datalist permits free text, so validate when a match is required.',
    'Gunakan pilihan tetap bila daftar sangat singkat.|Use a fixed select for a very short list.',
    (t) => ({
      html: `<main class="panel stack"><label>${t('Stasiun', 'Station')}<input list="places" placeholder="Bandung"></label><datalist id="places"><option>Bandung</option><option>Banjar</option><option>Yogyakarta</option><option>Solo Balapan</option></datalist><output></output></main>`,
      css: layout,
      js: `const field=document.querySelector("input"),names=Array.from(field.list.options,x=>x.value)
 field.oninput=()=>document.querySelector("output").textContent=!field.value?"":names.includes(field.value)?"${t('Stasiun dipilih', 'Station selected')}":"${t('Pilih dari saran stasiun.', 'Choose a suggested station.')}"`,
    }),
  ),
  guide(
    'J03',
    'press',
    'compare',
    'Periode laporan|Report interval',
    'Pilih periode dan bandingkan total pembaca.|Select an interval to compare reader totals.',
    'Pilihan eksklusif pendek bisa dibandingkan dalam satu baris.|A few exclusive choices are visible together.',
    'Hindari untuk belasan periode atau pilihan ganda.|Avoid for many intervals or multi-selection.',
    'Gunakan daftar pilihan dengan label lengkap.|Use a select with full labels.',
    (t) => ({
      html: `<main class="panel stack"><fieldset class="row"><legend>${t('Periode', 'Period')}</legend>${[t('Hari', 'Day'), t('Pekan', 'Week'), t('Bulan', 'Month')].map((s, i) => `<label><input type="radio" name="period" value="${[18, 124, 506][i]}" ${i ? '' : 'checked'}><span>${s}</span></label>`).join('')}</fieldset><output>18</output>${t('pembaca', 'readers')}</main>`,
      css:
        layout +
        `fieldset{border:0;min-width:0;padding:0}label{position:relative;cursor:pointer}span{display:block;padding:.7rem;background:var(--line);border-radius:8px}input{opacity:0;position:absolute;width:100%;margin:0}input:checked+span{background:var(--ink);color:white}input:focus-visible+span{outline:3px solid var(--ink);outline-offset:3px}output{font-size:2.4rem}`,
      js: `document.onchange=e=>document.querySelector("output").textContent=e.target.value`,
    }),
  ),
  guide(
    'J06',
    'input',
    'prevent',
    'Panjang profil|Profile length',
    'Tulis bio singkat dan lihat sisa karakter.|Write a bio and watch the remaining count.',
    'Batas terlihat sebelum menyimpan ringkasan profil.|A visible limit helps edit profile summaries before saving.',
    'Emoji terdiri dari beberapa unit kode, hitung karakter yang terbaca.|Emoji may span several code units. Count visible characters.',
    'Berikan umpan balik saat melewati batas.|Give feedback only when the limit is exceeded.',
    (t) => ({
      html: `<main class="panel stack"><label>${t('Bio contoh', 'Sample bio')}<textarea rows="3" aria-describedby="count" maxlength="256"></textarea></label><output id="count">0 / 40</output></main>`,
      css: layout + `output{text-align:right}`,
      js: `const field=document.querySelector("textarea"),out=document.querySelector("output"),splitter=new Intl.Segmenter(undefined,{granularity:"grapheme"})
 field.oninput=()=>{const n=[...splitter.segment(field.value)].length
 out.textContent=n+" / 40"+(n>40?" · ${t('Terlalu panjang', 'Too long')}":"")
 field.setAttribute("aria-invalid",String(n>40));out.classList.toggle("error",n>40)}`,
    }),
  ),
  guide(
    'J08',
    'press',
    'prevent',
    'Tiket per orang|Ticket count',
    'Tambah hingga empat tiket lalu kurangi kembali.|Add up to four tickets then decrease the count.',
    'Stepper membatasi pemesanan kecil tanpa membuka papan ketik.|A stepper restricts small orders without opening the keyboard.',
    'Hindari bila pengguna memesan ratusan unit.|Avoid for orders with hundreds of units.',
    'Gunakan input angka dengan batas minimum dan maksimum.|Use number input with minimum and maximum values.',
    (t) => ({
      html: `<main class="panel stack"><h2>${t('Tiket acara', 'Event tickets')}</h2><div class="row"><button disabled aria-label="${t('Kurangi', 'Decrease')}">−</button><output>1</output><button aria-label="${t('Tambah', 'Increase')}">+</button></div><p>${t('Maksimal 4 tiket', 'Up to 4 tickets')}</p></main>`,
      css:
        layout +
        `.row{justify-content:space-between}output{font-size:2.2rem}button{width:48px;padding:.5rem;font-size:1.4rem}`,
      js: `const [minus,plus]=document.querySelectorAll("button"),n=document.querySelector("output")
 function update(step){n.value=String(Math.max(1,Math.min(4,Number(n.value)+step)));minus.disabled=n.value==="1";plus.disabled=n.value==="4"}
 minus.onclick=()=>update(-1);plus.onclick=()=>update(1)`,
    }),
  ),
  guide(
    'J09',
    'press',
    'organize',
    'Daftar penumpang|Passenger fields',
    'Tambahkan dan hapus penumpang simulasi.|Add and remove sample passengers.',
    'Grup yang bisa diulang menjaga formulir tetap singkat untuk pelancong tunggal.|Repeatable fields keep a solo traveler’s form short.',
    'Jangan hapus data baris lain ketika memperbarui nomor.|Keep other entries intact when changing the order.',
    'Tawarkan jumlah penumpang di awal.|Ask for the count up front.',
    (t) => ({
      html: `<main class="panel stack"><div class="stack"></div>${button(t, t('Tambah penumpang', 'Add passenger'))}</main>`,
      css: layout + check + `.row label{flex:1;min-width:8rem}.row{align-items:end}`,
      js: `${start}const list=document.querySelector("div");let serial=0
 function add(focus){
 const row=document.createElement("section"),label=document.createElement("label"),field=document.createElement("input"),remove=document.createElement("button")
 row.className="row";label.textContent="${t('Penumpang', 'Passenger')} "+(++serial)
 field.placeholder="${t('Nama rekaan', 'Fictional name')}";field.autocomplete="off"
 label.append(field);row.append(label);list.append(row)
 if(serial>1){remove.textContent="${t('Hapus', 'Remove')}";remove.setAttribute("aria-label",remove.textContent+" "+label.textContent)
 remove.onclick=()=>{row.remove();go.disabled=false;go.focus()};row.append(remove)}
 go.disabled=list.children.length>=4;if(focus)field.focus()
 }
 go.onclick=()=>add(true);add(false)`,
    }),
  ),
]
