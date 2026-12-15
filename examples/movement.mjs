import { autoChange } from './playback.mjs'
import { guide, gsapCode, button, start, centered, track, art } from './recipes.mjs'
import { range } from './helpers.mjs'

export const movement = [
  guide(
    'B118',
    'press',
    'feedback',
    'Pegas pada sakelar|Spring switch',
    'Tekan sakelar dua kali dengan cepat.|Toggle twice in quick succession.',
    'Gerak pegas membantu mengikuti posisi kontrol yang bisa dibalik.|Spring movement helps track a reversible control.',
    'Pantulan besar bisa mengaburkan status akhir.|A large bounce obscures the final state.',
    'Gunakan perubahan warna dan label seketika.|Switch the label and color immediately.',
    (t) => ({
      engine: 'motion',
      aliases: 'pantul pegas spring physics toggle switch',
      html: `<main><button role="switch" aria-checked="false"><i></i><span>${t('Notifikasi', 'Notifications')}</span></button></main>`,
      css: `body{background:#f5eccc}button{border-radius:50px;width:138px;height:72px;padding:6px;position:relative;color:#453e2c}button[aria-checked=true]{background:#157a55}button i{display:block;background:white;border-radius:100%;width:60px;height:60px;box-shadow:0 5px 12px #0002}button span{position:absolute;top:125%;left:0;width:100%}main{display:grid;place-items:center}`,
      js: `const button=document.querySelector("button"),dot=button.querySelector("i")
 const reduced=matchMedia("(prefers-reduced-motion:reduce)")
 let motion,active=false
 reduced.onchange=()=>{if(reduced.matches){motion?.stop();dot.style.transform="translateX("+(active?66:0)+"px)"}}
 button.onclick=()=>{
   active=!active
   button.setAttribute("aria-checked",String(active))
   motion?.stop()
   const end=active?66:0
   if(reduced.matches)dot.style.transform="translateX("+end+"px)"
   else motion=Motion.animate(dot,{x:end},{type:"spring",stiffness:450,damping:21})
 }
 addEventListener("pagehide",()=>motion?.stop())`,
    }),
  ),
  guide(
    'B105',
    'press',
    'explain',
    'Jejak lintasan|Path trace',
    'Tekan Gambar untuk menelusuri garis.|Press Draw to trace the line.',
    'Jejak pada infografik memperkenalkan bentuk rute secara bertahap.|A traced infographic introduces the route gradually.',
    'Hindari untuk garis penanda galat yang harus segera tampak.|Do not delay an error indicator.',
    'Tampilkan jalur penuh dengan titik awal dan tujuan.|Show the full path with endpoints.',
    (t) => ({
      html: `<main>${track(t)}${button(t, t('Gambar', 'Draw'))}</main>`,
      css: centered + `body{color:#7cf1d8;background:#152b38}button{background:white;color:#123}`,
      ...gsapCode(
        `const line=gsap.from("path",{drawSVG:"0%",paused:true,immediateRender:false,duration:1.8,ease:"power2.inOut"})
 setupPlayback(()=>reduce.matches?line.progress(1):line.restart())`,
        ['DrawSVGPlugin'],
      ),
    }),
  ),
  guide(
    'B196',
    'press',
    'explain',
    'Titik pada rute|Route marker',
    'Jalankan titik dari awal ke ujung kurva.|Move the dot from start to end.',
    'Peta proses bisa menunjukkan arah perjalanan objek.|A process map can communicate the direction of travel.',
    'Jangan buat simbol bergerak tanpa titik tujuan yang jelas.|Avoid movement without a clear destination.',
    'Beri label awal dan akhir pada rute.|Label the origin and destination.',
    (t) => ({
      html: `<main>${track(t).replace('</svg>', '<circle r="12" fill="#ed7041" cx="20" cy="158"/></svg>')}${button(t)}</main>`,
      css: centered + `body{color:#96b6d2;background:#fcf5ec}`,
      ...gsapCode(
        `const path=document.querySelector("path")
 const tween=gsap.to("circle",{motionPath:{path,align:path,alignOrigin:[.5,.5]},duration:2,paused:true,ease:"power1.inOut"})
 setupPlayback(()=>reduce.matches?tween.progress(1):tween.restart())`,
        ['MotionPathPlugin'],
      ),
    }),
  ),
  guide(
    'B09',
    'press',
    'explore',
    'Urutan sampel warna|Palette entrance',
    'Putar urutan dari warna tengah ke tepi.|Play the reveal from the center outward.',
    'Panel pilihan pendek dapat memperkenalkan posisi warna utama lebih dulu.|A small picker can introduce the key color first.',
    'Hindari penundaan kumulatif di daftar panjang.|Avoid cumulative delays in long lists.',
    'Munculkan semua warna sekaligus.|Show all colors together.',
    (t) => ({
      engine: 'animejs',
      variant: gsapCode(`
 const reveal=gsap.from("i",{paused:true,immediateRender:false,opacity:0,y:40,duration:.62,ease:"expo.out",stagger:{each:.12,from:"center"}})
 setupPlayback(()=>reduce.matches?reveal.progress(1):reveal.restart())`),
      html: `<main><div>${range(7, (i) => `<i style="background:hsl(${170 + i * 14} 68% ${68 - i * 5}%)"></i>`)}</div>${button(t)}</main>`,
      css:
        centered +
        `main div{display:flex;width:100%;gap:6px}i{height:135px;flex:1;border-radius:10px}body{background:#fcf7f1}`,
      js: `let sequence
 setupPlayback(()=>{
   if(matchMedia("(prefers-reduced-motion:reduce)").matches)return
   sequence?.revert()
   return sequence=anime.animate("i",{y:{from:40,to:0},opacity:{from:0,to:1},duration:620,delay:anime.stagger(120,{from:"center"}),ease:"outExpo"})
 })
 addEventListener("pagehide",()=>sequence?.revert())`,
    }),
  ),
  guide(
    'B05',
    'press',
    'organize',
    'Kisi ke daftar|Grid to list',
    'Ubah tampilan dan ikuti setiap nomor.|Change layout and follow the numbers.',
    'Dalam pengelola berkas, perubahan posisi membantu pengguna menemukan kembali pilihannya.|Position continuity helps users find a file after a layout change.',
    'Hindari menghitung ulang ratusan elemen dalam satu perubahan.|Avoid recalculating hundreds of elements at once.',
    'Tandai berkas aktif setelah mengganti tampilan.|Mark the active file after the switch.',
    (t) => ({
      html: `<main><div class="grid">${range(4, (i) => `<b>0${i + 1}</b>`)}</div>${button(t, t('Ubah tampilan', 'Switch layout'))}</main>`,
      css:
        centered +
        `.grid{position:relative;display:grid;width:90%;height:14rem;grid-template:repeat(2,1fr)/repeat(2,minmax(0,1fr));gap:.6rem}.grid.list{grid-template:repeat(4,1fr)/minmax(0,1fr)}b{display:grid;align-content:center;border-radius:10px;background:#d4432c;color:white;font-size:2rem;padding:.4rem 1rem}b:nth-child(2){background:#153f60}b:nth-child(3){background:#146559}b:nth-child(4){background:#5b45a2}.list b{padding:.4rem 1rem;font-size:1.3rem}`,
      ...gsapCode(
        `${start}const grid=document.querySelector(".grid");let transition
 go.onclick=()=>{transition?.progress(1);const state=Flip.getState("b")
 grid.classList.toggle("list")
 if(!reduce.matches)transition=Flip.from(state,{duration:.55,ease:"power2.inOut",absolute:true})}
 reduce.onchange=()=>transition?.progress(1)
 return ()=>transition?.kill()`,
        ['Flip'],
      ),
    }),
  ),
  ...[
    [
      'B03',
      'Dua suasana|Two moods',
      'gambar muncul perlahan photos fade into each other',
      'Lapisan memudar tanpa mengubah posisi konten.|Layers fade without moving the content.',
      'opacity:0',
      'opacity:1',
      'opacity:.5',
    ],
    [
      'B08',
      'Bukaan melingkar|Circular reveal',
      'gambar muncul dari lingkaran image opens in a circle',
      'Pusat lingkaran menandai titik asal pergantian.|A circle highlights the origin of a change.',
      'clip-path:circle(0 at 20% 80%)',
      'clip-path:circle(135% at 20% 80%)',
      'clip-path:circle(50% at 20% 80%)',
    ],
    [
      'B37',
      'Sapuan diagonal|Diagonal wipe',
      'foto disapu miring diagonal picture reveal',
      'Arah sapuan menegaskan perubahan bab pada video pendek.|Wipe direction accents chapter changes in short video.',
      'clip-path:polygon(0 0,0 0,0 0)',
      'clip-path:polygon(0 0,220% 0,0 220%)',
      'clip-path:polygon(0 0,105% 0,0 105%)',
    ],
  ].map(([id, title, aliases, why, before, after, snapshot]) =>
    guide(
      id,
      'press',
      'explore',
      title,
      'Beralih antara dua ilustrasi.|Switch between two illustrations.',
      why,
      'Jangan pakai untuk membandingkan detail yang perlu tetap terlihat.|Avoid when details must remain visible for comparison.',
      'Gunakan sepasang gambar berdampingan.|Place the images side by side.',
      (t) => ({
        aliases,
        assets: art,
        html: `<main id="poster"><div class="stage"><img src="ridge.webp" alt="${t('Bukit', 'Hills')}"><img src="valley.webp" alt="${t('Danau', 'Lake')}"></div>${button(t, t('Ganti gambar', 'Switch image'))}</main>`,
        css:
          centered +
          `.stage{isolation:isolate;min-height:auto}img{grid-area:1/1;width:100%;border-radius:18px}img:first-child{filter:grayscale(1)}img:last-child{${before};transition:opacity .65s,clip-path .85s cubic-bezier(.25,.8,.2,1)}.active img:last-child{${after}}main:target img:last-child{${snapshot};transition:none}`,
        js: autoChange,
      }),
    ),
  ),
  guide(
    'B04',
    'press',
    'feedback',
    'Bulat ke kelopak|Circle to petal',
    'Tekan tombol untuk mengubah sudut bentuk.|Press the button to change the corners.',
    'Bentuk organik membantu membedakan mode ilustrasi yang bisa dipilih.|Organic shapes help distinguish illustration modes.',
    'Jangan mengubah area klik selama animasi.|Do not move the hit area during the animation.',
    'Pertahankan ukuran dan ganti label mode.|Keep a fixed size and change the mode label.',
    (t) => ({
      html: `<main><div class="stage"><i></i></div>${button(t, t('Ubah bentuk', 'Change shape'))}</main>`,
      css:
        centered +
        `body{background:#ffdedc}i{background:#e55642;width:145px;aspect-ratio:1;border-radius:50%;transition:border-radius .6s,transform .65s}.active i{border-radius:100% 3% 100% 3%;transform:rotate(45deg)}`,
      js: autoChange,
    }),
  ),
  ...[false, true].map((parallel) =>
    guide(
      parallel ? 'B154' : 'B153',
      'press',
      'explain',
      parallel ? 'Sinkronisasi dua jalur|Synchronized tracks' : 'Proses dua tahap|Two-stage process',
      'Putar untuk membandingkan waktu mulai.|Play to compare start times.',
      parallel
        ? 'Tampilkan dua pekerjaan mandiri yang dimulai bersama.|Show two independent jobs starting together.'
        : 'Urutkan tahap yang saling bergantung dalam panduan.|Sequence dependent steps in a walkthrough.',
      parallel
        ? 'Hindari bila satu tahap harus selesai dulu.|Avoid if one step must finish first.'
        : 'Hindari menunda langkah yang sebenarnya mandiri.|Do not delay independent tasks.',
      'Gunakan daftar tahapan berlabel.|Use a labeled list of stages.',
      (t) => ({
        html: `<main><div class="tracks"><p>${t('Sketsa', 'Sketch')} <small>${t('Mulai', 'Start')} · 0 ms</small></p><i></i><p>${t('Warna', 'Color')} <small>${t('Mulai', 'Start')} · ${parallel ? 0 : 850} ms</small></p><i></i></div>${button(t)}</main>`,
        css:
          centered +
          `.tracks{width:100%}p{margin-top:1rem;display:flex;align-items:baseline;justify-content:space-between;gap:.65rem}small{color:#375572;font-variant-numeric:tabular-nums}i{display:block;width:100%;height:22px;border-radius:20px;transform-origin:left;background:#3976d7}i:last-child{background:#078776}`,
        ...gsapCode(`const [one,two]=document.querySelectorAll('i')
 const tl=gsap.timeline({paused:true,defaults:{duration:.85,ease:"power2.inOut"}})
 .fromTo(one,{scaleX:.05},{scaleX:1})
 .fromTo(two,{scaleX:.05},{scaleX:1},'${parallel ? '<' : '>'}')
 tl.progress(1)
 setupPlayback(()=>reduce.matches?tl.progress(1):tl.restart())`),
      }),
    ),
  ),
]
