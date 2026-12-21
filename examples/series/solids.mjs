import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'

const solids = [
  ['Kubus|Cube', 'Visualisasi kemasan|Package visualization', 'BoxGeometry(1.45,1.45,1.45,4,4,4)'],
  ['Silinder|Cylinder', 'Desain wadah|Container design', 'CylinderGeometry(.78,.78,1.76,24,4)'],
  ['Kerucut|Cone', 'Ilustrasi geometris|Geometric illustrations', 'ConeGeometry(.94,1.92,24,5)'],
  ['Torus|Torus', 'Pratinjau cincin|Ring previews', 'TorusGeometry(.94,.31,10,32)'],
  [
    'Simpul torus|Torus knot',
    'Visualisasi matematika|Mathematical visualization',
    'TorusKnotGeometry(.65,.17,80,7,2,3)',
  ],
  ['Ikosahedron|Icosahedron', 'Model kristal|Crystal models', 'IcosahedronGeometry(1.15)'],
  ['Dodekahedron|Dodecahedron', 'Model polihedron|Polyhedron models', 'DodecahedronGeometry(1.18)'],
  [
    'Prisma segitiga|Triangular prism',
    'Struktur rangka|Frame structures',
    'CylinderGeometry(1,1,1.68,3,4)',
  ],
  [
    'Vas|Vase',
    'Pemodelan keramik|Ceramic design',
    'LatheGeometry([[0,-1],[.54,-1],[.63,-.88],[.78,-.46],[.81,-.17],[.76,.1],[.52,.46],[.32,.7],[.32,.9],[.4,1]].map(([x,y])=>new Studio.Vector2(x,y)),24)',
  ],
  [
    'Hemispera|Hemisphere',
    'Rancangan kubah|Dome design',
    'SphereGeometry(1.05,22,9,0,Math.PI*2,0,Math.PI*.52)',
  ],
]
const views = [
  [
    'o05a',
    'Meja putar|Turntable',
    'Sudut|Angle',
    'Model berputar mengitari sumbu tegak di bawah lampu tetap.|The model turns about a vertical axis under a fixed light.',
    'yaw+=p*4.77',
  ],
  [
    'o10a',
    'Orbit kamera|Camera orbit',
    'Azimut|Azimuth',
    'Kamera bergerak mengitari pusat sambil menjaga arah pandang.|The camera travels around the center while tracking it.',
    'eye.set(4.2*Math.sin(4*p),.65+1.1*p,4.2*Math.cos(4*p))',
  ],
  [
    'o11a',
    'Proyeksi perspektif|Perspective projection',
    'Sudut pandang|Field of view',
    'Sudut pandang yang lebar memuat lebih banyak ruang di pinggir gambar.|A wide field of view fits more of the surroundings in frame.',
    'camera.fov=35+36*p',
  ],
  [
    'o13a',
    'Gerak maju kamera|Dolly in',
    'Jarak|Distance',
    'Kamera mendekat sehingga ukuran relatif bidang depan dan belakang berubah.|Moving closer changes the relative sizes of front and rear faces.',
    'eye.z=7.3-3.8*p',
  ],
  [
    'o14a',
    'Dolly zoom|Dolly zoom',
    'Posisi kamera|Camera position',
    'Panjang fokus mengimbangi jarak agar ukuran di pusat relatif tetap.|Focal length compensates for distance to keep the center at a similar scale.',
    'eye.z=2.85+5.2*p;camera.fov=2*Math.atan(1.77/eye.z)*180/Math.PI',
  ],
  [
    'o15a',
    'Geser kamera|Truck shot',
    'Pergeseran|Offset',
    'Kamera berpindah ke samping tanpa berputar.|The camera moves sideways without turning.',
    'eye.x=target.x=2.7*(p-.5)',
  ],
  [
    'o16a',
    'Gerak vertikal kamera|Pedestal shot',
    'Ketinggian|Height',
    'Kamera naik sejajar arah awal sehingga sisi atas semakin terlihat.|The camera rises without tilting to reveal more of the top.',
    'eye.y=target.y=(p-.5)*1.36',
  ],
  [
    'o17a',
    'Pan horizontal|Camera pan',
    'Arah horizontal|Pan angle',
    'Kamera berputar mendatar di satu titik.|The camera rotates horizontally from a fixed point.',
    'target.x=(p-.5)*3.5',
  ],
  [
    'o18a',
    'Kemiringan kamera|Camera tilt',
    'Sudut vertikal|Tilt angle',
    'Sumbu pandang bergerak ke atas tanpa menaikkan kamera.|The view tilts upward without raising the camera.',
    'target.y=1.44*(p-.5)',
  ],
  [
    'o19a',
    'Putar kamera|Camera roll',
    'Kemiringan|Roll',
    'Garis cakrawala ikut berputar mengitari sumbu lensa.|The horizon turns about the lens axis.',
    'camera.up.set(Math.sin(2.5*p),Math.cos(2.5*p),0)',
  ],
  [
    'o28a',
    'Posisi tersimpan|Camera bookmarks',
    'Tampilan|View',
    'Empat posisi tetap memperlihatkan sisi yang berbeda.|Four fixed viewpoints show different sides.',
    'eye.fromArray([[0,0,4.5],[4.5,0,0],[0,4.5,.01],[-3,2,-3]][Math.min(3,Math.floor(p*4))])',
  ],
  [
    'o30a',
    'Rel kamera|Camera rail',
    'Jarak lintasan|Travel',
    'Kamera mengikuti jalur melengkung dari bawah ke atas.|The camera follows a curved track from low to high.',
    'eye.set(6*p-3,4*p-2,3.35+5*(p-.5)**2)',
  ],
  [
    'o67a',
    'Lapisan rangka|Wireframe overlay',
    'Ketebalan|Wire weight',
    'Kerangka segitiga terlihat di atas bidang padat.|The triangle mesh becomes visible over solid faces.',
    'wire=.2+2.1*p',
  ],
  [
    'o88a',
    'Awan titik|Point cloud',
    'Persebaran|Spread',
    'Titik sudut terpisah secara radial dari pusat model.|Vertices spread radially from the model center.',
    'points=true;size=.46+p*.82',
  ],
  [
    'o04b',
    'Pemisahan bidang|Exploded faces',
    'Celah|Gap',
    'Setiap bidang berpindah keluar sepanjang normalnya.|Each face moves outward along its normal.',
    'explode=.64*p;size=.82',
  ],
  [
    'o94a',
    'Perpindahan verteks|Vertex displacement',
    'Amplitudo|Amplitude',
    'Puncak dan lembah terbentuk saat simpul bergeser terhadap pusat.|Peaks and valleys form as vertices shift relative to the center.',
    'warp=.29*p',
  ],
  [
    'b106b',
    'Puntiran|Twist',
    'Puntiran|Twist angle',
    'Setiap ketinggian diputar dengan sudut berbeda.|Each height rotates by a different angle.',
    'twist=p*2.25',
  ],
  [
    'b108b',
    'Pembengkokan|Bend',
    'Kelengkungan|Curvature',
    'Penampang bergerak menyamping mengikuti kurva.|Cross sections move sideways along a curved profile.',
    'bend=1.17*p',
  ],
  [
    'o63a',
    'Garis siluet|Silhouette outline',
    'Tebal garis|Stroke width',
    'Siluet luar diberi garis tanpa menutupi permukaan model.|An exterior stroke outlines the silhouette without obscuring faces.',
    'halo=1+p*12',
  ],
  [
    'o65a',
    'Bidang potong|Clipping plane',
    'Posisi irisan|Slice position',
    'Bidang datar memotong setiap segitiga pada batas yang sama.|A plane cuts each triangle at a common boundary.',
    'cut=1.18-p*1.9',
  ],
]

// Symmetric turntables need a painted meridian to make the change in yaw
// visible. Keep the pigment in model space and the light in world space.
const blue = "'hsl('+(218-d*18)+' 68% '+(22+d*54)+'%)'"
function finish(id) {
  if (!['o05b', 'o05c', 'o05i', 'o05j'].includes(id)) return { pigment: '', fill: blue }
  return {
    pigment: `
    let x=0,z=0
    for(let j=i;j<i+3;j++){
      const index=indices?indices.getX(j):j
      x+=positions.getX(index)
      z+=positions.getZ(index)
    }
    const stripe=Math.abs(z)>1.8*Math.abs(x)`,
    fill: "stripe?'hsl(34 92% '+(31+d*44)+'%)':" + blue,
  }
}

// Project real Three.js mesh triangles onto a small 2D canvas. No GPU context or render loop while idle.
export const solidsLab = lab(
  views,
  solids,
  (id, [title, control, why, setup], [subject, where, geometry]) =>
    scrubber(
      id,
      'three',
      'Three.js · BufferGeometry · PerspectiveCamera',
      pair(title, subject),
      where,
      control,
      why,
      '<canvas width="840" height="448"></canvas>',
      `
 const {Vector3,Matrix4,PerspectiveCamera}=Studio
 const geometry=new Studio.${geometry}
 geometry.center()
 const positions=geometry.getAttribute('position')
 const indices=geometry.getIndex()
 const ctx=stage.querySelector('canvas').getContext('2d')
 ctx.scale(2,2)
 const camera=new PerspectiveCamera(47,420/224,.1,30)
 const eye=camera.position,target=new Vector3()
 const light=new Vector3(-.28,.72,.64).normalize()
 function project(v){
  const q=v.clone().project(camera)
  return [210*(q.x+1),112*(1-q.y),q.z]
 }
 function clip(vertices,limit){
  const result=[]
  for(let i=0;i<3;i++){
    const a=vertices[i],b=vertices[(i+1)%3]
    if(a.x<=limit)result.push(a)
    if((a.x<=limit)!==(b.x<=limit))result.push(a.clone().lerp(b,(limit-a.x)/(b.x-a.x)))
  }
  return result
 }
 function render(p){
  eye.set(0,0,4.5)
  let yaw=.49,size=1,wire=.32,halo=0,points=false,cut=9,explode=0,warp=0,twist=0,bend=0
  ${setup}
  camera.lookAt(target)
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  ctx.clearRect(0,0,420,224)
  ctx.strokeStyle='#2c455e'
  ctx.lineWidth=.75
  for(let j=-6;j<7;j++){
    ctx.beginPath()
    for(const line of [[[j,-1.26,-4],[j,-1.26,1]], [[-6,-1.26,j/2-2],[6,-1.26,j/2-2]]]){
     const [a,b]=line.map(x=>project(new Vector3(...x)))
     ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])
    }
    ctx.stroke()
  }
  const rotation=new Matrix4().makeRotationX(.39)
  const vertices=Array.from({length:positions.count},(_,i)=>{
    const v=new Vector3().fromBufferAttribute(positions,i)
    const x=v.x,z=v.z,t=yaw+v.y*twist
    v.x=x*Math.cos(t)+z*Math.sin(t)+bend*(v.y*v.y-.37)
    v.z=z*Math.cos(t)-x*Math.sin(t)
    return v.multiplyScalar(size+warp*Math.cos(5*v.y+3*v.x)).applyMatrix4(rotation)
  })
  if(points){
    for(const v of vertices){
      const [x,y]=project(v)
      ctx.fillStyle=v.z>0?'#e3f1fa':'#69bdec'
      ctx.beginPath();ctx.arc(x,y,2.6+.68*v.z,0,Math.PI*2);ctx.fill()
    }
    return
  }
  const faces=[]
  for(let i=0;i<(indices?indices.count:vertices.length);i+=3){
    const tri=[0,1,2].map(k=>vertices[indices?indices.getX(i+k):i+k])
    const [a,b,c]=tri
    const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    if(!n.lengthSq())continue
    const poly=clip(tri,cut).map(v=>project(v.clone().addScaledVector(n,explode)))
    if(poly.length<3)continue
    const d=.5+.5*n.dot(light)
    const path=new Path2D()
    poly.forEach(([x,y])=>path.lineTo(x,y))
    path.closePath()${finish(id).pigment}
    faces.push({path,z:poly.reduce((s,v)=>s+v[2],0)/poly.length,fill:${finish(id).fill}})
  }
  faces.sort((a,b)=>b.z-a.z)
  ctx.lineJoin='round'
  if(halo){
    ctx.strokeStyle='#e3f1fa'
    ctx.lineWidth=halo
    for(const f of faces)ctx.stroke(f.path)
  }
  ctx.lineWidth=wire
  for(const f of faces){
    ctx.fillStyle=f.fill;ctx.fill(f.path)
    ctx.strokeStyle=wire>.4?'#112c45':f.fill;ctx.stroke(f.path)
  }
 }
 destroy=()=>geometry.dispose()
 `,
    ),
)
