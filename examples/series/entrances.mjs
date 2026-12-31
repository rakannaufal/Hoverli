import { specimen, limits, palette, pick, replay } from './studio.mjs'
import { range } from '../helpers.mjs'

const photo = (file = 'ridge') => `<img alt="" src="${file}.webp">`
const mark =
  '<svg viewBox="0 0 64 64" width="64" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="m14 32 12 12 25-26"/></svg>'
const row = (...items) => '<div class="line">' + items.join('') + '</div>'
const graphic = (elements) =>
  `<svg width="320" viewBox="0 0 320 144" aria-hidden="true">${elements}</svg>`

// Each lesson uses the library's actual keyframes. A static scene remains visible before playback.
function motion(code, keyframes, title, where, action, reason, draw, css, options = {}) {
  const {
    kind = 'arrival',
    topic = 'motion',
    component = 'panel',
    assets = [],
    duration = 820,
    extra = '',
  } = options
  const sequence = keyframes.split(' ')
  const style = sequence
    .map(
      (name, i) =>
        `.playing .m${i}{animation:${name} ${duration}ms var(--ease-out) var(--delay,140ms) both}`,
    )
    .join('\n')
  return specimen({
    id: code + 'a',
    title,
    task: action,
    where,
    reason: where
      .split('|')
      .map((w, i) => w + '. ' + reason.split('|')[i])
      .join('|'),
    result: options.result || reason,
    component,
    topic,
    goal: topic === 'status' ? 'feedback' : 'explain',
    advice: limits[kind],
    aliases: keyframes,
    make(t) {
      const label = pick(t, title)
      const figure = draw(t)
      return {
        engine: 'animatecss',
        technique: 'Animate.css · ' + keyframes.replaceAll(' ', ' + '),
        assets,
        html: `<main><div role="img" aria-label="${label}" class="stage">${figure}</div>${replay(t)}</main>`,
        css: palette + css + '\n' + style + '\n' + extra,
        js: `const stage=document.querySelector('.stage')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let effects=[]
function finish(){for (const effect of effects)effect.finish()}
reduce.addEventListener('change',finish)
setupPlayback(async()=>{
  stage.classList.remove('playing')
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  if(reduce.matches)return
  stage.classList.add('playing')
  effects=stage.getAnimations({subtree:true})
  await Promise.allSettled(effects.map(effect=>effect.finished))
})`,
      }
    },
  })
}
const sheet =
  '.stage{padding:0}.stage>section{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:1rem}.back{background:var(--canvas) var(--texture) center/100% 100% no-repeat;color:var(--ink)}.front{background:var(--sky);color:var(--navy)}'
const band = '.stage{background:var(--canvas) var(--texture) center/100% 100% no-repeat;color:var(--ink)}'
const motionText = { topic: 'type', component: 'text', kind: 'type' }
const photoStudy = { component: 'image', assets: ['ridge.webp', 'valley.webp'], kind: 'spatial' }
const status = { topic: 'status', component: 'message', kind: 'attention' }
const spatial = { kind: 'spatial', component: 'section' }
export const entrances = [
  motion(
    'b61',
    'fadeIn',
    'Petunjuk titik potong|Crop guide',
    'Penyunting foto|Photo editor',
    'Amati garis sepertiga saat foto siap dipotong.|Watch the thirds grid appear when the image is ready to crop.',
    'Garis muncul tanpa mengubah posisi foto sehingga titik potong tetap jelas.|The grid appears without shifting the photo, keeping the crop precise.',
    () => photo() + '<div class="m0"></div>',
    '.stage{padding:0;height:clamp(175px,50vw,246px)}.m0{position:absolute;inset:10%;border:2px solid white;background:linear-gradient(90deg,transparent 33%,#fff 33% 33.4%, transparent 33.4% 66%,white 66% 66.4%, transparent 66.4%),linear-gradient(transparent 33%,white 33% 33.6%,transparent 33.6% 66%,white 66% 66.6%,transparent 66.6%)}',
    { component: 'image', assets: ['ridge.webp'] },
  ),
  motion(
    'b62',
    'fadeOut',
    'Label pada peta|Map label',
    'Peta jalur sepeda|Cycle route map',
    'Lihat nama jalur sesaat sebelum memudar.|Look for the trail name before it fades.',
    'Rute tetap terlihat setelah label sementara menghilang.|The route stays visible after the temporary label disappears.',
    (t) =>
      graphic(
        '<path d="M0 110Q80 0 140 60T320 30M10 30Q160 160 300 112" stroke="#b2cbd6" fill="none" stroke-width="12"/><path d="M15 94Q97 110 139 70T310 50" stroke="#095f92" fill="none" stroke-width="7"/><circle cx="139" cy="70" r="10" fill="#89aaff" stroke="var(--ink)" stroke-width="3"/>',
      ) +
      '<span class="tile m0">' +
      t('Jalur pesisir', 'Coastal trail') +
      '</span>',
    '.stage{background-color:var(--canvas)}.m0{position:absolute;top:16%}',
    { kind: 'exit', component: 'message' },
  ),
  motion(
    'b63',
    'slideInRight',
    'Daftar bab|Chapter list',
    'Pemutar buku audio|Audiobook player',
    'Ikuti daftar dari tepi kanan.|Follow the list from the right edge.',
    'Arah masuk menunjukkan tempat daftar disimpan saat ditutup.|Entry direction suggests where the list goes when closed.',
    (t) =>
      '<strong class="big">03 / 09</strong><section class="m0"><small>01　' +
      t('Awal', 'Start') +
      '</small><small>02　' +
      t('Musim', 'Seasons') +
      '</small><strong>03　' +
      t('Senja', 'Dusk') +
      '</strong></section>',
    band +
      '.stage{justify-items:start}.m0{position:absolute;right:0;inset-block:0;display:grid;align-content:center;gap:1rem;padding:1.2rem;background:var(--contour-sky);color:var(--navy);width:58%}',
    { component: 'list' },
  ),
  motion(
    'b64',
    'bounceIn',
    'Stempel lolos|Approval stamp',
    'Pemeriksaan berkas|File review',
    'Lihat stempel memantul sebelum berhenti.|Watch the stamp bounce into place.',
    'Stempel menandai akhir pemeriksaan tanpa menutupi nama berkas.|The stamp marks completion without covering the file name.',
    (t) =>
      '<article><b>Studio.pdf</b><div class="stripe"></div><div class="stripe"></div><div class="m0 disc">' +
      t('LOLOS', 'PASSED') +
      '</div></article>',
    '.stage{background:var(--canvas) var(--texture) center/100% 100% no-repeat}article{width:200px;padding:1.3rem 1rem 3rem;background:white;position:relative;border-radius:12px}.stripe{margin-top:.7rem}.m0{position:absolute;right:6px;bottom:4px;color:white;border:4px double;width:78px;background:var(--accent);rotate:-12deg;font-size:.8rem;font-weight:800}',
    { component: 'message' },
  ),
  motion(
    'b65',
    'zoomIn',
    'Keterangan kursi|Seat details',
    'Denah pertunjukan|Theater seating',
    'Ikuti rincian yang tumbuh dari kursi terpilih.|Watch the details grow from the selected seat.',
    'Asal pembesaran memperjelas kursi yang sedang diperiksa.|The scale origin identifies the seat under review.',
    (t) =>
      '<div class="seats">' +
      range(35, (i) => '<i class="' + (i === 17 ? 'chosen' : '') + '"></i>') +
      '</div><span class="tile m0">C4 · ' +
      t('Tengah', 'Center') +
      '</span>',
    '.seats{display:grid;grid-template-columns:repeat(7,1fr);gap:7px;width:min(100%,222px)}i{aspect-ratio:1;background:var(--soft);border-radius:40% 40% 15% 15%}i.chosen{background:var(--sea)}.m0{position:absolute;bottom:56%;transform-origin:50% 120%}',
    { component: 'dialog' },
  ),
  motion(
    'b66',
    'zoomOut',
    'Kembali ke penanda|Back to marker',
    'Titik minat di peta|Map points of interest',
    'Perhatikan foto mengecil ke titik asalnya.|Watch the photo shrink into its marker.',
    'Penanda bertahan sehingga lokasi masih mudah ditemukan.|The persistent marker makes the location easy to recover.',
    () => '<div class="disc"></div><figure class="m0">' + photo('valley') + '</figure>',
    '.stage{background-color:var(--canvas)}.disc{background:var(--sea);width:28px;outline:6px solid var(--line)}figure{position:absolute;width:60%;margin:0;padding:6px;border-radius:16px;background:white}',
    { kind: 'exit', assets: ['valley.webp'], component: 'image' },
  ),
  motion(
    'b67',
    'backInLeft',
    'Lembar undangan|Invitation',
    'Undangan ruang kerja|Workspace invitation',
    'Amati amplop bergerak dari jauh lalu mendekat.|Watch the envelope travel from the distance into the foreground.',
    'Perubahan kedalaman memisahkan undangan dari daftar yang tetap diam.|The change in depth separates the invite from the stationary list.',
    () =>
      graphic(
        '<path d="M5 20H315M5 72H315M5 124H315" stroke="#dbe4eb" stroke-width="16" stroke-linecap="round"/><g class="m0"><rect x="67" y="12" width="186" height="120" rx="13" fill="#095f92"/><path d="M67 26 160 94 253 26" stroke="#71bcff" fill="none" stroke-width="5"/><circle cx="160" cy="88" r="20" fill="#e3f1fa"/></g>',
      ),
    '.m0{transform-origin:center}',
    { component: 'message' },
  ),
  motion(
    'b68',
    'bounceInDown',
    'Penanda tujuan|Destination pin',
    'Peta pertemuan|Meeting map',
    'Lihat ujung pin menyentuh lantai lalu memantul.|Watch the tip of the pin hit the ground and bounce.',
    'Pantulan berakhir tepat di titik pertemuan.|The bounce settles on the meeting point.',
    () =>
      graphic(
        '<ellipse cx="160" cy="123" rx="110" ry="19" fill="#b2dff3"/><ellipse cx="160" cy="123" rx="41" ry="8" fill="#095f92"/><g class="m0"><path d="M160 123Q113 75 113 52a47 47 0 1 1 94 0Q207 75 160 123" fill="var(--contour-blue)"/><circle cx="160" cy="52" r="19" fill="#a8e6ff"/></g>',
      ),
    '.stage{background-color:var(--canvas)}',
    { component: 'path', duration: 1150 },
  ),
  motion(
    'b69',
    'fadeOutUp',
    'Poin tambahan|Bonus points',
    'Latihan harian|Daily practice',
    'Ikuti angka tambahan di atas skor.|Track the bonus above the score.',
    'Bonus terangkat dan menghilang sementara jumlah akhir tetap terbaca.|The bonus lifts away while the final score stays legible.',
    (t) =>
      '<strong class="big">1 280</strong><b class="m0">+ 80</b><small>' +
      t('Poin latihan', 'Practice points') +
      '</small>',
    band +
      '.stage{align-content:center;gap:.35rem}.m0{position:absolute;bottom:62%;color:var(--accent)}.stage .big{font-size:2.8rem}',
    { kind: 'exit', component: 'text' },
  ),
  motion(
    'b70',
    'zoomInDown',
    'Detail punggung bukit|Ridge detail',
    'Halaman sampul album|Album cover',
    'Ikuti potongan gambar yang mendekat ke pusat.|Follow the crop as it moves toward the center.',
    'Detail gambar memperoleh fokus sebelum judul dibaca.|The crop draws attention before the title is read.',
    () => photo() + '<div class="m0 disc">' + photo() + '</div>',
    '.stage{padding:0;height:220px}.stage>img{filter:brightness(.45)}.m0{width:153px;position:absolute;overflow:hidden;border:5px solid white}.m0 img{scale:1.45}',
    { component: 'image', assets: ['ridge.webp'] },
  ),
  motion(
    'b71',
    'zoomOutUp',
    'Detail ke lanskap|Detail to landscape',
    'Atlas fotografi|Photography atlas',
    'Lihat detail diangkat untuk membuka lanskap.|Watch the close-up lift to reveal the landscape.',
    'Konteks sekeliling muncul tanpa memindahkan garis horizon.|The surrounding context appears without moving the horizon.',
    () => photo('valley') + '<div class="m0">' + photo('valley') + '</div>',
    '.stage{padding:0;height:220px}.m0{inset:0;position:absolute;overflow:hidden}.m0 img{scale:2.4}',
    { component: 'image', assets: ['valley.webp'], kind: 'spatial' },
  ),
  motion(
    'b72',
    'rollIn',
    'Piringan rekaman|Record sleeve',
    'Pemutar album|Album player',
    'Amati pusat piringan saat tiba di pemutar.|Follow the center as the record rolls into the player.',
    'Putaran berhenti ketika lubang piringan tepat di poros.|Rotation stops with the spindle centered in the record.',
    () => '<div class="disc m0"><div class="disc"><i></i></div></div>',
    '.stage{background-color:var(--canvas)}.m0{width:155px;background:repeating-radial-gradient(var(--accent) 0 3px,var(--contour-sky) 4px 5px)}.disc .disc{width:45%;background:conic-gradient(var(--line) 70%,white 70%)}i{width:11px;height:11px;border-radius:50%;background:var(--navy)}',
    { component: 'image' },
  ),
  motion(
    'b73',
    'swing',
    'Papan jam buka|Opening hours sign',
    'Jadwal toko|Store hours',
    'Perhatikan ayunan mereda dari titik gantung.|Watch the swing settle around its hook.',
    'Poros yang tetap membuat tanda jam buka terasa tergantung.|A fixed pivot makes the opening hours sign feel suspended.',
    (t) =>
      '<article class="m0"><div class="tile"><small>' +
      t('Buka hari ini', 'Open today') +
      '</small><b>09.00 – 16.00</b></div></article>',
    '.stage{background:var(--canvas) var(--texture) center/100% 100% no-repeat}article{padding-top:48px;position:relative;transform-origin:top center}article:before{content:"";position:absolute;top:12px;left:calc(50% - 36px);width:68px;height:68px;rotate:45deg;border:2px solid;z-index:-1}.tile{position:relative;text-align:center}.tile b{font-size:1.35rem}',
    { duration: 1200 },
  ),
  motion(
    'b74',
    'flipInX',
    'Kode pengambilan|Pickup code',
    'Loker penitipan|Pickup locker',
    'Lihat angka terbuka dari sisi yang tipis.|Watch the code open from a thin edge.',
    'Sumbu horizontal mempertahankan posisi baca setelah kode terbuka.|The horizontal axis preserves the reading position once the code appears.',
    (t) =>
      '<small>' + t('Loker 12', 'Locker 12') + '</small><strong class="big tile m0">7 4 9 2</strong>',
    '.stage{background:var(--canvas) var(--texture) center/100% 100% no-repeat;align-content:center;gap:10px}.stage strong{font-variant-numeric:tabular-nums;padding:1rem 1.8rem}',
    { component: 'text' },
  ),
  motion(
    'b75',
    'lightSpeedInRight',
    'Catatan waktu|Lap time',
    'Hasil putaran|Lap results',
    'Amati kemiringan saat waktu tiba dan tegak kembali.|Notice how the incoming time leans and straightens.',
    'Kemiringan memvisualkan laju tanpa mengubah hasil akhir.|The skew conveys speed without altering the result.',
    (t) =>
      '<div><small>' +
      t('Putaran 04', 'Lap 04') +
      '</small><strong class="m0 big">01:24.68</strong></div>',
    band +
      '.stage{background:linear-gradient(112deg,var(--second) 30%,transparent 30%),var(--canvas) var(--texture) center/100% 100% no-repeat}strong{display:block;color:var(--accent);font-style:italic;margin-top:4px}',
    motionText,
  ),
  motion(
    'b77',
    'rubberBand',
    'Tarikan pita|Elastic strap',
    'Petunjuk peregangan|Stretching guide',
    'Amati pita memanjang dan memendek pada dua sumbu.|Watch the strap stretch and compress on two axes.',
    'Perubahan panjang dan tebal menandai bahan yang lentur.|Linked changes in length and width convey elasticity.',
    () => '<div class="m0"><i></i><i></i></div>',
    '.stage{background:var(--canvas) var(--texture) center/100% 100% no-repeat}.m0{background:var(--aqua);display:flex;justify-content:space-between;padding:10px;width:68%;border-radius:42px}i{width:34px;height:34px;background:var(--navy);border-radius:50%}',
    { component: 'path' },
  ),
  motion(
    'b78',
    'bounceInUp',
    'Kunci jawaban|Answer key',
    'Kuis kosakata|Vocabulary quiz',
    'Perhatikan jawaban melewati garis tujuan sebelum berhenti.|Watch the answer overshoot its baseline and settle.',
    'Pantulan membedakan kemunculan jawaban dari pertanyaan yang tetap di tempat.|The bounce distinguishes the answer from the fixed question.',
    (t) =>
      '<small>' +
      t('Apa arti “shore”?', 'What does “pesisir” mean?') +
      '</small><div class="tile m0 big">' +
      t('Pesisir', 'Shore') +
      '</div>',
    '.stage{align-content:center;gap:1rem}.stage .tile{background:var(--contour-sky);color:var(--navy);width:90%;text-align:center}',
    { component: 'panel' },
  ),
  motion(
    'b81',
    'hinge',
    'Label kedaluwarsa|Expired label',
    'Daftar acara|Event list',
    'Perhatikan sudut kiri atas tetap menempel sebelum label jatuh.|Watch the upper left corner hold until the label drops.',
    'Tanggal tetap terlihat sesudah label sementara terlepas.|The date stays visible after the temporary tag drops.',
    (t) =>
      '<strong class="big">16.12</strong><span class="tile m0">' + t('Hari ini', 'Today') + '</span>',
    '.stage{background:var(--canvas) var(--texture) center/100% 100% no-repeat;align-content:center;gap:1rem}.m0{transform-origin:top left}.stage strong{font-size:3rem}',
    { kind: 'exit', duration: 1450 },
  ),
  motion(
    'b82',
    'zoomOut',
    'Menutup palet|Closing the palette',
    'Pemilih warna|Color picker',
    'Amati sampel menyusut ke titik tengah.|Watch the swatches shrink to the center.',
    'Pilihan akhir tetap terlihat di pusat setelah opsi lain ditutup.|The chosen color remains at the center when alternatives close.',
    () =>
      '<div class="disc"></div><div class="disc m0">' +
      range(8, (i) => '<i style="--turn:' + i * 45 + 'deg"><svg viewBox="0 0 29 29"><rect width="29" height="29" fill="hsl(' + i * 45 + ' 70% 66%)"/></svg></i>') +
      '</div>',
    '.stage>.disc:first-child{width:40px;background:var(--sea)}.m0{position:absolute;width:140px}i{position:absolute;overflow:hidden;width:29px;height:29px;rotate:var(--turn);transform-origin:center 70px;top:0;border-radius:55% 55% 9px 9px}',
    {
      kind: 'exit',
      component: 'selector',
      extra:
        '.playing .m0{animation-timing-function:ease-in;animation-name:collapse}@keyframes collapse{from{transform:scale(1)}to{transform:scale(0)}}.playing i{animation:zoomOut .75s .25s both}',
    },
  ),
  motion(
    'b83',
    'rotateOutUpLeft rotateOutUpRight rotateOutDownLeft rotateOutDownRight',
    'Melepas empat sudut|Clearing four corners',
    'Tampilan cuplikan|Preview mode',
    'Lihat empat bagian lepas dari sudut yang berlainan.|Watch four pieces depart on different pivots.',
    'Arah keluar membuka bidang tengah untuk gambar lengkap.|The exits clear the center for the full image.',
    () => photo() + range(4, (i) => '<span class="m' + i + '"></span>'),
    '.stage{padding:0;height:224px}.stage span{position:absolute;inset:0 50% 50% 0;background:var(--sky);transform-origin:bottom left}.stage span:nth-of-type(even){left:50%;right:0;background:var(--aqua);transform-origin:bottom right}.stage span:nth-of-type(n+3){top:50%;bottom:0;transform-origin:top left}.stage span:last-child{transform-origin:top right}span:after{content:"";position:absolute;inset:12%;border:2px solid var(--navy);border-radius:100% 0}',
    { kind: 'exit', component: 'grid', assets: ['ridge.webp'] },
  ),
  motion(
    'b84',
    'fadeInTopLeft fadeInBottomLeft fadeInTopRight fadeInBottomRight',
    'Susunan bingkai|Frame assembly',
    'Logo geometris|Geometric logo',
    'Ikuti empat potong menuju titik temu.|Follow four pieces as they converge.',
    'Pertemuan sudut membuat bentuk utuh terbaca dari beberapa bagian.|The corners join to turn separate pieces into a single mark.',
    () => '<div class="seal">' + range(4, (i) => '<i class="m' + i + '"></i>') + '</div>',
    band +
      '.seal{display:grid;grid-template-columns:1fr 1fr;grid-auto-flow:column;grid-template-rows:1fr 1fr;width:140px;aspect-ratio:1;gap:4px}i{background:var(--aqua);border-radius:0 100% 0 100%}i:nth-child(2),i:nth-child(3){border-radius:100% 0;background:var(--sky)}',
    { component: 'grid' },
  ),
  motion(
    'b06',
    'slideOutLeft slideInRight',
    'Kalender mingguan|Weekly calendar',
    'Agenda kelas|Class planner',
    'Ikuti hari aktif ketika minggu berganti.|Follow the selected day into the next week.',
    'Dua deret bergerak bersamaan agar arah waktu mudah diikuti.|The two rows move together to preserve the direction of time.',
    (t) =>
      [0, 1]
        .map(
          (n) =>
            '<section class="m' +
            n +
            '"><small>' +
            t('Pekan ', 'Week ') +
            (n + 1) +
            '</small><div>' +
            range(7, (i) => '<b>' + (1 + n * 7 + i) + '</b>') +
            '</div></section>',
        )
        .join(''),
    sheet +
      '.stage section{align-content:center;gap:1rem;background:var(--canvas) var(--texture) center/100% 100% no-repeat}.stage section div{display:flex;justify-content:space-between;width:100%}b{width:13%;aspect-ratio:1;display:grid;place-items:center;border-radius:50%;background:var(--paper);border:1px solid var(--line)}b:nth-child(4){background:var(--accent);color:white;border-color:var(--accent);text-decoration:underline;text-underline-offset:.2em}.stage:not(.playing) .m1{display:none}',
    { ...spatial, component: 'selector' },
  ),
  motion(
    'b11',
    'fadeOut fadeIn',
    'Dua mode baca|Two reading modes',
    'Pembaca dokumen|Document reader',
    'Cari momen jeda sebelum teks kedua muncul.|Look for the pause before the second text appears.',
    'Teks lama menghilang dahulu agar dua susunan huruf tidak bertumpuk.|The old text disappears first to prevent overlapping letters.',
    (t) =>
      '<section class="m0"><strong class="big">' +
      t('Ringkasan', 'Summary') +
      '</strong></section><section class="m1"><strong>' +
      t('Catatan lapangan', 'Field notes') +
      '</strong><small>2026 / 12</small></section>',
    sheet +
      '.stage{background:var(--canvas) var(--texture) center/100% 100% no-repeat}.stage section{align-content:center;gap:.5rem}.stage .m1{--delay:645ms;background:var(--canvas) var(--texture) center/100% 100% no-repeat;color:var(--ink)}.stage:not(.playing) .m1{display:none}',
    { ...motionText, duration: 440 },
  ),
  motion(
    'b12',
    'fadeOutUp fadeInUp',
    'Naik satu lantai|One floor up',
    'Navigasi gedung|Building navigation',
    'Ikuti angka saat lift naik.|Watch the numbers as the elevator ascends.',
    'Kedua angka bergerak searah dengan perjalanan lift.|Both numbers travel in the direction of the lift.',
    (t) =>
      '<small>' +
      t('Lantai', 'Floor') +
      '</small><div class="lift"><b class="m0">04</b><b class="m1">05</b></div>',
    band +
      '.stage{align-content:center;gap:4px}.lift{display:grid;overflow:clip}.lift b{grid-area:1/1;font-size:5rem;line-height:1.1;color:var(--accent)}.stage:not(.playing) .m1{display:none}',
    { component: 'navigation', kind: 'spatial' },
  ),
  motion(
    'b13',
    'slideOutUp slideInUp',
    'Menuju trek berikutnya|Next track',
    'Antrean audio|Audio queue',
    'Lihat sampul baru mendorong sampul lama ke atas.|Watch a new cover push the old one up.',
    'Sambungan yang rapat menandai satu antrean berkelanjutan.|The uninterrupted seam conveys a continuous queue.',
    () =>
      '<section class="back m0"><b>01 / Orbit</b></section><section class="front m1"><b>02 / Tempo</b></section>',
    sheet +
      '.stage:not(.playing) .m1{display:none}b{font-size:1.8rem;letter-spacing:-.04em;z-index:1}section:before{content:"";position:absolute;width:160px;aspect-ratio:1;border-radius:50%;border:8px double currentColor;opacity:.3}.front:before{border-radius:24px;rotate:25deg}',
    spatial,
  ),
  motion(
    'b14',
    'slideInDown',
    'Rincian cuaca|Weather details',
    'Peta cuaca|Weather map',
    'Perhatikan lapisan cuaca menutup peta diam.|Watch a weather layer cover the static map.',
    'Dasar yang diam menjaga posisi saat prakiraan dibuka.|The stationary base preserves location as the forecast opens.',
    (t) =>
      '<section>' +
      photo('valley') +
      '</section><section class="back m0"><div><small>' +
      t('Angin timur', 'Easterly wind') +
      '</small><b class="big">18 km/h</b></div></section>',
    sheet +
      '.stage section{padding:0}.stage:not(.playing) .m0{clip-path:inset(0 0 50%)}.stage:not(.playing) .m0 div{translate:0 -60%}',
    { ...spatial, assets: ['valley.webp'] },
  ),
  motion(
    'b15',
    'slideOutDown',
    'Buka kartu pos|Uncover a postcard',
    'Album perjalanan|Travel album',
    'Lihat gambar tetap di tempat saat sampul turun.|Notice how the picture stays put as its cover slides down.',
    'Gambar di bawah sampul tidak ikut bergeser.|The image stays fixed beneath the sliding cover.',
    (t) =>
      '<section>' +
      photo() +
      '</section><section class="front m0"><strong class="big">' +
      t('Dari utara', 'From the north') +
      '</strong></section>',
    sheet + '.stage section{padding:0}.stage .front{top:35%;border-top:6px solid var(--navy)}',
    { ...spatial, assets: ['ridge.webp'] },
  ),
  motion(
    'b21',
    'fadeInRight',
    'Catatan fotografer|Photographer notes',
    'Inspektur foto|Photo inspector',
    'Amati panel sempit masuk dari kanan.|Watch a narrow panel enter from the right.',
    'Detail kamera tampil sementara subjek foto tetap terlihat.|Camera details appear while the photo subject stays visible.',
    (t) =>
      '<section>' +
      photo('valley') +
      '</section><section class="m0"><small>' +
      t('Lensa', 'Lens') +
      '</small><strong>50 mm</strong><small>ƒ/2.8</small><small>ISO 200</small></section>',
    sheet +
      '.stage section{padding:0}.stage .m0{left:58%;align-content:center;gap:.8rem;background:var(--canvas) var(--texture) center/100% 100% no-repeat;border-inline-start:1px solid var(--line)}.m0 strong{color:var(--accent);font-size:1.2rem}',
    { kind: 'spatial', topic: 'navigation', component: 'panel', assets: ['valley.webp'] },
  ),
  motion(
    'b22',
    'zoomOut backInUp',
    'Pratinjau unduhan|Download preview',
    'Pengelola dokumen|Document manager',
    'Lihat pratinjau mundur ketika pilihan unduh muncul.|Watch the preview recede as the download options arrive.',
    'Skala yang mengecil memisahkan konteks lama dari tugas saat ini.|The reduced scale separates the previous context from the current task.',
    (t) =>
      '<article class="m0"><b>Studio</b><div class="stripe"></div><div class="stripe"></div></article><div class="tile m1">' +
      t('Unduh', 'Download') +
      ' PDF · 2 MB</div>',
    'article{background:var(--sky);border-radius:12px;padding:1.5rem;width:78%;display:grid;gap:.7rem}.m1{position:absolute;bottom:17%;--delay:300ms}.stripe{background:white}.stage:not(.playing) .m1{display:none}',
    {
      ...spatial,
      extra:
        '.playing .m0{animation-name:recede}@keyframes recede{to{transform:scale(.8) translateY(-26%)}}',
    },
  ),
  motion(
    'b23',
    'zoomOut zoomIn',
    'Tahun ke bulan|Year to month',
    'Ringkasan tanggal|Date summary',
    'Amati perubahan skala setelah memilih tahun.|Notice the scale change after choosing a year.',
    'Angka tahun memberi ruang pada bulan yang lebih rinci.|The year gives way to a more detailed month view.',
    (t) =>
      '<strong class="big m0">2026</strong><strong class="big m1">' +
      t('Desember', 'December') +
      '</strong>',
    band +
      '.stage strong{grid-area:1/1}.m1{--delay:470ms;color:var(--sky)}.stage:not(.playing) .m1{display:none}',
    { ...spatial, duration: 400 },
  ),
  motion(
    'b26',
    'lightSpeedOutLeft lightSpeedInRight',
    'Belokan panorama|Panorama turn',
    'Tur virtual|Virtual tour',
    'Ikuti peralihan cepat antara dua pemandangan.|Follow the quick pan across two scenes.',
    'Gerak miring memberi kesan kamera berpindah cepat.|The slanted movement suggests a quick camera turn.',
    () =>
      '<section class="m0">' +
      photo() +
      '</section><section class="m1">' +
      photo('valley') +
      '</section>',
    sheet + '.stage section{padding:0}.m1{--delay:290ms}.stage:not(.playing) .m1{display:none}',
    { ...photoStudy, duration: 530 },
  ),
  motion(
    'b149',
    'flipInY',
    'Deret kursi|Seating row',
    'Pengumuman blok tempat duduk|Seating block reveal',
    'Ikuti kursi tengah lalu pasangan di kedua sisinya.|Follow the center seat and then its neighbors.',
    'Urutan simetris memusatkan perhatian di kursi acuan.|The symmetric order anchors attention on the middle seat.',
    () =>
      row(
        ...Array.from(
          { length: 7 },
          (_, i) =>
            '<b class="m0" style="--delay:' + (140 + Math.abs(3 - i) * 180) + 'ms">' + (i + 1) + '</b>',
        ),
      ),
    '.stage .line{gap:4px;width:100%}b{flex:1;text-align:center;background:var(--sky);border-radius:35% 35% 4px 4px;padding:1rem 0}b:nth-child(4){background:var(--canvas) var(--texture) center/100% 100% no-repeat;color:var(--ink)}',
    { component: 'grid', duration: 620 },
  ),
  motion(
    'b152',
    'fadeOutLeft',
    'Mengosongkan antrean|Clearing the queue',
    'Riwayat pekerjaan|Job history',
    'Perhatikan baris paling lama keluar lebih dahulu.|Watch the oldest row exit first.',
    'Selisih waktu menjelaskan urutan penyelesaian.|The stagger communicates the order of completion.',
    (t) =>
      '<section><strong>' +
      t('Cetak selesai', 'Printing complete') +
      '</strong>' +
      range(
        3,
        (i) =>
          '<div class="m0 tile" style="--delay:' +
          (230 + i * 260) +
          'ms">' +
          ['Sketch.pdf', 'Type.pdf', 'Proof.pdf'][i] +
          '</div>',
      ) +
      '</section>',
    'section{width:80%;display:grid;gap:6px}.stage .tile{padding:.5rem .9rem;background:var(--soft);color:var(--navy)}',
    { kind: 'exit', component: 'list', duration: 550 },
  ),
  motion(
    'b158',
    'flipOutY jackInTheBox',
    'Buka hadiah|Reveal reward',
    'Hasil latihan|Practice results',
    'Lihat paket menutup sebelum hadiah tampil.|Watch the box close before the reward appears.',
    'Jeda menghindari dua simbol yang tumpang tindih.|The short gap keeps the two symbols from overlapping.',
    (t) =>
      '<div class="m0"></div><div class="disc m1"><small>' +
      t('Peringkat', 'Rank') +
      '</small><b class="big">01</b></div>',
    band +
      '.m0,.m1{grid-area:1/1;width:120px;aspect-ratio:1}.m0{background:linear-gradient(90deg,transparent 42%,var(--coral) 42% 58%,transparent 58%),linear-gradient(var(--sky) 30%,white 30% 36%,var(--sky) 36%);border-radius:10px}.m1{--delay:740ms;color:var(--navy);background:var(--butter);align-content:center}.stage:not(.playing) .m1{display:none}',
    { duration: 540, component: 'message' },
  ),
  motion(
    'b165',
    'heartBeat',
    'Denyut rekaman|Recording pulse',
    'Indikator perekam|Recorder status',
    'Amati dua denyut di dekat penghitung waktu.|Watch a pair of pulses next to the clock.',
    'Denyut awal menarik perhatian tanpa menggerakkan angka waktu.|The initial pulse attracts attention without moving the timer.',
    (t) =>
      row(
        '<i class="m0 disc"></i>',
        '<div><small>' + t('Merekam', 'Recording') + '</small><b>00:01</b></div>',
      ),
    band + 'i{width:42px;background:var(--coral)}.line{gap:1.25rem}b{font-size:2rem}',
    { ...status, duration: 1250 },
  ),
  motion(
    'd04',
    'rotateInDownLeft slideInUp swing',
    'Komposisi judul|Title composition',
    'Judul festival|Festival title',
    'Ikuti huruf masuk, baris kedua naik dan titik berayun.|Follow the rotating type, rising line and swinging dot.',
    'Tiga gerakan menyusun judul sesuai urutan bacanya.|Three movements assemble the title in reading order.',
    (t) =>
      '<section><b class="m0">' +
      t('Temu', 'Type') +
      '</b><b class="m1">' +
      t('Rupa', 'Fest') +
      '<i class="m2"></i></b></section>',
    '.stage{background:var(--canvas) var(--texture) center/100% 100% no-repeat}b{display:block;font-size:clamp(3rem,12vw,4.8rem);line-height:.86;letter-spacing:-.04em}.m0{transform-origin:left bottom}.m1{--delay:420ms}.m2{--delay:830ms;display:inline-block;width:.28em;height:.28em;background:var(--sea);transform-origin:center -100%;border-radius:50%}',
    { ...motionText, duration: 700 },
  ),
  motion(
    'c32',
    'fadeInDown',
    'Informasi peron|Platform notice',
    'Jadwal keberangkatan|Departure schedule',
    'Lihat pengumuman masuk dari atas jadwal.|Watch the notice appear above the schedule.',
    'Ruang khusus memastikan jadwal tidak bergeser.|A reserved strip keeps the schedule in place.',
    (t) =>
      '<header class="m0">' +
      t('Peron berubah ke 6', 'Platform changed to 6') +
      '</header><div><small>' +
      t('Bandung menuju', 'Bandung to') +
      '</small><strong class="big">Jakarta</strong><p>08.30　/　10.45</p></div>',
    'header{inset:0 0 auto;position:absolute;background:var(--butter);padding:.7rem 1rem;font-weight:600}header+div{margin-top:2.8rem;width:88%}',
    status,
  ),
  motion(
    'c36',
    'tada',
    'Pesan belum dibaca|Unread messages',
    'Kotak masuk tim|Team inbox',
    'Perhatikan angka di sudut amplop.|Watch the number on the envelope.',
    'Gerak terbatas di angka menandai pesan baru tanpa menggoyang ikon.|Only the count moves, so the mailbox stays steady.',
    () => '<div class="mail"><i class="m0 disc">3</i></div>',
    '.stage{background:var(--canvas) var(--texture) center/100% 100% no-repeat}.mail{position:relative;width:128px;height:86px;background:white;border-radius:14px}.mail:before{content:"";position:absolute;inset:0;clip-path:polygon(0 0,50% 54%,100% 0,100% 8%,50% 62%,0 8%);background:var(--sea)}.disc{position:absolute;right:-12px;top:-13px;width:42px;font-size:1.3rem;background:var(--canvas) var(--texture) center/100% 100% no-repeat;color:var(--ink);font-style:normal;font-weight:700}',
    status,
  ),
  motion(
    'c67',
    'shakeX',
    'Kode tidak cocok|Code mismatch',
    'Verifikasi akses|Access check',
    'Lihat kode bergeser dan baca pesan koreksi.|Watch the code shake and read the correction.',
    'Pesan tetap terlihat setelah getaran berhenti.|The correction remains visible after the shake.',
    (t) =>
      '<div><div class="line m0">' +
      range(4, (i) => '<b>' + [5, 0, 3, 2][i] + '</b>') +
      '</div><p>' +
      t('Kode salah. Coba lagi.', 'Invalid code. Try again.') +
      '</p></div>',
    '.stage .line{gap:.4rem}b{display:grid;place-items:center;width:clamp(35px,12vw,52px);height:56px;border-radius:12px;border:1px solid var(--ink);background:var(--canvas);font-size:1.45rem}p{color:var(--ink);font-size:.92rem;padding-top:.7rem}',
    { ...status, component: 'field', duration: 510 },
  ),
  motion(
    'c68',
    'pulse',
    'Koneksi berhasil|Connection confirmed',
    'Pemasangan perangkat|Device pairing',
    'Amati tanda centang saat sambungan siap.|Watch the check when pairing finishes.',
    'Denyut singkat mengonfirmasi hasil tanpa memindahkan pesan.|A quick pulse confirms success without moving the message.',
    (t) =>
      '<div class="disc m0">' +
      mark +
      '</div><strong>' +
      t('Perangkat terhubung', 'Device connected') +
      '</strong>',
    '.stage{align-content:center;gap:1rem}.disc{background:var(--aqua);width:99px;outline:7px solid var(--line)}',
    { ...status, extra: '.playing .m0{animation-iteration-count:2}', duration: 500 },
  ),
]
