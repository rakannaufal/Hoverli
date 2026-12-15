import { guide, gsapCode, scrollScene, button, start, centered } from './recipes.mjs'
import { range } from './helpers.mjs'
const markers = `<div class="line"><i></i></div>`
const timerCSS =
  centered +
  `body{background:#172334;color:#eff8ff}button{background:white;color:#132239}.line{width:min(80%,340px);height:4px;background:#8496b0;border-radius:10px;position:relative;margin:60px 0}.line i{display:block;position:absolute;width:42px;height:42px;left:0;top:-19px;background:#ffa654;border-radius:11px}input{width:100%}`
export const timing = [
  ...[
    [
      'T24',
      'Penggeser waktu|Timeline scrubber',
      'Geser waktu ke posisi tengah atau akhir.|Scrub to the midpoint or the end.',
      'Kontrol progres memudahkan pemeriksaan pose animasi.|A progress slider allows precise pose inspection.',
      `<input type="range" value="0" min="0" max="100" aria-label="Progres / Progress">`,
      `const input=document.querySelector("input");input.oninput=()=>tl.progress(+input.value/100)`,
    ],
    [
      'T28',
      'Kontrol kecepatan|Speed control',
      'Pilih kecepatan dan putar ulang.|Select a speed and replay.',
      'Pengaturan tempo memudahkan pemula melihat urutan gerak.|A pace control lets learners inspect movement.',
      `<select aria-label="Tempo"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>`,
      `reduce.onchange=()=>{if(reduce.matches&&!tl.paused())tl.pause().progress(tl.reversed()?0:1)}
go.onclick=()=>reduce.matches?tl.progress(tl.progress()===1?0:1):tl.timeScale(+document.querySelector("select").value).restart()`,
    ],
    [
      'T29',
      'Gerak pulang pergi|Out and back',
      'Amati gerak maju lalu balik.|Watch one pass and its reverse.',
      'Satu gerak balik mengembalikan indikator ke posisi awal.|A single return brings the marker home.',
      '',
      `tl.repeat(1).yoyo(true);setupPlayback(()=>reduce.matches?tl.totalProgress(1):tl.restart())`,
    ],
    [
      'T40',
      'Balik arah|Reverse playback',
      'Mulai gerak, lalu klik untuk membalik arah.|Start and click again to reverse.',
      'Panel interaktif dapat ditutup di tengah transisi.|An interactive panel can close mid-transition.',
      '',
      `reduce.onchange=()=>{if(reduce.matches&&!tl.paused())tl.pause().progress(tl.reversed()?0:1)}
go.onclick=()=>reduce.matches?tl.progress(tl.progress()===1?0:1):tl.progress()===0||tl.reversed()?tl.play():tl.reverse()`,
    ],
    [
      'T25',
      'Menuju titik penanda|Jump to a label',
      'Pilih satu titik pada lintasan.|Choose a point on the track.',
      'Tombol bab bisa membawa pemutar ke posisi yang tepat.|Chapter controls take a player to an exact position.',
      `<div class="row">${['0%', '50%', '100%'].map((x, i) => `<button data-point="p${i}">${x}</button>`).join('')}</div>`,
      `let move;reduce.onchange=()=>move?.progress(1);document.querySelectorAll("button").forEach(btn=>btn.onclick=()=>{move?.kill();if(reduce.matches)tl.seek(btn.dataset.point);else move=tl.tweenTo(btn.dataset.point,{duration:.55})});return ()=>move?.kill()`,
    ],
  ].map(([id, title, task, why, fields, logic]) =>
    guide(
      id,
      id === 'T24' ? 'input' : 'press',
      'explain',
      title,
      task,
      why,
      'Jangan ikat kontrol ini ke waktu pembayaran atau proses nyata.|Do not tie these controls to real payments or jobs.',
      'Tampilkan awal, tengah, dan akhir dalam tiga gambar.|Show three stills for start, middle and end.',
      (t) => ({
        html: `<main>${markers}${fields}${['T24', 'T25'].includes(id) ? '' : button(t, id === 'T40' ? t('Jalan / Balik', 'Play / Reverse') : t('Putar', 'Play'))}</main>`,
        css: timerCSS,
        ...gsapCode(`const item=document.querySelector("i"),distance=()=>item.parentElement.clientWidth-item.offsetWidth
    const tl=gsap.timeline({paused:true,defaults:{duration:1,ease:"power1.inOut"}})
      .addLabel("p0").to(item,{x:()=>distance()/2,rotation:90}).addLabel("p1").to(item,{x:distance,rotation:180}).addLabel("p2")
    ${['T28', 'T40'].includes(id) ? start : ''}
    addEventListener('resize',()=>{const progress=tl.progress();tl.invalidate().progress(progress)})
    ${logic}`),
      }),
    ),
  ),
  guide(
    'T31',
    'press',
    'explore',
    'Dari kedua tepi|From both edges',
    'Putar dan perhatikan urutan batang.|Play and observe the order of the bars.',
    'Pola simetris mengarahkan perhatian ke pusat pilihan.|A symmetrical entrance points to the center choice.',
    'Hindari jika urutan kronologis menentukan makna.|Avoid if chronological order conveys meaning.',
    'Tampilkan batang utama dengan label.|Label the central bar.',
    (t) => ({
      html: `<main><div>${range(11, (i) => `<i style="height:${50 + (5 - Math.abs(i - 5)) * 19}px"></i>`)}</div>${button(t)}</main>`,
      css:
        centered +
        `body{background:#eeecfe}div{display:flex;width:100%;align-items:center;gap:8px}i{display:block;flex:1;background:#5840b1;border-radius:20px}`,
      ...gsapCode(
        `const anim=gsap.from('i',{scaleY:.1,opacity:.2,stagger:{amount:.7,from:"edges"},paused:true,immediateRender:false});setupPlayback(()=>reduce.matches?anim.progress(1):anim.restart())`,
      ),
    }),
  ),
  guide(
    'T39',
    'press',
    'navigate',
    'Sudut kompas|Compass angle',
    'Pindah dari 350° ke 10° melintasi utara.|Cross north from 350° to 10°.',
    'Penunjuk arah cukup berputar 20° menuju sudut tujuan.|A compass needle only needs to move 20° across north.',
    'Jangan gunakan jika jumlah putaran bermakna.|Avoid when turn count matters.',
    'Ganti arah langsung dan tampilkan nilai derajat.|Snap to the new direction and show degrees.',
    (t) => ({
      html: `<main><div><i></i></div>${button(t, '350° / 10°')}</main>`,
      css:
        centered +
        `div{width:150px;height:150px;border:2px solid #2975c2;border-radius:50%;display:grid;place-items:center}i{height:112px;width:18px;background:linear-gradient(#ff5339 50%,#1b416b 50%);clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}`,
      ...gsapCode(`gsap.set("i",{rotation:350})
   let east=false,tween;setupPlayback(()=>{east=!east;tween?.kill();return tween=gsap.to("i",{rotation:east?"10_short":"350_short",duration:reduce.matches?0:.55})},true)
   return ()=>tween?.kill()`),
    }),
  ),
  guide(
    'T01',
    'scroll',
    'explain',
    'Tiga adegan terkunci|Pinned scenes',
    'Gulir melewati tiga kata berurutan.|Scroll through three consecutive words.',
    'Tur produk bisa mempertahankan satu panggung saat pesan berubah.|A product tour can keep a single stage while messages change.',
    'Jangan tahan pembaca lebih lama dari kebutuhan tiap tahap.|Never pin longer than each step requires.',
    'Susun teks secara vertikal.|Stack text vertically.',
    (t) => ({
      html: `<main>${[t('Bentuk', 'Shape'), t('Warna', 'Color'), t('Gerak', 'Motion')].map((s) => `<h1>${s}</h1>`).join('')}</main>`,
      css: `body{display:block;background:#e1eefd}main{display:grid;place-items:center;height:100svh;margin:auto}h1{font-size:14vw;margin:0}@media(prefers-reduced-motion:no-preference){h1{grid-area:1/1}}`,
      ...scrollScene(
        `const [a,b,c]=document.querySelectorAll("h1")
   gsap.set([b,c],{autoAlpha:0})
   gsap.timeline({defaults:{duration:1},scrollTrigger:{trigger:"main",pin:true,scrub:.2,start:"top top",end:"+=950"}})
    .to(a,{y:-30,autoAlpha:0}).to(b,{autoAlpha:1}).to(b,{autoAlpha:0,scale:1.3}).to(c,{autoAlpha:1})`,
      ),
    }),
  ),
]
