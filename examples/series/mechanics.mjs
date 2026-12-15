import { lab, pair } from './lab.mjs'
import { physicsLesson } from './physics.mjs'

// Each obstacle changes contact normals, degrees of freedom or available paths.
// Coordinates use the 400 × 210 logical canvas of physicsLesson.
const layouts = [
  [
    'Corong|Funnel',
    'Dua bidang miring mempersempit jalur di tengah.|Two slopes narrow the central passage.',
    'bar(103,99,161,9,.41);bar(297,99,161,9,-.41)',
  ],
  [
    'Papan Galton|Galton board',
    'Deretan pasak berselang membagi aliran ke celah berbeda.|Staggered pins split the flow across different gaps.',
    'for(let j=0;j<3;j++)for(let i=0;i<7-j%2;i++)pin(53+49*i+24*(j%2),72+37*j,8)',
  ],
  [
    'Tangga|Staircase',
    'Ketinggian permukaan berubah pada setiap anak tangga.|Each step changes the contact height.',
    'for(let i=0;i<7;i++){const h=128-18*i;bar(42+52*i,190-h/2,52,h)}',
  ],
  [
    'Jungkat-jungkit|Seesaw',
    'Beban di satu sisi mengangkat sisi seberangnya.|Loading one end lifts the opposite end.',
    'pin(200,145,14);pivot(200,124,258,10,.09)',
  ],
  [
    'Roda dayung|Paddle wheel',
    'Empat bilah mengubah arah gerak saat berputar.|Four rotating vanes redirect motion.',
    'const rotor=Body.create({parts:[Bodies.rectangle(200,111,122,9),Bodies.rectangle(200,111,9,122)],frictionAir:.01});Composite.add(engine.world,rotor);for(const body of rotor.parts.slice(1))items.push({body,color:ice});tie({x:200,y:111},rotor,{length:0,stiffness:1});Body.setAngularVelocity(rotor,.079)',
  ],
  [
    'Jembatan gantung|Suspension bridge',
    'Titik kontak ikut turun karena jembatan lentur.|Contact points sink as the bridge bends.',
    'let prev;for(let i=0;i<=16;i++){const p=ball(32+21*i,113,9,ice,{isStatic:i===0||i===16,density:.003});if(prev)tie(prev,p,{length:21.45});prev=p}',
  ],
  [
    'Pelontar pegas|Spring platform',
    'Pegas menyimpan energi saat pelat ditekan.|Springs store energy under the plate.',
    'const deck=add(Bodies.rectangle(200,102,246,12),ice);for(const x of [-95,95])tie({x:200+x,y:185},deck,{pointB:{x,y:0},length:93,stiffness:.06,damping:.018})',
  ],
  [
    'Baskom|Bowl',
    'Bidang yang melengkung mengarahkan benda kembali ke cekungan.|Curved walls guide bodies back to the hollow.',
    'for(let i=-5;i<=5;i++){const a=i*.265;bar(200+158*Math.sin(a),19+161*Math.cos(a),45,10,-a)}',
  ],
  [
    'Pemecah aliran|Flow splitter',
    'Atap berbentuk V terbalik membelokkan lintasan ke dua sisi.|An inverted V diverts trajectories to opposite sides.',
    'bar(151,108,129,10,-.68);bar(249,108,129,10,.68)',
  ],
  [
    'Pintu ayun|Swing gates',
    'Daun pintu bergerak bebas pada engsel luar.|Both gates swing freely about their outer hinges.',
    'for(const side of [-1,1]){const x=200+side*76;const gate=add(Bodies.rectangle(x,87,137,10,{density:.0004}),ice);tie({x:x+side*65,y:87},gate,{pointB:{x:side*65,y:0},length:0,stiffness:1})}',
  ],
  [
    'Bumper bundar|Circular bumpers',
    'Sudut pantul mengikuti garis normal setiap lingkaran.|The bounce angle follows the normal of each circle.',
    'pin(200,92,35);pin(80,138,39);pin(320,138,39)',
  ],
  [
    'Bandul ganda|Double pendulum',
    'Dua lengan terhubung saling meneruskan momentum.|Two linked arms pass momentum back and forth.',
    'const elbow=ball(103,101,12,ice);tie({x:46,y:52},elbow);const bob=ball(188,102,21,ice,{density:.003});tie(elbow,bob);Body.setVelocity(bob,{x:2,y:3})',
  ],
  [
    'Domino|Dominoes',
    'Benturan pertama dapat diteruskan oleh deretan balok.|A row of tiles can pass on the first impact.',
    'for(let i=0;i<12;i++)add(Bodies.rectangle(53+27*i,150,9,76,{angle:i===0?.19:0}),ice)',
  ],
]
const stage = `
bar(200,195,388,10)
bar(11,100,8,180)
bar(389,100,8,180)
bar(200,6,388,6)
const pin=(x,y,r)=>ball(x,y,r,'#33709a',{isStatic:true,restitution:.68})
function pivot(x,y,w,h,angle){
 const plank=add(Bodies.rectangle(x,y,w,h,{angle}),ice)
 tie({x,y},plank,{length:0,stiffness:1})
}
const colors=[orange,lime,yellow]
const beads=(n,r)=>Array.from({length:n},(_,i)=>ball(200+(i-(n-1)/2)*Math.min(28,294/n),30,r,colors[i%3],{restitution:.5,frictionAir:.008}))
`
const events = [
  [
    'b175b',
    'Jatuh serentak|Simultaneous drop',
    'Simulasi gravitasi|Gravity simulation',
    'Bola yang dilepas bersamaan terpisah setelah menyentuh pembatas.|Balls released together diverge on contact.',
    'engine.gravity.y=.66;beads(15,8)',
  ],
  [
    'b176b',
    'Tumbukan miring|Oblique collision',
    'Simulasi biliar|Billiard simulation',
    'Dua kelompok bertumbukan dengan sudut datang berbeda.|Two groups collide at different angles.',
    'engine.gravity.y=.13;for(let i=0;i<4;i++)for(const s of [-1,1]){const b=ball(200+s*(75+24*i),24+5*i,10,s>0?orange:lime,{restitution:.91});Body.setVelocity(b,{x:-s*4,y:s>0?1.55:.72})}',
  ],
  [
    'b177b',
    'Gaya tarik|Attraction',
    'Visualisasi medan gaya|Force field visualization',
    'Tarikan mengikuti pusat yang berpindah dari kiri ke kanan.|Attraction tracks a center moving from left to right.',
    'engine.gravity.y=0;const dots=beads(17,6);force=()=>{const x=200-132*Math.cos(engine.timing.timestamp/540);for(const b of dots){const d=Matter.Vector.sub({x,y:155},b.position);Body.applyForce(b,b.position,Matter.Vector.mult(d,b.mass*.0000038))}}',
  ],
  [
    'b178b',
    'Gaya tolak|Repulsion',
    'Simulasi penyebaran|Dispersion simulation',
    'Dua sumber di atas bergantian mendorong partikel menjauh.|Two upper sources alternately push particles away.',
    'engine.gravity.y=.09;const dots=beads(16,7);const poles=[pin(97,13,6),pin(303,13,6)];force=()=>{const pole=poles[Math.floor(engine.timing.timestamp/460)%2];for(const b of dots){const d=Matter.Vector.sub(b.position,pole.position);Body.applyForce(b,b.position,Matter.Vector.mult(d,b.mass*.0011/Math.max(25,Matter.Vector.magnitude(d))**1.26))}}',
  ],
  [
    'b181b',
    'Rantai lentur|Flexible chain',
    'Simulasi kabel|Cable routing',
    'Sambungan membatasi jarak antarruas saat rantai jatuh.|Links limit separation as the chain falls.',
    'const chain=beads(21,5);chain.forEach((p,i)=>{if(i)tie(chain[i-1],p,{length:15})});Body.setVelocity(chain[0],{x:2,y:4})',
  ],
  [
    'b183b',
    'Pancaran partikel|Particle spray',
    'Efek percikan|Splash effects',
    'Semburan menyebar dari satu titik dengan kecepatan awal berbeda.|A spray fans out from a single source at different speeds.',
    'engine.gravity.y=.52;for(let i=0;i<21;i++){const a=i*.148;const b=ball(200+29*Math.cos(a),15+29*Math.sin(a),2.1,colors[i%3],{restitution:.78});Body.setVelocity(b,{x:5*Math.cos(a),y:(2+i%4)*Math.sin(a)})}',
  ],
  [
    'b147c',
    'Keseimbangan balok|Block equilibrium',
    'Simulasi kemasan|Packing simulation',
    'Gesekan dan rotasi menentukan tumpuan balok.|Friction and rotation determine where blocks come to rest.',
    'for(let i=0;i<8;i++){const b=add(Bodies.rectangle(68+38*i,31,31,17,{angle:Math.sin(i),friction:.65}),colors[i%3]);Body.setAngularVelocity(b,.087*Math.cos(i))}',
  ],
]
export const mechanics = lab(
  events,
  layouts,
  (id, [title, where, result, code], [name, reason, layout]) =>
    physicsLesson(id.slice(1), pair(title, name), where, reason, result, stage + layout + ';\n' + code),
)
