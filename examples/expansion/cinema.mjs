import { stage } from './motion.mjs'
const shots = [
  [
    'ctx.rotate(a);ctx.scale(.65+s,.65+s)',
    'ctx.translate(480*(1-u),0);ctx.rotate(a)',
    'ctx.filter="blur("+11*s+"px)";ctx.scale(1+s,1+s)',
    'ctx.filter="brightness("+(1+2*s)+") saturate(2)"',
    'ctx.filter="sepia("+s+") contrast("+(1+2*s)+")"',
    'ctx.rotate(.12*s);ctx.filter="hue-rotate("+360*p+"deg)"',
  ],
  [
    'tracks(.28)',
    'tracks(.74)',
    'const step=min(3,floor(4*p));line(50,210,430,210,3,light);row(4,i=>{dot(76+110*i,210,5,light);if(i===step)dot(76+110*i,175,27,"#fff")})',
    'if(p<.5){box(0,0,480,256,"#dcf0ff");row(13,i=>dot(i*37,128+3*cos(a+i),3,light));ring(X,Y,30,2,light)}else{box(0,0,480,256,light);row(24,i=>polygon(X+190*cos(i),Y+116*sin(i),98,3,i+.2*a,"#398dd9"));dot(X,Y,52,"#dcf0ff")}',
    'const cover=480-1060*p;box(cover,0,580,256,"#acd6f8");row(6,i=>line(cover+30+92*i,0,cover+30+92*i,256,3,dim))',
    'dot(40+400*p,80+94*s,28)',
    'row(2,i=>tile(127+225*i,Y,164,135,0,floor(p*6)%2===i?light:blue))',
    'ctx.filter="blur(4px)";tile(X,Y,220,140);ctx.filter="none";tile(94,Y,120,170);tile(387,Y,117,155)',
    'box(0,0,480,256,"#e8f4ff");rect(127,193,226,10,dim);if(p>.52)polygon(X,136,54,5,-Math.PI/2,light);else dot(X,142,50,blue);row(4,i=>{const x=i%2?427:53,y=i<2?42:214;line(x,y,x+(i%2?-24:24),y,3);line(x,y,x,y+(i<2?24:-24),3)})',
  ],
  [
    'row(25,i=>box(20+i*18,311-p*338+sin(i)*54,16,300))',
    'row(28,i=>polygon(X+sin(i)*180*(1-p),Y+cos(i*6)*108*(1-p),53-42*p,3,i+a,i%2?light:dim))',
    'tile(X,Y,317*u,213*u,a*2)',
    'row(4,i=>tile(X+sin(i+a)*81*s,Y+i*4,202,147,.2*sin(a+i)))',
    'row(46,i=>box(0,i*6,p*585-abs(sin(i*27))*95,5,i%3?blue:light))',
    'tile(X,Y,220*(1+s),128*(1+s),-.21,blue)',
    'row(54,i=>dot(240+124*sin(i)*p,128+84*cos(4*i)*p,70*p,dim))',
    'box(38,20,404,216,"rgba(255,255,255,"+s+")")',
    'row(12,i=>tile(68+114*(i%4),44+84*floor(i/4),97,75,0,i<12*p?light:dim))',
    'polygon(X,Y,260*p,5,a/4,blue)',
  ],
  [
    'row(12,i=>ring(X,Y,i*21,23,blue,a+i*.5,i*.5))',
    'polygon(X,Y,p*305,6,0,blue)',
    'row(5,i=>polygon(X+124*p*cos(i*tau/5),Y+124*p*sin(i*tau/5),128*p,3,i*tau/5,blue))',
    'row(2,i=>polygon(480*i,Y,p*303,3,i*Math.PI,blue))',
    'row(6,i=>{ctx.beginPath();ctx.moveTo(X,Y);ctx.arc(X,Y,285,i*tau/6,(i+p)*tau/6);ctx.fillStyle=blue;ctx.fill()})',
    'row(2,i=>dot(240+(i?1:-1)*65*p,87,106*p));polygon(X,137,143*p,3,Math.PI/2,blue)',
    'rect(240*(1-p),128*(1-p),480*p,256*p)',
    'row(40,i=>{if(i<=p*40)box((floor(i/8)%2?7-i%8:i%8)*60,floor(i/8)*52,60,52)})',
    'row(31,i=>{if(i<=31*p)rect(X+i*7*cos(i*1.57),Y+i*5*sin(i*1.57),51,51)})',
  ],
  [
    'box(0,0,480,u*127,"#cde9fd");box(0,256-u*127,480,128*u,"#cde9fd")',
    'row(24,i=>box(80*sin(a*2+i),11*i,460,4,dim))',
    'row(46,i=>box(sin(i*41+a)*240+215,i*6,120,5))',
    'row(90,i=>box(210+sin(a+i)*210,i*3,89,4,i%2?blue:dim))',
    'row(34,i=>rect(220+155*sin(i+a),111+86*cos(i*4+a),63,21,dim,0))',
    'row(48,i=>box(10*i,128-116*s*cos(i),10,230*s,i%2?blue:dim))',
    'row(64,i=>box(0,i*4,u*480,2,dim))',
    'row(24,i=>box((i%2?480:-480)*(1-u),i*11,480,9))',
    `row(28,i=>{if(i>=round(28*s))return
     box(i*17,0,18,256,"#daedfc")
     row(11,j=>label("01+@"[(i+j+floor(p*8))%4],10+i*17,16+j*22,14))
    })`,
    'row(32,i=>box(15*i,52*cos(i*.2+a),8,170,dim))',
  ],
  [
    'row(3,i=>box(165+i*55,53+abs(i-1)*17,35,133*u/(i===1?2:1)))',
    'row(3,i=>box(165+i*55+sin(i)*125*u,54+115*p*cos(i),35,132))',
    'dot(X,Y,110*u);if(u>.01)label("H",X,Y,112*u,"#132033")',
    'row(170,(i,f)=>{if(f<p)dot(60+i*2,Y+78*sin(f*16),5,light)})',
    'row(8,i=>line(121+31*i,85+4*sin(a*8+i),145+i*31,170+5*cos(a*8+i),7))',
    'row(18,i=>polygon(X+120*u*cos(i),Y+120*u*sin(i),13*(1-u)+3,4,a+i,light))',
    'row(120,i=>dot(60+3*i,Y+60*sin(i*.05+a),14*(1-i/120)))',
    'rect(-330*(1-u)+30,163,258,60);label("Studio Atlas",158-330*(1-u),193,22,"#132033")',
    'row(6,i=>label("ATLAS",X,278-p*222+i*51,13+i*6))',
    'row(7,i=>label(["Studio","Atlas","Design","Ana","Motion","Rio","2026"][i],X,260-312*p+42*i,20))',
  ],
  [],
  [
    'dot(44+floor(p*6)*65,Y,22)',
    'row(5,i=>{ctx.globalAlpha=(5-i)/5;dot(65+360*p-i*18,Y,21)})',
    'row(3,i=>tile(90+i*150,120-42*sin(i*1.57)*s,90,92,sin(a+i)*.24))',
    'row(14,(i,f)=>dot(40+398*f*f,Y,i===round(13*p)?13:5))',
    'line(44,Y,436,Y);row(13,i=>line(48+32*i,100,48+32*i,i===round(p*12)?179:145,4))',
    'row(5,i=>dot(84+i*78,Y,12+22*abs(cos(a*2-i*1.6))))',
  ],
  [
    'row(9,i=>{let x=70+i*41,y=42,b=.36*sin(a*(1+i*.1));line(x,y,x+150*sin(b),y+150*cos(b));dot(x+150*sin(b),y+150*cos(b),13)})',
    'row(190,i=>dot(240+(20+i*.34)*cos(i*.14+a*s),128+(20+i*.34)*sin(i*.14+a*s),3))',
    'row(18,i=>dot(42+i*22,128+sin(a-i*.39)*60,11))',
    'row(4,i=>dot(86+104*i,198-162*abs(cos((i+2)*a*.5))*pow(1-p,.4+i),18))',
    'row(3,i=>dot(58+355*(1-pow(1-p,1+i)),58+i*68,23))',
    'row(60,i=>dot(35+7*i,209-165*sin(i/59*Math.PI),3,dim));dot(35+413*p,209-165*s,15)',
    'row(54,i=>line(i%9*53+10,20+floor(i/9)*43,i%9*53+42,20+floor(i/9)*43+18*sin(i+a),4))',
    'row(2,i=>dot(X+(i?1:-1)*(68-50*s),Y,63))',
    'box(0,134,480,125,dim);dot(X,109+81*cos(2*a)*pow(1-p,2),44,light)',
  ],
  [
    'ctx.setLineDash([20,10]);ctx.lineDashOffset=-a*15;ring(X,Y,86,8)',
    'ctx.setLineDash([10,8]);ctx.lineDashOffset=-36*u;ctx.strokeStyle="#095f92";ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(115,45,250,165,13);ctx.stroke()',
    'polygon(240+138*cos(a),128+80*sin(a),29,3,a+1.57,light)',
    'const gradient=ctx.createLinearGradient(30,0,460,0);gradient.addColorStop(p,blue);gradient.addColorStop(1-p,dim);ring(X,Y,86,22,gradient)',
    'row(160,i=>dot(40+i*2.5,Y+39*sin(i/11+a)+11*cos(i+a*3),4))',
    'row(45,i=>line(i*12-180+p*24,210,i*12+p*24,44,6))',
    'row(7,i=>polygon(32+i*65+16*s,Y,27,3,0,i/7<p?light:dim))',
    'row(2,i=>{const x=173+i*134;ring(x,Y,60,13);row(12,j=>polygon(x+69*cos(j*tau/12+(i?-a:a)),Y+69*sin(j*tau/12+(i?-a:a)),10,4,j*tau/12+a,blue))})',
    'ring(X,83,59,6);row(2,i=>{const x=181+118*i,y=157+(i?1:-1)*55*cos(a);line(x,83,x,y);rect(x-22,y,44,36)})',
    'ring(175,Y,66);let x=175+66*cos(a),y=128+66*sin(a);line(x,y,350+64*cos(a),Y,9);dot(x,y,11,light);rect(325+64*cos(a),111,58,34)',
  ],
]
export function cinema(r) {
  const { g, n } = r
  if (g === 6) {
    const action = [
      'step=29*sin(a*2)',
      'step=51*sin(a*3);dy=-11*abs(sin(3*a))',
      'dy=6*sin(a)',
      'eye=.4+5*abs(cos(a))',
      'look=8*cos(a);dot(240+150*cos(a),48,10,blue)',
      'look=11*sin(a);lean=9*sin(a)',
      'mouth=1+10*abs(sin(4*a))',
      'lean=18*sin(a)',
      'dy=-51*s;step=18*s',
      'reach=53*s',
    ][n]
    return stage(
      r,
      `let step=0,dy=0,look=0,eye=5,mouth=2,lean=0,reach=0;${action}
 line(80,229,400,229,2,dim);ctx.translate(240+lean,dy)
 row(2,i=>{const k=i?1:-1;line(11*k,164,16*k+step*k,218-max(0,k*step*.43),15);line(20*k,125,40*k-k*step+k*reach,159-reach*.65,14)})
 rect(-33,102,66,77,dim,26);dot(0,80,44,blue);${n === 4 ? 'row(2,i=>dot(i?15:-15,76,13,"white"));' : ''}row(2,i=>dot((i?14:-14)+look,76,eye,"#132033"));dot(look,95,mouth,"#132033");${n === 9 ? 'dot(114,126,15,light)' : ''}`,
    )
  }
  const landscape =
    'function scene(c){box(-240,-128,480,256,c?dim:"#e6f4ff");dot(c?118:-112,-51,36,light);polygon(c?-32:24,98,163,3,-1.57,c?"#388edc":blue);polygon(156,108,101,3,-1.57,c?blue:dim)}'
  const effect = shots[g][n]
  if (g === 1 && n < 2) {
    // The wave is a diagram of the edit. The browser never plays audio.
    const scene = stage(
      r,
      landscape +
        `
      ctx.save();ctx.translate(X,96);ctx.scale(1,.75);scene(p>.5);ctx.restore()
      function tracks(split){
        const edit=40+400*split
        box(0,181,480,75,"#c4e4fd")
        rect(40,192,199,13,blue,4);rect(241,192,199,13,light,4)
        row(80,(i,f)=>{const x=40+f*400,h=x<edit?4+10*abs(sin(19*f)):5+9*abs(cos(45*f));line(x,229-h,x,229+h,3,x<edit?blue:light)})
        line(240,183,240,211,2,"#fff");line(240,211,edit,211,2,"#fff");line(edit,211,edit,247,2,"#fff")
        const x=40+p*400;line(x,187,x,249,4,"white");dot(x,188,5,"white")
      }
      ` +
        effect,
    )
    return {
      ...scene,
      simulation: true,
      why:
        n === 0
          ? r.t(
              'Diagram suara kedua dimulai sebelum gambar berganti. Penonton lebih dulu mendapat petunjuk tentang adegan berikutnya.',
              'The second waveform starts before the picture changes, foreshadowing the next scene.',
            )
          : r.t(
              'Gelombang suara pertama tetap berjalan sesudah gambar berpindah sehingga narasi dapat berlanjut.',
              'The first waveform continues after the picture cuts, carrying narration into the next shot.',
            ),
    }
  }
  if (g === 1 && [2, 3, 8].includes(n))
    return stage(
      r,
      (n === 2 ? landscape + 'ctx.save();ctx.translate(X,Y);scene(false);ctx.restore();' : '') + effect,
    )
  if (g === 0) return stage(r, landscape + 'ctx.translate(X,Y);' + effect + ';scene(p>.5)')
  const bg = g < 5 ? landscape + 'ctx.save();ctx.translate(X,Y);scene(p>.5);ctx.restore();' : ''
  return stage(r, bg + effect)
}
