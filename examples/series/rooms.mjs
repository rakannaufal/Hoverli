import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'

// Each plan specifies real modules in a shared, right-handed, y-up space.
const plans = [
  [
    'Tangga|Staircase',
    'Sirkulasi antar lantai|Floor circulation',
    'for(let i=0;i<8;i++)box(i-3.5,(i+1)*.31,0,.96,(i+1)*.62,3.6)',
  ],
  [
    'Amfiteater|Amphitheater',
    'Susunan kursi|Seating plans',
    'for(let j=0;j<3;j++)for(let i=0;i<7;i++){const a=(i-3)*.34;box((j+2)*sin(a),.4+j*.58,(j+2)*cos(a)-2,.67+j*.25,.66,1,a)}',
  ],
  [
    'Rak|Shelving',
    'Konfigurasi ruang simpan|Storage configuration',
    'for(let i=0;i<4;i++){box(0,.15+i*1.34,0,6.7,.24,2);if(i<3)for(let k=-1;k<=1;k++)box(k*2.18,1+i*1.34,0,.28,1.6,2)}',
  ],
  [
    'Jembatan|Bridge',
    'Struktur bentang|Span structures',
    'for(let i=-3;i<=3;i++){box(i,2.4,0,.99,.26,2.1);for(const z of [-1,1])box(i,2.1,z,.16,.9+.44*Math.abs(i),.16)}for(const x of [-3,3])box(x,1,0,.7,2.2,2.5)',
  ],
  [
    'Rumah kaca|Greenhouse',
    'Rangka atap|Roof framing',
    'for(let z=-2;z<3;z++){for(const k of [-1,1]){box(k*2,1.3,z,.19,2.6,.29);box(k,3.2,z,2.6,.19,.29,0,-k*.55)}}',
  ],
  [
    'Paviliun|Pavilion',
    'Kolom penyangga|Supports and columns',
    'for(let i=0;i<9;i++){const a=i*6.283/9;box(2.5*sin(a),1.44,2.5*cos(a),.47,2.88,.47,a)}box(0,3.1,0,6.4,.4,6.4)',
  ],
  [
    'Labirin|Maze',
    'Jalur pengunjung|Visitor routes',
    'for(let i=0;i<5;i++)box(i*1.46-3,1.27,(i%2-.5)*2,.32,2.54,5.3);for(const z of [-3.5,3.5])box(0,1.1,z,6.5,2.2,.3)',
  ],
  [
    'Blok kota|City blocks',
    'Peta bangunan|Building maps',
    'for(let i=0;i<16;i++){const h=1+(i*7%13)*.32;box((i%4-1.5)*1.7,h/2,(Math.floor(i/4)-1.5)*1.55,1.23,h,1.15)}',
  ],
  [
    'Galeri seni|Art gallery',
    'Penempatan panel|Display panel placement',
    'for(let i=-2;i<=2;i++){box(i*1.44,1.31,Math.abs(i)-1,.84,2.62,.85);box(i*1.44,3.17,Math.abs(i)-1,1.26,1.34,.28,-i*.44)}',
  ],
  [
    'Menara spiral|Spiral tower',
    'Sirkulasi vertikal|Vertical circulation',
    'for(let i=0;i<16;i++){const a=i*.36;box(1.54*sin(a),.3+i*.31,1.54*cos(a),.91,.27,2.7,a)}box(0,2.54,0,.5,5.08,.5)',
  ],
]
const spatial = [
  [
    'b208k',
    'Rotasi induk|Parent rotation',
    'Sudut|Angle',
    'Bagian berputar bersama terhadap engsel di sisi kiri.|Modules pivot around a shared hinge on the left.',
    'yaw=.3;pivot=-3;turn=p*1.5;scale=16',
  ],
  [
    'o77a',
    'Sorotan objek|Object highlight',
    'Pilihan|Selection',
    'Sorotan berpindah tanpa mengubah posisi komponen lain.|The highlight changes without moving other parts.',
    'highlight=true',
  ],
  [
    'o100a',
    'Isolasi objek|Object isolation',
    'Pilihan|Selection',
    'Satu modul dipisahkan dari keseluruhan struktur.|One module is isolated from the rest of the structure.',
    'isolate=true',
  ],
  [
    'o04l',
    'Pemisahan vertikal|Vertical explosion',
    'Ketinggian|Height',
    'Komponen terurai menurut ketinggian awalnya.|Components separate according to their original height.',
    'spread=p*1.25;scale=15',
  ],
  [
    'o83a',
    'Anotasi ruang|Spatial annotation',
    'Penanda|Marker',
    'Garis penunjuk menghubungkan nomor bagian ke posisi 3D.|A leader connects the part number to its 3D position.',
    'annotate=true;highlight=true',
  ],
  [
    'o21a',
    'Kamera pengikut|Follow camera',
    'Lintasan|Route',
    'Pusat gambar mengikuti modul aktif saat berpindah.|The view center follows the active module.',
    'center=parts[choice];highlight=true;scale=29',
  ],
]
const assembly = [
  [
    'o12a',
    'Proyeksi ortografis|Orthographic projection',
    'Arah|Orientation',
    'Garis sejajar tetap sejajar pada semua sudut pandang.|Parallel edges stay parallel at every angle.',
    'yaw=p*3.14;pitch=.7',
  ],
  [
    'o31b',
    'Cahaya sekitar|Ambient light',
    'Intensitas|Intensity',
    'Semua sisi menerima tambahan cahaya yang sama.|All faces receive the same amount of added light.',
    'ambient=p*.54-.28',
  ],
  [
    'o35b',
    'Cahaya bidang|Area light',
    'Lebar|Width',
    'Lima sampel sumber memperlebar sebaran cahaya.|Five samples widen the light distribution.',
    'area=.8+p*8;ambient=-.26;fit=.84',
  ],
  [
    'o59b',
    'Kabut linear|Linear fog',
    'Kerapatan|Density',
    'Bidang jauh membaur dengan latar secara linear.|Distant faces fade toward the background linearly.',
    'fog=z=>Math.max(.12,1-p*(z+5)*.123)',
  ],
  [
    'o60b',
    'Kabut eksponensial|Exponential fog',
    'Kerapatan|Density',
    'Jarak mempercepat hilangnya kontras objek.|Contrast drops exponentially with distance.',
    'fog=z=>Math.exp(-p*.031*(z+5)**2)',
  ],
  [
    'o66a',
    'Kotak irisan|Section box',
    'Lebar|Width',
    'Batas kotak memotong geometri di kedua sisi.|The box boundaries slice geometry on both sides.',
    'cut=.4+p*4',
  ],
  [
    'o75a',
    'Pelemahan kedalaman|Depth fade',
    'Bidang fokus|Focus plane',
    'Objek menjauh dari bidang fokus secara bertahap memudar.|Parts fade as they leave the focus plane.',
    'fog=z=>.11+.89*Math.exp(-.52*(z+4-p*8)**2)',
  ],
  [
    'o81a',
    'Varian model|Model variants',
    'Modul|Modules',
    'Setiap langkah menambahkan modul yang membentuk pilihan rakitan.|Each step adds a module to the assembly variant.',
    'limit=choice+1',
  ],
]
const framing = [
  [
    'o29a',
    'Bingkai objek|Fit to object',
    'Margin|Margin',
    'Skala dihitung dari batas gambar dan ruang tepi yang dipilih.|Projected bounds and padding determine the view scale.',
    'fit=1-.51*p',
  ],
  [
    'o27a',
    'Kubus orientasi|View cube',
    'Sisi|Face',
    'Kubus dan struktur menghadap sisi yang sama saat arah dipilih.|The cube and structure turn to the same selected face.',
    'axis=true;yaw=Math.round(p*3)*Math.PI/2;pitch=.33',
  ],
  [
    'o68a',
    'Label menghadap kamera|Billboard sprite',
    'Arah|Direction',
    'Penanda tetap tegak saat bangunan diputar.|The marker stays upright as the structure rotates.',
    'badge=true;yaw=p*4.8',
  ],
  [
    'o26a',
    'Navigasi peta|Map controls',
    'Geser|Pan',
    'Kamera bergerak sejajar bidang dasar tanpa mengubah arah.|The camera travels parallel to the ground without turning.',
    'pitch=1.29;center=[6*p-3,1,0];scale=27',
  ],
  [
    'o72b',
    'Anaglif|Anaglyph',
    'Jarak mata|Eye separation',
    'Dua proyeksi bergeser sesuai kedalaman setiap titik.|Two projections shift according to each vertex depth.',
    'stereo=1.2+p*6',
  ],
]
// Five equal samples represent a panel of constant total power. Keep their
// footprint visible above the model so the light width reads at card size.
const panelLight = `for(let j=-2;j<=2;j++){
        const dx=x-j*area*.25
        light+=4.2/(1+.55*dx*dx+.1*(y-5)**2+.18*z*z)
      }`
const panelPreview = `
  oy+=14
  const half=area*16
  ctx.lineWidth=1.8
  ctx.strokeStyle='#f6cc82'
  ctx.beginPath();ctx.moveTo(210-half,13);ctx.lineTo(210+half,13);ctx.stroke()
  for(let i=-2;i<=2;i++){
   const x=210+half*i/2
   ctx.fillStyle='#fff1cd';ctx.beginPath();ctx.arc(x,13,3.5,0,Math.PI*2);ctx.fill()
  }
  ctx.lineWidth=1`
function renderRoom(engine) {
  const babylon = engine === 'babylon'
  return (id, [title, control, why, setup], [name, where, plan]) =>
    scrubber(
      id,
      engine,
      babylon ? 'Babylon.js · Vector3.TransformCoordinates · Matrix' : 'Three.js · Vector3 · Matrix4',
      pair(title, name),
      where,
      control,
      why,
      '<canvas width="840" height="448"></canvas>',
      `
 const {sin,cos}=Math
 const ctx=stage.querySelector('canvas').getContext('2d')
 const parts=[]
 function box(x,y,z,w,h,d,a=0,b=0){parts.push([x,y,z,w,h,d,a,b])}
 ${plan}
 const faces=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]
 function slice(poly,sign,bound){
  const result=[]
  poly.forEach((a,i)=>{
   const b=poly[(i+1)%poly.length]
   if(sign*a[0]<=bound)result.push(a)
   if((sign*a[0]>bound)!==(sign*b[0]>bound)){
    const t=(sign*bound-a[0])/(b[0]-a[0])
    result.push(a.map((x,k)=>x+t*(b[k]-x)))
   }
  })
  return result
 }
 function render(p){
  const choice=Math.round(p*(parts.length-1))
  let yaw=.64,pitch=.51,scale=23,turn=0,pivot=0,spread=0,cut=20,limit=parts.length
  let center=[0,2,0],ambient=0,area=0,fog=()=>1,fit=0,stereo=0
  let highlight=false,isolate=false,annotate=false,badge=false,axis=false
  ${setup}
  const rotation=${babylon ? 'Studio.Matrix.RotationYawPitchRoll(yaw,pitch,0)' : 'new Studio.Matrix4().makeRotationX(pitch).multiply(new Studio.Matrix4().makeRotationY(yaw))'}
  function project([x,y,z]){
    const v=new Studio.Vector3(x-center[0],y-center[1],z-center[2])
    const q=${babylon ? 'Studio.Vector3.TransformCoordinates(v,rotation)' : 'v.applyMatrix4(rotation)'}
    return [q.x,-q.y,-q.z]
  }
  const polygons=[]
  for(const [index,[x,y,z,w,h,d,a,b]] of parts.entries()){
    if(index>=limit||(isolate&&index!==choice))continue
    const corners=Array.from({length:8},(_,i)=>{
      const u=(i&1?.5:-.5)*w,v=(i&2?.5:-.5)*h,t=(i&4?.5:-.5)*d
      const r=u*cos(b)-v*sin(b),X=x+r*cos(a)+t*sin(a)-pivot,Z=z-r*sin(a)+t*cos(a)
      return [pivot+X*cos(turn)+Z*sin(turn),y*(1+spread)+u*sin(b)+v*cos(b),Z*cos(turn)-X*sin(turn)]
    })
    for(const [side,points] of faces.entries()){
      const poly=slice(slice(points.map(k=>corners[k]),1,cut),-1,cut).map(project)
      if(poly.length<3)continue
      let light=0
      ${id.startsWith('o35') ? panelLight : 'for(let j=-2;j<=2;j++)light+=1/Math.hypot(2,x+j*area*.45,y-4,z)'}
      const depth=poly.reduce((n,v)=>n+v[2],0)/poly.length
      const l=31+[9,22,3,32,13,4][side]+ambient*42+${id.startsWith('o35') ? 'Math.min(38,light*4.25)' : 'light*9'}
      const color=highlight&&choice===index?'#89aaff':'hsl('+(217-index%4*6)+' 69% '+l+'%)'
      polygons.push({poly,depth,color})
    }
  }
  let ox=210,oy=112
  if(fit||isolate){
    const all=polygons.flatMap(f=>f.poly)
    const [x,y]=[0,1].map(k=>all.map(v=>v[k]))
    scale=Math.min(55,370/(Math.max(...x)-Math.min(...x)),186/(Math.max(...y)-Math.min(...y)))*(fit||1)
    ox-=scale*(Math.min(...x)+Math.max(...x))/2
    oy-=scale*(Math.min(...y)+Math.max(...y))/2
  }
  ctx.setTransform(2,0,0,2,0,0)
  ctx.clearRect(0,0,420,224)${id.startsWith('o35') ? panelPreview : ''}
  for(const {poly,depth,color} of polygons.sort((a,b)=>b.depth-a.depth)){
   ctx.globalAlpha=fog(depth)
   for(const eye of stereo?[-1,1]:[0]){
    ctx.beginPath()
    for(const [x,y,z] of poly)ctx.lineTo(ox+x*scale+eye*z*stereo,oy+y*scale)
    ctx.closePath()
    ctx.fillStyle=color
    if(!eye)ctx.fill()
    ctx.strokeStyle=!eye?'#163954':eye<0?'#ff5d64':'#68f8fc'
    ctx.stroke()
   }
  }
  ctx.globalAlpha=1
  if(annotate||badge){
    const i=badge?parts.length-1:choice,[x,y]=project(parts[i])
    const tx=ox+scale*x,ty=oy+scale*y
    ctx.strokeStyle='#e3f1fa';ctx.fillStyle='#e3f1fa'
    ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(annotate?361:tx,annotate?34:ty-18);ctx.stroke()
    ctx.font='bold 18px "Plus Jakarta Sans", sans-serif'
    ctx.fillText('#'+(i+1),annotate?352:tx-12,annotate?30:ty-20)
  }
  if(axis){
    const [x,y]=project(center)
    ctx.fillStyle='#a8e6ff';ctx.fillRect(354+x,22+y,38,36)
    ctx.fillStyle='#132033';ctx.font='bold 16px "Plus Jakarta Sans", sans-serif';ctx.fillText(['+Z','−X','−Z','+X'][Math.round(3*p)],360,46)
  }
 }
 `,
    )
}
export const rooms = [
  ...lab(spatial, plans, renderRoom('babylon')),
  ...lab([...assembly, ...framing], plans, renderRoom('three')),
]
