import { vector } from './vectors.mjs'
import { lab, pair } from './lab.mjs'

// Deliberately include corners, discontinuities in curvature, loops, inflections and intersections.
const courses = [
  ['Jalur kereta|Rail line', 'Jadwal antarkota|Rail schedules', 'M21 139H89L149 78H228L298 25H339'],
  [
    'Tanjakan|Hill climb',
    'Peta elevasi pesepeda|Cycling elevation profiles',
    'M18 150Q48 89 81 121T142 87Q171 31 217 71T279 48Q312 6 339 29',
  ],
  [
    'Simpul pita|Ribbon knot',
    'Panduan simpul|Knot tutorials',
    'M25 127C76 32 185 23 169 99S65 65 132 52C213 30 267 165 308 97S215 30 227 95Q239 138 336 140',
  ],
  [
    'Gelombang jantung|Heartbeat',
    'Diagram detak ilustratif|Illustrative heartbeat diagrams',
    'M16 97H64L80 81L98 97H122L139 126L162 21L184 156L205 97H236Q263 47 286 97H343',
  ],
  [
    'Jalur orbit|Orbital transfer',
    'Pelajaran astronomi|Astronomy lessons',
    'M27 104C48 6 275 -5 324 73S167 177 116 119S241 37 263 86Q266 124 203 114',
  ],
  [
    'Tanda tangan|Signature',
    'Latihan kaligrafi|Calligraphy practice',
    'M24 116C157 94 139 -37 79 84S84 135 131 87Q168 42 142 95T206 79Q168 153 261 92L333 61',
  ],
  [
    'Tikungan sirkuit|Hairpin turns',
    'Telemetri lintasan|Track telemetry',
    'M18 145L240 145Q344 145 331 99T252 93L118 102Q42 109 49 62T132 32L323 31',
  ],
  [
    'Lipatan kertas|Paper fold',
    'Petunjuk kerajinan|Craft instructions',
    'M35 146L85 25L181 146L270 25L325 146L35 146L181 44L325 146',
  ],
  [
    'Lengan berengsel|Hinged arm',
    'Simulasi mekanisme|Mechanical linkage studies',
    'M32 139V52Q32 28 59 28H121V90H207V148H303Q332 148 332 119V39',
  ],
  [
    'Lengkung jembatan|Bridge arches',
    'Ilustrasi struktur|Structural illustration',
    'M21 142A53 63 0 0 1 127 142A53 116 0 0 1 233 142A53 63 0 0 1 339 142',
  ],
]
const studies = [
  [
    'b103b',
    'Segmen aktif|Active segment',
    'Bagian berwarna memperlihatkan rentang di sekitar posisi yang dipilih.|The colored segment isolates an interval around the chosen point.',
    'const arc=path.clone().addTo(art).stroke(stroke(9));function draw(p){arc.attr({"stroke-dasharray":length*.23+" "+length,"stroke-dashoffset":-length*.77*p})}',
  ],
  [
    'b197a',
    'Arah gerak|Heading',
    'Penunjuk mengikuti garis singgung dan berbelok bersama jalur.|The pointer follows the tangent and turns with the course.',
    'const arrow=art.polygon("-13,-10 16,0 -13,10 -7,0").fill(gold);function draw(p){const v=at(p),a=at(p-.005),b=at(p+.005);arrow.attr("transform","translate("+v.x+" "+v.y+") rotate("+Math.atan2(b.y-a.y,b.x-a.x)*180/PI+")")}',
  ],
  [
    'b99b',
    'Jarak sampel|Sample spacing',
    'Garis penghubung mendekati kontur asli ketika sampel ditambah.|Connecting chords approach the original outline as samples are added.',
    'const graph=art.polyline().fill("none").stroke(stroke(3));const dots=list(35,()=>art.circle(7).fill(gold));function draw(p){const n=4+Math.round(30*p);graph.plot(list(n+1,i=>{const {x,y}=at(i/n);dots[i].center(x,y);return[x,y]}));dots.forEach((d,i)=>d.opacity(i<=n?1:0))}',
  ],
  [
    'b206a',
    'Jejak kecepatan|Motion trail',
    'Jejak memadat saat titik utama melambat di ujung lintasan.|A trail bunches up as the leading point slows near the end.',
    'const trace=list(18,i=>art.circle(3+i*.8).fill(i<17?mint:gold).opacity(.15+i*.05));function draw(p){trace.forEach((d,i)=>{const t=Math.max(0,p-(17-i)*.018),v=at(.5-.5*cos(PI*t));d.center(v.x,v.y)})}',
  ],
  [
    'b196b',
    'Konvoi|Convoy',
    'Tiga penanda mempertahankan jarak yang diukur sepanjang garis, termasuk pada tikungan.|Three markers keep their distance along the path, including on bends.',
    'const train=[red,sky,gold].map(c=>art.rect(19,19).radius(5).fill(c));function draw(p){train.forEach((d,i)=>{const v=at(p*.70+i*.15);d.center(v.x,v.y)})}',
  ],
  [
    'b107b',
    'Tarikan lokal|Local warp',
    'Simpul di dekat titik tarik menyimpang, kedua ujung tetap tertambat.|Knots near the handle move away while the endpoints remain anchored.',
    'const net=list(5,i=>art.polyline().fill("none").stroke(stroke(2,i===2?gold:mint)));function draw(p){net.forEach((l,j)=>l.plot(list(100,i=>{const t=i/99,v=at(t),q=Math.exp(-(((p-t)/.13)**2))*sin(PI*t);return [v.x+(j-2)*4*q,v.y+(j-2)*11*q]})))}',
  ],
  [
    'b105b',
    'Dua arah|Bidirectional trace',
    'Dua ujung bergerak ke arah berlawanan dari titik tengah.|Both tips move in opposite directions from the midpoint.',
    'const segment=path.clone().addTo(art).stroke(stroke(6));const ends=[red,gold].map(c=>art.circle(15).fill(c));function draw(p){segment.attr({"stroke-dasharray":p*length+" "+length,"stroke-dashoffset":-(1-p)*length/2});ends.forEach((d,i)=>{const v=at(.5+(i-.5)*p);d.center(v.x,v.y)})}',
  ],
]
export const routesLab = lab(studies, courses, (id, [method, why, draw], [name, context, curve]) =>
  vector(
    id,
    pair(name, method),
    context,
    why,
    'const path=art.path("' +
      curve +
      '").fill("none").stroke(stroke(3,sea));const length=path.length();const at=t=>path.pointAt(length*Math.max(0,Math.min(1,t)));' +
      draw,
    'path',
    true,
  ),
)
