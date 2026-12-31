import { stage } from './motion.mjs'

// The download contains only the selected exercise. Sample one point per
// backing-store pixel. Avoid a WebGL context or a render loop for stills.
const raster = (body) => `
  const image=ctx.createImageData(canvas.width,canvas.height)
  function pixel(i,j,r,g,b){
    const at=(j*image.width+i)*4
    image.data[at]=r
    image.data[at+1]=g
    image.data[at+2]=b
    image.data[at+3]=255
  }
  ${body}
  ctx.putImageData(image,0,0)`

const surface = (body, setup = '') =>
  raster(`
  ${setup}
  for(let j=0;j<512;j++)for(let i=0;i<960;i++){
    const x=(i-479.5)/216, y=(j-255.5)/216, d=x*x+y*y
    const z=sqrt(max(0,1-d))
    const lightness=max(0,z*.71-x*.47-y*.52)
    ${body}
  }`)

// Keep geometry, color and light fixed so interpolation is the only
// difference between the three shading lessons.
function illuminated(method) {
  const gradient = [
    `const atA=lightAt(A),atB=lightAt(B),atC=lightAt(C)`,
    '',
    `const ab=B.map((v,k)=>v-A[k]),ac=C.map((v,k)=>v-A[k])
    const normal=ab.map((_,k)=>ab[(k+1)%3]*ac[(k+2)%3]-ab[(k+2)%3]*ac[(k+1)%3])
    const face=lightAt(normal[2]<0?normal.map(v=>-v):normal)`,
  ][method]
  const shade = ['u*atA+v*atB+w*atC', 'lightAt([x,y,u*A[2]+v*B[2]+w*C[2]])', 'face'][method]
  return raster(`
    function lightAt([nx,ny,nz]){
      const len=sqrt(nx*nx+ny*ny+nz*nz)
      const diffuse=max(0,(-.45*nx-.6*ny+.6614*nz)/len)
      const highlight=pow(max(0,(-.247*nx-.329*ny+.911*nz)/len),36)
      return .075+.70*diffuse+.47*highlight
    }
    function facePixels(A,B,C){
      ${gradient}
      const area=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1])
      if(abs(area)<1e-7)return
      const x0=floor(480+216*min(A[0],B[0],C[0])),x1=480+216*max(A[0],B[0],C[0])
      const y0=floor(256+216*min(A[1],B[1],C[1])),y1=256+216*max(A[1],B[1],C[1])
      for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
        const x=(i-480)/216,y=(j-256)/216
        const u=((B[1]-C[1])*(x-C[0])+(C[0]-B[0])*(y-C[1]))/area
        const v=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(y-C[1]))/area
        const w=1-u-v
        if(min(u,v,w)<-1e-6)continue
        const k=${shade}
        pixel(i,j,18+180*k*k,42+170*k,84+181*k)
      }
    }
    function vertex(layer,sector){
      const angle=tau*(sector+.5*(layer%2))/12
      const tilt=layer*Math.PI/8
      return [sin(tilt)*cos(angle),sin(tilt)*sin(angle),cos(tilt)]
    }
    for(let layer=1;layer<=4;layer++)for(let i=0;i<12;i++){
      const offset=layer%2
      const A=vertex(layer,i),B=vertex(layer,i+1)
      const C=vertex(layer-1,i+offset)
      facePixels(A,B,C)
      if(layer>1)facePixels(A,C,vertex(layer-1,i+offset-1))
    }`)
}

function material(n) {
  switch (n) {
    case 0:
      return surface(`
        if(abs(x)>1.76||abs(y)>.83+.08*sin(x*5))continue
        const angle=5*x+1.15*sin(y*1.63)
        const facing=1/sqrt(1+6*cos(angle)**2)
        const folds=(1+sin(angle))*.5
        const fringe=(1-facing)**2*(.8+.2*sin(i*.8+j))
        pixel(i,j,74+53*folds+179*fringe,12+25*folds+121*fringe,62+53*folds+115*fringe)`)
    case 1:
      return surface(`
        const u=d<1?x*(1.45-.93*z):x
        const v=d<1?y*(1.45-.93*z):y
        const stripe=sin(10*(u+.37*v))>0
        const tint=d<1?41:0
        const reflection=d<1?139*pow(1-z,3)+198*pow(max(0,.9*z-.32*x-.29*y),90):0
        pixel(i,j,(stripe?240:17)-tint+reflection,(stripe?139:70)+tint+reflection,(stripe?76:92)+tint+reflection)`)
    case 2:
      return `
        ctx.beginPath()
        ctx.moveTo(125,219);ctx.lineTo(241,28);ctx.lineTo(355,219);ctx.closePath()
        ctx.fillStyle=dim;ctx.fill()
        ctx.strokeStyle=blue;ctx.lineWidth=3;ctx.stroke()
        line(12,184,178,132,6,'white')
        const spectrum=['#ff7788','#ffb55b','#ffea65','#63eda5','#65d8ff','#95a1ff','#d4a3ff']
        spectrum.forEach((color,k)=>{
          const exit=125+k*3
          line(178,132,299+k*1.8,exit,2.7,color)
          line(299+k*1.8,exit,468,149+k*13,6,color)
        })`
    case 3:
      return surface(`
        if(d>1)continue
        const thickness=445+145*y+41*sin(4*x+cos(6*y))+19*cos(7*y-3*x)
        const path=2.66*thickness*sqrt(1-d/1.33**2)
        const glare=164*pow(lightness,25)
        const band=wavelength=>33+93*(1-cos(tau*path/wavelength))+glare
        pixel(i,j,band(650),band(530),band(450))`)
    case 4:
      return surface(
        `
        if(abs(x)>1.87||abs(y)>.93)continue
        const v=(y+.92)*2.65
        const u=(x+2.5)*1.48+(floor(v)%2)*.5
        let depth=0
        while(depth<1 && depth<relief(u-depth*.32,v+depth*.18))depth+=1/24
        const edge=depth<.12?1:max(.25,1-.76*depth)
        const grain=9*sin(i*.34+j*.7)
        pixel(i,j,(238+grain)*edge,(128+grain)*edge,(83+grain)*edge)`,
        `function relief(u,v){
          const border=min(abs(u-round(u)),abs(v-round(v)))
          return max(0,1-10*border)
        }`,
      )
    case 5:
      return surface(
        `
        if(d>1)continue
        const a=x**4,b=y**4,c=z**4
        const shade=(wood(y,z)*a+wood(z,x)*b+wood(x,y)*c)/(a+b+c)
        const k=(.33+.67*lightness)*(.66+.34*shade)
        pixel(i,j,249*k,181*k,114*k)`,
        'const wood=(u,v)=>.5+.5*sin(52*v+3*sin(6*u+v)+cos(20*v))',
      )
    case 6:
      return surface(`
        const cx=abs(x)-1.03
        const depth=1-cx*cx-y*y
        if(depth<=.19)continue
        const nz=sqrt(depth)
        const base=.25+.55*max(0,nz*.75-cx*.45-y*.47)
        const fine=x<0?0:sin(54*cx)*cos(54*y)*.16*nz
        const k=base+fine
        pixel(i,j,65*k,222*k,205*k)`)
    case 7:
      return surface(`
        if(abs(x)>1||abs(y)>.85+.15*z)continue
        const curve=sqrt(1-x*x)
        const u=Math.asin(x)+.42,v=y-.12*curve
        const k=.42+.54*curve-.21*x
        const mark=abs(u)<.5&&abs(v)<.46
        const letter=abs(u)<.29&&abs(v)<.29&&(abs(u)>.16||abs(v)<.06)
        if(mark&&!letter)pixel(i,j,242*k,222*k,149*k)
        else pixel(i,j,18*k,145*k,171*k)`)
  }
}

function renderStyle(n) {
  if (n < 3) return illuminated(n)
  switch (n) {
    case 3:
      return surface(`
        const radius=sqrt(d),tube=(radius-.72)/.32
        if(abs(tube)>1)continue
        const dz=sqrt(1-tube*tube)
        const mix=.5+.5*(dz*.45-tube*(x*.52+y*.72)/radius)
        const outline=dz<.16?.19:1
        pixel(i,j,(41+211*mix)*outline,(86+105*mix)*outline,(218-171*mix)*outline)`)
    case 4:
      return surface(`
        if(d>1)continue
        const h=sin((x+y)*87+6*z)
        const v=sin((x-y)*81+6*z)
        const line=h>lightness*2-.42||(lightness<.44&&v>lightness*2)||z<.15
        if(line)pixel(i,j,60,36,25)
        else pixel(i,j,255,232,188)`)
    case 5:
      return `for(let i=6;i>=0;i--){
        const size=77/(1+i*.34),cx=393-340/(1+i*.34),cy=104+56/(1+i*.34)
        ctx.save()
        ctx.globalAlpha=1-i*.13
        rect(cx-size*.52,cy-size*1.51,size,2*size,blue,6)
        ctx.restore()
      }`
    case 6:
      return surface(`if(d<=1)pixel(i,j,(1+x)*127.5,(1-y)*127.5,(1+z)*127.5)`)
    case 7:
      return surface(`
        if(d>1)continue
        const u=.5+Math.atan2(x,z)/tau, v=.5+Math.asin(y)/Math.PI
        const checker=(floor(u*32)+floor(v*16))%2
        const k=.42+.58*lightness
        pixel(i,j,(checker?253:52)*k,(checker?237:102)*k,(checker?166:158)*k)`)
    case 8:
      return surface(`
        const ball=1-((x+.84)**2+(y-.2)**2)/.55
        const cylinder=abs(x-.63)<.71 && abs(y)<.72 ? sqrt(1-((x-.63)/.71)**2):-1
        const cap=((x-.63)/.71)**2+((y+.72)/.17)**2
        let diffuse
        if(ball>0)diffuse=max(0,.61*sqrt(ball)-.71*(x+.84)-.72*(y-.2))
        else if(cap<=1)diffuse=.99
        else if(cylinder>=0&&y>=-.72)diffuse=.66*cylinder-.65*(x-.63)
        else if(((x-.63)/.71)**2+((y-.72)/.17)**2<=1)diffuse=.66*sqrt(1-((x-.63)/.71)**2)-.65*(x-.63)
        else continue
        const k=min(1,.48+.52*diffuse)
        pixel(i,j,245*k,234*k,222*k)`)
  }
}

const prompts = [
  [
    'Bandingkan kilau tepi lipatan dengan bidang kain yang menghadap ke depan.',
    'Compare the sheen at grazing angles with the front-facing fabric.',
  ],
  ['Ikuti garis miring ketika melewati bola bening.', 'Follow a stripe through the transparent sphere.'],
  [
    'Ikuti cahaya putih hingga keluar dari prisma sebagai spektrum.',
    'Follow the white beam as it leaves the prism as a spectrum.',
  ],
  [
    'Ikuti perubahan pita warna dari film tipis ke bagian yang lebih tebal.',
    'Follow the color bands from thinner film to thicker regions.',
  ],
  [
    'Perhatikan arah tepi di dalam celah antarubin.',
    'Look for the offset edges inside the gaps between tiles.',
  ],
  [
    'Ikuti serat kayu saat arah proyeksi berubah di tepi bola.',
    'Trace the wood grain as the projection turns at the edge of the sphere.',
  ],
  [
    'Bandingkan bahan dasar di kiri dengan tambahan tekstur mikro di kanan.',
    'Compare the base material on the left with the fine detail layer on the right.',
  ],
  [
    'Ikuti garis huruf H yang membelok pada sisi silinder.',
    'Trace the H as it wraps around the cylinder.',
  ],
  [
    'Perhatikan transisi warna di antara titik sudut segitiga.',
    'Notice how color blends between triangle vertices.',
  ],
  [
    'Cari pantulan kecil yang terbentuk saat cahaya dihitung per piksel.',
    'Find the narrow highlight produced by per-pixel lighting.',
  ],
  [
    'Ikuti tepi segitiga. Tiap bidang memiliki satu tingkat terang.',
    'Trace the edges of the triangles. Each face has one light intensity.',
  ],
  [
    'Bandingkan sisi terang yang hangat dengan bayangan dingin pada cincin.',
    'Compare the warm lit side with the cool shadows of the ring.',
  ],
  [
    'Cari area yang mendapat dua arah arsiran saat cahaya berkurang.',
    'Find where two hatch directions overlap as light falls off.',
  ],
  [
    'Bandingkan ketajaman balok depan dengan balok di kejauhan.',
    'Compare the contrast of the front pillar with the distant ones.',
  ],
  [
    'Cocokkan perubahan merah dan hijau dengan arah permukaan.',
    'Match changes in red and green to the direction of the surface.',
  ],
  [
    'Perhatikan perubahan lebar petak saat mendekati tepi bola.',
    'Watch the checks narrow toward the edges of the sphere.',
  ],
  [
    'Perhatikan cara satu bahan matte memperlihatkan bentuk bola dan silinder.',
    'See how one matte finish shows the shapes of a ball and cylinder.',
  ],
]
export function materials(r) {
  const { g, n, t } = r
  const i = g === 4 ? n : 8 + n
  const task = t(...prompts[i])
  return {
    ...stage(r, g === 4 ? material(n) : renderStyle(n), { name: r.name + '. ' + task }),
    task,
    simulation: true,
    caution: t(
      'Ini ilustrasi dua dimensi. Uji bahan pada model dan pencahayaan proyek sebelum memilihnya.',
      'This is a two-dimensional illustration. Test the material on the project model under its actual lighting.',
    ),
  }
}

export function dissolve(r) {
  const { t } = r
  const task = t(
    'Ikuti segitiga yang lepas satu demi satu hingga tinggal garis tepi.',
    'Follow the triangles as they disappear until only the outline remains.',
  )
  return {
    ...stage(
      r,
      `
      function vertex(i,j){
        return [96+i*32+(j%2)*16,30+j*28]
      }
      ctx.lineWidth=2;ctx.strokeStyle=blue
      ctx.beginPath()
      row(8,j=>ctx.lineTo(...vertex(0,j)))
      row(8,j=>ctx.lineTo(...vertex(8,7-j)))
      ctx.closePath();ctx.stroke()
      function triangle(A,B,C,seed){
        const threshold=sin(seed*382.69)*13427
        const left=threshold-floor(threshold)-p
        if(left<=0)return
        ctx.save()
        ctx.globalAlpha=min(1,left*9)
        ctx.beginPath();ctx.moveTo(...A);ctx.lineTo(...B);ctx.lineTo(...C);ctx.closePath()
        ctx.fillStyle=seed%4===0?light:blue;ctx.fill()
        ctx.strokeStyle="${r.colors?.stage || '#0b162b'}";ctx.stroke()
        ctx.restore()
      }
      row(7,j=>row(8,i=>{
        const A=vertex(i,j),B=vertex(i+1,j),C=vertex(i,j+1),D=vertex(i+1,j+1)
        const seed=1+16*j+2*i
        if(j%2){triangle(A,B,D,seed);triangle(A,D,C,seed+1)}
        else{triangle(A,B,C,seed);triangle(B,D,C,seed+1)}
      }))`,
      { name: r.name + '. ' + task },
    ),
    task,
    simulation: true,
  }
}
