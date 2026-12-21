import { series, canvas, timeline } from './core.mjs'

// The point maps work in normalised space. The painter decides how to
// sample the map: tangents, transported particles, area or local edges.
const fields = [
  ['Pusaran|Vortex', '[x-y*.52*sin(r*5-u),y+x*.52*sin(r*5-u)]'],
  ['Gelombang silang|Cross waves', '[x+.16*cos(5*y-u),y+.18*sin(6*x+u)]'],
  ['Sumber kembar|Twin sources', '[x+.18*sin(hypot(x-.5,y)*9-u),y+.21*sin(hypot(x+.5,y)*8-u)]'],
  ['Arus sungai|River current', '[x+.28*sin(4*y+u),y+.09*cos(x*6+2*u)]'],
  ['Hambatan pusat|Central obstacle', '[x*(1+.3/(r+.16)),y*(1+.25/(r+.12))+.1*sin(6*x+u)]'],
  ['Simpul pelana|Saddle point', '[x*(1+.28*sin(u+y)),y*(1-.42*sin(u+x))]'],
  ['Spiral ganda|Double spiral', '[x+.23*cos(2*q+u-6*r),y+.15*sin(2*q+u-6*r)]'],
  ['Gelombang berdiri|Standing wave', '[x+.1*cos(6*x)*sin(u),y+.32*cos(5*x)*cos(5*y)*cos(u)]'],
]
const optics = [
  ['Lensa cembung|Convex lens', '[x*(1-.45*m),y*(1-.45*m)]'],
  ['Prisma segitiga|Triangular prism', '[x+.14*cos(q*3+u),y+.19*sin(q*3+u)]'],
  ['Cermin berlipat|Folded mirror', '[abs(x+.45*sin(u))-.4,abs(y)-.45]'],
  ['Kaca berombak|Ripple glass', '[x+.17*cos(8*r-u),y+.12*sin(8*r-u)]'],
  ['Kaleidoskop|Kaleidoscope', '[r*cos(abs(q*3+u)),r*sin(abs(q*3+u))]'],
  ['Lensa silinder|Cylindrical lens', '[x*(1-.7*exp(-6*(x-.5*cos(u))**2)),y]'],
  ['Mata ikan|Fisheye', '[x*(1+.28*sin(u)*r*r),y*(1+.28*sin(u)*r*r)]'],
  ['Prisma beralur|Ribbed prism', '[x+.13*sin(23*x+u),y+.08*cos(14*x-u)]'],
]
const screens = [
  ['Raster radial|Radial screen', '(sin(11*r-u)+1)/2'],
  ['Roset cetak|Print rosette', '(sin(15*x+u)*cos(13*y-u)+1)/2'],
  ['Gunung|Mountain silhouette', 'clamp(.5+5*(y+.32*cos(5*x+u)+.24*sin(2*x)))'],
  ['Gerhana|Eclipse', 'clamp((.71-r)*8)*clamp((hypot(x-.5*cos(u),y-.3*sin(u))-.42)*12)'],
  ['Gelombang suara|Sound wave', 'clamp((.16+.48*abs(cos(5*x-u))-abs(y))*7)'],
  ['Pita miring|Diagonal bands', '(cos(10*(x+y)+u)+1)/2'],
  ['Sidik jari|Fingerprint', '(sin(24*r+.9*cos(4*q)-u)+1)/2'],
]
const lights = [
  ['Berkas jendela|Window rays', 'clamp(.8-abs((x+y*.37+.3*cos(u))% .6)*2.2)'],
  ['Sorot panggung|Spotlight', 'exp(-7*(x-.52*sin(u))**2/(1.4+y))'],
  ['Cahaya utara|Aurora', 'exp(-12*(y-.36*cos(4*x+u)-.09*sin(12*x-u))**2)'],
  ['Halo bulan|Lunar halo', 'exp(-97*(r-.57-.11*sin(u))**2)'],
  ['Pantulan air|Water reflection', 'clamp(.56+.4*sin(16*y+2*cos(x*5+u))+.16*sin(24*x+u))'],
  [
    'Suar ganda|Double flare',
    'clamp(exp(-13*((x-.5*cos(u))**2+y*y))+exp(-15*((x+.5*cos(u))**2+(y-.3)**2)))',
  ],
  ['Bayang kisi|Lattice shadow', 'clamp(.44+.28*sin(11*x+u)+.28*cos(11*y-u))'],
  ['Sorot mercusuar|Lighthouse beam', 'pow(max(0,cos(q-u)),10)*clamp(1.4-r)'],
]
const space = [
  ['Orbit planet|Planetary orbit', '[r*cos(q+u/(.6+r)),r*sin(q+u/(.6+r))]'],
  ['Terowongan|Tunnel', '[x/z,y/z]'],
  ['Sistem biner|Binary system', '[(x>0?.5:-.5)+.38*r*cos(q+u),.7*r*sin(q+u)]'],
  ['Lompatan ruang|Warp drive', '[x*(.7+.48*sin(u+z)),y*(.7+.48*sin(u+z))]'],
  ['Lintasan komet|Comet orbit', '[x+.33*sin(u+q),y+.4*cos(u+x*3)]'],
  ['Gugus spiral|Spiral cluster', '[r*cos(q+u-5*r),r*sin(q+u-5*r)]'],
  ['Cakram miring|Inclined disk', '[r*cos(q+u),.5*r*sin(q+u)+x*.32]'],
]
const periodic = [
  ['Sarang lebah|Honeycomb', '[x+.04*(j%2),y+.09*sin(3*x+u)]'],
  ['Anyaman|Weave', '[x+.057*cos(12*y+u),y+.06*sin(12*x-u)]'],
  ['Kipas|Fan', '[x+.22*y*sin(5*x+u),y]'],
  ['Ubin berlian|Diamond tiling', '[x+y*.5+.07*cos(13*x-u),y-x*.4]'],
  ['Lengkung sisik|Scallops', '[x,y+.21*abs(sin(9*x+u))]'],
  ['Papan catur|Checkerboard', '[x+.07*(j%2?1:-1)*cos(u),y+.1*(i%2?1:-1)*sin(u)]'],
  ['Zigzag|Zigzag', '[x+.16*Math.asin(sin(8*y+u)),y]'],
]
const actions = [
  [
    'Arah medan|Vector direction',
    'Garis mengikuti arah perpindahan tiap sampel.|Segments follow the displacement of each sample.',
    'line(x*340,y*188,X,Y);circle(X,Y,1.6)',
  ],
  [
    'Lintasan partikel|Particle paths',
    'Ikuti ekor partikel ke posisi sebelumnya.|Trace each particle back along its tail.',
    'for(let k=0;k<5;k++){const [h,v]=map(x,y,u-.09*k,i,j);ctx.globalAlpha=(5-k)/5;circle(340*h,188*v,3.3-.5*k)}',
  ],
  [
    'Jaring koordinat|Coordinate mesh',
    'Garis menghubungkan tetangga horizontal dan vertikal.|Lines connect horizontal and vertical neighbours.',
    'const [h,v]=map(x+dx,y,u,i+1,j),[s,t]=map(x,y+dy,u,i,j+1);line(X,Y,h*340,v*188);line(X,Y,s*340,t*188)',
  ],
  [
    'Luas titik|Dot area',
    'Luas titik menunjukkan besarnya perubahan lokal.|Dot area encodes local variation.',
    'circle(X,Y,1+6*sqrt(clamp(mag*2)))',
  ],
  [
    'Orientasi bilah|Bar orientation',
    'Sudut bilah mengikuti kemiringan lokal.|Bars turn to follow the local slope.',
    'ctx.save();ctx.translate(X,Y);ctx.rotate(atan2(Y-y*188,X-x*340));ctx.fillRect(-7,-2,14,4);ctx.restore()',
  ],
  [
    'Siluet ambang|Threshold contour',
    'Bandingkan titik yang melewati ambang dengan latarnya.|Compare samples that cross the threshold against their background.',
    'if(mag>.14){ctx.fillRect(X-5,Y-5,10,10)}else{ctx.strokeRect(X-2,Y-2,4,4)}',
  ],
  [
    'Pantulan simetris|Mirror projection',
    'Amati saat bayangan hasil proyeksi bertemu di sumbu tengah.|Watch projected reflections meet along the centre line.',
    'ctx.globalAlpha=.56;circle(X,Y,4);ctx.fillStyle=secondary;circle(-X,Y,4);ctx.globalAlpha=.19;line(X,Y,-X,Y)',
  ],
]
export const backgrounds = series({
  key: 'R5',
  meta: 'o effects section view',
  groups: [
    [52, 'Flow Field', 'Visualisasi arah arus|Current direction maps', fields],
    [55, 'Optical Distortion', 'Ilustrasi eksperimen lensa|Lens experiments', optics],
    [43, 'Halftone Screen', 'Poster cetak bergerak|Motion print posters', screens],
    [54, 'Light Field', 'Studi pencahayaan panggung|Stage lighting studies', lights],
    [47, 'Starfield', 'Peta gerak astronomi|Astronomical motion maps', space],
    [44, 'Tessellation', 'Pola tekstil bergerak|Animated textile patterns', periodic],
  ],
  actions,
  instruction: 'Geser waktu untuk membekukan pola.|Scrub to freeze the pattern.',
  risk: 'Detail rapat dapat mengganggu teks di atasnya.|Dense detail can interfere with overlaid text.',
  alternative: 'Tampilkan satu cetakan diam berlabel.|Offer a single labelled still.',
  render: ({ g, f, act, t, label, task }) =>
    timeline(
      t,
      canvas(
        label + ' · ' + task,
        `
function map(x,y,u,i,j){
 const q=atan2(y,x),r=hypot(x,y),m=exp(-5*((x-.36*sin(u))**2+y*y)),z=.35+((hash(i*67+j)+u/TAU)%1)
 ${g === 2 || g === 3 ? `const intensity=${f[1]};return [x+intensity*.17,y-intensity*.23]` : 'return ' + f[1]}
}
function draw(p){
 ctx.setTransform(1,0,0,1,360,200);ctx.clearRect(-360,-200,720,400)
 const u=p*TAU,dx=2/32,dy=2/18
 for(let i=0;i<=32;i++)for(let j=0;j<=18;j++){
 const x=${g === 4 ? 'hash(i*67+j)*2-1' : 'i*dx-1'},y=${g === 4 ? 'hash(j*71+i)*2-1' : 'j*dy-1'}
 const [a,b]=map(x,y,u,i,j),X=340*a,Y=188*b,mag=hypot(a-x,b-y)
 ctx.globalAlpha=1;ctx.lineWidth=1.35;ctx.fillStyle=ctx.strokeStyle=mag>.19?secondary:primary
 ${act[2]}
 }}`,
      ),
    ),
})
