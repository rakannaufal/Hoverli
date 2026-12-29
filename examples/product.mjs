import { guide, button, start, art } from './recipes.mjs'
const store = `main{max-width:28rem}img{border-radius:.6rem;object-fit:cover;width:100%}`
const poster = (t) => `<img src="ridge.webp" alt="${t('Poster punggung gunung', 'Mountain poster')}">`
export const commerce = [
  guide(
    'R04',
    'press',
    'explore',
    'Tinjauan cepat poster|Quick poster view',
    'Pilih satu poster lalu tutup detail untuk kembali ke etalase.|Choose a poster, then close its details to return to the shelf.',
    'Pembeli dapat menilai ukuran dan harga tanpa kehilangan posisi daftar.|Shoppers can check size and price without losing list position.',
    'Jangan mengganti seluruh halaman rincian untuk konfigurasi rumit.|Keep a full page for complex configuration.',
    'Gunakan tautan langsung ke detail produk.|Link directly to the product.',
    (t) => ({
      assets: art,
      html: `<main>${art.map((src, i) => `<button><img src="${src}" alt="">${i ? t('Bukit', 'Hills') : t('Danau', 'Lake')}</button>`).join('')}<dialog aria-labelledby="title"><h2 id="title"></h2><p>30 × 40 cm · Rp45.000</p><button>${t('Tutup', 'Close')}</button></dialog></main>`,
      css:
        store +
        `main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}main>button{background:white;color:var(--ink);border-radius:var(--radius);border-color:var(--line);padding:.6rem}img{height:156px;margin-bottom:.5rem}dialog{background:white;color:var(--ink);border:1px solid var(--line);max-width:90%;border-radius:var(--radius)}dialog::backdrop{background:#10121499}dialog img{height:125px}`,
      js: `const dialog=document.querySelector("dialog")
 dialog.querySelector("button").onclick=()=>dialog.close()
 for(const card of document.querySelectorAll("main>button"))card.onclick=()=>{dialog.querySelector("img")?.remove();dialog.prepend(card.querySelector("img").cloneNode());document.querySelector("h2").textContent=card.textContent;dialog.showModal()}`,
    }),
  ),
  guide(
    'R05',
    'press',
    'feedback',
    'Tambah kartu pos|Quick add postcard',
    'Tambah dua item tanpa masuk ke halaman produk.|Add two items without visiting the product page.',
    'Pembelian berulang lebih cepat saat ukuran dan jenis sudah pasti.|Quick add suits repeat purchases with fixed options.',
    'Jangan memilih varian atau menagih otomatis.|Avoid implicit variants or charges.',
    'Tawarkan tindakan lihat pilihan produk.|Offer a view-options action.',
    (t) => ({
      assets: ['ridge.webp'],
      html: `<main class="panel stack"><div class="product">${poster(t)}<b id="count" aria-hidden="true" hidden></b></div><strong>${t('Kartu pos · A6', 'Postcard · A6')}</strong><div class="row">${button(t, t('Tambah', 'Add'))}<output>0 · Rp0</output></div></main>`,
      css:
        store +
        `main{max-width:20rem}.product{position:relative}.product img{display:block;height:136px}.row{justify-content:space-between}#count{position:absolute;inset:.65rem .65rem auto auto;border:2px solid white;padding:.35rem .7rem;border-radius:var(--field);color:white;background:var(--accent);font-size:1.1rem}`,
      js: `${start}let amount=0
 const count=document.querySelector('#count')
 go.onclick=()=>{
  amount+=1
  count.hidden=false
  count.textContent='× '+amount
  document.querySelector("output").textContent=amount+" · Rp"+(amount*12000).toLocaleString("id-ID")
  go.disabled=amount===10
 }`,
    }),
  ),
  guide(
    'R06',
    'input',
    'compare',
    'Pilih cetakan|Print variant',
    'Ubah ukuran cetak dan perhatikan harga terkait.|Change the print size and inspect the price.',
    'Harga terikat varian mengurangi kejutan saat checkout.|Variant pricing prevents surprises at checkout.',
    'Jangan diam-diam beralih ke pilihan lain yang tersedia.|Do not swap to a different available option silently.',
    'Beri tabel ukuran beserta harga.|Show a size and price table.',
    (t) => ({
      assets: ['ridge.webp'],
      html: `<main class="panel stack">${poster(t)}<label>${t('Ukuran cetak', 'Print size')} <select><option>A5</option><option>A4</option><option>A3</option></select></label><output>Rp25.000</output></main>`,
      css:
        store +
        `main{max-width:20rem;justify-items:center}img{width:105px;aspect-ratio:.707}output{font-size:1.5rem}`,
      js: `document.querySelector("select").onchange=e=>{const i=e.target.selectedIndex;document.querySelector("img").style.width=[105,123,140][i]+"px";document.querySelector("output").textContent="Rp"+[25,38,50][i]+".000"}`,
    }),
  ),
  guide(
    'R12',
    'input',
    'compare',
    'Beda bahan cetak|Print differences',
    'Sembunyikan spesifikasi yang sama, kemudian tampilkan lagi.|Hide shared specifications, then bring them back.',
    'Pembeli bisa menemukan pembeda teknis di daftar panjang.|Buyers can isolate technical differences in a long list.',
    'Sebutkan jumlah informasi yang disembunyikan.|State how many properties are hidden.',
    'Jelaskan satu pembeda terpenting di atas daftar.|Highlight the main distinction above the list.',
    (t) => ({
      html: `<main class="panel stack"><label class="row"><input type="checkbox">${t('Hanya perbedaan', 'Only differences')}</label><section>${[t('Doff', 'Matte'), t('Kilap', 'Gloss')].map((n, i) => `<div><b>${n}</b><p>A4</p><p>${i ? 260 : 210} gsm</p><p>${t('Putih', 'White')}</p></div>`).join('')}</section><output></output></main>`,
      css:
        store +
        `section{display:grid;grid-template-columns:1fr 1fr;gap:.75rem}section div{background:var(--canvas);border-radius:.7rem;padding:1rem}b{display:block;margin-bottom:1rem}`,
      js: `const [a,b]=document.querySelectorAll("section div")
 document.querySelector("input").onchange=e=>{let hidden=0;Array.from(a.children).forEach((x,i)=>{const y=b.children[i];x.hidden=y.hidden=e.target.checked&&x.textContent===y.textContent;if(x.hidden)hidden++})
 document.querySelector("output").textContent=hidden+" ${t('spesifikasi disembunyikan', 'specifications hidden')}"}`,
    }),
  ),
]
const chat = `main{max-width:25rem}p{background:var(--canvas);color:var(--ink);border-radius:14px 14px 14px 2px;padding:.9rem;max-width:85%;overflow-wrap:anywhere}output{overflow-wrap:anywhere}.mine{margin-inline-start:auto;background:var(--second);color:var(--accent-hover);border-radius:14px 14px 2px 14px}`
const question = (t) => t('Versi mana yang kita pilih?', 'Which version should we choose?')
export const collaboration = [
  guide(
    'S01',
    'press',
    'navigate',
    'Kotak percakapan|Conversation inbox',
    'Buka percakapan dan amati penanda belum dibaca.|Open a thread and observe its unread marker.',
    'Daftar ringkas membantu memprioritaskan balasan yang tertunda.|Compact threads help prioritize outstanding replies.',
    'Jangan gunakan warna saja untuk membedakan pesan baru.|Use more than color to distinguish new messages.',
    'Kelompokkan pesan baru dalam bagian sendiri.|Group unread messages under a heading.',
    (t) => ({
      html: `<main class="panel stack">${[t('Tim desain', 'Design team'), t('Tim editor', 'Editorial team')].map((s) => `<button class="row">${s}<small>${t('Baru', 'New')}</small></button>`).join('')}<output></output></main>`,
      css:
        chat +
        `.row{justify-content:space-between;text-align:left;background:var(--canvas);color:var(--ink)}small{border:1px solid;border-radius:24px;padding:.2rem .5rem}`,
      js: `const replies=${JSON.stringify([question(t), t('Naskah sudah direvisi.', 'The copy has been revised.')])}
 document.querySelectorAll("button").forEach((button,i)=>button.onclick=()=>{button.querySelector("small").hidden=true;document.querySelector("output").textContent=replies[i]})`,
    }),
  ),
  guide(
    'S05',
    'press',
    'explain',
    'Balasan dengan kutipan|Quoted reply',
    'Pilih pertanyaan yang akan dikutip, lalu kirim jawaban simulasi.|Choose a question to quote, then send a simulated reply.',
    'Kutipan menjaga konteks jawaban singkat dalam percakapan panjang.|Quoting keeps a brief response in context in a long thread.',
    'Hindari menyalin informasi sensitif ke percakapan lain.|Avoid copying sensitive information to a different thread.',
    'Gunakan balasan dalam utas terpisah.|Reply within a separate thread.',
    (t) => ({
      html: `<main class="panel stack">${[t('Pakai biru?', 'Use blue?'), t('Rilis besok?', 'Release tomorrow?')].map((s) => `<button class="soft">${s}</button>`).join('')}<aside hidden><blockquote></blockquote>${button(t, t('Balas “Ya”', 'Reply “Yes”'))}</aside><output hidden class="mine"></output></main>`,
      css:
        chat +
        `.panel{background:var(--paper) var(--texture) center/100% 100% no-repeat}.soft{justify-self:start;gap:.65rem;border-color:var(--line);border-radius:var(--field) var(--field) var(--field) .4rem}.soft::before{content:"";width:.5rem;height:.5rem;border-radius:50%;background:var(--contour-blue)}.soft:hover,.soft:focus-visible{border-color:var(--accent)}blockquote{border-inline-start:3px solid var(--accent);margin:0 0 .5rem;padding-inline-start:.6rem}.mine{padding:.75rem}`,
      js: `${start}const aside=document.querySelector("aside"),quote=document.querySelector("blockquote"),out=document.querySelector("output")
 for(const b of document.querySelectorAll(".soft"))b.onclick=()=>{aside.hidden=false;quote.textContent=b.textContent;out.hidden=true;go.focus()}
 go.onclick=()=>{out.textContent="“"+quote.textContent+"” · ${t('Ya', 'Yes')}";out.hidden=false;aside.hidden=true;document.querySelector(".soft").focus()}`,
    }),
  ),
  guide(
    'S06',
    'press',
    'feedback',
    'Reaksi pada pesan|Message reactions',
    'Tekan satu reaksi lalu tekan kembali untuk menariknya.|Press a reaction, then press again to retract it.',
    'Persetujuan singkat bisa terlihat tanpa menambah banyak pesan.|A quick agreement needs no additional message.',
    'Jangan perlakukan reaksi sebagai persetujuan kontrak.|Reactions are not contractual consent.',
    'Berikan pilihan balas dengan teks.|Offer a text reply.',
    (t) => ({
      html: `<main class="panel"><p>${t('Versi kedua siap ditinjau.', 'Version two is ready for review.')}</p><div class="row">${[t('Suka', 'Like'), t('Setuju', 'Agree')].map((s) => `<button aria-pressed="false">${s} <span>0</span></button>`).join('')}</div></main>`,
      css:
        chat +
        `button[aria-pressed=false]{background:#fff;color:var(--ink);border:1px solid var(--line)}span{font-variant-numeric:tabular-nums}`,
      js: `for(const b of document.querySelectorAll("button"))b.onclick=()=>{const pressed=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",String(pressed));b.querySelector("span").textContent=pressed?"1":"0"}`,
    }),
  ),
]
