import { specimen, limits, palette, pick, replay, diagramGround } from './studio.mjs'
const text = '<span id="typed"></span>'
const code = '.stage{background:' + diagramGround + ';color:var(--accent)}'
const search =
  'article{font-size:1.35rem;min-width:min(100%,18rem)}section{padding:.7rem .9rem;background:var(--soft);border-radius:var(--field)}aside{font-size:.96rem;margin-top:.8rem;color:var(--sea)}'
function typed(id, title, where, why, strings, markup, style, update = '', component = 'text') {
  const result = strings.at(-1).replaceAll(/\^\d+/g, '')
  return specimen({
    id,
    component,
    topic: component === 'search' ? 'input' : component === 'message' ? 'status' : 'type',
    title,
    where,
    reason: why,
    task: 'Ikuti perubahan teks sampai baris terakhir.|Watch the text change through the last line.',
    result:
      'Teks berakhir dengan “' +
      result.split('|')[0] +
      '”.|The final text reads “' +
      result.split('|')[1] +
      '”.',
    advice: limits.type,
    make(t) {
      const lines = strings.map((s) => pick(t, s))
      return {
        engine: 'typedjs',
        technique: 'Typed.js · ' + (lines.length > 1 ? 'smartBackspace' : 'typeSpeed'),
        html: `<main><div class="stage" role="img" aria-label="${pick(t, why)}"><article aria-hidden="true">${markup(t)}</article></div>${replay(t)}</main>`,
        css:
          palette +
          'article{font-size:clamp(1.25rem,5vw,1.8rem);font-weight:650;line-height:1.38;letter-spacing:-.025em;overflow-wrap:anywhere}article small{color:inherit;margin-bottom:.65rem}#typed{white-space:pre-wrap}.typing #typed::after{content:"";display:inline-block;width:2px;height:.96em;margin-left:2px;background:currentColor;vertical-align:-.07em}' +
          style,
        js: `const field=document.querySelector('#typed')
const stage=document.querySelector('.stage')
const lines=${JSON.stringify(lines)}
const finalText=${JSON.stringify(pick(t, result))}
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let stop
function render(){
 const value=field.textContent
 const aside=document.querySelector('aside')
 ${update}
}
field.textContent=finalText
render()
setupPlayback(()=>new Promise(resolve=>{
 stop?.()
 if(reduced.matches){resolve();return}
 field.textContent=''
 render()
 const observer=new MutationObserver(render)
 observer.observe(field,{childList:true})
 stage.classList.add('typing')
 const instance=new Typed(field,{strings:lines.slice(),contentType:'null',typeSpeed:34,backSpeed:16,backDelay:260,startDelay:90,smartBackspace:true,showCursor:false,autoInsertCss:false,onComplete:finish})
 function finish(){
  observer.disconnect()
  instance.destroy()
  field.textContent=finalText
  stage.classList.remove('typing')
  render()
  stop=undefined
  resolve()
 }
 stop=finish
}))
reduced.addEventListener('change',()=>stop?.())
addEventListener('pagehide',()=>stop?.(),{once:true})`,
      }
    },
  })
}
const field = (head) => (t) => `<small>${pick(t, head)}</small><section>${text}</section><aside></aside>`
export const typing = [
  typed(
    'd15b',
    'Koreksi nama berkas|Filename correction',
    'Panduan penamaan berkas|File naming tutorial',
    'Nama tetap terlihat selama ekstensi diganti.|The filename stays in place while the extension changes.',
    ['poster.jpg|poster.jpg', 'poster.webp|poster.webp'],
    (t) => `<small>${t('Ekspor', 'Export')}</small>${text}`,
    code,
  ),
  typed(
    'd15c',
    'Judul dua bahasa|Bilingual headline',
    'Perkenalan bahasa|Language introduction',
    'Kata pertama terhapus sebelum padanannya muncul.|The first word clears before its translation appears.',
    ['Hello|Halo', 'Halo|Hello'],
    () => `<div class="big">${text}</div><aside></aside>`,
    'article{text-align:center}.big{font-size:3rem;color:var(--sea)}aside{font-size:1rem;margin-top:.5rem}',
    'aside.textContent=value==="Hello"?"EN":value==="Halo"?"ID":""',
  ),
  typed(
    'd37a',
    'Menunggu balasan|Waiting for a reply',
    'Pesan singkat|Instant messages',
    'Tiga titik muncul bertahap tanpa menggeser nama pengirim.|Three dots arrive in sequence without shifting the sender.',
    ['.^200.^200.^250|.^200.^200.^250'],
    () => `<div class="line"><strong>Rani</strong><section>${text}</section></div>`,
    'section{width:4rem;background:var(--soft);text-align:left;padding:0 .7rem .45rem;border-radius:1rem 1rem 1rem 0;color:var(--blue);letter-spacing:.08em}#typed::after{display:none!important}',
    '',
    'message',
  ),
  typed(
    'd38a',
    'Posisi sisip|Insertion point',
    'Contoh editor teks|Text editing tutorial',
    'Kursor berkedip saat jeda dan mengikuti kata berikutnya.|The caret blinks during the pause and moves with the next word.',
    ['Halo^820 Rani|Hello^820 Rani'],
    field('Catatan|Note'),
    search +
      '@keyframes blink{50%{opacity:0}}.typing #typed::after{animation:blink .55s steps(1) infinite}',
  ),
  typed(
    'd02a',
    'Pengumuman bertahap|Staged announcement',
    'Papan keberangkatan|Departure board',
    'Tujuan muncul sebelum waktu keberangkatan.|The destination appears before the departure time.',
    ['Solo^360   09:45|Solo^360   09:45'],
    field('KA 102 · Gambir|Train 102 · Gambir'),
    code + 'section{color:var(--butter);border-block:1px solid var(--sea);padding-block:.55rem}',
  ),
  typed(
    'd64a',
    'Digit sejajar|Aligned digits',
    'Pembacaan meter|Meter readings',
    'Lebar karakter tetap mempertahankan posisi desimal.|Fixed character widths align the decimal places.',
    ['001.05|001.05', '118.90|118.90'],
    () => `<small>kWh</small><div>010.65</div><div>${text}</div>`,
    code + 'article>div{letter-spacing:.1em}article>div:first-of-type{color:var(--muted)}',
  ),
  typed(
    'd76a',
    'Arah tulisan Arab|Arabic direction',
    'Antarmuka multibahasa|Multilingual interface',
    'Huruf tersambung dan baris tumbuh dari kanan.|Letters join as the line grows from the right.',
    ['صباح الخير|صباح الخير'],
    (t) => `<small>${t('Selamat pagi', 'Good morning')}</small><div lang="ar" dir="rtl">${text}</div>`,
    'article{width:88%;text-align:right;font-size:2.2rem}article div{border-right:4px solid var(--sea);padding-inline-start:.55rem;letter-spacing:normal}',
  ),
  typed(
    'd83a',
    'Denah teks|Text floor plan',
    'Diagram sederhana|Plain text diagram',
    'Spasi dan baris baru menjaga kolom tetap sejajar.|Spaces and line breaks preserve column alignment.',
    ['A   B   C\n01  02  03\n04  05  06|A   B   C\n01  02  03\n04  05  06'],
    () => `<pre>${text}</pre>`,
    code +
      'pre{font-family:var(--display);margin:0;font-size:1.25rem;padding:1rem;border:1px dashed var(--sky);border-radius:var(--field)}',
  ),
  typed(
    'd86a',
    'Kode dalam kalimat|Inline code',
    'Petunjuk terminal|Terminal instructions',
    'Perintah terpisah secara visual dari kalimat pengantar.|The command is visually distinct from the surrounding sentence.',
    ['npm run dev|npm run dev'],
    (t) => `${t('Jalankan', 'Run')} <code>${text}</code>`,
    'article{font-size:1.12rem}code{font-family:var(--display);display:inline-block;background:var(--soft);color:var(--sea);padding:.25rem .6rem;border-radius:.4rem}',
  ),
  typed(
    'd94a',
    'Nomor baris|Line numbers',
    'Editor kode|Code editor',
    'Nomor ditambahkan saat baris baru dibuat.|A number appears with each new line.',
    ['a = 4\nb = 6\na + b|a = 4\nb = 6\na + b'],
    () => `<aside></aside><div>${text}</div>`,
    code +
      'article{display:flex;gap:.8rem;width:65%;font-size:1.2rem;min-height:6rem}aside{white-space:pre;color:var(--sky);padding-right:.65rem;border-right:1px solid var(--sea)}',
    'aside.textContent=value.split("\\n").map((_,i)=>i+1).join("\\n")',
  ),
  typed(
    'd70a',
    'Judul terpotong|Truncated title',
    'Pustaka dokumen|Document library',
    'Judul panjang dibatasi satu baris dengan tanda elipsis.|An ellipsis keeps the title on one line.',
    ['Laporan perjalanan ke Bali|Travel report from Bali'],
    (t) => `<small>${t('Dokumen', 'Documents')}</small><div>${text}</div>`,
    'article{width:12rem}article div{white-space:nowrap;text-overflow:ellipsis;overflow:hidden;font-size:1.25rem}#typed{white-space:nowrap}',
  ),
  typed(
    's02a',
    'Pesan masuk|Incoming message',
    'Percakapan singkat|Chat preview',
    'Gelembung melebar mengikuti pesan lalu membungkus ke baris baru.|The bubble grows with the message and wraps to a new line.',
    ['Sampai di stasiun!|At the station now!'],
    () => `<small>Mira</small><section>${text}</section>`,
    'article{width:80%;font-size:1.2rem}section{width:fit-content;max-width:9.5rem;background:var(--second);color:var(--ink);padding:.6rem 1rem;border-radius:1rem 1rem 1rem 0}',
    '',
    'message',
  ),
  typed(
    's09a',
    'Batas pesan|Message limit',
    'Komposer pesan|Message composer',
    'Sisa karakter berkurang selama pesan disusun.|The remaining character count decreases as the message grows.',
    ['Sampai besok!|See you soon!'],
    field('Draf pesan|Message draft'),
    search + 'aside{text-align:right;font-variant-numeric:tabular-nums}',
    'aside.textContent=(20-value.length)+" / 20"',
    'message',
  ),
  typed(
    'j05a',
    'Format tanggal|Date mask',
    'Formulir tanggal|Date field',
    'Pemisah tetap terlihat saat angka mengisi kolom.|Separators stay in place as digits fill the field.',
    ['17082026|17082026'],
    field('Tanggal|Date'),
    search + 'section{display:none}article aside{font:600 1.8rem var(--display)}',
    'aside.textContent=value.padEnd(8,"_").replace(/(..)(..)(....)/,"$1 / $2 / $3")',
    'field',
  ),
  typed(
    'k58a',
    'Pelengkapan kota|City completion',
    'Isian tujuan|Destination field',
    'Saran memudar saat awalan semakin lengkap.|The suggested suffix shrinks as the prefix grows.',
    ['Ban^430dung|Ban^430dung'],
    (t) =>
      `<small>${t('Tujuan', 'Destination')}</small><section>${text}<span class="suffix"></span></section>`,
    search + '.suffix{color:var(--ink)}section{display:flex}',
    'document.querySelector(".suffix").textContent="Bandung".slice(value.length)',
    'search',
  ),
  typed(
    'k16a',
    'Awalan kota|City prefix',
    'Pemilih kota|City picker',
    'Hanya kota yang diawali huruf yang diketik yang tersisa.|Only cities beginning with the typed prefix remain.',
    ['B^300a^300n|B^300a^300n'],
    field('Kota|City'),
    search,
    'aside.textContent=["Bogor","Bandung","Banjar","Batam","Solo"].filter(city=>city.startsWith(value)).join(" · ")',
    'search',
  ),
  typed(
    'k60a',
    'Saran ejaan|Spelling suggestion',
    'Koreksi pencarian|Search correction',
    'Saran muncul setelah salah ketik lalu hilang setelah koreksi.|The suggestion appears for a typo and clears after correction.',
    ['Jakrta^360|Jakrta^360', 'Jakarta|Jakarta'],
    field('Stasiun|Station'),
    search + 'aside{min-height:1.5rem}',
    'aside.textContent=value==="Jakrta"?"Jakarta?":value==="Jakarta"?"Gambir · Pasar Senen":""',
    'search',
  ),
  typed(
    'k65a',
    'Jumlah hasil|Result count',
    'Pencarian kode warna|Color lookup',
    'Jumlah dan sampel warna berubah bersama saat kode bertambah.|The total and swatches change together as the code grows.',
    ['#|#', '#1|#1', '#13|#13'],
    field('Warna|Color'),
    search + 'aside{display:flex;gap:6px;align-items:center}i{width:22px;height:22px;border-radius:50%}',
    'const hits=["#132033","#095f92","#135dae","#89aaff","#14532d"].filter(code=>code.startsWith(value));aside.textContent=hits.length+" / 5";for(const code of hits){const swatch=document.createElement("i");swatch.style.background=code;aside.append(swatch)}',
    'search',
  ),
  typed(
    'k77a',
    'Jeda pencarian|Search debounce',
    'Pencarian bandara|Airport search',
    'Hasil hanya diperbarui setelah jeda mengetik.|Results update only after typing pauses.',
    ['D^400PS^450|D^400PS^450'],
    field('Bandara|Airport'),
    search + 'aside{min-height:1.5rem}',
    'clearTimeout(render.timer);const filter=()=>{aside.textContent=["DPS · Bali","DOH · Doha","DUB · Dublin"].filter(s=>s.startsWith(value)).join(" / ")};if(value===finalText&&!stage.classList.contains("typing"))filter();else render.timer=setTimeout(filter,240)',
    'search',
  ),
  typed(
    'k13a',
    'Temukan kata|Find in page',
    'Penelusuran naskah|Document search',
    'Sorotan mengikuti bagian kata yang cocok.|Highlighting follows the matching substring.',
    ['pa^250gi|mo^250rning'],
    (t) =>
      `<small>${t('Cari', 'Find')}</small><section>${text}</section><aside>${t('Selamat pagi, Rani', 'Good morning, Rani')}</aside>`,
    search + 'aside{font-size:1.12rem}mark{background:var(--butter)}',
    'const sentence=aside.textContent;const i=sentence.indexOf(value);if(i<0||!value)return;const mark=document.createElement("mark");mark.textContent=value;aside.replaceChildren(sentence.slice(0,i),mark,sentence.slice(i+value.length))',
    'search',
  ),
]
