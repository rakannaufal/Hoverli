import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'

const animals = [
  [
    'Kucing|Cat',
    'Pendamping formulir|Form assistant',
    'M-58 15L-54 -63L-21 -41Q0 -47 21 -41L54 -63L58 15Q52 56 0 53Q-52 56 -58 15',
    'M-27 21L-68 13M-27 26L-67 31M27 21L68 13M27 26L67 31',
    'M-58 18L-71 8',
  ],
  [
    'Beruang|Bear',
    'Permainan memori|Memory games',
    'M-52 -14A22 22 0 1 1 -24 -43Q0 -51 24 -43A22 22 0 1 1 52 -14Q74 54 0 55Q-74 54 -52 -14',
    'M-23 27C-23 1 23 1 23 27Q6 45 -23 27Z',
    'M-49 22Q-66 7 -55 -7',
  ],
  [
    'Kelinci|Rabbit',
    'Bantuan belajar|Learning aid',
    'M-41 -14C-80 -100 -13 -95 -12 -32H12C13 -95 80 -100 41 -14Q77 61 0 54Q-77 61 -41 -14',
    'M-10 21V37H10V21M0 24V36',
    'M-39 14L-53 16M-40 25L-55 29',
  ],
  [
    'Rubah|Fox',
    'Petunjuk perjalanan|Trip guidance',
    'M-69 1L-53 -11L-58 -64L-17 -39H17L58 -64L53 -11L69 1Q39 18 0 57Q-39 18 -69 1',
    'M-56 0Q-28 1 -9 34M56 0Q28 1 9 34',
    'M-52 -38L-42 -23',
  ],
  [
    'Burung hantu|Owl',
    'Pengingat membaca|Reading reminders',
    'M-62 -56Q0 -28 62 -56L56 16Q46 59 0 59Q-46 59 -56 16Z',
    'M-4 -7A21 21 0 1 1 -46 -7A21 21 0 1 1 -4 -7M46 -7A21 21 0 1 1 4 -7A21 21 0 1 1 46 -7',
    'M-40 20L-37 27L-32 22',
  ],
]
const actions = [
  [
    'b210a',
    'Keadaan masukan|Input states',
    'Respons berpindah dari menunggu ke memeriksa lalu selesai.|The assistant switches from idle to checking and complete.',
    'const state=p<.31?"idle":p<.82?"checking":"done";if(state==="checking"){dy=5;dx=5*sin(p*12);tilt=9}else if(state==="done"){smile=21;hands=-62;eye=.12}',
  ],
  [
    'b136i',
    'Antisipasi lompatan|Jump anticipation',
    'Tubuh merendah sebelum melompat.|The body crouches before the jump.',
    'y=19*sin(p*6.1);sy=1-y*.01;hands=y*2',
  ],
  [
    'b137v',
    'Peregangan vertikal|Vertical stretch',
    'Volume terjaga saat wajah memanjang.|The face narrows as it stretches.',
    'sy=.68+.57*p;sx=1/sy',
  ],
  [
    'b138l',
    'Gerak susulan|Follow through',
    'Tangan tetap berayun setelah badan berhenti.|Hands continue swinging after the body stops.',
    'tilt=28*Math.min(1,p*2)-14;hands=65*sin(p*7)*Math.exp(-1.15*p)',
  ],
  [
    'b139l',
    'Gerak tumpang tindih|Overlapping action',
    'Mata, kepala dan tangan berpindah dengan jeda.|Eyes, head and hands move with a lag.',
    'dx=5*cos(5*p);tilt=18*cos(5*p-.7);hands=66*cos(5*p-1.5)',
  ],
  [
    'b140b',
    'Gerak sekunder|Secondary action',
    'Kedipan singkat menyertai lambaian.|A brief blink accompanies a wave.',
    'wave=62+37*sin(15*p);eye=1-.97*Math.exp(-220*(p-.53)**2)',
  ],
  [
    'b141l',
    'Gerak melengkung|Arc motion',
    'Wajah berpindah pada lintasan busur.|The face moves along a curved arc.',
    'x=111*cos(3*p);y=-22*sin(3*p);tilt=-x*.17',
  ],
  [
    'b142a',
    'Pose kunci|Key poses',
    'Empat pose mengubah arah pandang dan ekspresi.|Four poses change gaze and expression.',
    'const k=Math.min(3,Math.floor(4*p));tilt=[-17,6,18,0][k];smile=[0,14,-9,22][k];dx=[-4,0,4,1][k];hands=k*22',
  ],
  [
    'b145g',
    'Ekspresi berlebihan|Exaggerated expression',
    'Mata membesar dan tangan terangkat saat terkejut.|Eyes widen and hands rise in surprise.',
    'eyes=.7+.83*p;hands=104*p;smile=12-24*p',
  ],
  [
    'b146l',
    'Ayunan melewati sasaran|Overshoot',
    'Kepala melewati titik tujuan lalu kembali.|The head moves past its target and returns.',
    'x=68-135*cos(p*7)*Math.exp(-3*p);tilt=x*.17',
  ],
  [
    'b147p',
    'Gerak mereda|Settling',
    'Ayunan kepala mengecil sampai tenang.|Head swings diminish to rest.',
    'tilt=46*cos(p*17)*Math.exp(-3*p);dy=4*sin(11*p)',
  ],
  [
    'b148l',
    'Pandangan mengikuti|Gaze following',
    'Mata bergerak lebih dulu sebelum kepala mengikuti.|The eyes move first and the head follows.',
    'dx=5*sin(p*9);x=60*sin(p*9-.8);tilt=-13*sin(p*9-1.1)',
  ],
  [
    'b165b',
    'Denyut|Pulse',
    'Satu denyut memperbesar wajah lalu mereda.|The face grows on one beat, then settles.',
    'sx=sy=.82+.33*Math.exp(-30*(p-.51)**2);eyes=sy',
  ],
  [
    'b166b',
    'Pernapasan|Breathing',
    'Tubuh naik perlahan lalu mengembuskan napas.|The body rises slowly and then exhales.',
    'sy=.95+.16*sin(4*p);y=35*(1-sy);smile=7*cos(4*p)',
  ],
  [
    'b167l',
    'Gerak mengapung|Bobbing',
    'Kepala naik turun saat tangan berayun bergantian.|The head bobs as the hands alternate.',
    'y=18*cos(11*p);wave=42*sin(11*p);hands=-wave*.5',
  ],
  [
    'b168b',
    'Ayunan bandul|Pendulum',
    'Karakter berayun dari tumpuan di atas.|The character swings from an overhead pivot.',
    'tilt=40*cos(8*p);x=-115*sin(tilt*.01745);y=115*(cos(tilt*.01745)-1)',
  ],
  [
    'b192a',
    'Potongan bergerak|Cutout animation',
    'Bagian wajah dan tangan berputar seperti potongan kertas.|Face and hands rotate like paper cutouts.',
    'tilt=32*sin(5*p);hands=97*sin(7*p);wave=-34*cos(9*p)',
  ],
  [
    'b202k',
    'Perpaduan ekspresi|Expression blending',
    'Ekspresi ragu perlahan menjadi yakin.|Uncertainty blends into confidence.',
    'smile=32*p-13;tilt=20*(1-p);dy=5-8*p;eye=.42+.58*p',
  ],
  [
    'b201k',
    'Gerak tambahan|Additive motion',
    'Getaran kecil ditambahkan pada perpindahan besar.|A fine tremor adds to a wider movement.',
    'x=180*p-90+7*sin(68*p);tilt=9*cos(29*p);dy=4*sin(48*p)',
  ],
  [
    'b116l',
    'Pose bertahap|Stepped poses',
    'Gerak tangan berhenti pada enam posisi.|Hand movement holds at six positions.',
    'const j=Math.min(5,Math.floor(p*6));wave=35*j;dx=j*2-5;dy=4*cos(j)',
  ],
  [
    'b164v',
    'Beda fase|Phase offset',
    'Tangan kiri dan kanan mengayun dengan selisih fase.|Left and right hands swing out of phase.',
    'hands=55*cos(7*p);wave=55*sin(7*p)-hands',
  ],
  [
    'b121s',
    'Penundaan respons|Overdamped response',
    'Perubahan ekspresi mendekati tujuan tanpa melewatinya.|The expression approaches its target without overshooting.',
    'const f=1-1.25*Math.exp(-3*p)+.25*Math.exp(-15*p);tilt=42*f-24;eyes=.64+f*.65;smile=24*f-12',
  ],
  [
    'b124b',
    'Pantulan|Bounce',
    'Kepala turun lalu memantul semakin rendah.|The head falls and bounces in decreasing arcs.',
    'y=19-44*Math.abs(cos(p*10))*(1-p);hands=2*y',
  ],
]
export const characters = lab(
  actions,
  animals,
  (id, [title, why, motion], [name, where, head, detail, side]) =>
    scrubber(
      id,
      'canvas',
      'Canvas 2D · Path2D · pose',
      pair(title, name),
      where,
      'Fase gerak|Motion phase',
      why,
      '<canvas width="840" height="448"></canvas>',
      `
 const ctx=stage.querySelector('canvas').getContext('2d')
 const head=new Path2D('${head}'),detail=new Path2D('${detail}'),side=new Path2D('${side}')
 function oval(x,y,w,h,paint){
   ctx.fillStyle=paint;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
 }
 function render(p){
   const {sin,cos}=Math
   let x=0,y=0,dx=0,dy=0,sx=1,sy=1,eyes=1,eye=1,smile=10,tilt=0,hands=0,wave=0
   ${motion}
   ctx.setTransform(2,0,0,2,420,224)
   ctx.clearRect(-210,-112,420,224)
   oval(x,86,60+y*.6,6,'#203e54')
   ctx.translate(x,y)
   ctx.rotate(tilt*Math.PI/180)
   ctx.scale(sx,sy)
   ctx.strokeStyle='#132332'
   ctx.lineWidth=3;ctx.lineCap='round';ctx.lineJoin='round'
   ctx.fillStyle='#ffb276';ctx.fill(head);ctx.stroke(head)
   ctx.strokeStyle='#9b4d37';ctx.lineWidth=2;ctx.stroke(detail)
   for(const direction of [-1,1]){
     ctx.save()
     ctx.scale(direction,1)
     ctx.stroke(side)
     oval(24,-6,13*eyes,16*eyes*eye,'#fff8ed')
     oval(24+dx*direction,-6+dy*eye,7*eyes,9*eyes*eye,'#142738')
     oval(36,14,7,4,'#f77e69')
     ctx.translate(49,42);ctx.rotate((hands+(direction===1?wave:0))*-.017453)
     oval(17,0,19,10,'#ffda79')
     ctx.restore()
   }
   oval(0,11,6,4,'#132332')
   ctx.beginPath();ctx.moveTo(-11,26);ctx.quadraticCurveTo(0,26+smile,11,26);ctx.stroke()
 }
`,
      { topic: 'motion', component: 'image' },
    ),
)
