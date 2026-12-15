import { lab, pair } from './lab.mjs'
import { scrubber } from './scrubber.mjs'

// Point distributions use a deterministic index instead of a noise image or external model.
const shapes = [
  ['Spiral Archimedes|Archimedean spiral', 'Distribusi radial|Radial distributions', 'r=u*.83;a=36.*u'],
  ['Kurva mawar|Rose curve', 'Simetri bunga|Floral symmetry', 'r=.83*cos(5.*a)'],
  [
    'Hipotrokoid|Hypotrochoid',
    'Roda gigi|Gear motion',
    'x=.51*cos(3.*a)+.36*cos(7.*a);y=.51*sin(3.*a)-.36*sin(7.*a)',
  ],
  [
    'Epitrokoid|Epitrochoid',
    'Geometri putar|Rotational geometry',
    'x=.69*cos(2.*a)-.16*cos(11.*a);y=.69*sin(2.*a)-.16*sin(11.*a)',
  ],
  ['Kardioid|Cardioid', 'Pola mikrofon|Microphone patterns', 'r=.47*(1.-sin(a));y=.24'],
  [
    'Lemniskat|Lemniscate',
    'Lintasan bersilang|Crossing paths',
    'x=1.34*cos(a)/(1.+sin(a)*sin(a));y=x*sin(a)',
  ],
  [
    'Kurva Lissajous|Lissajous curve',
    'Pembanding frekuensi|Frequency comparisons',
    'x=1.15*cos(3.*a);y=.74*sin(4.*a)',
  ],
  [
    'Kisi heksagonal|Hexagonal lattice',
    'Kisi spasial|Spatial grids',
    'x=(mod(i,32.)+.5*mod(floor(i/32.),2.)-16.)*.087;y=(floor(i/32.)-11.5)*.068',
  ],
  ['Filotaksis|Phyllotaxis', 'Pertumbuhan tumbuhan|Plant growth', 'r=.86*sqrt(u);a=i*2.39996'],
  [
    'Heliks|Helix',
    'Ilustrasi biomolekul|Biomolecular illustrations',
    'x=2.62*u-1.31;y=.68*sin(a*5.);z=.47*cos(a*5.)',
  ],
]
const operations = [
  [
    'o88k',
    'Kedalaman titik|Point depth',
    'Perspektif|Perspective',
    'Ukuran titik dan skala gambar mengikuti kedalaman.|Depth controls point size and projection scale.',
    'z+=.65*sin(a*4.);v*=1.-z*p*.46;size=3.+z*1.85;',
  ],
  [
    'b107l',
    'Distorsi radial|Radial distortion',
    'Distorsi|Distortion',
    'Titik di sekitar pusat bergerak lebih jauh daripada titik luar.|Points near the center travel farther than outer points.',
    'v*=1.+p*exp(-dot(v,v)*2.);',
  ],
  [
    'b172l',
    'Gelombang transversal|Transverse wave',
    'Fase|Phase',
    'Posisi vertikal berubah mengikuti gelombang mendatar.|A horizontal wave changes vertical position.',
    'v.y+=.17*sin(v.x*10.+5.*p);',
  ],
  [
    'b106l',
    'Pusaran|Swirl',
    'Sudut|Angle',
    'Sudut putaran mengikuti jarak terhadap pusat.|Rotation depends on distance from the center.',
    'float w=p*length(v)*3.1;v=mat2(cos(w),sin(w),-sin(w),cos(w))*v;',
  ],
  [
    'b185k',
    'Transformasi titik|Point interpolation',
    'Interpolasi|Interpolation',
    'Susunan awal menyatu menjadi garis bergelombang.|The source distribution converges on a waveform.',
    'v=mix(v,vec2(2.95*u-1.48,.41*cos(6.*a)),p);',
  ],
  [
    'b184k',
    'Jejak memudar|Fading trail',
    'Posisi|Position',
    'Jejak memudar mengikuti urutan indeks titik.|A fading trail follows the point index.',
    'float fade=fract(u-.92*p);size=1.+fade*6.;shade=fade*fade;',
  ],
  [
    'b183o',
    'Pecahan radial|Radial burst',
    'Sebaran|Dispersion',
    'Titik bergerak menjauh dengan kecepatan berbeda sesuai nomor sampel.|Samples scatter at speeds determined by their indices.',
    'v+=p*.36*vec2(cos(i*3.7),sin(i*1.41));',
  ],
]
export const pointFields = lab(
  operations,
  shapes,
  (id, [technique, control, why, formula], [name, where, field]) =>
    scrubber(
      id,
      'webgl',
      'WebGL 2 · gl.POINTS',
      pair(technique, name),
      where,
      control,
      why,
      '<canvas width="750" height="400"></canvas>',
      (t) => `
 const canvas=stage.querySelector('canvas')
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false})
 const notice=document.createElement('p')
 notice.textContent='${t('WebGL 2 tidak tersedia.', 'WebGL 2 is unavailable.')}'
 notice.hidden=true
 stage.append(notice)
 function fallback(){
  canvas.hidden=slider.parentElement.hidden=true
  notice.hidden=false
 }
 let program
 function initialize(){
  if(!gl){fallback();return}
  program=gl.createProgram()
  function attach(type,source){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,source)
   gl.compileShader(shader)
   gl.attachShader(program,shader)
   gl.deleteShader(shader)
  }
  attach(gl.VERTEX_SHADER,\`#version 300 es
   uniform float p;
   out float tone;

   void main(){
    float i=float(gl_VertexID),u=i/767.,a=6.283185*u;
    float r=0.,x=0.,y=0.,z=0.,size=4.,shade=.5+.5*cos(13.*u);
    ${field};
    vec2 v=vec2(x,y)+r*vec2(cos(a),sin(a));
    ${formula}
    tone=shade;
    gl_Position=vec4(v*vec2(.48,.89),0.,1.);
    gl_PointSize=size;
   }\`)
  attach(gl.FRAGMENT_SHADER,\`#version 300 es
  precision mediump float;
  in float tone;
  out vec4 pixel;
  void main(){
    if(length(gl_PointCoord-.5)>.5)discard;
    pixel=vec4(mix(vec3(.19,.68,.97),vec3(1.,.81,.38),tone),1.);
  }\`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);fallback();return}
  gl.useProgram(program)
  gl.clearColor(.074,.137,.196,1)
  const control=gl.getUniformLocation(program,'p')
  paint=p=>{gl.uniform1f(control,p);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,768)}
  destroy=()=>gl.deleteProgram(program)
  canvas.hidden=slider.parentElement.hidden=false
  notice.hidden=true
 }
 let paint
 function render(p){paint?.(p)}
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();paint=undefined;fallback()})
 canvas.addEventListener('webglcontextrestored',()=>{initialize();schedule()})
 initialize()
 `,
      { component: 'path', topic: 'motion' },
    ),
)
