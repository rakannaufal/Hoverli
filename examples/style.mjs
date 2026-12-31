import { autoChange } from './playback.mjs'
import { guide, button, start, centered } from './recipes.mjs'
import { range } from './helpers.mjs'
const ridge = `url(ridge.webp) center / cover`
const ticket = (t) => `<strong>${t('Pameran', 'Exhibition')}</strong><small>Studio B / 04</small>`
const print = `strong{font-size:clamp(2rem,9vw,4rem);line-height:1;letter-spacing:-.05em}`
export const styles = [
  guide(
    'N01',
    'input',
    'explore',
    'Panel kaca buram|Frosted panel',
    'Atur keburaman lapisan di atas lanskap.|Adjust the blur over the landscape.',
    'Kontrol peta tetap memberi petunjuk konteks geografis di baliknya.|Map controls retain geographic context behind them.',
    'Efek luas bisa mahal dan teks rentan kehilangan kontras.|Large blurs can be expensive and reduce contrast.',
    'Gunakan panel warna opak.|Use an opaque panel.',
    (t) => ({
      assets: ['ridge.webp'],
      html: `<main><section class="stack"><h2>${t('Jalur utara', 'North trail')}</h2><span>8.2 km · 1,240 m</span><p><label for="blur">${t('Buram', 'Blur')}</label> <output for="blur" aria-live="off">14 px</output><input id="blur" type="range" min="0" max="32" value="14" aria-valuetext="14 px"></p></section></main>`,
      css: `body{background:${ridge};background-color:var(--canvas)}main{display:flex;justify-content:center}section{width:min(100%,20rem);background:#ffffffe0;padding:1.6rem;border:1px solid #fffffff0;border-radius:16px;backdrop-filter:blur(var(--radius,14px))}@supports(backdrop-filter:blur(1px)){section{background:#ffffffad;color:var(--ink)}}label{display:inline}output{font-weight:600}input{width:100%;display:block}`,
      js: `const range=document.querySelector("input")
const output=document.querySelector("output")
range.oninput=()=>{
 document.querySelector("section").style.setProperty("--radius",range.value+"px")
 output.value=range.value+" px"
 range.setAttribute("aria-valuetext",output.value)
}`,
      stages: [
        t(
          'Panel terang menutupi sebagian pegunungan.',
          'A pale panel covers part of the mountain range.',
        ),
        t(
          'Detail latar melembut saat radius bertambah.',
          'Background details soften with a larger radius.',
        ),
        t('Teks dan penggeser tetap tajam.', 'Text and the slider stay sharp.'),
      ],
    }),
  ),
  guide(
    'N02',
    'view',
    'explore',
    'Buku resep datar|Flat recipe book',
    'Buka bahan di bawah nama resep.|Open the ingredients below the recipe name.',
    'Warna bidang yang jelas mempercepat pemindaian daftar resep.|Distinct flat color blocks support quick recipe scanning.',
    'Tanpa kedalaman, kontrol perlu tanda interaksi yang jelas.|Flat controls still need clear interaction cues.',
    'Gunakan garis pemisah dan teks biasa.|Use plain text and dividers.',
    (t) => ({
      html: `<main>${[
        [t('Es jeruk', 'Orange cooler'), t('Jeruk, air, es', 'Orange, water, ice')],
        [t('Teh mint', 'Mint tea'), t('Teh, mint', 'Tea, mint')],
        [t('Roti bakar', 'Toast'), t('Roti, mentega', 'Bread, butter')],
      ]
        .map(([title, stuff]) => `<details><summary>${title}</summary>${stuff}</details>`)
        .join('')}</main>`,
      css: `details{background:var(--second);color:var(--accent-hover);padding:.5rem 1.2rem 1rem}details:first-child{border-radius:16px 16px 0 0}details:nth-child(2){background:var(--line);color:var(--ink)}details:nth-child(3){background:white;color:var(--ink);border-radius:0 0 16px 16px}summary{cursor:pointer;font-weight:750;font-size:1.6rem;padding:.7rem 0 .3rem;min-height:44px}`,
    }),
  ),
  guide(
    'N03',
    'press',
    'feedback',
    'Sakelar timbul|Raised switch',
    'Tekan sakelar untuk menekan permukaannya.|Toggle to press the raised surface inward.',
    'Bayangan cekung membantu menggambarkan tombol fisik pada simulasi audio.|Inset shadows suggest a physical button in an audio mockup.',
    'Bayangan halus tidak cukup untuk menandai status kontrol.|Subtle shadows alone do not communicate state.',
    'Gunakan sakelar datar berlabel.|Use a labeled flat switch.',
    (t) => ({
      html: `<main><button aria-pressed="false">Bass</button><output>${t('Nonaktif', 'Off')}</output></main>`,
      css:
        centered +
        `body,button{background:var(--canvas);color:var(--ink)}button{border:1px solid var(--ink);font-size:1.4rem;border-radius:50%;width:120px;height:120px;box-shadow:-10px -10px 22px white,10px 10px 22px #10121429}button[aria-pressed=true]{box-shadow:inset 6px 6px 14px #10121433,inset -6px -6px 14px white;color:var(--ink)}`,
      js: `const button=document.querySelector("button")
 button.onclick=()=>{const value=button.getAttribute("aria-pressed")!=="true";button.setAttribute("aria-pressed",String(value));document.querySelector("output").textContent=value?"${t('Aktif', 'On')}":"${t('Nonaktif', 'Off')}"}`,
    }),
  ),
  guide(
    'N05',
    'view',
    'explain',
    'Indeks pameran|Exhibition index',
    'Ikuti nomor, judul dan ruang pamer dari kiri ke kanan.|Read the number, title and exhibition room left to right.',
    'Kisi tipografi menegaskan urutan informasi pada jadwal pameran.|A typographic grid emphasizes hierarchy in a show guide.',
    'Judul panjang dapat menabrak kolom sempit.|Long titles may clash in tight columns.',
    'Tata jadwal dalam satu kolom berjarak.|Use a spaced, single-column schedule.',
    (t) => ({
      html: `<main><header>${ticket(t)}</header>${[t('Huruf', 'Type'), t('Gambar', 'Image'), t('Bentuk', 'Form')].map((title, i) => `<div><b>0${i + 1}</b><b>${title}</b><small>${10 + i}:00</small></div>`).join('')}</main>`,
      css:
        print +
        `header{display:grid;gap:.5rem;padding:1rem;background:var(--second);color:var(--accent-hover);margin-bottom:1.2rem}div{display:grid;align-items:baseline;grid-template-columns:15% 1fr auto;border-top:2px solid;padding:.6rem 0}b+b{font-size:clamp(1.6rem,6vw,2.5rem);letter-spacing:-.05em}`,
    }),
  ),
  guide(
    'N06',
    'press',
    'feedback',
    'Stiker berbayang|Sticker press',
    'Tekan tombol dan lihat perubahan bayangan yang tegas.|Press and observe the hard shadow change.',
    'Katalog stiker dapat menonjolkan satu tindakan yang mudah dikenali.|A sticker catalog can accent one memorable action.',
    'Bayangan besar di setiap tombol menciptakan hierarki yang membingungkan.|Heavy shadows everywhere flatten the hierarchy.',
    'Gunakan satu garis tebal di tindakan utama.|Outline only the primary action.',
    (t) => ({
      html: `<main><div>${t('Hai!', 'Hi!')}</div>${button(t, t('Tambah stiker', 'Add sticker'))}<output>0</output></main>`,
      css:
        centered +
        print +
        `div{transform:rotate(-9deg);display:grid;place-items:center;width:155px;height:120px;background:white;border:4px solid var(--ink);border-radius:50%;font-size:3rem;font-weight:900;box-shadow:7px 7px var(--ink);transition:transform .1s,box-shadow .1s}main:has(button:active) div{transform:translate(7px,7px) rotate(-9deg);box-shadow:none}output{font-weight:bold}`,
      js: `${start}const out=document.querySelector("output");go.onclick=()=>out.value=String(Number(out.value)+1)`,
    }),
  ),
  guide(
    'N07',
    'view',
    'explain',
    'Laporan satu warna|Single-ink report',
    'Bandingkan bobot huruf pada nomor, judul dan catatan.|Compare weights across number, title and caption.',
    'Laporan cetak satu tinta tetap memisahkan angka utama dan penjelasan.|A one-ink report separates the key metric from its caption.',
    'Jangan mengandalkan abu muda untuk informasi penting.|Avoid light gray for essential information.',
    'Gunakan hitam putih dan variasi ukuran.|Use black and white with varied sizing.',
    (t) => ({
      html: `<main><h2>${t('Laporan kebun', 'Garden report')}</h2><strong>48</strong><p>${t('jenis pohon', 'tree species')}</p><small>${t('Contoh cetak · Edisi 04', 'Print sample · Issue 04')}</small></main>`,
      css: `main{background:var(--canvas);max-width:21rem;border-top:12px solid;padding:1.4rem}h2{font-weight:500}strong{display:block;font-size:clamp(5rem,20vw,8rem);letter-spacing:-.04em;line-height:1}p{font-family:var(--display);font-style:italic;font-size:1.3rem}small{display:block;border-top:1px solid;padding-top:.7rem;color:var(--ink)}`,
    }),
  ),
  guide(
    'N08',
    'input',
    'explore',
    'Sampul cahaya|Light study cover',
    'Pindahkan pusat cahaya pada sampul.|Move the light center on the cover.',
    'Perpaduan warna dapat membedakan sampul rilisan musik instrumental.|Blended color distinguishes instrumental release artwork.',
    'Teks kecil di atas campuran warna sulit dijaga kontrasnya.|Small type on changing gradients can lose contrast.',
    'Tempatkan judul di luar bidang gambar.|Set the title outside the artwork.',
    (t) => ({
      html: `<main><div role="img" aria-label="${t('Bauran tiga sumber cahaya', 'Three overlapping light sources')}"></div><label>${t('Cahaya', 'Light')}<input type="range" value="35"></label></main>`,
      css:
        centered +
        `div{width:min(65vw,220px);aspect-ratio:1;background:radial-gradient(ellipse at var(--x,35%) 62%,var(--line) 0,transparent 54%),radial-gradient(ellipse at 88% 62%,var(--paper) 0,transparent 68%),radial-gradient(circle at 55% 8%,var(--canvas),transparent 57%),var(--ink)}label{width:min(90%,260px)}input{display:block;width:100%}`,
      js: `document.querySelector("input").oninput=e=>document.querySelector("div").style.setProperty("--x",e.target.value+"%")`,
    }),
  ),
]
export const depth = [
  guide(
    'O01',
    'press',
    'explain',
    'Kartu tanya jawab|Question card',
    'Balik kartu untuk melihat jawaban, lalu kembali ke soal.|Flip for the answer, then return to the prompt.',
    'Kartu hafalan menunda jawaban hingga pelajar siap.|A flashcard delays the answer until a learner is ready.',
    'Hindari untuk informasi yang perlu selalu terlihat.|Avoid for information that must remain visible.',
    'Gunakan bagian jawaban yang dapat dibuka.|Use a collapsible answer.',
    (t) => ({
      html: `<main><div class="stage"><div><p>${t('Apa itu kerning?', 'What is kerning?')}</p><p aria-hidden="true">${t('Pengaturan jarak sepasang huruf.', 'Spacing between a pair of letters.')}</p></div></div>${button(t, t('Balik kartu', 'Flip card'))}</main>`,
      css:
        centered +
        `.stage{perspective:900px}.stage div{width:min(98%,310px);display:grid;transform-style:preserve-3d;transition:transform .55s}.active div{transform:rotateY(180deg)}p{grid-area:1/1;margin:0;min-height:175px;border-radius:var(--radius);padding:1.5rem;display:grid;place-items:center;text-align:center;backface-visibility:hidden;background:var(--paper) var(--texture) center/100% 100% no-repeat;font:650 1.55rem var(--display);border:1px solid var(--line)}p+p{transform:rotateY(180deg);background-color:var(--second);color:var(--accent)}`,
      js: `${start}const stage=document.querySelector(".stage"),[front,back]=document.querySelectorAll("p")
 go.onclick=()=>{const flipped=stage.classList.toggle("active")
 front.setAttribute("aria-hidden",String(flipped));back.setAttribute("aria-hidden",String(!flipped));go.textContent=flipped?"${t('Kembali ke soal', 'Back to question')}":"${t('Balik kartu', 'Flip card')}"}`,
      stages: [
        t('Soal menanyakan arti kerning.', 'The prompt asks what kerning means.'),
        t('Sisi depan berganti menjadi sisi belakang.', 'The back replaces the front.'),
        t(
          'Kerning mengatur jarak sepasang huruf.',
          'Kerning adjusts spacing between a pair of letters.',
        ),
      ],
    }),
  ),
  guide(
    'O02',
    'hover',
    'explore',
    'Poster miring|Tilting poster',
    'Gerakkan penunjuk atau geser untuk mengubah sudut.|Move the pointer or slide to change the angle.',
    'Poster interaktif bisa memperlihatkan sudut pandang tanpa model 3D.|An interactive poster can suggest perspective without a 3D model.',
    'Teks panjang sulit dibaca pada sudut ekstrem.|Long copy is hard to read at extreme angles.',
    'Gunakan satu gambar datar.|Use one flat image.',
    (t) => ({
      assets: ['ridge.webp'],
      html: `<main><div><i role="img" aria-label="${t('Poster pegunungan', 'Mountain poster')}"></i></div><input type="range" value="0" min="-24" max="24" aria-label="${t('Kemiringan', 'Tilt')}"></main>`,
      css:
        centered +
        `div{perspective:580px;width:100%;display:grid;place-items:center;padding:16px}i{width:min(70%,260px);aspect-ratio:4/3;background:${ridge};border:7px solid white;box-shadow:0 13px 25px #10121436;transform:rotateY(var(--tilt,0deg))}input{width:75%}`,
      js: `const scene=document.querySelector("div"),slider=document.querySelector("input")
 slider.oninput=()=>scene.style.setProperty("--tilt",slider.value+"deg")
 if(!matchMedia("(prefers-reduced-motion:reduce)").matches)scene.onpointermove=e=>{const r=scene.getBoundingClientRect();slider.value=(e.clientX-r.left)*48/r.width-24;slider.oninput()}`,
    }),
  ),
  guide(
    'O03',
    'press',
    'explain',
    'Denah ruang pamer|Exhibition plan',
    'Bandingkan tampak atas dengan tampak isometrik.|Compare overhead and isometric views.',
    'Sudut isometrik memperlihatkan hubungan antarruang pada denah kecil.|An isometric view shows how rooms connect in a small plan.',
    'Hindari pengukuran panjang langsung dari proyeksi tampilan.|Do not measure distance directly from the projection.',
    'Tampilkan denah dua dimensi dengan legenda.|Provide a flat plan with a legend.',
    (t) => ({
      html: `<main><div class="stage"><div>${range(4, (i) => `<b>${'ABCD'[i]}</b>`)}</div></div>${button(t, t('Ubah proyeksi', 'Switch projection'))}</main>`,
      css:
        centered +
        `.stage{min-height:200px}.stage div{display:grid;grid-template-columns:1fr 1fr;gap:5px;transform:rotateX(54.736deg) rotateZ(-45deg);transition:transform .4s}.active div{transform:none}b{background:var(--second);color:var(--accent-hover);width:min(22vw,80px);aspect-ratio:1;display:grid;place-items:center;box-shadow:-4px 4px 0 var(--ink)}b:nth-child(3){background:white;color:var(--ink)}`,
      js: autoChange,
    }),
  ),
  guide(
    'O04',
    'press',
    'explain',
    'Lapisan sol sepatu|Sole layers',
    'Pisahkan lapisan untuk meneliti urutan bahan.|Separate layers to inspect material order.',
    'Ilustrasi produk dapat menjelaskan komponen tersembunyi.|Product illustrations can expose hidden components.',
    'Jangan hilangkan label lapisan yang bentuknya serupa.|Keep labels on similar-looking layers.',
    'Gambarkan potongan samping beranotasi.|Show an annotated cross-section.',
    (t) => ({
      html: `<main><div class="stage">${[t('Karet', 'Rubber'), t('Busa', 'Foam'), t('Kain', 'Fabric')].map((s) => `<b>${s}</b>`).join('')}</div>${button(t, t('Pisah / Satukan', 'Separate / Assemble'))}</main>`,
      css:
        centered +
        `.stage{min-height:240px}b{grid-area:1/1;display:grid;place-items:center;width:min(72%,260px);height:74px;color:var(--accent-hover);background:var(--second);box-shadow:-3px 7px var(--ink);transform:translateY(var(--offset,15px)) rotate(-12deg) skew(28deg);border-radius:55% 36% 25% 48%;transition:transform .45s}b:nth-child(2){background:var(--line);color:var(--ink);--offset:0px}b:last-child{background:white;color:var(--ink);--offset:-15px}.active b:first-child{--offset:72px}.active b:last-child{--offset:-72px}`,
      js: autoChange,
      stages: [
        t('Bagian atas terbuat dari kain.', 'Fabric covers the upper surface.'),
        t('Lapisan busa berada di tengah.', 'A foam layer sits in the middle.'),
        t('Karet menjadi lapisan bawah.', 'Rubber forms the outsole.'),
      ],
    }),
  ),
]
