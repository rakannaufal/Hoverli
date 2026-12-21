import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'
const rails = [
  [
    'Heliks ganda|Double helix',
    'Pemodelan untaian|Strand models',
    '[226*u-113,53*cos(2*a),53*sin(2*a)]',
  ],
  [
    'Simpul trefoil|Trefoil knot',
    'Ilustrasi simpul|Knot illustrations',
    '[42*(sin(a)+2*sin(2*a)),23*(cos(a)-2*cos(2*a)),46*sin(3*a)]',
  ],
  [
    'Orbit miring|Tilted orbit',
    'Lintasan satelit|Satellite paths',
    '[120*sin(a),53*cos(a),65*cos(a)+21*sin(3*a)]',
  ],
  [
    'Gelombang ruang|Space curve',
    'Visualisasi sinyal|Signal visualization',
    '[125*cos(a),54*sin(3*a),56*sin(2*a)]',
  ],
  ['Lengkung Bézier|Bézier arch', 'Panduan jalur|Path guides', '[-135+270*u,62-491*u*(1-u),96*sin(a)]'],
]
const deformations = [
  [
    'o91a',
    'Penampang putar|Profile sweep',
    'Sudut|Angle',
    'Profil berputar di sepanjang rel.|A profile rotates along the rail.',
    'spin=p*a*3',
  ],
  [
    'o97a',
    'Ekstrusi jalur|Path extrusion',
    'Panjang|Length',
    'Penampang bertambah mengikuti garis pandu.|The cross section extends along the guide.',
    'if(u>p)break',
  ],
  [
    'o86a',
    'Tingkat detail|Level of detail',
    'Resolusi|Resolution',
    'Sampel jarang mengubah lengkung menjadi ruas bersudut.|Sparse samples turn a curve into angular segments.',
    'if(i%Math.max(1,Math.round(19-p*18)))continue',
  ],
  [
    'o64f',
    'Tampilan sinar X|X-ray view',
    'Transparansi|Transparency',
    'Lapisan depan menyingkap jalur yang tertutup.|The front layer reveals the occluded path.',
    'alpha=1-.86*p',
  ],
  [
    'o47a',
    'Pergeseran geometri|Geometry displacement',
    'Amplitudo|Amplitude',
    'Permukaan menjauh dari sumbu sesuai gelombang.|A wave displaces the surface away from its axis.',
    'width+=12*p*sin(13*a);y+=12*p*cos(13*a)',
  ],
  [
    'o09a',
    'Kedalaman bidang|Depth of field',
    'Bidang fokus|Focus distance',
    'Garis di depan dan belakang fokus kehilangan ketajaman.|Edges soften on both sides of the focus plane.',
    'blur=Math.min(6,Math.abs(z+68-136*p)*.055)',
  ],
  [
    'o23a',
    'Perpindahan fokus|Rack focus',
    'Jarak|Distance',
    'Fokus berpindah dari pangkal ke ujung pita.|Focus moves from the start to the far end of the ribbon.',
    'blur=Math.min(6,Math.abs(u-p)*12);width+=9*Math.exp(-70*(u-p)**2)',
  ],
  [
    'o02b',
    'Kemiringan perspektif|Perspective tilt',
    'Kemiringan|Tilt',
    'Sisi yang mendekat tampak lebih lebar.|The approaching side appears wider.',
    'const tilt=p*1.9-.95;[x,z]=[x*cos(tilt)+z*sin(tilt),z*cos(tilt)-x*sin(tilt)]',
  ],
  [
    'o67k',
    'Garis tepi jaring|Wireframe overlay',
    'Kerapatan|Density',
    'Rusuk melintang memperlihatkan pembagian bidang.|Transverse edges show surface subdivisions.',
    'wire=i%Math.round(12-11*p)===0',
  ],
  [
    'o93g',
    'Koordinat tekstur|Texture coordinates',
    'Fase|Phase',
    'Pola garis bergerak mengikuti panjang pita.|Stripes travel along the length of the ribbon.',
    'stripe=sin(a*8-5*p)>0',
  ],
  [
    'o94k',
    'Gelombang verteks|Vertex wave',
    'Fase|Phase',
    'Titik tepi bergerak berlawanan sepanjang pita.|Opposing edges move in a traveling wave.',
    'spin=sin(a*5+6*p);width=21+9*sin(a*7+p*5)',
  ],
]
// Composite three reusable focus planes, not hundreds of filtered paths per frame.
const planes = `
 const planes=[1,4,8].map(scale=>{
   const layer=document.createElement('canvas')
   layer.width=840/scale
   layer.height=448/scale
   const brush=layer.getContext('2d')
   brush.setTransform(2/scale,0,0,2/scale,420/scale,224/scale)
   return brush
 })
`
const paintFocus = `
  for(const brush of planes)brush.clearRect(-210,-112,420,224)
  for(const {points,light,blur} of faces.sort((a,b)=>b.z-a.z)){
    const path=new Path2D()
    for(const pt of points)path.lineTo(...pt)
    path.closePath()
    const color='hsl('+(218-18*light)+' 70% '+(57+18*light)+'%)'
    // Overlap adjacent planes so the focus moves continuously along the ribbon.
    const weights=[1-blur/2,Math.min(blur, (5-blur)/2), (blur-2)/1.5]
    planes.forEach((brush,i)=>{
      if(weights[i]<=0)return
      brush.globalAlpha=Math.min(1,weights[i])
      brush.fillStyle=brush.strokeStyle=color
      brush.fill(path)
      brush.stroke(path)
    })
  }
  for(let i=planes.length-1;i>=0;i--){
    if('filter' in ctx)ctx.filter=i?'blur('+i*2+'px)':'none'
    ctx.drawImage(planes[i].canvas,-210,-112,420,224)
  }
`
export const ribbons = lab(
  deformations,
  rails,
  (id, [title, control, why, formula], [name, where, path]) => {
    const focus = formula.startsWith('blur=')
    return scrubber(
      id,
      'canvas',
      'Canvas 2D · perspective projection',
      pair(title, name),
      where,
      control,
      why,
      '<canvas width="840" height="448"></canvas>',
      `
 const ctx=stage.querySelector('canvas').getContext('2d')
 const {cos,sin}=Math${focus ? planes : ''}
 function render(p){
  ctx.setTransform(2,0,0,2,420,224)
  ctx.clearRect(-210,-112,420,224)
  const faces=[]
  let last
  for(let i=0;i<=160;i++){
    const u=i/160,a=u*Math.PI*2
    let [x,y,z]=${path}
    let width=15,spin=a*.45,blur=0,wire=false,stripe=false,alpha=1
    ${formula}
    const perspective=350/(350+z)
    const dx=width*cos(spin),dy=width*sin(spin)
    const edge=[-1,1].map(k=>[(x+k*dx)*perspective,(y+k*dy)*perspective])
    if(last)faces.push({points:[...last,edge[1],edge[0]],z,light:cos(a+spin),alpha,wire,stripe,blur})
    last=edge
  }
  ${
    focus
      ? paintFocus
      : `for(const {points,light,alpha,wire,stripe,blur} of faces.sort((a,b)=>b.z-a.z)){
   ctx.filter=blur>.3?'blur('+Math.round(blur)+'px)':'none'
   ctx.globalAlpha=alpha
   ctx.beginPath()
   for(const pt of points)ctx.lineTo(...pt)
   ctx.closePath()
   ctx.fillStyle=stripe?'#e3f1fa':'hsl('+(218-18*light)+' 70% '+(57+18*light)+'%)'
   ctx.strokeStyle=wire?'#132033':ctx.fillStyle
   ctx.fill()
   ctx.stroke()
  }
  ctx.globalAlpha=1;ctx.filter='none'`
  }
 }
`,
      { component: 'path', topic: 'vector' },
    )
  },
)
