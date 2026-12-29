import { esc, repeat, slider, toggle } from './kit.mjs'

const base = `
.studio{display:grid;align-items:center;justify-items:center;min-height:182px;background:var(--paper);border-radius:var(--radius);border:1px solid var(--line);overflow:hidden;padding:.7rem}
.studio>*{min-width:0;max-width:100%}
.studio b,.studio i,.studio span{display:block;font-style:normal}
.studio b{color:white;background:var(--accent);padding:.55rem .95rem;border-radius:10px;text-align:center;line-height:1.4}
.studio output{font-size:.9rem;line-height:1.35;font-weight:650;text-align:center}
.tiles{display:flex;align-items:center;justify-content:center;gap:.6rem}
.studio .subtle{border:2px solid var(--accent);color:var(--accent);background:white}
@media(max-height:380px){.subject{gap:.55rem;margin-block:.375rem}.studio{min-height:155px;padding:.55rem}}
@media(max-width:340px){.studio b{padding:.4rem .55rem;font-size:.92rem}.tiles{gap:.35rem}}
`

function screen(r, view) {
  return '<div class="legend">' + esc(r.name) + '</div><div class="studio">' + view + '</div>'
}
function adjust(r, view, style, label, script, why, measureOnResize = false) {
  return {
    ...slider(
      r,
      screen(r, view),
      base + style,
      'function paint(p){main.style.setProperty("--p",p);' +
        script +
        '}' +
        (measureOnResize ? '\nwindow.addEventListener("resize",change)' : ''),
      label,
    ),
    why,
  }
}
function swap(r, view, style, action, revert, why, run = '') {
  return {
    ...toggle(r, screen(r, view), base + style, action, revert, run),
    why,
  }
}
const page = '<div class="page"><i></i><div><span></span><span></span><span></span></div></div>'
const typeset = `
.page{width:86%;border:1px solid var(--line);border-radius:9px;overflow:hidden;background:var(--paper);container-type:inline-size}
.page i{background:var(--contour-sky);height:22px;border-bottom:2px solid var(--accent)}
.page>div{padding:7px;display:grid;gap:6px;grid-template-columns:repeat(3,minmax(0,1fr))}
.page span{min-height:54px;background:var(--canvas);border:1px solid var(--line);border-radius:5px}
.page span:first-child{background:var(--line)}
@container(max-width:215px){.page>div{grid-template-columns:1fr}.page span{min-height:17px}}
`

export function studioPreview(r) {
  const { g, n, t } = r
  const undo = t('Kembalikan', 'Restore')
  if (g === 5) {
    const objects = '<div class="objects"><i></i><i></i><i></i></div>'
    const stack = `.objects{position:relative;width:196px;height:125px}.objects i{position:absolute;width:84px;height:84px;border-radius:16px;border:2px solid white;top:4px;background:var(--accent)}.objects i+ i{left:52px;top:37px;border-radius:50%;background:var(--contour-blue)}.objects i:last-child{left:100px;top:14px;transform:rotate(18deg);border-radius:9px;background:var(--line)}`
    if (n === 0)
      return swap(
        r,
        objects + '<output>A · B · C</output>',
        stack + '.active .objects i:first-child{z-index:3}',
        t('Naikkan A', 'Raise A'),
        undo,
        t(
          'Objek A naik ke depan tanpa berpindah koordinat.',
          'A moves to the front without changing coordinates.',
        ),
        'document.querySelector("output").textContent=active?"B · C · A":"A · B · C"',
      )
    if (n === 1)
      return swap(
        r,
        '<div class="tiles layers"><span>Aa</span><span>UI</span><span>SVG</span></div>',
        '.layers span{background:var(--second);color:var(--accent-hover);padding:.7rem;border-radius:9px;font-weight:700}.layers span:nth-child(2){background:var(--accent);color:white}.active .layers span:nth-child(2){visibility:hidden}',
        t('Sembunyikan lapisan UI', 'Hide UI layer'),
        t('Tampilkan lapisan UI', 'Show UI layer'),
        t(
          'Ruang UI tetap tersedia ketika lapisan disembunyikan.',
          'The hidden UI layer retains its space.',
        ),
      )
    if (n === 2)
      return swap(
        r,
        '<div class="tiles"><b>Aa</b><b>UI</b><b>SVG</b></div><output>' +
          t('UI terkunci', 'UI locked') +
          '</output>',
        '.tiles b:nth-child(2){color:var(--accent-hover);background:var(--second);box-shadow:inset 0 0 0 1px var(--contour-edge);outline:2px dashed var(--ink);outline-offset:3px}.active .tiles b:not(:nth-child(2)){transform:translateY(20px)}',
        t('Geser semua ke bawah', 'Move all down'),
        undo,
        t(
          'Objek terkunci tetap di tempat saat dua tetangganya bergeser.',
          'The locked object stays put while its neighbours move.',
        ),
      )
    if (n === 3 || n === 4) {
      const clipping = n === 3
      const demo = adjust(
        r,
        '<img src="ridge.webp" alt="' + t('Danau di pegunungan', 'Mountain lake') + '">',
        'img{width:100%;object-fit:cover;height:132px;border-radius:10px;' +
          (clipping
            ? 'clip-path:circle(calc(8% + var(--p)*47%))'
            : 'mask-image:linear-gradient(to right,black calc((var(--p) - .35)*135%),transparent calc((var(--p) + .15)*135%))') +
          '}',
        clipping ? t('Radius potong', 'Clip radius') : t('Batas transparansi', 'Opacity edge'),
        '',
        clipping
          ? t(
              'Kontur lingkaran memotong isi tanpa mengubah dimensi gambar.',
              'A circle clips the image without changing its dimensions.',
            )
          : t(
              'Gradien masker melunakkan batas antara foto dan latar.',
              'A gradient mask softens the edge between the photo and its backdrop.',
            ),
      )
      return { ...demo, assets: ['ridge.webp'] }
    }
    if (n === 5 || n === 6)
      return swap(
        r,
        '<div class="tiles"><b>A</b><b>B</b><b>C</b></div>',
        '.tiles{width:92%;height:90px}.tiles b{padding:.5rem .8rem}.tiles b:nth-child(2){color:var(--accent-hover);background:var(--second);box-shadow:inset 0 0 0 1px var(--contour-edge)}' +
          (n === 5
            ? '.tiles{justify-content:space-between}.subject:not(.active) .tiles b:nth-child(2){margin-right:16%}'
            : '.tiles{border-top:2px dashed var(--accent);align-items:start}.subject:not(.active) .tiles b:first-child{margin-top:22px}.subject:not(.active) .tiles b:last-child{margin-top:42px}'),
        n === 5 ? t('Samakan jarak', 'Distribute') : t('Ratakan ke B', 'Align to B'),
        undo,
        n === 5
          ? t(
              'Kedua tepi tetap. Kotak tengah bergerak sampai kedua celah sama.',
              'Outer edges stay fixed. The middle item moves until the gaps match.',
            )
          : t(
              'Kotak B menjadi acuan batas atas kedua objek lain.',
              'The top edge of B acts as the reference for both neighbours.',
            ),
      )
    if (n === 7)
      return adjust(
        r,
        objects,
        stack,
        t('Urutan lingkaran', 'Circle order'),
        'const order=Math.round(2*p);const layers=document.querySelectorAll(".objects i");layers[0].style.zIndex=1;layers[1].style.zIndex=2*order;layers[2].style.zIndex=3;value.textContent=(order+1)+" / 3"',
        t(
          'Lingkaran dapat berada di belakang, tengah, atau depan tumpukan.',
          'The circle can sit behind, between, or above the squares.',
        ),
      )
    return swap(
      r,
      objects,
      stack + '.active .objects i{border-color:var(--ink);background:transparent}',
      t('Tampilkan kontur', 'Show outlines'),
      t('Tampilkan isi', 'Show fills'),
      t(
        'Garis luar memperlihatkan bentuk yang sebelumnya tertutup objek lain.',
        'Outlines reveal contours that were previously covered.',
      ),
    )
  }
  const save = t('Simpan', 'Save')
  const tile = '<b>' + save + '</b>'
  const group = '<div class="tiles">' + tile + tile + '</div>'
  if (g === 6) {
    if (n === 0)
      return adjust(
        r,
        tile + '<output></output>',
        '.studio b{border-radius:calc(var(--p)*30px);padding:.85rem 2rem}',
        t('Radius sudut', 'Corner radius'),
        'const v=Math.round(30*p)+" px";document.querySelector("output").textContent="border-radius · "+v;value.textContent=v',
        t(
          'Nilai properti dan bentuk contoh langsung berubah bersama.',
          'The property value and sample shape change together.',
        ),
      )
    if (n === 1)
      return swap(
        r,
        '<div class="matrix">' + repeat(4, () => tile) + '</div>',
        '.matrix{display:grid;grid-template-columns:1fr 1fr;gap:.5rem}.matrix b:nth-child(even){background:white;color:var(--accent);border:2px solid var(--accent)}.matrix b:nth-child(n+3){border-radius:40px}.active .matrix b{padding-block:.2rem}',
        t('Ukuran kecil', 'Small size'),
        t('Ukuran biasa', 'Regular size'),
        t(
          'Dua jenis garis dan dua radius dapat dibandingkan pada setiap ukuran.',
          'Compare two outlines and two corner radii at each size.',
        ),
      )
    if (n === 2 || n === 3) {
      const reset = n === 3
      const original = reset ? t('Ekspor', 'Export') : save
      return swap(
        r,
        '<div class="tiles">' +
          tile +
          '<b>' +
          original +
          '</b></div><output>Master · ' +
          t('Salinan', 'Copy') +
          '</output>',
        (reset ? '.subject:not(.active)' : '.active') +
          ' .tiles b:last-child{outline:2px dashed var(--ink);outline-offset:3px}',
        reset ? t('Setel ulang salinan', 'Reset copy') : t('Ubah salinan', 'Edit copy'),
        undo,
        reset
          ? t(
              'Reset mengembalikan label salinan ke label induknya.',
              'Reset restores the parent label on the copy.',
            )
          : t('Hanya salinan yang mendapat label ekspor.', 'Only the copy gets an export label.'),
        'document.querySelector(".tiles b:last-child").textContent=active?' +
          JSON.stringify(reset ? save : t('Ekspor', 'Export')) +
          ':' +
          JSON.stringify(original),
      )
    }
    if (n === 4)
      return swap(
        r,
        group + '<output>' + t('Salinan dilepas', 'Detached copy') + '</output>',
        '.tiles b+b{border:2px dashed var(--stage);background:var(--paper);color:var(--ink)}.active b:first-child{border-radius:48px;background:var(--second);color:var(--accent-hover);outline:1px solid var(--contour-edge)}',
        t('Ubah induk', 'Change master'),
        undo,
        t(
          'Salinan yang dilepas mempertahankan gaya ketika sumber berubah.',
          'A detached copy keeps its styling when the source changes.',
        ),
      )
    if (n === 5)
      return swap(
        r,
        tile + '<output>24 px</output>',
        '.studio b{padding:.65rem 24px}.active .studio b{background:var(--paper);color:var(--accent);border:2px solid var(--accent);border-radius:44px}',
        t('Tukar komponen', 'Swap component'),
        undo,
        t(
          'Saat bentuk diganti, label dan jarak dalam 24 piksel tetap.',
          'The shape changes while the label and 24-pixel padding stay intact.',
        ),
      )
    if (n === 6)
      return swap(
        r,
        tile + '<output>color.action</output>',
        '.active .studio b{outline:2px dotted var(--accent);outline-offset:6px}',
        t('Periksa warna', 'Inspect colour'),
        t('Tutup', 'Close'),
        t(
          'Inspektur membaca warna aktif komponen dari gaya terhitung.',
          'The inspector reads the applied component colour from computed styles.',
        ),
        'document.querySelector("output").textContent=active?getComputedStyle(document.querySelector(".studio b")).backgroundColor:"color.action"',
      )
    if (n === 7)
      return swap(
        r,
        group + '<output>action = accent</output>',
        '.active .tiles b{--accent:var(--stage)}',
        t('Ganti acuan', 'Change reference'),
        undo,
        t(
          'Kedua contoh merujuk token yang sama sehingga satu perubahan memperbarui keduanya.',
          'Both samples reference the same token. Changing the reference updates both.',
        ),
        'document.querySelector("output").textContent=active?"action = stage":"action = accent"',
      )
    if (n === 8)
      return swap(
        r,
        group + '<output>v1 · 8 px</output>',
        '.tiles b{border-radius:8px}.active .tiles b:last-child{border-radius:24px}',
        t('Bandingkan v2', 'Compare v2'),
        undo,
        t(
          'Hanya radius versi baru yang berubah dari 8 menjadi 24 piksel.',
          'Only the new version’s radius changes from 8 to 24 pixels.',
        ),
        'document.querySelector("output").textContent=active?"v2 · +16 px":"v1 · 8 px"',
      )
    return swap(
      r,
      group.replace('<b>', '<b class="subtle">') + '<output>accent</output>',
      '.active .studio{--accent:var(--stage)}',
      t('Uji token lain', 'Try another token'),
      undo,
      t(
        'Token yang sama mengatur garis, teks dan bidang komponen.',
        'One token supplies the outline, text and fill of the controls.',
      ),
    )
  }
  if (n === 0)
    return adjust(
      r,
      page,
      typeset + '.page{width:calc(42% + 58%*var(--p))}',
      t('Lebar pratinjau', 'Preview width'),
      'value.textContent=Math.round(document.querySelector(".page").getBoundingClientRect().width)+" px"',
      t(
        'Kartu beralih dari baris menjadi kolom ketika wadah menyempit.',
        'Items stack when their containing block narrows.',
      ),
      true,
    )
  if (n === 1)
    return adjust(
      r,
      page,
      typeset + '.page>div{grid-template-columns:var(--columns)}.page span{min-height:21px}',
      t('Titik perubahan', 'Breakpoint'),
      'const limit=Math.round(100+340*p);const narrow=document.querySelector(".page").clientWidth<limit;main.style.setProperty("--columns",narrow?"1fr":"repeat(3,1fr)");value.textContent=limit+" px"',
      t(
        'Ubah ambang sementara lebar panel tetap, lalu amati perubahan dari tiga kolom ke satu.',
        'Move the threshold while the viewport stays fixed to see three columns collapse to one.',
      ),
      true,
    )
  if (n === 2)
    return swap(
      r,
      page,
      typeset +
        '.page{width:55%;border:7px solid var(--contour-edge);border-radius:16px}.active .page{width:86%;border-width:4px}',
      t('Bingkai tablet', 'Tablet frame'),
      t('Bingkai ponsel', 'Phone frame'),
      t('Bingkai dan lebar tampilan berubah bersama.', 'Frame and viewport change together.'),
    )
  if (n === 3)
    return adjust(
      r,
      '<div class="ruler"></div>' + page,
      typeset +
        '.ruler{width:90%;height:22px;background:repeating-linear-gradient(to right,var(--accent) 0 2px,transparent 2px 10%);border-bottom:1px solid var(--ink);position:relative}.ruler:before{content:"";position:absolute;left:calc(97%*var(--p));width:3%;height:22px;background:var(--stage)}',
      t('Posisi penanda', 'Guide position'),
      'value.textContent=Math.round(document.querySelector(".ruler").clientWidth*.97*p)+" px"',
      t(
        'Penanda bergerak di sepanjang skala dan menunjukkan jarak dari kiri.',
        'The guide follows the scale and reports distance from the left.',
      ),
      true,
    )
  if (n === 4)
    return adjust(
      r,
      page,
      typeset +
        '.page>div{background:var(--accent);gap:calc(3px + 19px*var(--p))}.page span{background:white;min-height:23px}',
      t('Celah', 'Gap'),
      'value.textContent=Math.round(3+19*p)+" px"',
      t(
        'Bidang berwarna memperlihatkan celah antarelemen.',
        'The coloured area reveals spacing between neighbouring elements.',
      ),
    )
  if (n === 5)
    return swap(
      r,
      page,
      typeset +
        '.page{position:relative}.active .page:after{position:absolute;inset:0;content:"";background:repeating-linear-gradient(90deg,var(--accent) 0 1px,transparent 1px 12.5%);opacity:.7}',
      t('Tampilkan kisi', 'Show grid'),
      t('Sembunyikan kisi', 'Hide grid'),
      t(
        'Delapan kolom acuan terlihat tanpa menggeser elemen.',
        'Eight guide columns overlay the page without shifting content.',
      ),
    )
  if (n === 6)
    return adjust(
      r,
      page + '<output></output>',
      typeset + '.studio.chosen,.studio .chosen{outline:3px solid var(--accent);outline-offset:-3px}',
      t('Tingkat elemen', 'Element depth'),
      `const index=Math.round(p*2);const path=[".studio",".page","div"]
    const boxes=[document.querySelector(".studio"),document.querySelector(".page"),document.querySelector(".page > div")]
    boxes.forEach((el,i)=>el.classList.toggle("chosen",i===index));value.textContent=(index+1)+" / 3"
    document.querySelector("output").textContent=path.slice(0,index+1).join(" > ")`,
      t(
        'Pilih tingkat induk untuk melacak batas elemen di dalam panel.',
        'Choose a parent level to trace the boundary of a nested element.',
      ),
    )
  if (n === 7)
    return adjust(
      r,
      '<div class="parent">Atlas<span>Studio</span></div><output>font-size</output>',
      '.parent{font-size:calc(.9rem + .6rem*var(--p));font-weight:700;color:var(--accent)}.parent span{padding:.25rem .65rem;border-left:3px solid currentColor}',
      t('Ukuran induk', 'Parent size'),
      'value.textContent=getComputedStyle(document.querySelector(".parent span")).fontSize',
      t(
        'Anak mewarisi ukuran huruf dan warna teks dari induk.',
        'The child inherits type size and colour from the parent.',
      ),
    )
  return swap(
    r,
    page,
    typeset +
      '.active .page>div{grid-template-columns:1fr}.active .page span{min-height:18px}.active .page span:nth-child(2){display:none}',
    t('Aturan ponsel', 'Mobile override'),
    undo,
    t(
      'Versi ponsel menyembunyikan satu elemen dan menumpuk sisanya.',
      'The mobile override hides one element and stacks the rest.',
    ),
  )
}
