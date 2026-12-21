import { canvas } from './kit.mjs'

// Fit a complete run, including its kerning. Stretching individual letters in
// fixed slots makes wide letters collide. Use the actual ink for vertical centering.
function run(word, width, weight = 750, size = 104) {
  return `const word=${JSON.stringify(word)}
 ctx.font=(${weight})+' ${size}px "Plus Jakarta Sans", sans-serif'
 ctx.textAlign='center'
 const ink=ctx.measureText(word)
 const baseline=(ink.actualBoundingBoxAscent-ink.actualBoundingBoxDescent)/2
 ctx.translate(240,128)
 ctx.scale((${width})/ink.width,1)
 ctx.fillStyle=light`
}

function specimen(r) {
  const { t, n } = r
  const ease = 'const u=(1-cos(Math.PI*p))/2\n '
  switch (n) {
    case 0:
      return [
        ease +
          run(t('LEBAR', 'WIDTH'), '402-222*u') +
          `
 ctx.fillText(word,0,baseline)
 for(const side of [-1,1]){
 const x=side*(ink.width/2+12)
 line(x,-65,x,65,3)
 }`,
        t(
          'Ikuti dua garis yang mendekat. Tinggi huruf tetap.',
          'Follow the two guides as they close in. The letters stay the same height.',
        ),
        t(
          'Lebar satu kata berubah bersama jarak antarkarakter. Ini simulasi sumbu lebar untuk judul responsif.',
          'The entire word scales with its spacing. This simulates a width axis for responsive headings.',
        ),
      ]
    case 1:
      return [
        run(t('MIRING', 'SLANT'), 345) +
          `
 const lean=.48*cos(Math.PI*p)
 ctx.transform(1,0,lean,1,-lean*baseline,0)
 ctx.fillText(word,0,baseline)
 line(-ink.width*.52,baseline+13,ink.width*.52,baseline+13,3)`,
        t(
          'Perhatikan kemiringan batang huruf di atas garis yang sama.',
          'Watch the stems lean over a fixed baseline.',
        ),
        t(
          'Geseran horizontal bertumpu pada garis dasar. Judul bisa condong tanpa bergeser ke baris lain.',
          'Shearing around the baseline lets a headline lean while its feet stay in place.',
        ),
      ]
    case 2:
      return [
        ease +
          `ctx.letterSpacing='9px'
 ` +
          run(t('TINTA', 'INK'), 325, 350, 118) +
          `
 ctx.lineWidth=.2+6*u
 ctx.strokeStyle=light
 ctx.strokeText(word,0,baseline)
 ctx.fillText(word,0,baseline)
 for(const x of [-ink.width*.56,ink.width*.56])line(x,-63,x,63,2)`,
        t(
          'Bandingkan tebal goresan dengan jarak kedua penanda.',
          'Compare the stroke thickness against the fixed guides.',
        ),
        t(
          'Garis luar menambah kepekatan tanpa memindahkan huruf. Simulasi ini memperlihatkan manfaat sumbu grade untuk judul dengan lebar tetap.',
          'Outlines add ink without changing advances. This illustrates how grade can adjust contrast within a fixed headline width.',
        ),
      ]
    case 3:
      // Draw original optical masters. Plus Jakarta Sans has no optical-size axis.
      return [
        ease +
          `const scale=.55+1.08*u
 const stem=16-4*u, serif=8-6*u, reach=21+5*u
 ctx.translate(240,128)
 ctx.scale(scale,scale)
 function upright(x,color){
 box(x-stem/2,-50,stem,100,color)
 for(const side of [-1,1]){
 ctx.save()
 ctx.translate(x,side*50)
 ctx.scale(1,-side)
 ctx.fillStyle=color
 ctx.beginPath()
 ctx.moveTo(-reach,0)
 ctx.lineTo(reach,0)
 ctx.lineTo(reach,serif)
 ctx.quadraticCurveTo(stem/2,serif,stem/2,serif+9)
 ctx.lineTo(-stem/2,serif+9)
 ctx.quadraticCurveTo(-stem/2,serif,-reach,serif)
 ctx.fill()
 ctx.restore()
 }
 }
 upright(-72,light)
 upright(-1,light)
 box(-72,-serif/2,71,serif,light)
 upright(65,blue)`,
        t(
          'Bandingkan ujung huruf H dan I saat kecil dan besar.',
          'Compare the serifs on H and I at small and large sizes.',
        ),
        t(
          'Serif yang tebal tetap tampak pada ukuran kecil. Gambar huruf ini menipiskan ujung dan garis tengah saat membesar untuk meniru ukuran optis.',
          'Heavy serifs hold up at small sizes. These drawn letters thin the serifs and crossbar as they grow to illustrate optical sizing.',
        ),
      ]
    case 4:
      return [
        ease +
          "ctx.letterSpacing='14px'\n " +
          run(t('WARNA', 'COLOR'), 366, 800) +
          `
 function palette(face,edge){
 ctx.fillStyle=edge
 ctx.fillText(word,5,baseline+5)
 ctx.fillStyle=face
 ctx.fillText(word,-4,baseline-4)
 }
 palette(light,blue)
 ctx.beginPath()
 ctx.rect(-ink.width*.55,-100,ink.width*1.1*u,200)
 ctx.clip()
 palette(blue,light)`,
        t(
          'Ikuti warna bagian depan dan sisi huruf saat keduanya bertukar.',
          'Watch the face and edge of the letters trade colors.',
        ),
        t(
          'Dua lapisan teks meniru palet font berwarna. Bentuk tetap sama ketika warna judul berubah.',
          'Two text layers simulate a color font palette. The shapes stay fixed as the title changes color.',
        ),
      ]
    case 7:
      return [
        `ctx.font='600 99px "Plus Jakarta Sans", sans-serif'
 ctx.textAlign='center'
 const step=min(7,floor(p*8))
 const slot=i=>108+i*88
 for(let i=0;i<4;i++){
 if(i<=step){ctx.fillStyle=light;ctx.fillText('0',slot(i),164)}
 if(7-i<=step){ctx.fillStyle=blue;ctx.fillText('/',slot(i),164)}
 }
 const head=slot(step<4?step:7-step)
 line(head-25,190,head+25,190,5)`,
        t(
          'Ikuti posisi pengetik. Empat angka nol dicetak, lalu ditimpa garis miring dari kanan.',
          'Follow the carriage. It types four zeros, then prints a slash over each one on the return pass.',
        ),
        t(
          'Setiap tanda kedua menempati sel yang sama dengan cetakan pertama. Gunakan pada ilustrasi cara kerja mesin tik.',
          'Each second impression lands in the same cell as the first. Use this to illustrate a typewriter mechanism.',
        ),
      ]
    default:
      throw Error('Unknown type specimen ' + r.id)
  }
}

function stretch(r, intro) {
  const { t } = r
  const scene = canvas(
    r,
    run('TEMPO', 360, 800, 82) +
      `
 ctx.scale(1,1+1.65*p)
 ctx.fillText(word,0,baseline)`,
    {
      intro,
      scrollLabel: t('Gulir untuk meregangkan huruf', 'Scroll to stretch the letters'),
      label: t('Regangan', 'Stretch'),
    },
  )
  scene.css += `
 .art{aspect-ratio:480/256;overflow-y:auto;scrollbar-color:var(--signal) var(--stage);scrollbar-width:thin}
 .art:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
 .art canvas{position:sticky;top:0}
 .art::after{content:'';display:block;height:400%}`
  scene.js += `
 const panel=canvas.parentElement
 const motion=matchMedia('(prefers-reduced-motion:reduce)')
 let lastY=panel.scrollTop,lastTime=0,frame
 function stop(){cancelAnimationFrame(frame)}
 function display(v){control.value=String(round(v));change()}
 display(0)
 function onScroll(){
 const now=performance.now()
 const dy=abs(panel.scrollTop-lastY)
 const speed=dy/min(60,max(8,now-lastTime))
 lastTime=now;lastY=panel.scrollTop
 if(motion.matches||!dy)return
 stop()
 const peak=min(100,round(speed*32))
 display(peak)
 function release(time){
 const left=max(0,1-max(0,time-now-80)/320)
 display(peak*left*left)
 if(left>0)frame=requestAnimationFrame(release)
 }
 frame=requestAnimationFrame(release)
 }
 panel.addEventListener('scroll',onScroll,{passive:true})
 control.addEventListener('input',stop)
 motion.addEventListener('change',stop)
 addEventListener('pagehide',stop)`
  scene.trigger = 'scroll'
  scene.task = t(
    'Gulir di atas kata TEMPO. Gunakan penggeser untuk menahan regangan atau saat gerakan dikurangi.',
    'Scroll over TEMPO. Use the slider to hold a stretch or when reduced motion is on.',
  )
  scene.why = t(
    'Perubahan jarak per milidetik mengatur tinggi kata. Judul kembali ke bentuk awal ketika gulir berhenti.',
    'Distance per millisecond controls the height. The headline settles when scrolling stops.',
  )
  scene.result = t(
    'Gulir cepat membuat huruf lebih tinggi. Penggeser menahan tinggi pilihanmu.',
    'Faster scrolling stretches the letters further. The slider holds the selected height.',
  )
  return scene
}

function pointerType(r, intro) {
  const { t } = r
  const axes = r.n === 6
  const weight = t('Bobot', 'Weight')
  const scene = canvas(
    r,
    axes
      ? run('FLEX', '190+210*p', 'weight.valueAsNumber', 116) +
          `
 ctx.fillText(word,0,baseline)`
      : `ctx.font='700 64px "Plus Jakarta Sans", sans-serif'
 const letters=Array.from('HORIZON')
 const widths=letters.map(letter=>ctx.measureText(letter).width)
 const gap=7
 const length=widths.reduce((sum,w)=>sum+w,0)+gap*(letters.length-1)
 const focus=44+392*p
 const curve=x=>133+54*Math.exp(-(((x-focus)/80)**2))
 ctx.strokeStyle=blue
 ctx.lineWidth=2.5
 ctx.beginPath()
 for(let x=30;x<=450;x+=2)ctx.lineTo(x,curve(x))
 ctx.stroke()
 dot(focus,curve(focus),6)
 ctx.translate(240,0)
 const ratio=386/length
 ctx.scale(ratio,1)
 let left=-length/2
 ctx.fillStyle=light
 ctx.textAlign='center'
 letters.forEach((letter,index)=>{
 const x=left+widths[index]/2
 const y=min(curve(240+ratio*left),curve(240+ratio*(left+widths[index])))
 ctx.fillText(letter,x,y-9)
 left+=widths[index]+gap
 })`,
    {
      intro,
      label: axes ? t('Lebar', 'Width') : t('Posisi', 'Position'),
      init: axes
        ? `const weight=document.querySelector('#weight')
 const level=document.querySelector('#level')
 function showWeight(){level.textContent=weight.value;change()}
 weight.addEventListener('input',showWeight)`
        : '',
      afterRange: axes
        ? `<div><div class="legend"><label for="weight">${weight}</label><output id="level" for="weight">600</output></div><input id="weight" class="track" type="range" min="200" max="800" step="10" value="600"></div>`
        : '',
    },
  )
  if (axes)
    scene.css += `
 .subject{grid-template-columns:repeat(2,minmax(0,1fr))}
 .subject>.legend,.art{grid-column:1/-1}`
  scene.js += `
 function follow(event){
 const bounds=canvas.getBoundingClientRect()
 control.value=String(round(100*(event.clientX-bounds.left)/bounds.width))
 ${axes ? 'weight.value=String(800-10*round(60*(event.clientY-bounds.top)/bounds.height));showWeight()' : 'change()'}
 }
 canvas.addEventListener('pointerdown',follow)
 canvas.addEventListener('pointermove',follow)`
  scene.trigger = 'hover'
  scene.simulation = axes
  scene.task = axes
    ? t(
        'Gerakkan penunjuk atau sentuh tulisan. Geser mendatar untuk lebar, naik untuk bobot. Kedua penggeser juga bisa dipakai.',
        'Move or tap over the word. Move right for width and up for weight, or adjust the two sliders.',
      )
    : t(
        'Arahkan penunjuk, sentuh kata, atau geser posisi lekukan.',
        'Point at the word, tap it, or move the slider to bend the baseline.',
      )
  scene.why = axes
    ? t(
        'Bobot memakai font variabel lokal. Skala mendatar meniru sumbu lebar agar kedua perubahan bisa dibandingkan pada kata yang sama.',
        'Weight uses the bundled variable font. Horizontal scaling simulates a width axis so both changes can be compared on one word.',
      )
    : t(
        'Tiap huruf mengikuti kurva pada posisi mendatarnya. Jarak horizontal tetap terjaga di sepanjang judul.',
        'Each letter follows the curve at its own position. Horizontal spacing stays consistent along the headline.',
      )
  scene.result = axes
    ? t(
        'Lebar dan bobot tulisan FLEX dapat diatur terpisah.',
        'The width and weight of FLEX can be adjusted independently.',
      )
    : t(
        'Huruf terdekat turun mengikuti lekukan garis.',
        'Nearby letters drop into the bend in the line.',
      )
  return scene
}

export function kineticType(r, intro) {
  if (r.n === 5) return stretch(r, intro)
  if (r.n === 6 || r.n === 8) return pointerType(r, intro)
  const [body, task, why] = specimen(r)
  return {
    ...canvas(r, body, { intro, poster: r.n === 7 ? 0.72 : 0.42 }),
    simulation: r.n !== 7,
    task,
    why,
  }
}
