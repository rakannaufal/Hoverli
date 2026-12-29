import { specimen, palette, pick } from './studio.mjs'

// Draw the artwork in the shader so the ZIP and sandbox never need an external texture.
const landscape = `
float ridge(vec2 p,float h,float f){
 float y= h+.064*sin(p.x*f)+.045*cos(p.x*f*2.1)+.018*cos(p.x*53.);
 return smoothstep(y-.003,y+.003,p.y);
}
vec3 sampleScene(vec2 uv){
 vec3 sky=mix(vec3(1.,.72,.45),vec3(.09,.39,.63),uv.y);
 sky=mix(sky,vec3(1.,.96,.73),1.-smoothstep(.113,.118,length((uv-vec2(.67,.69))*vec2(1.875,1.))));
 sky=mix(vec3(.67,.44,.5),sky,ridge(uv,.462,12.));
 sky=mix(vec3(.26,.35,.55),sky,ridge(uv,.346,17.));
 sky=mix(vec3(.07,.21,.31),sky,ridge(uv,.247,8.));
 if(uv.y<.235){
  float d=abs(uv.x-.67+.04*sin(uv.y*240.)+.018*cos(uv.y*653.));
  sky=mix(vec3(.075,.32,.49),vec3(.98,.67,.41),1.-smoothstep(.025,.131,d));
  sky+=.07*cos(uv.y*400.);
 }
 return sky;
}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
`
const surface = `
vec3 base=vec3(.14,.55,.95);
vec3 sun=vec3(.66,.90,1.);
vec3 dusk=vec3(.98,.48,.29);
vec3 ink=vec3(.89,.95,.99);
float diffuse(vec3 n,vec3 l){return max(0.,dot(n,normalize(l)));}
float shine(vec3 n,vec3 l,float gloss){
 return pow(max(dot(reflect(-normalize(l),n),vec3(0.,0.,1.)),0.),gloss);
}
`
const render = `
const canvas=document.querySelector("canvas")
const slider=document.querySelector("input")
const meter=document.querySelector("output")
const note=document.querySelector("p")
const gl=canvas.getContext("webgl2",{alpha:true,antialias:false,powerPreference:"low-power"})
let dispose
function fallback(){
 dispose?.()
 canvas.hidden=true
 note.hidden=false
 slider.parentElement.hidden=true
}
function start(){
 if(!gl){fallback();return}
 const program=gl.createProgram()
 function compile(kind,source){
   const shader=gl.createShader(kind)
   gl.shaderSource(shader,source)
   gl.compileShader(shader)
   gl.attachShader(program,shader)
   gl.deleteShader(shader)
 }
 compile(gl.VERTEX_SHADER,vertex)
 compile(gl.FRAGMENT_SHADER,fragment)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
  gl.deleteProgram(program)
  fallback()
  return
 }
 canvas.hidden=false
 slider.parentElement.hidden=false
 note.hidden=true
 gl.useProgram(program)
 const strength=gl.getUniformLocation(program,"amount")
 let frame=0
 function draw(){
   frame=0
   meter.value=slider.value+"%"
   gl.uniform1f(strength,slider.valueAsNumber/100)
   gl.drawArrays(gl.TRIANGLES,0,3)
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
 slider.addEventListener('input',schedule)
 dispose=()=>{
  cancelAnimationFrame(frame)
  slider.removeEventListener('input',schedule)
  gl.deleteProgram(program)
  dispose=undefined
 }
 draw()
}
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fallback()})
canvas.addEventListener('webglcontextrestored',start)
addEventListener("pagehide",()=>dispose?.())
addEventListener("pageshow",event=>{if(event.persisted)start()})
start()`
const vertex = `#version 300 es
out vec2 uv;
void main(){
 uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`
export function shader(
  id,
  title,
  where,
  control,
  result,
  code,
  mode = 'scene',
  initial = 62,
  functions = '',
) {
  const scene = mode === 'scene'
  const sphere = mode === 'sphere'
  // Transparent pixels must also have zero RGB on a premultiplied WebGL canvas.
  const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform float amount;
out vec4 pixel;
${scene ? landscape : surface}${functions}
void main(){
 vec2 p=(uv-.5)*vec2(3.75,2.);
 vec3 color=${scene ? 'sampleScene(uv)' : 'ink'};
 ${
   sphere
     ? `float radius=.78;
 if(dot(p,p)>radius*radius){pixel=vec4(0.);return;}
 {
  vec3 n=vec3(p,sqrt(max(0.,radius*radius-dot(p,p))))/radius;
  vec3 light=normalize(vec3(-.55,.78,.65));
  vec3 shaded=base*(.16+.84*diffuse(n,light));
  ${code}
 }`
     : code
 }
 pixel=vec4(color,1.);
}`
  return specimen({
    id: functions ? id : id + 'a',
    topic: 'effects',
    component: 'image',
    trigger: 'drag',
    goal: 'compare',
    title,
    where,
    task: 'Geser pengatur untuk membandingkan hasil pada dua batasnya.|Drag the control to compare both extremes.',
    reason: result,
    result:
      'Perubahan terlihat langsung saat mengatur ' +
      control.split('|')[0].toLowerCase() +
      '.|The rendering updates as you adjust ' +
      control.split('|')[1].toLowerCase() +
      '.',
    advice: [
      'Jangan jadikan efek ini satu-satunya petunjuk untuk membaca informasi penting.|Avoid using this effect as the only cue for essential information.',
      'Sertakan keterangan dan gambar diam untuk perangkat tanpa WebGL 2.|Supply a caption and still image on devices without WebGL 2.',
    ],
    make(t) {
      return {
        engine: 'glsl',
        technique: 'WebGL 2 · GLSL ES 3.00',
        html: `<main><div class="stage"><canvas width="720" height="384" role="img" aria-label="${pick(t, result)}"></canvas><p hidden>${t('WebGL 2 tidak tersedia.', 'WebGL 2 is unavailable.')} ${pick(t, result)}</p></div><label for="strength">${pick(t, control)}<output for="strength"></output><input type="range" id="strength" min="0" max="100" value="${initial}"></label></main>`,
        css:
          palette +
          '.stage{padding:0;color:var(--ink)}.stage p{padding:1.25rem}canvas{display:block;width:100%;height:auto}',
        js: 'const vertex=`' + vertex + '`\nconst fragment=`' + fragment + '`\n' + render,
      }
    },
  })
}
const strength = 'Intensitas|Strength'
const sphere = (...args) => shader(...args, 'sphere')
const field = (...args) => shader(...args, 'field')
export const shaders = [
  shader(
    'e32',
    'Cetak foto lama|Vintage print',
    'Simulasi cetak fotografi|Photographic print preview',
    strength,
    'Nada cokelat menyatukan warna terang dan gelap.|Sepia unifies highlights and shadows.',
    'color=mix(color,vec3(dot(color,vec3(.393,.769,.189)),dot(color,vec3(.349,.686,.168)),dot(color,vec3(.272,.534,.131))),amount);',
  ),
  shader(
    'e33',
    'Negatif film|Film negative',
    'Pemeriksaan film|Film inspection',
    'Batas negatif|Negative boundary',
    'Sapuan membalik nilai setiap kanal warna.|A wipe inverts each color channel.',
    'if(uv.x<amount)color=1.-color;',
  ),
  shader(
    'e34',
    'Palet langit|Sky palette',
    'Eksplorasi skema warna|Palette exploration',
    'Rotasi rona|Hue rotation',
    'Rona berputar mengelilingi sumbu abu-abu.|Hue rotates around the gray axis.',
    'vec3 axis=normalize(vec3(1.));float a=amount*6.283185;color=color*cos(a)+cross(axis,color)*sin(a)+axis*dot(axis,color)*(1.-cos(a));',
  ),
  shader(
    'e35',
    'Sorot warna hangat|Warm accents',
    'Pemilahan warna foto|Photo grading',
    'Rentang warna|Color range',
    'Hanya warna hangat yang dipertahankan di atas lanskap monokrom.|Only warm colors remain over a monochrome scene.',
    'float warm=smoothstep(amount-.6,amount-.45,color.r-color.b);color=mix(vec3(luma(color)),color,warm);',
  ),
  shader(
    'e36',
    'Tepi lensa|Lens edges',
    'Fokus pada subjek foto|Subject emphasis',
    'Radius cahaya|Light radius',
    'Tepi menjadi lebih gelap daripada bagian tengah.|Edges darken relative to the center.',
    'color*=1.-.86*smoothstep(.12+amount*.9,.9+amount*1.3,length(p));',
  ),
  shader(
    'e37',
    'Butiran film|Analog grain',
    'Tekstur cetak|Print texture',
    'Kerapatan butir|Grain density',
    'Gangguan kecil pada luminans memberi tekstur pada langit rata.|Fine luminance noise textures a flat sky.',
    'float grain=fract(52.982*fract(dot(floor(gl_FragCoord.xy/2.),vec2(.06711,.00583))));color+=(grain-.5)*amount*.29;',
  ),
  shader(
    'e39',
    'Pola cetak dua warna|Two-ink print',
    'Ilustrasi cetak terbatas|Limited color printing',
    'Ukuran sel|Cell size',
    'Titik berpola meniru gradasi dengan dua warna tinta.|Patterned dots simulate shading with two inks.',
    'vec2 cell=fract(gl_FragCoord.xy/(3.+amount*15.))-.5;float lum=luma(color);color=mix(vec3(.03,.15,.22),vec3(.66,.96,.85),step(dot(cell,cell),.34*lum));',
  ),
  shader(
    'e40',
    'Bidang warna|Flat color planes',
    'Ilustrasi poster|Poster illustration',
    'Tingkat warna|Color levels',
    'Gradasi terpisah menjadi sejumlah bidang warna.|Gradients break into discrete bands.',
    'float levels=2.+floor(amount*12.);color=floor(color*levels+.5)/levels;',
  ),
  shader(
    'e41',
    'Mosaik piksel|Pixel mosaic',
    'Sensor detail foto|Photo detail masking',
    'Ukuran piksel|Pixel size',
    'Satu sampel mewakili satu blok piksel.|One sample represents a block of pixels.',
    'vec2 grid=vec2(720.,384.)/(1.+floor(amount*46.));color=sampleScene((floor(uv*grid)+.5)/grid);',
  ),
  shader(
    'e43',
    'Miniatur lembah|Valley miniature',
    'Simulasi lensa|Lens simulation',
    'Posisi fokus|Focus position',
    'Pita fokus bergerak melintasi area yang tampak miniatur.|The focus band moves across the miniature scene.',
    'float blur=smoothstep(.06,.42,abs(uv.y-amount));vec3 sum=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.4;sum+=sampleScene(uv+vec2(.017*cos(a),.034*sin(a))*blur*sqrt(float(i)/12.));}color=sum/12.;',
  ),
  shader(
    'e44',
    'Pergeseran kanal|Channel offset',
    'Simulasi optik|Optical simulation',
    'Jarak kanal|Channel distance',
    'Tepi merah dan biru berpisah menjauhi pusat lensa.|Red and blue edges split away from the lens center.',
    'vec2 shift=(uv-.5)*amount*.12;color.r=sampleScene(uv+shift).r;color.b=sampleScene(uv-shift).b;',
  ),
  shader(
    'e47',
    'Paparan terbalik|Exposure reversal',
    'Eksperimen kamar gelap|Darkroom experiment',
    'Ambang paparan|Exposure threshold',
    'Nilai di atas ambang berubah menjadi negatif.|Values above the threshold invert.',
    'color=mix(color,1.-color,step(vec3(amount),color));',
  ),
  shader(
    'e48',
    'Siluet bukit|Hill silhouette',
    'Persiapan stensil|Stencil preparation',
    'Ambang terang|Brightness threshold',
    'Luminans memisahkan bentuk menjadi dua bidang padat.|Luminance splits shapes into two solid fields.',
    'color=mix(vec3(.05,.09,.14),vec3(1.,.88,.6),step(amount,luma(color)));',
  ),
  shader(
    'e50',
    'Relief cetak|Print relief',
    'Pratinjau cetak timbul|Embossed print preview',
    'Arah cahaya|Light angle',
    'Selisih sampel di kedua sisi tepi menimbulkan kesan relief.|Differences across each edge suggest raised ink.',
    'float a=amount*6.283;vec2 offset=vec2(.003*cos(a),.006*sin(a));float height=luma(sampleScene(uv+offset))-luma(sampleScene(uv-offset));color=vec3(.52,.69,.78)*(1.+2.8*height);',
  ),
  shader(
    'e51',
    'Ketajaman detail|Fine detail',
    'Koreksi tepi foto|Photo edge correction',
    'Ketajaman|Sharpness',
    'Kontras lokal bertambah di sepanjang tepi gambar.|Local contrast increases around boundaries.',
    'vec2 d=vec2(.006,0.);vec3 around=(sampleScene(uv+d)+sampleScene(uv-d)+sampleScene(uv+d.yx)+sampleScene(uv-d.yx))*.25;color+=amount*2.2*(color-around);',
  ),
  shader(
    'e52',
    'Lapisan biru|Blue overlay',
    'Sampul editorial|Editorial cover',
    'Opasitas|Opacity',
    'Lapisan biru menyatukan palet dan menurunkan kecerahan latar.|A blue layer unifies the palette and darkens the background.',
    'color=mix(color,vec3(.025,.135,.34),amount*.91);',
  ),
  shader(
    'e58',
    'Titik fokus sampul|Cover focal point',
    'Pemotongan sampul|Cover cropping',
    'Letak fokus|Focal point',
    'Bidang potong mengikuti posisi fokus tanpa meregangkan gambar.|The crop follows the focal point without stretching the image.',
    'color=sampleScene(uv*.48+vec2(amount*.52,.27));',
  ),
  shader(
    'e69',
    'Transparansi bertahap|Graduated transparency',
    'Penggabungan lanskap|Landscape compositing',
    'Lebar transisi|Transition width',
    'Masker halus memadukan dua gambar di sekitar batas.|A soft mask blends two images across a boundary.',
    'float w=.01+amount*.45;float edge=uv.x+.14*sin(uv.y*5.);color=mix(color,sampleScene(vec2(1.-uv.x,uv.y)).bgr,smoothstep(.5-w,.5+w,edge));',
  ),
  shader(
    'e73',
    'Pola berulang|Repeating motif',
    'Tekstur permukaan|Surface texture',
    'Pengulangan|Repetitions',
    'Koordinat lokal mengulang lanskap tanpa menambah gambar.|Local coordinates repeat the scene without extra images.',
    'vec2 tile=uv*(1.+floor(5.*amount));color=sampleScene(abs(fract(tile*.5)*2.-1.));',
  ),
  shader(
    'o93',
    'Aliran air|Flowing water',
    'Tekstur permukaan air|Water surface texture',
    'Fase riak|Ripple phase',
    'Koordinat permukaan air bergeser mengikuti gelombang.|Water coordinates follow a travelling wave.',
    'if(uv.y<.23)color=sampleScene(uv+vec2(.09*sin(82.*uv.y-amount*12.),.016*cos(29.*uv.x+amount*9.)));',
  ),
  shader(
    'o72',
    'Pasangan merah sian|Red and cyan pair',
    'Ilustrasi stereo|Stereo illustration',
    'Pemisahan mata|Eye separation',
    'Kanal merah mengambil sudut pandang berbeda dari sian.|The red channel takes a different viewpoint from cyan.',
    'float depth=.02+.09*(1.-uv.y);vec3 left=sampleScene(uv-vec2(depth*amount,0.));vec3 right=sampleScene(uv+vec2(depth*amount,0.));color=vec3(luma(left),vec2(luma(right)));',
  ),
  shader(
    'o74',
    'Eksposur senja|Sunset exposure',
    'Pratinjau rentang dinamis|Dynamic range preview',
    'Paparan|Exposure',
    'Kurva memadatkan sorotan sehingga detail tetap terbaca.|The curve compresses bright highlights to keep detail visible.',
    'vec3 hdr=pow(color,vec3(2.2))*exp2(6.*amount-1.);color=pow(hdr/(1.+hdr),vec3(1./2.2));',
  ),
  sphere(
    'o31',
    'Cahaya dasar|Base light',
    'Penerangan ruang|Interior lighting',
    'Cahaya sekitar|Ambient intensity',
    'Sisi bayangan menjadi terbaca ketika cahaya sekitar bertambah.|Ambient light reveals the shadowed side.',
    'color=base*(.07+.65*diffuse(n,light)+.55*amount);',
  ),
  sphere(
    'o32',
    'Arah matahari|Sun direction',
    'Simulasi matahari|Sun study',
    'Sudut datang|Incident angle',
    'Sinar sejajar memindahkan batas terang di permukaan.|Parallel rays move the light boundary across the sphere.',
    'float a=amount*3.14159;color=dusk*(.11+.89*diffuse(n,vec3(-cos(a),.32,sin(a))));',
  ),
  sphere(
    'o33',
    'Lampu bergerak|Moving lamp',
    'Pratinjau lampu studio|Studio lighting preview',
    'Jarak lampu|Lamp distance',
    'Cahaya titik melemah seiring bertambahnya jarak.|Point light fades as the distance increases.',
    'vec3 l=vec3(.28,.32,1.22+amount*2.3)-n;color=sun*(.095+diffuse(n,l)*1.6/(.75+dot(l,l)));',
  ),
  sphere(
    'o34',
    'Sorot panggung|Stage spotlight',
    'Penataan panggung|Stage design',
    'Sudut kerucut|Cone angle',
    'Kerucut membatasi area terang dengan tepi lunak.|A cone limits the lit area with a soft edge.',
    'float radius=.05+amount*1.15;float cone=1.-smoothstep(radius,radius+.18,length(n.xy-vec2(-.22,.19)));color=base*(.1+cone*(.44+.57*diffuse(n,light)));',
  ),
  sphere(
    'o35',
    'Panel cahaya|Softbox',
    'Foto produk|Product photography',
    'Lebar panel|Panel width',
    'Sumber lebar menghasilkan pantulan yang lebih lebar.|A wider source produces a broader reflection.',
    'vec3 r=reflect(vec3(0.,0.,-1.),n);vec2 q=abs(r.xy-vec2(-.2,.25))-vec2(.04+.56*amount,.38);float panel=1.-smoothstep(-.02,.08,max(q.x,q.y));color=shaded*.7+vec3(panel*.9*step(0.,r.z));',
  ),
  sphere(
    'o36',
    'Langit dan tanah|Sky and ground',
    'Pencahayaan luar ruang|Outdoor lighting',
    'Kemiringan cakrawala|Horizon tilt',
    'Orientasi permukaan menentukan campuran warna tanah dan langit.|Surface orientation blends ground and sky colors.',
    'float a=(amount-.5)*3.14;float k=.5+.5*dot(n,vec3(sin(a),cos(a),0.));color=mix(dusk,base,k)*(.42+.58*n.z);',
  ),
  sphere(
    'o37',
    'Tiga lampu studio|Studio light rig',
    'Potret studio|Studio portrait',
    'Daya lampu pengisi|Fill power',
    'Cahaya utama membentuk volume, pengisi mengangkat bayangan, dan cahaya belakang memisahkan tepi.|Key light shapes the volume, fill lifts shadows, and backlight separates the rim.',
    'color=base*(.08+diffuse(n,light))+dusk*amount*diffuse(n,vec3(1.,-.2,.4))+sun*pow(1.-n.z,3.)*max(0.,n.y+.4);',
  ),
  sphere(
    'o38',
    'Garis cahaya|Rim highlight',
    'Pemisahan siluet|Silhouette separation',
    'Lebar tepi|Rim width',
    'Cahaya tipis mengikuti sisi luar objek.|A narrow light follows the silhouette.',
    'color=shaded*.18+sun*pow(1.-n.z,1.+8.*(1.-amount))*2.;',
  ),
  sphere(
    'o45',
    'Tekstur ukiran|Engraved texture',
    'Pratinjau relief|Relief preview',
    'Kekuatan normal|Normal strength',
    'Normal bertekstur memecah pantulan tanpa mengubah siluet.|Textured normals break up the reflection without changing the silhouette.',
    'vec2 st=vec2(atan(n.x,n.z),asin(n.y));vec3 tex=normalize(vec3(.45*sin(31.*st.x),.45*cos(27.*st.y),1.));vec3 tangent=normalize(vec3(n.z,0.,-n.x));vec3 adjusted=normalize(n+amount*(tangent*tex.x+cross(n,tangent)*tex.y));color=sun*(.1+diffuse(adjusted,light));',
  ),
  sphere(
    'o46',
    'Permukaan beriak|Rippled surface',
    'Pola keramik|Ceramic surface',
    'Tinggi relief|Relief height',
    'Gradien ketinggian membelokkan arah pantulan.|A height gradient deflects reflections.',
    'float r=length(p-vec2(-.14,.19));float h=sin(r*54.);vec3 normal=normalize(n-amount*vec3(dFdx(h),dFdy(h),0.)*2.);color=dusk*(.15+.8*diffuse(normal,light))+shine(normal,light,17.)*.5;',
  ),
  sphere(
    'o48',
    'Bola cermin|Mirror sphere',
    'Pratinjau logam|Metal preview',
    'Rotasi lingkungan|Environment rotation',
    'Cakrawala lingkungan melengkung mengikuti permukaan cermin.|The environment horizon curves around the mirror surface.',
    'vec3 reflected=reflect(vec3(0.,0.,-1.),n);float a=amount*6.283;float h=reflected.y*.8+.4*cos(a)*reflected.x+.36*sin(a)*reflected.z;color=mix(ink,mix(sun,base,h),smoothstep(-.03,.03,h))+.6*exp(-abs(h)*6.);',
  ),
  sphere(
    'o49',
    'Bola kaca|Glass sphere',
    'Ilustrasi pembiasan|Refraction diagram',
    'Indeks bias|Refractive index',
    'Arah sinar membelok saat memasuki bahan yang lebih rapat.|Ray direction changes when entering a denser material.',
    'vec3 ray=refract(vec3(0.,0.,-1.),n,1./(1.+amount*.9));float bands=sin((p.x+ray.x*1.7)*24.)*cos((p.y+ray.y*1.7)*24.);color=mix(base,sun,smoothstep(-.02,.02,bands))+.56*shine(n,light,65.);',
  ),
  sphere(
    'o50',
    'Pantulan sudut rendah|Grazing reflections',
    'Material kaca|Glass material',
    'Reflektansi dasar|Base reflectance',
    'Pantulan menguat saat arah pandang mendekati garis singgung.|Reflections strengthen at grazing angles.',
    'float f0=.03+amount*.46;float f=f0+(1.-f0)*pow(1.-n.z,5.);color=mix(ink,vec3(.72,.91,1.),f)+shine(n,light,48.)*f;',
  ),
  sphere(
    'o51',
    'Lapisan bening|Clear finish',
    'Lapisan cat|Paint finish',
    'Ketebalan lapisan|Coat strength',
    'Sorotan tajam menumpuk di atas lapisan cat yang menyebar.|A sharp highlight sits over a broad paint reflection.',
    'color=dusk*(.1+.59*diffuse(n,light)+.24*shine(n,light,6.))+amount*(shine(n,light,80.)+.32*pow(1.-n.z,3.));',
  ),
  sphere(
    'o52',
    'Pantulan serat|Brushed highlight',
    'Permukaan logam sikat|Brushed metal',
    'Arah serat|Brushing angle',
    'Sorotan memanjang mengikuti orientasi serat.|The elongated highlight follows the grain direction.',
    'vec3 h=normalize(light+vec3(0.,0.,1.));float a=amount*3.14159;vec2 delta=mat2(cos(a),sin(a),-sin(a),cos(a))*(n.xy-h.xy);float s=exp(-dot(delta*delta,vec2(6.,245.)));color=base*.29+vec3(.74,.84,.98)*s;',
  ),
  sphere(
    'o54',
    'Bayangan kartun|Cel shading',
    'Ilustrasi bergaya|Stylized illustration',
    'Jumlah bidang|Shading bands',
    'Tingkat cahaya diskret memisahkan bayangan dari sorotan.|Discrete lighting bands separate shadows and highlights.',
    'float levels=2.+floor(amount*5.);float value=floor(diffuse(n,light)*levels)/levels;color=mix(vec3(.09,.16,.29),vec3(1.,.72,.32),value);if(n.z<.22)color=ink;',
  ),
  field(
    'o57',
    'Pantulan lensa|Lens reflections',
    'Simulasi lensa kamera|Camera lens simulation',
    'Posisi sumber|Source position',
    'Pantulan kecil terletak di sumbu antara sumber dan pusat lensa.|Ghosts lie along the axis between light and lens center.',
    'vec2 center=vec2(amount*2.7-1.35,.48);vec2 q=p-center;color=ink+dusk*.07/max(length(q),.025)+sun*.44*exp(-abs(q.y)*90.-abs(q.x)*2.2);for(int i=1;i<=5;i++){float k=float(i);vec2 v=p+center*(k*.42-1.);color+=mix(sun,base,k*.2)*.19*(1.-smoothstep(.06*k,.06*k+.01,length(v)));}',
  ),
  field(
    'o59',
    'Kabut linear|Linear fog',
    'Jarak pandang|Visibility study',
    'Jarak pandang|Visibility',
    'Lereng jauh memudar lebih dahulu ke warna kabut.|Distant hills fade into fog before foreground hills.',
    'vec3 fog=vec3(.77,.89,.93);color=fog;for(int i=0;i<6;i++){float k=float(i);float h=.51-.23*k+.14*cos(p.x*3.+k*1.9)+.09*sin(p.x*6.+k);float distanceToCamera=6.-k;float f=clamp((distanceToCamera-amount*5.)/4.,0.,1.);if(p.y<h)color=mix(mix(base,ink,k/5.),fog,f);}',
  ),
  field(
    'o60',
    'Kabut eksponensial|Exponential fog',
    'Kedalaman koridor|Corridor depth',
    'Kerapatan kabut|Fog density',
    'Kontras mereda secara eksponensial saat jarak bertambah.|Contrast decays exponentially with distance.',
    'float z=1./max(.05,max(abs(p.x)*.6,abs(p.y)));vec3 wall=mix(ink,sun,step(.84,fract(z*3.)));color=mix(vec3(.35,.57,.73),wall,exp(-z*amount*1.65));',
  ),
  field(
    'o98',
    'Cincin tiga dimensi|Three-dimensional ring',
    'Studi permukaan implisit|Implicit surface study',
    'Kemiringan cincin|Ring tilt',
    'Langkah sinar memendek ketika mendekati permukaan torus.|Ray steps shorten near the torus surface.',
    'vec3 origin=vec3(0.,0.,2.6),ray=normalize(vec3(p,-2.6));float distanceAlongRay=0.;float a=amount*1.5;mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));for(int i=0;i<48;i++){vec3 q=origin+ray*distanceAlongRay;q.yz=turn*q.yz;float d=length(vec2(length(q.xy)-.57,q.z))-.21;if(d<.001){vec3 normal=normalize(q-vec3(normalize(q.xy)*.57,0.));normal.yz=transpose(turn)*normal.yz;color=sun*(.14+.86*diffuse(normal,vec3(-.6,.9,.5)))+.7*shine(normal,vec3(-.6,.9,.5),32.);pixel=vec4(color,1.);return;}distanceAlongRay+=d;if(distanceAlongRay>4.)break;}pixel=vec4(0.);return;',
  ),
]
