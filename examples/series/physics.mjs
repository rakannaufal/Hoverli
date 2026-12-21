import { specimen, palette, pick, replay, limits } from './studio.mjs'

export function physicsLesson(n, title, where, reason, result, setup) {
  return specimen({
    id: 'b' + n + (typeof n === 'number' ? 'a' : ''),
    topic: 'motion',
    component: 'timeline',
    where,
    title,
    reason,
    result,
    task: 'Perhatikan arah gaya dan perubahan posisi benda.|Watch the direction of the force and the position of each body.',
    advice: limits.simulation,
    make(t) {
      return {
        engine: 'matterjs',
        technique: 'Matter.Engine · Bodies · Constraint',
        html: `<main><div class="stage"><canvas width="800" height="420" role="img" aria-label="${pick(t, result)}"></canvas></div>${replay(t)}</main>`,
        css: palette + '.stage{background:var(--navy);padding:.5rem}canvas{width:100%;height:auto;max-height:calc(var(--scene-height) - 1rem);object-fit:contain}',
        js: `const {Engine,Composite,Constraint,Body,Bodies}=Matter
const ctx=document.querySelector('canvas').getContext('2d')
ctx.scale(2,2)
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const ice='#71bcff',lime='#a8e6ff',orange='#89aaff',yellow='#e3f1fa'
const step=1000/60
function scene(){
 const engine=Engine.create({constraintIterations:5,positionIterations:8})
 const items=[]
 const links=[]
 function add(body,color){
  items.push({body,color})
  Composite.add(engine.world,body)
  return body
 }
 function ball(x,y,r,color,options={}){return add(Bodies.circle(x,y,r,options),color)}
 function bar(x,y,w,h,angle=0){return add(Bodies.rectangle(x,y,w,h,{angle,isStatic:true}),'#33709a')}
 function tie(a,b,options={}){
  const link=Constraint.create({...(a.position?{bodyA:a}:{pointA:a}),bodyB:b,stiffness:.88,damping:.025,...options})
  links.push(link)
  Composite.add(engine.world,link)
 }
 let force=()=>{}
 ${setup}
 function draw(){
  ctx.clearRect(0,0,400,210)
  ctx.lineWidth=2
  ctx.strokeStyle=ice
  ctx.beginPath()
  for(const link of links){
   const a=Constraint.pointAWorld(link),b=Constraint.pointBWorld(link)
   ctx.moveTo(a.x,a.y)
   ctx.lineTo(b.x,b.y)
  }
  ctx.stroke()
  for(const {body,color} of items){
   ctx.beginPath()
   if(body.circleRadius)ctx.arc(body.position.x,body.position.y,body.circleRadius,0,Math.PI*2)
   else body.vertices.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
   ctx.fillStyle=color
   ctx.fill()
  }
 }
 return {draw,advance(){force();Engine.update(engine,step)},clear(){Composite.clear(engine.world,false);Engine.clear(engine)}}
}
const still=scene()
for(let i=0;i<(location.hash==='#poster'?24:108);i++)still.advance()
still.draw()
still.clear()
let stop
setupPlayback(()=>new Promise(resolve=>{
 stop?.()
 if(reduced.matches){resolve();return}
 const simulation=scene()
 const start=performance.now()
 let frame,count=0
 function finish(){
   cancelAnimationFrame(frame)
   simulation.clear()
   stop=undefined
   resolve()
 }
 function tick(now){
  const target=Math.min(108,Math.floor((now-start)/step))
  while(count<target){simulation.advance();count++}
  simulation.draw()
  if(count<108)frame=requestAnimationFrame(tick)
  else finish()
 }
 stop=finish
 frame=requestAnimationFrame(tick)
}))
reduced.addEventListener('change',()=>stop?.())
addEventListener('pagehide',()=>stop?.(),{once:true})`,
      }
    },
  })
}
const floor = 'bar(200,195,388,10);bar(11,100,8,180);bar(389,100,8,180);'
const free = 'engine.gravity.y=0;'
export const physics = [
  physicsLesson(
    168,
    'Ayunan bandul|Pendulum',
    'Simulasi gravitasi|Gravity lesson',
    'Panjang tali membatasi lintasan beban.|The cord length limits the path of the bob.',
    'Beban bergerak melewati titik terendah dan berbalik.|The bob swings through the lowest point and reverses.',
    'bar(200,16,138,8);const bob=ball(82,86,21,yellow,{frictionAir:.002});tie({x:200,y:20},bob)',
  ),
  physicsLesson(
    175,
    'Jatuh bebas|Free fall',
    'Percobaan gravitasi|Gravity experiment',
    'Benda berbeda ukuran menerima percepatan gravitasi yang sama.|Objects of different sizes receive the same acceleration.',
    'Tiga bola menyentuh lantai bersamaan.|Three balls reach the floor together.',
    'bar(200,192,320,10);engine.gravity.y=.44;[8,17,25].forEach((r,i)=>ball(96+i*104,57-r,r,[ice,lime,orange][i],{frictionAir:0,restitution:.54}))',
  ),
  physicsLesson(
    176,
    'Tumbukan bola|Ball collision',
    'Diagram momentum|Momentum diagram',
    'Kecepatan berpindah setelah kontak langsung.|Velocity transfers after contact.',
    'Bola yang semula diam terdorong ke kanan.|The stationary ball travels to the right.',
    free +
      'bar(200,138,372,4);const options={frictionAir:0,restitution:.92,friction:0};const first=ball(43,112,22,orange,options);ball(189,112,22,lime,options);Body.setVelocity(first,{x:3,y:0})',
  ),
  physicsLesson(
    177,
    'Medan magnet|Magnetic field',
    'Ilustrasi gaya tarik|Attraction diagram',
    'Tarikan ke pusat makin kuat pada jarak dekat.|Attraction grows stronger near the center.',
    'Bola kecil berkumpul mengitari inti.|Small spheres cluster around the core.',
    free +
      'const core=ball(200,105,25,orange,{isStatic:true});const field=Array.from({length:12},(_,i)=>ball(200+162*Math.cos(i*Math.PI/6),105+85*Math.sin(i*Math.PI/6),7,i%2?ice:lime,{frictionAir:.04}));force=()=>{for(const b of field){const delta=Matter.Vector.sub(core.position,b.position);Body.applyForce(b,b.position,Matter.Vector.mult(delta,.00012/Math.max(24,Matter.Vector.magnitude(delta))**2*96))}}',
  ),
  physicsLesson(
    178,
    'Zona tolak|Repulsion zone',
    'Penempatan penanda|Marker layout',
    'Titik yang berdekatan saling menjauh sehingga tidak bertumpuk.|Close points push each other apart to avoid overlap.',
    'Jarak antartitik melebar lalu stabil.|The spacing widens and settles.',
    free +
      floor +
      'bar(200,9,388,8);const dots=Array.from({length:24},(_,i)=>ball(135+i%6*25,73+Math.floor(i/6)*21,8,i%2?yellow:lime,{frictionAir:.12}));force=()=>{for(const a of dots)for(const b of dots){const d=Matter.Vector.sub(a.position,b.position),r=Matter.Vector.magnitude(d);if(r>0&&r<62)Body.applyForce(a,a.position,Matter.Vector.mult(d,.00000012*(62-r)))}}',
  ),
  physicsLesson(
    180,
    'Jaring kain|Cloth mesh',
    'Simulasi bahan|Material preview',
    'Tautan silang menahan bentuk jaring saat terkena angin.|Cross links hold the mesh together as the wind blows.',
    'Dua sudut tetap tertahan sementara tepi bawah berayun.|Two corners stay pinned as the hem swings.',
    'engine.gravity.y=.38;const grid=[];for(let y=0;y<7;y++)for(let x=0;x<12;x++){const i=y*12+x;const point=ball(90+20*x,23+y*18,3,y===6?orange:lime,{isStatic:!y&&(!x||x===11),frictionAir:.025});grid.push(point);if(x)tie(grid[i-1],point);if(y)tie(grid[i-12],point);if(y&&x)tie(grid[i-13],point,{stiffness:.16})}force=()=>{engine.gravity.x=.4*Math.sin(engine.timing.timestamp/300)}',
  ),
  physicsLesson(
    181,
    'Tali berbeban|Weighted rope',
    'Simulasi kabel|Cable simulation',
    'Sambungan pendek menyalurkan tegangan sepanjang tali.|Short links propagate tension along the rope.',
    'Beban melengkungkan kedua sisi tali.|The weight draws both halves of the rope into a curve.',
    'let last;for(let i=0;i<17;i++){const knot=ball(48+19*i,35,i===8?16:5,i===8?orange:ice,{isStatic:i===0||i===16});if(last)tie(last,knot,{length:22});last=knot}',
  ),
  physicsLesson(
    183,
    'Ledakan partikel|Particle burst',
    'Konfirmasi pencapaian|Achievement feedback',
    'Dorongan awal menyebarkan keping dari satu sumber.|An initial impulse scatters pieces from one source.',
    'Keping jatuh dan berhenti setelah memantul.|Pieces fall and settle after bouncing.',
    floor +
      'for(let i=0;i<30;i++){const a=i*2.4,r=6*Math.sqrt(i);const chip=add(Bodies.rectangle(200+r*Math.cos(a),141+r*Math.sin(a),6,11,{angle:a,restitution:.55}),[ice,orange,lime,yellow][i%4]);Body.setVelocity(chip,{x:Math.cos(a)*5,y:-5+3*Math.sin(a)});Body.setAngularVelocity(chip,.18*Math.cos(a))}',
  ),
  physicsLesson(
    '147b',
    'Tumpukan balok|Block stack',
    'Simulasi keseimbangan|Balance simulation',
    'Rotasi tiap balok memengaruhi keseimbangan tumpukan.|Each block rotation affects the balance of the stack.',
    'Balok bertumpu pada permukaan di bawahnya.|Blocks come to rest on the surfaces below.',
    floor +
      'for(let i=0;i<5;i++)add(Bodies.rectangle(193+12*Math.sin(i*3),170-i*38,95-i*8,21,{angle:.08*Math.cos(i*5)}),[ice,lime,yellow,orange,ice][i])',
  ),
]
