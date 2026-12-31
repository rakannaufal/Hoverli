import { stage } from './motion.mjs'
import { dissolve, materials } from './materials.mjs'
const traces = [
  [
    'x=240+sin(i*123)*140*f;y=227-731*f*(1-f)',
    'x=X+117*f*cos(16*f+a);y=Y+117*f*sin(16*f+a)',
    'x=480*f;y+=37*sin(7*f+a+y*.03)',
    'x+=48*cos(a+y*.02);y+=40*sin(a+x*.02)',
    'x=(x+p*(180+y))%480;y+=23*cos(x*.03)',
    'x=24+i%16*29+9*sin(a+i);y=24+floor(i/16)*29+9*cos(a+i)',
    'x=x*(1-u)+(165+i%10*4+(i%2)*101)*u;y=y*(1-u)+(i%4?36+i%180:128)*u;if(i%4===0)x=165+i%140',
    'x=X+107*cos(i*63)*sin(i*8);y=Y+(f-.5)*207*sqrt(max(0,1-pow((x-X)/108,2)))',
    'x=X+210*sin(31*i+a*.24);y=Y+100*cos(i*63+a*.37);if(i&&abs(x-prev)<85)line(prev,last,x,y,1,dim)',
  ],
  [
    'x+=20*sin(y*.08+a);y+=18*cos(x*.08+a);size=4+4*sin(x*.06)',
    'x=i%40*12;y=floor(i/40)*12;size=(i^(i>>2)^floor(p*9))%3?0:7',
    'x=X+cos(i%9*7)*f*140+17*sin(i);y=Y+sin(i%9*7)*f*98+10*cos(i)',
    'x=X+124*cos(i*.05+a)*cos(i*.09);y=Y+103*sin(i*.05+a)*cos(i*.03)',
    'y=120+64*cos(x*.03)+80*p*f;size=3',
    'y=min(y+p*225,236-118*max(0,1-abs(x-X)/140));x=X+(x-X)*p',
    'y=238-f*198;x=240+cos(i*43)*100*(1-f)+15*sin(a*4+f*7);color=f>.6?"#ffbc45":"#f36334"',
    'size=2+2*cos(a+Math.hypot(x-174,y-Y)*.2+Math.hypot(x-310,y-Y)*.2)',
    'y=220-f*173;size=1+6*f;x+=12*cos(a+i)',
  ],
  [
    'x=78*cos(3*b)+34*cos(10*b);y=78*sin(3*b)-34*sin(10*b)',
    'x=115*sin(9*b)*Math.exp(-.12*b);y=109*sin(10*b+.7)*Math.exp(-.1*b)',
    'x=111*cos(5*b)*cos(b);y=111*cos(5*b)*sin(b)',
    'x=88*cos(b)-21*cos(5*b);y=88*sin(b)-21*sin(5*b)',
    'x=77*cos(b)+34*cos(2*b);y=77*sin(b)-34*sin(2*b)',
    'x=68*cos(b)-34*cos(2*b);y=68*sin(b)-34*sin(2*b)',
    'const m=100*pow(pow(abs(cos(1.5*b)),7)+pow(abs(sin(1.5*b)),7),-.2);x=m*cos(b);y=m*sin(b)',
    'row(6,k=>{const q=2*k+1;x+=78*cos(b*q)/q;y+=78*sin(b*q)/q})',
    'const dx=10*(B-A),dy=A*(28-C)-B,dz=A*B-8*C/3;A+=dx*.008;B+=dy*.008;C+=dz*.008;x=A*7;y=94-C*4',
    'const D=sin(-1.4*B)+cos(-1.4*A);B=sin(1.6*A)+.7*cos(1.6*B);A=D;x=A*60;y=B*62',
  ],
  [],
  [], // 3D materials
  [], // Shading models
  [
    'size=7+17*f;ctx.globalAlpha=.42',
    'line(x,y,x+40*f,y,3);size=1',
    'size=40+16*cos(i);ctx.globalAlpha=.12;y=114+55*sin(i+a)',
    'x=22+i%40*11+8*sin(y*.1+a*2);size=3',
    'x+=22*sin(y*.04+a);size=3+2*sin(x*.06+a)',
    'x=i%40*12+11*sin(a+y*.06);y+=19*cos(x*.04+a)',
    'line(x,y,x-5,y+30*f,2);size=4',
    'x=X+(x-X)*(1+.4*s*cos(y*.03));size=3',
    'x=i%24*20+28*sin(a+y*.025)',
    'line(x,y,x-75*f,y+32*sin(a),2);size=1',
  ],
  [
    'line(70,180,x,68);label(round(Math.hypot(x-70,112))+" px",X,201)',
    'line(240,128,370,128);line(X,Y,X+100*cos(a),Y-100*sin(a));label(round(p*360)+"°",X,213)',
    'rect(72,44,x-65,137,dim);label(round((x-65)*137)+" px²",X,210)',
    'row(6,i=>rect(60+i%3*120,30+floor(i/3)*97,114,90,dim));dot(x,Y+40*sin(a),12)',
    'row(3,i=>polygon(95+i*144,128,58,4+i,a*.4,blue))',
    'polygon(X,Y,80,5,a,blue);ctx.strokeStyle=light;ctx.strokeRect(160,48,160,160)',
    'row(6,i=>polygon(X+55*cos(i*tau/6),Y+55*sin(i*tau/6),49,3,i*tau/6,i===round(5*p)?light:dim))',
    'polygon(X,Y,93,6,0,dim);dot(X+93*cos(round(6*p)*tau/6),Y+93*sin(round(6*p)*tau/6),10)',
  ],
  [
    'row(12,i=>dot(62+i*30,208-140*sin(i/11*Math.PI)*s,4));ring(x,206,18)',
    'polygon(X,Y,92,3,round(p*8)*tau/8,light)',
    'ring(X,Y,35,6,blue,a);dot(X,Y,7)',
    'row(5,i=>line(x,Y,x-54+i*27,35+24*abs(2-i),12));dot(x,Y,57)',
    'row(2,i=>dot(x+(i?1:-1)*(64-50*p),Y,14));ring(x,Y,27)',
    'line(64,232,x,44,4);dot(x,44,18)',
    'rect(74,42,332,172,dim);dot(x,Y,15,x>406?light:blue)',
    'row(10,i=>line(52,85+i*13,x,85+i*13));dot(x,Y,12,light)',
    'dot(x,Y,46);rect(169,46,121,162,light)',
    'tile(x,Y,131,134);dot(X,Y,12);line(X,Y,240,212)',
  ],
  [
    'y+=55*f*sin(i*.14+a);x=40+400*f',
    'x=X+110*cos(i)*s;y=Y+65*sin(i)*(2-s)',
    'x=X+f*210*cos(i*2);y=Y+f*121*sin(i*2);size=6',
    'x=X+90*cos(i);y=Y+89*sin(i);if(x>70+p*340)y+=36',
    null, // Triangle mesh dissolve
    'x=110+i%16*16;y=12+floor(i/16)*16;size=8*p',
    'x=X+120*f*cos(i%6+a*f);y=Y+110*f*sin(i%6+a*f)',
    'x=X+97*cos(i);y=Y+98*sin(i);if(i%3===0){x=X+57*sin(i);y=Y+39+24*s*cos(i)}',
    'x=50+380*p+31*sin(i);y=Y+80*cos(i)',
    'x=X+83*sin(i);y=min(196,145+80*cos(i+a))',
  ],
]
function fractal(n) {
  if (n <= 1)
    return `row(7200,i=>{let x=(i%120-60)*.033,y=(floor(i/120)-30)*.033,j=0;const R=${n ? '-.72+.08*sin(a)' : '-.55+x/(1+p*7)'},I=${n ? '.28' : '.14+y/(1+p*7)'};${n ? '' : 'x=y=0;'}while(x*x+y*y<4&&j<25){const v=x*x-y*y+R;y=2*x*y+I;x=v;j++}if(j<25)box(i%120*4,8+4*floor(i/120),4,4,"hsl(210,80%,"+(93-47*sqrt(j/25))+"%)")})`
  const fn = [
    '',
    '',
    'row(3,i=>draw(x+r*cos(b+i*tau/3),y+r*sin(b+i*tau/3),r/2,b+1,k-1))',
    'row(3,i=>draw(x+r*cos(4.71+i*tau/3),y+r*sin(4.71+i*tau/3),r/2,b,k-1))',
    'row(2,i=>draw(x+r*cos(b+i*1.57),y+r*sin(b+i*1.57),r*.7,b+(i?-.78:.78),k-1))',
    'row(4,i=>draw(x+(i<2?-r:r),y+(i===1||i===2?r:-r),r/2,b+i,k-1))',
    'line(x,y,x+r*cos(b),y+r*sin(b));row(2,i=>draw(x+r*cos(b),y+r*sin(b),r*.71,b+(i?1:-1)*.45,k-1))',
    'line(x,y,x+r*cos(b),y+r*sin(b));row(3,i=>draw(x+r*cos(b),y+r*sin(b),r*.64,b+(i-1)*.6,k-1))',
    'ring(x,y,r,2);row(3,i=>draw(x+r*.58*cos(b+i*tau/3),y+r*.58*sin(b+i*tau/3),r*.43,b+i,k-1))',
    'row(9,i=>{if(i!==4)draw(x+(i%3-1)*r,y+(floor(i/3)-1)*r,r/3,b,k-1)})',
  ][n]
  return `function draw(x,y,r,b,k){if(k<=0){box(x-r/2,y-r/2,r,r);return}${fn}}draw(240,${[6, 7].includes(n) ? 215 : 128},${[6, 7].includes(n) ? 57 : n === 8 ? 106 : 54},-1.57,1+floor(p*${n === 9 ? 3 : 5}))`
}
export function graphics(r) {
  const { g, n, t } = r
  if (g === 4 || g === 5) return materials(r)
  if (g === 9 && n === 4) return dissolve(r)
  const fx = traces[g][n]
  const script =
    g === 2
      ? `let A=.1,B=.1,C=1;row(floor(1550*(.22+.78*p)),i=>{const b=i*tau/1550;let x=0,y=0;${fx};dot(X+x,Y+y,1.45,i%9?blue:light)})`
      : g === 3
        ? fractal(n)
        : g === 7 || g === 8
          ? 'const x=60+p*360;' + fx
          : `let prev=0,last=0;row(${g === 0 && n === 5 ? 112 : g === 9 ? 224 : g === 6 && n === 0 ? 46 : 780},(i,v)=>{const f=(v+p)%1;let x=(i*73.17+81*p)%480,y=(i*71.4+p*54)%256,size=2.8,color=i%4?blue:light;${fx};dot(x,y,size,color);prev=x;last=y})`
  return {
    ...stage(r, script, { drag: g === 8, label: t('Posisi objek', 'Object position') }),
    simulation: [1, 3, 8, 9].includes(g),
  }
}
