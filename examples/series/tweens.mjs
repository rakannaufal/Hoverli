import { specimen, limits, palette, pick, replay, diagramGround } from './studio.mjs'
import { range } from '../helpers.mjs'

const line = (d, color = 'sky', width = 3) =>
  `<path d="${d}" fill="none" stroke="var(--${color})" stroke-width="${width}" stroke-linecap="round"/>`
const dot = (x, y, r = 12, c = 'coral') => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--${c})"/>`
const box = (x, y, w, h, r = 6, c = 'sky') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="var(--${c})"/>`
const group = (html) => '<g class="part">' + html + '</g>'
const rail = line('M30 90H330', 'sea', 2)
const ticks = range(13, (i) => line('M' + (36 + i * 24) + ' 130v' + (i % 3 ? 5 : 12), 'sky', 2))
const arrow = '<path d="M-18 -9 19 0 -18 9 -11 0Z" fill="var(--butter)"/>'
const light = dot(0, 0, 16, 'aqua') + dot(-4, -5, 4, 'paper')
const ring = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="var(--sea)" stroke-width="2"/>`
const orbit = ring(180, 90, 69) + dot(180, 90, 26, 'butter')
const clamp = 'const clamp=n=>Math.min(1,Math.max(0,n));'
const easeOut = 'Quadratic.Out'
const linear = 'Linear.None'

// Only the illustration, easing and drawing operations for this lesson enter the standalone file.
function tween(n, title, where, result, shape, draw, ease = linear, still = 0.47) {
  const custom = ease.includes('=>')
  return specimen({
    id: 'b' + n + 'a',
    title,
    where,
    result,
    task: 'Amati perubahan gerak dari awal hingga berhenti.|Watch how the motion changes from start to finish.',
    reason: result
      .split('|')
      .map(
        (s, i) =>
          s +
          (i
            ? ' Compare the rhythm with the resting position.'
            : ' Bandingkan irama gerak dengan posisi akhirnya.'),
      )
      .join('|'),
    advice: limits.spatial,
    topic: 'motion',
    component: 'timeline',
    make(t) {
      return {
        engine: 'tweenjs',
        technique: 'Tween.js · ' + (custom ? 'Tween.easing()' : 'Easing.' + ease),
        html: `<main><div class="stage"><svg viewBox="0 0 360 180" role="img" aria-label="${pick(t, result)}">${shape}</svg></div>${replay(t)}</main>`,
        css:
          palette +
          '.stage{background:' +
          diagramGround +
          ';padding:clamp(10px,4vw,26px)}.stage svg{width:100%;max-height:calc(var(--scene-height) - clamp(20px,8vw,52px))}',
        js: `const parts=[...document.querySelectorAll('.part')]
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const easing=${custom ? ease : 'TWEEN.Easing.' + ease}
function paint(p){
 const {sin,cos,PI}=Math
 const angle=p*PI*2
 const move=(i,x,y,rotation=0,sx=1,sy=sx)=>parts[i].setAttribute('transform','translate('+x+' '+y+') rotate('+rotation+') scale('+sx+' '+sy+')')
 ${draw}
}
let stop
paint(location.hash==='#poster'?easing(${still}):1)
setupPlayback(()=>new Promise(resolve=>{
 stop?.()
 if(reduce.matches){paint(1);resolve();return}
 let frame
 const track=new TWEEN.Tween({p:0}).to({p:1},1720).easing(easing)
 .onUpdate(({p})=>paint(p)).start()
 function finish(){
   cancelAnimationFrame(frame)
   track.stop()
   stop=undefined
   paint(1)
   resolve()
 }
 stop=finish
 function tick(now){if(track.update(now)) frame=requestAnimationFrame(tick);else finish()}
 paint(0)
 frame=requestAnimationFrame(tick)
}))
reduce.addEventListener('change',()=>stop?.())
addEventListener('pagehide',()=>stop?.(),{once:true})`,
      }
    },
  })
}
export const tweens = [
  tween(
    111,
    'Pemindai film|Film scanner',
    'Pratinjau pemindaian negatif|Negative film preview',
    'Garis menempuh setiap bingkai dengan kecepatan tetap.|The scan line crosses each frame at the same speed.',
    range(
      5,
      (i) =>
        box(30 + i * 61, 44, 55, 92, 4, 'sea') +
        dot(57 + i * 61, 79, 9 + i * 2, 'sky') +
        box(37 + i * 61, 119, 41, 6, 2, 'navy'),
    ) + group(box(-2, 25, 4, 130, 2, 'aqua') + dot(0, 23, 6, 'aqua')),
    'move(0,30+p*300,0)',
  ),
  tween(
    112,
    'Lepas landas|Takeoff',
    'Simulasi penerbangan|Flight simulator',
    'Pesawat bertambah cepat saat menjauh dari landasan.|The aircraft accelerates away from the runway.',
    line('M30 142H330', 'sky') + line('M30 122Q170 122 320 29', 'sea') + group(arrow),
    'move(0,30+280*p+10*p*p,122-93*p*p,-33*p)',
    'Cubic.In',
    0.8,
  ),
  tween(
    113,
    'Penunjuk frekuensi|Tuning dial',
    'Pemilih stasiun radio|Radio tuner',
    'Jarum melambat menjelang frekuensi tujuan.|The dial slows near the selected frequency.',
    ticks +
      range(7, (i) => box(33 + 48 * i, 110 - i * 9, 6, 12 + i * 9, 3)) +
      group(line('M0 40V128', 'coral', 5) + dot(0, 37, 9, 'coral')),
    'move(0,36+240*p,0)',
    easeOut,
  ),
  tween(
    114,
    'Pintu lift|Elevator doors',
    'Peragaan perpindahan lantai|Floor transition guide',
    'Kedua daun bergerak lembut di awal dan akhir.|Both doors move gently at the start and end.',
    box(88, 12, 184, 156, 6, 'sea') +
      dot(180, 90, 26, 'butter') +
      group(box(-86, 16, 85, 148)) +
      group(box(1, 16, 85, 148)),
    'move(0,180-78*p,0);move(1,180+78*p,0)',
    'Cubic.InOut',
  ),
  tween(
    115,
    'Kurva percepatan|Acceleration curve',
    'Editor kurva waktu|Timing curve editor',
    'Ketinggian titik mengikuti keluaran kurva Bézier.|The dot height follows the Bézier output.',
    line('M36 24V154H324', 'sea') +
      line('M36 154C132 24 228 100 324 24', 'sky', 4) +
      group(dot(0, 0, 9, 'butter')),
    'const y=154*(1-p)**3+3*24*p*(1-p)**2+3*100*(1-p)*p*p+24*p**3;move(0,36+288*p,y)',
  ),
  tween(
    116,
    'Jam detik|Second hand',
    'Indikator hitung mundur|Countdown indicator',
    'Jarum berpindah satu tanda setiap langkah.|The hand advances one tick at a time.',
    ring(180, 90, 74) +
      range(12, (i) => `<g transform="rotate(${i * 30} 180 90)">${line('M180 25v6')}</g>`) +
      group(line('M0 10V-53', 'coral', 5) + dot(0, 0, 7, 'paper')),
    'move(0,180,90,360*p)',
    'x=>Math.floor(x*12)/12',
  ),
  tween(
    117,
    'Pemberhentian kereta|Train stop',
    'Peta jalur komuter|Commuter route map',
    'Kereta berhenti di tengah lalu bergerak lagi.|The train pauses at the middle station before leaving.',
    rail +
      [42, 180, 318].map((x) => dot(x, 90, 10, 'sky')).join('') +
      group(box(-23, -29, 46, 24, 6, 'aqua') + box(-15, -24, 30, 9, 3, 'navy')),
    'move(0,42+276*p,90)',
    'x=>x<.35?x/.7:x<.62?.5:.5+(x-.62)/.76',
  ),
  tween(
    119,
    'Peredam kamera|Camera stabilizer',
    'Tampilan bidik|Camera viewfinder',
    'Bingkai terkunci tanpa melewati objek.|The frame locks on without overshooting the subject.',
    dot(242, 90, 36, 'coral') +
      group(line('M-50 -25V-50H-25M25 -50H50V-25M50 25V50H25M-25 50H-50V25', 'aqua', 6)),
    'move(0,62+180*p,90)',
    'x=>(1-(1+9*x)*Math.exp(-9*x))/(1-10*Math.exp(-9))',
    0.24,
  ),
  tween(
    120,
    'Suspensi|Suspension',
    'Ilustrasi pegas kendaraan|Vehicle spring illustration',
    'Pegas berosilasi beberapa kali sebelum stabil.|The spring oscillates before settling.',
    box(130, 14, 100, 10) +
      group('<path stroke="var(--aqua)" fill="none" stroke-width="4"/>') +
      group(dot(0, 0, 28, 'sky') + dot(0, 0, 12, 'navy')),
    'const y=46+66*p;move(1,180,y);parts[0].firstElementChild.setAttribute("d","M180 24"+Array.from({length:14},(_,i)=>"L"+(i%2?200:160)+" "+(24+(y-24)*(i+1)/14)).join(""))',
    'x=>1-Math.exp(-6*x)*(Math.cos(19*x)+6/19*Math.sin(19*x))',
  ),
  tween(
    121,
    'Penutup hidrolik|Hydraulic lid',
    'Petunjuk menutup kotak|Case closure guide',
    'Tutup kembali perlahan tanpa memantul.|The lid returns slowly without a bounce.',
    box(112, 121, 136, 43, 8, 'sky') + group(box(0, -15, 136, 14, 6, 'butter') + dot(0, 0, 6, 'coral')),
    'move(0,112,118,-45*(1-p))',
    'x=>(1-(12*Math.exp(-3*x)-3*Math.exp(-12*x))/9)/.9336178',
    0.24,
  ),
  tween(
    122,
    'Gulungan pita|Tape reel',
    'Pemutar rekaman|Audio deck',
    'Gulungan terus berputar sambil kehilangan kecepatan.|The reel coasts as its speed decays.',
    ring(180, 90, 76) +
      group(
        dot(0, 0, 64, 'sky') +
          dot(0, 0, 14, 'navy') +
          range(3, (i) => dot(Math.sin(i * 2.094) * 39, Math.cos(i * 2.094) * 39, 17, 'navy')),
      ),
    'move(0,180,90,875*p)',
    'x=>(1-Math.exp(-4*x))/(1-Math.exp(-4))',
  ),
  tween(
    123,
    'Pin lokasi|Location pin',
    'Penandaan alamat|Address marker',
    'Pin melewati ukuran akhirnya sebelum mengunci titik.|The pin grows past its final size before locking onto the spot.',
    line('M60 80L215 144 300 85M80 150L254 60', 'sea', 10) +
      dot(180, 117, 8, 'aqua') +
      group('<path d="M0 0Q-67 -74 0 -76Q67 -74 0 0" fill="var(--coral)"/>' + dot(0, -49, 11, 'navy')),
    'move(0,180,117,0,.1+.9*p)',
    'Back.Out',
  ),
  tween(
    124,
    'Paket tiba|Parcel delivery',
    'Pelacakan paket|Shipment tracker',
    'Setiap pantulan paket lebih rendah dari sebelumnya.|Each rebound reaches a lower height.',
    line('M65 160H295', 'sky') +
      group(box(-25, -50, 50, 50, 5, 'butter') + box(-6, -50, 12, 24, 1, 'coral')),
    'move(0,180,56+101*p)',
    'Bounce.Out',
  ),
  tween(
    125,
    'Senar dipetik|Plucked string',
    'Panduan instrumen|Instrument tutorial',
    'Senar bergetar makin kecil hingga kembali lurus.|The string vibrates with decreasing amplitude until straight.',
    dot(34, 90) + dot(326, 90) + group(line('M0 0H10', 'aqua', 5)),
    'parts[0].firstElementChild.setAttribute("d","M34 90L180 "+(30+60*p)+" 326 90")',
    'Elastic.Out',
    0.14,
  ),
  tween(
    126,
    'Kilatan kamera|Camera flash',
    'Pratinjau eksposur|Exposure preview',
    'Cahaya cepat meredup diikuti ekor panjang.|Light falls off rapidly with a long tail.',
    range(10, (i) => `<g transform="rotate(${i * 36} 180 90)">${line('M180 12v10', 'butter')}</g>`) +
      group(dot(0, 0, 66, 'butter') + dot(0, 0, 29, 'paper')),
    'move(0,180,90,0,1-.65*p);parts[0].style.opacity=1-.45*p',
    'Exponential.Out',
    0.12,
  ),
  tween(
    127,
    'Pasang laut|Rising tide',
    'Bagan pasang surut|Tide chart',
    'Permukaan melambat di kedua batas pasang.|The water slows at both extremes.',
    dot(246, 56, 28, 'butter') +
      group('<path d="M0 0q45 -22 90 0t90 0t90 0t90 0V150H0Z" fill="var(--sea)"/>') +
      line('M65 28V161M65 40h18M65 70h18M65 100h18M65 130h18', 'aqua', 4),
    'move(0,0,134-76*p)',
    'Sinusoidal.InOut',
  ),
  tween(
    128,
    'Lintasan seperempat lingkaran|Quarter circle',
    'Pemodelan geometri|Geometry lesson',
    'Proyeksi vertikal mengikuti lengkung lingkaran.|The vertical projection follows the arc.',
    line('M100 154A132 132 0 0 1 232 22M100 154H232V22', 'sea') +
      group(dot(0, 0, 10, 'coral') + line('M0 0H106', 'sky', 2)),
    'move(0,232-132*Math.sqrt(Math.max(0,1-p*p)),154-132*p)',
    'Circular.Out',
  ),
  tween(
    129,
    'Lampu lalu lintas|Traffic signal',
    'Panduan menyeberang|Crossing guide',
    'Satu lampu tetap menyala hingga isyarat berikutnya.|One lamp stays on until the next cue.',
    box(74, 53, 212, 74, 37, 'sea') +
      ['coral', 'butter', 'aqua'].map((c, i) => group(dot(116 + 64 * i, 90, 25, c))).join(''),
    'parts.forEach((lamp,i)=>lamp.style.opacity=i===Math.min(2,Math.floor(p*3))?1:.12)',
  ),
  tween(
    131,
    'Putar balik|Time reversal',
    'Penyunting video|Video editor',
    'Bilah waktu maju, mundur, lalu melaju ke akhir.|The playhead advances, reverses, then runs to the end.',
    ticks +
      box(36, 52, 288, 68, 8, 'sea') +
      range(16, (i) => box(41 + i * 18, 61, 8, 50, 2, i % 3 ? 'sky' : 'butter')) +
      group(line('M0 34V124', 'coral', 5) + dot(0, 32, 8)),
    'move(0,36+288*p,0)',
    'x=>x<.4?1.75*x:x<.7?1.3-1.5*x:.25+2.5*(x-.7)',
  ),
  tween(
    132,
    'Lintasan balap|Race track',
    'Analisis putaran|Lap analysis',
    'Mobil mempercepat laju di lintasan lurus dan melambat di tikungan.|The car speeds up on the straight and slows into turns.',
    line('M24 132Q24 60 102 60H258Q336 60 336 132', 'sea', 27) +
      group(box(-18, -9, 36, 18, 6, 'coral') + box(-5, -9, 15, 18, 2, 'butter')),
    'const path=document.querySelector("svg path"),at=k=>path.getPointAtLength(k*path.getTotalLength()),a=at(p),b=at(p+.002);move(0,a.x,a.y,p===1?90:Math.atan2(b.y-a.y,b.x-a.x)*180/PI)',
    'Sinusoidal.InOut',
  ),
  tween(
    133,
    'Tahan di puncak|Freeze at the peak',
    'Analisis lompatan|Jump analysis',
    'Titik tertahan di puncak agar posisi tertinggi terbaca.|The pause identifies the highest point.',
    line('M32 141Q180 -87 328 141', 'sea') + line('M134 27H226', 'sky', 2) + group(light),
    'move(0,32+296*p,141-456*p*(1-p))',
    'x=>x<.36?x/.72:x<.64?.5:.5+(x-.64)/.72',
  ),
  tween(
    134,
    'Pindah jalur|Lane change',
    'Simulasi lalu lintas|Traffic flow',
    'Kedua kendaraan mempertahankan laju horizontal saat berpindah jalur.|Vehicles keep matching horizontal speeds during the merge.',
    line('M15 40H345 M15 140H345', 'sea') +
      range(9, (i) => box(i * 38 + 16, 89, 20, 2, 1)) +
      group(box(-21, -11, 42, 22, 9, 'aqua')) +
      group(box(-21, -11, 42, 22, 9, 'coral')),
    'move(0,114+200*p,65);move(1,42+200*p,115-50*p*p*(3-2*p),-18*sin(PI*p))',
  ),
  tween(
    136,
    'Persiapan melompat|Jump preparation',
    'Petunjuk melompat|Jump tutorial',
    'Gerak turun singkat memberi petunjuk sebelum lompatan.|A short dip signals the coming jump.',
    box(62, 139, 70, 10) + box(240, 80, 70, 10) + group(light),
    'const q=Math.max(0,(p-.25)/.75);move(0,97+178*q,108+14*Math.min(1,p*4)-59*q-240*q*(1-q))',
  ),
  tween(
    137,
    'Bola karet|Rubber ball',
    'Pelajaran elastisitas|Elasticity lesson',
    'Bola melebar saat menyentuh lantai sambil mempertahankan luas.|The ball spreads on impact while retaining its area.',
    line('M70 157H290', 'sea', 4) + group(dot(0, -30, 30, 'aqua') + dot(-8, -39, 7, 'paper')),
    'const k=1+.25*Math.abs(sin(angle))-.46*Math.exp(-((p-.5)**2)*600);move(0,180,76+80*(1-Math.abs(cos(PI*p))),0,1/k,k)',
    linear,
    0.5,
  ),
  tween(
    138,
    'Bendera finis|Finish flag',
    'Umpan balik garis finis|Finish line feedback',
    'Kain masih berkibar setelah tiang berhenti.|The fabric continues moving after the pole stops.',
    group(line('M0 24V160', 'sky', 6) + dot(0, 22, 7, 'butter')) + group('<path fill="var(--coral)"/>'),
    'const x=38+147*Math.min(1,p*1.65),d=sin(angle*3)*(1-p)*42;move(0,x,0);move(1,x,0);parts[1].firstElementChild.setAttribute("d","M0 36q34 "+d+" 68 0t68 0v68q-34 "+(-d)+" -68 0t-68 0Z")',
  ),
  tween(
    139,
    'Kipas kartu|Card fan',
    'Pemilih sampel warna|Swatch picker',
    'Kartu berikutnya mulai berputar sebelum kartu sebelumnya berhenti.|Each swatch starts turning before its neighbor stops.',
    ['sky', 'aqua', 'butter', 'coral']
      .map((c) => group(box(-24, -125, 48, 142, 8, c) + dot(0, 0, 6, 'navy')))
      .join(''),
    clamp +
      'parts.forEach((_,i)=>move(i,180,146,(-54+i*36)*TWEEN.Easing.Quadratic.Out(clamp((p-i*.14)/.58))))',
  ),
  tween(
    140,
    'Jejak perahu|Boat wake',
    'Ilustrasi pelayaran|Sailing illustration',
    'Riak mengikuti perahu tanpa menutupi arah geraknya.|The wake follows the boat without obscuring its direction.',
    line('M0 108H360', 'sea', 3) +
      group('<path d="M-28 0H30L14 16H-18Z M-16 -7H10V-54Z" fill="var(--butter)"/>') +
      group(line('M0 0h-48M12 10h-40', 'aqua')),
    'move(0,54+244*p,95,3*sin(angle*2));move(1,24+244*p,105,0,1+.5*sin(angle*3),1)',
  ),
  tween(
    141,
    'Lemparan bebas|Free throw',
    'Diagram olahraga|Sports diagram',
    'Bola mengikuti busur menuju keranjang.|The ball traces an arc into the hoop.',
    line('M316 37V116M316 95H256', 'sky', 6) +
      group(dot(0, 0, 16) + line('M-15 0h30M0 -15v30', 'navy', 2)),
    'move(0,40+246*p,134-39*p-336*p*(1-p),p*540)',
  ),
  tween(
    144,
    'Fokus pemain|Player focus',
    'Panduan posisi tim|Team formation',
    'Lampu mengarahkan perhatian ke satu posisi tanpa memindahkan pemain.|A spotlight isolates one position without moving the players.',
    range(5, (i) => group(dot(60 + i * 60, 84, 13, 'aqua') + box(40 + i * 60, 105, 40, 30, 12, 'sky'))) +
      group(ring(0, 0, 43)),
    'const x=60+p*180;parts.slice(0,5).forEach((el,i)=>el.style.opacity=.28+.72*Math.max(0,1-Math.abs(60+i*60-x)/60));move(5,x,99)',
    easeOut,
  ),
  tween(
    145,
    'Aksen ketukan|Beat accent',
    'Visualisasi ritme|Rhythm visualization',
    'Ketukan utama membesar jauh lebih kuat dari ketukan biasa.|The downbeat expands much more than the other beats.',
    range(5, (i) => group(dot(0, 0, 17, i === 2 ? 'coral' : 'aqua'))),
    'parts.forEach((_,i)=>move(i,48+i*66,90,0,1+(i===2?1.8:.35)*Math.exp(-100*(p-(i+1)/6)**2)))',
    linear,
    0.5,
  ),
  tween(
    146,
    'Jarum barometer|Barometer needle',
    'Indikator tekanan|Pressure gauge',
    'Jarum melampaui penanda lalu kembali ke nilai yang terbaca.|The needle passes the mark then returns to the reading.',
    line('M68 145A112 112 0 0 1 292 145', 'sea', 12) +
      line('M239 42L249 25', 'aqua', 5) +
      group(line('M0 0V-101', 'coral', 6) + dot(0, 0, 14, 'paper')),
    'move(0,180,145,-85+115*p)',
    'x=>x<.6?1.18*Math.sin(x*Math.PI/1.2):1+.18*((1-x)/.4)**2',
  ),
  tween(
    147,
    'Nivelasi|Leveling',
    'Alat perataan gambar|Photo alignment tool',
    'Kemiringan mereda hingga bingkai sejajar dengan panduan.|The tilt subsides as the frame aligns with the guides.',
    line('M37 45H323M37 135H323', 'sea') +
      group(
        box(-70, -45, 140, 90, 8) +
          dot(30, -14, 17, 'butter') +
          line('M-48 27L-12 -8 21 27', 'navy', 12),
      ),
    'move(0,180,90,30*cos(angle*3)*(1-p)**3)',
    linear,
    0.18,
  ),
  tween(
    148,
    'Kawanan ikan|School of fish',
    'Ilustrasi migrasi|Migration diagram',
    'Ikan belakang mengikuti jalur pemimpin dengan jeda.|Trailing fish follow the same route with a delay.',
    range(4, (i) =>
      group(
        '<path d="M-14 0Q0 -18 20 0Q0 18 -14 0L-24 8V-8Z" fill="var(--' +
          (i ? 'sky' : 'coral') +
          ')"/>' +
          dot(9, -1, 2, 'navy'),
      ),
    ),
    'parts.forEach((_,i)=>{const q=p-i*.14;move(i,112+206*q,90+45*sin(q*6),44*cos(q*6))})',
  ),
  tween(
    150,
    'Lampu jendela|Window lights',
    'Ilustrasi malam|Night illustration',
    'Jendela menyala tanpa urutan baris yang teratur.|Windows light up in a scattered order.',
    range(24, (i) => group(box(78 + (i % 6) * 36, 24 + Math.floor(i / 6) * 36, 24, 24, 4, 'butter'))),
    clamp + 'parts.forEach((el,i)=>el.style.opacity=.13+.87*clamp((p-((i*71+i*i*11)%83)/100)*6))',
  ),
  tween(
    151,
    'Pola ubin|Tile pattern',
    'Pratinjau penyusunan mosaik|Mosaic layout',
    'Perubahan menyebar dari pusat mengikuti jarak tiap ubin.|The change spreads outward according to each tile’s distance from the center.',
    range(45, (i) => group(box(-13, -13, 26, 26, 5, i % 2 ? 'sky' : 'aqua'))),
    clamp +
      'parts.forEach((_,i)=>{const x=i%9-4,y=Math.floor(i/9)-2,k=clamp((p-Math.hypot(x,y)*.15)*3);move(i,180+x*32,90+y*32,90*k,.15+.85*k)})',
  ),
  tween(
    155,
    'Jalur audio|Audio tracks',
    'Penyunting multijalur|Multitrack editor',
    'Musik mulai sebelum narasi berakhir.|The music starts before the narration ends.',
    ticks +
      group(box(0, 0, 195, 38, 6, 'sky')) +
      group(box(0, 0, 155, 38, 6, 'coral')) +
      group(line('M0 20V130', 'aqua', 2)),
    clamp +
      'move(0,36,32,0,clamp(288*p/195),1);move(1,169,76,0,clamp((288*p-133)/155),1);move(2,36+p*288,0)',
  ),
  tween(
    156,
    'Buka folder|Open folder',
    'Pengelola berkas|File organizer',
    'Folder terbuka lebih dahulu untuk memberi ruang bagi dokumen.|The folder opens first to make room for the files.',
    box(91, 59, 178, 94, 11, 'sea') +
      range(3, (i) =>
        group(
          box(-23, -56, 46, 82, 5, ['aqua', 'paper', 'butter'][i]) +
            line('M-14 -40h28M-14 -28h16', 'sea'),
        ),
      ) +
      group(box(-89, -93, 178, 93, 9, 'sky')),
    clamp +
      'move(3,180,153,0,1,1-.53*clamp(p*2));for(let i=0;i<3;i++)move(i,122+58*i,122-45*clamp((p-.25-.12*i)*2))',
  ),
  tween(
    157,
    'Estafet|Relay',
    'Diagram proses berantai|Sequential process diagram',
    'Tahap selanjutnya mulai tepat saat penanda tiba.|Each step begins when the marker arrives.',
    line('M40 133H180V48H320', 'sea', 5) +
      [40, 180, 320].map((x, i) => dot(x, i ? 48 : 133, 8, 'sky')).join('') +
      group(light),
    clamp + 'move(0,40+140*clamp(p*3)+140*clamp(3*p-2),133-85*clamp(p*3-1))',
  ),
  tween(
    164,
    'Gelombang fase|Phase wave',
    'Visualisasi sinyal|Signal visualization',
    'Setiap kolom memakai fase berbeda pada gelombang yang sama.|Bars sample different phases of the same wave.',
    range(19, (i) => group(box(-5, -50, 10, 100, 5, i % 4 ? 'aqua' : 'coral'))),
    'parts.forEach((_,i)=>move(i,36+16*i,90,0,1,.77+.55*sin(angle+i*.47)))',
  ),
  tween(
    166,
    'Panduan napas|Breathing guide',
    'Latihan relaksasi|Relaxation exercise',
    'Lingkaran tumbuh dan mengecil tanpa sudut tajam.|Circles expand and contract without sudden turns.',
    ring(180, 90, 78) + group(dot(0, 0, 67, 'sea') + dot(0, 0, 45, 'sky') + dot(0, 0, 28, 'aqua')),
    'move(0,180,90,0,.78-.3*cos(angle))',
  ),
  tween(
    167,
    'Pelampung|Floating buoy',
    'Penanda perairan|Marine waypoint',
    'Penanda tetap di lokasi sambil naik turun mengikuti ombak.|The marker bobs with the water while keeping its position.',
    group(
      box(-5, -55, 10, 50, 4, 'paper') +
        dot(0, -53, 10) +
        dot(0, 0, 27, 'coral') +
        box(-26, -7, 52, 13, 2, 'paper'),
    ) + group(line('M-180 0q30 -15 60 0t60 0t60 0t60 0t60 0t60 0', 'sky', 7)),
    'move(0,180,98+14*sin(angle*2),6*cos(angle));move(1,180,110+14*sin(angle*2))',
  ),
  tween(
    169,
    'Orbit satelit|Satellite orbit',
    'Model tata surya|Solar system model',
    'Satelit mengitari pusat dengan jarak tetap.|The satellite keeps its distance from the center.',
    orbit + group(box(-18, -5, 36, 10, 1, 'sky') + dot(0, 0, 8, 'aqua')),
    'move(0,180+69*cos(angle),90+69*sin(angle),360*p)',
  ),
  tween(
    170,
    'Pola terbang|Flight pattern',
    'Pelacakan arah|Direction tracking',
    'Arah berubah mulus ketika lintasan menyilang di tengah.|The heading changes smoothly through the crossing.',
    line('M180 90C340 290 340 -110 180 90S20 -110 180 90', 'sea') + group(arrow),
    'const path=document.querySelector("path"),l=path.getTotalLength(),a=path.getPointAtLength(l*p),b=path.getPointAtLength(l*((p+.001)%1));move(0,a.x,a.y,Math.atan2(b.y-a.y,b.x-a.x)*180/PI)',
  ),
  tween(
    171,
    'Osiloskop|Oscilloscope',
    'Perbandingan dua frekuensi|Frequency comparison',
    'Rasio frekuensi tiga banding dua menghasilkan kurva tertutup.|A three to two frequency ratio makes a closed curve.',
    line('M28 90H332M180 12V168', 'sea', 2) +
      group(line('M0 0', 'aqua', 3)) +
      group(dot(0, 0, 8, 'butter')),
    'const point=a=>[180+130*cos(3*a),90+69*sin(2*a)];parts[0].firstElementChild.setAttribute("d","M"+Array.from({length:181},(_,i)=>point(angle*i/180).join(" ")).join("L"));move(1,...point(angle))',
    linear,
    0.8,
  ),
  tween(
    172,
    'Rambatan gelombang|Wave propagation',
    'Percobaan gelombang|Wave experiment',
    'Puncak bergerak ke kanan sementara titik hanya bergerak vertikal.|A peak travels right while each point moves vertically.',
    rail + range(31, (i) => group(dot(0, 0, 4, i === 15 ? 'coral' : 'aqua'))),
    'parts.forEach((_,i)=>move(i,30+10*i,90-60*Math.exp(-(((i-40*p+5)/4)**2))))',
  ),
]
