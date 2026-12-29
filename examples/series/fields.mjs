import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'
const grids = [
  ['Kisi persegi|Square grid', 'Peta aliran|Flow maps', 'return [i%25-12,Math.floor(i/25)-6]'],
  [
    'Kisi berselang|Staggered grid',
    'Bidang aliran|Flow fields',
    'return [i%25-12+(Math.floor(i/25)%2)*.5,Math.floor(i/25)-6]',
  ],
  [
    'Cincin konsentris|Concentric rings',
    'Arus pusaran|Vortex currents',
    'const r=1+Math.floor(i/47)*.87,a=i/47*6.283;return [1.65*r*Math.cos(a),r*Math.sin(a)]',
  ],
  [
    'Garis pantai|Coastline',
    'Arah angin|Wind direction',
    'const x=i%25-12;return [x,Math.floor(i/25)*.75-4.5+1.34*Math.sin(x*.5)]',
  ],
  [
    'Dua sumber|Twin sources',
    'Percampuran aliran|Flow mixing',
    'const a=i*2.4,r=.32*Math.sqrt(i);return [(i%2?-6:6)+r*Math.sin(a),r*Math.cos(a)]',
  ],
  [
    'Saluran sempit|Constriction',
    'Simulasi kanal|Channel diagrams',
    'const x=i%25-12;return [x,(Math.floor(i/25)-6)*(.24+.76*Math.abs(x)/12)]',
  ],
  [
    'Celah ganda|Double slit',
    'Gelombang permukaan|Surface waves',
    'const x=i%25-12,y=Math.floor(i/25)-6;return [x,y+Math.sign(y)*Math.max(0,2-Math.abs(x))*.58]',
  ],
  [
    'Kisi miring|Oblique grid',
    'Kerapatan arus|Current density',
    'const y=Math.floor(i/25)-6;return [(i%25-12)*.79+y*.48,y]',
  ],
  [
    'Pita spiral|Spiral band',
    'Sirkulasi udara|Air circulation',
    'const r=Math.sqrt(i)*.35,a=i*.153;return [r*1.74*Math.cos(a),r*Math.sin(a)]',
  ],
  [
    'Batas elips|Elliptical boundary',
    'Aliran di sekitar objek|Flow around objects',
    'const x=i%25-12,y=Math.floor(i/25)-6;return [x,y+(y<0?-1:1)*2.5*Math.sqrt(Math.max(0,1-x*x/26))*(1-Math.abs(y)/6)]',
  ],
]
const algorithms = [
  [
    'o87a',
    'Arah medan|Field direction',
    'Sudut|Angle',
    'Setiap segitiga memiliki posisi sendiri dan berbagi satu geometri.|Each triangle has its own position and shares a single geometry.',
    'p*4.7+x*.12+y*.08',
  ],
  [
    'o87k',
    'Pemusatan|Convergence',
    'Sumber|Source',
    'Arah penanda bertemu pada satu sumber yang bergeser.|Arrows converge on a moving source.',
    'Math.atan2(.31-y,21*p-10-x)',
  ],
  [
    'b209a',
    'Pusaran|Vortex',
    'Pusat pusaran|Vortex center',
    'Penanda mengikuti garis singgung di sekitar pusat yang bergerak.|Arrows point along tangents around a moving center.',
    'Math.atan2(y-.1,x-16*p+8)+1.57',
  ],
  [
    'b209k',
    'Aliran geser|Shear flow',
    'Batas arus|Flow boundary',
    'Dua lapisan aliran meluncur dalam arah berlawanan.|Two layers of flow slide in opposite directions.',
    '1.57+1.52*Math.tanh(2*(y+4-8*p))',
  ],
  [
    'b177o',
    'Tarikan dua kutub|Two-pole attraction',
    'Jarak kutub|Pole separation',
    'Penanda mengarah ke kutub terdekat saat kedua pusat menjauh.|Arrows track the nearest pole as the two centers move apart.',
    'Math.atan2(.24-y,(x<0?-1:1)*(2+8*p)-x)',
  ],
  [
    'b178o',
    'Penyebaran radial|Radial repulsion',
    'Pusat tolakan|Repulsion center',
    'Penanda menjauhi pusat yang menyapu layar.|Arrows point away from a center crossing the screen.',
    'Math.atan2(y-.26,x+10-20*p)',
  ],
  [
    'b179a',
    'Penyelarasan arah|Heading alignment',
    'Kekuatan penyelarasan|Alignment strength',
    'Arah yang tersebar mendekati arah kelompok.|Scattered headings approach the group heading.',
    'Math.sin(5*x+2*y)*3*(1-p)+.4',
  ],
]
export const fields = lab(
  algorithms,
  grids,
  (id, [title, control, why, angle], [name, where, samples]) =>
    scrubber(
      id,
      'webgpu',
      'WebGPU · draw(3, 325) · WGSL',
      pair(title, name),
      where,
      control,
      why,
      '<canvas width="840" height="448"></canvas>',
      `
 const canvas=stage.querySelector('canvas')
 const positions=Array.from({length:325},(_,i)=>{${samples}})
 const verts=[[8,0],[-5,3.4],[-5,-3.4]]
 const data=new Float32Array(positions.length*4)
 const ctx=canvas.getContext('2d')
 let active=true,device,buffer,drawGPU
 function software(){
  ctx.setTransform(2,0,0,2,0,0)
  ctx.clearRect(0,0,420,224)
  for(let i=0;i<data.length;i+=4){
   const [x,y,c,s]=data.subarray(i,i+4)
   ctx.save()
   ctx.translate(x,y);ctx.rotate(Math.atan2(s,c))
   ctx.fillStyle='rgb('+Math.round(143+76*c)+' '+Math.round(199-34*s)+' '+Math.round(251-4*c)+')'
   ctx.beginPath()
   verts.forEach(([x,y])=>ctx.lineTo(x,y))
   ctx.fill()
   ctx.restore()
  }
 }
 function render(p){

   positions.forEach(([x,y],i)=>{
     const a=${angle}
     data.set([210+x*15,112+y*15,Math.cos(a),Math.sin(a)],4*i)
   })
   if(drawGPU)drawGPU()
   else software()
 }
 async function setup(){
   const adapter=await navigator.gpu?.requestAdapter({powerPreference:'low-power'})
   if(!adapter||!active)return
   device=await adapter.requestDevice()
   if(!active){device.destroy();return}
   const surface=document.createElement('canvas')
   surface.width=840;surface.height=448
   const gpu=surface.getContext('webgpu')
   const format=navigator.gpu.getPreferredCanvasFormat()
   gpu.configure({device,format,alphaMode:'premultiplied'})
   const module=device.createShaderModule({code:\`
    struct Vertex { @builtin(position) point:vec4f, @location(0) color:vec3f }
    @vertex fn vs(@builtin(vertex_index) index:u32,@location(0) pose:vec4f) -> Vertex {
      let triangle=array<vec2f,3>(vec2f(8,0),vec2f(-5,3.4),vec2f(-5,-3.4));
      let rot=mat2x2f(pose.zw,vec2f(-pose.w,pose.z));
      let q=pose.xy+rot*triangle[index];
      var out:Vertex;
      out.point=vec4f(q/vec2f(210.,-112.)+vec2f(-1,1),0,1);
      out.color=vec3f(143.+76.*pose.z,199.-34.*pose.w,251.-4.*pose.z)/255.;
      return out;
    }
    @fragment fn fs(input:Vertex)->@location(0) vec4f{return vec4f(input.color,1);}
   \`})
   const pipeline=await device.createRenderPipelineAsync({
    layout:'auto',
    vertex:{module,entryPoint:'vs',buffers:[{arrayStride:16,stepMode:'instance',attributes:[{shaderLocation:0,offset:0,format:'float32x4'}]}]},
    fragment:{module,entryPoint:'fs',targets:[{format}]}
   })
   if(!active)return
   buffer=device.createBuffer({size:data.byteLength,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})
   drawGPU=()=>{
    device.queue.writeBuffer(buffer,0,data)
    const encoder=device.createCommandEncoder()
    const pass=encoder.beginRenderPass({colorAttachments:[{view:gpu.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store',clearValue:[0,0,0,0]}]})
    pass.setPipeline(pipeline)
    pass.setVertexBuffer(0,buffer)
    pass.draw(3,positions.length)
    pass.end()
    device.queue.submit([encoder.finish()])
   }
   device.lost.then(()=>{if(active){drawGPU=undefined;surface.replaceWith(canvas);software();label.textContent='Canvas 2D'}})
   drawGPU()
   canvas.replaceWith(surface)
   label.textContent='WebGPU'
 }
 const label=document.createElement('small')
 label.textContent='Canvas 2D'
 label.style.cssText='position:absolute;bottom:8px;right:10px;font-size:14px;line-height:20px;padding:2px 9px;background:var(--paper);border:1px solid var(--line);color:var(--accent-hover);border-radius:99px'
 stage.append(label)
 setup().catch(()=>{drawGPU=undefined;device?.destroy();software()})
 destroy=()=>{active=false;buffer?.destroy();device?.destroy()}
 `,
      { component: 'path', topic: 'motion' },
    ),
)
