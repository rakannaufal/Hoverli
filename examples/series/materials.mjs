import { lab, pair } from './lab.mjs'
import { shader } from './shaders.mjs'

// Each scalar field is authored in object space. Derivatives drive surface lighting and optical effects.
const materials = [
  [
    'Serat kayu|Wood grain',
    'Katalog furnitur|Furniture catalogs',
    'float r=length(vec2(q.x*.33,q.y+.11*sin(q.x*3.)));return .5+.5*sin(48.*r+1.6*sin(q.x*6.)-.7*cos(15.*r));',
    'vec3(.84,.49,.26)',
  ],
  [
    'Keramik|Ceramic tile',
    'Pratinjau interior|Interior previews',
    'vec2 a=abs(fract(q*vec2(2.2,2.2))-.5);return 1.-smoothstep(.32,.5,pow(pow(a.x,5.)+pow(a.y,5.),.2));',
    'base',
  ],
  [
    'Anyaman|Basket weave',
    'Sampel tekstil|Textile samples',
    'vec2 a=q*4.4;vec2 f=fract(a);float t=mod(floor(a.x)+floor(a.y),2.);return .5+.36*cos(6.283*mix(f.x,f.y,t)+3.14)-.13*cos(6.283*mix(f.y,f.x,t));',
    'sun',
  ],
  [
    'Riak air|Water ripples',
    'Ilustrasi kolam|Pool illustrations',
    'return .5+.25*sin(31.*length(q-vec2(.62,.22)))+.25*cos(19.*length(q+vec2(.74,.3)));',
    'vec3(.14,.74,.93)',
  ],
  [
    'Marmer|Marble',
    'Pelapis dinding|Wall finishes',
    'float v=sin(7.*q.x+5.*q.y+sin(q.y*8.+sin(q.x*6.))*2.+sin(17.*q.x)*.44);return .12+.88*pow(abs(v),.38);',
    'vec3(.87,.88,.97)',
  ],
  [
    'Sisik|Scales',
    'Ilustrasi biologi|Biological illustrations',
    'vec2 a=q*vec2(3.4,5.);a.x+=.5*mod(floor(a.y),2.);vec2 b=fract(a)-vec2(.5,.11);return 1.-smoothstep(.03,.93,length(b*vec2(1.5,.88)));',
    'vec3(.35,.84,.62)',
  ],
  [
    'Bukit pasir|Sand dunes',
    'Peta topografi|Topographic maps',
    'float v=sin(8.*q.y+2.8*sin(2.*q.x)+sin(4.*q.y-q.x));return .5+.42*v+.08*sin(4.*q.x+q.y);',
    'vec3(.99,.73,.33)',
  ],
  [
    'Kisi segitiga|Triangular lattice',
    'Permukaan kemasan|Packaging surfaces',
    'vec2 a=fract(vec2(q.x*2.5+q.y*1.44,q.y*2.88));return clamp(3.*min(min(a.x,a.y),abs(1.-a.x-a.y)),0.,1.);',
    'dusk',
  ],
]
const methods = [
  [
    'o46b',
    'Pemetaan relief|Bump mapping',
    'Kedalaman|Depth',
    'Gradien ketinggian mengubah normal permukaan dan arah pantulan.|Height gradients change surface normals and reflected light.',
    'vec3 m=normalize(vec3(-slope*(.02+amount*.19),1.));color=pigment*(.13+.87*diffuse(m,vec3(-1.,.6,.54)))+.24*shine(m,vec3(-1.,.6,.54),19.);',
  ],
  [
    'o49b',
    'Kaca bertekstur|Textured glass',
    'Pembiasan|Refraction',
    'Kemiringan kaca membelokkan kisi di belakangnya.|The glass slope bends the grid behind it.',
    'vec2 z=p+refract(vec3(0.,0.,-1.),n,.96-.48*amount).xy;vec2 cell=abs(fract(z*3.)-.5);color=mix(mix(ink,base*.72,h),sun,smoothstep(.42,.46,max(cell.x,cell.y)))+pigment*.14;',
  ],
  [
    'o52b',
    'Kilau anisotropik|Anisotropic highlight',
    'Arah serat|Grain angle',
    'Pantulan memanjang berputar mengikuti arah serat.|An elongated reflection rotates with the grain.',
    'vec2 axis=vec2(cos(amount*2.6),sin(amount*2.6));vec2 z=n.xy+.32*p;float f=exp(-33.*pow(abs(dot(z,axis)),2.)-1.6*dot(z,z));color=pigment*(.14+.36*h)+f*vec3(.96,.95,.85);',
  ],
  [
    'o50b',
    'Efek Fresnel|Fresnel effect',
    'Sudut pandang|Viewing angle',
    'Sudut pandang yang landai memperkuat pantulan.|Reflections intensify at grazing angles.',
    'vec3 v=normalize(vec3(1.9*amount,.15,1.-.87*amount));float f=pow(1.-max(dot(n,v),0.),3.);color=mix(pigment*(.14+.3*h),vec3(.89,.98,1.),f);',
  ],
  [
    'o54b',
    'Arsiran bertingkat|Cel shading',
    'Tingkat bayangan|Shading levels',
    'Pencahayaan dipisahkan menjadi sejumlah bidang datar.|Lighting splits into discrete flat areas.',
    'float steps=2.+floor(amount*9.);float d=diffuse(n,vec3(.6,.4,.7));color=pigment*(.15+.85*floor(d*steps)/steps);',
  ],
  [
    'o48b',
    'Pantulan lingkungan|Environment reflection',
    'Rotasi lingkungan|Environment rotation',
    'Normal permukaan memantulkan garis cakrawala dan lampu studio.|Surface normals reflect a horizon and studio lights.',
    'vec3 v=reflect(vec3(0.,0.,-1.),n);float a=atan(v.y,v.x)+amount*4.;color=mix(ink,pigment,v.z*.4+.44)+.53*smoothstep(.77,.92,cos(3.*a))+.4*(1.-smoothstep(.01,.08,abs(v.y)));',
  ],
  [
    'o34b',
    'Sorot bergerak|Moving spotlight',
    'Posisi lampu|Light position',
    'Kerucut cahaya menyapu tonjolan dan cekungan.|A cone of light sweeps across peaks and hollows.',
    'vec2 d=vec2(mix(-1.6,1.6,amount),.4)-p;float power=1.-smoothstep(.32,1.24,length(d));color=pigment*(.11+.09*h+power*diffuse(n,vec3(d,.52)));',
  ],
  [
    'o45b',
    'Peta normal|Normal map',
    'Skala normal|Normal scale',
    'Warna merah dan hijau menyandikan arah kemiringan tiap titik.|Red and green encode local surface orientation.',
    'color=.5+.5*normalize(vec3(-slope*(.012+.21*amount),1.));',
  ],
  [
    'e50b',
    'Cetak timbul|Embossing',
    'Arah tekanan|Press angle',
    'Selisih dua sampel menonjolkan sisi yang berlawanan.|Two offset samples emphasize opposing edges.',
    'vec2 d=vec2(cos(amount*3.14),sin(amount*3.14))*.028;float relief=heightAt(p+d)-heightAt(p-d);color=pigment*(.52+relief)+.08;',
  ],
  [
    'e49b',
    'Kontur permukaan|Surface contours',
    'Jarak antargaris|Contour interval',
    'Garis mengikuti titik dengan ketinggian sama.|Lines trace points of equal elevation.',
    'float z=h*(2.+6.3*amount);float d=abs(fract(z)-.5);float w=min(.26,.018+.5*fwidth(z));color=mix(ink+pigment*h*.37,sun,1.-smoothstep(w,w+.045,d));',
  ],
  [
    'e48b',
    'Ambang ketinggian|Height threshold',
    'Ketinggian|Elevation',
    'Bidang di atas ambang terpisah dari bagian rendah.|The threshold isolates raised areas from the lowlands.',
    'float line=.16+amount*.71;color=mix(ink+base*h*.31,pigment,smoothstep(line-.013,line+.013,h));',
  ],
  [
    'e38c',
    'Raster titik|Dot screen',
    'Frekuensi raster|Screen frequency',
    'Luas titik mengikuti nilai rata-rata sel raster.|Dot coverage follows the sampled value in each cell.',
    'float freq=8.+amount*26.;float val=heightAt((floor(p*freq)+.5)/freq);float r=length(fract(p*freq)-.5);color=mix(ink,pigment,1.-smoothstep(.42*val,.42*val+.07,r));',
  ],
  [
    'e55b',
    'Simetri radial|Radial symmetry',
    'Jumlah sektor|Sector count',
    'Setiap sektor mencerminkan potongan bahan yang sama.|Each sector mirrors a slice of the same material.',
    'float period=6.283185/(3.+floor(10.*amount));float a=abs(mod(atan(p.y,p.x)+.5*period,period)-.5*period);float val=heightAt(length(p)*vec2(cos(a),sin(a))+vec2(.2,.31));color=mix(ink,pigment,val);',
  ],
  [
    'b53a',
    'Tepi terbakar|Burn edge',
    'Batas pembakaran|Burn front',
    'Api mengikuti punggung tekstur dan menyisakan tepi terang.|The burn follows ridges with a narrow luminous rim.',
    'float d=(uv.x-.5)*.8+(h-.5)*.47+.36-.72*amount;color=mix(ink,pigment*(.32+.57*h),smoothstep(-.02,.02,d))+exp(-30.*abs(d))*vec3(1.,.5,.07);',
  ],
  [
    'b43b',
    'Sapuan luminans|Luma wipe',
    'Batas luminans|Luma threshold',
    'Daerah terang membuka lapisan kedua lebih dahulu.|Bright regions reveal the second layer first.',
    'float a=smoothstep(.8-amount,.99-amount,h);color=mix(pigment*(.22+h*.69),mix(ink,sun,.52+.4*sin(p.y*16.+p.x*6.)),a);',
  ],
  [
    'e41b',
    'Kuantisasi spasial|Spatial quantization',
    'Ukuran piksel|Pixel size',
    'Satu sampel menggantikan detail dalam setiap blok.|One sample replaces details inside each block.',
    'float size=.009+.164*amount;float val=heightAt((floor(p/size)+.5)*size);color=mix(ink,pigment,val);',
  ],
]
export const materialsLab = lab(
  methods,
  materials,
  (id, [title, control, why, code], [name, where, field, color]) =>
    shader(
      id,
      pair(title, name),
      where,
      control,
      why,
      `
 vec3 pigment=${color};
 float h=heightAt(p);
 vec2 slope=vec2(dFdx(h),dFdy(h))*192.;
 vec3 n=normalize(vec3(-slope*.085,1.));
 ${code}`,
      'field',
      62,
      '\nfloat heightAt(vec2 q){' + field + '}',
    ),
)
