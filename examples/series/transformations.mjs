import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'

const motifs = [
  ['Roset|Rosette', 'Motif kain|Fabric patterns', 'M-8 0Q-41 -42 0 -68Q41 -42 8 0Z', 12, '[180,90,t]'],
  [
    'Papan catur|Checkerboard',
    'Pola ubin|Tile layouts',
    'M-9 -9H9V9H-9Z',
    60,
    '[72+i%12*20,49+Math.floor(i/12)*20,0]',
  ],
  [
    'Rantai|Chain',
    'Pola tautan|Linked patterns',
    'M-18 0A18 11 0 1 1 18 0A18 11 0 1 1-18 0M-11 0A11 5 0 1 0 11 0A11 5 0 1 0-11 0',
    11,
    '[50+i*26,90+16*Math.sin(t),.38*Math.cos(t)]',
  ],
  [
    'Jejak kaki|Footsteps',
    'Peta rute|Walking routes',
    'M-5 3Q-12 -20 0 -19Q9 -17 6 4ZM-5 8H5V13H-5Z',
    14,
    '[44+i*21,90+(i%2?15:-15),1.57]',
  ],
  [
    'Kipas spiral|Spiral fan',
    'Komposisi radial|Radial compositions',
    'M-6 -14L13 -3L5 12L-11 4Z',
    29,
    '[180+Math.cos(t*3)*i*2.4,90+Math.sin(t*3)*i*2.4,t*3]',
  ],
  [
    'Partitur|Music score',
    'Notasi ritme|Rhythm notation',
    'M0 0A8 6 0 1 1 -1 -3L-1 -29H8V-22H3V0Z',
    12,
    '[53+i*23,99+29*Math.cos(t*2),0]',
  ],
  [
    'Sarang lebah|Honeycomb',
    'Pemetaan wilayah|Region maps',
    'M-15 0L-8 -13H8L15 0L8 13H-8Z',
    40,
    '[70+i%10*24,39+Math.floor(i/10)*29+i%2*14,0]',
  ],
  [
    'Kelopak|Petals',
    'Mekar bunga|Flower opening',
    'M0 -13C-47 -46 -5 -87 0 -74Q36 -39 0 -13Z',
    7,
    '[180,90,t]',
  ],
  [
    'Gigi roda|Gear teeth',
    'Perakitan mesin|Machine assemblies',
    'M-6 -42L-5 -63H5L6 -42Z',
    24,
    '[180,90,t]',
  ],
  [
    'Sisik naga|Scallops',
    'Pola sisik|Scale patterns',
    'M-15 -6Q0 24 15 -6Q0 -14 -15 -6Z',
    50,
    '[41+i%10*29+Math.floor(i/10)%2*14,47+Math.floor(i/10)*21,0]',
  ],
]
const transformations = [
  [
    'f74a',
    'Transformasi kelompok|Group transform',
    'Skala kelompok|Group scale',
    'Pivot bersama mengubah jarak dan ukuran seluruh motif.|A common pivot changes both spacing and size.',
    'parent.setTransform(180,90,180,90,.33+.76*p,.33+.76*p,.27*(1-p),0,0)',
  ],
  [
    'b208a',
    'Rotasi induk|Parent rotation',
    'Sudut induk|Parent angle',
    'Sumbu putar berada pada pusat kelompok dan bukan pada tiap bentuk.|The group center serves as the axis of rotation.',
    'parent.setTransform(180,90,180,90,.7,.7,p*1.76,0,0)',
  ],
  [
    'b201a',
    'Rotasi tambahan|Additive rotation',
    'Putaran lokal|Local rotation',
    'Rotasi lokal ditambahkan pada sudut dasar setiap bentuk.|Local rotation adds to the base orientation of each shape.',
    'angle+=p*2.44*(i%2?-1:1)',
  ],
  [
    'f10a',
    'Kisi magnetis|Snap to grid',
    'Jarak kisi|Grid spacing',
    'Pivot tiap bagian terkunci pada perpotongan kisi terdekat.|Pivots lock to the nearest grid intersections.',
    'const cell=6+Math.round(p*32);x=Math.round(x/cell)*cell;y=Math.round(y/cell)*cell',
  ],
  [
    'b109b',
    'Deformasi kisi|Lattice deformation',
    'Geseran|Shear',
    'Pergeseran sumbu bergantung pada jarak dari garis tengah.|Shear varies with distance from the centerline.',
    'skew=(p-.5)*1.68;y+=(x-180)*.24*(2*p-1)',
  ],
  [
    'b137l',
    'Peregangan lokal|Local stretch',
    'Rasio|Ratio',
    'Lebar berubah berlawanan dengan tinggi pada tiap titik pusat.|Width changes inversely with height around local pivots.',
    'sx=.55+p*.93;sy=1.48-p*.93',
  ],
  [
    'b167b',
    'Gelombang vertikal|Vertical oscillation',
    'Fase|Phase',
    'Simpangan vertikal mengikuti fase yang berbeda pada tiap bentuk.|Each element follows a different phase of vertical oscillation.',
    'y+=Math.sin(t*3+p*5.5)*19',
  ],
  [
    'b202a',
    'Simetri cermin|Mirror symmetry',
    'Refleksi|Reflection',
    'Bagian berselang berbalik pada sumbu mendatar.|Alternating pieces flip across their horizontal axis.',
    'sy=i%2?1-2*p:1;y+=(i%2?-1:1)*13*p',
  ],
  [
    'b150b',
    'Urutan acak|Random stagger',
    'Kemajuan|Progress',
    'Urutan deterministik mengatur kemunculan motif satu per satu.|A seeded order controls the arrival of each piece.',
    'const start=(i*41%73)/100;sx=sy=.09+.91*Math.max(0,Math.min(1,(p-start)/.26))',
  ],
]
export const pixiLab = lab(
  transformations,
  motifs,
  (id, [effect, control, why, code], [name, where, path, count, layout]) =>
    scrubber(
      id,
      'pixi',
      'PixiJS · @pixi/math · Matrix',
      pair(effect, name),
      where,
      control,
      why,
      '<canvas width="720" height="360"></canvas>',
      `
const ctx=stage.querySelector('canvas').getContext('2d')
const motif=new Path2D('${path}')
function render(p){
 ctx.resetTransform()
 ctx.clearRect(0,0,720,360)
 const colors=['#80cffc','#e3f1fa','#a8e6ff','#89aaff']
 for(let i=0;i<${count};i++){
   const parent=new Studio.Matrix()
   const t=i*Math.PI*2/${count}
   let [x,y,angle]=${layout}
   let sx=1,sy=1,skew=0
   ${code}
   const local=new Studio.Matrix().setTransform(x,y,0,0,sx,sy,angle,skew,0)
   const world=parent.append(local)
   const {a,b,c,d,tx,ty}=world
   ctx.setTransform(a*2,b*2,c*2,d*2,tx*2,ty*2)
   ctx.fillStyle=colors[i%4]
   ctx.fill(motif,'evenodd')
   ctx.strokeStyle='#132033'
   ctx.lineWidth=1.6
   ctx.stroke(motif)
 }
}
 `,
      { component: 'path', topic: 'vector' },
    ),
)
