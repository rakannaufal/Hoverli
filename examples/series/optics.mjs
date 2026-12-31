import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'

const forms = [
  [
    'Bola|Sphere',
    'Permukaan bola|Spherical surfaces',
    'Sphere(gl,{radius:.83,widthSegments:64,heightSegments:40})',
  ],
  [
    'Cincin|Ring',
    'Permukaan cincin|Ring surfaces',
    'Torus(gl,{radius:.69,tube:.24,radialSegments:28,tubularSegments:64})',
  ],
  [
    'Prisma|Prism',
    'Potongan kristal|Crystal cuts',
    'Cylinder(gl,{radiusTop:.68,radiusBottom:.68,height:1.34,radialSegments:5})',
  ],
  [
    'Mangkuk|Bowl',
    'Dinding bejana|Vessel walls',
    'Cylinder(gl,{radiusTop:.93,radiusBottom:.46,height:1.12,radialSegments:64,openEnded:true})',
  ],
  [
    'Balok|Block',
    'Sampel bahan|Material swatches',
    'Box(gl,{width:1.47,height:1.06,depth:1.13,widthSegments:32,heightSegments:32,depthSegments:32})',
  ],
]
const optics = [
  [
    'o32b',
    'Pencahayaan arah|Directional lighting',
    'Arah|Direction',
    'Cahaya sejajar berputar mengitari objek.|Parallel light rotates around the model.',
    'c=albedo*(.14+.86*max(dot(n,normalize(vec3(cos(t),sin(t),.37))),0.));',
  ],
  [
    'o33b',
    'Cahaya titik|Point light',
    'Jarak lampu|Light distance',
    'Semakin jauh sumbernya, semakin lemah cahayanya.|The light falls off with distance.',
    'vec3 v=vec3(.4,.6,.78+2.*p)-pos;c=albedo*(.1+max(dot(n,normalize(v)),0.)/(.39+dot(v,v)));',
  ],
  [
    'o36b',
    'Cahaya hemisfer|Hemisphere light',
    'Kesetimbangan|Balance',
    'Kontribusi pantulan tanah dan langit berubah menurut arah normal.|Ground and sky contributions depend on the normal direction.',
    'c=mix(vec3(.96,.4,.21),albedo,clamp(n.y*.5+p,0.,1.));',
  ],
  [
    'o37b',
    'Tiga titik cahaya|Three-point lighting',
    'Cahaya pengisi|Fill light',
    'Cahaya pengisi melembutkan bayangan di antara cahaya utama dan tepi.|Fill softens shadows between key and rim lights.',
    'c=albedo*(.08+diffuse+p*max(dot(n,vec3(-.7,-.4,.56)),0.))+edge*.36;',
  ],
  [
    'o38b',
    'Cahaya tepi|Rim light',
    'Lebar tepi|Rim width',
    'Cahaya berwarna menyorot tepi model.|A colored rim traces the edge of the model.',
    'c=albedo*(.14+.38*diffuse)+warm*pow(edge,.22+3.*p);',
  ],
  [
    'o44a',
    'Pantulan mikro|Microfacet reflection',
    'Kekasaran|Roughness',
    'Distribusi mikrofaset mengubah lebar pantulan spekular.|The microfacet distribution changes specular width.',
    'float a=.07+p*.84;float d=max(dot(n,normalize(view+light)),0.);float k=d*d*(a*a-1.)+1.;c=albedo*(.1+diffuse*.6)+warm*min(1.,.19*a*a/(3.14159*k*k));',
  ],
  [
    'o51b',
    'Lapisan bening|Clearcoat',
    'Ketebalan|Thickness',
    'Kilau lapisan luar bertumpuk pada pantulan dasar.|An outer gloss overlays the base reflection.',
    'c=albedo*(.13+diffuse*.45)+vec3(.8)*p*(pow(spec,34.)+edge*edge);',
  ],
  [
    'o53a',
    'Hamburan bawah permukaan|Subsurface scattering',
    'Transmisi|Transmission',
    'Pendekatan cahaya baur membuat sisi belakang terlihat tembus cahaya.|Wrapped diffuse lighting approximates translucent backlighting.',
    'float back=max(0.,dot(n,-light));c=albedo*(.12+diffuse*.62)+p*warm*(.14+back+.34*edge);',
  ],
  [
    'o55a',
    'Pemetaan material|Matcap shading',
    'Sudut sampel|Sampling angle',
    'Normal ruang pandang memilih titik pada bahan sintetis.|View-space normals select points on a synthetic material.',
    'vec2 q=n.xy;c=mix(albedo*.23,warm,.5+.42*sin(t+q.y*6.+q.x*4.))+.4*spec;',
  ],
  [
    'o64a',
    'Sinar X|X-ray shading',
    'Kepadatan|Density',
    'Tepi lebih terang pada sudut pandang yang landai.|Shallow viewing angles emphasize outer edges.',
    'c=albedo*(.16+pow(edge,.31+2.*p))+.3*step(.77,sin(pos.y*64.+t));',
  ],
  [
    'o93b',
    'Koordinat tekstur|UV scrolling',
    'Pergeseran|Offset',
    'Garis bergerak mengikuti sambungan koordinat tekstur.|Bands travel across the texture seam.',
    'c=mix(albedo*.25,warm,smoothstep(-.18,.18,sin((coord.x+coord.y)*31.416+t)));',
  ],
  [
    'e73j',
    'Ubin permukaan|Surface tiles',
    'Jumlah ubin|Tile count',
    'Kerapatan petak berubah di sepanjang dua sumbu permukaan.|Tile density changes along two surface axes.',
    'vec2 tile=floor(coord*(3.+floor(p*14.)));c=mix(albedo,warm,mod(tile.x+tile.y,2.))*(.27+diffuse*.67);',
  ],
  [
    'b51b',
    'Pelarutan permukaan|Surface dissolve',
    'Ambang|Threshold',
    'Bintik terpisah membuka permukaan di bawahnya.|Isolated flecks reveal the underlying surface.',
    'float m=fract(sin(dot(floor(coord*48.),vec2(41.,37.)))*581.13);c=mix(albedo,warm,step(m,p))*(.2+.75*diffuse);',
  ],
  [
    'b45a',
    'Sapuan petak|Checkerboard wipe',
    'Kemajuan|Progress',
    'Petak berselang membesar dari pusat masing-masing.|Alternating squares expand from their centers.',
    'vec2 grid=coord*12.;vec2 d=abs(fract(grid)-.5);float offset=mod(floor(grid.x)+floor(grid.y),2.);c=mix(albedo,warm,step(max(d.x,d.y)+offset*.28,p*.78))*(.34+.6*diffuse);',
  ],
  [
    'b38a',
    'Sapuan jam|Clock wipe',
    'Sudut|Angle',
    'Warna baru menyapu permukaan mengikuti arah jarum jam.|A new color sweeps clockwise across the object.',
    'float a=atan(pos.x,pos.y)/6.283+.5;c=mix(albedo,warm,step(a,p))*(.31+.65*diffuse);',
  ],
  [
    'b57b',
    'Riak konsentris|Concentric ripples',
    'Jari-jari|Radius',
    'Gelombang melintasi objek dari pusat proyeksi.|A wave moves outward from the projection center.',
    'float wave=length(pos.xy)-p;c=mix(albedo*.48,warm,exp(-6.*abs(wave))*(.5+.5*cos(wave*39.)))+.19*diffuse;',
  ],
  [
    'o74b',
    'Pemetaan nada|Tone mapping',
    'Eksposur|Exposure',
    'Kurva eksponensial memadatkan sorotan terang.|An exponential curve compresses the brightest highlights.',
    'vec3 hdr=albedo*(.12+diffuse*1.3)+warm*pow(spec,6.)*2.;c=1.-exp(-hdr*(.34+3.5*p));',
  ],
]
export const opticsLab = lab(
  optics,
  forms,
  (id, [effect, control, why, formula], [form, where, geometry]) =>
    scrubber(
      id,
      'ogl',
      'OGL · Mesh · Program',
      pair(effect, form),
      where,
      control,
      why,
      '<canvas></canvas>',
      (t) => `
 const canvas=stage.querySelector('canvas')
 const info=document.createElement('p')
 info.textContent='${t('WebGL tidak tersedia.', 'WebGL is unavailable.')}'
 info.hidden=true
 stage.append(info)
 function fallback(){
   info.hidden=false
   canvas.hidden=true
   slider.parentElement.hidden=true
 }
 let scene
 function initialize(){
  if(!canvas.getContext('webgl2',{alpha:true,antialias:true})){fallback();return}
  const renderer=new Studio.Renderer({canvas,width:750,height:400,alpha:true,antialias:true})
  // OGL sets pixel-sized inline dimensions. Only size the drawing buffer.
  canvas.style.removeProperty('width')
  canvas.style.removeProperty('height')
  const gl=renderer.gl
  const camera=new Studio.Camera(gl,{fov:43,aspect:1.875})
  camera.position.z=3
  const geometry=new Studio.${geometry}
  const program=new Studio.Program(gl,{
    cullFace:null,uniforms:{p:{value:0}},
    vertex:\`attribute vec3 position,normal;
    attribute vec2 uv;
    uniform mat4 modelViewMatrix,projectionMatrix;
    uniform mat3 normalMatrix;
    varying vec3 normalV,pos;
    varying vec2 coord;
    void main(){
      vec4 v=modelViewMatrix*vec4(position,1.);
      pos=v.xyz+vec3(0.,0.,3.);
      normalV=normalMatrix*normal;
      coord=uv;
      gl_Position=projectionMatrix*v;
    }\`,
    fragment:\`precision highp float;
    varying vec3 normalV,pos;
    varying vec2 coord;
    uniform float p;
    void main(){
      float t=5.7*p;
      vec3 n=normalize(normalV)*(gl_FrontFacing?1.:-1.);
      vec3 albedo=vec3(.44,.74,1.),warm=${['o93b','e73j','b51b','b45a','b38a','b57b'].includes(id) ? 'vec3(.055,.385,.665)' : 'vec3(.99,.58,.22)'};
      vec3 view=normalize(vec3(0.,0.,3.)-pos);
      vec3 light=normalize(vec3(.54,.58,.73));
      float diffuse=max(0.,dot(n,light));
      float spec=max(0.,dot(view,reflect(-light,n)));
      float edge=1.-max(0.,dot(n,view));
      vec3 c;
      ${formula}
      gl_FragColor=vec4(c,1.);
    }\`
  })
  const mesh=new Studio.Mesh(gl,{geometry,program})
  mesh.rotation.set(${id === 'o44e' ? '-.26,.24' : '.46,-.41'},.19)
  scene=p=>{program.uniforms.p.value=p;renderer.render({scene:mesh,camera})}
  destroy=()=>{geometry.remove();program.remove()}
 }
 function render(p){scene?.(p)}
 canvas.addEventListener('webglcontextlost',()=>{scene=undefined;fallback()})
 initialize()
 `,
    ),
)
