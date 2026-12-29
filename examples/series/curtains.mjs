import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'

const prints = [
  ['Gelombang laut|Ocean waves', 'Poster pesisir|Coastal posters', 'sin(q.y*24.+sin(q.x*6.)*2.+q.x)'],
  ['Ubin lengkung|Truchet tiles', 'Motif lantai|Floor patterns', 'cos(16.*length(fract(q*3.)-.5))'],
  [
    'Garis kontur|Contour lines',
    'Peta relief|Relief maps',
    'sin(28.*length(q+vec2(.13*sin(q.y*5.),.15*cos(q.x*4.))))',
  ],
  ['Kipas radial|Radial fan', 'Grafis pertunjukan|Event visuals', 'cos(12.*atan(q.y,q.x)+5.*length(q))'],
  ['Pita silang|Crosshatch', 'Cetak tekstil|Textile prints', 'sin(q.x*20.)*sin(q.y*17.)'],
  ['Cakram|Discs', 'Sampul album|Album covers', 'cos(7.*length(q))+.8*sin(5.*q.y)'],
]
const effects = [
  [
    'e53b',
    'Bias gelombang|Wave displacement',
    'Simpangan|Offset',
    'Gelombang membelokkan koordinat gambar.|A wave bends the image coordinates.',
    'q.x+=.22*sin(q.y*8.+p*7.);',
  ],
  [
    'e41j',
    'Piksel persegi|Square pixels',
    'Ukuran sel|Cell size',
    'Sel gambar membesar tanpa mengubah ukuran bidang.|Cells grow without resizing the image plane.',
    'float size=.002+p*p*.21;q=floor(q/size)*size;',
  ],
  [
    'b42a',
    'Tirai mendatar|Horizontal blinds',
    'Bukaan|Opening',
    'Bilah mendatar membuka cetakan secara serempak.|Horizontal slats uncover the print together.',
    'mask=step(fract(q.y*6.),p);',
  ],
  [
    'b48a',
    'Sapuan zigzag|Zigzag wipe',
    'Jarak|Distance',
    'Tepi bergerigi bergerak melintasi cetakan.|A sawtooth edge travels across the print.',
    'mask=step(q.x+.35*abs(fract(q.y*6.)-.5),4.3*p-2.);',
  ],
  [
    'b44a',
    'Gradasi|Gradient wipe',
    'Posisi|Position',
    'Tepi lembut mempertemukan gambar dengan latar.|A feathered edge blends the print into the background.',
    'mask=1.-smoothstep(-.26,.26,q.x+2.2-4.4*p);',
  ],
  [
    'b56b',
    'Garis lentikular|Lenticular strips',
    'Sudut pandang|Viewing angle',
    'Dua sudut gambar bergantian pada celah vertikal.|Vertical slits interleave two views of the print.',
    'q.x+=step(.5,fract(q.x*7.+p))*p*.8;',
  ],
  [
    'b28a',
    'Lipatan akordeon|Accordion fold',
    'Lipatan|Fold',
    'Setiap bidang kedua membalik gambar pada garis lipat.|Every other strip mirrors the print around a fold.',
    'float f=1.+4.*p;q.x=(abs(fract(q.x*f)*2.-1.)+floor(q.x*f))/f;light=.6+.4*step(.5,fract(v.x*3.*f));',
  ],
  [
    'e54c',
    'Pantulan air|Water reflection',
    'Ketinggian|Water level',
    'Bidang di bawah garis air memantulkan bagian atas.|The lower region mirrors the image above the waterline.',
    'float level=p*1.7-.85;if(q.y<level){q.y=2.*level-q.y;q.x+=.035*sin(q.y*56.);light=.65;}',
  ],
  [
    'b39a',
    'Bukaan iris|Iris in',
    'Jari-jari|Radius',
    'Bukaan mengembang dari pusat gambar.|The aperture expands from the center.',
    'mask=1.-smoothstep(2.2*p,2.2*p+.016,length(q));',
  ],
  [
    'b59a',
    'Tepi lembut|Feathered crop',
    'Lebar tepi|Feather radius',
    'Jarak ke tepi menentukan opasitas bingkai.|Distance to the frame edge controls opacity.',
    'mask=smoothstep(0.,.04+p*.99,1.-max(abs(q.x*.58),abs(q.y)));',
  ],
]
export const curtains = lab(
  effects,
  prints,
  (id, [name, control, why, formula], [print, where, pattern]) =>
    scrubber(
      id,
      'curtains',
      'Curtains.js · Plane · fragmentShader',
      pair(name, print),
      where,
      control,
      why,
      '<div class="plane"></div>',
      (t) => `
 const host=stage.querySelector('.plane')
 const surface=new Studio.Curtains({container:host,autoRender:false,pixelRatio:1,production:true,watchScroll:false})
 let plane
 function unavailable(){
   host.hidden=slider.parentElement.hidden=true
   stage.textContent='${t('WebGL tidak tersedia.', 'WebGL is unavailable.')}'
   plane=null
 }
 surface.onError(unavailable)
 if(surface.gl){
 plane=new Studio.Plane(surface,host,{
  watchScroll:false,autoloadSources:false,
  uniforms:{phase:{name:'p',type:'1f',value:0}},
  vertexShader:\`precision mediump float;
   attribute vec3 aVertexPosition;
   attribute vec2 aTextureCoord;
   uniform mat4 uMVMatrix;
   uniform mat4 uPMatrix;
   varying vec2 v;
   void main(){v=(aTextureCoord-.5)*vec2(3.8,2.);gl_Position=uPMatrix*uMVMatrix*vec4(aVertexPosition,1.);}\`,
  fragmentShader:\`precision highp float;
   varying vec2 v;
   uniform float p;
   void main(){
    vec2 q=v;
    float light=1.,mask=1.;
    ${formula}
    float field=${pattern};
    vec3 pigment=mix(vec3(.035,.373,.573),vec3(.44,.74,1.),smoothstep(-.14,.04,field));
    pigment=mix(pigment,vec3(.89,.945,.98),smoothstep(.76,.81,field));
    gl_FragColor=vec4(mix(vec3(.949,.973,.988),pigment*light,mask),1.);
   }\`
 })
 plane.onError(unavailable)
 surface.onAfterResize(()=>schedule())
 }
 function render(p){
  if(!plane)return
  plane.uniforms.phase.value=p
  surface.render()
 }
 destroy=()=>surface.dispose()
`,
      { css: '.plane{position:absolute;inset:0}.plane canvas{width:100%;height:100%}' },
    ),
)
