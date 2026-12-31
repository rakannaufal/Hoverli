import { guide, button, start, centered, gsapCode, stepNames } from './recipes.mjs'
const pad = `main{display:grid;place-items:center;gap:1rem}main>button{position:relative;isolation:isolate;border-radius:var(--radius);width:100%;height:clamp(138px,48svh,240px);overflow:hidden;background:var(--second);font-size:1.5rem;color:var(--accent-hover)}main>button:enabled:hover{filter:none}i{pointer-events:none;position:absolute;left:0;top:0}`
const xy = `function point(e){const r=go.getBoundingClientRect()
 const keyboard=e.type==="click"&&!e.detail
 return [keyboard?r.width/2:e.clientX-r.left,keyboard?r.height/2:e.clientY-r.top]}`
export const pointers = [
  guide(
    'P02',
    'hover',
    'explore',
    'Jejak lingkaran|Trailing circle',
    'Gerakkan penunjuk atau tekan bidang untuk memindahkan lingkaran.|Move the pointer or press the field to move the circle.',
    'Gerak susulan memberi petunjuk arah pada area eksplorasi ilustrasi.|A trailing indicator hints at direction in an artwork explorer.',
    'Jangan sembunyikan penunjuk asli atau menutup tautan.|Keep the native pointer and avoid covering links.',
    'Gunakan sorotan tetap saat fokus.|Use a static focus highlight.',
    (t) => ({
      html: `<main><button id="go">${t('Jelajahi', 'Explore')}<i></i></button></main>`,
      css: pad + `i{width:62px;height:62px;border:3px solid var(--line);border-radius:50%;margin:-31px}`,
      ...gsapCode(`${start}${xy}
 const circle=document.querySelector("i")
 gsap.set(circle,{x:go.clientWidth*.7,y:go.clientHeight*.32})
 const x=gsap.quickTo(circle,"x",{duration:.35,ease:"power3.out"}),y=gsap.quickTo(circle,"y",{duration:.35,ease:"power3.out"})
 reduce.onchange=()=>{x.tween.progress(1);y.tween.progress(1)}
 go.onpointermove=go.onclick=e=>{const [left,top]=point(e)
 if(reduce.matches)gsap.set(circle,{x:left,y:top});else{x(left);y(top)}}`),
    }),
  ),
  guide(
    'P04',
    'hover',
    'explain',
    'Label pada gambar|Image cursor label',
    'Sorot gambar lalu tekan untuk melihat judul karya.|Hover the image, then press to reveal its title.',
    'Label singkat dapat menjelaskan aksi saat meninjau karya.|A brief label clarifies a portfolio preview action.',
    'Jangan bergantung pada hover untuk nama proyek.|Do not make the project name hover-only.',
    'Tampilkan keterangan permanen di bawah gambar.|Keep a permanent caption beneath the image.',
    (t) => ({
      assets: ['ridge.webp'],
      html: `<main><button id="go" aria-label="${t('Lihat judul', 'View title')}"><i aria-hidden="true">${t('Lihat', 'View')}</i></button><output>${t('Lihat judul', 'View title')}</output></main>`,
      css:
        pad +
        `main>button{background:url(ridge.webp) center/cover}i{position:absolute;padding:.4rem 1rem;font-size:1rem;background:white;color:var(--ink);border-radius:20px;font-style:normal;left:15%;top:30%}`,
      js: `${start}${xy}
 const tag=document.querySelector("i")
 if(!matchMedia("(prefers-reduced-motion:reduce)").matches)go.onpointermove=e=>{const [x,y]=point(e);tag.style.left=Math.min(x+10,go.clientWidth-tag.offsetWidth)+"px";tag.style.top=Math.min(y+8,go.clientHeight-tag.offsetHeight)+"px"}
 go.onclick=()=>document.querySelector("output").textContent="${t('Punggung biru · 04', 'Blue ridge · 04')}"`,
    }),
  ),
  guide(
    'P08',
    'press',
    'feedback',
    'Riak sentuhan|Touch ripple',
    'Ketuk sudut yang berbeda atau tekan Enter.|Tap different corners or press Enter.',
    'Titik sentuh memperjelas lokasi interaksi di bidang besar.|Touch feedback locates an interaction on a broad surface.',
    'Riak sekunder tidak boleh dianggap bukti simpan.|A decorative ripple does not confirm a save.',
    'Tampilkan indikator hitungan ketukan.|Show a tap count.',
    (t) => ({
      html: `<main><button id="go">${t('Ketuk', 'Tap')}<i></i></button><output>0</output></main>`,
      css:
        pad +
        `main>button{background:var(--paper) var(--texture) center/100% 100% no-repeat;color:var(--accent);border:1px solid var(--line);font-weight:750}i{z-index:-1;width:64px;height:64px;border-radius:50%;border:3px solid var(--contour-blue);margin:-32px;opacity:0}`,
      js: `${start}${xy}
 const ring=document.querySelector("i"),count=document.querySelector("output")
 let animation
 go.onclick=e=>{count.value=String(Number(count.value)+1)
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)return
 const [x,y]=point(e);ring.style.left=x+"px";ring.style.top=y+"px";animation?.cancel()
 animation=ring.animate([{opacity:1,transform:"scale(.2)"},{opacity:0,transform:"scale(5)"}],{duration:640,easing:"ease-out"})}
 addEventListener("pagehide",()=>animation?.cancel())`,
    }),
  ),
  guide(
    'P09',
    'press',
    'organize',
    'Titik koordinat|Coordinate marker',
    'Tekan pada kisi atau geser penanda dengan panah.|Press on the grid or move the marker with arrow keys.',
    'Bidang koordinat membantu penempatan titik di editor peta.|A crosshair supports accurate placement on a map.',
    'Pastikan koordinat tersedia dalam teks dan tidak hanya berupa posisi.|Provide coordinates in text as well as position.',
    'Gunakan input angka X dan Y.|Use numeric X and Y fields.',
    (t) => ({
      html: `<main><button id="go" aria-label="${t('Pilih koordinat', 'Choose coordinates')}"><i></i></button><output>X 50 · Y 50</output></main>`,
      css:
        pad +
        `main>button{background:var(--canvas);cursor:crosshair;border:1px solid var(--line)}i{width:100%;height:100%;background:linear-gradient(var(--ink),var(--ink)) var(--x,50%) 0 / 2px 100% no-repeat,linear-gradient(var(--ink),var(--ink)) 0 var(--y,50%) / 100% 2px no-repeat,radial-gradient(var(--line) 1px,transparent 1px) 0 0 / 12px 12px}`,
      js: `${start}${xy}
 let x=50,y=50
 const fit=n=>Math.max(0,Math.min(100,Math.round(n)))
 function set(a,b){x=fit(a);y=fit(b);go.style.setProperty("--x",x+"%");go.style.setProperty("--y",y+"%");document.querySelector("output").textContent="X "+x+" · Y "+y}
 go.onclick=e=>{const [left,top]=point(e);set(100*left/go.offsetWidth,100*top/go.offsetHeight)}
 go.onkeydown=e=>{if(!e.key.startsWith("Arrow"))return;e.preventDefault();set(x+(e.key==="ArrowRight")-(e.key==="ArrowLeft"),y+(e.key==="ArrowDown")-(e.key==="ArrowUp"))}`,
    }),
  ),
]
const fields = (t) =>
  `<label>${t('Asal', 'From')}<input value="Bogor"></label><label>${t('Tujuan', 'To')}<input value="Bandung"></label>`
export const access = [
  guide(
    'Q01',
    'focus',
    'navigate',
    'Jejak fokus|Focus trail',
    'Gunakan Tab untuk mencari posisi fokus lalu buka pilihan.|Tab to find focus and activate a choice.',
    'Garis fokus ganda tetap terbaca di berbagai latar.|A double focus ring stays visible on varied backgrounds.',
    'Jangan menghapus garis bawaan tanpa pengganti.|Never remove the default outline without a substitute.',
    'Pertahankan indikator bawaan browser.|Keep browser focus styles.',
    (t) => ({
      html: `<main><div class="row">${stepNames(t)
        .map((n) => `<button>${n}</button>`)
        .join('')}</div><output>${t('Tekan Tab', 'Press Tab')}</output></main>`,
      css:
        centered +
        `.row{gap:1.2rem;justify-content:center}button:nth-child(2){background:var(--ink);color:white}button:focus-visible{outline:4px solid var(--ink);outline-offset:5px;box-shadow:0 0 0 6px white}`,
      js: `for(const button of document.querySelectorAll("button"))button.onclick=()=>document.querySelector("output").textContent=button.textContent`,
    }),
  ),
  guide(
    'Q02',
    'focus',
    'explain',
    'Fokus dalam grup|Focus inside a group',
    'Pindahkan fokus di antara dua isian rute.|Move focus between route fields.',
    'Sorotan grup membantu mengenali bagian formulir yang aktif.|A group highlight identifies the active part of a form.',
    'Sorotan grup tidak boleh menghapus penanda field aktif.|Group styling should preserve the active field indicator.',
    'Tambahkan legenda pada setiap kelompok.|Label groups with legends.',
    (t) => ({
      html: `<main><fieldset class="stack"><legend>${t('Rute', 'Route')}</legend>${fields(t)}</fieldset></main>`,
      css: `fieldset{padding:1.25rem;min-width:0;background:white;border:1px solid var(--line);border-radius:16px}fieldset:focus-within{background:white;border-color:var(--ink)}fieldset:focus-within legend{font-weight:bold;color:var(--ink)}`,
    }),
  ),
  guide(
    'Q06',
    'press',
    'recover',
    'Fokus setelah hapus|Focus after delete',
    'Hapus satu tugas dan periksa letak fokus berikutnya.|Remove a task and inspect where focus goes.',
    'Memindahkan fokus ke tugas berikutnya menjaga alur kerja keyboard.|Moving focus to the next task keeps keyboard work flowing.',
    'Jangan arahkan fokus ke elemen yang baru dihapus.|Do not focus a removed element.',
    'Tawarkan urungkan dengan fokus yang dapat dijangkau.|Offer a reachable undo action.',
    (t) => ({
      html: `<main class="panel stack"><div class="stack">${stepNames(t)
        .map(
          (n) =>
            `<div class="row">${n}<button class="soft" aria-label="${t('Hapus', 'Delete')} ${n}">${t('Hapus', 'Delete')}</button></div>`,
        )
        .join('')}</div><output>3</output>${button(t, t('Pulihkan tugas', 'Restore tasks'))}</main>`,
      css: `.row{justify-content:space-between}.row button:focus{outline:3px solid var(--ink);outline-offset:2px}`,
      js: `${start}const list=document.querySelector("main>div"),rows=[...list.children],total=document.querySelector("output")
 for(const row of rows)row.querySelector("button").onclick=()=>{const target=row.nextElementSibling||row.previousElementSibling;row.remove();total.textContent=list.children.length;(target?.querySelector("button")||go).focus()}
 go.onclick=()=>{list.replaceChildren(...rows);total.textContent=rows.length;list.querySelector("button").focus()}`,
    }),
  ),
  guide(
    'Q08',
    'press',
    'organize',
    'Pindah tanpa menyeret|Move without dragging',
    'Ketuk tombol untuk memindahkan tugas ke kolom lain.|Tap to move the task to the other column.',
    'Tindakan satu ketukan dapat menggantikan gerak seret presisi.|One tap can substitute for a precise drag.',
    'Jangan hanya menyediakan pintasan keyboard sebagai pengganti sentuhan.|Keyboard shortcuts alone do not replace touch alternatives.',
    'Tawarkan menu pindah ke kolom.|Offer a move-to-column menu.',
    (t) => ({
      html: `<main><section><h2>${t('Baru', 'New')}</h2><div class="stack"><strong>${t('Logo', 'Logo')}</strong>${button(t, t('Pindah', 'Move'))}</div></section><section><h2>${t('Selesai', 'Done')}</h2></section><output></output></main>`,
      css: `main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}section{min-height:185px;padding:.7rem;background:white;border-radius:.7rem}h2{font-size:1.1rem;overflow-wrap:anywhere}div{background:var(--line);padding:.5rem;border-radius:.5rem}button{padding:.4rem;overflow-wrap:anywhere}output{grid-column:1/-1}`,
      js: `${start}const task=go.parentElement,[a,b]=document.querySelectorAll("section")
 go.onclick=()=>{const dest=task.parentElement===a?b:a;dest.append(task);document.querySelector("output").textContent="Logo · "+dest.querySelector("h2").textContent;go.focus()}`,
    }),
  ),
  guide(
    'Q46',
    'press',
    'prevent',
    'Kurangi perpindahan|Reduce movement',
    'Coba perpindahan lalu centang minim gerak untuk membandingkan.|Try the move, then check reduced motion to compare.',
    'Pengunjung dapat mengurangi perpindahan besar tanpa kehilangan hasil.|Visitors can reduce travel without losing the result.',
    'Jangan mengabaikan preferensi minim gerak perangkat.|Respect the system motion preference.',
    'Ubah keadaan seketika dengan teks kemajuan.|Change state immediately with progress text.',
    (t) => ({
      html: `<main><div><i></i></div><label class="row"><input type="checkbox">${t('Minim gerak', 'Reduced motion')}</label>${button(t, t('Pindah titik', 'Move dot'))}<output>1 / 2</output></main>`,
      css:
        centered +
        `main>div{width:90%;height:44px;border-radius:30px;background:var(--line)}i{display:block;width:44px;height:44px;background:var(--ink);border-radius:50%}`,
      ...gsapCode(`${start}const input=document.querySelector("input"),dot=document.querySelector("i"),system=reduce
 let end=false,tween
 function preference(){input.checked=system.matches;input.disabled=system.matches;if(input.checked)tween?.progress(1)}
 preference()
 system.addEventListener("change",preference)
 input.onchange=()=>{if(input.checked)tween?.progress(1)}
 go.onclick=()=>{end=!end;tween?.kill();tween=gsap.to(dot,{duration:input.checked||system.matches?0:.9,x:end?dot.parentElement.clientWidth-dot.offsetWidth:0,ease:"power3.inOut"});document.querySelector("output").textContent=end?"2 / 2":"1 / 2"}
 return ()=>{system.removeEventListener("change",preference);tween?.kill()}`),
      stages: [
        t('Titik menandai langkah 1 dari 2.', 'The dot marks step 1 of 2.'),
        t(
          'Dengan minim gerak, titik berpindah tanpa meluncur.',
          'With reduced motion, the dot switches positions without sliding.',
        ),
        t('Label dan posisi menunjukkan langkah 2 dari 2.', 'Label and position show step 2 of 2.'),
      ],
    }),
  ),
]
