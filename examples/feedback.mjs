import { guide, button, start, centered, gsapCode } from './recipes.mjs'
const box = `body{background:#e8f4f4}main{max-width:26rem}`
export const status = [
  guide(
    'C01',
    'press',
    'feedback',
    'Simpan perubahan|Save changes',
    'Simpan lalu amati status tombol.|Save and observe the button state.',
    'Label sementara mencegah pengiriman ganda saat menyimpan profil.|A pending label prevents duplicate profile saves.',
    'Jangan menampilkan sukses sebelum ada konfirmasi.|Wait for confirmation before showing success.',
    'Tampilkan pesan status di bawah tombol.|Show a status below the button.',
    (t) => ({
      html: `<main>${button(t, t('Simpan', 'Save'))}<output></output></main>`,
      css: centered + box + `button{min-width:150px}button.done{background:#126742}`,
      js: `${start}const out=document.querySelector("output")
 go.onclick=async()=>{go.disabled=true;go.classList.remove('done');out.textContent='';go.textContent="${t('Menyimpan…', 'Saving…')}"
 await out.animate([],850).finished
 go.disabled=false;go.classList.add('done');go.textContent="${t('Simpan lagi', 'Save again')}";out.textContent="${t('Simulasi selesai.', 'Simulation complete.')}"}`,
    }),
  ),
  guide(
    'C02',
    'press',
    'feedback',
    'Pemuatan artikel|Article loading',
    'Muat ulang untuk melihat struktur sebelum isi tersedia.|Reload to see the structure before content appears.',
    'Ruang yang disediakan menjaga posisi judul dan gambar saat menunggu.|Reserved space keeps headings and images in place while loading.',
    'Jangan menunggu hanya agar efek terlihat.|Do not delay real content to show placeholders.',
    'Pertahankan isi lama dan tampilkan status pembaruan.|Keep old content with a refresh status.',
    (t) => ({
      assets: ['valley.webp'],
      html: `<main class="stack"><article><img src="valley.webp" alt=""><h2>${t('Menjelajah danau', 'Explore the lake')}</h2></article>${button(t, t('Muat ulang', 'Reload'))}</main>`,
      css:
        box +
        `article{background:white;border-radius:16px;overflow:hidden}img{width:100%;height:165px;object-fit:cover}h2{margin:1rem}.pending img,.pending h2{background:#d7e2e8;color:transparent}.pending img{opacity:0}.pending{background:linear-gradient(#d7e2e8 165px,white 165px)}`,
      js: `${start}const article=document.querySelector("article")
 setupPlayback(async()=>{go.disabled=true;article.className="pending";article.setAttribute("aria-busy","true")
 await article.animate([],1250).finished
 article.className="";article.setAttribute("aria-busy","false");go.disabled=false})`,
    }),
  ),
  guide(
    'C03',
    'press',
    'feedback',
    'Jumlah tahap selesai|Completed steps',
    'Selesaikan tiap langkah hingga 100%.|Complete each step to reach 100%.',
    'Tugas dengan jumlah pasti menunjukkan sisa pekerjaan secara jujur.|A fixed step count gives an honest estimate of remaining work.',
    'Jangan gunakan persentase semu untuk proses tak terukur.|Avoid made-up percentages for unknown durations.',
    'Gunakan status sedang diproses tanpa angka.|Use an unnumbered pending state.',
    (t) => ({
      aliases: 'loading progres langkah selesai progress bar persentase track steps',
      variant: {
        engine: 'css',
        js: '',
        html: `<main class="panel stack"><form class="stack">
          <fieldset><legend>${t('Tandai berkas yang selesai', 'Check completed files')}</legend>
            ${['01.svg', '02.svg', '03.svg', '04.svg'].map((name, i) => `<input id="step${i}" type="checkbox"><label for="step${i}">${name}</label>`).join('')}
          </fieldset>
          <div class="meter" aria-live="polite">
            ${[0, 1, 2, 3, 4].map((n) => `<div><progress value="${n}" max="4" aria-label="${t('Kemajuan', 'Progress')}"></progress><output>${n * 25}%</output></div>`).join('')}
          </div>
          <button type="reset">${t('Mulai ulang', 'Reset')}</button>
        </form></main>`,
        css: `
          fieldset{display:grid;grid-template-columns:repeat(2,1.3rem minmax(0,1fr));gap:.4rem;min-inline-size:0;padding:0;border:0;margin:0}
          legend{font-weight:650;margin-bottom:.6rem}
          label{font-size:.88rem;display:flex;align-items:center;padding:.1rem .25rem;border-radius:.45rem;cursor:pointer}input:checked + label{background:#e3f9f4}
          input{margin:0;width:1.2rem}
          .meter>div{display:none}
          ${[0, 1, 2, 3, 4]
            .map((n) => {
              const checked = Array(n).fill('input:checked').join(' ~ ')
              const more = checked ? checked + ' ~ input:checked' : 'input:checked'
              const min = n ? `:has(${checked})` : ''
              return `fieldset${min}:not(:has(${more})) + .meter>div:nth-child(${n + 1}){display:grid;gap:.35rem}`
            })
            .join('\n')}`,
      },
      html: `<main class="panel stack"><progress value="0" max="4" aria-label="${t('Kemajuan', 'Progress')}"></progress><output>0%</output>${button(t, t('Selesaikan tahap', 'Complete a step'))}</main>`,
      css: box + 'progress{width:100%;height:22px}output{font-size:2rem;font-weight:600}',
      js: `${start}const progress=document.querySelector("progress")
 go.onclick=()=>{progress.value=progress.value===4?0:progress.value+1;document.querySelector("output").textContent=25*progress.value+"%";go.textContent=progress.value===4?"${t('Mulai ulang', 'Reset')}":"${t('Selesaikan tahap', 'Complete a step')}"}`,
    }),
  ),
  guide(
    'C05',
    'press',
    'feedback',
    'Pemberitahuan singkat|Toast receipt',
    'Buat salinan lokal, lalu tutup pesannya.|Make a local copy, then dismiss the message.',
    'Konfirmasi ringan menjaga fokus pada dokumen aktif.|Lightweight confirmation keeps focus on the active document.',
    'Kesalahan kritis bisa hilang bila hanya berupa notifikasi.|Critical errors can be missed in a temporary toast.',
    'Pasang pesan tetap di dekat tindakan.|Place persistent feedback by the action.',
    (t) => ({
      html: `<main>${button(t, t('Duplikat dokumen', 'Duplicate document'))}<ol><li>${t('Draf', 'Draft')}</li></ol><div hidden><output></output><button>${t('Tutup', 'Dismiss')}</button></div></main>`,
      css:
        box +
        `main>div{position:fixed;bottom:1rem;right:1rem;padding:.6rem .9rem;background:#152b43;color:white;border-radius:12px}button+ol{margin-top:1rem}div button{font-weight:650}`,
      js: `${start}const toast=document.querySelector("div"),list=document.querySelector("ol")
 go.onclick=()=>{const item=document.createElement("li");item.textContent="${t('Salinan', 'Copy')} "+list.children.length;list.append(item);toast.hidden=false;document.querySelector("output").textContent=item.textContent+" ${t('dibuat.', 'created.')}"}
 toast.querySelector("button").onclick=()=>{toast.hidden=true;go.focus()}`,
    }),
  ),
  guide(
    'C13',
    'input',
    'feedback',
    'Cincin progres|Progress ring',
    'Geser nilai untuk mengisi lingkaran.|Move the slider to fill the circle.',
    'Indikator ringkas cocok di satu baris unduhan.|A compact indicator fits inside a download row.',
    'Sudut sulit dibandingkan secara tepat tanpa angka.|Angles are hard to compare without numbers.',
    'Tampilkan angka persentase di tengah.|Print the percentage in the center.',
    (t) => ({
      html: `<main><output>62%</output><input aria-label="${t('Kemajuan', 'Progress')}" type="range" value="62"></main>`,
      css:
        centered +
        `output{--value:62%;display:grid;place-items:center;width:155px;aspect-ratio:1;border-radius:50%;font-size:1.8rem;background:radial-gradient(closest-side,white 83%,transparent 84%),conic-gradient(#1368df var(--value),#d3deeb 0)}input{width:72%}`,
      js: `const range=document.querySelector("input"),ring=document.querySelector("output")
 range.oninput=()=>{ring.textContent=range.value+"%";ring.style.setProperty("--value",ring.textContent)}`,
    }),
  ),
  guide(
    'C53',
    'hover',
    'feedback',
    'Tombol mengangkat|Raised button',
    'Sorot atau fokuskan tombol, lalu tekan.|Hover or focus the button and press.',
    'Gerak pendek membedakan tindakan utama dari keterangan.|A short lift distinguishes an action from its caption.',
    'Perpindahan jauh dapat menggeser sasaran klik.|Large translations displace the click target.',
    'Ganti warna latar dan tampilkan garis fokus.|Change the surface color and show a focus outline.',
    (t) => ({
      html: `<main>${button(t, t('Tandai dibaca', 'Mark as read'))}</main>`,
      css:
        centered +
        `button{padding:1rem 1.5rem;background:#096353}button[aria-pressed=true]{background:#1e3959}`,
      ...gsapCode(`${start}const lift=gsap.to(go,{paused:true,duration:.26,y:-7,boxShadow:"0 16px 16px #1030562b"})
 reduce.onchange=()=>lift.pause(0)
 go.onmouseenter=go.onfocus=()=>{if(!reduce.matches)lift.play()}
 go.onmouseleave=go.onblur=()=>lift.reverse()
 go.onclick=()=>{const on=go.getAttribute("aria-pressed")!=="true";go.setAttribute("aria-pressed",String(on));go.textContent=on?"${t('Sudah dibaca', 'Read')}":"${t('Tandai dibaca', 'Mark as read')}"}`),
    }),
  ),
  guide(
    'C17',
    'press',
    'feedback',
    'Centang daftar|Checklist completion',
    'Tandai tiap persiapan yang sudah selesai.|Check off each preparation.',
    'Daftar pemeriksaan membantu pengguna melihat hal yang terlewat.|A checklist helps spot missed items.',
    'Hindari centang otomatis atas persetujuan pengguna.|Never preselect a consent choice.',
    'Tampilkan jumlah langkah tersisa dengan teks.|Show the remaining count in words.',
    (t) => ({
      html: `<main class="panel stack">${[t('Sketsa', 'Sketch'), t('Warna', 'Color'), t('Uji', 'Test')].map((label) => `<label class="row"><input type="checkbox"><span>${label}</span></label>`).join('')}<output>0 / 3</output></main>`,
      css:
        box +
        'input{width:22px}input:checked+span{text-decoration:line-through;color:#446057}output{font-size:1.3rem}',
      js: `document.onchange=()=>document.querySelector("output").textContent=document.querySelectorAll("input:checked").length+" / 3"`,
    }),
  ),
]

const copy = (t) =>
  t(
    'Langit perlahan menjadi biru di atas garis perbukitan.',
    'The sky slowly turns blue above the line of hills.',
  )
export const typography = [
  guide(
    'D01',
    'input',
    'explain',
    'Ukuran judul cair|Fluid heading size',
    'Ubah lebar bidang untuk melihat skala teks.|Resize the surface to see type scale.',
    'Judul artikel beradaptasi dengan lebar ruang baca.|An article title adapts to the reading area.',
    'Jangan mengabaikan batas minimum huruf.|Never remove the minimum readable size.',
    'Gunakan ukuran tetap dalam rem.|Use a fixed size in rem.',
    (t) => ({
      html: `<main><div><h1>${t('Arus air', 'Water flow')}</h1></div><input type="range" min="45" max="100" value="100" aria-label="${t('Lebar', 'Width')}"></main>`,
      css:
        centered +
        `div{container-type:inline-size;border:1px dashed #567592;width:100%;padding:.85rem}h1{margin:0;font-size:clamp(1.3rem,13cqw,5rem);overflow-wrap:anywhere}input{width:85%}`,
      js: `document.querySelector("input").oninput=e=>document.querySelector("div").style.width=e.target.value+"%"`,
    }),
  ),
  guide(
    'D06',
    'press',
    'organize',
    'Ringkasan tiga baris|Three-line summary',
    'Buka seluruh ringkasan lalu ringkas kembali.|Expand and collapse the summary.',
    'Pratinjau bacaan menjaga ukuran baris daftar relatif stabil.|Text previews keep list sizes relatively stable.',
    'Jangan memotong peringatan atau syarat penting.|Never truncate important conditions or warnings.',
    'Sediakan tautan ke artikel lengkap.|Link to the full article.',
    (t) => ({
      html: `<main class="panel"><p>${copy(t)} ${t('Permukaan danau memantulkan langit. Ketika angin berhenti, jejak air di belakang perahu pun hilang.', 'The lake mirrors the sky. When the wind drops, even the wake of the boat disappears.')}</p>${button(t, t('Baca semua', 'Read more'))}</main>`,
      css: 'main{max-width:20rem}p:not(.full){display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}button{margin-top:.8rem}',
      js: `${start}go.setAttribute("aria-expanded","false");go.onclick=()=>{const full=document.querySelector("p").classList.toggle("full");go.setAttribute("aria-expanded",String(full));go.textContent=full?"${t('Ringkas', 'Collapse')}":"${t('Baca semua', 'Read more')}"}`,
    }),
  ),
  guide(
    'D08',
    'press',
    'feedback',
    'Hitung jarak|Distance counter',
    'Putar kenaikan jarak dari nol.|Play the distance count from zero.',
    'Rekap perjalanan memperlihatkan akumulasi jarak.|A journey recap shows distance accumulated.',
    'Jangan menganimasikan nominal yang sedang diverifikasi.|Avoid counting through financial values during verification.',
    'Beri pembaca layar nilai akhir saja.|Give screen readers only the final value.',
    (t) => ({
      html: `<main><h1 aria-label="128 km"><span aria-hidden="true">128</span> km</h1>${button(t)}</main>`,
      css:
        centered +
        `body{background:#ddf6e8}h1{font-size:clamp(2.5rem,12vw,5rem);font-variant-numeric:tabular-nums}`,
      ...gsapCode(`const tween=gsap.from("h1 span",{textContent:0,snap:{textContent:1},duration:1.8,immediateRender:false,paused:true})
 setupPlayback(()=>reduce.matches?tween.progress(1):tween.restart())`),
    }),
  ),
  ...[
    [
      'D11',
      'Huruf satu per satu|One letter at a time',
      'chars',
      'Nama pendek dapat terbaca saat ritme huruf muncul.|Short names stay legible as letters arrive.',
    ],
    [
      'D12',
      'Urutan kata|Word sequence',
      'words',
      'Narasi singkat bisa memberi penekanan pada kata kunci.|A short narration can emphasize its key words.',
    ],
    [
      'D13',
      'Teks dari balik batas|Masked lines',
      'lines',
      'Judul majalah dapat masuk sesuai pemenggalan baris sebenarnya.|A magazine title can enter along its actual line breaks.',
    ],
  ].map(([id, title, type, why]) =>
    guide(
      id,
      'press',
      'explore',
      title,
      'Putar kemunculan teks dari bawah.|Play the text entrance from below.',
      why,
      'Hindari untuk petunjuk yang harus langsung dibaca.|Skip for instructions that must be read immediately.',
      'Biarkan teks utuh dan tampil seketika.|Keep the words together and visible.',
      (t) => ({
        html: `<main><h1>${type === 'chars' ? 'Panorama' : copy(t)}</h1>${button(t)}</main>`,
        css:
          centered +
          `body{background:${type === 'lines' ? '#143369' : type === 'words' ? '#352547' : '#132238'};color:white}h1{font:${type === 'chars' ? '600 10vw' : 'italic clamp(1.7rem,6vw,3.5rem)'} /1.1 Georgia,serif;max-width:16ch;overflow-wrap:anywhere}button{background:#fff;color:#172334}`,
        ...gsapCode(
          `let split,anim
 setupPlayback(()=>{
 if(reduce.matches)return
 anim?.kill();split?.revert()
 split=SplitText.create("h1",{type:"${type}",mask:"${type}"})
 return anim=gsap.from(split.${type},{yPercent:110,duration:.56,stagger:${type === 'lines' ? '.17' : '.07'},ease:"power3.out"})
 })
 return ()=>{anim?.kill();split?.revert()}`,
          ['SplitText'],
        ),
      }),
    ),
  ),
  guide(
    'D10',
    'view',
    'explore',
    'Huruf awal besar|Editorial initial',
    'Bandingkan ukuran huruf awal dan teks biasa.|Compare the first letter with the body text.',
    'Huruf awal menandai permulaan bab dalam esai panjang.|A large initial marks the first paragraph in an essay.',
    'Hindari pada label pendek atau antarmuka transaksi.|Avoid on short labels and checkout screens.',
    'Gunakan jarak paragraf untuk menandai bab.|Use paragraph spacing to mark a chapter.',
    (t) => ({
      html: `<main><p>${copy(t)} ${t('Riak air menghapus bayangan pepohonan di tepi danau.', 'Ripples erase the reflection of trees on the lakeshore.')}</p></main>`,
      css: `body{background:#f8f0de}p{font:1.6rem/1.45 Georgia,serif}p::first-letter{float:left;font-size:4em;line-height:.78;color:#a2381b;padding:.1em .1em 0 0}`,
    }),
  ),
]
