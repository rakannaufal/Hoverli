import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'
const tracks = [
  ['Garis lurus|Straight line', 'Lengan pengambil|Pick-and-place arms', '[40+123*p,49]'],
  ['Busur naik|Rising arc', 'Lintasan tangan|Hand paths', '[35+110*p,54-97*sin(p*3.14)]'],
  ['Elips|Ellipse', 'Gerak pedal|Pedal motion', '[87+55*cos(p*6),17+45*sin(p*6)]'],
  ['Tangga|Stair steps', 'Langkah karakter|Character steps', '[38+107*p,57-27*Math.floor(p*3.99)]'],
  ['Gelombang|Wave', 'Mesin gambar|Drawing machines', '[38+106*p,51*cos(p*13)]'],
]
const systems = [
  [
    'b194a',
    'Dua ruas|Two-bone IK',
    'Sudut siku ditemukan dari posisi ujung yang diinginkan.|The target position determines the elbow angle.',
    'solve(target,-1)',
  ],
  [
    'b194f',
    'Batas jangkauan|Reach constraint',
    'Ujung berhenti pada jari-jari terjauh meski target menjauh.|The tip stops at maximum reach as the target moves away.',
    'solve(target,1,58,46)',
  ],
  [
    'b195a',
    'Rantai rotasi|Rotation chain',
    'Sudut tiap ruas diteruskan ke ruas anak.|Each segment passes its rotation to its child.',
    'forward(-1+target[1]/60,target[0]/62,target[1]/54)',
  ],
  [
    'b193a',
    'Tulang berpasangan|Paired bones',
    'Dua rantai bergerak serempak menuju sasaran yang sama.|Two chains move in sync toward the same target.',
    'solve(target,-1);solve(target,1)',
  ],
  [
    'b193f',
    'Tulang terminal|End effector',
    'Ruas terakhir mempertahankan arah horizontal.|The end segment keeps its horizontal orientation.',
    'const tip=solve(target,-1,65,61);bone(tip,[tip[0]+32,tip[1]],2)',
  ],
  [
    'b195f',
    'Batas sendi|Joint limits',
    'Batas putaran membatasi perubahan sudut sendi kedua.|Rotation limits clamp the second joint angle.',
    'forward(target[1]/85,Math.min(1.2,target[0]/77),-1.3)',
  ],
  [
    'b194k',
    'Rantai berengsel|Hinged chain',
    'Dua ruas pendek melacak ujung relatif terhadap tumpuan yang bergerak.|A short chain tracks the target from a moving pivot.',
    'const joint=[43,33*sin(p*5)];bone([0,0],joint,2);solve(target,-1,57,55,joint)',
  ],
]
export const linkages = lab(systems, tracks, (id, [title, why, code], [name, where, track]) =>
  scrubber(
    id,
    'canvas',
    'Canvas 2D · atan2 · law of cosines',
    pair(title, name),
    where,
    'Posisi|Position',
    why,
    '<canvas width="840" height="448"></canvas>',
    `
const ctx=stage.querySelector('canvas').getContext('2d')
const {sin,cos}=Math
const path=p=>${track}
function point([x,y],r,c){
 ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
}
function bone(a,b,i){
 ctx.strokeStyle=['#98ddff','#8aefcd','#ffa67d'][i]
 ctx.lineWidth=15;ctx.lineCap='round'
 ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
 for(const joint of [a,b])point(joint,3.9,'#132332')
}
function offset([x,y],r,a){return [x+r*cos(a),y+r*sin(a)]}
function solve([x,y],side,a=87,b=79,base=[0,0]){
 x-=base[0];y-=base[1]
 const r=Math.min(a+b,Math.max(Math.abs(a-b),Math.hypot(x,y)))
 const angle=Math.atan2(y,x)
 const elbow=offset(base,a,angle+side*Math.acos(Math.max(-1,Math.min(1,(a*a+r*r-b*b)/(2*a*r)))))
 const tip=offset(base,r,angle)
 bone(base,elbow,0);bone(elbow,tip,1);return tip
}
function forward(a,b,c){
 let joint=[0,0],angle=0
 for(const [i,delta] of [a,b,c].entries()){
   angle+=delta
   const tip=offset(joint,52,angle)
   bone(joint,tip,i)
   joint=tip
 }
}
function render(p){
 ctx.setTransform(1.28,0,0,1.28,311,224)
 ctx.clearRect(-250,-180,670,360)
 for(let i=0;i<=44;i++)point(path(i/44),1.7,'#6995b2')
 const target=path(p)
 ${code}
 point(target,9,'#ffdb78')
 point(target,4,'#132332')
}
`,
    { component: 'path', topic: 'motion' },
  ),
)
