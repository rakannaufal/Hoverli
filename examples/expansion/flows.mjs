import { stage } from './motion.mjs'
import { streaming } from './streaming.mjs'
const motion = [
  [
    'const y=137-82*u;rect(54,y-27,372-162*u,54,light,28);ring(84,y-2,9,3,ink);line(91,y+5,98,y+12,3,ink);label("Atlas",147,y,21,ink)',
    'row(4,i=>rect(70,15+i*58,320*min(1,max(0,3*p-i*.5)),46,i?light:blue))',
    'row(2,i=>rect(68+i*(183-22*u),100,172,54,i?light:blue,27))',
    'row(3,i=>rect(42+i*137+(i===2?-133:0)*u,105+i%2*190*u,120,46,blue,23))',
    'label(round(128*u),X,Y,70)',
    'row(3,i=>{const x=98+i*138,expanded=max(0,min(1,3*u-i));rect(x-57*expanded,98,114*expanded,54,"#c5e4fc",26);label(["UI","CSS","SVG"][i],x,125,20,i<3*u?light:blue)})',
    'rect(176-152*u,101-85*u,124+305*u,54+170*u);ring(224-152*u,123-85*u,12,3,dim)',
    `rect(42,90,396,76,light,38)
     ring(82,124,11,4,ink);line(90,132,99,141,4,ink)
     const edge=120+224*(1-u)
     ctx.save();ctx.beginPath();ctx.rect(120,93,edge-120,70);ctx.clip()
     label("Design System",224,Y,27,ink);ctx.restore()
     rect(edge,106,4,44,ink,2)
     if(p<.92){dot(398,Y,16,ink);line(392,122,404,134,3,light);line(404,122,392,134,3,light)}`,
  ],
  [
    'x-=i*144*(1-u);turn=.7*(1-u)',
    'x=X+sin(i*4+a)*94*s;y+=32*cos(a+i)',
    'x=X+(i>1?92:-92)*s;y+=i*7',
    'x=X+(i-2)*60*u;turn=(i-2)*.39*u',
    'x=X;turn=-s*.26;y+=i*4-s*i*11',
    'if(i===4){x-=560*u;turn=-u}',
    'y-=s*50;turn=s*.12;rect(x-43,y-50,105,143,dim)',
    'x+=(i>1?38:-38)*u',
    'if(i===2){y+=227*s;turn=s}',
    'x=X+(i-2)*(82-68*u)',
  ],
  [
    'line(128,67,128+209*u,67,4,"#095f92")',
    // Reserve a separate lane before changing row order so labels never overlap.
    `const side=min(1,p*5,(1-p)*5)
     const t=min(1,max(0,(p-.2)/.6))
     const progress=t*t*(3-2*t)
     ctx.translate((i===0?194:-46)*side,i===0?122*progress:-61*progress)`,
    'if(i===1){ctx.globalAlpha=1-u;ctx.translate(0,106*u);ctx.scale(1,1-u)}else if(i===2)ctx.translate(0,-61*u)',
    'label(14+floor(2*p),380,114-16*sin(a),24)',
    'if(i===1)ctx.translate(58*u,0)',
    'row(3,i=>dot(103,67+i*61,9*max(0,min(1,p*3-i)),"#095f92"))',
    'ring(390,Y,27,7,"#095f92",a)',
    'polygon(368,52-24*s,17,3,a,"#095f92")',
  ],
  [
    'polygon(140,76,15,3,u*1.57,blue);rect(116,102,247,99*u,dim)',
    'rect(50+235*p,67+38*sin(a),114,43);dot(106+235*p,132+38*sin(a),8)',
    'rect(500-239*u-38*sin(a*2)*(1-p),14,216,228)',
    'rect(32,246-183*round(p*3)/3,416,211)',
    'row(3,i=>tile(240,118+i*21*s,260-(2-i)*55*s,113,0,i===2?light:dim))',
    'row(4,i=>rect(87,28+55*i-58*u,305,44,i?light:blue))',
    'row(4,i=>rect(100,20+i*56*u,280,48*u))',
  ],
  [
    'rect(88,92,304,68,"#fff",16);line(114,121,238,121,7,dim);line(114,149,368,149,5,dim);line(114,149,114+254*p,149,5,"#095f92");dot(114+254*p,149,6,"#095f92")',
    'label(8,X,Y,42+round(58*s))',
    'row(5,i=>{rect(66+i*70,86,60,84,p*6>i?light:dim);if(p*6>i)label(5-i,96+i*70,128,28,ink)})',
    'row(3,i=>{const show=max(0,min(1,3*u-i));if(show>0){rect(48,42+i*58,40+333*show,48,"#dbe4eb26");label("!",68,67+i*58,24,light);line(96,67+i*58,96+(270-i*40)*show,67+i*58,5)}})',
    'row(3,i=>line(84,66+60*i,86+305*(1-u),66+60*i,20))',
    'rect(61,86-45*u,355,58+120*u,light);row(3,i=>line(84,105+i*31,257,105+i*31,4,dim))',
    'tile(X,95+64*u,156,155);label("✓",X,75+64*u,32,ink)',
  ],
  [
    'x=i*25+183;y-=147*u',
    'x=65+350*u;y-=81*s',
    'x=120+226*u;rect(264,70,164,137,dim)',
    'x=X+(i-2)*74*u;y+=22*i*s',
    'x=X+(i-2)*68*(1-u);scale=1-.58*u',
    'x=98+261*p;y+=78*p;scale=1-u*.8',
    'x=365-250*p;y+=71*(1-u);scale=.3+.7*u',
    'x=X+68*cos(a+i*1.26);y+=68*sin(a+i*1.26);turn=a',
    'x=64+63*i*u;y=44+42*i',
    'tile(X,91,118,130,0,blue);ctx.save();ctx.beginPath();ctx.rect(146,179,188,46);ctx.clip();label("draft.svg",X-201*u,202,25);label("atlas.svg",X+201*(1-u),202,25);ctx.restore();line(164,231,164+152*u,231,4)',
  ],
  [
    'dot(X,Y,103,dim);ring(X,Y,45);dot(X+82*cos(a*2),Y+82*sin(a*2),7,light)',
    'ring(200,Y,88);line(329,42,260+75*s,172-43*s,8,light)',
    'row(2,i=>{ring(143+i*190,Y,66);polygon(143+i*190,Y,39,6,a*2,light)})',
    'row(2,i=>tile(240+(i-u)*480,Y,212,189))',
    'line(42,Y,438,Y,6,dim);line(42,Y,42+396*u,Y,9);dot(42+396*u,Y,18,light)',
    'ctx.globalAlpha=1-.95*u;rect(31,171,418,69,dim);label("Ⅱ      02:32",X,207)',
    'tile(73+328*p,98,104,76);dot(73+328*p,181,9);line(73,181,401,181)',
    'row(6,i=>{const active=i===round(4*p);label("♪   0"+(i+1),X,Y+i*47-p*188,active?31:21,active?light:blue)})',
    'rect(96,270-102*u,288,46,"#dbe4eb26");label("Atlas",X,294-102*u)',
  ],
  [
    'tile(X,144-77*s,180,91,.11*s)',
    'label("Aa Bb Cc Dd",X,Y,29);ctx.save();ctx.beginPath();ctx.rect(93,95,296*u,65);ctx.clip();box(93,95,296,65);label("Aa Bb Cc Dd",X,Y,29,ink);ctx.restore()',
    'row(4,i=>dot(90+i*98,Y,30,i%2?blue:light));ring(90+294*p,Y,40,4)',
    'rect(94,247-97*u,292,56);label("3 / 8",240,274-97*u,22,ink)',
    'row(5,i=>rect(X-36+(i-2)*80*(1-u),104,69,48))',
    'ring(X,Y,124*p,5);dot(X,Y,33*(1-u))',
  ],
  [
    'polygon(X,Y,53+35*s,6,a,blue);label("✓",X,Y,38,ink)',
    'label("Lv. "+(4+round(u)),X,128-30*s,52)',
    'row(17,i=>polygon(X+19*cos(i),Y+23*sin(a*3+i),40*s,3,-1.57,"#ffc269"))',
    'line(142,42,142,224);rect(143,47,145*u,76)',
    'rect(153,113,174,88,dim);rect(153,72-52*s,174,34);dot(X,118-64*s,17,light)',
    'ring(X,Y,87*u,7);polygon(X,Y,46*u,5,a,light)',
    'tile(X,Y,155*abs(cos(a/2)),150,0,p>.5?blue:light)',
    'label("+"+round(940*u),X,Y,54)',
    'row(6,i=>dot(50+i*75,Y+60*sin(i*1.3),i<6*p?18:9))',
    'rect(89,34,302,188*u,light);line(89,34+188*u,391,34+188*u,15)',
  ],
  [
    'row(2,i=>{tile(110+i*260,128,88,144);ring(110+i*260,128,104*s,2)})',
    'row(4,i=>ring(240,187,24+35*i,7,i<=4*p?light:dim,5.51,3.91))',
    'row(2,i=>tile(95+i*290,128,120,145));dot(95+290*u,Y,17)',
    'tile(X,Y,127,204,u*1.57)',
    'rect(135,25,210,206,"#d4ebfc",18);row(5,i=>line(174,61+i*33,i%2?281:306,61+i*33,7,"#8cbbdf"));const scan=35+186*u;rect(142,scan-16,196,32,"#167de825",8);line(143,scan,338,scan,5,"#095f92")',
    'row(8,i=>ring(X,Y,10+i*11,4,i<8*p?blue:dim,5.7-i*.1,.8))',
    'ring(X,Y,99);dot(X+115*(1-u),Y,67,dim)',
    'rect(177,113,126,82);ring(X+55*u,100,41,9)',
    'row(3,i=>dot(185+i*55,135-22*(i%2),53,blue));rect(168,132,144,56,blue);label("↑",X,161-58*u,44,ink)',
    'row(6,i=>rect(101+i*48,184-i*21,36,28+i*21,i<6*(1-p)?light:dim))',
  ],
]
const extra = {
  12: [
    'x=136;y=41+i*43*u',
    'x+=(1-u)*378',
    'x=240+82*cos(i*1.25+a);y=128+82*sin(i*1.25+a)',
    'x=240+176*s*cos(i*.76);y=201-135*s*sin(i*.76)',
    'x=57+77*i*u;y=192-i*36*u',
    'x=61+90*i*u',
    'if(i===1)y-=65*s',
    'scale=1+.76*cos(a-i)',
    'line(46,166,46+389*u,166,4)',
    'y+=32*sin(a-i*.77)',
  ],
  16: [
    'rect(112,46,256,179,dim);line(116,98,116+248*p,98,8);dot(116+248*p,98,12)',
    'label("−20%",X,Y,48);box(74+324*u,73,324*(1-u),111,blue)',
    'rect(132,114,214,88);rect(122,68-64*s,234,39,light)',
    'rect(127,54,226,151);box(240,54,16,151*u,light);box(127,114,226*u,16,light)',
    'rect(150,22,180,211*u,light);row(5,i=>{if(i<5*u)line(179,38+i*40,271,38+i*40,5,dim)})',
    'label(1+round(u),X,Y,68+36*sin(a*2)*(1-u))',
    'dot(X,Y,98,dim);ctx.beginPath();ctx.rect(124,12,232*u,238);ctx.clip();dot(X,Y,98,light)',
    'row(8,i=>dot(62+355*p,132-68*sin(a/2+i*.15),10+i))',
    'row(5,i=>tile(X+(i-2)*85*u,Y,78,115,.13*(i-2)*u))',
  ],
  17: [
    'row(30,i=>dot(47+13*i,170-99*sin(i*.107),3));polygon(47+377*u,170-99*s,14,3,-cos(a/2),light)',
    'row(3,i=>label(["CGK","SUB","DPS"][i]+"   0"+(4+i+floor(p*3))+":15",X,72+54*i,24))',
    'label("A"+(p>.5?4:1),X,Y+34*sin(a),54)',
    'ring(X,Y,97);rect(217+97*cos(a),108+97*sin(a),46,40,light)',
    'line(40,Y,440,Y,5);rect(40+345*u,110,55,36,light)',
    'row(5,i=>rect(42+i*81,86,64,79,i===2&&p>.4?light:dim))',
    'label("B · 0"+(1+floor(4*u)),X,Y,48)',
    'row(2,i=>rect(73+i*174,77+(i?1:-1)*65*s,165,104))',
    'row(42,i=>rect(27+i%7*65-86*p,24+floor(i/7)*46,55,37,i%3?dim:blue))',
  ],
  19: [
    'dot(X,Y,48);ring(X,Y,49+31*abs(sin(3*a)),4)',
    'row(14,i=>label(["★","♡","✓"][i%3],40+i*31,(i*71+p*320)%256,28))',
    'row(4,i=>tile(95+i*93,94+(i%2?54:-22)*u,80,72))',
    'rect(40+168*u,186-138*u,206,59);label("Halo!",143+168*u,216-138*u,22,ink)',
    'polygon(X,Y,73+34*s,8,a,blue);label("★",X,Y,45,ink)',
    'row(3,i=>rect(62,45+i*57,(120+91*i)*u,36))',
    'line(92,Y,325,155,4);dot(82+311*p,Y+58*cos(a),13,"#ffa981")',
    'row(120,i=>{if(i<120*p)dot(61+i*3,Y+81*sin(i*.13),3)})',
  ],
}
export function flows(r) {
  const { chapter, g, n, t } = r
  if (chapter === 21) return streaming(r)
  let code = (chapter === 22 ? motion[g] : extra[chapter])[n]
  if (chapter === 12 && n === 7 && r.colors) {
    // Keep the label inside its own tile even at peak magnification.
    code = `row(5,i=>{
      const distance = (i - 2 + 2*cos(a))
      const weight = Math.exp(-distance*distance)
      const side = 50 + 30*weight
      const x = 64 + i*88, y = 136 - 15*weight
      rect(x-side/2,y-side/2,side,side,weight>.5?light:blue,side*.25)
      label("0"+(i+1),x,y,18+6*weight,"${r.colors.stage}")
    })`
  } else if (chapter === 12 || (chapter === 22 && (g === 1 || (g === 5 && n !== 9)))) {
    code = `row(5,i=>{let x=64+i*88,y=128,scale=1,turn=0;${code};${chapter === 12 ? 'rect(x-34*scale,y-21,68*scale,42,i===1?light:blue);label("0"+(i+1),x,y,19,ink)' : 'tile(x,y,79*scale,116*scale,turn,i===2?blue:light)'}})`
  } else if (chapter === 22 && g === 2) {
    const sorting = n === 1
    const moveRow = sorting || n === 2 || n === 4
    code = `row(3,i=>{
      ctx.save()
      ${moveRow ? code : ''}
      const y=68+61*i
      ${sorting ? 'const inset=86*side' : ''}
      rect(80,y-22,${sorting ? '276-inset' : '276'},44,"#d2e9fb",13)
      rect(92,y-11,22,22,"#fff",7)
      ${sorting ? 'if(i===0){line(98,y,102,y+4,3,"#095f92");line(102,y+4,109,y-5,3,"#095f92")}' : ''}
      label(["UI","CSS","QA"][i],152,y,20)
      line(201,y,320-i*25${sorting ? '-inset*(1-i*.18)' : ''},y,6,"#78b3df")
      ctx.restore()
    })
    ${moveRow ? '' : code}`
  }
  if (chapter === 19 && n === 3) code = code.replace('Halo!', t('Halo!', 'Hello!'))
  return stage(r, code.includes('ink') ? `const ink="${r.colors?.stage || '#132033'}";${code}` : code)
}
